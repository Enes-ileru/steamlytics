/**
 * @file components/UI.jsx
 * @description Steamlytics — Paylaşılan UI Bileşenleri
 * StatCard, ScoreBar, PriceBadge, SignalBadge, SortableHeader, Skeleton, ErrorBox
 */

import { ChevronUp, ChevronDown, ChevronsUpDown, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

// ─── Sayı Formatları ──────────────────────────────────────────────────────────
export const fmt      = n => n >= 1e6 ? (n/1e6).toFixed(2)+'M' : n >= 1e3 ? (n/1e3).toFixed(0)+'K' : String(n||0);
export const fmtPrice = p => p === 0 ? 'ÜCRETSİZ' : `$${p.toFixed(2)}`;
export const scoreColor = s => s >= 85 ? '#56d364' : s >= 70 ? '#e3b341' : '#f85149';

// ─── StatCard ─────────────────────────────────────────────────────────────────
/**
 * Dashboard özet istatistik kartı.
 * @param {{ icon, label, value, sub, accent }} props
 */
export function StatCard({ icon, label, value, sub, accent = 'blue' }) {
  const c = {
    blue:   { border: 'border-sky-500/40',     top: 'bg-sky-500',     val: 'text-sky-400',     bg: 'bg-sky-500/10'     },
    purple: { border: 'border-purple-500/40',  top: 'bg-purple-500',  val: 'text-purple-400',  bg: 'bg-purple-500/10'  },
    green:  { border: 'border-emerald-500/40', top: 'bg-emerald-500', val: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    amber:  { border: 'border-amber-500/40',   top: 'bg-amber-500',   val: 'text-amber-400',   bg: 'bg-amber-500/10'   },
  }[accent];
  return (
    <div className={`relative bg-[#161b22] border ${c.border} rounded-xl p-4 overflow-hidden hover:border-opacity-80 transition-all`}>
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${c.top}`} />
      <div className={`inline-flex p-2 rounded-lg ${c.bg} mb-3`}>{icon}</div>
      <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-2xl font-bold font-mono ${c.val} leading-tight`}>{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1.5">{sub}</p>}
    </div>
  );
}

// ─── ScoreBar ─────────────────────────────────────────────────────────────────
/**
 * İnceleme puanını renkli bar ile gösterir.
 * @param {{ score: number }} props
 */
export function ScoreBar({ score }) {
  const color = scoreColor(score);
  return (
    <div className="flex items-center gap-2">
      <div className="h-1 rounded-full" style={{ width: `${Math.min(Math.round(score * 0.4), 60)}px`, minWidth: 2, background: color }} />
      <span className="text-xs font-mono font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

// ─── PriceBadge ──────────────────────────────────────────────────────────────
/**
 * Fiyatı türüne göre renklendirilmiş rozet olarak gösterir.
 * @param {{ price: number, discountPct: number }} props
 */
export function PriceBadge({ price, discountPct }) {
  if (price === 0)
    return <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">ÜCRETSİZ</span>;
  if (discountPct > 0)
    return (
      <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        {fmtPrice(price)} <span className="opacity-70 text-[10px]">-%{discountPct}</span>
      </span>
    );
  return <span className="px-2 py-0.5 rounded text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">{fmtPrice(price)}</span>;
}

// ─── SignalBadge ──────────────────────────────────────────────────────────────
/**
 * YBS karar destek rozetini gösterir.
 * @param {{ investSignal, discountPct, ccu }} props
 */
export function SignalBadge({ investSignal, discountPct, ccu }) {
  if (investSignal)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <ShieldCheck size={10} /> Yatırım
      </span>
    );
  if (discountPct >= 30)
    return <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">🔖 Fırsat</span>;
  if (ccu > 100000)
    return <span className="px-2 py-0.5 rounded text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">⚡ Popüler</span>;
  return <span className="text-gray-600 text-xs">—</span>;
}

// ─── GenreBadge ──────────────────────────────────────────────────────────────
export function GenreBadge({ genre }) {
  return (
    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
      {genre || 'Other'}
    </span>
  );
}

// ─── SortableHeader ──────────────────────────────────────────────────────────
/**
 * Sıralanabilir tablo başlık hücresi.
 */
export function SortableHeader({ col, label, sortCol, sortAsc, onSort }) {
  const active = sortCol === col;
  return (
    <th onClick={() => onSort(col)}
      className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500 cursor-pointer select-none hover:text-sky-400 whitespace-nowrap">
      <span className="inline-flex items-center gap-1">
        {label}
        {active
          ? (sortAsc ? <ChevronUp size={11} /> : <ChevronDown size={11} />)
          : <ChevronsUpDown size={11} className="opacity-30" />}
      </span>
    </th>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
/**
 * Yükleme sırasında iskelet ekran gösterir.
 * @param {{ rows }} props
 */
export function TableSkeleton({ rows = 10 }) {
  return (
    <div className="animate-pulse space-y-0">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-3 border-t border-[#30363d]">
          <div className="h-3 bg-[#30363d] rounded flex-[3]" />
          <div className="h-3 bg-[#30363d] rounded flex-1" />
          <div className="h-3 bg-[#30363d] rounded flex-1" />
          <div className="h-3 bg-[#30363d] rounded flex-1" />
          <div className="h-3 bg-[#30363d] rounded flex-1" />
        </div>
      ))}
    </div>
  );
}

// ─── ErrorBox ────────────────────────────────────────────────────────────────
/**
 * API hata mesajını gösterir.
 * @param {{ message, onRetry }} props
 */
export function ErrorBox({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <AlertCircle size={32} className="text-red-400 mb-3" />
      <p className="text-sm font-semibold text-red-400 mb-1">Veri yüklenemedi</p>
      <p className="text-xs text-gray-500 mb-4 max-w-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-sky-500 text-black text-xs font-bold hover:bg-sky-400 transition-colors">
          Tekrar Dene
        </button>
      )}
    </div>
  );
}

// ─── LoadingSpinner ───────────────────────────────────────────────────────────
export function LoadingSpinner({ text = 'Yükleniyor...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-500 gap-3">
      <Loader2 size={28} className="animate-spin text-sky-400" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

// ─── Mini Bar Chart ───────────────────────────────────────────────────────────
/**
 * SVG tabanlı bar grafik — genre veya puan dağılımı için.
 * @param {{ data: Array<{label,value,color}>, title: string }} props
 */
export function MiniBarChart({ data, title }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
      <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">{title}</p>
      <div className="flex items-end gap-1.5 h-36">
        {data.map((d, i) => (
          <div key={i} className="flex flex-col items-center flex-1 gap-1">
            <span className="text-[10px] font-mono font-bold" style={{ color: d.color }}>{d.value}</span>
            <div className="w-full rounded-t" style={{
              height: `${Math.round((d.value / max) * 100)}px`,
              minHeight: 4,
              background: d.color + 'b0',
              transition: 'height 0.7s ease'
            }} />
            <span className="text-[9px] text-gray-500 truncate w-full text-center">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
