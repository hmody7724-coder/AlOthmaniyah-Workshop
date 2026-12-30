import React, { useEffect, useState } from 'react';
import { Globe, Sun, Moon, Camera, ArrowRight, ArrowLeft, DownloadCloud, X, RefreshCw } from 'lucide-react';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import vehicles from './data/factory/vehicles.json';
import { STR } from './data/i18n.js';
import { loadUserState, saveUserState } from './utils/storage.js';
import DashboardView from './components/DashboardView.jsx';
import VehicleHubView from './components/VehicleHubView.jsx';
import ToolsView from './components/ToolsView.jsx';
import NotesView from './components/NotesView.jsx';
import MaintenanceView from './components/MaintenanceView.jsx';
import WorkshopToolsView from './components/WorkshopToolsView.jsx';
import SettingsView from './components/SettingsView.jsx';

// استخدام GitHub API الرسمي لتفادي حظر CORS داخل WebView / LDPlayer / التابلت
const GITHUB_API_LATEST = 'https://api.github.com/repos/hmody7724-coder/AlOthmaniyah-Workshop/releases/latest';

export default function App() {
  const [userState, setUserState] = useState(() => loadUserState());
  const [route, setRoute] = useState({ view: 'dashboard', vehicleId: null, tab: 'overview', highlightPartId: null, dtcQuery: '' });
  const [flashlight, setFlashlight] = useState(false);
  const [toast, setToast] = useState('');
  const [updateInfo, setUpdateInfo] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const lang = userState.prefs.lang || 'ar';
  const theme = userState.prefs.theme || 'dark';
  const photoMode = userState.prefs.photoMode || 'studio';
  const t = STR[lang];

  useEffect(() => {
    saveUserState(userState);
  }, [userState]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-theme', theme);
  }, [lang, theme]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  };

  const checkUpdate = async (isManual = false) => {
    if (isManual) setCheckingUpdate(true);
    try {
      await CapacitorUpdater.notifyAppReady();
    } catch (e) {
      // وضع التطوير / المتصفح
    }

    try {
      const res = await fetch(`${GITHUB_API_LATEST}?t=${Date.now()}`, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store'
      });

      if (!res.ok) {
        if (isManual) notify(lang === 'ar' ? `فشل الفحص من GitHub (كود ${res.status})` : `GitHub error (${res.status})`);
        return;
      }

      const release = await res.json();
      // استخراج رقم التحديث من اسم الإصدار مثل: "Latest Workshop Update (#17)"
      const match = (release.name || '').match(/#(\d+)/);
      const latestVer = match ? match[1] : String(release.published_at || release.id || '0');
      const distAsset = (release.assets || []).find((a) => a.name === 'dist.zip');

      if (!distAsset) {
        if (isManual) notify(lang === 'ar' ? 'لم يتم العثور على حزمة dist.zip في الإصدار' : 'dist.zip not found in release');
        return;
      }

      const currentVer = localStorage.getItem('aw_ota_version') || '0';
      if (String(latestVer) !== String(currentVer)) {
        setUpdateInfo({
          version: latestVer,
          url: distAsset.browser_download_url,
          name: release.name
        });
      } else if (isManual) {
        notify(lang === 'ar' ? `أنت على آخر نسخة (#${currentVer})` : `Up to date (#${currentVer})`);
      }
    } catch (err) {
      if (isManual) {
        notify(lang === 'ar' ? `تعذّر الاتصال: ${err?.message || 'تأكد من النت'}` : `Connection failed: ${err?.message || 'Offline'}`);
      }
    } finally {
      if (isManual) setCheckingUpdate(false);
    }
  };

  useEffect(() => {
    checkUpdate(false);
  }, []);

  const handleApplyUpdate = async () => {
    if (!updateInfo) return;
    setUpdating(true);
    try {
      const bundle = await CapacitorUpdater.download({
        url: updateInfo.url,
        version: String(updateInfo.version)
      });
      localStorage.setItem('aw_ota_version', String(updateInfo.version));
      await CapacitorUpdater.set(bundle);
    } catch (err) {
      setUpdating(false);
      notify(lang === 'ar' ? `فشل التحميل: ${err?.message || 'تحقق من النت'}` : `Download failed: ${err?.message || 'Error'}`);
    }
  };

  const updateUserState = (updater) => {
    setUserState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };

  const toggleLang = () => {
    updateUserState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, lang: prev.prefs.lang === 'ar' ? 'en' : 'ar' }
    }));
  };

  const toggleTheme = () => {
    updateUserState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, theme: prev.prefs.theme === 'dark' ? 'sun' : 'dark' }
    }));
  };

  const togglePhotoMode = () => {
    const next = photoMode === 'studio' ? 'original' : 'studio';
    updateUserState((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, photoMode: next }
    }));
    notify(next === 'original' ? (lang === 'ar' ? 'تم عرض الصور الأصلية' : 'Original photos active') : (lang === 'ar' ? 'تم عرض الصور الواقعية المفرّغة' : 'Studio cutout photos active'));
  };

  const activeVehicle = vehicles.find((v) => v.id === route.vehicleId) || null;
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <div className="app-shell">
      <button className="lang-fixed-btn" onClick={toggleLang} aria-label="Toggle Language">
        <Globe size={15} /> {lang === 'ar' ? 'EN' : 'عربي'}
      </button>

      <header className="topbar">
        <div className="brand-group">
          {route.view !== 'dashboard' ? (
            <button
              className="icon-pill"
              onClick={() => setRoute({ view: 'dashboard', vehicleId: null, tab: 'overview', highlightPartId: null, dtcQuery: '' })}
            >
              <BackIcon size={16} /> <span className="hide-sm">{t.home}</span>
            </button>
          ) : (
            <div className="brand-mark">
              <img src="./icon-192.png" alt="Logo" />
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">
              {route.view === 'vehicle' && activeVehicle
                ? (lang === 'ar' ? activeVehicle.short_ar : activeVehicle.short_en)
                : route.view === 'dashboard'
                ? t.appName
                : (t.modules[route.view]?.t || t.appName)}
            </div>
            <div className="brand-sub">{t.appSub}</div>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            className="icon-pill"
            onClick={() => checkUpdate(true)}
            disabled={checkingUpdate}
            title={lang === 'ar' ? 'فحص التحديثات' : 'Check for updates'}
          >
            <RefreshCw size={15} /> <span className="hide-sm">{checkingUpdate ? '...' : (lang === 'ar' ? 'تحديث' : 'Update')}</span>
          </button>
          <button className={`icon-pill ${photoMode === 'original' ? 'active' : ''}`} onClick={togglePhotoMode} title={lang === 'ar' ? 'تبديل نوع الصور' : 'Switch photo style'}>
            <Camera size={15} /> <span className="hide-sm">{photoMode === 'original' ? t.photoOriginal : t.photoStudio}</span>
          </button>
          <button className={`icon-pill ${theme === 'sun' ? 'active' : ''}`} onClick={toggleTheme} title={lang === 'ar' ? 'وضع الورشة / الشمس' : 'Dark / Sun Mode'}>
            {theme === 'sun' ? <Moon size={15} /> : <Sun size={15} />}
            <span className="hide-sm">{theme === 'sun' ? t.dark : t.sun}</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        {route.view === 'dashboard' && (
          <DashboardView
            lang={lang}
            photoMode={photoMode}
            userState={userState}
            onSelectVehicle={(id, tab = 'overview', partId = null) => setRoute({ view: 'vehicle', vehicleId: id, tab, highlightPartId: partId, dtcQuery: '' })}
            onNavigate={(view, extra = {}) => setRoute({ view, vehicleId: null, tab: 'overview', highlightPartId: null, dtcQuery: extra.dtcQuery || '' })}
          />
        )}

        {route.view === 'vehicle' && activeVehicle && (
          <VehicleHubView
            lang={lang}
            vehicle={activeVehicle}
            activeTab={route.tab}
            setActiveTab={(tab) => setRoute((r) => ({ ...r, tab }))}
            photoMode={photoMode}
            onTogglePhotoMode={togglePhotoMode}
            userState={userState}
            updateUserState={updateUserState}
            notify={notify}
            highlightPartId={route.highlightPartId}
            onGoTools={() => setRoute({ view: 'tools', vehicleId: null, tab: 'overview', highlightPartId: null, dtcQuery: '' })}
          />
        )}

        {route.view === 'tools' && (
          <ToolsView lang={lang} userState={userState} updateUserState={updateUserState} notify={notify} />
        )}

        {route.view === 'notes' && (
          <NotesView lang={lang} userState={userState} updateUserState={updateUserState} notify={notify} />
        )}

        {route.view === 'maintenance' && (
          <MaintenanceView
            lang={lang}
            initialDtcQuery={route.dtcQuery}
            userState={userState}
            updateUserState={updateUserState}
            notify={notify}
          />
        )}

        {route.view === 'workshop' && (
          <WorkshopToolsView lang={lang} onFlashlight={() => setFlashlight(true)} />
        )}

        {route.view === 'settings' && (
          <SettingsView
            lang={lang}
            userState={userState}
            updateUserState={updateUserState}
            notify={notify}
            onReplaceState={(next) => setUserState(next)}
          />
        )}
      </main>

      {updateInfo && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 180, background: 'rgba(0,0,0,0.72)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
        }}>
          <div className="panel panel-pad" style={{ maxWidth: 400, width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--amber)' }}>
                <DownloadCloud size={22} />
                <h3 style={{ fontSize: 16.5 }}>
                  {lang === 'ar' ? 'يوجد تحديث جديد!' : 'New Update Available!'}
                </h3>
              </div>
              {!updating && (
                <button className="btn btn-sm" onClick={() => setUpdateInfo(null)} aria-label="Close">
                  <X size={16} />
                </button>
              )}
            </div>

            <div style={{ fontSize: 13.5, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
              {lang === 'ar'
                ? `تم رفع النسخة رقم (#${updateInfo.version}) على GitHub. هل تريد التحديث الآن بدون حذف التطبيق أو بياناتك؟`
                : `Build (#${updateInfo.version}) is available on GitHub. Update now without losing your data?`}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={updating}
                onClick={handleApplyUpdate}
              >
                {updating
                  ? (lang === 'ar' ? 'جاري التحميل...' : 'Downloading...')
                  : (lang === 'ar' ? 'تحديث الآن' : 'Update Now')}
              </button>
              {!updating && (
                <button
                  className="btn"
                  style={{ flex: 1 }}
                  onClick={() => setUpdateInfo(null)}
                >
                  {lang === 'ar' ? 'الاستمرار بالقديمة' : 'Keep Current'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {flashlight && (
        <div className="flashlight-overlay" onClick={() => setFlashlight(false)}>
          <div style={{ color: '#64748B', fontSize: 13, fontWeight: 700, padding: '8px 16px', borderRadius: 10, background: 'rgba(0,0,0,0.06)' }}>
            {lang === 'ar' ? 'اضغط لإغلاق الكشاف' : 'Tap anywhere to close flashlight'}
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
