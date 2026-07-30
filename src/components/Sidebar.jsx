import React from 'react';
import { Camera, Upload, AlertOctagon, ShieldAlert, Activity, PieChart, FileCheck, Users, Gauge, Plane, X } from 'lucide-react';
import { soundFx } from '../utils/soundEffects';

export default function Sidebar({
  activeTab,
  setActiveTab,
  activeAlertsCount,
  seismicStatus,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}) {
  const menuItems = [
    { id: 'live',       label: 'Live Vision Monitor',        icon: Camera,     badge: null },
    { id: 'crane',      label: 'Crane & Heavy Equipment',    icon: Gauge,      badge: null },
    { id: 'drone',      label: 'Drone Patrol Monitor',       icon: Plane,      badge: 'LIVE' },
    { id: 'upload',     label: 'Video Upload & AI Scan',     icon: Upload,     badge: null },
    { id: 'alerts',     label: 'Incidents & Triage Log',     icon: AlertOctagon, badge: activeAlertsCount > 0 ? activeAlertsCount : null, alert: true },
    { id: 'zones',      label: 'Restricted Zones',           icon: ShieldAlert,badge: null },
    { id: 'seismic',    label: 'Seismic & Weather Hub',      icon: Activity,   badge: seismicStatus === 'CRITICAL_EARTHQUAKE' ? 'ALARM' : null, critical: seismicStatus === 'CRITICAL_EARTHQUAKE' },
    { id: 'analytics',  label: 'Predictive Heatmaps',        icon: PieChart,   badge: null },
    { id: 'compliance', label: 'OSHA Compliance',            icon: FileCheck,  badge: 'A+' },
    { id: 'workers',    label: 'Worker Safety Passports',    icon: Users,      badge: null },
  ];

  const closeMobileMenu = () => setIsMobileMenuOpen?.(false);

  return (
    <>
      <div className={`sidebar-backdrop ${isMobileMenuOpen ? 'active' : ''}`} onClick={closeMobileMenu} />

      <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-sidebar-open' : ''}`}>
        {/* Mobile-only close header */}
        <div className="sidebar-mobile-header">
          <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.62rem', fontWeight:700, color:'var(--cyan)', textTransform:'uppercase', letterSpacing:'0.5px' }}>
            Navigation
          </span>
          <button
            onClick={closeMobileMenu}
            style={{ background:'transparent', border:'none', color:'var(--text-secondary)', cursor:'pointer', display:'flex', alignItems:'center', padding:'2px' }}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`sidebar-item ${isActive ? 'active' : ''} ${item.critical ? 'critical-glow' : ''}`}
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab(item.id);
                  closeMobileMenu();
                }}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
              >
                <Icon size={16} className="sidebar-icon" />
                <span className="sidebar-label">{item.label}</span>
                {item.badge != null && (
                  <span className={`sidebar-badge ${item.alert ? 'badge-alert' : ''} ${item.critical ? 'badge-critical' : ''}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="system-health-card">
            <div className="health-header">
              <span className="health-title">AI Vision Core</span>
              <span className="health-status">OPTIMAL</span>
            </div>
            <div className="health-bar">
              <div className="health-fill" style={{ width:'98%' }} />
            </div>
            <span className="health-sub">FPS: 60.0 · Inference: 8ms</span>
          </div>
        </div>
      </aside>
    </>
  );
}
