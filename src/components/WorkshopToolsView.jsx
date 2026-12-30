import React, { useEffect, useMemo, useState } from 'react';
import {
  Zap,
  BatteryCharging,
  Gauge,
  Compass,
  Flashlight,
  ArrowLeftRight,
  FlaskConical,
  Cpu,
  Wrench
} from 'lucide-react';

const AWG_TABLE = [
  { awg: 18, mm2: 0.82, ohmPerMeter: 0.02095, maxAmps: 10 },
  { awg: 16, mm2: 1.31, ohmPerMeter: 0.01318, maxAmps: 15 },
  { awg: 14, mm2: 2.08, ohmPerMeter: 0.00829, maxAmps: 20 },
  { awg: 12, mm2: 3.31, ohmPerMeter: 0.00521, maxAmps: 25 },
  { awg: 10, mm2: 5.26, ohmPerMeter: 0.00328, maxAmps: 35 },
  { awg: 8, mm2: 8.37, ohmPerMeter: 0.00206, maxAmps: 55 },
  { awg: 6, mm2: 13.3, ohmPerMeter: 0.00129, maxAmps: 75 },
  { awg: 4, mm2: 21.2, ohmPerMeter: 0.000815, maxAmps: 105 },
  { awg: 2, mm2: 33.6, ohmPerMeter: 0.000513, maxAmps: 140 },
  { awg: 0, mm2: 53.5, ohmPerMeter: 0.000323, maxAmps: 190 }
];

const FUSE_COLORS = [
  { amps: 2, name_ar: 'رمادي', name_en: 'Gray', hex: '#94A3B8' },
  { amps: 3, name_ar: 'بنفسجي', name_en: 'Violet', hex: '#A855F7' },
  { amps: 5, name_ar: 'برتقالي / بيج', name_en: 'Tan / Orange', hex: '#D97706' },
  { amps: 7.5, name_ar: 'بني', name_en: 'Brown', hex: '#92400E' },
  { amps: 10, name_ar: 'أحمر', name_en: 'Red', hex: '#DC2626' },
  { amps: 15, name_ar: 'أزرق', name_en: 'Blue', hex: '#2563EB' },
  { amps: 20, name_ar: 'أصفر', name_en: 'Yellow', hex: '#EAB308' },
  { amps: 25, name_ar: 'شفاف / أبيض', name_en: 'Clear / White', hex: '#E2E8F0' },
  { amps: 30, name_ar: 'أخضر', name_en: 'Green', hex: '#16A34A' },
  { amps: 40, name_ar: 'كهرماني / برتقالي', name_en: 'Amber', hex: '#F97316' }
];

const RELAY_PINS = [
  { pin: '30', ar: 'الدخل الرئيسي (+12V من البطارية عبر فيوز)', en: 'Common Power In (+12V fused)' },
  { pin: '85', ar: 'ملف الكتاوت — أرضي (- / Ground)', en: 'Coil Ground (-)' },
  { pin: '86', ar: 'ملف الكتاوت — إشارة السويتش (+ Trigger)', en: 'Coil Trigger (+12V from switch)' },
  { pin: '87', ar: 'الخرج الرئيسي (NO) — يعمل عند تشغيل الكتاوت', en: 'Normally Open Out (active when energized)' },
  { pin: '87a', ar: 'الخرج العكسي (NC) — يعمل عند إطفاء الكتاوت (5-Pin فقط)', en: 'Normally Closed Out (5-Pin only)' }
];

const FRACTION_REFS = [
  ['1/4"', '6.35 مم'],
  ['5/16"', '7.94 مم'],
  ['3/8"', '9.53 مم'],
  ['7/16"', '11.11 مم'],
  ['1/2"', '12.70 مم'],
  ['9/16"', '14.29 مم'],
  ['5/8"', '15.88 مم'],
  ['3/4"', '19.05 مم'],
  ['13/16"', '20.64 مم'],
  ['7/8"', '22.23 مم']
];

export default function WorkshopToolsView({ lang, onFlashlight }) {
  const isAr = lang === 'ar';
  const [tab, setTab] = useState('wire');

  // 1) حاسبة الأسلاك والفيوزات
  const [sysVolts, setSysVolts] = useState(12);
  const [loadAmps, setLoadAmps] = useState(15);
  const [runMeters, setRunMeters] = useState(3);
  const [maxDropPct, setMaxDropPct] = useState(3);

  const wireResult = useMemo(() => {
    const volts = Math.max(1, Number(sysVolts) || 12);
    const amps = Math.max(0.1, Number(loadAmps) || 1);
    const totalLengthM = Math.max(0.2, (Number(runMeters) || 1) * 2); // رايح + راجع
    const maxDropV = volts * (Number(maxDropPct) / 100);

    const recommendedFuse = Math.ceil((amps * 1.25) / 5) * 5;
    let pick = AWG_TABLE[AWG_TABLE.length - 1];
    for (const row of AWG_TABLE) {
      const dropV = amps * totalLengthM * row.ohmPerMeter;
      if (dropV <= maxDropV && row.maxAmps >= amps * 1.15) {
        pick = row;
        break;
      }
    }
    const actualDropV = amps * totalLengthM * pick.ohmPerMeter;
    const actualDropPct = (actualDropV / volts) * 100;
    const powerLossW = actualDropV * amps;
    return { totalLengthM, maxDropV, pick, actualDropV, actualDropPct, powerLossW, recommendedFuse };
  }, [sysVolts, loadAmps, runMeters, maxDropPct]);

  // 2) حاسبة الواط / قانون أوم ومحوّل 12V -> 220V
  const [ohmWatts, setOhmWatts] = useState(100);
  const [ohmVolts, setOhmVolts] = useState(12);
  const [invRatingW, setInvRatingW] = useState(1000);
  const [invEff, setInvEff] = useState(85);
  const [bulbWatts, setBulbWatts] = useState(9);

  const ohmAmps = useMemo(() => {
    const v = Math.max(0.1, Number(ohmVolts) || 12);
    const w = Math.max(0, Number(ohmWatts) || 0);
    return w / v;
  }, [ohmWatts, ohmVolts]);

  const ohmRes = useMemo(() => {
    const v = Math.max(0.1, Number(ohmVolts) || 12);
    return ohmAmps > 0 ? v / ohmAmps : 0;
  }, [ohmAmps, ohmVolts]);

  const invCalc = useMemo(() => {
    const rated = Math.max(10, Number(invRatingW) || 100);
    const safeCont = rated * 0.8; // هامش أمان 80% للتشغيل المستمر
    const bulb = Math.max(0.5, Number(bulbWatts) || 9);
    const countSafe = Math.floor(safeCont / bulb);
    const countMax = Math.floor(rated / bulb);
    const eff = Math.max(0.5, Math.min(1, (Number(invEff) || 85) / 100));
    const dcDrawAtFull = (rated / eff) / 12;
    return { safeCont, countSafe, countMax, dcDrawAtFull };
  }, [invRatingW, invEff, bulbWatts]);

  // 3) حاسبة البطارية ومدة التشغيل
  const [batAh, setBatAh] = useState(100);
  const [batType, setBatType] = useState('agm'); // agm 50% | lifepo4 85%
  const [batLoadW, setBatLoadW] = useState(60);

  const batCalc = useMemo(() => {
    const ah = Math.max(1, Number(batAh) || 100);
    const dod = batType === 'lifepo4' ? 0.85 : 0.5;
    const usableWh = ah * 12 * dod;
    const load = Math.max(1, Number(batLoadW) || 1);
    const hours = usableWh / load;
    const loadAmps12 = load / 12;
    return { usableWh, dodPct: dod * 100, hours, loadAmps12 };
  }, [batAh, batType, batLoadW]);

  // 4) محوّل العزم
  const [torqueVal, setTorqueVal] = useState(50);
  const [torqueUnit, setTorqueUnit] = useState('nm');
  const torqueOut = useMemo(() => {
    const v = Number(torqueVal) || 0;
    const nm = torqueUnit === 'nm' ? v : torqueUnit === 'ftlb' ? v * 1.35582 : v * 0.112985;
    return {
      nm,
      ftlb: nm / 1.35582,
      inlb: nm / 0.112985
    };
  }, [torqueVal, torqueUnit]);

  // 5) محوّل الوحدات (ضغط، حرارة، مقاس)
  const [psiVal, setPsiVal] = useState(35);
  const [tempC, setTempC] = useState(90);
  const [mmVal, setMmVal] = useState(12.7);

  // 6) حاسبة خلط السوائل
  const [mixTotalL, setMixTotalL] = useState(10);
  const [mixConcPct, setMixConcPct] = useState(50);
  const mixCalc = useMemo(() => {
    const total = Math.max(0.1, Number(mixTotalL) || 1);
    const pct = Math.max(0, Math.min(100, Number(mixConcPct) || 50));
    const partA = (total * pct) / 100;
    const partB = total - partA;
    return { partA, partB };
  }, [mixTotalL, mixConcPct]);

  // 7) ميزان الميل الرقمي
  const [tilt, setTilt] = useState({ beta: 0, gamma: 0, supported: false });
  useEffect(() => {
    const handler = (e) => {
      if (typeof e.beta === 'number' || typeof e.gamma === 'number') {
        setTilt({ beta: e.beta || 0, gamma: e.gamma || 0, supported: true });
      }
    };
    window.addEventListener('deviceorientation', handler);
    return () => window.removeEventListener('deviceorientation', handler);
  }, []);

  const tabs = [
    { id: 'wire', label: isAr ? 'الأسلاك والفيوزات' : 'Wire & Fuses', icon: Zap },
    { id: 'power', label: isAr ? 'الواط والمحوّل' : 'Watts & Inverter', icon: Cpu },
    { id: 'battery', label: isAr ? 'البطارية والخلط' : 'Battery & Mix', icon: BatteryCharging },
    { id: 'convert', label: isAr ? 'العزم والوحدات' : 'Torque & Units', icon: ArrowLeftRight },
    { id: 'level', label: isAr ? 'ميزان الميل' : 'Digital Level', icon: Compass }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="panel panel-pad" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: 18 }}>{isAr ? 'أدوات الورشة الأوفلاين' : 'Offline Workshop Tools'}</h2>
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            {isAr
              ? 'حاسبات دقيقة ومراجع كهرباء وميكانيكا جاهزة بدون إنترنت'
              : 'Precision calculators and electrical/mechanical references offline'}
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={onFlashlight}>
          <Flashlight size={15} /> {isAr ? 'كشاف الشاشة الكامل' : 'Full-Screen Light'}
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {tabs.map((x) => {
          const Icon = x.icon;
          return (
            <button
              key={x.id}
              className={`tab-btn ${tab === x.id ? 'active' : ''}`}
              onClick={() => setTab(x.id)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Icon size={15} /> {x.label}
            </button>
          );
        })}
      </div>

      {/* 1. حاسبة الأسلاك والفيوزات والكتاوت */}
      {tab === 'wire' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Zap size={17} color="var(--amber)" />
              {isAr ? 'حاسبة مقاس السلك والفيوز (مع طول الذهاب والإياب)' : 'Wire Gauge & Fuse Calculator (Round-Trip)'}
            </h3>

            <div className="cards-auto">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'جهد النظام (فولت)' : 'System Voltage (V)'}</span>
                <select className="input" value={sysVolts} onChange={(e) => setSysVolts(Number(e.target.value))}>
                  <option value={12}>12V DC ({isAr ? 'سيارة' : 'Car'})</option>
                  <option value={24}>24V DC</option>
                  <option value={48}>48V DC</option>
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'سحب الحمل (أمبير A)' : 'Load Current (A)'}</span>
                <input className="input mono" type="number" min="0.5" step="0.5" value={loadAmps} onChange={(e) => setLoadAmps(e.target.value)} />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'طول السلك (اتجاه واحد بالمتر)' : 'One-Way Length (m)'}</span>
                <input className="input mono" type="number" min="0.5" step="0.5" value={runMeters} onChange={(e) => setRunMeters(e.target.value)} />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'هبوط الجهد المسموح (%)' : 'Max Voltage Drop (%)'}</span>
                <select className="input" value={maxDropPct} onChange={(e) => setMaxDropPct(Number(e.target.value))}>
                  <option value={2}>2% ({isAr ? 'حساس / إلكترونيات' : 'Sensitive'})</option>
                  <option value={3}>3% ({isAr ? 'موصى به للإضاءة والإضافات' : 'Recommended'})</option>
                  <option value={5}>5% ({isAr ? 'عادي / مراوح' : 'Standard'})</option>
                  <option value={10}>10% ({isAr ? 'طوارئ / قصير' : 'Short/Emergency'})</option>
                </select>
              </label>
            </div>

            <div className="panel-flat" style={{ padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'السلك الأنسب' : 'Recommended Wire'}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--amber)' }}>
                  {wireResult.pick.awg} AWG ({wireResult.pick.mm2} mm²)
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'الفيوز المقترح' : 'Suggested Fuse'}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--green)' }}>
                  {wireResult.recommendedFuse} A
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'هبوط الجهد الفعلي' : 'Actual Drop'}</div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 700 }}>
                  {wireResult.actualDropV.toFixed(2)} V ({wireResult.actualDropPct.toFixed(1)}%)
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'طول المسار الكلي (رايح+راجع)' : 'Total Path (x2)'}</div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 700 }}>
                  {wireResult.totalLengthM.toFixed(1)} m · {wireResult.powerLossW.toFixed(1)} W
                </div>
              </div>
            </div>
          </div>

          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 15 }}>{isAr ? 'مرجع أطراف الكتاوت (4-Pin & 5-Pin Relay)' : 'Relay Pinout Reference (4-Pin & 5-Pin)'}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
              {RELAY_PINS.map((r) => (
                <div key={r.pin} className="panel-flat" style={{ padding: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="mono" style={{ width: 38, height: 32, borderRadius: 6, background: 'var(--amber)', color: '#000', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {r.pin}
                  </div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.35 }}>{isAr ? r.ar : r.en}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 15 }}>{isAr ? 'ألوان فيوزات السيارات القياسية (ATO/ATC & Mini)' : 'Standard Blade Fuse Colors'}</h3>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              {isAr ? 'تحقق دائماً من الرقم المطبوع فوق الفيوز وليس اللون وحده.' : 'Always verify the stamped amperage number on the fuse.'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(125px, 1fr))', gap: 8 }}>
              {FUSE_COLORS.map((f) => (
                <div key={f.amps} className="panel-flat" style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, background: f.hex, border: '1px solid rgba(255,255,255,0.2)', flexShrink: 0 }} />
                  <div>
                    <div className="mono" style={{ fontWeight: 800, fontSize: 13 }}>{f.amps}A</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{isAr ? f.name_ar : f.name_en}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. حاسبة الواط / قانون أوم ومحوّل 12V -> 220V */}
      {tab === 'power' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Cpu size={17} color="var(--amber)" />
              {isAr ? 'حاسبة الواط وقانون أوم (W / V / A / Ω)' : 'Watts & Ohm’s Law Calculator'}
            </h3>
            <div className="cards-auto">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'القدرة (واط W)' : 'Power (W)'}</span>
                <input className="input mono" type="number" min="0" value={ohmWatts} onChange={(e) => setOhmWatts(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'الجهد (فولت V)' : 'Voltage (V)'}</span>
                <input className="input mono" type="number" min="0.1" step="0.1" value={ohmVolts} onChange={(e) => setOhmVolts(e.target.value)} />
              </label>
            </div>
            <div className="panel-flat" style={{ padding: 14, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'التيار (أمبير)' : 'Current (Amps)'}</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--amber)' }}>{ohmAmps.toFixed(2)} A</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'المقاومة (أوم)' : 'Resistance (Ω)'}</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--green)' }}>{ohmRes.toFixed(2)} Ω</div>
              </div>
            </div>
          </div>

          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15.5 }}>{isAr ? 'حاسبة محوّل 12V إلى 220V (كم لمبة أو جهاز يشغّل؟)' : '12V → 220V Inverter Load Planner'}</h3>
            <div className="cards-auto">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'قدرة المحوّل (واط)' : 'Inverter Rating (W)'}</span>
                <input className="input mono" type="number" min="10" step="50" value={invRatingW} onChange={(e) => setInvRatingW(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'قدرة اللمبة / الجهاز الواحد (واط)' : 'Device / Bulb Watts (W)'}</span>
                <input className="input mono" type="number" min="1" value={bulbWatts} onChange={(e) => setBulbWatts(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'كفاءة المحوّل (%)' : 'Inverter Efficiency (%)'}</span>
                <input className="input mono" type="number" min="50" max="98" value={invEff} onChange={(e) => setInvEff(e.target.value)} />
              </label>
            </div>
            <div className="panel-flat" style={{ padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'التشغيل الآمن المستمر (80%)' : 'Safe Continuous (80%)'}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--green)' }}>
                  {invCalc.countSafe} {isAr ? 'جهاز / لمبة' : 'units'} ({invCalc.safeCont.toFixed(0)}W)
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'الحد النظري الأقصى' : 'Theoretical Max'}</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 700 }}>{invCalc.countMax} {isAr ? 'جهاز / لمبة' : 'units'}</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'سحب المحوّل من بطارية 12V عند الحمل الكامل' : 'DC Draw @ 12V Full Load'}</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: 'var(--amber)' }}>{invCalc.dcDrawAtFull.toFixed(1)} A</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. البطارية وخلط السوائل */}
      {tab === 'battery' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 6 }}>
              <BatteryCharging size={17} color="var(--amber)" />
              {isAr ? 'حاسبة وقت تشغيل البطارية (الكشتات / بوكس الطاقة)' : 'Battery Runtime Calculator'}
            </h3>
            <div className="cards-auto">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'سعة البطارية (Ah)' : 'Battery Capacity (Ah)'}</span>
                <input className="input mono" type="number" min="5" value={batAh} onChange={(e) => setBatAh(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'نوع البطارية' : 'Battery Chemistry'}</span>
                <select className="input" value={batType} onChange={(e) => setBatType(e.target.value)}>
                  <option value="agm">{isAr ? 'عادية / AGM (استهلاك آمن 50%)' : 'Lead-Acid / AGM (50% DoD)'}</option>
                  <option value="lifepo4">{isAr ? 'ليثيوم LiFePO4 (استهلاك آمن 85%)' : 'LiFePO4 (85% DoD)'}</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'استهلاك الأجهزة (واط)' : 'Total Load (Watts)'}</span>
                <input className="input mono" type="number" min="1" value={batLoadW} onChange={(e) => setBatLoadW(e.target.value)} />
              </label>
            </div>
            <div className="panel-flat" style={{ padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'مدة التشغيل المتوقعة' : 'Estimated Runtime'}</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--amber)' }}>
                  {batCalc.hours.toFixed(1)} {isAr ? 'ساعة' : 'hrs'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'الطاقة القابلة للاستخدام' : 'Usable Energy'}</div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 700 }}>{batCalc.usableWh.toFixed(0)} Wh ({batCalc.dodPct}%)</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'السحب التقريبي بالأمبير' : 'Est. Current Draw'}</div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 700 }}>{batCalc.loadAmps12.toFixed(2)} A</div>
              </div>
            </div>
          </div>

          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FlaskConical size={17} color="var(--amber)" />
              {isAr ? 'حاسبة خلط وتخفيف السوائل والكيماويات' : 'Coolant & Chemical Mix Calculator'}
            </h3>
            <div className="cards-auto">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'الكمية الإجمالية (لتر)' : 'Total Volume (Liters)'}</span>
                <input className="input mono" type="number" min="0.5" step="0.5" value={mixTotalL} onChange={(e) => setMixTotalL(e.target.value)} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5 }}>
                <span>{isAr ? 'نسبة التركيز المطلوبة (%)' : 'Target Concentration (%)'}</span>
                <input className="input mono" type="number" min="1" max="99" value={mixConcPct} onChange={(e) => setMixConcPct(e.target.value)} />
              </label>
            </div>
            <div className="panel-flat" style={{ padding: 14, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'المركز (سائل رديتر / صابون)' : 'Concentrate'}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--amber)' }}>{mixCalc.partA.toFixed(2)} L</div>
              </div>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{isAr ? 'الماء المقطر / العادي' : 'Water'}</div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--green)' }}>{mixCalc.partB.toFixed(2)} L</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. محوّل العزم والوحدات */}
      {tab === 'convert' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 15.5, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Wrench size={17} color="var(--amber)" />
              {isAr ? 'محوّل العزم (Nm ↔ ft-lb ↔ in-lb)' : 'Torque Converter'}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <input className="input mono" style={{ flex: 1, minWidth: 140 }} type="number" value={torqueVal} onChange={(e) => setTorqueVal(e.target.value)} />
              <select className="input" value={torqueUnit} onChange={(e) => setTorqueUnit(e.target.value)}>
                <option value="nm">Nm</option>
                <option value="ftlb">ft-lb</option>
                <option value="inlb">in-lb</option>
              </select>
            </div>
            <div className="panel-flat" style={{ padding: 12, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
              <span className="mono"><strong>{torqueOut.nm.toFixed(2)}</strong> Nm</span>
              <span className="mono"><strong>{torqueOut.ftlb.toFixed(2)}</strong> ft-lb</span>
              <span className="mono"><strong>{torqueOut.inlb.toFixed(1)}</strong> in-lb</span>
            </div>
          </div>

          <div className="panel panel-pad" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div>
              <h4 style={{ fontSize: 14, marginBottom: 6 }}>{isAr ? 'ضغط الكفرات (PSI)' : 'Tire Pressure (PSI)'}</h4>
              <input className="input mono" type="number" value={psiVal} onChange={(e) => setPsiVal(e.target.value)} />
              <div className="mono" style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6 }}>
                {((Number(psiVal) || 0) * 0.0689476).toFixed(2)} BAR · {((Number(psiVal) || 0) * 6.89476).toFixed(0)} kPa
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: 14, marginBottom: 6 }}>{isAr ? 'الحرارة (°C → °F)' : 'Temperature (°C → °F)'}</h4>
              <input className="input mono" type="number" value={tempC} onChange={(e) => setTempC(e.target.value)} />
              <div className="mono" style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6 }}>
                {(((Number(tempC) || 0) * 9) / 5 + 32).toFixed(1)} °F
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: 14, marginBottom: 6 }}>{isAr ? 'المقاس (مم → إنش)' : 'Length (mm → in)'}</h4>
              <input className="input mono" type="number" step="0.1" value={mmVal} onChange={(e) => setMmVal(e.target.value)} />
              <div className="mono" style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 6 }}>
                {((Number(mmVal) || 0) / 25.4).toFixed(3)} in
              </div>
            </div>
          </div>

          <div className="panel panel-pad">
            <h4 style={{ fontSize: 14, marginBottom: 8 }}>{isAr ? 'مرجع سريع للكسور الشائعة (إنش ← مليمتر)' : 'Quick Fraction Reference (Inch → mm)'}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 6 }}>
              {FRACTION_REFS.map(([frac, mm]) => (
                <div key={frac} className="panel-flat" style={{ padding: '6px 8px', display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span className="mono" style={{ fontWeight: 700, color: 'var(--amber)' }}>{frac}</span>
                  <span className="mono">{mm}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. ميزان الميل الرقمي */}
      {tab === 'level' && (
        <div className="panel panel-pad" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <Gauge size={28} color="var(--amber)" />
          <h3 style={{ fontSize: 16 }}>{isAr ? 'ميزان الميل الرقمي' : 'Digital Inclinometer / Level'}</h3>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="panel-flat" style={{ padding: '14px 22px', minWidth: 140 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'الأمامي / الخلفي (Pitch)' : 'Pitch'}</div>
              <div className="mono" style={{ fontSize: 28, fontWeight: 800, color: 'var(--amber)' }}>{tilt.beta.toFixed(1)}°</div>
            </div>
            <div className="panel-flat" style={{ padding: '14px 22px', minWidth: 140 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{isAr ? 'اليمين / اليسار (Roll)' : 'Roll'}</div>
              <div className="mono" style={{ fontSize: 28, fontWeight: 800, color: 'var(--green)' }}>{tilt.gamma.toFixed(1)}°</div>
            </div>
          </div>
          {!tilt.supported && (
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              {isAr ? 'على المحاكي LDPlayer قد لا تتوفر قراءة حساس الميل، يعمل تلقائياً على التابلت.' : 'Gyro/orientation sensors may be unavailable on emulators; works on tablet.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
