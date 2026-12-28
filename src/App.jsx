import React, { useEffect, useState } from 'react';
import { Globe, Sun, Moon, Camera, ArrowRight, ArrowLeft } from 'lucide-react';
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

export default function App() {
  const [userState, setUserState] = useState(() => loadUserState());
  const [route, setRoute] = useState({ view: 'dashboard', vehicleId: null, tab: 'overview', highlightPartId: null, dtcQuery: '' });
  const [flashlight, setFlashlight] = useState(false);
  const [toast, setToast] = useState('');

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

  const updateUserState = (updater) => {
    setUserState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2400);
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
      {/* Physically pinned TOP-RIGHT AR/EN toggle (never flips sides!) */}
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
