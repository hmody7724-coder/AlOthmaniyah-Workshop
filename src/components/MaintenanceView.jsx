import React, { useMemo, useState } from 'react';
import { Plus, Search, AlertTriangle, Trash2 } from 'lucide-react';
import dtcList from '../data/factory/dtcDictionary.json';

export default function MaintenanceView({ lang, fixedVehicleId, initialDtcQuery, userState, updateUserState, notify }) {
  const [dtcQ, setDtcQ] = useState(initialDtcQuery || '');
  const [draft, setDraft] = useState({
    vehicle_id: fixedVehicleId || 'crown_vic_2007',
    date: new Date().toISOString().slice(0, 10),
    odometer_km: '',
    title: '',
    cost_sar: '',
    notes: ''
  });

  const logs = useMemo(() => {
    const all = userState.maintenanceLogs || [];
    return fixedVehicleId ? all.filter((x) => x.vehicle_id === fixedVehicleId) : all;
  }, [userState.maintenanceLogs, fixedVehicleId]);

  const matchedDtc = useMemo(() => {
    const q = dtcQ.trim().toLowerCase();
    if (!q) return dtcList;
    return dtcList.filter((d) => `${d.code} ${d.sys} ${d.ar} ${d.en}`.toLowerCase().includes(q));
  }, [dtcQ]);

  const addLog = () => {
    if (!draft.title.trim()) return;
    updateUserState((prev) => ({
      ...prev,
      maintenanceLogs: [{ id: `log-${Date.now()}`, ...draft, cost_sar: Number(draft.cost_sar || 0) }, ...(prev.maintenanceLogs || [])]
    }));
    setDraft({ ...draft, odometer_km: '', title: '', cost_sar: '', notes: '' });
    notify(lang === 'ar' ? 'تم تسجيل عملية الصيانة' : 'Maintenance log saved');
  };

  return (
    <div className="two-col">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {(!fixedVehicleId || fixedVehicleId === 'crown_vic_2007') && (
          <div className="alert-bar danger">
            <AlertTriangle size={18} style={{ color: 'var(--red)', flexShrink: 0 }} />
            <span>
              {lang === 'ar'
                ? 'تنبيه عداد الفكتوريا 2007: المسافة المعروضة سابقاً 411,334 كم مقابل تقدير فعلي +460,000 كم — احسب فترات الزيوت والسيور على التقدير الأعلى احتياطاً.'
                : 'Crown Vic 2007 Odometer Alert: Displayed 411,334 km vs estimated actual >460,000 km — schedule wear items conservatively.'}
            </span>
          </div>
        )}

        <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 15 }}>{lang === 'ar' ? 'إضافة عملية صيانة جديدة' : 'Add Maintenance Record'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
            {!fixedVehicleId && (
              <select className="select" value={draft.vehicle_id} onChange={(e) => setDraft({ ...draft, vehicle_id: e.target.value })}>
                <option value="crown_vic_2007">{lang === 'ar' ? 'الفكتوريا 2007' : 'Crown Vic 2007'}</option>
                <option value="lc70_2006">{lang === 'ar' ? 'الربع 2006' : 'LC70 2006'}</option>
              </select>
            )}
            <input className="input" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
            <input className="input" placeholder={lang === 'ar' ? 'الممشى (كم)' : 'Odometer (km)'} value={draft.odometer_km} onChange={(e) => setDraft({ ...draft, odometer_km: e.target.value })} />
            <input className="input" placeholder={lang === 'ar' ? 'التكلفة (ريال)' : 'Cost (SAR)'} value={draft.cost_sar} onChange={(e) => setDraft({ ...draft, cost_sar: e.target.value })} />
          </div>
          <input className="input" placeholder={lang === 'ar' ? 'العمل المنجز (مثال: تغيير زيت + سيفون)' : 'Service title'} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <textarea className="textarea" style={{ minHeight: 68 }} placeholder={lang === 'ar' ? 'ملاحظات أو رقم القطعة المستخدمة' : 'Notes / part number used'} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
          <button className="btn btn-primary" onClick={addLog}><Plus size={16} /> {lang === 'ar' ? 'حفظ في السجل' : 'Save Log'}</button>
        </div>

        <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 15 }}>{lang === 'ar' ? `سجل الصيانة (${logs.length})` : `History (${logs.length})`}</h3>
          {logs.map((l) => (
            <div key={l.id} className="panel-flat" style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{l.title}</div>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                  {l.date} · {l.odometer_km || '-'} km · {l.cost_sar || 0} SAR
                </div>
                {l.notes && <div style={{ fontSize: 12, color: 'var(--ink-dim)', marginTop: 3 }}>{l.notes}</div>}
              </div>
              <button className="btn btn-sm btn-danger" onClick={() => updateUserState((p) => ({ ...p, maintenanceLogs: p.maintenanceLogs.filter((x) => x.id !== l.id) }))}>
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Offline OBD2 / DTC Dictionary */}
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ fontSize: 15 }}>{lang === 'ar' ? 'قاموس أكواد الأعطال OBD2 (بدون إنترنت)' : 'Offline OBD2 / DTC Dictionary'}</h3>
        <div className="search-wrap">
          <Search size={16} className="search-icon" />
          <input className="search-input" style={{ height: 42 }} placeholder={lang === 'ar' ? 'ابحث بكود مثل P0171 أو P0191...' : 'Search code e.g. P0171...'} value={dtcQ} onChange={(e) => setDtcQ(e.target.value)} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7, maxHeight: 460, overflowY: 'auto' }}>
          {matchedDtc.map((d) => (
            <div key={d.code} className="panel-flat" style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                <span className="mono" style={{ fontWeight: 700, color: 'var(--amber)' }}>{d.code}</span>
                <span className="badge badge-cyan">{d.sys}</span>
              </div>
              <div style={{ fontSize: 12.5 }}>{lang === 'ar' ? d.ar : d.en}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
