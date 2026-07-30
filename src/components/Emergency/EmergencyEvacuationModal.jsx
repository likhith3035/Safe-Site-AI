import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertOctagon, Users, Bell, Radio, CheckCircle, Flame, Siren, Volume2, ShieldX, MapPin } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function EmergencyEvacuationModal({ isOpen, onClose, toggleSiren, isSirenActive }) {
  const [musterPoints, setMusterPoints] = useState([
    { id: 'ALPHA', name: 'Muster Point Alpha (North Gate)', required: 18, arrived: 18, status: 'CLEARED' },
    { id: 'BRAVO', name: 'Muster Point Bravo (Main Entrance)', required: 22, arrived: 21, status: 'IN_PROGRESS' },
    { id: 'CHARLIE', name: 'Muster Point Charlie (Tower 2 East)', required: 14, arrived: 14, status: 'CLEARED' },
    { id: 'DELTA', name: 'Muster Point Delta (Logistics Yard)', required: 16, arrived: 15, status: 'IN_PROGRESS' },
  ]);

  const [evacuationStage, setEvacuationStage] = useState('ACTIVE');
  const [broadcastMessage, setBroadcastMessage] = useState('ATTENTION ALL CREWS: Immediate Evacuation Order Issued. Proceed to designated Muster Points.');
  const [broadcastLog, setBroadcastLog] = useState([
    { time: '13:12:05', msg: '🚨 SITE-WIDE EVACUATION TRIGGERED BY COMMANDER' },
    { time: '13:12:10', msg: '📢 Automated SMS dispatched to 70 active site personnel' },
    { time: '13:12:15', msg: '🚒 Emergency Services notified (Fire & Rescue Dispatch Code 901)' },
    { time: '13:12:45', msg: '✅ Muster Point Alpha marked 100% CLEARED' },
  ]);

  useEffect(() => {
    if (isOpen) {
      soundFx.playAlertPing();
    }
  }, [isOpen]);

  const handleMarkArrived = (id) => {
    soundFx.playClick();
    setMusterPoints((prev) =>
      prev.map((mp) => {
        if (mp.id === id) {
          const newArrived = Math.min(mp.required, mp.arrived + 1);
          return {
            ...mp,
            arrived: newArrived,
            status: newArrived === mp.required ? 'CLEARED' : 'IN_PROGRESS',
          };
        }
        return mp;
      })
    );
  };

  const totalRequired = musterPoints.reduce((acc, mp) => acc + mp.required, 0);
  const totalArrived = musterPoints.reduce((acc, mp) => acc + mp.arrived, 0);
  const progressPercent = Math.round((totalArrived / totalRequired) * 100);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop siren-flash-bg">
      <div className="emergency-modal-content glass-panel glow-border-red">
        {/* Modal Banner */}
        <div className="emergency-banner flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="emergency-icon-pulse">
              <Siren className="w-8 h-8 text-rose-500 animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                CRITICAL SITE EVACUATION DISPATCH
                <span className="badge badge-red font-mono animate-pulse">LEVEL 1 EMERGENCY</span>
              </h2>
              <p className="text-xs text-slate-300 font-mono">SITE CODE: CONST-NYC-802 | LAT: 40.7128 N, LON: -74.0060 W</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className={`glow-btn ${isSirenActive ? 'btn-red' : 'btn-ghost-cyan'}`}
              onClick={() => {
                toggleSiren();
                soundFx.playClick();
              }}
            >
              <Volume2 className="w-4 h-4" />
              {isSirenActive ? 'Mute Siren Sound' : 'Play Siren Synth'}
            </button>
            <button
              className="px-4 py-2 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-lg text-sm font-semibold transition"
              onClick={onClose}
            >
              Stand Down / Close
            </button>
          </div>
        </div>

        {/* Progress Overview Bar */}
        <div className="evac-progress-card glass-panel my-4 p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              Overall Worker Evacuation Headcount Progress
            </span>
            <span className="font-mono text-lg font-bold text-rose-400">
              {totalArrived} / {totalRequired} ({progressPercent}%)
            </span>
          </div>

          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill progress-rose"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* 2 Column Layout: Muster Points & Broadcast Log */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Muster Points Status */}
          <div className="glass-panel p-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              Designated Muster Point Tracking
            </h3>

            <div className="space-y-3">
              {musterPoints.map((mp) => (
                <div
                  key={mp.id}
                  className={`muster-card ${
                    mp.status === 'CLEARED' ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-rose-500/40 bg-rose-950/20'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold text-slate-100 text-sm block">{mp.name}</span>
                      <span className="text-xs font-mono text-slate-400">ID: {mp.id}</span>
                    </div>

                    <span
                      className={`badge text-xs ${
                        mp.status === 'CLEARED' ? 'badge-green' : 'badge-red animate-pulse'
                      }`}
                    >
                      {mp.status === 'CLEARED' ? '100% CLEARED' : 'EVACUATING'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono text-slate-300">
                      Accounted: <strong className="text-white">{mp.arrived}</strong> / {mp.required} Workers
                    </span>

                    {mp.arrived < mp.required && (
                      <button
                        className="px-2 py-1 bg-cyan-600/80 hover:bg-cyan-500 text-white rounded text-xs font-semibold flex items-center gap-1 transition"
                        onClick={() => handleMarkArrived(mp.id)}
                      >
                        + Record 1 Worker Arrived
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency PA Broadcast & Log */}
          <div className="glass-panel p-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Radio className="w-4 h-4 text-rose-400" />
                Live Broadcast Console & Dispatch Log
              </h3>

              <div className="mb-3">
                <textarea
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs font-mono text-rose-300 focus:outline-none focus:border-rose-500"
                  rows={2}
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                />
                <button
                  className="w-full mt-1 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded uppercase tracking-wider transition"
                  onClick={() => {
                    soundFx.playSuccess();
                    setBroadcastLog((prev) => [
                      ...prev,
                      {
                        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                        msg: `📢 PA BROADCAST: "${broadcastMessage}"`,
                      },
                    ]);
                  }}
                >
                  📡 Broadcast PA Announcement to Site Speakers
                </button>
              </div>

              <div className="evac-log-box space-y-2 max-h-48 overflow-y-auto font-mono text-xs p-2 bg-slate-950 rounded border border-slate-800">
                {broadcastLog.map((log, idx) => (
                  <div key={idx} className="text-slate-300">
                    <span className="text-slate-500 mr-2">[{log.time}]</span>
                    <span>{log.msg}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center">
              <span className="text-xs text-slate-400 font-mono">Responder Status: EN ROUTE (ETA 4 MIN)</span>
              <button
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition flex items-center gap-1"
                onClick={() => {
                  soundFx.playSuccess();
                  alert('Evacuation drill marked COMPLETE. All personnel accounted for.');
                  onClose();
                }}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Declare Site Clear & Safe
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
