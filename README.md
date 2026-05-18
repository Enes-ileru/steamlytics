# 🎮 Steamlytics — Steam Oyun Pazarı Analitik Dashboard

Üniversite bitirme projesi. **Node.js + Express** backend, **React + Tailwind CSS** frontend.
SteamSpy API'sinden gerçek zamanlı veri çeker.

---

## 📁 Proje Yapısı

```
steamlytics/
├── server/                   # Node.js API Proxy
│   ├── index.js              # Express sunucusu (tüm endpoint'ler)
│   └── package.json
│
└── client/                   # React Frontend
    ├── src/
    │   ├── api.js            # API servis katmanı
    │   ├── App.jsx           # Kök bileşen + SEO (react-helmet-async)
    │   ├── index.js
    │   ├── index.css
    │   ├── hooks/
    │   │   └── useSteamData.js   # Veri çekme hook'ları
    │   ├── components/
    │   │   ├── UI.jsx            # StatCard, ScoreBar, PriceBadge, ...
    │   │   ├── GameModal.jsx     # CRUD modal formu
    │   │   └── Sidebar.jsx       # Navigasyon menüsü
    │   └── pages/
    │       ├── DashboardPage.jsx
    │       ├── LibraryPage.jsx
    │       └── OtherPages.jsx    # WatchlistPage + SignalsPage
    ├── package.json
    └── tailwind.config.js
```

---

## 🚀 Kurulum ve Çalıştırma

### 1. Backend (Node.js API Proxy)

```bash
cd steamlytics/server
npm install
npm run dev        # nodemon ile geliştirme
# veya
npm start          # prodüksiyon
```

Sunucu `http://localhost:3001` adresinde başlar.

**API Endpoint'leri:**

| Method | Endpoint                  | Açıklama                          |
|--------|---------------------------|-----------------------------------|
| GET    | /api/health               | Sunucu sağlık kontrolü            |
| GET    | /api/games/top100         | Haftalık top 100 oyun             |
| GET    | /api/games/all?page=0     | Tüm oyunlar (sayfalı, ~1000/sayfa)|
| GET    | /api/games/search?q=query | İsme göre arama                   |
| GET    | /api/games/:appid         | Tekil oyun detayı                 |
| GET    | /api/stats                | Dashboard KPI istatistikleri      |
| DELETE | /api/cache                | Önbelleği temizle (geliştirme)    |

### 2. Frontend (React)

```bash
cd steamlytics/client
npm install
npm start          # http://localhost:3000
```

> **Not:** `package.json`'daki `"proxy": "http://localhost:3001"` satırı,
> React dev server'ının `/api/*` isteklerini otomatik backend'e yönlendirir.
> Backend çalışmadan frontend API verisi gösteremez.

---

## 🏗️ Mimari

```
┌─────────────┐     /api/*      ┌──────────────────┐     HTTPS     ┌─────────────────┐
│   Tarayıcı  │ ─────────────► │  Express Proxy   │ ────────────► │  SteamSpy API   │
│  React App  │ ◄───────────── │  localhost:3001   │ ◄──────────── │  steamspy.com   │
└─────────────┘   JSON yanıt   └──────────────────┘   JSON yanıt  └─────────────────┘
                                       │
                               NodeCache (10 dk)
                               Rate limit koruması
```

---

## ✨ Özellikler

- **📊 Dashboard** — Gerçek SteamSpy verisiyle KPI kartları + bar grafikler
- **📚 Oyun Kütüphanesi** — "Daha Fazla Yükle" ile ~1000'er oyun ekle, filtrele, sırala
- **⭐ Takip Listem** — localStorage CRUD (Ekle/Düzenle/Sil, Modal form)
- **📡 Ekonomik Sinyaller** — YBS algoritması: yatırım tavsiyeleri + büyük indirimler
- **🔍 SEO** — `react-helmet-async` ile her sayfa için dinamik `<title>` ve `<meta>`
- **💾 Önbellekleme** — `node-cache` ile 10 dk. cache (SteamSpy rate limit koruması)
- **📱 Responsive** — Mobilde sidebar daraltılır, tablo yatay kaydırılır

---

## 🧠 YBS Karar Destek Algoritması

```
Kural: score >= 90 AND price > 0 AND price < avgMarketPrice
→ "Yatırım Tavsiyesi" rozeti
```

Yüksek kullanıcı puanı + piyasa ortalamasının altında fiyat → kalite/fiyat optimumu.

---

## 📦 Bağımlılıklar

**Backend:**
- `express` — HTTP sunucusu
- `cors` — Cross-Origin Resource Sharing
- `axios` — HTTP istemcisi (SteamSpy fetch)
- `node-cache` — Bellek içi önbellekleme
- `nodemon` — Geliştirme sırasında otomatik yeniden başlatma

**Frontend:**
- `react` + `react-dom` — UI framework
- `react-helmet-async` — SEO meta tag yönetimi
- `lucide-react` — İkon seti
- `tailwindcss` — Utility-first CSS

---

## ⚠️ Notlar

- SteamSpy ücretsiz API, rate limit uygular → `NodeCache` bunu yönetir
- `request=all` endpoint'i ~50.000 oyunu sayfalı döner (page=0,1,2,...)
- CORS nedeniyle tarayıcıdan direkt SteamSpy çağrısı yapılamaz; proxy zorunludur
