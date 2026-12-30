import React, { useState, useMemo } from "react";
import { Search, X, Zap, MapPin, AlertTriangle } from "lucide-react";

const AMP_COLORS = {
  "2A": "bg-slate-500 border-slate-300 text-white",
  "5A": "bg-amber-600/90 border-amber-400 text-white",
  "7.5A": "bg-amber-800/90 border-amber-500 text-white",
  "10A": "bg-red-600/90 border-red-400 text-white",
  "15A": "bg-blue-600/90 border-blue-400 text-white",
  "20A": "bg-yellow-500/95 border-yellow-300 text-slate-950",
  "25A": "bg-slate-100 border-white text-slate-950",
  "30A": "bg-emerald-600/90 border-emerald-400 text-white",
  "40A": "bg-orange-600/90 border-orange-400 text-white",
  "50A": "bg-rose-700/90 border-rose-400 text-white",
  "20A CB": "bg-zinc-600 border-zinc-400 text-amber-200",
  Relay: "bg-slate-800 border-amber-500/60 text-amber-300",
};

const FUSE_BOXES = {
  engine: {
    id: "engine",
    title: "علبة الفيوزات الخارجية (حجرة المكينة — BJB / PDB)",
    location: "حجرة المحرك جهة السائق بجانب البطارية",
    items: [
      { slot: "1", amp: "30A", type: "fuse", system: "السويتش", label_ar: "تغذية سويتش التشغيل الرئيسي", label_en: "Ignition switch", notes: "تغذية رئيسية لسويتش التشغيل." },
      { slot: "2", amp: "20A", type: "fuse", system: "الكمبيوتر/المقصورة", label_ar: "فتحة السقف / الكونسول العلوي (وأنوار البوليس)", label_en: "Roof opening panel unit, Overhead console", notes: "حسب تجهيز الفئة." },
      { slot: "3", amp: "10A", type: "fuse", system: "المحرك", label_ar: "ذاكرة كمبيوتر المحرك (PCM KAM) وصمام تبخير الوقود", label_en: "PCM keep alive power, EVAP canister vent solenoid", notes: "يحفظ ذاكرة الكمبيوتر؛ فصله يمسح القراءات المتعلمة." },
      { slot: "4", amp: "20A", type: "fuse", system: "الوقود", label_ar: "كتاوت طرمبة البنزين", label_en: "Fuel pump relay", notes: "أول فيوز تفحصه إذا السيارة تدور ولا تشتغل." },
      { slot: "5", amp: "10A", type: "fuse", system: "التعليق", label_ar: "وحدة ديناميكية المركبة / الهيدروليك (VDM / RASM)", label_en: "Vehicle Dynamics Module (VDM) / Rear Air Suspension", notes: "خاص بالسيارات المجهزة بهيدروليك خلفي." },
      { slot: "6", amp: "15A", type: "fuse", system: "الشحن", label_ar: "الدينمو (Generator)", label_en: "Generator", notes: "مهم جداً لفحص دائرة شحن الدينمو ولمبة البطارية." },
      { slot: "7", amp: "30A", type: "fuse", system: "المحرك", label_ar: "كتاوت تغذية كمبيوتر المحرك (PCM Power Relay)", label_en: "PCM power relay", notes: "تغذية رئيسية لكمبيوتر المكينة." },
      { slot: "8", amp: "20A", type: "fuse", system: "الأبواب", label_ar: "وحدة باب السائق (DDM) وقفل الأبواب والشنطة", label_en: "Driver Door Module (DDM), Power door locks", notes: "يتحكم بسنترلوك الأبواب وفتح الشنطة." },
      { slot: "9", amp: "15A", type: "fuse", system: "الإشعال", label_ar: "كتاوت الكويلات (Ignition Coils Relay)", label_en: "Ignition coils relay", notes: "انقطاعه يقطع الشرارة عن جميع الكويلات الثمانية." },
      { slot: "10", amp: "20A", type: "fuse", system: "البوري", label_ar: "كتاوت البوري (Horn Relay)", label_en: "Horn relay", notes: "تغذية البوري." },
      { slot: "11", amp: "15A", type: "fuse", system: "المكيف", label_ar: "كتاوت كلتش كمبروسر المكيف", label_en: "A/C clutch relay", notes: "إذا كلتش الكمبروسر ما يشبك، افحصه مع كتاوت 201." },
      { slot: "12", amp: "20A", type: "fuse", system: "الصوت/الفلشر", label_ar: "مضخم الصوت (Subwoofer) / كتلة الفلشر", label_en: "Subwoofer amplifier, Emergency flasher relay block", notes: "في الفئات المجهزة بمضخم صوت." },
      { slot: "13", amp: "20A", type: "fuse", system: "الطاقة", label_ar: "مخرج الطاقة الإضافي (PowerPoint)", label_en: "PowerPoint", notes: "فيش الولاعة الإضافي." },
      { slot: "14", amp: "20A", type: "fuse", system: "الفرامل", label_ar: "حساس دعاسة الفرامل ومفتاح فصل مثبت السرعة", label_en: "Brake pedal position switch, Deactivate switch", notes: "يؤثر على لمبات الفرامل وفك تعشيقة القير ومثبت السرعة." },
      { slot: "15", amp: "15A", type: "fuse", system: "الإضاءة", label_ar: "كتاوت كشافات الضباب", label_en: "Fog lamp relay", notes: "خاص بكشافات الضباب الأمامية." },
      { slot: "16", amp: "20A", type: "fuse", system: "المقاعد", label_ar: "تدفئة المقاعد الأمامية", label_en: "Heated seat module (Driver & Passenger)", notes: "إن وجدت في الفئة." },
      { slot: "19", amp: "15A", type: "fuse", system: "الوقود", label_ar: "البخاخات الثمانية (Fuel Injectors 1-8)", label_en: "Fuel injectors 1 through 8", notes: "يغذي البخاخات؛ احتراقه يوقف عمل البخاخات." },
      { slot: "20", amp: "15A", type: "fuse", system: "المحرك", label_ar: "كمبيوتر المحرك (PCM)", label_en: "Powertrain Control Module (PCM)", notes: "تغذية إضافية لوحدة PCM." },
      { slot: "24", amp: "10A", type: "fuse", system: "المرايا/الزجاج", label_ar: "تسخين المرايا الجانبية ومفتاح مزيل ضباب الزجاج الخلفي", label_en: "Exterior rear view mirrors, Rear window defrost switch", notes: "دائرة تسخين المرايا والزجاج الخلفي." },
      { slot: "101", amp: "40A", type: "fuse", system: "المكيف", label_ar: "كتاوت مروحة المكيف الداخلية (Blower Motor)", label_en: "Blower motor relay (JCase)", notes: "فيوز كبير JCase لمروحة المكيف الداخلية." },
      { slot: "102", amp: "50A", type: "fuse", system: "التبريد", label_ar: "وحدة مروحة تبريد المحرك (Cooling Fan Module)", label_en: "Engine cooling fan module (JCase)", notes: "مهم جداً في حرارة الصيف بالسعودية؛ افحص قاعدته من الذوبان." },
      { slot: "103", amp: "50A", type: "fuse", system: "توزيع", label_ar: "تغذية رئيسية للعلبة الداخلية (CJB Feed #1)", label_en: "Central Junction Box (CJB) Feed #1", notes: "يغذي فيوزات داخلية (10, 12, 14, 16, 18)." },
      { slot: "104", amp: "40A", type: "fuse", system: "توزيع", label_ar: "تغذية رئيسية للعلبة الداخلية (CJB Feed #2)", label_en: "Central Junction Box (CJB) Feed #2", notes: "يغذي فيوزات داخلية (2, 4, 6, 8, 19, 21, 23, 25)." },
      { slot: "105", amp: "30A", type: "fuse", system: "السلف", label_ar: "كتاوت السلف (Starter Relay)", label_en: "Starter relay (JCase)", notes: "تغذية دقمة السلف." },
      { slot: "106", amp: "40A", type: "fuse", system: "الفرامل", label_ar: "مضخة نظام مانع الانغلاق (ABS Pump)", label_en: "ABS module (Pump)", notes: "تغذية مضخة الـ ABS." },
      { slot: "107", amp: "40A", type: "fuse", system: "الزجاج", label_ar: "كتاوت تسخين الزجاج الخلفي", label_en: "Rear window defrost relay", notes: "تغذية خطوط التسخين الخلفية." },
      { slot: "109", amp: "20A", type: "fuse", system: "الفرامل", label_ar: "صمامات نظام ABS (Valves)", label_en: "ABS module (Valves)", notes: "تغذية صمامات وحدة ABS." },
      { slot: "110", amp: "30A", type: "fuse", system: "المساحات", label_ar: "دينمو مساحات الزجاج الأمامي", label_en: "Windshield wiper motor", notes: "تغذية محرك المساحات." },
      { slot: "112", amp: "30A", type: "fuse", system: "التعليق", label_ar: "كمبروسر الهيدروليك الخلفي", label_en: "Air suspension compressor relay", notes: "للفئات المجهزة بهيدروليك." },
      { slot: "601", amp: "20A CB", type: "fuse", system: "المقاعد", label_ar: "قاطع دائرة المقاعد الكهربائية والشنطة", label_en: "Circuit Breaker: Power seats, Lumbar, Trunk release 2", notes: "قاطع حراري ذاتي الرجوع للمقاعد." },
      { slot: "602", amp: "20A CB", type: "fuse", system: "الملحقات", label_ar: "قاطع دائرة كتاوت الملحقات (Accessory Relay)", label_en: "Circuit Breaker: Accessory relay", notes: "قاطع حراري للنوافذ والملحقات." },
      { slot: "R201", amp: "Relay", type: "relay", system: "المكيف", label_ar: "كتاوت كلتش كمبروسر المكيف (201)", label_en: "A/C Clutch Relay (201)", notes: "يتحكم بتعشيق كلتش الكمبروسر." },
      { slot: "R203", amp: "Relay", type: "relay", system: "الإشعال", label_ar: "كتاوت الكويلات (203)", label_en: "Ignition Coil Relay (203)", notes: "يغذي الكويلات بالكهرباء." },
      { slot: "R204", amp: "Relay", type: "relay", system: "المحرك", label_ar: "كتاوت الكمبيوتر الرئيسي (PCM Relay 204)", label_en: "PCM Power Relay (204)", notes: "كتاوت رئيسي لتشغيل الكمبيوتر." },
      { slot: "R206", amp: "Relay", type: "relay", system: "الوقود", label_ar: "كتاوت طرمبة البنزين (Fuel Relay 206)", label_en: "Fuel Pump Relay (206)", notes: "يرسل الطاقة لوحدة التحكم بطرمبة البنزين FPDM." },
      { slot: "R209", amp: "Relay", type: "relay", system: "البوري", label_ar: "كتاوت البوري (Horn Relay 209)", label_en: "Horn Relay (209)", notes: "كتاوت البوري." },
    ],
  },
  interior: {
    id: "interior",
    title: "علبة الفيوزات الداخلية (تحت الدركسون — CJB)",
    location: "أسفل الطبلون جهة السائق فوق دعاسة الفرامل",
    items: [
      { slot: "F1", amp: "10A", type: "fuse", system: "القير", label_ar: "حساس وضع القير (DTR Sensor)", label_en: "Digital Transmission Range (DTR) sensor", notes: "مهم لقراءة تعشيقة القير وتشغيل لمبة الريوس." },
      { slot: "F2", amp: "7.5A", type: "fuse", system: "الطبلون/الأبواب", label_ar: "الطبلون، المرايا، سنترلوك الأبواب، فتح الشنطة، DDM", label_en: "Instrument cluster, DDM, Door locks, Mirrors, Trunk switch", notes: "أحد أهم فيوزات الطبلون؛ افحصه في مشكلة انطفاء الطبلون." },
      { slot: "F3", amp: "5A", type: "fuse", system: "الصوت", label_ar: "كتم الصوت عند التشغيل (Audio Mute)", label_en: "Audio unit (Ignition START)", notes: "فيوز 5A برتقالي." },
      { slot: "F4", amp: "10A", type: "fuse", system: "الإضاءة", label_ar: "حساس الإضاءة التلقائي ووحدة الإضاءة (LCM)", label_en: "Autolamp sensor, Lighting Control Module (LCM)", notes: "مسؤول عن عمل الأنوار الأوتوماتيكية." },
      { slot: "F5", amp: "7.5A", type: "fuse", system: "الإضاءة", label_ar: "وحدة التحكم بالإضاءة (LCM - Run/Acc)", label_en: "Lighting Control Module (LCM)", notes: "تغذية وحدة LCM." },
      { slot: "F8", amp: "10A", type: "fuse", system: "المكيف", label_ar: "شاشة المكيف الإلكتروني (EATC)", label_en: "Electronic Automatic Temperature Control (EATC)", notes: "تغذية ذاكرة وحدة المكيف الإلكتروني." },
      { slot: "F9", amp: "7.5A", type: "fuse", system: "المقصورة", label_ar: "إضاءة أزرار الأبواب، المسجل، المرآة التلقائية، ملف كتاوت النوافذ", label_en: "Switch illumination, Radio, Electrochromatic mirror, Window relay coil", notes: "إذا وقفت جميع النوافذ معاً، افحص هذا الفيوز." },
      { slot: "F10", amp: "15A", type: "fuse", system: "الإشارات", label_ar: "إشارات الانعطاف (Multifunction Switch)", label_en: "Multifunction switch (Turn signals)", notes: "عصا الإشارات." },
      { slot: "F11", amp: "15A", type: "fuse", system: "المساحات", label_ar: "مفتاح المساحات والغسالة (Multifunction Switch)", label_en: "Multifunction switch (Wipers)", notes: "تحكم المساحات." },
      { slot: "F12", amp: "15A", type: "fuse", system: "الصوت", label_ar: "المسجل (Audio Unit)", label_en: "Audio unit", notes: "التغذية الرئيسية للمسجل." },
      { slot: "F13", amp: "10A", type: "fuse", system: "الطبلون/ABS", label_ar: "الطبلون، وحدة ABS، وحدة الهيدروليك / VAPS", label_en: "Instrument cluster, ABS module, Air suspension / VAPS", notes: "ثاني فيوز مرتبط مباشرة بالطبلون مع فتح السويتش." },
      { slot: "F14", amp: "15A", type: "fuse", system: "الدواسات", label_ar: "مفتاح تقديم وتأخير الدواسات", label_en: "Adjustable pedal switch", notes: "إن وجدت ميزة تحريك الدواسات." },
      { slot: "F15", amp: "10A", type: "fuse", system: "المكيف", label_ar: "لوحة تحكم المكيف وملف كتاوت المروحة الداخلية", label_en: "EATC / Mode switch, Blower motor relay coil", notes: "انقطاعه يوقف تشغيل مروحة المكيف الداخلية." },
      { slot: "F16", amp: "20A", type: "fuse", system: "الفحص", label_ar: "منفذ الفحص OBD-II (DLC) والولاعة الأمامية", label_en: "Data Link Connector (DLC), Front cigar lighter", notes: "إذا جهاز OBD2 ما يشتغل أو الولاعة طافية، بدّل هذا الفيوز." },
      { slot: "F17", amp: "10A", type: "fuse", system: "المكيف/القير", label_ar: "قسام هواء المكيف (Blend Door) وقفل عصا القير (BTSI)", label_en: "Temperature blend door actuator, Brake shift interlock", notes: "مهم لقسام الحار/البارد وموزع الهواء." },
      { slot: "F18", amp: "15A", type: "fuse", system: "الإضاءة", label_ar: "وحدة الإضاءة (LCM)", label_en: "Lighting Control Module (LCM)", notes: "تغذية إضافية لوحدة LCM." },
      { slot: "F19", amp: "10A", type: "fuse", system: "الإضاءة", label_ar: "النور الواطي يسار (Left Low Beam)", label_en: "LCM (Left-hand low beam)", notes: "حماية مستقلة للشمعة اليسرى." },
      { slot: "F20", amp: "10A", type: "fuse", system: "القير", label_ar: "حساس وضع القير (DTR Sensor)", label_en: "Digital Transmission Range (DTR) sensor", notes: "تغذية ثانية لحساس تعشيقة القير." },
      { slot: "F21", amp: "10A", type: "fuse", system: "الإضاءة", label_ar: "النور الواطي يمين (Right Low Beam)", label_en: "LCM (Right-hand low beam)", notes: "حماية مستقلة للشمعة اليمنى." },
      { slot: "F22", amp: "10A", type: "fuse", system: "السلامة", label_ar: "وحدة الإيرباق (RCM) وحساس وزن الراكب", label_en: "Restraint Control Module (RCM), Occupant classification", notes: "خاص بمنظومة الإيرباق." },
      { slot: "F23", amp: "15A", type: "fuse", system: "الإضاءة", label_ar: "التكبيس والنور العالي (Flash-to-pass / High Beams)", label_en: "Multi-function switch, LCM (High beams)", notes: "النور العالي والتكبيس." },
      { slot: "F24", amp: "10A", type: "fuse", system: "الحماية/التشغيل", label_ar: "نظام PATS (المفتاح المشفر) وملفات كتاوت PCM والوقود والكويلات", label_en: "PATS transceiver, PCM/Fuel/Ignition coil relay coils", notes: "فيوز حيوي جداً؛ احتراقه يمنع تشغيل السيارة وتومض لمبة السكيورتي." },
      { slot: "F25", amp: "15A", type: "fuse", system: "الإضاءة", label_ar: "وحدة الإضاءة (LCM)", label_en: "Lighting Control Module (LCM)", notes: "تغذية وحدة الإضاءة." },
      { slot: "F26", amp: "10A", type: "fuse", system: "الطبلون/القير", label_ar: "الطبلون، وحدة LCM، زر O/D، تسخين الزجاج الخلفي", label_en: "Instrument cluster, LCM, Overdrive cancel switch, Defrost relay", notes: "ثالث فيوز مرتبط بالطبلون وزر الأوفردرايف." },
      { slot: "F28", amp: "7.5A", type: "fuse", system: "الفرامل", label_ar: "إشارة الفرامل، قفل القير (BTSI)، وحدة ABS", label_en: "Brake signal, LCM (BTSI), ABS module", notes: "إذا القير علّق على P مع دعس الفرامل، افحص هذا الفيوز." },
      { slot: "F31", amp: "5A", type: "fuse", system: "الإضاءة", label_ar: "وحدة التحكم بالإضاءة (LCM)", label_en: "Lighting Control Module (LCM)", notes: "فيوز 5A برتقالي لإشارة LCM." },
    ],
  },
};

export default function FordFuseBoxView() {
  const [activeBox, setActiveBox] = useState("engine");
  const [search, setSearch] = useState("");
  const [selectedFuse, setSelectedFuse] = useState(null);

  const box = FUSE_BOXES[activeBox];

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return box.items;
    return box.items.filter(
      (i) =>
        i.slot.toLowerCase().includes(q) ||
        i.amp.toLowerCase().includes(q) ||
        i.label_ar.toLowerCase().includes(q) ||
        i.label_en.toLowerCase().includes(q) ||
        i.system.toLowerCase().includes(q)
    );
  }, [box, search]);

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 p-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            علب الفيوزات التفاعلية — كراون فيكتوريا 2007
          </h1>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> {box.location}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setActiveBox("engine"); setSelectedFuse(null); }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeBox === "engine"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            علبة حجرة المحرك ({FUSE_BOXES.engine.items.length})
          </button>
          <button
            onClick={() => { setActiveBox("interior"); setSelectedFuse(null); }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeBox === "interior"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            العلبة الداخلية تحت الدركسون ({FUSE_BOXES.interior.items.length})
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl px-4 py-2 text-xs">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          طابق رقم الفيوز والأمبير فعلياً مع الرسم المطبوع على غطاء العلبة في سيارتك (خليجي 2007) قبل التبديل أو الفحص.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-200">{box.title}</h2>
            <span className="text-xs text-slate-400">اضغط على أي فيوز أو كتاوت لعرض التفاصيل</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex-1 content-start max-h-[560px] overflow-y-auto">
            {box.items.map((item) => {
              const isSelected = selectedFuse?.slot === item.slot;
              const colorClass = AMP_COLORS[item.amp] || "bg-slate-700 border-slate-500 text-white";
              return (
                <button
                  key={item.slot}
                  onClick={() => setSelectedFuse(item)}
                  className={`relative rounded-xl border-2 p-2.5 flex flex-col items-center justify-center gap-0.5 transition transform active:scale-95 ${colorClass} ${
                    isSelected ? "ring-4 ring-white scale-105" : "hover:brightness-110"
                  } ${item.type === "relay" ? "min-h-[82px]" : "min-h-[68px]"}`}
                >
                  <span className="text-[11px] font-mono font-bold opacity-95">{item.slot}</span>
                  <span className="text-base font-extrabold tracking-tight">
                    {item.amp === "Relay" ? "كتاوت" : item.amp}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col">
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالرقم أو الأمبير أو الاسم (مثال: F24، 5A، طبلون، طرمبة)..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pr-9 pl-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="overflow-y-auto max-h-[520px] rounded-xl border border-slate-800">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-800 text-slate-300 sticky top-0">
                <tr>
                  <th className="py-2.5 px-2">الرقم</th>
                  <th className="py-2.5 px-2">الأمبير</th>
                  <th className="py-2.5 px-2">الوظيفة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredItems.map((item) => (
                  <tr
                    key={item.slot}
                    onClick={() => setSelectedFuse(item)}
                    className={`cursor-pointer transition ${
                      selectedFuse?.slot === item.slot
                        ? "bg-amber-500/20 text-white"
                        : "hover:bg-slate-800/70 text-slate-300"
                    }`}
                  >
                    <td className="py-2.5 px-2 font-mono font-bold text-amber-400">{item.slot}</td>
                    <td className="py-2.5 px-2 font-semibold">
                      {item.amp === "Relay" ? "كتاوت" : item.amp}
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="font-medium text-slate-100">{item.label_ar}</div>
                      <div className="text-[11px] text-slate-400">{item.label_en}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedFuse && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedFuse(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-extrabold font-mono text-amber-400">
                    {selectedFuse.slot}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-800 border border-slate-600">
                    {selectedFuse.amp === "Relay" ? "كتاوت (Relay)" : selectedFuse.amp}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">النظام: {selectedFuse.system}</p>
              </div>
              <button
                onClick={() => setSelectedFuse(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
                <div className="text-xs text-slate-400 mb-1">الوظيفة بالعربي</div>
                <div className="font-bold text-white">{selectedFuse.label_ar}</div>
              </div>
              <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
                <div className="text-xs text-slate-400 mb-1">الوصف الإنجليزي (في
