import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, RefreshCw, ChevronDown, BookmarkPlus, BookmarkCheck } from 'lucide-react';
import { useAllGames } from '../hooks/useSteamData';
import { SortableHeader, ScoreBar, PriceBadge, SignalBadge, GenreBadge, TableSkeleton, ErrorBox, fmt } from '../components/UI';

const PAGE_SIZE = 20;

function LibrarySkeleton() {
  return (
    <div className="p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-5 bg-[#30363d] rounded w-48" />
        <div className="flex gap-2">
          <div className="h-8 bg-[#30363d] rounded w-48" />
          <div className="h-8 bg-[#30363d] rounded w-32" />
        </div>
      </div>
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
        <div className="h-10 bg-[#1c2230]" />
        <TableSkeleton rows={15} />
      </div>
    </div>
  );
}

export default function LibraryPage({ onAddToWatchlist, onRemoveFromWatchlist, isWatched }) {
  const { games, totalLoaded, loading, error, loadMore, hasMore, initialDone } = useAllGames();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [signalFilter, setSignalFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortCol, setSortCol] = useState('ccu');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const debounceTimer = useRef(null);
  useEffect(() => {
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(debounceTimer.current);
  }, [search]);

  const allGenres = useMemo(() =>
    ['all', ...new Set(games.map(g => g.genre).filter(Boolean))].sort()
  , [games]);

  const filtered = useMemo(() => {
    const term = debouncedSearch.toLowerCase();
    return games
      .filter(g => {
        if (term && !g.name.toLowerCase().includes(term) &&
            !g.genre.toLowerCase().includes(term) &&
            !(g.publisher || '').toLowerCase().includes(term)) return false;
        if (genreFilter !== 'all' && g.genre !== genreFilter) return false;
        if (signalFilter === 'invest' && !g.investSignal) return false;
        if (signalFilter === 'discount' && g.discountPct < 30) return false;
        if (signalFilter === 'free' && g.price > 0) return false;
        if (priceFilter === 'under10' && g.price >= 10) return false;
        if (priceFilter === 'under30' && g.price >= 30) return false;
        if (priceFilter === 'over50' && g.price < 50) return false;
        return true;
      })
      .sort((a, b) => {
        let va = a[sortCol], vb = b[sortCol];
        if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
        return sortAsc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
      });
  }, [games, debouncedSearch, genreFilter, signalFilter, priceFilter, sortCol, sortAsc]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageGames = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = col => {
    if (sortCol === col) setSortAsc(a => !a);
    else { setSortCol(col); setSortAsc(false); }
    setPage(1);
  };

  const resetFilters = () => {
    setSearch(''); setDebouncedSearch('');
    setGenreFilter('all'); setSignalFilter('all'); setPriceFilter('all');
    setPage(1);
  };

  const sortProps = { sortCol, sortAsc, onSort: handleSort };
  const selCls = 'bg-[#0d1117] border border-[#30363d] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none cursor-pointer focus:border-sky-500';

  if (!initialDone && loading) return <LibrarySkeleton />;
  if (error) return <ErrorBox message={error} />;

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="text-sm font-semibold text-white">
          Oyun Kütüphanesi
          <span className="text-gray-500 font-normal ml-2">
            ({filtered.length.toLocaleString('tr-TR')} / {totalLoaded.toLocaleString('tr-TR')} oyun)
          </span>
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              className="bg-[#0d1117] border border-[#30363d] rounded-lg pl-7 pr-3 py-1.5 text-xs text-white outline-none focus:border-sky-500 w-52 transition-colors"
              placeholder="Oyun, tür, yayıncı..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className={selCls} value={genreFilter} onChange={e => { setGenreFilter(e.target.value); setPage(1); }}>
            <option value="all">Tüm Türler</option>
            {allGenres.filter(g => g !== 'all').map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <select className={selCls} value={signalFilter} onChange={e => { setSignalFilter(e.target.value); setPage(1); }}>
            <option value="all">Tüm Sinyaller</option>
            <option value="invest">Yatırım Tavsiyesi</option>
            <option value="discount">İndirim %30+</option>
            <option value="free">Ücretsiz</option>
          </select>
          <select className={selCls} value={priceFilter} onChange={e => { setPriceFilter(e.target.value); setPage(1); }}>
            <option value="all">Tüm Fiyatlar</option>
            <option value="under10">$10 altı</option>
            <option value="under30">$30 altı</option>
            <option value="over50">$50 üstü</option>
          </select>
          {(search || genreFilter !== 'all' || signalFilter !== 'all' || priceFilter !== 'all') && (
            <button onClick={resetFilters} className="text-xs text-gray-400 hover:text-white flex items-center gap-1">
              <RefreshCw size={11} /> Sıfırla
            </button>
          )}
        </div>
      </div>

      <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#1c2230]">
              <tr>
                <SortableHeader col="name" label="Oyun" {...sortProps} />
                <SortableHeader col="genre" label="Tür" {...sortProps} />
                <SortableHeader col="ccu" label="CCU" {...sortProps} />
                <SortableHeader col="score" label="Puan" {...sortProps} />
                <SortableHeader col="price" label="Fiyat" {...sortProps} />
                <SortableHeader col="discountPct" label="İndirim" {...sortProps} />
                <th className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500">YBS</th>
                <th className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500">Takip</th>
              </tr>
            </thead>
            <tbody>
              {pageGames.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-gray-500">Sonuç bulunamadı</td></tr>
              ) : pageGames.map(g => {
                const watched = isWatched(g.appid);
                return (
                  <tr key={g.appid} className="border-t border-[#30363d] hover:bg-white/[0.02] transition-colors">
                    <td className="px-3 py-2.5 max-w-[180px]">
                      <div className="font-semibold text-white truncate">{g.name}</div>
                      <div className="text-[10px] text-gray-500 truncate">{g.publisher}</div>
                    </td>
                    <td className="px-3 py-2.5"><GenreBadge genre={g.genre} /></td>
                    <td className="px-3 py-2.5 font-mono text-sky-400 font-semibold">{fmt(g.ccu)}</td>
                    <td className="px-3 py-2.5"><ScoreBar score={g.score} /></td>
                    <td className="px-3 py-2.5"><PriceBadge price={g.price} discountPct={g.discountPct} /></td>
                    <td className="px-3 py-2.5">
                      {g.discountPct > 0
                        ? <span className="font-mono text-emerald-400 font-bold">-%{g.discountPct}</span>
                        : <span className="text-gray-600">—</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      <SignalBadge investSignal={g.investSignal} discountPct={g.discountPct} ccu={g.ccu} />
                    </td>
                    <td className="px-3 py-2.5">
                      {watched ? (
                        <button
                          onClick={() => onRemoveFromWatchlist(g.appid)}
                          className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-colors"
                        >
                          <BookmarkCheck size={10} /> Takipte
                        </button>
                      ) : (
                        <button
                          onClick={() => onAddToWatchlist(g)}
                          className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-[#1c2230] text-gray-400 border border-[#30363d] hover:bg-sky-500/10 hover:text-sky-400 hover:border-sky-500/20 transition-colors"
                        >
                          <BookmarkPlus size={10} /> Takibe Al
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#30363d] flex-wrap gap-2">
          <span className="text-[10px] text-gray-500">
            {((page - 1) * PAGE_SIZE + 1).toLocaleString()}–{Math.min(page * PAGE_SIZE, filtered.length).toLocaleString()} / <strong className="text-gray-300">{filtered.length.toLocaleString('tr-TR')}</strong>
          </span>
          <div className="flex gap-1 flex-wrap items-center">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .map((p, idx, arr) => (
                <span key={p} className="inline-flex items-center">
                  {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-gray-600">…</span>}
                  <button
                    onClick={() => setPage(p)}
                    className={`w-7 h-7 rounded text-xs font-semibold transition-colors ${p === page ? 'bg-sky-500 text-black' : 'bg-[#1c2230] text-gray-400 hover:text-white border border-[#30363d]'}`}
                  >
                    {p}
                  </button>
                </span>
              ))
            }
          </div>
        </div>
      </div>

      {(hasMore || loading) && (
        <div className="mt-4 text-center">
          <button
            onClick={loadMore}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#161b22] border border-[#30363d] text-sm text-gray-300 hover:border-sky-500 hover:text-sky-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <><RefreshCw size={14} className="animate-spin" /> Yükleniyor...</> : <><ChevronDown size={14} /> Daha Fazla Yükle (~1000 oyun daha)</>}
          </button>
          <p className="text-[10px] text-gray-600 mt-2">{totalLoaded.toLocaleString('tr-TR')} oyun yüklü</p>
        </div>
      )}
    </div>
  );
}
