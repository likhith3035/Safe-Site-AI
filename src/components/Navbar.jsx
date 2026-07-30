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
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleTheme = () => {
    soundFx.playClick();
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  const handleToggleMute = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
  };

  return (
    <header className="navbar">
      <div className="navbar-left flex items-center gap-3">
        {/* Mobile Sidebar Hamburger Toggle Button */}
        {setIsMobileMenuOpen && (
          <button
            className="md:hidden p-2 text-slate-300 hover:text-white bg-slate-900 border border-slate-800 rounded-xl transition flex items-center justify-center min-w-[40px] min-h-[40px]"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}

        <button
          className="brand-logo text-left cursor-pointer border-0 bg-transparent p-0 flex items-center gap-3"
          onClick={() => setActiveTab('live')}
          aria-label="SiteGuard AI - Return to Live Vision Monitor"
        >
          <div className="shield-icon-wrapper p-2 rounded-xl">
            <Shield className="shield-icon text-cyan-400" size={24} />
          </div>
          <div>
            <span className="brand-name font-black tracking-wide">
              SiteGuard <span className="brand-ai text-cyan-400">AI</span>
            </span>
            <span className="brand-sub font-mono text-[10px] block">Incident Command & Telemetry v2.0</span>
          </div>
        </button>

        <div className="site-selector-pill hidden sm:flex">
          <span className="pill-dot bg-emerald-400"></span>
          <span className="site-title">Skyline Tower (Phase 3)</span>
          <span className="site-code font-mono text-[10px]">SITE-NY-09</span>
        </div>
      </div>

      <div className="navbar-right flex items-center gap-2">
        {/* SiteGuard AI Co-Pilot Launcher */}
        <button
          className="glow-btn btn-cyan flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold font-mono min-h-[36px]"
          onClick={() => {
            soundFx.playChime();
            onOpenAiAssistant();
          }}
          aria-label="Open SiteGuard AI Assistant"
        >
          <Bot className="w-4 h-4 text-cyan-300 animate-pulse" />
          <span className="hidden sm:inline">SiteGuard AI</span>
          <Sparkles className="w-3 h-3 text-amber-300" />
        </button>

        {/* Emergency Evacuation Launcher */}
        <button
          className="glow-btn btn-red flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider animate-pulse min-h-[36px]"
          onClick={() => {
            soundFx.playAlertPing();
            onOpenEvacModal();
          }}
          aria-label="Trigger Site-Wide Emergency Evacuation Modal"
        >
          <Siren className="w-4 h-4" />
          <span>EVACUATE SITE</span>
        </button>

        {/* Seismic Alert Quick Pill */}
        {seismicStatus === 'WARNING' || seismicStatus === 'CRITICAL_EARTHQUAKE' ? (
          <div
            className="seismic-warning-pill pulse cursor-pointer hidden md:flex"
            onClick={() => setActiveTab('seismic')}
            title="Click to view Seismic & Weather Hub"
          >
            <Zap className="seismic-icon" size={16} />
            <span>EARTHQUAKE EARLY WARNING</span>
          </div>
        ) : (
          <div className="weather-quick-pill cursor-pointer hidden lg:flex" onClick={() => setActiveTab('seismic')}>
            <Sun className="text-amber-500" size={16} />
            <span>92°F • Wind 28 mph</span>
          </div>
        )}

        {/* Live Clock */}
        <div className="live-clock hidden xl:flex">
          <Radio className="radio-icon text-emerald-500 animate-pulse" size={14} />
          <span className="font-mono text-xs">{time}</span>
        </div>

        {/* Sound FX Toggle */}
        <button
          className="theme-toggle-btn text-xs font-mono min-h-[36px] min-w-[36px] flex items-center justify-center"
          onClick={handleToggleMute}
          title={isMuted ? "Unmute Audio FX" : "Mute Audio FX"}
          aria-label={isMuted ? "Unmute sound effects" : "Mute sound effects"}
        >
          {isMuted ? <VolumeX size={16} className="text-rose-400" /> : <Volume2 size={16} className="text-cyan-400" />}
        </button>

        {/* BRIGHT / DARK MODE TOGGLE */}
        <button
          className="theme-toggle-btn min-h-[36px]"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Bright Light Mode' : 'Dark Mode'}`}
          aria-label={`Switch theme mode to ${theme === 'dark' ? 'bright light mode' : 'dark mode'}`}
        >
          {theme === 'dark' ? (
            <>
              <Sun size={16} className="text-amber-400" />
              <span className="theme-label hidden sm:inline">Bright</span>
            </>
          ) : (
            <>
              <Moon size={16} className="text-indigo-600" />
              <span className="theme-label hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        {/* Siren Alert Button */}
        <button
          className={`siren-button ${isSirenActive ? 'siren-active' : ''} min-h-[36px]`}
          onClick={toggleSiren}
          title={isSirenActive ? "Silence Emergency Siren" : "Trigger Siren Synth"}
          aria-label={isSirenActive ? "Silence emergency siren audio" : "Trigger emergency siren audio"}
        >
          {isSirenActive ? <VolumeX size={16} /> : <Volume2 size={16} />}
          <span className="hidden sm:inline">{isSirenActive ? 'SILENCE' : 'SIREN'}</span>
        </button>

        {/* Alerts Badge */}
        <button
          className="nav-alert-badge min-h-[36px] min-w-[36px]"
          onClick={() => setActiveTab('alerts')}
          aria-label={`View active incident alerts (${activeAlertsCount} active)`}
        >
          <Bell size={18} />
          {activeAlertsCount > 0 && (
            <span className="badge-count">{activeAlertsCount}</span>
          )}
        </button>

        <div className="user-profile hidden md:flex">
          <div className="user-info">
            <span className="user-name">The Stack Bureau</span>
            <span className="user-role font-mono text-[10px] text-cyan-500">Chief Safety Officer</span>
          </div>
        </div>
      </div>
    </header>
  );
}
