import React from 'react';
import { ShieldCheck, AlertTriangle, Camera, Car, Package, Zap, Wrench, Activity } from 'lucide-react';
import { STR } from '../data/i18n.js';
import PartsCatalogView from './PartsCatalogView.jsx';
import ElectricalView from './ElectricalView.jsx';
import RepairViewerView from './RepairViewerView.jsx';
import MaintenanceView from './MaintenanceView.jsx';

export default function VehicleHubView({
  lang, vehicle, activeTab, setActiveTab, photoMode, onTogglePhotoMode,
  userState, updateUserState, notify, highlightPartId, onGoTools
}) {
  const t = STR[lang];
  const imgSrc = photoMode === 'original' ? vehicle.images.original : vehicle.images.studio;

  const tabs = [
    { id: 'overview', label: t.tabs.overview, icon: Car },
    { id: 'parts', label: t.tabs.parts, icon: Package },
    { id: 'electrical', label: t.tabs.electrical, icon: Zap },
    { id: 'repair', label: t.tabs.repair, icon: Wrench },
    { id: 'logs', label: t.tabs.logs, icon: Activity }
  ];

  return (
    <div>
      {/* Vehicle Tabs */}
      <div className="tabs-row">
        {tabs.map((tb) => {
          const Icon = tb.icon;
          return (
            <button
              key={tb.id}
              className={`tab-btn ${activeTab === tb.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tb.id)}
            >
              <Icon size={16} /> {tb.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="two-col">
          <div className="panel" style={{ overflow: 'hidden' }}>
            <div className={`vehicle-bay-stage ${photoMode === 'original' ? 'photo-original' : ''}`} style={{ aspectRatio: '16/9' }}>
              <span className="bay-tag mono">{vehicle.bay}</span>
              <button
                onClick={onTogglePhotoMode}
                style={{
                  position: 'absolute', top: 10, insetInlineEnd: 10, zIndex: 6,
                  background: 'rgba(14,17,21,0.88)', color: '#F59E0B', border: '1px solid var(--amber-border)',
                  borderRadius: 7, padding: '5px 10px', fontSize: 11.5, fontWeight: 700,
                  display: 'inline-flex', alignItems: 'center', gap: 5
                }}
              >
                <Camera size={13} /> {photoMode === 'original' ? t.photoStudio : t.photoOriginal}
              </button>
              <img
                src={imgSrc}
                alt={lang === 'ar' ? vehicle.name_ar : vehicle.name_en}
                className={photoMode === 'original' ? 'original-img' : 'studio-img'}
              />
            </div>
            <div className="panel-pad">
              <h2 style={{ fontSize: 20 }}>{lang === 'ar' ? vehicle.name_ar : vehicle.name_en}</h2>
              <p style={{ color: 'var(--ink-muted)', fontSize: 13.5, margin: '6px 0 12px' }}>
                {lang === 'ar' ? vehicle.engine_ar : vehicle.engine_en} · {lang === 'ar' ? vehicle.transmission_ar : vehicle.transmission_en}
              </p>
              <div className="alert-bar">
                <AlertTriangle size={18} style={{ color: 'var(--amber)', flexShrink: 0, marginTop: 2 }} />
                <span>{lang === 'ar' ? vehicle.odometer_note_ar : vehicle.odometer_note_en}</span>
              </div>
            </div>
          </div>

          <div className="panel panel-pad">
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>
              {lang === 'ar' ? 'بطاقة البيانات الموثقة (Door Plate / VIN)' : 'Verified Build Card (Door Plate / VIN)'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {vehicle.specs_status.map((s, idx) => (
                <div key={idx} className="panel-flat" style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{lang === 'ar' ? s.label_ar : s.label_en}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="mono" style={{ fontSize: 12.5, fontWeight: 700 }}>{s.value}</span>
                    {s.verified ? (
                      <ShieldCheck size={14} style={{ color: 'var(--green)' }} />
                    ) : (
                      <AlertTriangle size={14} style={{ color: 'var(--amber)' }} />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, fontSize: 11.5, color: 'var(--ink-dim)' }}>
              {t.disclaimerFactory}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'parts' && (
        <PartsCatalogView
          lang={lang}
          vehicle={vehicle}
          photoMode={photoMode}
          userState={userState}
          updateUserState={updateUserState}
          notify={notify}
          initialPartId={highlightPartId}
        />
      )}

      {activeTab === 'electrical' && (
        <ElectricalView
          lang={lang}
          vehicle={vehicle}
          userState={userState}
          updateUserState={updateUserState}
          notify={notify}
        />
      )}

      {activeTab === 'repair' && (
        <RepairViewerView
          lang={lang}
          vehicle={vehicle}
          userState={userState}
          updateUserState={updateUserState}
          onGoTools={onGoTools}
        />
      )}

      {activeTab === 'logs' && (
        <MaintenanceView
          lang={lang}
          fixedVehicleId={vehicle.id}
          userState={userState}
          updateUserState={updateUserState}
          notify={notify}
        />
      )}
    </div>
  );
}
