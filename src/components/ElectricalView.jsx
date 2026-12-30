import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, Eye, EyeOff, Lock, Unlock, PenTool, Minus, Undo2, Trash2, Zap, Plus
} from 'lucide-react';
import elecData from '../data/factory/electrical.json';
import FordFuseBoxView from './FordFuseBoxView.jsx';

function ComponentSymbol({ comp }) {
  const { type, x, y, label, pins } = comp;
  if (type === 'relay4' || type === 'relay5') {
    const pinList = type === 'relay5'
      ? [{ k: '30', dx: -26, dy: 24 }, { k: '87', dx: 0, dy: -24 }, { k: '87a', dx: 26, dy: -24 }, { k: '85', dx: -26, dy: -24 }, { k: '86', dx: 26, dy: 24 }]
      : [{ k: '30', dx: -22, dy: 22 }, { k: '87', dx: 22, dy: -22 }, { k: '85', dx: -22, dy: -22 }, { k: '86', dx: 22, dy: 22 }];
    return (
      <g transform={`translate(${x},${y})`}>
        <rect x="-34" y="-26" width="68" height="52" rx="6" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
        <text x="0" y="4" fill="#F8FAFC" fontSize="11" fontWeight="700" textAnchor="middle">{label}</text>
        {(pins || pinList).map((p) => (
          <g key={p.k}>
            <circle cx={p.dx} cy={p.dy} r="5" fill="#F59E0B" stroke="#0B0E12" strokeWidth="1.5" />
            <text x={p.dx} y={p.dy > 0 ? p.dy + 14 : p.dy - 9} fill="#FCD34D" fontSize="9.5" fontFamily="monospace" textAnchor="middle">{p.k}</text>
          </g>
        ))}
      </g>
    );
  }
  if (type === 'fuse') {
    return (
      <g transform={`translate(${x},${y})`}>
        <rect x="-26" y="-12" width="52" height="24" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
        <path d="M -26 0 H -14 Q 0 -10 14 0 H 26" fill="none" stroke="#38BDF8" strokeWidth="2" />
        <text x="0" y="24" fill="#7DD3FC" fontSize="10" fontWeight="700" textAnchor="middle">{label}</text>
      </g>
    );
  }
  if (type === 'resistor') {
    return (
      <g transform={`translate(${x},${y})`}>
        <path d="M -32 0 H -20 L -15 -9 L -7 9 L 1 -9 L 9 9 L 17 -9 L 22 0 H 32" fill="none" stroke="#A78BFA" strokeWidth="2.5" />
        <text x="0" y="22" fill="#C4B5FD" fontSize="10" fontWeight="700" textAnchor="middle">{label}</text>
      </g>
    );
  }
  if (type === 'switch') {
    return (
      <g transform={`translate(${x},${y})`}>
        <line x1="-26" y1="0" x2="-10" y2="0" stroke="#10B981" strokeWidth="2.5" />
        <line x1="-10" y1="0" x2="10" y2="-11" stroke="#10B981" strokeWidth="2.5" />
        <line x1="10" y1="0" x2="26" y2="0" stroke="#10B981" strokeWidth="2.5" />
        <circle cx="-10" cy="0" r="3.5" fill="#10B981" />
        <circle cx="10" cy="0" r="3.5" fill="#10B981" />
        <text x="0" y="18" fill="#6EE7B7" fontSize="10" fontWeight="700" textAnchor="middle">{label}</text>
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1="0" y1="-16" x2="0" y2="0" stroke="#94A3B8" strokeWidth="2.5" />
      <line x1="-14" y1="0" x2="14" y2="0" stroke="#94A3B8" strokeWidth="2.5" />
      <line x1="-9" y1="6" x2="9" y2="6" stroke="#94A3B8" strokeWidth="2" />
      <line x1="-4" y1="12" x2="4" y2="12" stroke="#94A3B8" strokeWidth="2" />
      <text x="0" y="25" fill="#CBD5E1" fontSize="9.5" textAnchor="middle">{label || 'GND'}</text>
    </g>
  );
}

export default function ElectricalView({ lang, vehicle, userState, updateUserState, notify }) {
  const sheet = useMemo(() => elecData.find((d) => d.vehicle_id === vehicle.id) || elecData[0], [vehicle.id]);
  const [selectedCircuit, setSelectedCircuit] = useState(sheet.circuits[0]?.id || null);
  const [openFuseBox, setOpenFuseBox] = useState(null); // "interior" | "engine" | null
  const [tool, setTool] = useState('select'); // select | freehand | line | relay4 | relay5 | fuse | resistor | switch | ground
  const [wireColor, setWireColor] = useState('#F59E0B');
  const [drawingPts, setDrawingPts] = useState([]);
  const [lineStart, setLineStart] = useState(null);
  const svgRef = useRef(null);

  const isFord =
    vehicle?.id?.toLowerCase().includes('ford') ||
    vehicle?.id?.toLowerCase().includes('crown') ||
    vehicle?.name_ar?.includes('فورد') ||
    vehicle?.name_en?.toLowerCase().includes('crown');

  const layer = userState.customWiring[vehicle.id] || { show: true, locked: false, strokes: [], components: [] };
  const activeCircuit = sheet.circuits.find((c) => c.id === selectedCircuit) || null;

  // عرض علبة الفيوزات التفاعلية (الداخلية أو الخارجية) عند الضغط عليها
  if (openFuseBox) {
    return (
      <FordFuseBoxView
        initialBox={openFuseBox}
        onBack={() => setOpenFuseBox(null)}
      />
    );
  }

  const setLayer = (updater) => {
    updateUserState((prev) => {
      const cur = prev.customWiring[vehicle.id] || { show: true, locked: false, strokes: [], components: [] };
      const next = typeof updater === 'function' ? updater(cur) : updater;
      return { ...prev, customWiring: { ...prev.customWiring, [vehicle.id]: next } };
    });
  };

  const getSvgCoords = (e) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM().inverse();
    const res = pt.matrixTransform(ctm);
    return { x: Math.round(res.x), y: Math.round(res.y) };
  };

  const handlePointerDown = (e) => {
    if (!layer.show || layer.locked) return;
    const { x, y } = getSvgCoords(e);
    if (['relay4', 'relay5', 'fuse', 'resistor', 'switch', 'ground'].includes(tool)) {
      let label = tool.toUpperCase();
      if (tool === 'relay4' || tool === 'relay5') {
        const amp = window.prompt(lang === 'ar' ? 'أدخِل أمبير الكتاوت (مثال: 30A / 40A / 80A):' : 'Enter Relay Amp Rating (e.g., 30A / 40A / 80A):', '40A');
        if (!amp) return;
        label = `RLY ${amp}`;
      } else if (tool === 'fuse') {
        const amp = window.prompt(lang === 'ar' ? 'أدخِل قيمة الفيوز (مثال: 15A / 20A / 30A):' : 'Enter Fuse Rating (e.g., 15A / 20A / 30A):', '20A');
        if (!amp) return;
        label = `FUSE ${amp}`;
      } else if (tool === 'resistor') {
        const val = window.prompt(lang === 'ar' ? 'أدخِل قيمة المقاومة (مثال: 1kΩ / 470Ω):' : 'Enter Resistor Value (e.g., 1kΩ / 470Ω):', '1kΩ');
        if (!val) return;
        label = val;
      } else if (tool === 'switch') {
        label = 'SW';
      } else {
        label = 'GND';
      }
      setLayer((cur) => ({ ...cur, components: [...cur.components, { id: Date.now(), type: tool, x, y, label }] }));
      notify(lang === 'ar' ? `تمت إضافة ${label}` : `Added ${label}`);
      return;
    }
    if (tool === 'freehand') {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setDrawingPts([[x, y]]);
    } else if (tool === 'line') {
      if (!lineStart) {
        setLineStart([x, y]);
      } else {
        const dx = Math.abs(x - lineStart[0]);
        const dy = Math.abs(y - lineStart[1]);
        const endPt = dx < 16 ? [lineStart[0], y] : dy < 16 ? [x, lineStart[1]] : [x, y];
        const d = `M ${lineStart[0]} ${lineStart[1]} L ${endPt[0]} ${endPt[1]}`;
        setLayer((cur) => ({ ...cur, strokes: [...cur.strokes, { id: Date.now(), d, color: wireColor }] }));
        setLineStart(null);
      }
    }
  };

  const handlePointerMove = (e) => {
    if (tool !== 'freehand' || drawingPts.length === 0 || layer.locked) return;
    const { x, y } = getSvgCoords(e);
    setDrawingPts((prev) => [...prev, [x, y]]);
  };

  const handlePointerUp = () => {
    if (tool === 'freehand' && drawingPts.length > 1) {
      const d = drawingPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
      setLayer((cur) => ({ ...cur, strokes: [...cur.strokes, { id: Date.now(), d, color: wireColor }] }));
    }
    setDrawingPts([]);
  };

  const undoLast = () => {
    setLayer((cur) => {
      if (cur.components.length > 0 && cur.strokes.length > 0) {
        const lastC = cur.components[cur.components.length - 1].id;
        const lastS = cur.strokes[cur.strokes.length - 1].id;
        return lastC >= lastS
          ? { ...cur, components: cur.components.slice(0, -1) }
          : { ...cur, strokes: cur.strokes.slice(0, -1) };
      }
      if (cur.components.length > 0) return { ...cur, components: cur.components.slice(0, -1) };
      return { ...cur, strokes: cur.strokes.slice(0, -1) };
    });
  };

  const clearOverlay = () => {
    if (!window.confirm(lang === 'ar' ? 'مسح كل تعديلات الرسم والكتاوتات المضافة؟' : 'Clear all custom wiring drawings?')) return;
    setLayer((cur) => ({ ...cur, strokes: [], components: [] }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="alert-bar">
        <AlertTriangle size={18} style={{ color: 'var(--amber)', flexShrink: 0 }} />
        <span>{lang === 'ar' ? sheet.disclaimer_ar : sheet.disclaimer_en}</span>
      </div>

      {/* أول شغلتين في القائمة: علبة الفيوزات الداخلية + الخارجية (فورد كراون فيكتوريا 2007) */}
      {isFord && (
        <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ fontSize: 15, marginBottom: 4, color: 'var(--amber)' }}>
            {lang === 'ar' ? 'علب الفيوزات التفاعلية — كراون فيكتوريا 2007' : 'Interactive Fuse Boxes — 2007 Crown Victoria'}
          </h3>
          <div className="cards-auto" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
            <button
              className="panel-flat"
              onClick={() => setOpenFuseBox('interior')}
              style={{
                padding: '14px',
                textAlign: 'start',
                borderColor: 'var(--amber)',
                background: 'var(--amber-soft)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>
                  {lang === 'ar' ? '1. علبة الفيوزات الداخلية (تحت الدركسون)' : '1. Interior Fuse Box (Under Dash)'}
                </span>
                <span className="badge badge-muted mono">CJB</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4 }}>
                {lang === 'ar'
                  ? 'اضغط لعرض العلبة التفاعلية بالألوان + القائمة الكاملة (الولاعة، المسجل، الطبلون، الأبواب...)'
                  : 'Tap for interactive color-coded box + full list (Cigar lighter, Radio, Cluster, Doors...)'}
              </div>
            </button>

            <button
              className="panel-flat"
              onClick={() => setOpenFuseBox('engine')}
              style={{
                padding: '14px',
                textAlign: 'start',
                borderColor: 'var(--amber)',
                background: 'var(--amber-soft)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>
                  {lang === 'ar' ? '2. علبة الفيوزات الخارجية (الكبوت)' : '2. Engine Bay Fuse Box (Under Hood)'}
                </span>
                <span className="badge badge-muted mono">BJB</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4 }}>
                {lang === 'ar'
                  ? 'اضغط لعرض العلبة التفاعلية بالألوان + القائمة الكاملة (الطرمبة، المروحة، الكمبيوتر، السلف...)'
                  : 'Tap for interactive color-coded box + full list (Fuel pump, Fan, PCM, Starter...)'}
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Fuse Grid */}
      <div className="panel panel-pad">
        <h3 style={{ fontSize: 15, marginBottom: 10 }}>{lang === 'ar' ? sheet.title_ar : sheet.title_en}</h3>
        <div className="cards-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))' }}>
          {sheet.fuses.map((f) => (
            <button
              key={f.slot}
              className="panel-flat"
              onClick={() => setSelectedCircuit(f.circuitId)}
              style={{
                padding: '10px 12px',
                textAlign: 'start',
                borderColor: selectedCircuit === f.circuitId ? 'var(--amber)' : 'var(--border)',
                background: selectedCircuit === f.circuitId ? 'var(--amber-soft)' : 'var(--surface-2)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="mono" style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--amber)' }}>{f.slot}</span>
                <span className="badge badge-muted mono">{f.amps}</span>
              </div>
              <div style={{ fontSize: 12.5, marginTop: 4 }}>{lang === 'ar' ? f.name_ar : f.name_en}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Expected Multimeter Reading */}
      {activeCircuit && (
        <div className="panel-flat" style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, borderColor: activeCircuit.color }}>
          <Zap size={18} style={{ color: activeCircuit.color, flexShrink: 0 }} />
          <div>
            <strong style={{ fontSize: 13 }}>{lang === 'ar' ? activeCircuit.name_ar : activeCircuit.name_en}</strong>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{lang === 'ar' ? activeCircuit.expected_v_ar : activeCircuit.expected_v_en}</div>
          </div>
        </div>
      )}

      {/* Custom Mods Toolbar */}
      <div className="panel panel-pad">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10, alignItems: 'center' }}>
          <button className={`btn btn-sm ${layer.show ? 'btn-green' : ''}`} onClick={() => setLayer((c) => ({ ...c, show: !c.show }))}>
            {layer.show ? <Eye size={14} /> : <EyeOff size={14} />} {lang === 'ar' ? 'تعديلاتي الخاصة' : 'Custom Layer'}
          </button>
          <button className={`btn btn-sm ${layer.locked ? 'btn-danger' : ''}`} onClick={() => setLayer((c) => ({ ...c, locked: !c.locked }))}>
            {layer.locked ? <Lock size={14} /> : <Unlock size={14} />} {layer.locked ? (lang === 'ar' ? 'مقفل ضد اللمس' : 'Locked') : (lang === 'ar' ? 'مفتوح للرسم' : 'Unlocked')}
          </button>
          <button className={`btn btn-sm ${tool === 'freehand' ? 'btn-primary' : ''}`} onClick={() => setTool('freehand')}><PenTool size={14} /> {lang === 'ar' ? 'رسم حر' : 'Freehand'}</button>
          <button className={`btn btn-sm ${tool === 'line' ? 'btn-primary' : ''}`} onClick={() => { setTool('line'); setLineStart(null); }}><Minus size={14} /> {lang === 'ar' ? 'خط مستقيم' : 'Line'}</button>
          <button className={`btn btn-sm ${tool === 'relay4' ? 'btn-primary' : ''}`} onClick={() => setTool('relay4')}><Plus size={13} /> Relay 4-Pin</button>
          <button className={`btn btn-sm ${tool === 'relay5' ? 'btn-primary' : ''}`} onClick={() => setTool('relay5')}><Plus size={13} /> Relay 5-Pin</button>
          <button className={`btn btn-sm ${tool === 'fuse' ? 'btn-primary' : ''}`} onClick={() => setTool('fuse')}>Fuse</button>
          <button className={`btn btn-sm ${tool === 'resistor' ? 'btn-primary' : ''}`} onClick={() => setTool('resistor')}>Resistor</button>
          <button className={`btn btn-sm ${tool === 'switch' ? 'btn-primary' : ''}`} onClick={() => setTool('switch')}>Switch</button>
          <button className={`btn btn-sm ${tool === 'ground' ? 'btn-primary' : ''}`} onClick={() => setTool('ground')}>GND</button>

          {['#F59E0B', '#EF4444', '#38BDF8', '#10B981', '#F8FAFC'].map((clr) => (
            <button
              key={clr}
              onClick={() => setWireColor(clr)}
              aria-label={`Color ${clr}`}
              style={{
                width: 24, height: 24, borderRadius: 6, background: clr,
                border: wireColor === clr ? '2px solid #FFFFFF' : '1px solid #475569'
              }}
            />
          ))}

          <button className="btn btn-sm" onClick={undoLast}><Undo2 size={14} /></button>
          <button className="btn btn-sm btn-danger" onClick={clearOverlay}><Trash2 size={14} /></button>
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 760 400"
          className="svg-board"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* Blueprint grid */}
          <defs>
            <pattern id="awgrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="760" height="400" fill="url(#awgrid)" />

          {/* Factory Demo Circuits */}
          {sheet.circuits.map((c) => {
            const isActive = c.id === selectedCircuit;
            return (
              <g key={c.id} opacity={isActive ? 1 : 0.25} style={{ cursor: 'pointer' }} onClick={() => setSelectedCircuit(c.id)}>
                <path d={c.path} fill="none" stroke={c.color} strokeWidth={isActive ? 5 : 2.5} strokeLinecap="round" strokeLinejoin="round" />
                {c.nodes.map((n, i) => (
                  <g key={i}>
                    <circle cx={n.x} cy={n.y} r={isActive ? 7 : 5} fill={c.color} stroke="#0B0E12" strokeWidth="2" />
                    <text x={n.x} y={n.y - 12} fill={c.color} fontSize="11" fontWeight="700" textAnchor="middle">{n.label}</text>
                  </g>
                ))}
              </g>
            );
          })}

          {/* Custom User Mods Overlay */}
          {layer.show && (
            <g>
              {layer.strokes.map((s) => (
                <path key={s.id} d={s.d} fill="none" stroke={s.color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="none" />
              ))}
              {drawingPts.length > 1 && (
                <path d={drawingPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ')} fill="none" stroke={wireColor} strokeWidth="3.5" strokeLinecap="round" />
              )}
              {lineStart && <circle cx={lineStart[0]} cy={lineStart[1]} r="6" fill={wireColor} stroke="#FFFFFF" strokeWidth="1.5" />}
              {layer.components.map((cp) => <ComponentSymbol key={cp.id} comp={cp} />)}
            </g>
          )}
        </svg>
        <div style={{ fontSize: 11.5, color: 'var(--ink-dim)', marginTop: 8 }}>
          {lang === 'ar'
            ? 'ملاحظة: انقر على أداة (Relay 4-Pin / 5-Pin / Fuse / خط مستقيم) ثم اضغط في أي مكان على المخطط للإضافة. جميع التعديلات تُحفظ تلقائياً داخل جهازك.'
            : 'Tip: Select a component (Relay 4/5-Pin, Fuse, Line) then tap on the schematic canvas to place. All mods auto-save locally.'}
        </div>
      </div>
    </div>
  );
}
