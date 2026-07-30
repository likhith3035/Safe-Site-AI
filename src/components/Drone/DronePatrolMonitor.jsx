import React, { useState, useEffect } from 'react';
import { Plane, Compass, Battery, Wind, Eye, Video, MapPin, ShieldAlert, Crosshair, RefreshCw, Zap } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function DronePatrolMonitor() {
  const [isThermal, setIsThermal] = useState(false);
  const [patrolStatus, setPatrolStatus] = useState('PATROLLING');
  const [droneTelemetry, setDroneTelemetry] = useState({
    altitude: 48.5,
    battery: 92,
    speed: 12.4,
    heading: 142,
    lat: 40.7132,
    lng: -74.0064,
  });

  const [waypointList] = useState([
    { id: 1, name: 'WP-01 Tower Crane Top', status: 'PASSED', time: '13:08' },
    { id: 2, name: 'WP-02 Perimeter North Wall', status: 'IN_RANGE', time: '13:12' },
    { id: 3, name: 'WP-03 Material Staging Yard', status: 'PENDING', time: '13:15' },
    { id: 4, name: 'WP-04 Excavation Pit West', status: 'PENDING', time: '13:18' },
  ]);

  // Simulate subtle telemetry shifts
  useEffect(() => {
    const interval = setInterval(() => {
      setDroneTelemetry((prev) => ({
        ...prev,
        altitude: parseFloat((48 + Math.random() * 2 - 1).toFixed(1)),
        battery: Math.max(10, prev.battery - (Math.random() > 0.8 ? 1 : 0)),
        speed: parseFloat((12 + Math.random() * 3 - 1.5).toFixed(1)),
        heading: (prev.heading + 1) % 360,
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      {/* Module Title Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 p-4 glass-panel glow-border-cyan">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Plane className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Autonomous Aerial Drone Surveillance System
              <span className="badge badge-cyan font-mono text-xs">DRONE-01 ONLINE</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              REAL-TIME HIGH-ALTITUDE PERIMETER SCAN & THERMAL ANOMALY DETECTOR
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className={`glow-btn ${isThermal ? 'btn-red' : 'btn-ghost-cyan'}`}
            onClick={() => {
              setIsThermal(!isThermal);
              soundFx.playClick();
            }}
          >
            <Eye className="w-4 h-4" />
            {isThermal ? 'Switch to Optical Feed' : 'Toggle Infrared Thermal'}
          </button>
          <button
            className="glow-btn btn-cyan"
            onClick={() => {
              soundFx.playChime();
              setPatrolStatus('REROUTING');
              setTimeout(() => setPatrolStatus('PATROLLING'), 1500);
            }}
          >
            <RefreshCw className="w-4 h-4" />
            Recalibrate Waypoint Route
          </button>
        </div>
      </div>

      {/* Grid: Live Drone Canvas Feed + Right Telemetry Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Aerial View Display (2 cols) */}
        <div className="lg:col-span-2 glass-panel p-4 flex flex-col justify-between relative overflow-hidden min-h-[420px]">
          {/* Simulated Video Canvas Frame */}
          <div
            className={`w-full h-full min-h-[380px] rounded-lg relative overflow-hidden flex flex-col justify-between p-4 border border-slate-700 ${
              isThermal ? 'thermal-vision-bg' : 'drone-aerial-bg'
            }`}
          >
            {/* HUD Reticle Overlay */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-40">
              <Crosshair className="w-48 h-48 text-cyan-400 stroke-[1]" />
              <div className="hud-radar-sweep"></div>
            </div>

            {/* Top View Badges */}
            <div className="relative z-10 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="badge badge-red font-mono text-xs animate-pulse flex items-center gap-1">
                  <Video className="w-3 h-3" /> REC 4K UHD
                </span>
                <span className="badge badge-cyan font-mono text-xs">
                  {isThermal ? 'FLIR THERMAL 1080P' : 'OPTICAL CAM 01'}
                </span>
              </div>

              <span className="font-mono text-xs text-cyan-300 bg-slate-900/80 px-2.5 py-1 rounded border border-cyan-500/30">
                LAT: {droneTelemetry.lat} | LNG: {droneTelemetry.lng}
              </span>
            </div>

            {/* Target Detection Box Overlay */}
            <div className="relative z-10 my-auto self-center p-3 rounded bg-cyan-950/40 border border-cyan-400/60 backdrop-blur-xs text-center max-w-xs glow-border-cyan">
              <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest block">AI TARGET RETICLE #DRONE-88</span>
              <span className="text-xs font-bold text-white block">Zone B Excavation Pit Boundary</span>
              <span className="text-[10px] font-mono text-emerald-400 block mt-1">CONFIDENCE: 98.7% | TEMP: 24.2°C (NORMAL)</span>
            </div>

            {/* Bottom Live Data Bar */}
            <div className="relative z-10 flex justify-between items-center bg-slate-950/80 p-2.5 rounded border border-slate-800 backdrop-blur-md">
              <div className="flex items-center gap-4 font-mono text-xs text-slate-300">
                <span>ALT: <strong className="text-cyan-400">{droneTelemetry.altitude} m</strong></span>
                <span>SPD: <strong className="text-cyan-400">{droneTelemetry.speed} km/h</strong></span>
                <span>HDG: <strong className="text-cyan-400">{droneTelemetry.heading}° NW</strong></span>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <Battery className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400 font-bold">{droneTelemetry.battery}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Telemetry Sidebar & Waypoints (1 col) */}
        <div className="space-y-4">
          {/* Flight Health Metrics */}
          <div className="glass-panel p-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              Flight Dynamics Telemetry
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="telemetry-card">
                <span className="telemetry-label">Battery Charge</span>
                <span className="telemetry-val text-emerald-400">{droneTelemetry.battery}%</span>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">Flight Altitude</span>
                <span className="telemetry-val text-cyan-400">{droneTelemetry.altitude}m</span>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">Wind Shear</span>
                <span className="telemetry-val text-amber-400">14.2 km/h</span>
              </div>
              <div className="telemetry-card">
                <span className="telemetry-label">Signal Range</span>
                <span className="telemetry-val text-emerald-400">99.8 dBm</span>
              </div>
            </div>
          </div>

          {/* Autonomous Waypoint Patrol Route */}
          <div className="glass-panel p-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              Active Waypoint Patrol Loop
            </h3>

            <div className="space-y-2 font-mono text-xs">
              {waypointList.map((wp) => (
                <div
                  key={wp.id}
                  className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className={`w-3.5 h-3.5 ${wp.status === 'IN_RANGE' ? 'text-amber-400 animate-bounce' : 'text-slate-500'}`} />
                    <span className="text-slate-200 font-semibold">{wp.name}</span>
                  </div>

                  <span
                    className={`badge text-[10px] ${
                      wp.status === 'PASSED'
                        ? 'badge-green'
                        : wp.status === 'IN_RANGE'
                        ? 'badge-amber'
                        : 'badge-cyan'
                    }`}
                  >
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
