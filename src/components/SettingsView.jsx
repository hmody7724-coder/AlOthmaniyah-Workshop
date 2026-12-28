import React from 'react';
import { Download, Upload, RotateCcw, Sun, Moon, Camera, Cpu } from 'lucide-react';
import { STR } from '../data/i18n.js';
import { exportUserJson, resetUserState } from '../utils/storage.js';

export default function SettingsView({ lang, userState, updateUserState, notify, onReplaceState }) {
  const t = STR[lang];
  const prefs = userState.prefs;

  const setPref = (key, val) => {
    updateUserState((prev) => ({ ...prev, prefs: { ...prev.prefs, [key]: val } }));
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        onReplaceState(parsed);
        notify(lang === 'ar' ? 'تم استيراد النسخة الاحتياطية بنجاح' : 'Backup imported successfully');
      } catch (err) {
        notify(lang === 'ar' ? 'ملف JSON غير صالح' : 'Invalid JSON backup');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="two-col">
      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: 17 }}>{lang === 'ar' ? 'إعدادات العرض والصور' : 'Display & Vehicle Photos'}</h2>

        <div className="panel-flat" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: 13.5 }}>{lang === 'ar' ? 'نمط صور السيارات' : 'Vehicle Photo Mode'}</strong>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{lang === 'ar' ? 'اختر بين الصورة الواقعية المفرّغة أو صورتك الأصلية الكاملة' : 'Switch between clean studio cutouts and raw original photos'}</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className={`btn btn-sm ${prefs.photoMode === 'studio' ? 'btn-primary' : ''}`} onClick={() => setPref('photoMode', 'studio')}><Camera size={14} /> {t.photoStudio}</button>
            <button className={`btn btn-sm ${prefs.photoMode === 'original' ? 'btn-primary' : ''}`} onClick={() => setPref('photoMode', 'original')}>{t.photoOriginal}</button>
          </div>
        </div>

        <div className="panel-flat" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: 13.5 }}>{lang === 'ar' ? 'المظهر (الورشة / الشمس)' : 'Theme (Workshop / Sun)'}</strong>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{lang === 'ar' ? 'وضع الشمس عالي التباين للاستخدام في الحوش تحت الشمس' : 'High-contrast daylight mode for outdoor sun'}</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className={`btn btn-sm ${prefs.theme === 'dark' ? 'btn-primary' : ''}`} onClick={() => setPref('theme', 'dark')}><Moon size={14} /> {t.dark}</button>
            <button className={`btn btn-sm ${prefs.theme === 'sun' ? 'btn-primary' : ''}`} onClick={() => setPref('theme', 'sun')}><Sun size={14} /> {t.sun}</button>
          </div>
        </div>

        <div className="panel-flat" style={{ padding: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Cpu size={16} color="var(--cyan)" />
            <strong style={{ fontSize: 13.5 }}>{lang === 'ar' ? 'منفذ الذكاء الاصطناعي المستقبلي (غير مفعّل)' : 'Future AI Adapter Slot (Disabled)'}</strong>
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            {lang === 'ar'
              ? 'الهيكل البرمجي جاهز لإضافة Gemini أو GLM أو أي API متوافق مع OpenAI لاحقاً بدون تعديل قاعدة البيانات المحلية.'
              : 'Architecture is prepped to attach Gemini, GLM, or any OpenAI-compatible endpoint later without altering local storage.'}
          </div>
        </div>
      </div>

      <div className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 style={{ fontSize: 17 }}>{lang === 'ar' ? 'النسخ الاحتياطي والبيانات' : 'Manual JSON Backup & Restore'}</h2>
        <button className="btn btn-primary" onClick={() => { exportUserJson(userState, false); notify(lang === 'ar' ? 'تم تصدير النصوص JSON' : 'Exported text JSON'); }}>
          <Download size={16} /> {t.exportText}
        </button>
        <button className="btn" onClick={() => { exportUserJson(userState, true); notify(lang === 'ar' ? 'تم تصدير النسخة الكاملة JSON' : 'Exported full JSON'); }}>
          <Download size={16} /> {t.exportFull}
        </button>
        <label className="btn btn-green" style={{ cursor: 'pointer' }}>
          <Upload size={16} /> {t.importJson}
          <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImport} />
        </label>
        <button
          className="btn btn-danger"
          style={{ marginTop: 10 }}
          onClick={() => {
            if (window.confirm(lang === 'ar' ? 'تأكيد إعادة ضبط كل تعديلاتك المحلية؟' : 'Reset all local user data?')) {
              onReplaceState(resetUserState());
              notify(lang === 'ar' ? 'تمت إعادة الضبط' : 'Local data reset');
            }
          }}
        >
          <RotateCcw size={16} /> {t.resetDemo}
        </button>
      </div>
    </div>
  );
}
