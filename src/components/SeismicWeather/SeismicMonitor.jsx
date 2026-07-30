import React, { useState } from 'react';
import { Activity, Zap, Wind, Sun, AlertTriangle, ShieldAlert, Radio, Volume2, CheckCircle2, Clock } from 'lucide-react';
import { SEISMIC_TELEMETRY, WEATHER_TELEMETRY } from '../../utils/mockData';

export default function SeismicMonitor({ isSirenActive, toggleSiren, setSeismicStatus }) {
  const [seismicData, setSeismicData] = useState(SEISMIC_TELEMETRY);
  const [weatherData, setWeatherData] = useState(WEATHER_TELEMETRY);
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
      if (count <= 0) {
        clearInterval(interval);
      }
    }, 1000);
  };

  const dismissQuakeAlert = () => {
    setIsQuakeSimActive(false);
    setSeismicStatus('STABLE');
    if (isSirenActive) toggleSiren();
  };

  return (
    <div className="seismic-weather-container">
      <div className="seismic-header">
        <div>
          <h2>🌋 Seismic & Environmental Early Warning Telemetry Hub</h2>
          <p className="text-sm text-slate-400">
            Real-time integration with USGS / Local Seismic Networks & On-site Anemometers. Predicts earthquake P-wave arrivals to trigger crane locks and scaffold evacuations before damaging S-waves hit.
          </p>
        </div>

        <button className="btn-quake-sim" onClick={triggerSimulatedEarthquake}>
          <Zap size={16} />
          <span>Simulate Earthquake P-Wave Warning</span>
        </button>
      </div>

      {/* Grid: Seismic Telemetry & Weather Gauge */}
      <div className="seismic-telemetry-grid">
        {/* Card 1: Seismic Telemetry */}
        <div className="telemetry-card seismic-card">
          <div className="telemetry-card-header">
            <div className="flex items-center gap-2">
              <Activity className="text-amber-400" size={22} />
              <h3>Seismic Fault Line Telemetry</h3>
            </div>
            <span className={`status-badge ${seismicData.status === 'STABLE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400 pulse'}`}>
              {seismicData.status}
            </span>
          </div>

          <div className="telemetry-stats-row">
            <div className="stat-box">
              <span className="stat-val font-mono text-amber-400">{seismicData.currentRichter} M</span>
              <span className="stat-lbl">Background Vibrations</span>
            </div>
            <div className="stat-box">
              <span className="stat-val font-mono text-indigo-400">{seismicData.pga} g</span>
              <span className="stat-lbl">Peak Ground Acceleration</span>
            </div>
            <div className="stat-box">
              <span className="stat-val font-mono text-sky-400">{seismicData.faultLineDistanceKm} km</span>
              <span className="stat-lbl">Nearest Fault Distance</span>
            </div>
            <div className="stat-box">
              <span className="stat-val font-mono text-emerald-400">M {seismicData.predictedMagnitude}</span>
              <span className="stat-lbl">Max Fault Capacity</span>
            </div>
          </div>

          <div className="seismic-wave-display">
            <h4>Live Seismic Sensor Telemetry Waveform:</h4>
            <div className="waveform-box">
              <div className="waveform-line"></div>
              <div className="waveform-pulse"></div>
            </div>
          </div>

          <div className="recent-quakes-box">
            <h4>Recent Micro-Tremors Logged (Regional):</h4>
            <ul>
              {seismicData.recentEvents.map((evt, idx) => (
                <li key={idx} className="flex justify-between text-xs py-1 border-b border-slate-800">
                  <span className="text-slate-300">{evt.time} — Epizenter {evt.epicenter} ({evt.depth})</span>
                  <span className="font-mono text-amber-300">Magnitude {evt.magnitude}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Card 2: Weather & Wind Safety Monitor */}
        <div className="telemetry-card weather-card">
          <div className="telemetry-card-header">
            <div className="flex items-center gap-2">
              <Wind className="text-sky-400" size={22} />
              <h3>Crane Wind & Weather Environmental Gauges</h3>
            </div>
            <span className="status-badge bg-sky-500/20 text-sky-400">MONITORING</span>
          </div>

          <div className="telemetry-stats-row">
            <div className="stat-box">
              <span className={`stat-val font-mono ${weatherData.windSpeedMph >= weatherData.craneLimitMph ? 'text-red-400' : 'text-amber-400'}`}>
                {weatherData.windSpeedMph} mph
              </span>
              <span className="stat-lbl">Anemometer Wind Speed</span>
            </div>
            <div className="stat-box">
              <span className="stat-val font-mono text-slate-300">{weatherData.craneLimitMph} mph</span>
              <span className="stat-lbl">Tower Crane Safety Cutoff</span>
            </div>
            <div className="stat-box">
              <span className="stat-val font-mono text-red-400">{weatherData.temperatureF}°F</span>
              <span className="stat-lbl">Heat Stress Index</span>
            </div>
            <div className="stat-box">
              <span className="stat-val font-mono text-indigo-400">{weatherData.lightningDistanceKm} km</span>
              <span className="stat-lbl">Lightning Cell Range</span>
            </div>
          </div>

          {/* Wind Gauge Progress */}
          <div className="wind-gauge-box">
            <div className="flex justify-between text-xs mb-1">
              <span>Tower Crane Wind Load Capacity</span>
              <span className="font-mono text-amber-400">{Math.round((weatherData.windSpeedMph / weatherData.craneLimitMph) * 100)}% Capacity</span>
            </div>
            <div className="wind-bar-track">
              <div 
                className="wind-bar-fill" 
                style={{ width: `${(weatherData.windSpeedMph / weatherData.craneLimitMph) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="weather-alerts-box">
            <h4>Active Weather Advisory Bulletins:</h4>
            {weatherData.alerts.map((al) => (
              <div key={al.id} className="weather-alert-pill">
                <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                <span className="text-xs text-slate-200">{al.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* EARTHQUAKE EARLY WARNING CRITICAL MODAL */}
      {isQuakeSimActive && (
        <div className="modal-overlay">
          <div className="modal-card quake-modal-card">
            <div className="quake-modal-header">
              <Zap size={36} className="text-amber-400 animate-bounce" />
              <div>
                <h2 className="text-red-500 font-extrabold text-2xl">🚨 EARTHQUAKE EARLY WARNING DETECTED 🚨</h2>
                <p className="text-slate-300 text-sm">Primary P-Wave Detected by Fault Line Sensor #4B. Severe Shaking Imminent!</p>
              </div>
            </div>

            <div className="quake-countdown-box">
              <div className="countdown-ring">
                <span className="countdown-number">{countdown}s</span>
                <span className="countdown-label">ESTIMATED S-WAVE ARRIVAL</span>
              </div>

              <div className="quake-details">
                <p className="text-amber-300 font-bold">PREDICTED MAGNITUDE: M 5.8</p>
                <p className="text-slate-300 text-xs">Peak Ground Acceleration: 0.18g</p>
              </div>
            </div>

            <div className="evacuation-checklist">
              <h4>AUTOMATED SITE SAFETY ACTION PROTOCOL:</h4>
              <ul>
                {seismicData.evacuationProtocol.map((step, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm text-slate-200 py-1">
                    <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="modal-footer">
              <button className="btn-danger-large" onClick={dismissQuakeAlert}>
                DISMISS EARLY WARNING & SOUND ALL-CLEAR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
