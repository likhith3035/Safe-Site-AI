import React, { useState, useEffect } from 'react';
import {
  ShieldAlert, Users, Radio, CheckCircle, Volume2, MapPin, X,
} from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function EmergencyEvacuationModal({ isOpen, onClose, toggleSiren, isSirenActive }) {
  const [musterPoints, setMusterPoints] = useState([
    { id:'ALPHA',   name:'Muster Point Alpha — North Gate',       required:18, arrived:18, status:'CLEARED' },
    { id:'BRAVO',   name:'Muster Point Bravo — Main Entrance',    required:22, arrived:21, status:'IN_PROGRESS' },
    { id:'CHARLIE', name:'Muster Point Charlie — Tower 2 East',   required:14, arrived:14, status:'CLEARED' },
    { id:'DELTA',   name:'Muster Point Delta — Logistics Yard',   required:16, arrived:15, status:'IN_PROGRESS' },
  ]);

  const [broadcastMsg,  setBroadcastMsg]  = useState('ATTENTION ALL CREWS: Immediate Evacuation Order Issued. Proceed to your designated Muster Points now.');
  const [broadcastLog,  setBroadcastLog]  = useState([
    { time:'13:12:05', msg:'🚨 SITE-WIDE EVACUATION TRIGGERED BY COMMAND CENTER' },
    { time:'13:12:10', msg:'📢 Automated SMS dispatched to 70 active personnel' },
    { time:'13:12:15', msg:'🚒 Emergency Services notified — Fire & Rescue Code 901' },
    { time:'13:12:45', msg:'✅ Muster Point Alpha marked 100% CLEARED' },
  ]);

  useEffect(() => {
    if (isOpen) soundFx.playAlertPing();
  }, [isOpen]);

  const handleMarkArrived = (id) => {
    soundFx.playClick();
    setMusterPoints((prev) =>
      prev.map((mp) => {
        if (mp.id !== id) return mp;
        const newArrived = Math.min(mp.required, mp.arrived + 1);
        return { ...mp, arrived: newArrived, status: newArrived === mp.required ? 'CLEARED' : 'IN_PROGRESS' };
      })
    );
  };

  const sendBroadcast = () => {
    soundFx.playSuccess();
    setBroadcastLog((prev) => [
      ...prev,
      {
        time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit', second:'2-digit' }),
        msg: `📢 PA BROADCAST: "${broadcastMsg}"`,
      },
    ]);
  };

  const totalRequired = musterPoints.reduce((a, mp) => a + mp.required, 0);
  const totalArrived  = musterPoints.reduce((a, mp) => a + mp.arrived,  0);
  const progressPct   = Math.round((totalArrived / totalRequired) * 100);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop siren-flash-bg" role="dialog" aria-modal="true" aria-label="Emergency Evacuation">
      <div className="glass-panel glow-border-red emergency-modal-content" style={{ borderRadius:'var(--radius-xl)' }}>

        {/* Banner */}
        <div className="emergency-banner flex items-center justify-between" style={{ borderRadius:`var(--radius-xl) var(--radius-xl) 0 0` }}>
          <div className="flex items-center gap-3">
            <div style={{ animation:'pulse 1s infinite', flexShrink:0 }}>
              <ShieldAlert style={{ width:32, height:32, color:'var(--rose)' }} />
            </div>
            <div>
              <h2 style={{ fontSize:'1.1rem', fontWeight:900, color:'var(--rose)', textTransform:'uppercase', letterSpacing:'0.5px', display:'flex', alignItems:'center', gap:'0.5rem', flexWrap:'wrap' }}>
                Critical Site Evacuation Dispatch
                <span className="badge badge-red animate-pulse" style={{ fontSize:'0.6rem' }}>LEVEL 1 EMERGENCY</span>
              </h2>
              <p style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)', marginTop:'2px' }}>
                SITE: CONST-NYC-802 · LAT: 40.7128 N, LON: -74.0060 W
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2" style={{ flexShrink:0, flexWrap:'wrap' }}>
            <button
              className={`glow-btn ${isSirenActive ? 'btn-red' : 'btn-ghost-cyan'}`}
              onClick={() => { toggleSiren(); soundFx.playClick(); }}
            >
              <Volume2 style={{ width:14, height:14 }} />
              {isSirenActive ? 'Mute Siren' : 'Play Siren'}
            </button>
            <button
              onClick={onClose}
              style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.42rem 0.85rem', background:'rgba(255,255,255,0.05)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', color:'var(--text-secondary)', cursor:'pointer', fontSize:'0.76rem', fontWeight:600 }}
              aria-label="Close evacuation modal"
            >
              <X size={14} />
              Stand Down
            </button>
          </div>
        </div>

        {/* Progress overview */}
        <div className="glass-panel evac-progress-card" style={{ margin:'1rem', borderRadius:'var(--radius-md)' }}>
          <div className="flex justify-between items-center" style={{ marginBottom:'0.6rem' }}>
            <span style={{ fontSize:'0.82rem', fontWeight:700, display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--text-primary)' }}>
              <Users style={{ width:15, height:15, color:'var(--amber)' }} />
              Worker Evacuation Headcount
            </span>
            <span style={{ fontFamily:'var(--font-mono)', fontSize:'1rem', fontWeight:900, color: progressPct < 100 ? 'var(--rose)' : 'var(--emerald)' }}>
              {totalArrived} / {totalRequired} ({progressPct}%)
            </span>
          </div>
          <div className="progress-bar-bg">
            <div
              className={`progress-bar-fill ${progressPct === 100 ? 'progress-green' : 'progress-rose'}`}
              style={{ width:`${progressPct}%`, transition:'width 0.5s ease' }}
            />
          </div>
        </div>

        {/* 2-col layout */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', margin:'0 1rem 1rem' }}>

          {/* Muster Points */}
          <div className="glass-panel" style={{ padding:'1rem' }}>
            <h3 style={{ fontSize:'0.82rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.875rem', display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--text-primary)' }}>
              <MapPin style={{ width:14, height:14, color:'var(--cyan)' }} />
              Muster Point Tracking
            </h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
              {musterPoints.map((mp) => {
                const cleared = mp.status === 'CLEARED';
                return (
                  <div
                    key={mp.id}
                    className="muster-card"
                    style={{
                      borderColor: cleared ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)',
                      background:  cleared ? 'rgba(16,185,129,0.05)' : 'rgba(244,63,94,0.05)',
                    }}
                  >
                    <div className="flex justify-between items-start" style={{ marginBottom:'0.5rem' }}>
                      <div>
                        <span style={{ fontWeight:700, fontSize:'0.78rem', color:'var(--text-primary)', display:'block' }}>{mp.name}</span>
                        <span style={{ fontSize:'0.6rem', fontFamily:'var(--font-mono)', color:'var(--text-muted)' }}>ID: {mp.id}</span>
                      </div>
                      <span className={`badge ${cleared ? 'badge-green' : 'badge-red animate-pulse'}`} style={{ fontSize:'0.58rem', flexShrink:0 }}>
                        {cleared ? '✓ CLEARED' : 'EVACUATING'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span style={{ fontSize:'0.72rem', fontFamily:'var(--font-mono)', color:'var(--text-secondary)' }}>
                        Accounted: <strong style={{ color:'var(--text-primary)' }}>{mp.arrived}</strong> / {mp.required}
                      </span>
                      {!cleared && (
                        <button
                          style={{ fontSize:'0.68rem', padding:'0.25rem 0.5rem', background:'rgba(6,182,212,0.15)', border:'1px solid var(--border-cyan)', color:'var(--cyan)', borderRadius:'var(--radius-sm)', cursor:'pointer', fontWeight:600 }}
                          onClick={() => handleMarkArrived(mp.id)}
                        >
                          + 1 Arrived
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PA Console */}
          <div className="glass-panel" style={{ padding:'1rem', display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            <h3 style={{ fontSize:'0.82rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px', display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--text-primary)' }}>
              <Radio style={{ width:14, height:14, color:'var(--rose)' }} />
              PA Broadcast Console
            </h3>

            <div>
              <textarea
                style={{ width:'100%', background:'var(--bg-input)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:'0.5rem 0.65rem', fontSize:'0.74rem', fontFamily:'var(--font-mono)', color:'var(--rose)', outline:'none', resize:'none', lineHeight:1.5 }}
                rows={3}
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                aria-label="Broadcast message"
                onFocus={(e) => { e.target.style.borderColor='var(--rose)'; }}
                onBlur={(e)  => { e.target.style.borderColor='var(--border)'; }}
              />
              <button
                onClick={sendBroadcast}
                style={{ width:'100%', marginTop:'0.4rem', padding:'0.55rem', background:'linear-gradient(135deg,#e11d48,#9f1239)', color:'#fff', border:'none', borderRadius:'var(--radius-md)', fontSize:'0.74rem', fontWeight:800, cursor:'pointer', textTransform:'uppercase', letterSpacing:'0.5px', transition:'all 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.filter='brightness(1.1)'}
                onMouseLeave={(e) => e.currentTarget.style.filter='none'}
              >
                📡 Broadcast to Site Speakers
              </button>
            </div>

            <div className="evac-log-box" style={{ flex:1 }}>
              {broadcastLog.map((log, idx) => (
                <div key={idx} style={{ color:'var(--text-secondary)', marginBottom:'0.3rem' }}>
                  <span style={{ color:'var(--text-muted)', marginRight:'0.5rem' }}>[{log.time}]</span>
                  <span>{log.msg}</span>
                </div>
              ))}
            </div>

            <div style={{ paddingTop:'0.65rem', borderTop:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}>
                Emergency Services: EN ROUTE (ETA 4 MIN)
              </span>
              <button
                style={{ display:'flex', alignItems:'center', gap:'0.35rem', padding:'0.42rem 0.75rem', background:'linear-gradient(135deg,var(--emerald),#059669)', color:'#fff', border:'none', borderRadius:'var(--radius-md)', fontSize:'0.72rem', fontWeight:700, cursor:'pointer', transition:'all 0.2s' }}
                onClick={() => { soundFx.playSuccess(); alert('Evacuation drill marked COMPLETE. All personnel accounted for.'); onClose(); }}
              >
                <CheckCircle style={{ width:13, height:13 }} />
                Declare Site Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
