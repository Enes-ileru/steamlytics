/**
 * @file index.js
 * @description Steamlytics — Express.js API Proxy Sunucusu
 *
 * SteamSpy API'si tarayıcıdan CORS nedeniyle çağrılamaz.
 * Bu sunucu bir ara katman (proxy) görevi görür:
 *   Tarayıcı → Bu Sunucu → SteamSpy API → Bu Sunucu → Tarayıcı
 *
 * Özellikler:
 *  - SteamSpy'dan gerçek oyun verisi çeker (50.000+ oyun)
 *  - NodeCache ile 10 dakika önbellekleme (API rate limit koruması)
 *  - /api/games/all      → Tüm oyunlar (sayfalı)
 *  - /api/games/top100   → Haftalık top 100
 *  - /api/games/search   → İsme göre arama
 *  - /api/games/:appid   → Tekil oyun detayı
 *  - /api/stats          → Dashboard istatistikleri
 */

const express = require('express');
const cors    = require('cors');
const axios   = require('axios');
const NodeCache = require('node-cache');

const app   = express();
const cache = new NodeCache({ stdTTL: 600 }); // 10 dakika cache
const PORT  = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// ─── SteamSpy Base URL ───────────────────────────────────────────────────────
const STEAMSPY_BASE = 'https://steamspy.com/api.php';

/**
 * SteamSpy'dan veri çeker, önbellekte varsa oradan döner.
 * @param {string} cacheKey   - Önbellek anahtarı
 * @param {Object} params     - SteamSpy query parametreleri
 * @returns {Promise<Object>} - API yanıtı
 */
async function fetchFromSteamSpy(cacheKey, params) {
  const cached = cache.get(cacheKey);
  if (cached) {
    console.log(`[CACHE HIT] ${cacheKey}`);
    return cached;
  }
  console.log(`[API FETCH] ${cacheKey}`, params);
  const { data } = await axios.get(STEAMSPY_BASE, { params, timeout: 10000 });
  cache.set(cacheKey, data);
  return data;
}

/**
 * Ham SteamSpy verisini frontend için normalize eder.
 * @param {Object} raw - Ham SteamSpy oyun objesi
 * @returns {Object}   - Normalize edilmiş oyun objesi
 */
function normalizeGame(raw) {
  const price    = parseFloat(raw.price || 0) / 100;      // SteamSpy fiyatı cent cinsinden
  const initprice = parseFloat(raw.initialprice || 0) / 100;
  const discount = raw.discount ? parseInt(raw.discount) : 0;

  // Metacritic puanı SteamSpy'da yok; pozitif/negatif oranından hesaplanır
  const positive = parseInt(raw.positive || 0);
  const negative = parseInt(raw.negative || 0);
  const total    = positive + negative;
  const score    = total > 0 ? Math.round((positive / total) * 100) : 0;

  // Ortalama fiyata göre YBS yatırım sinyali (sunucu tarafında hesaplanır)
  // Gerçek ortalama /api/stats endpoint'inden alınır; burada yaklaşık değer kullanılır
  const AVG_APPROX = 15;
  const investSignal = score >= 90 && price > 0 && price < AVG_APPROX;

  return {
    appid:       raw.appid,
    name:        raw.name,
    genre:       raw.genre     || 'Other',
    publisher:   raw.publisher || raw.developer || 'Bağımsız',
    developer:   raw.developer || '',
    ccu:         parseInt(raw.ccu || 0),
    owners:      raw.owners    || '0 .. 0',
    price,
    initprice,
    discountPct: discount,
    score,
    positive,
    negative,
    tags:        raw.tags ? Object.keys(raw.tags).slice(0, 5) : [],
    releaseDate: raw.release_date || '',
    investSignal,
  };
}

// ─── ENDPOINT: Top 100 (haftalık) ────────────────────────────────────────────
/**
 * GET /api/games/top100
 * SteamSpy'dan geçen 2 haftanın en çok oynanan 100 oyununu getirir.
 */
app.get('/api/games/top100', async (req, res) => {
  try {
    const data = await fetchFromSteamSpy('top100_2weeks', { request: 'top100in2weeks' });
    const games = Object.values(data).map(normalizeGame);
    res.json({ success: true, count: games.length, games });
  } catch (err) {
    console.error('[/api/games/top100]', err.message);
    res.status(502).json({ success: false, error: 'SteamSpy API ulaşılamıyor', details: err.message });
  }
});

// ─── ENDPOINT: Tüm oyunlar (sayfalı) ─────────────────────────────────────────
/**
 * GET /api/games/all?page=0
 * Her sayfada ~1000 oyun döner. SteamSpy sayfa numarasını destekler.
 * @query {number} page - Sayfa numarası (0'dan başlar)
 */
app.get('/api/games/all', async (req, res) => {
  const page = parseInt(req.query.page || 0);
  try {
    const data = await fetchFromSteamSpy(`all_page_${page}`, { request: 'all', page });
    const games = Object.values(data).map(normalizeGame);
    res.json({ success: true, page, count: games.length, games });
  } catch (err) {
    console.error('[/api/games/all]', err.message);
    res.status(502).json({ success: false, error: 'SteamSpy API ulaşılamıyor', details: err.message });
  }
});

// ─── ENDPOINT: İsme göre arama ───────────────────────────────────────────────
/**
 * GET /api/games/search?q=cyberpunk
 * SteamSpy'da oyun adına göre arama yapar.
 * @query {string} q - Arama terimi (min 2 karakter)
 */
app.get('/api/games/search', async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) return res.status(400).json({ success: false, error: 'En az 2 karakter girin' });

  try {
    const data = await fetchFromSteamSpy(`search_${q.toLowerCase()}`, { request: 'search', term: q });
    const games = Array.isArray(data)
      ? data.map(normalizeGame)
      : Object.values(data).map(normalizeGame);
    res.json({ success: true, query: q, count: games.length, games });
  } catch (err) {
    console.error('[/api/games/search]', err.message);
    res.status(502).json({ success: false, error: 'Arama başarısız', details: err.message });
  }
});

// ─── ENDPOINT: Tekil oyun detayı ─────────────────────────────────────────────
/**
 * GET /api/games/:appid
 * Belirli bir Steam AppID'ye ait oyun detayını döner.
 * @param {string} appid - Steam uygulama ID'si
 */
app.get('/api/games/:appid', async (req, res) => {
  const { appid } = req.params;
  if (!appid || isNaN(appid)) return res.status(400).json({ success: false, error: 'Geçersiz AppID' });

  try {
    const data = await fetchFromSteamSpy(`game_${appid}`, { request: 'appdetails', appid });
    res.json({ success: true, game: normalizeGame(data) });
  } catch (err) {
    console.error(`[/api/games/${appid}]`, err.message);
    res.status(502).json({ success: false, error: 'Oyun detayı alınamadı', details: err.message });
  }
});

// ─── ENDPOINT: Dashboard istatistikleri ──────────────────────────────────────
/**
 * GET /api/stats
 * Top 100 oyun üzerinden dashboard KPI'larını hesaplar.
 * Döndürülenler: totalCCU, avgPrice, topGenre, discountRatio, investCount, marketSignal
 */
app.get('/api/stats', async (req, res) => {
  try {
    const data  = await fetchFromSteamSpy('top100_2weeks', { request: 'top100in2weeks' });
    const games = Object.values(data).map(normalizeGame);

    const totalCCU  = games.reduce((a, b) => a + b.ccu, 0);
    const priced    = games.filter(g => g.price > 0);
    const avgPrice  = priced.length
      ? priced.reduce((a, b) => a + b.price, 0) / priced.length
      : 0;

    // En popüler tür
    const genreMap = {};
    games.forEach(g => { genreMap[g.genre] = (genreMap[g.genre] || 0) + 1; });
    const topGenre = Object.entries(genreMap).sort((a, b) => b[1] - a[1])[0];

    // İndirim ve yatırım sinyali
    const discountRatio = games.filter(g => g.discountPct > 0).length / games.length;
    const investGames   = games.filter(g => g.score >= 90 && g.price > 0 && g.price < avgPrice);

    // Pazar sinyali
    const marketSignal =
      discountRatio > 0.5 ? 'YÜKSEK_FIRSAT' :
      discountRatio > 0.3 ? 'ORTA_SEVIYE'   : 'DUSUK_INDIRIM';

    // Tahmini piyasa değeri (sahip sayısı × fiyat)
    const marketCap = priced.reduce((a, b) => {
      const owners = parseInt((b.owners || '0 .. 0').split(' .. ')[1].replace(/,/g, '')) || 0;
      return a + b.price * owners;
    }, 0);

    res.json({
      success: true,
      stats: {
        totalCCU,
        avgPrice: parseFloat(avgPrice.toFixed(2)),
        topGenre: { name: topGenre?.[0] || 'N/A', count: topGenre?.[1] || 0 },
        discountRatio: parseFloat(discountRatio.toFixed(3)),
        marketSignal,
        investCount: investGames.length,
        marketCap,
        totalGames: games.length,
        freeGames:  games.filter(g => g.price === 0).length,
      }
    });
  } catch (err) {
    console.error('[/api/stats]', err.message);
    res.status(502).json({ success: false, error: 'İstatistik hesaplanamadı', details: err.message });
  }
});

// ─── ENDPOINT: Cache temizle ──────────────────────────────────────────────────
/**
 * DELETE /api/cache
 * Geliştirme sırasında önbelleği temizler.
 */
app.delete('/api/cache', (req, res) => {
  cache.flushAll();
  res.json({ success: true, message: 'Cache temizlendi' });
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', uptime: process.uptime(), cacheKeys: cache.keys().length });
});

// ─── Sunucuyu başlat ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎮 Steamlytics API Sunucusu çalışıyor`);
  console.log(`   → http://localhost:${PORT}/api/health`);
  console.log(`   → http://localhost:${PORT}/api/games/top100`);
  console.log(`   → http://localhost:${PORT}/api/games/all?page=0`);
  console.log(`   → http://localhost:${PORT}/api/stats\n`);
});
