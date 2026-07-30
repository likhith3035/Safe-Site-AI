import React, { useState, useEffect } from 'react';
import {
  Plane, Compass, Battery, Wind, Eye, Video, MapPin,
  Crosshair, RefreshCw, Zap,
} from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function DronePatrolMonitor() {
  const [isThermal, setIsThermal]         = useState(false);
  const [patrolStatus, setPatrolStatus]   = useState('PATROLLING');
  const [telemetry, setTelemetry]         = useState({
    altitude: 48.5,
    battery:  92,
    speed:    12.4,
    heading:  142,
    lat:      40.7132,
    lng:     -74.0064,
  });

  const waypoints = [
    { id:1, name:'WP-01 Tower Crane Top',         status:'PASSED',   time:'13:08' },
    { id:2, name:'WP-02 Perimeter North Wall',     status:'IN_RANGE', time:'13:12' },
    { id:3, name:'WP-03 Material Staging Yard',    status:'PENDING',  time:'13:15' },
    { id:4, name:'WP-04 Excavation Pit West',      status:'PENDING',  time:'13:18' },
  ];

  useEffect(() => {
    const iv = setInterval(() => {
      setTelemetry((prev) => ({
        ...prev,
        altitude: parseFloat((48 + Math.random() * 2 - 1).toFixed(1)),
        battery:  Math.max(10, prev.battery - (Math.random() > 0.85 ? 1 : 0)),
        speed:    parseFloat((12 + Math.random() * 2 - 1).toFixed(1)),
        heading:  (prev.heading + 1) % 360,
      }));
    }, 2000);
    return () => clearInterval(iv);
  }, []);

  const battColor = telemetry.battery > 50 ? 'var(--emerald)' : telemetry.battery > 20 ? 'var(--amber)' : 'var(--red)';

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="glass-panel glow-border-cyan" style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'center', gap:'0.75rem', padding:'0.875rem 1.125rem' }}>
        <div className="flex items-center gap-3">
          <div style={{ padding:'0.55rem', borderRadius:'12px', background:'rgba(6,182,212,0.12)', border:'1px solid var(--border-cyan)', color:'var(--cyan)', flexShrink:0 }}>
            <Plane style={{ width:22, height:22, animation:'pulse 2s infinite' }} />
          </div>
          <div>
            <h2 className="section-title flex items-center gap-2">
              Autonomous Aerial Drone Surveillance
              <span className="badge badge-cyan font-mono" style={{ fontSize:'0.62rem' }}>DRONE-01 ONLINE</span>
            </h2>
            <p style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)', marginTop:'2px' }}>
              HIGH-ALTITUDE PERIMETER SCAN · THERMAL ANOMALY DETECTION
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className={`glow-btn ${isThermal ? 'btn-red' : 'btn-ghost-cyan'}`}
            onClick={() => { setIsThermal(!isThermal); soundFx.playClick(); }}
          >
            <Eye style={{ width:14, height:14 }} />
            {isThermal ? 'Optical Feed' : 'Toggle Thermal'}
          </button>
          <button
            className="glow-btn btn-cyan"
            onClick={() => {
              soundFx.playChime();
              setPatrolStatus('REROUTING');
              setTimeout(() => setPatrolStatus('PATROLLING'), 1800);
            }}
          >
            <RefreshCw style={{ width:14, height:14, animation: patrolStatus === 'REROUTING' ? 'spin 1s linear infinite' : 'none' }} />
            {patrolStatus === 'REROUTING' ? 'Rerouting…' : 'Recalibrate Route'}
          </button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:'1rem' }}>

        {/* Main feed viewport */}
        <div className="glass-panel" style={{ padding:'1rem', minHeight:'420px', display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div
            style={{
              flex:1, borderRadius:'var(--radius-md)', position:'relative', overflow:'hidden',
              display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'1rem',
              border:'1px solid var(--border)',
              background: isThermal
                ? 'radial-gradient(circle,#1a0a00 0%,#000 100%)'
                : 'radial-gradient(circle at 50% 50%,#0c1428 0%,#020617 100%)',
              filter: isThermal ? 'contrast(150%) hue-rotate(180deg) saturate(200%)' : 'none',
              minHeight: '360px',
            }}
          >
            {/* Radar sweep */}
            <div style={{ position:'absolute', inset:0, pointerEvents:'none', display:'flex', alignItems:'center', justifyContent:'center', opacity:0.25 }}>
              <Crosshair style={{ width:180, height:180, color:'var(--cyan)', strokeWidth:0.8 }} />
              <div className="hud-radar-sweep" style={{ position:'absolute', width:'260px', height:'260px' }} />
            </div>

            {/* Top row */}
            <div style={{ position:'relative', zIndex:10, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div className="flex items-center gap-2">
                <span className="badge badge-red animate-pulse font-mono" style={{ fontSize:'0.6rem', display:'flex', alignItems:'center', gap:'0.25rem' }}>
                  <Video style={{ width:10, height:10 }} /> REC 4K UHD
                </span>
                <span className="badge badge-cyan font-mono" style={{ fontSize:'0.6rem' }}>
                  {isThermal ? 'FLIR THERMAL' : 'OPTICAL CAM'}
                </span>
              </div>
              <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.65rem', color:'var(--cyan)', background:'rgba(0,0,0,0.6)', padding:'0.2rem 0.5rem', borderRadius:'var(--radius-sm)', border:'1px solid var(--border-cyan)' }}>
                {telemetry.lat.toFixed(4)} N · {Math.abs(telemetry.lng).toFixed(4)} W
              </span>
            </div>

            {/* Target detection box */}
            <div style={{ position:'relative', zIndex:10, alignSelf:'center', padding:'0.75rem 1rem', background:'rgba(6,182,212,0.08)', border:'1px solid rgba(6,182,212,0.5)', borderRadius:'var(--radius-md)', textAlign:'center', maxWidth:'280px' }}>
              <span style={{ fontSize:'0.58rem', fontFamily:'var(--font-mono)', color:'var(--cyan)', textTransform:'uppercase', letterSpacing:'1.5px', display:'block' }}>
                AI TARGET RETICLE #DRONE-88
              </span>
              <span style={{ fontSize:'0.78rem', fontWeight:700, color:'var(--text-primary)', display:'block', marginTop:'3px' }}>
                Zone B Excavation Pit Boundary
              </span>
              <span style={{ fontSize:'0.62rem', fontFamily:'var(--font-mono)', color:'var(--emerald)', display:'block', marginTop:'3px' }}>
                CONFIDENCE: 98.7% · TEMP: 24.2°C (NORMAL)
              </span>
            </div>

            {/* Bottom telemetry bar */}
            <div style={{ position:'relative', zIndex:10, display:'flex', justifyContent:'space-between', alignItems:'center', background:'rgba(0,0,0,0.75)', backdropFilter:'blur(6px)', padding:'0.5rem 0.75rem', borderRadius:'var(--radius-md)', border:'1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-4" style={{ fontFamily:'var(--font-mono)', fontSize:'0.72rem', color:'var(--text-secondary)' }}>
                <span>ALT: <strong style={{ color:'var(--cyan)' }}>{telemetry.altitude} m</strong></span>
                <span>SPD: <strong style={{ color:'var(--cyan)' }}>{telemetry.speed} km/h</strong></span>
                <span>HDG: <strong style={{ color:'var(--cyan)' }}>{telemetry.heading}°</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Battery style={{ width:15, height:15, color:battColor }} />
                <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.78rem', fontWeight:700, color:battColor }}>
                  {telemetry.battery}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div style={{ width:'240px', display:'flex', flexDirection:'column', gap:'1rem', flexShrink:0 }}>

          {/* Flight metrics */}
          <div className="glass-panel" style={{ padding:'1rem' }}>
            <div className="card-title-bar">
              <Zap style={{ width:14, height:14, color:'var(--cyan)', flexShrink:0 }} />
              <h3>Flight Telemetry</h3>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
              {[
                { label:'Battery',   value:`${telemetry.battery}%`, color:battColor },
                { label:'Altitude',  value:`${telemetry.altitude}m`, color:'var(--cyan)' },
                { label:'Wind Shear',value:'14.2 km/h', color:'var(--amber)' },
                { label:'Signal',    value:'99.8 dBm',  color:'var(--emerald)' },
              ].map((t) => (
                <div key={t.label} className="telemetry-card">
                  <span className="telemetry-label">{t.label}</span>
                  <span className="telemetry-val" style={{ color:t.color }}>{t.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Waypoints */}
          <div className="glass-panel" style={{ padding:'1rem', flex:1 }}>
            <div className="card-title-bar">
              <Compass style={{ width:14, height:14, color:'var(--cyan)', flexShrink:0 }} />
              <h3>Patrol Waypoints</h3>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem', fontFamily:'var(--font-mono)', fontSize:'0.7rem' }}>
              {waypoints.map((wp) => (
                <div key={wp.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.42rem 0.5rem', background:'rgba(255,255,255,0.02)', border:'1px solid var(--border-subtle)', borderRadius:'var(--radius-sm)' }}>
                  <div className="flex items-center gap-2">
                    <MapPin style={{
                      width:12, height:12,
                      color: wp.status === 'IN_RANGE' ? 'var(--amber)' : wp.status === 'PASSED' ? 'var(--emerald)' : 'var(--text-muted)',
                      animation: wp.status === 'IN_RANGE' ? 'bounce 1s infinite' : 'none',
                      flexShrink:0,
                    }} />
                    <span style={{ color:'var(--text-secondary)', fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'100px' }}>{wp.name}</span>
                  </div>
                  <span className={`badge ${wp.status === 'PASSED' ? 'badge-green' : wp.status === 'IN_RANGE' ? 'badge-amber' : 'badge-cyan'}`} style={{ fontSize:'0.55rem', flexShrink:0 }}>
                    {wp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
