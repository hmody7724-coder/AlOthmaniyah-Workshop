import React, { useMemo, useState } from 'react';
import { Lock, Search, Plus, ShoppingCart, Trash2, History, Save } from 'lucide-react';
import allParts from '../data/factory/parts.json';
import { STR } from '../data/i18n.js';

export default function PartsCatalogView({ lang, vehicle, photoMode, userState, updateUserState, notify, initialPartId }) {
  const t = STR[lang];
  const vehicleParts = useMemo(() => allParts.filter((p) => p.vehicle_id === vehicle.id), [vehicle.id]);
  const [zone, setZone] = useState('all');
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState(initialPartId || vehicleParts[0]?.id || null);
  const [altDraft, setAltDraft] = useState({ altNumber: '', shop: '', price: '' });
  const [showHistory, setShowHistory] = useState(false);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return vehicleParts.filter((p) => {
      if (zone !== 'all' && p.zone !== zone) return false;
      if (!query) return true;
      const ov = userState.partOverrides[p.id];
      const hay = [p.name_ar, p.name_en, p.oem_number, ...(p.keywords || []), ov?.altNumber || '', ov?.shop || ''].join(' ').toLowerCase();
      return hay.includes(query);
    });
  }, [vehicleParts, zone, q, userState.partOverrides]);

  const selected = vehicleParts.find((p) => p.id === selectedId) || filtered[0] || null;
  const imgSrc = photoMode === 'original' ? vehicle.images.original : vehicle.images.studio;

  const zones = [
    { id: 'all', label: lang === 'ar' ? 'الكل' : 'All' },
    { id: 'engine', label: lang === 'ar' ? 'المحرك' : 'Engine' },
    { id: 'electrical', label: lang === 'ar' ? 'الكهرباء' : 'Electrical' },
    { id: 'chassis', label: lang === 'ar' ? 'الشاصي' : 'Chassis' },
    { id: 'body', label: lang === 'ar' ? 'البودي' : 'Body' }
  ];

  const handleSaveAlt = () => {
    if (!selected) return;
    if (!altDraft.altNumber && !altDraft.shop && !altDraft.price) return;
    updateUserState((prev) => ({
      ...prev,
      partOverrides: {
        ...prev.partOverrides,
        [selected.id]: {
          ...(prev.partOverrides[selected.id] || {}),
          altNumber: altDraft.altNumber || prev.partOverrides[selected.id]?.altNumber || '',
          shop: altDraft.shop || prev.partOverrides[selected.id]?.shop || '',
          price: altDraft.price || prev.partOverrides[selected.id]?.price || '',
          updatedAt: new Date().toISOString().slice(0, 10)
        }
      }
    }));
    setAltDraft({ altNumber: '', shop: '', price: '' });
    notify(lang === 'ar' ? 'تم حفظ بيانات البديل والسعر' : 'Alternative & price saved');
  };

  const addToShop = (part) => {
    updateUserState((prev) => {
      const existing = prev.shoppingList.find((x) => x.partId === part.id);
      if (existing) {
        return {
          ...prev,
          shoppingList: prev.shoppingList.map((x) => x.partId === part.id ? { ...x, qty: x.qty + 1 } : x)
        };
      }
      return {
        ...prev,
        shoppingList: [
          ...prev.shoppingList,
          { id: Date.now(), partId: part.id, name: lang === 'ar' ? part.name_ar : part.name_en, vehicle: vehicle.bay, qty: 1 }
        ]
      };
    });
    notify(lang === 'ar' ? 'أُضيفت إلى سلة القطع' : 'Added to shopping list');
  };

  const removeFromShop = (item) => {
    updateUserState((prev) => ({
      ...prev,
      shoppingList: prev.shoppingList.filter((x) => x.id !== item.id),
      historyLog: [
        { id: Date.now(), type: 'deleted_part', title: item.name, date: new Date().toISOString().slice(0, 10) },
        ...prev.historyLog
      ].slice(0, 50)
    }));
    notify(lang === 'ar' ? 'تم النقل لسجل المحذوفات' : 'Moved to history log');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Search L3 + Zone filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div className="search-wrap" style={{ flex: '1 1 260px' }}>
          <Search size={18} className="search-icon" />
          <input className="search-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={lang === 'ar' ? 'بحث داخل قطع السيارة (اسم، كود، بديل)...' : 'Search parts (name, OEM#, alternative)...'} />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {zones.map((z) => (
            <button key={z.id} className={`tab-btn ${zone === z.id ? 'active' : ''}`} onClick={() => setZone(z.id)}>
              {z.label}
            </button>
          ))}
        </div>
      </div>

      <div className="two-col">
        {/* Real Photo 2.5D Interactive Hotspot Map */}
        <div className="panel panel-pad">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ fontSize: 15 }}>{lang === 'ar' ? 'خريطة النقاط التفاعلية على الصورة الواقعية' : 'Real-Photo Interactive Part Map'}</h3>
            <span className="badge badge-amber">{t.sampleOnly}</span>
          </div>
          <div className="hotspot-stage">
            <img
              src={imgSrc}
              alt={lang === 'ar' ? vehicle.name_ar : vehicle.name_en}
              className={photoMode === 'original' ? 'stage-img-original' : 'stage-img-studio'}
            />
            {filtered.map((p, idx) => (
              <button
                key={p.id}
                className={`hotspot-pin ${selected?.id === p.id ? 'selected' : ''}`}
                style={{ left: `${p.hotspot.x}%`, top: `${p.hotspot.y}%` }}
                onClick={() => setSelectedId(p.id)}
                title={lang === 'ar' ? p.name_ar : p.name_en}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {filtered.map((p, idx) => (
              <button
                key={p.id}
                className={`btn btn-sm ${selected?.id === p.id ? 'btn-primary' : ''}`}
                onClick={() => setSelectedId(p.id)}
              >
                <span className="mono">{idx + 1}</span> {lang === 'ar' ? p.name_ar : p.name_en}
              </button>
            ))}
          </div>
        </div>

        {/* Locked Factory vs Editable User Alternatives */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {selected && (
            <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <h3 style={{ fontSize: 16 }}>{lang === 'ar' ? selected.name_ar : selected.name_en}</h3>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--amber)', marginTop: 3 }}>
                    OEM: {selected.oem_number}
                  </div>
                </div>
                <span className="badge badge-muted"><Lock size={11} /> {lang === 'ar' ? 'مصنع مقفل' : 'Locked'}</span>
              </div>

              <div className="panel-flat" style={{ padding: 10, fontSize: 13 }}>
                <div style={{ color: 'var(--ink-muted)', fontSize: 11.5, marginBottom: 4 }}>
                  {lang === 'ar' ? 'الموقع التقريبي:' : 'Location:'}
                </div>
                {lang === 'ar' ? selected.location_ar : selected.location_en}
              </div>

              <div style={{ fontSize: 12, color: 'var(--ink-dim)' }}>{selected.notes_ar}</div>

              {userState.partOverrides[selected.id] && (
                <div className="panel-flat" style={{ padding: 10, borderColor: 'var(--amber-border)', fontSize: 12.5 }}>
                  <strong>{lang === 'ar' ? 'بياناتك المحفوظة:' : 'Your Saved Override:'}</strong>{' '}
                  <span className="mono">{userState.partOverrides[selected.id].altNumber || '-'}</span> ·{' '}
                  {userState.partOverrides[selected.id].shop || '-'} ·{' '}
                  <span className="mono">{userState.partOverrides[selected.id].price ? `${userState.partOverrides[selected.id].price} SAR` : '-'}</span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input className="input" placeholder={lang === 'ar' ? 'رقم بديل / OEM' : 'Alt / OEM #'} value={altDraft.altNumber} onChange={(e) => setAltDraft({ ...altDraft, altNumber: e.target.value })} />
                <input className="input" placeholder={lang === 'ar' ? 'السعر (ريال)' : 'Price (SAR)'} value={altDraft.price} onChange={(e) => setAltDraft({ ...altDraft, price: e.target.value })} />
              </div>
              <input className="input" placeholder={lang === 'ar' ? 'اسم المحل / المورد' : 'Shop / Vendor'} value={altDraft.shop} onChange={(e) => setAltDraft({ ...altDraft, shop: e.target.value })} />

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSaveAlt}>
                  <Save size={16} /> {t.addAlternative}
                </button>
                <button className="btn btn-green" onClick={() => addToShop(selected)}>
                  <Plus size={16} /> {lang === 'ar' ? 'للسلة' : 'Shop'}
                </button>
              </div>
            </div>
          )}

          {/* Shopping List + History */}
          <div className="panel panel-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h4 style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ShoppingCart size={16} /> {t.shoppingList} ({userState.shoppingList.length})
              </h4>
              <button className="btn btn-sm" onClick={() => setShowHistory(!showHistory)}>
                <History size={14} /> {lang === 'ar' ? 'السجل' : 'History'} ({userState.historyLog.length})
              </button>
            </div>
            {!showHistory ? (
              userState.shoppingList.length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--ink-dim)' }}>{lang === 'ar' ? 'السلة فارغة حالياً.' : 'Shopping list is empty.'}</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {userState.shoppingList.map((it) => (
                    <div key={it.id} className="panel-flat" style={{ padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13 }}>{it.name} <span className="badge badge-muted mono">×{it.qty}</span></span>
                      <button className="btn btn-sm btn-danger" onClick={() => removeFromShop(it)}><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {userState.historyLog.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: 'var(--ink-dim)' }}>{lang === 'ar' ? 'لا يوجد سجل محذوفات.' : 'No deleted items yet.'}</div>
                ) : userState.historyLog.map((h) => (
                  <div key={h.id} style={{ fontSize: 12, color: 'var(--ink-muted)' }} className="mono">{h.date} · {h.title}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
