import React, { useState, useMemo } from "react";
import { Search, X, Zap, MapPin, AlertTriangle } from "lucide-react";

// ألوان فيوزات السيارات القياسية حسب الأمبير
const AMP_COLORS = {
  "5A": "bg-amber-600/90 border-amber-400 text-white",
  "10A": "bg-red-600/90 border-red-400 text-white",
  "15A": "bg-blue-600/90 border-blue-400 text-white",
  "20A": "bg-yellow-500/90 border-yellow-300 text-slate-950",
  "25A": "bg-slate-200 border-white text-slate-900",
  "30A": "bg-emerald-600/90 border-emerald-400 text-white",
  "40A": "bg-orange-600/90 border-orange-400 text-white",
  Relay: "bg-slate-700 border-slate-500 text-amber-300",
};

const FUSE_BOXES = {
  engine: {
    id: "engine",
    title: "علبة الفيوزات الخارجية (حجرة المكينة — BJB)",
    location: "حجرة المحرك جهة السائق بجانب البطارية",
    items: [
      { slot: "101", amp: "30A", type: "fuse", row: 1, col: 1, system: "الوقود", label_ar: "طرمبة البنزين / وحدة FPDM", label_en: "Fuel Pump / FPDM", notes: "افحصه أولاً إذا السيارة تدور (Crank) ولا تشتغل." },
      { slot: "102", amp: "20A", type: "fuse", row: 1, col: 2, system: "المحرك", label_ar: "تغذية كمبيوتر المحرك (PCM)", label_en: "PCM Power", notes: "انقطاعه يمنع اتصال OBD-II ويوقف التشغيل." },
      { slot: "103", amp: "15A", type: "fuse", row: 1, col: 3, system: "الإضاءة", label_ar: "الأنوار الأمامية الخارجية", label_en: "Headlamps", notes: "تغذية الإضاءة الأمامية." },
      { slot: "105", amp: "40A", type: "fuse", row: 1, col: 4, system: "التبريد", label_ar: "مروحة التبريد الكهربائية", label_en: "Cooling Fan", notes: "مهم جداً في حرارة الصيف بالسعودية؛ افحص الذوبان في قاعدته." },
      { slot: "108", amp: "30A", type: "fuse", row: 2, col: 1, system: "السلف", label_ar: "دائرة السلف (Starter)", label_en: "Starter Relay Feed", notes: "تغذية ملف السلف عبر الكتاوت." },
      { slot: "111", amp: "20A", type: "fuse", row: 2, col: 2, system: "المكيف", label_ar: "كلتش كمبروسر المكيف", label_en: "A/C Compressor Clutch", notes: "إذا المكيف يفصل ولا يشبك الكلتش، افحصه مع الكتاوت." },
      { slot: "R01", amp: "Relay", type: "relay", row: 3, col: 1, system: "الكمبيوتر", label_ar: "كتاوت الكمبيوتر الرئيسي (PCM Relay)", label_en: "PCM Power Relay", notes: "يمكن التبديل المؤقت مع كتاوت مشابه للفحص." },
      { slot: "R02", amp: "Relay", type: "relay", row: 3, col: 2, system: "السلف", label_ar: "كتاوت السلف (Starter Relay)", label_en: "Starter Relay", notes: "تأكد من سماع صوت طقة عند التشغيل." },
      { slot: "R03", amp: "Relay", type: "relay", row: 3, col: 3, system: "المكيف", label_ar: "كتاوت كمبروسر المكيف", label_en: "A/C Clutch Relay", notes: "تحكم تشغيل كلتش الكمبروسر." },
    ],
  },
  interior: {
    id: "interior",
    title: "علبة الفيوزات الداخلية (تحت الدركسون — CJB)",
    location: "أسفل الطبلون جهة السائق فوق دعاسة الفرامل",
    items: [
      { slot: "F2", amp: "10A", type: "fuse", row: 1, col: 1, system: "الطبلون", label_ar: "الطبلون — تغذية مستمرة", label_en: "Instrument Cluster (Keep Alive)", notes: "مرتبط مباشرة بمشكلة تقطيع/انطفاء الطبلون." },
      { slot: "F11", amp: "15A", type: "fuse", row: 1, col: 2, system: "الفحص", label_ar: "منفذ OBD-II وولاعة السجائر", label_en: "OBD-II DLC / Cigar Lighter", notes: "إذا جهاز الفحص ما يشتغل، غالباً هذا الفيوز ضارب." },
      { slot: "F19", amp: "10A", type: "fuse", row: 1, col: 3, system: "الطبلون", label_ar: "الطبلون مع السويتش (Run/Start)", label_en: "Instrument Cluster (Run/Start)", notes: "افحص ثبات الجهد عليه أثناء تقطيع الطبلون." },
      { slot: "F23", amp: "5A", type: "fuse", row: 2, col: 1, system: "الحماية", label_ar: "نظام الحماية PATS / السويتش", label_en: "PATS / Ignition", notes: "5A برتقالي — خاص بحساس المفتاح ونظام منع السرقة." },
      { slot: "F28", amp: "15A", type: "fuse", row: 2, col: 2, system: "الوقود", label_ar: "حساسات المكينة وبخاخات و FRP", label_en: "Engine Sensors / Injectors / FRP", notes: "يغذي حساس ضغط مسطرة الوقود والبخاخات." },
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
      {/* الترويسة + التبديل بين العلبتين */}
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
            علبة حجرة المحرك
          </button>
          <button
            onClick={() => { setActiveBox("interior"); setSelectedFuse(null); }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeBox === "interior"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            العلبة الداخلية (تحت الدركسون)
          </button>
        </div>
      </div>

      {/* تنبيه المطابقة */}
      <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl px-4 py-2 text-xs">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          طابق رقم الفيوز والأمبير فعلياً مع الغطاء المطبوع في سيارتك (خليجي 2007) قبل التبديل أو الفحص.
        </span>
      </div>

      {/* تقسيم الشاشة: الوسط/اليمين تفاعلي + اليسار جدول ثابت */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* القسم التفاعلي (يمين/وسط) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-200">{box.title}</h2>
            <span className="text-xs text-slate-400">اضغط على أي فيوز لمعرفة وظيفته</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex-1 content-start">
            {box.items.map((item) => {
              const isSelected = selectedFuse?.slot === item.slot;
              const colorClass = AMP_COLORS[item.amp] || "bg-slate-700 border-slate-500 text-white";
              return (
                <button
                  key={item.slot}
                  onClick={() => setSelectedFuse(item)}
                  className={`relative rounded-xl border-2 p-3 flex flex-col items-center justify-center gap-1 transition transform active:scale-95 ${colorClass} ${
                    isSelected ? "ring-4 ring-white/80 scale-105" : "hover:brightness-110"
                  } ${item.type === "relay" ? "min-h-[92px]" : "min-h-[76px]"}`}
                >
                  <span className="text-[11px] font-mono opacity-90">{item.slot}</span>
                  <span className="text-lg font-extrabold tracking-tight">
                    {item.amp === "Relay" ? "كتاوت" : item.amp}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* قائمة/جدول جميع الفيوزات (يسار) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col">
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالرقم أو الاسم (مثال: 10A، طبلون، طرمبة)..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pr-9 pl-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="overflow-y-auto max-h-[480px] rounded-xl border border-slate-800">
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

      {/* بوب أب تفاصيل الفيوز */}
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
                <div className="text-xs text-slate-400 mb-1">الوصف الإنجليزي (في الدليل)</div>
                <div className="font-mono text-slate-200">{selectedFuse.label_en}</div>
              </div>
              {selectedFuse.notes && (
                <div className="bg-amber-500/10 rounded-xl p-3 border border-amber-500/30">
                  <div className="text-xs text-amber-400 mb-1">ملاحظة فحص للورشة</div>
                  <div className="text-amber-100 leading-relaxed">{selectedFuse.notes}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
