import React, { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Wrench, AlertTriangle, CheckCircle2 } from 'lucide-react';
import repairTasks from '../data/factory/repairTasks.json';
import toolsCatalog from '../data/factory/toolsCatalog.json';

export default function RepairViewerView({ lang, vehicle, userState, updateUserState, onGoTools }) {
  const tasks = useMemo(() => repairTasks.filter((t) => t.vehicle_id === vehicle.id), [vehicle.id]);
  const [taskId, setTaskId] = useState(tasks[0]?.id || null);
  const task = tasks.find((t) => t.id === taskId) || tasks[0];
  const saved = userState.repairViewState[task?.id] || { mode: 'disassembly', stepIdx: 0, zoom: 1 };

  const setViewState = (patch) => {
    if (!task) return;
    updateUserState((prev) => ({
      ...prev,
      repairViewState: {
        ...prev.repairViewState,
        [task.id]: { ...saved, ...patch }
      }
    }));
  };

  if (!task) return null;
  const steps = saved.mode === 'assembly' ? task.assembly : task.disassembly;
  const curIdx = Math.min(saved.stepIdx, Math.max(0, steps.length - 1));
  const activeStep = steps[curIdx];
  const focus = activeStep?.focus || { x: 380, y: 200, z: 1.4 };
  const zoom = saved.zoom || focus.z || 1.2;

  const reqTools = (activeStep?.toolIds || []).map((id) => {
    const tool = toolsCatalog.find((x) => x.id === id);
    const owned = Boolean(userState.ownedTools[id]);
    return { id, tool, owned };
  });
  const missingReq = reqTools.filter((x) => !x.owned);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className={`tab-btn ${saved.mode === 'disassembly' ? 'active' : ''}`} onClick={() => setViewState({ mode: 'disassembly', stepIdx: 0 })}>
            {lang === 'ar' ? 'وضع الفك (Disassembly)' : 'Disassembly'}
          </button>
          <button className={`tab-btn ${saved.mode === 'assembly' ? 'active' : ''}`} onClick={() => setViewState({ mode: 'assembly', stepIdx: 0 })}>
            {lang === 'ar' ? 'وضع التركيب (Assembly)' : 'Assembly'}
          </button>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-sm" onClick={() => setViewState({ zoom: Math.min(3, +(zoom + 0.3).toFixed(1)) })}><ZoomIn size={15} /></button>
          <button className="btn btn-sm" onClick={() => setViewState({ zoom: Math.max(1, +(zoom - 0.3).toFixed(1)) })}><ZoomOut size={15} /></button>
          <button className="btn btn-sm" onClick={() => setViewState({ zoom: 1 })}><RotateCcw size={15} /></button>
        </div>
      </div>

      <div className="alert-bar">
        <AlertTriangle size={18} style={{ color: 'var(--amber)', flexShrink: 0 }} />
        <span>{lang === 'ar' ? task.torque_note_ar : task.torque_note_en}</span>
      </div>

      <div className="two-col">
        {/* Interactive 2D Diagram Viewport with Fixed Top-Left Required Tools Box */}
        <div className="panel" style={{ position: 'relative', overflow: 'hidden', padding: 0 }}>
          <div style={{
            position: 'absolute', top: 10, left: 10, zIndex: 10,
            background: 'rgba(14,17,21,0.92)', border: `1px solid ${missingReq.length > 0 ? '#EF4444' : '#10B981'}`,
            borderRadius: 10, padding: '8px 10px', maxWidth: 230
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#F1F5F9', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
              <Wrench size={12} color="#F59E0B" /> {lang === 'ar' ? 'العدة المطلوبة للخطوة' : 'Required Tools'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {reqTools.map((rt) => (
                <div key={rt.id} style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 5, color: rt.owned ? '#6EE7B7' : '#FCA5A5' }}>
                  {rt.owned ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                  <span>{rt.tool ? (lang === 'ar' ? rt.tool.name_ar : rt.tool.name_en) : rt.id}</span>
                </div>
              ))}
            </div>
            {missingReq.length > 0 && (
              <button className="btn btn-sm btn-danger" style={{ marginTop: 6, width: '100%', minHeight: 28, fontSize: 11 }} onClick={onGoTools}>
                {lang === 'ar' ? `نواقص العدة (${missingReq.length})` : `Missing (${missingReq.length})`}
              </button>
            )}
          </div>

          <svg viewBox="0 0 760 400" className="svg-board" style={{ border: 'none', borderRadius: 0 }}>
            <g transform={`translate(${380 - focus.x * zoom}, ${200 - focus.y * zoom}) scale(${zoom})`}>
              {/* Generic clean technical bolt assembly schematic */}
              <rect x="60" y="90" width="640" height="220" rx="14" fill="rgba(30,41,59,0.55)" stroke="#3B4758" strokeWidth="2" />
              {/* Battery node */}
              <rect x="95" y="135" width="90" height="90" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
              <text x="140" y="185" fill="#94A3B8" fontSize="13" fontWeight="700" textAnchor="middle">BATT −</text>
              {/* Sensor / Harness node */}
              <rect x="295" y="120" width="130" height="65" rx="8" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
              <text x="360" y="158" fill="#7DD3FC" fontSize="12" fontWeight="700" textAnchor="middle">PLUG / DUCT</text>
              {/* Main assembly bolt ring */}
              <circle cx="540" cy="210" r="64" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
              {[[495, 165], [585, 165], [495, 255], [585, 255]].map(([bx, by], i) => (
                <g key={i}>
                  <circle cx={bx} cy={by} r="10" fill="#F59E0B" stroke="#0B0E12" strokeWidth="2" />
                  <text x={bx} y={by + 4} fill="#111317" fontSize="9" fontWeight="700" textAnchor="middle">B{i + 1}</text>
                </g>
              ))}
              {/* Focus Reticle */}
              <circle cx={focus.x} cy={focus.y} r="44" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="7 5" />
            </g>
          </svg>
        </div>

        {/* Steps List */}
        <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 15 }}>{lang === 'ar' ? task.title_ar : task.title_en}</h3>
          {steps.map((st, idx) => (
            <button
              key={idx}
              className="panel-flat"
              onClick={() => setViewState({ stepIdx: idx, zoom: st.focus.z })}
              style={{
                padding: '10px 12px', textAlign: 'start',
                borderColor: idx === curIdx ? 'var(--amber)' : 'var(--border)',
                background: idx === curIdx ? 'var(--amber-soft)' : 'var(--surface-2)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <strong style={{ fontSize: 13 }}>{st.stage ? `${st.stage} · ` : ''}{lang === 'ar' ? st.title_ar : st.title_en}</strong>
                <span className="badge badge-amber mono">#{st.step}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{lang === 'ar' ? st.detail_ar : st.detail_en}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
