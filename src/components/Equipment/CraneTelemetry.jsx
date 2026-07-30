import React, { useState, useEffect } from 'react';
import { Gauge, ShieldAlert, AlertTriangle, Wind, Compass, Zap, RotateCcw, Activity } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function CraneTelemetry() {
  const [craneData, setCraneData] = useState({
    loadTons: 8.4,
    maxCapacityTons: 12.0,
    boomAngle: 42,
    hookHeightM: 28.5,
    windSpeedKmh: 24.2,
    cableTensionKn: 82.4,
    status: 'NORMAL',
  });

  const [recalibrateToast, setRecalibrateToast] = useState(false);

  const handleRecalibrate = () => {
    soundFx.playSuccess();
    setRecalibrateToast(true);
    setTimeout(() => setRecalibrateToast(false), 3500);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCraneData((prev) => {
        const loadShift = (Math.random() * 0.4 - 0.2);
        const newLoad = Math.max(1.0, Math.min(11.8, parseFloat((prev.loadTons + loadShift).toFixed(1))));
        const newWind = parseFloat((24 + Math.random() * 4 - 2).toFixed(1));
        const isOverload = newLoad > 10.5;

        return {
          ...prev,
          loadTons: newLoad,
          windSpeedKmh: newWind,
          boomAngle: Math.round(42 + Math.random() * 2 - 1),
          status: isOverload ? 'WARNING_HIGH_LOAD' : 'NORMAL',
        };
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const loadPercentage = Math.round((craneData.loadTons / craneData.maxCapacityTons) * 100);
  const windPercentage = Math.round((craneData.windSpeedKmh / craneData.maxWindSpeedKmh) * 100);

  return (
    <div className="space-y-4">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 p-4 glass-panel glow-border-cyan">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Gauge className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              Heavy Equipment Telemetry & Crane Load Monitor
              <span className="badge badge-amber font-mono text-xs">TOWER CRANE #01</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              REAL-TIME BOOM ROTATION, CABLE TENSION & ANTI-COLLISION GEOFENCING
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`badge font-mono text-xs ${
              craneData.status === 'NORMAL' ? 'badge-green' : 'badge-red animate-pulse'
            }`}
          >
            {craneData.status === 'NORMAL' ? 'SYSTEMS STABLE' : 'HIGH LOAD WARNING'}
          </span>
          <button
            className="glow-btn btn-ghost-cyan"
            onClick={handleRecalibrate}
          >
            <RotateCcw className="w-4 h-4" />
            Recalibrate Sensors
          </button>
        </div>
      </div>

      {/* Recalibration Toast Notification Banner */}
      {recalibrateToast && (
        <div className="p-3 bg-emerald-950/90 border border-emerald-500 text-emerald-200 text-xs font-mono rounded-xl flex items-center justify-between shadow-lg glow-border-cyan animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>✓ Tower Crane #01 load sensors and anti-collision telemetry recalibrated to zero baseline!</span>
          </div>
          <button onClick={() => setRecalibrateToast(false)} className="text-emerald-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* 4 Telemetry Gauges Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Load Gauge */}
        <div className="glass-panel p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono text-slate-400 uppercase">Hook Load Weight</span>
            <span className="badge badge-cyan font-mono text-[10px]">MAX 12T</span>
          </div>

          <div className="my-2 text-center">
            <span className={`text-3xl font-black font-mono ${loadPercentage > 80 ? 'text-rose-400' : 'text-cyan-400'}`}>
              {craneData.loadTons} <span className="text-sm font-normal text-slate-400">Tons</span>
            </span>
            <span className="block text-xs font-mono text-slate-400 mt-1">{loadPercentage}% of Rated Capacity</span>
          </div>

          <div className="progress-bar-bg mt-2">
            <div
              className={`progress-bar-fill ${loadPercentage > 80 ? 'progress-rose' : 'progress-cyan'}`}
              style={{ width: `${loadPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Wind Speed Gauge */}
        <div className="glass-panel p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono text-slate-400 uppercase">Anemometer Wind Shear</span>
            <span className="badge badge-amber font-mono text-[10px]">LIMIT 35KM/H</span>
          </div>

          <div className="my-2 text-center">
            <span className="text-3xl font-black font-mono text-amber-400">
              {craneData.windSpeedKmh} <span className="text-sm font-normal text-slate-400">km/h</span>
            </span>
            <span className="block text-xs font-mono text-slate-400 mt-1">Crosswind Vector: NW 14°</span>
          </div>

          <div className="progress-bar-bg mt-2">
            <div
              className="progress-bar-fill progress-amber"
              style={{ width: `${windPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Boom Angle & Height */}
        <div className="glass-panel p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono text-slate-400 uppercase">Jib Boom Elevation</span>
            <span className="badge badge-green font-mono text-[10px]">IN SAFE ARC</span>
          </div>

          <div className="my-2 text-center">
            <span className="text-3xl font-black font-mono text-emerald-400">
              {craneData.boomAngle}° <span className="text-sm font-normal text-slate-400">Angle</span>
            </span>
            <span className="block text-xs font-mono text-slate-400 mt-1">Hook Height: {craneData.hookHeightM} meters</span>
          </div>

          <div className="progress-bar-bg mt-2">
            <div className="progress-bar-fill progress-green" style={{ width: '65%' }}></div>
          </div>
        </div>

        {/* Cable Tension Gauge */}
        <div className="glass-panel p-4 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-mono text-slate-400 uppercase">Cable Tension Strain</span>
            <span className="badge badge-cyan font-mono text-[10px]">NORMAL</span>
          </div>

          <div className="my-2 text-center">
            <span className="text-3xl font-black font-mono text-purple-400">
              {craneData.cableTensionKn} <span className="text-sm font-normal text-slate-400">kN</span>
            </span>
            <span className="block text-xs font-mono text-slate-400 mt-1">Slew Angle: 184° SSE</span>
          </div>

          <div className="progress-bar-bg mt-2">
            <div className="progress-bar-fill progress-purple" style={{ width: '58%' }}></div>
          </div>
        </div>
      </div>

      {/* Interactive Crane Boom Diagram & Hazard Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass-panel p-4 flex flex-col justify-between min-h-[280px]">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Interactive Crane Structural Stress Radar & Anti-Collision Arc
          </h3>

          <div className="w-full h-56 bg-slate-950 rounded-lg border border-slate-800 p-4 relative overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 bg-grid-pattern opacity-30"></div>

            {/* Simulated Crane Graphic */}
            <div className="relative text-center font-mono text-xs">
              <div className="w-48 h-1 bg-amber-500 mx-auto transform -rotate-12 rounded origin-left shadow-[0_0_12px_rgba(245,158,11,0.5)]"></div>
              <div className="w-4 h-24 bg-slate-700 mx-auto mt-[-4px] rounded-t border-t border-amber-400"></div>

              <div className="mt-2 text-cyan-300">
                <span className="font-bold">CRANE #01 SLEW RADIUS: 45m</span>
                <span className="block text-slate-400 text-[10px]">Restricted Overflight Check: CLEARED</span>
              </div>
            </div>
          </div>
        </div>

        {/* Safety Interlocks */}
        <div className="glass-panel p-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Safety Interlocks & Alarms
            </h3>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between items-center p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-300">Over-Moment Limiter</span>
                <span className="badge badge-green text-[10px]">ARMED</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-300">Anti-Two-Block Switch</span>
                <span className="badge badge-green text-[10px]">PASS</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-300">Anemometer Cutoff Alarm</span>
                <span className="badge badge-amber text-[10px]">STANDBY</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-300">Proximity Radar (Zone A)</span>
                <span className="badge badge-green text-[10px]">ACTIVE</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800">
            <span className="text-[10px] text-slate-400 font-mono block mb-1">OPERATOR ID: #OP-882 (H. Vance - Certified Master)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
