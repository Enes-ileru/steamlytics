/**
 * @file components/GameModal.jsx
 * @description Not ekleme/düzenleme modalı.
 * Oyun bilgileri sadece görüntülenir, değiştirilemez.
 * Kullanıcı sadece kişisel notunu düzenleyebilir.
 */

import { useState } from 'react';
import { X, Save } from 'lucide-react';

/**
 * @param {{ item: Object, onSave: Function, onClose: Function }} props
 */
export default function GameModal({ item, onSave, onClose }) {
  const [notes, setNotes] = useState(item?.notes || '');

  const submit = () => {
    onSave({ ...item, notes });
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 w-[420px] max-w-[95vw]"
        onClick={e => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold">📝 Not Ekle</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Oyun bilgileri — sadece görüntüleme */}
        <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-3 mb-4">
          <p className="font-semibold text-white text-sm">{item?.name}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">{item?.genre} · {item?.publisher}</p>
          <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-400">
            <span>Fiyat: <strong className="text-white">{item?.price === 0 ? 'Ücretsiz' : `$${item?.price}`}</strong></span>
            <span>Puan: <strong className="text-white">{item?.score || '—'}</strong></span>
            {(item?.discountPct || 0) > 0 && (
              <span className="text-emerald-400 font-bold">-%{item?.discountPct}</span>
            )}
          </div>
        </div>

        {/* Sadece not alanı düzenlenebilir */}
        <div className="mb-5">
          <label className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2">
            Kişisel Notum
          </label>
          <textarea
            className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-sky-500 transition-colors resize-none"
            rows={3}
            placeholder="Bu oyun hakkında düşüncelerim..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            autoFocus
          />
        </div>

        {/* Butonlar */}
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-gray-400 bg-[#0d1117] border border-[#30363d] hover:text-white transition-colors"
          >
            İptal
          </button>
          <button
            onClick={submit}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-sky-500 text-black hover:bg-sky-400 transition-colors flex items-center gap-1.5"
          >
            <Save size={14} /> Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
