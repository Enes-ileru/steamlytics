/**
 * @file api.js
 * @description Steamlytics — API Servis Katmanı
 *
 * Tüm backend iletişimi bu dosyadan yönetilir.
 * React bileşenleri direkt fetch yapmaz; bu fonksiyonları çağırır.
 * "proxy": "http://localhost:3001" sayesinde /api/* çağrıları backend'e yönlenir.
 */

const BASE = '/api';

/**
 * Genel fetch yardımcısı — hata yönetimi dahil
 * @param {string} url
 * @returns {Promise<any>}
 */
async function apiFetch(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * Geçen 2 haftanın en çok oynanan 100 oyununu getirir.
 * SteamSpy: request=top100in2weeks
 * @returns {Promise<{games: Array, count: number}>}
 */
export async function fetchTop100() {
  return apiFetch(`${BASE}/games/top100`);
}

/**
 * Tüm Steam oyunlarını sayfalı olarak getirir.
 * Her sayfa ~1000 oyun içerir.
 * @param {number} page - Sayfa numarası (0'dan başlar)
 * @returns {Promise<{games: Array, count: number, page: number}>}
 */
export async function fetchAllGames(page = 0) {
  return apiFetch(`${BASE}/games/all?page=${page}`);
}

/**
 * Oyun adına göre arama yapar.
 * @param {string} query - Arama terimi
 * @returns {Promise<{games: Array, query: string}>}
 */
export async function searchGames(query) {
  return apiFetch(`${BASE}/games/search?q=${encodeURIComponent(query)}`);
}

/**
 * Belirli bir oyunun detayını getirir.
 * @param {number|string} appid - Steam AppID
 * @returns {Promise<{game: Object}>}
 */
export async function fetchGameDetail(appid) {
  return apiFetch(`${BASE}/games/${appid}`);
}

/**
 * Dashboard KPI istatistiklerini getirir.
 * (totalCCU, avgPrice, topGenre, marketSignal, investCount...)
 * @returns {Promise<{stats: Object}>}
 */
export async function fetchStats() {
  return apiFetch(`${BASE}/stats`);
}

/**
 * Sunucu sağlık durumunu kontrol eder.
 * @returns {Promise<{status: string, uptime: number}>}
 */
export async function checkHealth() {
  return apiFetch(`${BASE}/health`);
}
