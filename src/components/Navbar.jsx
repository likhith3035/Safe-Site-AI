import React, { useState, useEffect } from 'react';
import { Shield, Bell, Volume2, VolumeX, Radio, Zap, Sun, Moon, Bot, Siren, Sparkles, Menu, X } from 'lucide-react';
import { soundFx } from '../utils/soundEffects';

export default function Navbar({
  activeTab,
  setActiveTab,
  activeAlertsCount,
  isSirenActive,
  toggleSiren,
  seismicStatus,
  theme,
  setTheme,
  onOpenAiAssistant,
  onOpenEvacModal,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
}) {
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleTheme = () => {
    soundFx.playClick();
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleToggleMute = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
    soundFx.playClick();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Hamburger — mobile only */}
        <button
          className="mobile-hamburger-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? 'Close navigation' : 'Open navigation'}
        >
          {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        {/* Brand */}
        <button
          className="brand-logo"
          onClick={() => setActiveTab('live')}
          aria-label="SiteGuard AI — Return to Live Monitor"
        >
          <div className="shield-icon-wrapper">
            <Shield size={20} />
          </div>
          <div>
            <span className="brand-name">
              SiteGuard <span className="brand-ai">AI</span>
            </span>
            <span className="brand-sub">Incident Command &amp; Telemetry v2.0</span>
          </div>
        </button>

        {/* Site pill — desktop */}
        <div className="site-selector-pill hide-mobile">
          <span className="pill-dot" />
          <span className="site-title">Skyline Tower (Phase 3)</span>
          <span className="site-code">SITE-NY-09</span>
        </div>
      </div>

      <div className="navbar-right">
        {/* AI Co-Pilot */}
        <button
          className="glow-btn btn-cyan"
          onClick={() => { soundFx.playChime(); onOpenAiAssistant(); }}
          aria-label="Open SiteGuard AI Assistant"
        >
          <Bot size={15} />
          <span className="hide-mobile btn-label-text" style={{ fontSize:'0.76rem' }}>SiteGuard AI</span>
          <Sparkles size={11} />
        </button>

        {/* Emergency Evac */}
        <button
          className="glow-btn btn-red"
          onClick={() => { soundFx.playAlertPing(); onOpenEvacModal(); }}
          aria-label="Emergency evacuation"
          style={{ animation:'pulseBg 0.7s infinite alternate' }}
        >
          <Siren size={15} />
          <span className="evacuate-label" style={{ fontSize:'0.74rem', fontWeight:700 }}>EVACUATE</span>
        </button>

        {/* Seismic quick pill */}
        {(seismicStatus === 'WARNING' || seismicStatus === 'CRITICAL_EARTHQUAKE') ? (
          <button
            className="seismic-warning-pill hide-mobile"
            onClick={() => setActiveTab('seismic')}
            title="View Seismic Hub"
          >
            <Zap size={14} />
            <span>EARTHQUAKE WARNING</span>
          </button>
        ) : (
          <button
            className="weather-quick-pill hide-mobile"
            onClick={() => setActiveTab('seismic')}
            title="View Weather Hub"
            style={{ background:'transparent', border:'1px solid var(--border)', cursor:'pointer' }}
          >
            <Sun size={14} style={{ color:'var(--amber)' }} />
            <span>92°F · Wind 28 mph</span>
          </button>
        )}

        {/* Clock */}
        <div className="live-clock hide-mobile">
          <Radio size={13} style={{ color:'var(--emerald)' }} />
          <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.76rem' }}>{time}</span>
        </div>

        {/* Mute */}
        <button
          className="nav-alert-badge"
          onClick={handleToggleMute}
          title={isMuted ? 'Unmute audio' : 'Mute audio'}
          aria-label={isMuted ? 'Unmute audio effects' : 'Mute audio effects'}
        >
          {isMuted
            ? <VolumeX size={15} style={{ color:'var(--red)' }} />
            : <Volume2 size={15} style={{ color:'var(--cyan)' }} />}
        </button>

        {/* Theme toggle */}
        <button
          className="nav-alert-badge"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark'
            ? <Sun size={15} style={{ color:'var(--amber)' }} />
            : <Moon size={15} style={{ color:'var(--purple)' }} />}
        </button>

        {/* Siren */}
        <button
          className={`siren-button ${isSirenActive ? 'siren-active' : ''}`}
          onClick={toggleSiren}
          title={isSirenActive ? 'Silence siren' : 'Trigger siren'}
          aria-label={isSirenActive ? 'Silence emergency siren' : 'Trigger emergency siren'}
        >
          {isSirenActive ? <VolumeX size={15} /> : <Volume2 size={15} />}
          <span className="hide-mobile" style={{ fontSize:'0.72rem' }}>
            {isSirenActive ? 'SILENCE' : 'SIREN'}
          </span>
        </button>

        {/* Alerts badge */}
        <button
          className="nav-alert-badge"
          onClick={() => setActiveTab('alerts')}
          aria-label={`Incidents — ${activeAlertsCount} active`}
        >
          <Bell size={16} />
          {activeAlertsCount > 0 && (
            <span className="badge-count">{activeAlertsCount > 99 ? '99+' : activeAlertsCount}</span>
          )}
        </button>

        {/* User info */}
        <div className="user-profile hide-mobile">
          <div
            style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0,
            }}
          >
            CS
          </div>
          <div className="user-info">
            <span className="user-name">Chief Safety Officer</span>
            <span className="user-role">SITE-NY-09 Command</span>
          </div>
        </div>
      </div>
    </header>
  );
}
