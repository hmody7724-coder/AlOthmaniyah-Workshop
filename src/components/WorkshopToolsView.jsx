import React, { useEffect, useState } from 'react';
import { Gauge, Zap, Timer, Compass, Flashlight } from 'lucide-react';

function calcWireGauge(amps, meters) {
  // Simple DC 12V safe recommendation (~3% drop round-trip, Cu rho ~0.0175 Ω·mm²/m)
  const roundTripM = Math.max(0.5, Number(meters) * 2);
  const maxR = (12 * 0.03) / Math.max(0.5, Number(amps));
  const areaMm2 = (0.0175 * roundTripM) / maxR;
  const table = [
    { mm2: 1.5, awg: '16 AWG', maxA: 10 },
    { mm2: 2.5, awg: '14 AWG', maxA: 15 },
    { mm2: 4.0, awg: '12 AWG', maxA: 25 },
    { mm2: 6.0, awg: '10 AWG', maxA: 35 },
    { mm2: 10.0, awg: '8 AWG', maxA: 50 },
    { mm2: 16.0, awg: '6 AWG', maxA: 70 },
    { mm2: 25.0, awg: '4 AWG', maxA: 100 }
  ];
  const pick = table.find((r) => r.mm2 >= areaMm2 && r.maxA >= Number(amps)) || table[table.length - 1];
  const fuse = Math.ceil((Number(amps) * 1.25) / 5) * 5;
  return { ...pick, fuse, calcMm2: areaMm2.toFixed(2) };
}

export default function WorkshopToolsView({ lang, onFlashlight }) {
  const [nm, setNm] = useState('25');
  const [amps, setAmps] = useState('15');
  const [distM, setDistM] = useState('3');
  const [secsLeft, setSecsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [tilt, setTilt] = useState({ beta: null, gamma: null });

  const ftLb = (Number(nm || 0) * 0.737562).toFixed(2);
  const wireRec = calcWireGauge(amps, distM);

  useEffect(() => {
    if (!running || secsLeft <= 0) return;
    const t = setInterval(() => {
      setSecsLeft((s) => {
        if (s <= 1) { setRunning(false); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, secsLeft]);

  useEffect(() => {
    const handler = (e) => setTilt({ beta: e.beta, gamma: e.gamma });
    window.addEventListener('deviceorientation', handler);
    return () => window.removeEventListener('deviceorientation', handler);
  }, []);

  const mm = String(Math.floor(secsLeft / 60)).padStart(2, '0');
  const ss = String(secsLeft % 60).padStart(2, '0');

  return (
    <div className="three-col">
      {/* Torque Converter */}
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7 }}><Gauge size={18} color="#F59E0B" /> {lang === 'ar' ? 'محول العزم (Nm ↔ ft-lb)' : 'Torque Converter'}</h3>
        <input className="input mono" type="number" value={nm} onChange={(e) => setNm(e.target.value)} placeholder="Nm" />
        <div className="panel-flat" style={{ padding: 14, textAlign: 'center' }}>
          <div className="mono" style={{ fontSize: 26, fontWeight: 700, color: 'var(--amber)' }}>{ftLb} ft-lb</div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{nm || 0} Nm ≈ {(Number(nm || 0) * 8.85075).toFixed(1)} in-lb</div>
        </div>
      </div>

      {/* 12V DC Wire Gauge & Fuse Sizing */}
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7 }}><Zap size={18} color="#38BDF8" /> {lang === 'ar' ? 'حاسبة أسلاك وفيوزات 12V DC' : '12V Wire & Fuse Calculator'}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <label style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            {lang === 'ar' ? 'التيار (أمبير A)' : 'Load (Amps)'}
            <input className="input mono" type="number" value={amps} onChange={(e) => setAmps(e.target.value)} />
          </label>
          <label style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            {lang === 'ar' ? 'المسافة (متر ذهاب)' : 'Run length (m)'}
            <input className="input mono" type="number" value={distM} onChange={(e) => setDistM(e.target.value)} />
          </label>
        </div>
        <div className="panel-flat" style={{ padding: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 12.5 }}>{lang === 'ar' ? 'المقاس المقترح:' : 'Recommended:'}</span>
            <strong className="mono" style={{ color: 'var(--cyan)' }}>{wireRec.mm2} mm² ({wireRec.awg})</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12.5 }}>{lang === 'ar' ? 'الفيوز القريب للبطارية:' : 'Suggested Fuse:'}</span>
            <strong className="mono" style={{ color: 'var(--amber)' }}>{wireRec.fuse}A</strong>
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-dim)', marginTop: 6 }}>
            {lang === 'ar' ? 'حساب تقريبي بهبوط جهد 3% لسلك نحاسي؛ طابِق مع أقصى تحمل لعازل السلك.' : '~3% drop copper estimate; verify cable insulation rating.'}
          </div>
        </div>
      </div>

      {/* Timers */}
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h3 style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7 }}><Timer size={18} color="#10B981" /> {lang === 'ar' ? 'مؤقتات الورشة' : 'Workshop Timers'}</h3>
        <div className="mono" style={{ fontSize: 32, fontWeight: 700, textAlign: 'center', padding: '10px 0', color: secsLeft > 0 ? 'var(--green)' : 'var(--ink-muted)' }}>{mm}:{ss}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button className="btn btn-sm" onClick={() => { setSecsLeft(600); setRunning(true); }}>{lang === 'ar' ? '10د تبريد' : '10m Cool'}</button>
          <button className="btn btn-sm" onClick={() => { setSecsLeft(1800); setRunning(true); }}>{lang === 'ar' ? '30د سحب مكيف' : '30m Vac'}</button>
          <button className="btn btn-sm" onClick={() => { setSecsLeft(900); setRunning(true); }}>{lang === 'ar' ? '15د معجون' : '15m RTV'}</button>
          <button className="btn btn-sm btn-danger" onClick={() => { setRunning(false); setSecsLeft(0); }}>{lang === 'ar' ? 'تصفير' : 'Reset'}</button>
        </div>
      </div>

      {/* Digital Spirit Level */}
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h3 style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7 }}><Compass size={18} color="#F59E0B" /> {lang === 'ar' ? 'ميزان ميل رقمي' : 'Spirit Level'}</h3>
        {tilt.beta === null ? (
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            {lang === 'ar'
              ? 'حساس الميل غير متاح على المحاكي حالياً (LDPlayer) — يعمل تلقائياً عند وجود جيروسكوب أو مستشعر تسارع في التابلت.'
              : 'Orientation sensor unavailable on emulator; activates automatically on supported tablet hardware.'}
          </div>
        ) : (
          <div className="mono" style={{ fontSize: 20, fontWeight: 700, textAlign: 'center', color: 'var(--amber)' }}>
            X: {Number(tilt.gamma || 0).toFixed(1)}° · Y: {Number(tilt.beta || 0).toFixed(1)}°
          </div>
        )}
      </div>

      {/* High-Brightness White Screen Flashlight */}
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <h3 style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7 }}><Flashlight size={18} color="#F8FAFC" /> {lang === 'ar' ? 'كشاف الشاشة الكامل' : 'Screen Flashlight'}</h3>
          <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6 }}>
            {lang === 'ar' ? 'يملأ الشاشة باللون الأبيض الكامل لإضاءة الزوايا الضيقة تحت الطبلون أو الشاصي.' : 'Full-screen pure white fill for tight under-dash inspections.'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={onFlashlight}><Flashlight size={16} /> {lang === 'ar' ? 'تشغيل الكشاف' : 'Launch Light'}</button>
      </div>
    </div>
  );
}
