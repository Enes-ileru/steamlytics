import { useState, useEffect } from 'react';
import { HelmetProvider, Helmet } from 'react-helmet-async';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import LibraryPage from './pages/LibraryPage';
import { WatchlistPage, SignalsPage } from './pages/OtherPages';
import { useAllGames } from './hooks/useSteamData';

const PAGE_META = {
  dashboard: { title: 'Dashboard — Steamlytics', desc: 'Steam oyun piyasası genel görünümü.', heading: '📊 Dashboard', sub: 'Steam Oyun Piyasası Genel Görünümü' },
  library:   { title: 'Oyun Kütüphanesi — Steamlytics', desc: 'Steam oyunlarını keşfedin.', heading: '📚 Oyun Kütüphanesi', sub: 'SteamSpy gerçek zamanlı veri · Arama, filtre ve sıralama' },
  watchlist: { title: 'Takip Listesi — Steamlytics', desc: 'Kişisel oyun takip listeniz.', heading: '⭐ Takip Listem', sub: 'Kütüphaneden eklediğiniz oyunlar' },
  signals:   { title: 'Ekonomik Sinyaller — Steamlytics', desc: 'YBS karar destek sistemi.', heading: '📡 Ekonomik Sinyaller', sub: 'YBS Karar Destek Sistemi · Piyasa Fırsat Analizi' },
};

/**
 * Saati her saniye güncelleyen bileşen
 */
function LiveClock() {
  const [time, setTime] = useState(new Date().toLocaleTimeString('tr-TR'));

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('tr-TR'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="text-[11px] text-gray-500 hidden sm:inline font-mono">{time}</span>
  );
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [watchlist, setWatchlist] = useState(() =>
    JSON.parse(localStorage.getItem('steamlytics_wl') || '[]')
  );
  const { totalLoaded } = useAllGames();
  const meta = PAGE_META[page];

  const navigate = (p) => { setPage(p); window.scrollTo(0, 0); };

  const updateWatchlist = (next) => {
    setWatchlist(next);
    localStorage.setItem('steamlytics_wl', JSON.stringify(next));
  };

  const addToWatchlist = (game) => {
    if (watchlist.some(w => w.id === game.appid)) return;
    updateWatchlist([...watchlist, {
      id: game.appid, name: game.name, genre: game.genre,
      publisher: game.publisher, price: game.price, score: game.score,
      discountPct: game.discountPct, ccu: game.ccu,
      durum: 'istek', investSignal: game.investSignal,
      addedAt: new Date().toISOString(),
    }]);
  };

  const removeFromWatchlist = (id) => updateWatchlist(watchlist.filter(w => w.id !== id));
  const isWatched = (appid) => watchlist.some(w => w.id === appid);

  return (
    <HelmetProvider>
      <Helmet>
        <title>{meta.title}</title>
        <meta name="description" content={meta.desc} />
        <meta name="theme-color" content="#0d1117" />
      </Helmet>
      <div className="flex min-h-screen bg-[#0d1117] text-white">
        <Sidebar current={page} onNavigate={navigate} gameCount={totalLoaded} watchCount={watchlist.length} />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="bg-[#161b22] border-b border-[#30363d] px-5 py-3 flex items-center justify-between sticky top-0 z-10">
            <div>
              <h1 className="text-base font-bold">{meta.heading}</h1>
              <p className="text-[11px] text-gray-500 mt-0.5">{meta.sub}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold tracking-wider">● LIVE</span>
              <LiveClock />
            </div>
          </header>
          <main className="flex-1">
            {page === 'dashboard' && <DashboardPage onNavigate={navigate} />}
            {page === 'library'   && <LibraryPage onAddToWatchlist={addToWatchlist} onRemoveFromWatchlist={removeFromWatchlist} isWatched={isWatched} />}
            {page === 'watchlist' && <WatchlistPage watchlist={watchlist} onUpdate={updateWatchlist} />}
            {page === 'signals'   && <SignalsPage />}
          </main>
          <footer className="border-t border-[#30363d] px-5 py-3 flex items-center justify-between text-[10px] text-gray-600">
            <span>Steamlytics © 2024</span>
            <span>Kaynak: SteamSpy API · Node.js + React</span>
          </footer>
        </div>
      </div>
    </HelmetProvider>
  );
}
