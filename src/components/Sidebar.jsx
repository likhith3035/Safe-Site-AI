import React from 'react';
import { Camera, Upload, AlertOctagon, ShieldAlert, Activity, PieChart, FileCheck, Users, Gauge, X } from 'lucide-react';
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
    { id: 'live', label: 'Live Vision Monitor', icon: Camera, badge: null },
    { id: 'crane', label: 'Crane & Heavy Equipment', icon: Gauge, badge: '70% LOAD' },
    { id: 'upload', label: 'Video Upload AI', icon: Upload, badge: 'NEW' },
    { id: 'alerts', label: 'Incidents & Triage Log', icon: AlertOctagon, badge: activeAlertsCount > 0 ? activeAlertsCount : null, alert: true },
    { id: 'zones', label: 'Restricted Zones (Geofence)', icon: ShieldAlert, badge: null },
    { id: 'seismic', label: 'Seismic & Weather Hub', icon: Activity, badge: seismicStatus === 'CRITICAL_EARTHQUAKE' ? 'ALARM' : null, critical: seismicStatus === 'CRITICAL_EARTHQUAKE' },
    { id: 'analytics', label: 'Predictive Heatmaps', icon: PieChart, badge: null },
    { id: 'compliance', label: 'OSHA Compliance', icon: FileCheck, badge: 'A+' },
    { id: 'workers', label: 'Worker Safety Passports', icon: Users, badge: null },
  ];

  return (
    <>
      {/* Mobile Backdrop overlay when drawer is open */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-sidebar-open' : ''}`}>
        <div className="flex items-center justify-between p-3 md:hidden border-b border-slate-800 mb-2">
          <span className="font-mono text-xs font-bold text-cyan-400 uppercase tracking-wider">Navigation Menu</span>
          <button
            className="text-slate-400 hover:text-white p-1"
            onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(false)}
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
                  if (setIsMobileMenuOpen) setIsMobileMenuOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} className="sidebar-icon" />
                <span className="sidebar-label">{item.label}</span>
                {item.badge && (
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
              <span className="health-title font-mono text-xs">AI Vision Neural Core</span>
              <span className="health-status text-[10px] font-bold text-emerald-500">OPTIMAL</span>
            </div>
            <div className="health-bar">
              <div className="health-fill" style={{ width: '98%' }}></div>
            </div>
            <span className="health-sub font-mono text-[10px]">FPS: 60.0 • GPU Inference: 8ms</span>
          </div>
        </div>
      </aside>
    </>
  );
}
