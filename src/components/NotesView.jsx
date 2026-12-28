import React, { useState } from 'react';
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { compressImageToWebp } from '../utils/storage.js';

export default function NotesView({ lang, userState, updateUserState, notify }) {
  const notes = userState.notes || [];
  const [activeId, setActiveId] = useState(notes[0]?.id || null);
  const active = notes.find((n) => n.id === activeId) || notes[0] || null;

  const createNote = () => {
    const id = `note-${Date.now()}`;
    const item = {
      id,
      vehicle_id: 'all',
      title: lang === 'ar' ? 'ملاحظة جديدة' : 'New Workshop Note',
      body: '',
      updatedAt: new Date().toISOString(),
      images: []
    };
    updateUserState((prev) => ({ ...prev, notes: [item, ...(prev.notes || [])] }));
    setActiveId(id);
  };

  const patchNote = (id, patch) => {
    updateUserState((prev) => ({
      ...prev,
      notes: (prev.notes || []).map((n) => n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n)
    }));
  };

  const deleteNote = (id) => {
    if (!window.confirm(lang === 'ar' ? 'حذف هذه الملاحظة؟' : 'Delete this note?')) return;
    updateUserState((prev) => ({ ...prev, notes: (prev.notes || []).filter((n) => n.id !== id) }));
    setActiveId(null);
  };

  const handleAttach = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !active) return;
    try {
      const webp = await compressImageToWebp(file, 960, 0.78);
      patchNote(active.id, { images: [...(active.images || []), webp] });
      notify(lang === 'ar' ? 'تم ضغط وإرفاق الصورة (WebP)' : 'Photo compressed & attached');
    } catch (err) {
      notify(lang === 'ar' ? 'تعذر قراءة الصورة' : 'Could not attach photo');
    }
    e.target.value = '';
  };

  return (
    <div className="two-col">
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16 }}>{lang === 'ar' ? 'الملاحظات المحفوظة' : 'Saved Notes'}</h2>
          <button className="btn btn-sm btn-primary" onClick={createNote}><Plus size={14} /> {lang === 'ar' ? 'جديدة' : 'New'}</button>
        </div>
        {notes.map((n) => (
          <button
            key={n.id}
            className="panel-flat"
            onClick={() => setActiveId(n.id)}
            style={{
              padding: '10px 12px', textAlign: 'start',
              borderColor: active?.id === n.id ? 'var(--amber)' : 'var(--border)',
              background: active?.id === n.id ? 'var(--amber-soft)' : 'var(--surface-2)'
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 13.5 }}>{n.title || (lang === 'ar' ? 'بدون عنوان' : 'Untitled')}</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 3 }}>
              {n.updatedAt?.slice(0, 10)} · {n.vehicle_id === 'crown_vic_2007' ? (lang === 'ar' ? 'الفكتوريا' : 'Crown Vic') : n.vehicle_id === 'lc70_2006' ? (lang === 'ar' ? 'الربع' : 'LC70') : (lang === 'ar' ? 'عام' : 'General')}
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: '1 1 220px', fontWeight: 700 }}
              value={active.title}
              onChange={(e) => patchNote(active.id, { title: e.target.value })}
            />
            <select
              className="select"
              style={{ width: 150 }}
              value={active.vehicle_id}
              onChange={(e) => patchNote(active.id, { vehicle_id: e.target.value })}
            >
              <option value="all">{lang === 'ar' ? 'عام للورشة' : 'General'}</option>
              <option value="crown_vic_2007">{lang === 'ar' ? 'الفكتوريا 2007' : 'Crown Vic 2007'}</option>
              <option value="lc70_2006">{lang === 'ar' ? 'الربع 2006' : 'LC70 2006'}</option>
            </select>
          </div>

          <textarea
            className="textarea"
            style={{ minHeight: 190 }}
            value={active.body}
            placeholder={lang === 'ar' ? 'اكتب ملاحظتك — تُحفظ تلقائياً في الجهاز...' : 'Write workshop note — auto-saved locally...'}
            onChange={(e) => patchNote(active.id, { body: e.target.value })}
          />

          {(active.images || []).length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
              {active.images.map((src, idx) => (
                <img key={idx} src={src} alt={`attachment-${idx}`} style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} />
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
              <ImageIcon size={14} /> {lang === 'ar' ? 'إرفاق صورة (ضغط تلقائي)' : 'Attach Photo'}
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAttach} />
            </label>
            <button className="btn btn-sm btn-danger" onClick={() => deleteNote(active.id)}><Trash2 size={14} /> {lang === 'ar' ? 'حذف' : 'Delete'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
