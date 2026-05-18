/**
 * @file components/Sidebar.jsx
 * @description Sol navigasyon menüsü
 */

import { BarChart2, BookOpen, Bookmark, Radio } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', icon: <BarChart2 size={16} />, label: 'Dashboard',          showCount: false },
  { id: 'library',   icon: <BookOpen  size={16} />, label: 'Oyun Kütüphanesi',   showCount: false },
  { id: 'watchlist', icon: <Bookmark  size={16} />, label: 'Takip Listem',        showCount: true  },
  { id: 'signals',   icon: <Radio     size={16} />, label: 'Ekonomik Sinyaller',  showCount: false },
];

/**
 * @param {{ current, onNavigate, gameCount, watchCount }} props
 */
export default function Sidebar({ current, onNavigate, gameCount, watchCount }) {
  return (
    <aside className="w-14 md:w-56 flex-shrink-0 bg-[#161b22] border-r border-[#30363d] flex flex-col sticky top-0 h-screen overflow-y-auto">
      {/* Logo */}
      <div className="px-3 md:px-4 py-4 border-b border-[#30363d] flex items-center gap-2.5">
        <span className="text-xl flex-shrink-0"></span>
        <div className="hidden md:block min-w-0">
          <p className="text-sm font-bold tracking-widest text-sky-400">STEAMLYTICS</p>
          <p className="text-[9px] text-gray-600 tracking-[3px] uppercase">Market Analytics</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5">
        <p className="hidden md:block text-[9px] text-gray-600 uppercase tracking-[2px] px-2 pb-2">Ana Menü</p>
        {NAV_ITEMS.map(item => (
          <button key={item.id} onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              current === item.id
                ? 'bg-sky-500/10 text-sky-400 border-l-2 border-sky-500 pl-2'
                : 'text-gray-500 hover:text-gray-200 hover:bg-white/5'
            }`}>
            <span className="flex-shrink-0">{item.icon}</span>
            <span className="hidden md:inline truncate">{item.label}</span>
            {item.showCount && watchCount > 0 && (
              <span className="hidden md:inline ml-auto bg-sky-500 text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">
                {watchCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="hidden md:block px-4 py-3 border-t border-[#30363d]">
        <div className="flex items-center gap-1.5 text-[10px] text-gray-600 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          SteamSpy API Bağlı
        </div>
        {gameCount > 0 && (
          <div className="text-[10px] text-gray-600">
            {gameCount.toLocaleString('tr-TR')} oyun yüklendi
          </div>
        )}
      </div>
    </aside>
  );
}
