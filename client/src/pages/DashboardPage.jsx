/**
 * @file pages/DashboardPage.jsx
 * @description Ana dashboard — Recharts grafikleri, 6 Stat Card, Skeleton Screen
 */

import { Users, TrendingUp, Star, Zap, Flame, Gift, ShieldCheck } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useTop100, useStats } from '../hooks/useSteamData';
import { StatCard, ScoreBar, PriceBadge, SignalBadge, TableSkeleton, ErrorBox, fmt } from '../components/UI';

const COLORS = ['#4fc3f7','#bb86fc','#56d364','#e3b341','#f48fb1','#80cbc4','#ffcc80','#ef9a9a'];

function DashboardSkeleton() {
  return (
    <div className="p-5 space-y-5 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 h-28">
            <div className="h-3 bg-[#30363d] rounded w-1/2 mb-3" />
            <div className="h-7 bg-[#30363d] rounded w-3/4 mb-2" />
            <div className="h-2 bg-[#30363d] rounded w-1/3" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="bg-[#161b22] border border-[#30363d] rounded-xl p-4 h-64">
            <div className="h-3 bg-[#30363d] rounded w-1/3 mb-4" />
            <div className="h-48 bg-[#30363d] rounded" />
          </div>
        ))}
      </div>
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
        <div className="h-10 bg-[#1c2230]" />
        <TableSkeleton rows={6} />
      </div>
    </div>
  );
}

export default function DashboardPage({ onNavigate }) {
  const { games, loading, error, refetch } = useTop100();
  const { stats } = useStats();

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ErrorBox message={error} onRetry={refetch} />;

  // ── İstatistikler ─────────────────────────────────────────────────────────
  const totalCCU      = stats?.totalCCU      ?? games.reduce((a, b) => a + b.ccu, 0);
  const avgPrice      = stats?.avgPrice      ?? 0;
  const discountRatio = stats?.discountRatio ?? 0;
  const marketSignal  = stats?.marketSignal  ?? 'DUSUK_INDIRIM';
  const investCount   = stats?.investCount   ?? 0;
  const freeCount     = games.filter(g => g.price === 0).length;
  const maxDiscount   = Math.max(...games.map(g => g.discountPct || 0));

  // En çok oynanan oyun
  const topGame = [...games].sort((a, b) => b.ccu - a.ccu)[0];

  const sigLabel  = { YÜKSEK_FIRSAT: 'YÜKSEK FIRSAT', ORTA_SEVIYE: 'ORTA SEVIYE', DUSUK_INDIRIM: 'DÜŞÜK İNDİRİM' };
  const sigAccent = { YÜKSEK_FIRSAT: 'green', ORTA_SEVIYE: 'amber', DUSUK_INDIRIM: 'blue' };

  // ── Fiyat dağılımı (Bar Chart) ────────────────────────────────────────────
  const priceData = [
    { name: 'Ücretsiz', value: games.filter(g => g.price === 0).length },
    { name: '$0-10',    value: games.filter(g => g.price > 0 && g.price < 10).length },
    { name: '$10-30',   value: games.filter(g => g.price >= 10 && g.price < 30).length },
    { name: '$30-60',   value: games.filter(g => g.price >= 30 && g.price < 60).length },
    { name: '$60+',     value: games.filter(g => g.price >= 60).length },
  ];

  // ── Puan dağılımı (Pie Chart) ─────────────────────────────────────────────
  const pieData = [
    { name: '90+',   value: games.filter(g => g.score >= 90).length },
    { name: '80-90', value: games.filter(g => g.score >= 80 && g.score < 90).length },
    { name: '70-80', value: games.filter(g => g.score >= 70 && g.score < 80).length },
    { name: '<70',   value: games.filter(g => g.score < 70).length },
  ].filter(d => d.value > 0);

  const top8 = [...games].sort((a, b) => b.ccu - a.ccu).slice(0, 8);

  return (
    <div className="p-5 space-y-5">
      {/* 6 Stat Card */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <StatCard
          icon={<Users size={18} className="text-sky-400" />}
          label="Toplam Eş Zamanlı Oyuncu"
          value={fmt(totalCCU)}
          sub="Anlık CCU verisi"
          accent="blue"
        />
        <StatCard
          icon={<TrendingUp size={18} className="text-purple-400" />}
          label="Ortalama Oyun Fiyatı"
          value={`$${avgPrice}`}
          sub="Ücretli oyunlar üzerinden"
          accent="purple"
        />
        <StatCard
          icon={<Star size={18} className="text-emerald-400" />}
          label="En Çok Oynanan Oyun"
          value={topGame?.name || 'N/A'}
          sub={`${fmt(topGame?.ccu || 0)} anlık oyuncu`}
          accent="green"
        />
        <StatCard
          icon={<Zap size={18} className="text-amber-400" />}
          label="YBS: Pazar Fırsat Durumu"
          value={sigLabel[marketSignal] || marketSignal}
          sub={`%${Math.round(discountRatio * 100)} oyun indirimde`}
          accent={sigAccent[marketSignal] || 'blue'}
        />
        <StatCard
          icon={<ShieldCheck size={18} className="text-emerald-400" />}
          label="Yatırım Tavsiyesi Sayısı"
          value={String(investCount)}
          sub="Puan 90+ ve Fiyat Ort. Altı"
          accent="green"
        />
        <StatCard
          icon={<Gift size={18} className="text-purple-400" />}
          label="Ücretsiz Oyun Sayısı"
          value={String(freeCount)}
          sub={`En yüksek indirim: -%${maxDiscount}`}
          accent="purple"
        />
      </div>

      {/* Grafikler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Fiyat Dağılımı Bar Chart */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">Fiyat Dağılımı</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={priceData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 10 }} />
              <YAxis tick={{ fill: '#8b949e', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1c2230', border: '1px solid #30363d', borderRadius: 8 }} labelStyle={{ color: '#e6edf3' }} itemStyle={{ color: '#4fc3f7' }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {priceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Puan Dağılımı Pie Chart */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-4">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">Puan Aralığı Dağılımı</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={['#56d364','#4fc3f7','#e3b341','#f85149'][i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1c2230', border: '1px solid #30363d', borderRadius: 8 }} itemStyle={{ color: '#e6edf3' }} />
              <Legend iconType="circle" iconSize={8} formatter={(value) => <span style={{ color: '#8b949e', fontSize: 11 }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top 8 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Flame size={15} className="text-orange-400" />
            Anlık En Çok Oynanan Oyunlar
          </h2>
          <button onClick={() => onNavigate('library')} className="text-xs text-sky-400 hover:text-sky-300 transition-colors">
            Kütüphaneyi Gör →
          </button>
        </div>
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-[#1c2230]">
              <tr>
                {['#','Oyun','CCU','Puan','Fiyat','YBS Sinyali'].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {top8.map((g, i) => (
                <tr key={g.appid} className="border-t border-[#30363d] hover:bg-white/[0.02] transition-colors">
                  <td className="px-3 py-2.5 font-mono text-gray-500">{i + 1}</td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-white">{g.name}</div>
                    <div className="text-[10px] text-gray-500">{g.developer || g.publisher}</div>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-sky-400 font-semibold">{fmt(g.ccu)}</td>
                  <td className="px-3 py-2.5"><ScoreBar score={g.score} /></td>
                  <td className="px-3 py-2.5"><PriceBadge price={g.price} discountPct={g.discountPct} /></td>
                  <td className="px-3 py-2.5"><SignalBadge investSignal={g.investSignal} discountPct={g.discountPct} ccu={g.ccu} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[10px] text-gray-600 text-right">
        Kaynak: SteamSpy API · Veriler her 10 dakikada bir güncellenir
      </p>
    </div>
  );
}
