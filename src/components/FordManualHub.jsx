import React, { useState, useMemo } from "react";
import { Search, Wrench, Droplet, Cpu, Zap, ShieldAlert, BookOpen } from "lucide-react";
import FordFuseBoxView from "./FordFuseBoxView";
import specsData from "../data/factory/ford_specs_parts.json";
import wiringData from "../data/factory/ford_wiring_offline.json";
import proceduresData from "../data/factory/ford_procedures.json";

export default function FordManualHub() {
  const [tab, setTab] = useState("fuses");
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();

  const filteredParts = useMemo(() => {
    if (!q) return specsData.consumable_parts;
    return specsData.consumable_parts.filter(
      (p) =>
        p.name_ar.toLowerCase().includes(q) ||
        p.name_en.toLowerCase().includes(q) ||
        p.motorcraft.toLowerCase().includes(q) ||
        p.oem.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredWiring = useMemo(() => {
    if (!q) return wiringData.diagrams;
    return wiringData.diagrams.filter(
      (d) =>
        d.title_ar.toLowerCase().includes(q) ||
        d.location_ar.toLowerCase().includes(q) ||
        d.diagnostic_tip_ar.toLowerCase().includes(q)
    );
  }, [q]);

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 p-4 flex flex-col gap-4">
      {/* بطاقة تعريف المركبة */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white">{specsData.vehicle.name_ar}</h1>
          <div className="flex flex-wrap gap-3 text-xs text-slate-400 mt-1 font-mono">
            <span>VIN: {specsData.vehicle.vin}</span>
            <span>• {specsData.vehicle.engine}</span>
            <span>• {specsData.vehicle.transmission}</span>
            <span>• الكفرات: {specsData.vehicle.tire_size} ({specsData.vehicle.tire_pressure})</span>
          </div>
        </div>

        {/* شريط التبويبات */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "fuses", label: "علب الفيوزات التفاعلية", icon: Zap },
            { id: "parts", label: "أرقام القطع", icon: Wrench },
            { id: "fluids", label: "الزيوت والسوائل", icon: Droplet },
            { id: "wiring", label: "المخططات والفيش", icon: Cpu },
            { id: "procedures", label: "الفك والتركيب والعزوم", icon: BookOpen },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-amber-500 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* شريط بحث عام لغير تبويب الفيوزات */}
      {tab !== "fuses" && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم القطعة (مثال: FL-820S, DG-508) أو الاسم أو الدائرة الكهربائية..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pr-10 pl-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      )}

      {/* محتوى التبويبات */}
      {tab === "fuses" && <FordFuseBoxView />}

      {tab === "parts" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredParts.map((p) => (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="font-bold text-white text-base">{p.name_ar}</div>
                <div className="text-xs text-slate-400 font-mono">{p.name_en}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
                  <div className="text-[10px] text-amber-400">Motorcraft</div>
                  <div className="font-bold text-white mt-0.5">{p.motorcraft}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
                  <div className="text-[10px] text-sky-400">Ford OEM</div>
                  <div className="font-bold text-white mt-0.5">{p.oem}</div>
                </div>
              </div>
              <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                {p.notes_ar}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === "fluids" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {specsData.fluids.map((f) => (
            <div key={f.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="font-bold text-amber-400 text-base">{f.system_ar}</div>
              <div className="text-xs text-slate-300"><span className="text-slate-400">المواصفة:</span> {f.spec}</div>
              <div className="text-xs text-slate-300"><span className="text-slate-400">اللزوجة/النوع:</span> {f.viscosity}</div>
              <div className="text-xs text-slate-300"><span className="text-slate-400">السعة التقريبية:</span> {f.capacity}</div>
              <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                {f.notes_ar}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "wiring" && (
        <div className="space-y-4">
          {filteredWiring.map((d) => (
            <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-white text-base">{d.title_ar}</h3>
                  <p className="text-xs text-slate-400">المكان: {d.location_ar} | التغذية: {d.fuse}</p>
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800 text-slate-300">
                    <tr>
                      <th className="p-2">البن / الطرف</th>
                      <th className="p-2">الوظيفة</th>
                      <th className="p-2">اللون / المرجع</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {d.pins.map((pin, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-mono font-bold text-amber-400">{pin.pin}</td>
                        <td className="p-2 text-slate-100">{pin.function_ar}</td>
                        <td className="p-2 text-slate-300">{pin.color}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl p-3 text-xs text-sky-200">
                <strong>ملاحظة التشخيص:</strong> {d.diagnostic_tip_ar}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "procedures" && (
        <div className="space-y-4">
          {/* جدول العزوم */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h2 className="font-bold text-amber-400 mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> جدول قيم العزم المعتمدة (Torque Specifications)
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-800 text-slate-300">
                  <tr>
                    <th className="p-2.5">القطعة</th>
                    <th className="p-2.5">قيمة العزم</th>
                    <th className="p-2.5">تنبيه مهم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {specsData.torque_specs.map((t, i) => (
                    <tr key={i}>
                      <td className="p-2.5 font-bold text-white">{t.component_ar}</td>
                      <td className="p-2.5 font-mono text-amber-400 font-bold">{t.value}</td>
                      <td className="p-2.5 text-slate-300">{t.warning_ar}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* خطوات الفك والتركيب */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {proceduresData.map((proc) => (
              <div key={proc.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white">{proc.title_ar}</h3>
                  <span className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-800 text-amber-300">
                    {proc.difficulty}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  <strong className="text-slate-200">العدد المطلوبة:</strong> {proc.tools.join(" • ")}
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-200 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
                  {proc.steps_ar.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
