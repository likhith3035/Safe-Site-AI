import React, { useState } from 'react';
import {
  Activity, Zap, Wind, Sun, AlertTriangle, CheckCircle2,
} from 'lucide-react';
import { SEISMIC_TELEMETRY, WEATHER_TELEMETRY } from '../../utils/mockData';

export default function SeismicMonitor({ isSirenActive, toggleSiren, setSeismicStatus }) {
  const [seismicData] = useState(SEISMIC_TELEMETRY);
  const [weatherData] = useState(WEATHER_TELEMETRY);
  const [isQuakeSimActive, setIsQuakeSimActive] = useState(false);
  const [countdown, setCountdown] = useState(14);

  const triggerSimulatedEarthquake = () => {
    setIsQuakeSimActive(true);
    setSeismicStatus('CRITICAL_EARTHQUAKE');
    if (!isSirenActive) toggleSiren();

    let count = 14;
    setCountdown(count);
    const interval = setInterval(() => {
      count--;
      setCountdown(count);
      if (count <= 0) clearInterval(interval);
    }, 1000);
  };

  const dismissQuakeAlert = () => {
    setIsQuakeSimActive(false);
    setSeismicStatus('STABLE');
    if (isSirenActive) toggleSiren();
  };

  const windPct = Math.min(100, Math.round((weatherData.windSpeedMph / weatherData.craneLimitMph) * 100));

  return (
    <div className="seismic-weather-container">

      {/* Header */}
      <div className="glass-panel glow-border-cyan seismic-header">
        <div>
          <h2 className="section-title">Seismic &amp; Environmental Early Warning Hub</h2>
          <p className="section-desc">
            Real-time USGS / local seismic network integration and on-site anemometers. Predicts P-wave arrivals to trigger crane locks and scaffold evacuations before damaging S-waves hit.
          </p>
        </div>
        <button className="btn-quake-sim" onClick={triggerSimulatedEarthquake}>
          <Zap size={15} />
          Simulate P-Wave Warning
        </button>
      </div>

      {/* Telemetry Grid */}
      <div className="seismic-telemetry-grid">

        {/* Seismic Card */}
        <div className="glass-panel telemetry-card-outer">
          <div className="telemetry-card-header">
            <div className="flex items-center gap-2">
              <Activity style={{ color:'var(--amber)', flexShrink:0, width:20, height:20 }} />
              <h3 style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--text-primary)' }}>Seismic Fault Line Telemetry</h3>
            </div>
            <span className={`status-badge ${seismicData.status === 'STABLE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400 animate-pulse'}`}
              style={{ background: seismicData.status === 'STABLE' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: seismicData.status === 'STABLE' ? 'var(--emerald)' : 'var(--red)', border:`1px solid ${seismicData.status === 'STABLE' ? 'rgba(16,185,129,0.35)' : 'rgba(239,68,68,0.4)'}` }}>
              {seismicData.status}
            </span>
          </div>

          <div className="telemetry-stats-row">
            <div className="stat-box">
              <span className="stat-val" style={{ color:'var(--amber)' }}>{seismicData.currentRichter} M</span>
              <span className="stat-lbl">Background Vibrations</span>
            </div>
            <div className="stat-box">
              <span className="stat-val" style={{ color:'var(--indigo)' }}>{seismicData.pga} g</span>
              <span className="stat-lbl">Peak Ground Acceleration</span>
            </div>
            <div className="stat-box">
              <span className="stat-val" style={{ color:'var(--cyan)' }}>{seismicData.faultLineDistanceKm} km</span>
              <span className="stat-lbl">Nearest Fault Distance</span>
            </div>
            <div className="stat-box">
              <span className="stat-val" style={{ color:'var(--emerald)' }}>M {seismicData.predictedMagnitude}</span>
              <span className="stat-lbl">Max Fault Capacity</span>
            </div>
          </div>

          <div className="seismic-wave-display">
            <h4>Live Seismic Waveform</h4>
            <div className="waveform-box">
              <div className="waveform-line" />
              <div className="waveform-pulse" />
            </div>
          </div>

          <div className="recent-quakes-box">
            <h4>Recent Micro-Tremors (Regional)</h4>
            <ul>
              {seismicData.recentEvents.map((evt, idx) => (
                <li key={idx}>
                  <span style={{ color:'var(--text-secondary)', fontSize:'0.72rem' }}>
                    {evt.time} — Epicenter {evt.epicenter} ({evt.depth})
                  </span>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.72rem', color:'var(--amber)' }}>
                    M {evt.magnitude}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Weather Card */}
        <div className="glass-panel telemetry-card-outer">
          <div className="telemetry-card-header">
            <div className="flex items-center gap-2">
              <Wind style={{ color:'var(--cyan)', flexShrink:0, width:20, height:20 }} />
              <h3 style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--text-primary)' }}>Crane Wind &amp; Weather Gauges</h3>
            </div>
            <span className="status-badge" style={{ background:'rgba(6,182,212,0.1)', color:'var(--cyan)', border:'1px solid var(--border-cyan)' }}>
              MONITORING
            </span>
          </div>

          <div className="telemetry-stats-row">
            <div className="stat-box">
              <span className="stat-val" style={{ color: weatherData.windSpeedMph >= weatherData.craneLimitMph ? 'var(--red)' : 'var(--amber)' }}>
                {weatherData.windSpeedMph} mph
              </span>
              <span className="stat-lbl">Anemometer Wind Speed</span>
            </div>
            <div className="stat-box">
              <span className="stat-val" style={{ color:'var(--text-secondary)' }}>{weatherData.craneLimitMph} mph</span>
              <span className="stat-lbl">Crane Safety Cutoff</span>
            </div>
            <div className="stat-box">
              <span className="stat-val" style={{ color:'var(--red)' }}>{weatherData.temperatureF}°F</span>
              <span className="stat-lbl">Heat Stress Index</span>
            </div>
            <div className="stat-box">
              <span className="stat-val" style={{ color:'var(--purple)' }}>{weatherData.lightningDistanceKm} km</span>
              <span className="stat-lbl">Lightning Cell Range</span>
            </div>
          </div>

          <div className="wind-gauge-box">
            <div className="flex justify-between" style={{ fontSize:'0.72rem', marginBottom:'0.4rem' }}>
              <span style={{ color:'var(--text-secondary)' }}>Tower Crane Wind Load Capacity</span>
              <span style={{ fontFamily:'var(--font-mono)', color:'var(--amber)', fontWeight:700 }}>{windPct}%</span>
            </div>
            <div className="wind-bar-track">
              <div className="wind-bar-fill" style={{ width:`${windPct}%` }} />
            </div>
          </div>

          <div className="weather-alerts-box">
            <h4>Active Weather Advisories</h4>
            {weatherData.alerts.map((al) => (
              <div key={al.id} className="weather-alert-pill">
                <AlertTriangle size={13} style={{ color:'var(--amber)', flexShrink:0 }} />
                <span style={{ fontSize:'0.74rem', color:'var(--text-secondary)', lineHeight:1.45 }}>{al.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Earthquake Early Warning Modal */}
      {isQuakeSimActive && (
        <div className="modal-overlay">
          <div className="modal-card quake-modal-card" style={{ border:'2px solid var(--red)' }}>
            <div className="quake-modal-header">
              <Zap size={34} style={{ color:'var(--amber)', animation:'bounce 1s infinite', flexShrink:0 }} />
              <div>
                <h2 style={{ color:'var(--red)', fontWeight:900, fontSize:'1.25rem', lineHeight:1.2 }}>
                  🚨 EARTHQUAKE EARLY WARNING DETECTED
                </h2>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.78rem', marginTop:'4px' }}>
                  Primary P-Wave detected by Fault Line Sensor #4B. Severe shaking imminent.
                </p>
              </div>
            </div>

            <div className="quake-countdown-box">
              <div className="countdown-ring">
                <span className="countdown-number">{countdown}s</span>
                <span className="countdown-label">S-WAVE ARRIVAL</span>
              </div>
              <div className="quake-details">
                <p style={{ color:'var(--amber)', fontWeight:700, fontSize:'0.875rem' }}>PREDICTED MAGNITUDE: M 5.8</p>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.72rem', marginTop:'4px' }}>
                  Peak Ground Acceleration: 0.18g
                </p>
              </div>
            </div>

            <div className="evacuation-checklist">
              <h4>AUTOMATED SITE SAFETY PROTOCOL</h4>
              <ul style={{ listStyle:'none', padding:0 }}>
                {seismicData.evacuationProtocol.map((step, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={15} style={{ color:'var(--emerald)', flexShrink:0 }} />
                    <span style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="modal-footer">
              <button className="btn-danger-large" onClick={dismissQuakeAlert}>
                DISMISS WARNING &amp; SOUND ALL-CLEAR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
