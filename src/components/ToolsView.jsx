import React, { useMemo, useState } from 'react';
import { Copy, Download, Check, Wrench } from 'lucide-react';
import toolsCatalog from '../data/factory/toolsCatalog.json';
import { STR } from '../data/i18n.js';
import { copyTextSafe, downloadDeficitPng } from '../utils/exporters.js';

function ToolSilhouette({ kind }) {
  const stroke = '#F59E0B';
  switch (kind) {
    case 'socket':
      return <svg width="28" height="28" viewBox="0 0 28 28"><rect x="7" y="4" width="14" height="20" rx="2" fill="none" stroke={stroke} strokeWidth="2" /><line x1="7" y1="10" x2="21" y2="10" stroke={stroke} strokeWidth="1.5" /></svg>;
    case 'meter':
      return <svg width="28" height="28" viewBox="0 0 28 28"><rect x="6" y="3" width="16" height="22" rx="3" fill="none" stroke={stroke} strokeWidth="2" /><rect x="9" y="6" width="10" height="6" fill="rgba(245,158,11,0.25)" stroke={stroke} strokeWidth="1" /><circle cx="14" cy="18" r="4" fill="none" stroke={stroke} strokeWidth="1.5" /></svg>;
    case 'iron':
      return <svg width="28" height="28" viewBox="0 0 28 28"><line x1="4" y1="24" x2="20" y2="8" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" /><polygon points="19,7 24,4 21,9" fill={stroke} /></svg>;
    case 'stand':
      return <svg width="28" height="28" viewBox="0 0 28 28"><polygon points="14,5 6,24 22,24" fill="none" stroke={stroke} strokeWidth="2" /><line x1="10" y1="15" x2="18" y2="15" stroke={stroke} strokeWidth="2" /></svg>;
    default:
      return <Wrench size={20} color={stroke} />;
  }
}

export default function ToolsView({ lang, userState, updateUserState, notify }) {
  const t = STR[lang];
  const [filter, setFilter] = useState('all'); // all | deficit
  const [cat, setCat] = useState('all');

  const cats = [
    { id: 'all', label: lang === 'ar' ? 'الكل' : 'All' },
    { id: 'sockets', label: lang === 'ar' ? 'حبات وعزم' : 'Sockets/Torque' },
    { id: 'electrical', label: lang === 'ar' ? 'كهرباء ولحام' : 'Electrical' },
    { id: 'diagnostic', label: lang === 'ar' ? 'فحص وتشخيص' : 'Diagnostics' },
    { id: 'safety', label: lang === 'ar' ? 'سلامة ورفع' : 'Safety' },
    { id: 'hand', label: lang === 'ar' ? 'أدوات يدوية' : 'Hand Tools' }
  ];

  const missing = useMemo(() => toolsCatalog.filter((x) => !userState.ownedTools[x.id]), [userState.ownedTools]);
  const shown = useMemo(() => {
    return toolsCatalog.filter((x) => {
      if (filter === 'deficit' && userState.ownedTools[x.id]) return false;
      if (cat !== 'all' && x.cat !== cat) return false;
      return true;
    });
  }, [filter, cat, userState.ownedTools]);

  const toggleOwned = (id) => {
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
            <button
              key={item.id}
              className="panel panel-pad"
              onClick={() => toggleOwned(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, textAlign: 'start',
                borderColor: owned ? 'rgba(16,185,129,0.55)' : 'var(--border)',
                background: owned ? 'var(--green-soft)' : 'var(--surface)'
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 10, background: 'var(--surface-2)',
                border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <ToolSilhouette kind={item.icon} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{lang === 'ar' ? item.name_ar : item.name_en}</div>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{item.spec}</div>
              </div>
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: owned ? 'var(--green)' : 'var(--surface-3)',
                border: `1px solid ${owned ? 'var(--green)' : 'var(--border-strong)'}`,
                color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                {owned && <Check size={16} />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
