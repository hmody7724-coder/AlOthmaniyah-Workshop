import React, { useMemo, useState } from 'react';
import { Copy, Download, Check, Wrench, X } from 'lucide-react';
import toolsCatalog from '../data/factory/toolsCatalog.json';
import { STR } from '../data/i18n.js';
import { copyTextSafe, downloadDeficitPng } from '../utils/exporters.js';

export default function ToolsView({ lang, userState, updateUserState, notify }) {
  const t = STR[lang];
  const [filter, setFilter] = useState('all'); // all | deficit
  const [cat, setCat] = useState('all');
  const [selectedTool, setSelectedTool] = useState(null);

  const cats = [
    { id: 'all', label: lang === 'ar' ? 'الكل' : 'All' },
    { id: 'sockets', label: lang === 'ar' ? 'حبات (Sockets)' : 'Sockets' },
    { id: 'ratchets_torque', label: lang === 'ar' ? 'يدات وعزم' : 'Ratchets & Torque' },
    { id: 'wrenches', label: lang === 'ar' ? 'مفاتيح' : 'Wrenches' },
    { id: 'pliers', label: lang === 'ar' ? 'زراديات' : 'Pliers' },
    { id: 'screwdrivers_bits', label: lang === 'ar' ? 'مفكات ورؤوس' : 'Drivers & Bits' },
    { id: 'auto_electrical', label: lang === 'ar' ? 'كهرباء السيارات' : 'Auto Electrical' },
    { id: 'soldering_micro', label: lang === 'ar' ? 'لحام وهوت إير' : 'Soldering & SMD' },
    { id: 'diagnostics', label: lang === 'ar' ? 'فحص وتشخيص' : 'Diagnostics' },
    { id: 'safety_lifting', label: lang === 'ar' ? 'رفع وسلامة' : 'Lifting & Safety' },
    { id: 'trim_clips', label: lang === 'ar' ? 'ديكور وكلبسات' : 'Trim & Clips' },
    { id: 'power_tools', label: lang === 'ar' ? 'عدد كهربائية' : 'Power Tools' },
    { id: 'consumables', label: lang === 'ar' ? 'مستهلكات وسوائل' : 'Consumables' },
    { id: 'vehicle_specialty', label: lang === 'ar' ? 'صيانة الربع والفورد' : 'LC70 & Ford Spec' }
  ];

  const missing = useMemo(() => toolsCatalog.filter((x) => !userState.ownedTools[x.id]), [userState.ownedTools]);
  const shown = useMemo(() => {
    return toolsCatalog.filter((x) => {
      if (filter === 'deficit' && userState.ownedTools[x.id]) return false;
      if (cat !== 'all' && x.cat !== cat) return false;
      return true;
    });
  }, [filter, cat, userState.ownedTools]);

  const toggleOwned = (id, e) => {
    if (e) e.stopPropagation();
    updateUserState((prev) => ({
      ...prev,
      ownedTools: { ...prev.ownedTools, [id]: !prev.ownedTools[id] }
    }));
  };

  const handleCopy = async (codeLang) => {
    const lines = missing.map((m, i) => `${i + 1}. ${codeLang === 'ar' ? m.name_ar : m.name_en} (${m.spec})`);
    const header = codeLang === 'ar' ? `نواقص عدة ورشة العيتمانية (${missing.length}):` : `Al-Othmaniyah Garage Missing Tools (${missing.length}):`;
    const ok = await copyTextSafe([header, ...lines].join('\n'));
    notify(ok ? (lang === 'ar' ? 'تم النسخ للحافظة' : 'Copied to clipboard') : 'Copy failed');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="panel panel-pad" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: 18 }}>{lang === 'ar' ? 'العدة والنواقص' : 'Tools & Deficit Checklist'}</h2>
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            {lang === 'ar'
              ? `المتوفر: ${toolsCatalog.length - missing.length} / ${toolsCatalog.length} · النواقص: ${missing.length}`
              : `Owned: ${toolsCatalog.length - missing.length} / ${toolsCatalog.length} · Deficit: ${missing.length}`}
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button className="btn btn-sm" onClick={() => handleCopy('ar')}><Copy size={14} /> {t.copyAr}</button>
          <button className="btn btn-sm" onClick={() => handleCopy('en')}><Copy size={14} /> {t.copyEn}</button>
          <button className="btn btn-sm btn-primary" onClick={() => { downloadDeficitPng(missing, lang); notify(lang === 'ar' ? 'تم تصدير الصورة PNG' : 'PNG exported'); }}>
            <Download size={14} /> {t.savePng}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button className={`tab-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>{t.allTools}</button>
        <button className={`tab-btn ${filter === 'deficit' ? 'active' : ''}`} onClick={() => setFilter('deficit')}>{t.deficitOnly} ({missing.length})</button>
        <span style={{ color: 'var(--border-strong)' }}>|</span>
        {cats.map((c) => (
          <button key={c.id} className={`btn btn-sm ${cat === c.id ? 'btn-primary' : ''}`} onClick={() => setCat(c.id)}>{c.label}</button>
        ))}
      </div>

      <div className="cards-auto">
        {shown.map((item) => {
          const owned = Boolean(userState.ownedTools[item.id]);
          return (
            <div
              key={item.id}
              className="panel"
              onClick={() => setSelectedTool(item)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: 10, cursor: 'pointer',
                borderColor: owned ? 'rgba(16,185,129,0.55)' : 'var(--border)',
                background: owned ? 'var(--green-soft)' : 'var(--surface)'
              }}
            >
              <div style={{
                width: 60, height: 60, borderRadius: 10, background: '#FFFFFF',
                border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0
              }}>
                <img
                  src={item.img}
                  alt={lang === 'ar' ? item.name_ar : item.name_en}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, lineHeight: 1.3 }}>{lang === 'ar' ? item.name_ar : item.name_en}</div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{lang === 'ar' ? item.name_en : item.name_ar}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--amber)', marginTop: 2 }}>{item.spec}</div>
              </div>
              <button
                type="button"
                aria-label="Toggle Owned"
                onClick={(e) => toggleOwned(item.id, e)}
                style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: owned ? 'var(--green)' : 'var(--surface-3)',
                  border: `1px solid ${owned ? 'var(--green)' : 'var(--border-strong)'}`,
                  color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}
              >
                {owned && <Check size={18} />}
              </button>
            </div>
          );
        })}
      </div>

      {selectedTool && (
        <div
          onClick={() => setSelectedTool(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 150, background: 'rgba(0,0,0,0.72)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
          }}
        >
          <div
            className="panel panel-pad"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 420, width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <h3 style={{ fontSize: 17 }}>{lang === 'ar' ? selectedTool.name_ar : selectedTool.name_en}</h3>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{lang === 'ar' ? selectedTool.name_en : selectedTool.name_ar}</div>
              </div>
              <button className="btn btn-sm" onClick={() => setSelectedTool(null)}><X size={16} /></button>
            </div>

            <div style={{ width: '100%', height: 220, borderRadius: 12, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <img
                src={selectedTool.img}
                alt={selectedTool.name_en}
                style={{ width: '92%', height: '92%', objectFit: 'contain' }}
              />
            </div>

            <div className="panel-flat" style={{ padding: 12 }}>
              <div className="mono" style={{ fontSize: 12, color: 'var(--amber)', marginBottom: 6 }}>{selectedTool.spec}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.5 }}>
                {lang === 'ar' ? selectedTool.usage_ar : selectedTool.usage_en}
              </div>
            </div>

            <button
              className={`btn ${userState.ownedTools[selectedTool.id] ? 'btn-green' : 'btn-primary'}`}
              onClick={() => toggleOwned(selectedTool.id)}
            >
              {userState.ownedTools[selectedTool.id]
                ? (lang === 'ar' ? '✓ متوفرة بالورشة (اضغط لتغييرها لناقص)' : '✓ Owned (tap to mark missing)')
                : (lang === 'ar' ? 'تحديد كـ متوفرة في الورشة' : 'Mark as Owned')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
