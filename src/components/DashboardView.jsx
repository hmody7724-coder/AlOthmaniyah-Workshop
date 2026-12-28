import React, { useMemo, useState } from 'react';
import {
  Search, Wrench, FileText, Activity, SlidersHorizontal, Settings,
  ChevronLeft, ChevronRight, ShieldCheck, AlertTriangle
} from 'lucide-react';
import vehicles from '../data/factory/vehicles.json';
import parts from '../data/factory/parts.json';
import dtcList from '../data/factory/dtcDictionary.json';
import toolsCatalog from '../data/factory/toolsCatalog.json';
import { STR } from '../data/i18n.js';

export default function DashboardView({ lang, photoMode, userState, onSelectVehicle, onNavigate }) {
  const t = STR[lang];
  const [query, setQuery] = useState('');
  const Arrow = lang === 'ar' ? ChevronLeft : ChevronRight;

  const missingCount = useMemo(() => {
    return toolsCatalog.filter((tl) => !userState.ownedTools[tl.id]).length;
  }, [userState.ownedTools]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out = [];
    parts.forEach((p) => {
      const hay = [p.name_ar, p.name_en, p.oem_number, ...(p.keywords || []), (userState.partOverrides[p.id]?.altNumber || '')].join(' ').toLowerCase();
      if (hay.includes(q)) {
        out.push({
          key: `p-${p.id}`,
          kind: lang === 'ar' ? 'قطعة' : 'Part',
          title: lang === 'ar' ? p.name_ar : p.name_en,
          sub: p.vehicle_id === 'crown_vic_2007' ? (lang === 'ar' ? 'الفكتوريا 2007' : 'Crown Vic 2007') : (lang === 'ar' ? 'الربع 2006' : 'LC70 2006'),
          onOpen: () => onSelectVehicle(p.vehicle_id, 'parts', p.id)
        });
      }
    });
    dtcList.forEach((d) => {
      if (`${d.code} ${d.ar} ${d.en}`.toLowerCase().includes(q)) {
        out.push({
          key: `d-${d.code}`,
          kind: 'OBD2',
          title: d.code,
          sub: (lang === 'ar' ? d.ar : d.en).slice(0, 64),
          onOpen: () => onNavigate('maintenance', { dtcQuery: d.code })
        });
      }
    });
    toolsCatalog.forEach((tl) => {
      if (`${tl.name_ar} ${tl.name_en} ${tl.spec}`.toLowerCase().includes(q)) {
        out.push({
          key: `t-${tl.id}`,
          kind: lang === 'ar' ? 'عدة' : 'Tool',
          title: lang === 'ar' ? tl.name_ar : tl.name_en,
          sub: tl.spec,
          onOpen: () => onNavigate('tools')
        });
      }
    });
    return out.slice(0, 8);
  }, [query, lang, userState.partOverrides, onSelectVehicle, onNavigate]);

  const moduleCards = [
    { id: 'tools', icon: Wrench, badge: `${missingCount} ${lang === 'ar' ? 'ناقص' : 'gap'}` },
    { id: 'notes', icon: FileText, badge: `${(userState.notes || []).length}` },
    { id: 'maintenance', icon: Activity, badge: `${(userState.maintenanceLogs || []).length}` },
    { id: 'workshop', icon: SlidersHorizontal, badge: '12V / Nm' },
    { id: 'settings', icon: Settings, badge: 'JSON' }
  ];

  return (
    <div>
      {/* Global Search Level 1 */}
      <div className="search-wrap">
        <Search size={19} className="search-icon" />
        <input
          className="search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.globalSearch}
          aria-label={t.globalSearch}
        />
      </div>

      {query.trim() && (
        <div className="search-results-drop">
          {searchResults.length === 0 ? (
            <div style={{ color: 'var(--ink-muted)', fontSize: 13 }}>{t.searchNoResults}</div>
          ) : searchResults.map((r) => (
            <button
              key={r.key}
              className="panel-flat"
              style={{ padding: '10px 12px', textAlign: 'start', display: 'flex', flexDirection: 'column', gap: 3 }}
              onClick={() => { setQuery(''); r.onOpen(); }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 13.5 }}>{r.title}</strong>
                <span className="badge badge-amber">{r.kind}</span>
              </div>
              <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{r.sub}</span>
            </button>
          ))}
        </div>
      )}

      {/* Primary Hero Bays with REAL Photos */}
      <div className="bay-grid">
        {vehicles.map((v) => {
          const imgSrc = photoMode === 'original' ? v.images.original : v.images.studio;
          const isStudio = photoMode !== 'original';
          return (
            <button
              key={v.id}
              className="vehicle-bay"
              onClick={() => onSelectVehicle(v.id, 'overview')}
            >
              <div className={`vehicle-bay-stage ${isStudio ? '' : 'photo-original'}`}>
                <span className="bay-tag mono">{v.bay}</span>
                <span className="year-tag mono">{v.year}</span>
                <img
                  src={imgSrc}
                  alt={lang === 'ar' ? v.name_ar : v.name_en}
                  className={isStudio ? 'studio-img' : 'original-img'}
                  loading="eager"
                />
              </div>
              <div className="vehicle-bay-body">
                <div className="bay-header-row">
                  <h2 className="bay-title">{lang === 'ar' ? v.name_ar : v.name_en}</h2>
                  {v.vin_verified ? (
                    <span className="badge badge-green"><ShieldCheck size={12} /> {t.verified}</span>
                  ) : (
                    <span className="badge badge-amber"><AlertTriangle size={12} /> {t.pendingPlate}</span>
                  )}
                </div>
                <div className="bay-spec">
                  {lang === 'ar' ? v.engine_ar : v.engine_en} · {lang === 'ar' ? v.spec_ar : v.spec_en}
                </div>
                <div className="bay-footer-row">
                  <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-dim)' }}>
                    {v.vin_verified ? v.vin : (lang === 'ar' ? 'أضف رقم الشاصي' : 'Add Chassis No.')}
                  </span>
                  <span style={{ color: 'var(--amber)', fontWeight: 700, fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {t.openBay} <Arrow size={15} />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 5 Main Workshop Modules */}
      <div className="modules-grid">
        {moduleCards.map((m) => {
          const Icon = m.icon;
          const info = t.modules[m.id];
          return (
            <button key={m.id} className="module-card" onClick={() => onNavigate(m.id)}>
              <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <div className="module-icon"><Icon size={20} /></div>
                <span className="badge badge-muted mono">{m.badge}</span>
              </div>
              <h3>{info.t}</h3>
              <p>{info.d}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
