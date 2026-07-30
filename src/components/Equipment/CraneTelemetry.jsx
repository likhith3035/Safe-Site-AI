import React, { useState, useEffect } from 'react';
import { Gauge, ShieldAlert, Wind, Zap, RotateCcw, Activity, CheckCircle2, AlertTriangle } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

const MAX_LOAD_TONS     = 12.0;
const MAX_WIND_KMH      = 35;   // safety cutoff

export default function CraneTelemetry() {
  const [craneData, setCraneData] = useState({
    loadTons:        8.4,
    boomAngle:       42,
    hookHeightM:     28.5,
    windSpeedKmh:    24.2,
    cableTensionKn:  82.4,
    status:          'NORMAL',
  });
  const [toastMsg, setToastMsg] = useState(null);

  const handleRecalibrate = () => {
    soundFx.playSuccess();
    setToastMsg('✓ Tower Crane #01 load sensors and anti-collision telemetry recalibrated to zero baseline.');
    setTimeout(() => setToastMsg(null), 4000);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCraneData((prev) => {
        const newLoad = Math.max(1.0, Math.min(11.8,
          parseFloat((prev.loadTons + (Math.random() * 0.4 - 0.2)).toFixed(1))
        ));
        const newWind = parseFloat((24 + Math.random() * 4 - 2).toFixed(1));
        return {
          ...prev,
          loadTons:     newLoad,
          windSpeedKmh: newWind,
          boomAngle:    Math.round(42 + Math.random() * 2 - 1),
          status:       newLoad > 10.5 ? 'WARNING_HIGH_LOAD' : 'NORMAL',
        };
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const loadPct = Math.round((craneData.loadTons / MAX_LOAD_TONS) * 100);
  const windPct = Math.round((craneData.windSpeedKmh / MAX_WIND_KMH) * 100);
  const isOverload = craneData.status !== 'NORMAL';

  return (
    <div className="space-y-4">

      {/* Header Banner */}
      <div className="glass-panel glow-border-cyan crane-section-header">
        <div className="flex items-center gap-3">
          <div style={{ padding:'0.6rem', borderRadius:'12px', background:'rgba(245,158,11,0.12)', border:'1px solid rgba(245,158,11,0.3)', color:'var(--amber)' }}>
            <Gauge className="w-6 h-6" />
          </div>
          <div>
            <h2 className="section-title flex items-center gap-2">
              Heavy Equipment Telemetry &amp; Crane Load Monitor
              <span className="badge badge-amber font-mono" style={{fontSize:'0.65rem'}}>TOWER CRANE #01</span>
            </h2>
            <p style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)', marginTop:'2px', letterSpacing:'0.3px' }}>
              REAL-TIME BOOM ROTATION · CABLE TENSION · ANTI-COLLISION GEOFENCING
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`badge ${isOverload ? 'badge-red animate-pulse' : 'badge-green'} font-mono`} style={{fontSize:'0.68rem'}}>
            {isOverload ? '⚠ HIGH LOAD WARNING' : '✓ SYSTEMS STABLE'}
          </span>
          <button className="glow-btn btn-ghost-cyan" onClick={handleRecalibrate}>
            <RotateCcw className="w-4 h-4" />
            Recalibrate Sensors
          </button>
        </div>
      </div>

      {/* Toast */}
      {toastMsg && (
        <div style={{ padding:'0.65rem 1rem', background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.4)', borderRadius:'var(--radius-md)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'0.75rem' }}>
          <div className="flex items-center gap-2">
            <Zap style={{ width:'16px', height:'16px', color:'var(--emerald)', flexShrink:0 }} />
            <span style={{ fontSize:'0.76rem', color:'var(--emerald)', fontFamily:'var(--font-mono)' }}>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} style={{ background:'transparent', border:'none', color:'var(--text-muted)', cursor:'pointer', flexShrink:0 }}>✕</button>
        </div>
      )}

      {/* 4 Gauge Cards */}
      <div className="crane-gauges-grid">
        {/* Load */}
        <div className="glass-panel crane-gauge-card">
          <div className="flex justify-between items-center">
            <span className="crane-gauge-label">Hook Load Weight</span>
            <span className="badge badge-cyan" style={{fontSize:'0.6rem'}}>MAX {MAX_LOAD_TONS}T</span>
          </div>
          <div style={{ textAlign:'center', margin:'0.5rem 0' }}>
            <span className="crane-gauge-value" style={{ color: loadPct > 80 ? 'var(--red)' : 'var(--cyan)' }}>
              {craneData.loadTons}
              <span style={{ fontSize:'0.8rem', fontWeight:400, color:'var(--text-muted)', marginLeft:'3px' }}>Tons</span>
            </span>
            <span className="crane-gauge-sub">{loadPct}% of Rated Capacity</span>
          </div>
          <div className="progress-bar-bg">
            <div className={`progress-bar-fill ${loadPct > 80 ? 'progress-rose' : 'progress-cyan'}`} style={{ width:`${loadPct}%` }} />
          </div>
        </div>

        {/* Wind */}
        <div className="glass-panel crane-gauge-card">
          <div className="flex justify-between items-center">
            <span className="crane-gauge-label">Anemometer Wind Shear</span>
            <span className="badge badge-amber" style={{fontSize:'0.6rem'}}>LIMIT {MAX_WIND_KMH}KM/H</span>
          </div>
          <div style={{ textAlign:'center', margin:'0.5rem 0' }}>
            <span className="crane-gauge-value" style={{ color:'var(--amber)' }}>
              {craneData.windSpeedKmh}
              <span style={{ fontSize:'0.8rem', fontWeight:400, color:'var(--text-muted)', marginLeft:'3px' }}>km/h</span>
            </span>
            <span className="crane-gauge-sub">Crosswind Vector: NW 14°</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill progress-amber" style={{ width:`${Math.min(windPct,100)}%` }} />
          </div>
        </div>

        {/* Boom angle */}
        <div className="glass-panel crane-gauge-card">
          <div className="flex justify-between items-center">
            <span className="crane-gauge-label">Jib Boom Elevation</span>
            <span className="badge badge-green" style={{fontSize:'0.6rem'}}>IN SAFE ARC</span>
          </div>
          <div style={{ textAlign:'center', margin:'0.5rem 0' }}>
            <span className="crane-gauge-value" style={{ color:'var(--emerald)' }}>
              {craneData.boomAngle}°
              <span style={{ fontSize:'0.8rem', fontWeight:400, color:'var(--text-muted)', marginLeft:'3px' }}>Angle</span>
            </span>
            <span className="crane-gauge-sub">Hook Height: {craneData.hookHeightM} m</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill progress-green" style={{ width:'65%' }} />
          </div>
        </div>

        {/* Cable tension */}
        <div className="glass-panel crane-gauge-card">
          <div className="flex justify-between items-center">
            <span className="crane-gauge-label">Cable Tension Strain</span>
            <span className="badge badge-indigo" style={{fontSize:'0.6rem'}}>NORMAL</span>
          </div>
          <div style={{ textAlign:'center', margin:'0.5rem 0' }}>
            <span className="crane-gauge-value" style={{ color:'var(--purple)' }}>
              {craneData.cableTensionKn}
              <span style={{ fontSize:'0.8rem', fontWeight:400, color:'var(--text-muted)', marginLeft:'3px' }}>kN</span>
            </span>
            <span className="crane-gauge-sub">Slew Angle: 184° SSE</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill progress-purple" style={{ width:'58%' }} />
          </div>
        </div>
      </div>

      {/* Structural Diagram + Safety Interlocks */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:'1rem' }}>
        <div className="glass-panel" style={{ padding:'1rem', minHeight:'220px' }}>
          <div className="card-title-bar">
            <Activity style={{ width:'16px', height:'16px', color:'var(--cyan)', flexShrink:0 }} />
            <h3>Crane Structural Stress Radar &amp; Anti-Collision Arc</h3>
          </div>
          <div style={{ width:'100%', height:'160px', background:'var(--bg-base)', borderRadius:'var(--radius-md)', border:'1px solid var(--border)', position:'relative', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ position:'absolute', inset:0, backgroundSize:'24px 24px', backgroundImage:'linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)', pointerEvents:'none' }} />
            <div style={{ textAlign:'center', fontFamily:'var(--font-mono)' }}>
              <div style={{ width:'160px', height:'3px', background:'var(--amber)', margin:'0 auto 4px', borderRadius:'2px', boxShadow:'0 0 10px rgba(245,158,11,0.5)', transform:`rotate(${-12 + (craneData.boomAngle - 42) * 0.5}deg)`, transformOrigin:'left center', transition:'transform 0.8s ease' }} />
              <span style={{ fontSize:'0.7rem', color:'var(--cyan)', fontWeight:700 }}>CRANE #01 SLEW RADIUS: 45m</span>
              <span style={{ display:'block', fontSize:'0.6rem', color:'var(--text-muted)', marginTop:'2px' }}>Restricted Overflight Check: CLEARED</span>
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding:'1rem', width:'260px', flexShrink:0 }}>
          <div className="card-title-bar">
            <ShieldAlert style={{ width:'16px', height:'16px', color:'var(--amber)', flexShrink:0 }} />
            <h3>Safety Interlocks</h3>
          </div>
          <div className="crane-interlock-list">
            {[
              { label: 'Over-Moment Limiter',    status: 'ARMED',    ok: true },
              { label: 'Anti-Two-Block Switch',   status: 'PASS',     ok: true },
              { label: 'Anemometer Cutoff Alarm', status: 'STANDBY',  ok: false },
              { label: 'Proximity Radar (Zone A)',status: 'ACTIVE',   ok: true },
            ].map((item) => (
              <div key={item.label} className="interlock-row">
                <span>{item.label}</span>
                <span className={`badge ${item.ok ? 'badge-green' : 'badge-amber'}`} style={{fontSize:'0.6rem'}}>{item.status}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop:'0.75rem', paddingTop:'0.6rem', borderTop:'1px solid var(--border)' }}>
            <span style={{ fontSize:'0.62rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)', display:'block' }}>
              OPERATOR ID: #OP-882 (H. Vance)
            </span>
            <span style={{ fontSize:'0.62rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)', display:'block', marginTop:'2px' }}>
              CERTIFIED MASTER OPERATOR
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
