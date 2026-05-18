import { useState } from 'react';
import { Bookmark, Trash2, Search, ShieldCheck, Tag, Flame, Gift, Pencil, X, Save } from 'lucide-react';
import { useTop100, useStats } from '../hooks/useSteamData';
import { StatCard, ScoreBar, PriceBadge, SignalBadge, GenreBadge, LoadingSpinner, ErrorBox, fmt } from '../components/UI';

const DURUMLAR = [
  { value: 'hepsi',   label: 'Tümü'              },
  { value: 'istek',   label: 'İstek Listesinde',  color: 'text-amber-400'   },
  { value: 'alindi',  label: 'Satın Aldım',        color: 'text-emerald-400' },
  { value: 'oynuyor', label: 'Oynuyorum',          color: 'text-sky-400'     },
  { value: 'oynadim', label: 'Oynadım',            color: 'text-purple-400'  },
];

function DurumBadge({ durum }) {
  const d = DURUMLAR.find(d => d.value === durum) || DURUMLAR[1];
  return <span className={`text-[11px] font-semibold ${d.color}`}>{d.label}</span>;
}

function DurumModal({ item, onSave, onClose }) {
  const [durum, setDurum] = useState(item?.durum || 'istek');
  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 w-[380px] max-w-[95vw]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold">Durumu Güncelle</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10 transition-colors"><X size={18} /></button>
        </div>
        <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-3 mb-4">
          <p className="font-semibold text-white text-sm">{item?.name}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">{item?.genre} · {item?.publisher}</p>
        </div>
        <div className="space-y-2 mb-5">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-3">Durum Seç</p>
          {DURUMLAR.filter(d => d.value !== 'hepsi').map(d => (
            <button key={d.value} onClick={() => setDurum(d.value)}
              className={`w-full text-left px-4 py-2.5 rounded-lg border transition-all text-sm font-medium ${
                durum === d.value
                  ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                  : 'bg-[#0d1117] border-[#30363d] text-gray-400 hover:border-gray-500'
              }`}>
              {d.label}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-400 bg-[#0d1117] border border-[#30363d] hover:text-white transition-colors">İptal</button>
          <button onClick={() => onSave({ ...item, durum })} className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-500 text-black hover:bg-sky-400 transition-colors flex items-center gap-1.5">
            <Save size={14} /> Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// WatchlistPage
// ============================================================
export function WatchlistPage({ watchlist, onUpdate }) {
  const [search,       setSearch]       = useState('');
  const [durumFilter,  setDurumFilter]  = useState('hepsi');
  const [modal,        setModal]        = useState(null);

  const handleSave = item => {
    onUpdate(watchlist.map(w => w.id === item.id ? item : w));
    setModal(null);
  };

  const handleDelete = id => {
    if (!window.confirm('Bu oyunu listeden çıkarmak istiyor musunuz?')) return;
    onUpdate(watchlist.filter(w => w.id !== id));
  };

  const filtered = watchlist.filter(g => {
    const matchSearch = !search || g.name.toLowerCase().includes(search.toLowerCase());
    const matchDurum  = durumFilter === 'hepsi' || (g.durum || 'istek') === durumFilter;
    return matchSearch && matchDurum;
  });

  // Her durumdan kaç oyun var
  const counts = DURUMLAR.filter(d => d.value !== 'hepsi').reduce((acc, d) => {
    acc[d.value] = watchlist.filter(g => (g.durum || 'istek') === d.value).length;
    return acc;
  }, {});

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Bookmark size={15} className="text-amber-400" />
          Takip Listesi
          <span className="text-gray-500 font-normal">({watchlist.length} oyun)</span>
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              className="bg-[#0d1117] border border-[#30363d] rounded-lg pl-7 pr-3 py-1.5 text-xs text-white outline-none focus:border-sky-500 w-44"
              placeholder="Listede ara..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="bg-[#0d1117] border border-[#30363d] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none cursor-pointer focus:border-sky-500"
            value={durumFilter}
            onChange={e => setDurumFilter(e.target.value)}
          >
            <option value="hepsi">Tüm Durumlar ({watchlist.length})</option>
            {DURUMLAR.filter(d => d.value !== 'hepsi').map(d => (
              <option key={d.value} value={d.value}>{d.label} ({counts[d.value] || 0})</option>
            ))}
          </select>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Bookmark size={40} className="mx-auto mb-3 opacity-20" />
          <p className="font-semibold mb-1">Takip listeniz boş</p>
          <p className="text-xs">Oyun Kütüphanesinden "Takibe Al" butonuna tıklayın</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-sm">Bu durumda oyun yok</p>
        </div>
      ) : (
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[#1c2230]">
              <tr>
                {['Oyun Adı','Tür','Puan','Fiyat','İndirim','Durum','YBS','İşlemler'].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(g => (
                <tr key={g.id} className="border-t border-[#30363d] hover:bg-white/[0.02] transition-colors">
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-white">{g.name}</div>
                    <div className="text-[10px] text-gray-500">{g.publisher}</div>
                  </td>
                  <td className="px-3 py-2.5"><GenreBadge genre={g.genre} /></td>
                  <td className="px-3 py-2.5"><ScoreBar score={g.score || 0} /></td>
                  <td className="px-3 py-2.5"><PriceBadge price={g.price || 0} discountPct={g.discountPct || 0} /></td>
                  <td className="px-3 py-2.5">
                    {(g.discountPct || 0) > 0
                      ? <span className="font-mono text-emerald-400 font-bold">-%{g.discountPct}</span>
                      : <span className="text-gray-600">—</span>}
                  </td>
                  <td className="px-3 py-2.5"><DurumBadge durum={g.durum || 'istek'} /></td>
                  <td className="px-3 py-2.5"><SignalBadge investSignal={g.investSignal} discountPct={g.discountPct} ccu={0} /></td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1.5">
                      <button onClick={() => setModal(g)}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 hover:bg-purple-500/20 transition-colors">
                        <Pencil size={10} /> Düzenle
                      </button>
                      <button onClick={() => handleDelete(g.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                        <Trash2 size={10} /> Çıkar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && <DurumModal item={modal} onSave={handleSave} onClose={() => setModal(null)} />}
    </div>
  );
}

// ============================================================
// SignalsPage
// ============================================================
export function SignalsPage() {
  const { games, loading, error, refetch } = useTop100();
  const { stats } = useStats();

  if (loading) return <LoadingSpinner text="Sinyal verileri hesaplanıyor..." />;
  if (error)   return <ErrorBox message={error} onRetry={refetch} />;

  const avgPrice     = stats?.avgPrice ?? (games.filter(g => g.price > 0).reduce((a, b) => a + b.price, 0) / (games.filter(g => g.price > 0).length || 1));
  const investments  = games.filter(g => g.investSignal);
  const bigDiscounts = games.filter(g => g.discountPct >= 50);
  const trending     = games.filter(g => g.ccu > 30000 && g.score >= 80);
  const freeGames    = games.filter(g => g.price === 0);

  return (
    <div className="p-5 space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<ShieldCheck size={18} className="text-emerald-400" />} label="Yatırım Adayı"
          value={String(investments.length)} sub="Puan 90+ ve Fiyat Ort. Altı" accent="green" />
        <StatCard icon={<Tag size={18} className="text-amber-400" />} label="Büyük İndirim %50+"
          value={String(bigDiscounts.length)} sub="Fırsat penceresi açık" accent="amber" />
        <StatCard icon={<Flame size={18} className="text-sky-400" />} label="Ortalama Puan"
  value={String(Math.round(games.reduce((a, b) => a + b.score, 0) / games.length))}
  sub="Top 100 oyun ortalaması" accent="blue" />
        <StatCard icon={<Gift size={18} className="text-purple-400" />} label="Ücretsiz Oyunlar"
          value={String(freeGames.length)} sub="Free-to-Play" accent="purple" />
      </div>

      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 flex gap-3">
        <ShieldCheck size={20} className="text-emerald-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-emerald-400 mb-1">YBS Karar Destek Algoritması</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            İnceleme puanı <strong className="text-white">90 ve üzeri</strong> VE fiyatı piyasa ortalamasının{' '}
            (<strong className="text-white">${typeof avgPrice === 'number' ? avgPrice.toFixed(2) : avgPrice}</strong>) altında olan
            ücretli oyunlar otomatik <strong className="text-emerald-400">Yatırım Tavsiyesi</strong> rozeti alır.
            Toplam <strong className="text-white">{investments.length}</strong> oyun bu kriteri karşılamaktadır.
          </p>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
          <ShieldCheck size={13} className="text-emerald-400" />
          Yatırım Tavsiyeleri ({investments.length})
        </h3>
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[#1c2230]">
              <tr>
                {['Oyun','Tür','Puan','Fiyat','CCU','Tasarruf'].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {investments.length === 0
                ? <tr><td colSpan={6} className="text-center py-8 text-gray-500">Bu kriterde oyun bulunamadı</td></tr>
                : investments.map(g => (
                  <tr key={g.appid} className="border-t border-[#30363d] hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5 font-semibold text-white">{g.name}</td>
                    <td className="px-3 py-2.5"><GenreBadge genre={g.genre} /></td>
                    <td className="px-3 py-2.5 font-mono font-bold text-emerald-400">{g.score}</td>
                    <td className="px-3 py-2.5"><PriceBadge price={g.price} discountPct={g.discountPct} /></td>
                    <td className="px-3 py-2.5 font-mono text-sky-400">{fmt(g.ccu)}</td>
                    <td className="px-3 py-2.5 font-mono font-bold text-emerald-400">${(avgPrice - g.price).toFixed(2)} tasarruf</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {bigDiscounts.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
            <Tag size={13} className="text-amber-400" />
            Büyük İndirimler ({bigDiscounts.length})
          </h3>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-[#1c2230]">
                <tr>
                  {['Oyun','Tür','İndirimli Fiyat','İndirim','Puan'].map(h => (
                    <th key={h} className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bigDiscounts.map(g => (
                  <tr key={g.appid} className="border-t border-[#30363d] hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5 font-semibold text-white">{g.name}</td>
                    <td className="px-3 py-2.5"><GenreBadge genre={g.genre} /></td>
                    <td className="px-3 py-2.5"><PriceBadge price={g.price} discountPct={g.discountPct} /></td>
                    <td className="px-3 py-2.5 font-mono font-bold text-emerald-400">-%{g.discountPct}</td>
                    <td className="px-3 py-2.5 font-mono font-bold text-sky-400">{g.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
