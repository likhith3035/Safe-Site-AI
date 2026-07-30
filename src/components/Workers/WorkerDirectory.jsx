import React, { useState } from 'react';
import { INITIAL_WORKERS } from '../../utils/mockData';
import {
  Users, Search, Award, UserPlus, CheckCircle2,
  X, CheckSquare,
} from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function WorkerDirectory() {
  const [workers]         = useState(INITIAL_WORKERS);
  const [search, setSearch]           = useState('');
  const [selectedWorker, setSelectedWorker] = useState(null);

  const filteredWorkers = workers.filter((w) => {
    const q = search.toLowerCase();
    return (
      w.name.toLowerCase().includes(q) ||
      w.role.toLowerCase().includes(q) ||
      w.id.toLowerCase().includes(q)
    );
  });

  const onSite    = workers.filter((w) => w.status === 'ON_SITE').length;
  const riskFlags = workers.filter((w) => w.riskFlag).length;
  const avgScore  = Math.round(workers.reduce((acc, w) => acc + w.complianceScore, 0) / workers.length);

  return (
    <div className="workers-container">

      {/* Header */}
      <div className="glass-panel glow-border-cyan workers-header">
        <div>
          <h2 className="section-title flex items-center gap-2">
            Worker Digital Safety Passports
            <span className="badge badge-cyan font-mono" style={{ fontSize:'0.62rem' }}>
              {onSite} ON SITE
            </span>
          </h2>
          <p className="section-desc" style={{ marginTop:'0.2rem' }}>
            Real-time biometric check-ins, OSHA certification badges, and PPE compliance scores.
            Click any worker to view their digital safety passport.
          </p>
        </div>
        <button
          className="btn-primary-gradient"
          onClick={() => { soundFx.playClick(); alert('New worker badge registration wizard opened.'); }}
          style={{ flexShrink:0 }}
        >
          <UserPlus size={14} />
          Register Worker
        </button>
      </div>

      {/* KPI row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.75rem' }}>
        {[
          { label:'Workers On Site',      value: onSite,    color:'var(--emerald)' },
          { label:'Risk Flags Active',    value: riskFlags, color:'var(--red)' },
          { label:'Avg Compliance Score', value:`${avgScore}%`, color:'var(--cyan)' },
        ].map((k) => (
          <div key={k.label} className="glass-panel" style={{ padding:'0.875rem 1rem' }}>
            <span style={{ fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px', display:'block', marginBottom:'4px' }}>{k.label}</span>
            <span style={{ fontSize:'1.6rem', fontWeight:900, color:k.color, fontFamily:'var(--font-mono)', lineHeight:1 }}>{k.value}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="workers-toolbar">
        <div className="search-box" style={{ maxWidth:'420px' }}>
          <Search size={14} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, ID, or trade role…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search workers"
          />
        </div>
      </div>

      {/* No results */}
      {filteredWorkers.length === 0 && (
        <div className="glass-panel" style={{ padding:'2.5rem', textAlign:'center' }}>
          <Users size={36} style={{ color:'var(--text-muted)', margin:'0 auto 0.75rem' }} />
          <h3 style={{ fontSize:'0.875rem', fontWeight:700, marginBottom:'0.4rem' }}>No results for "{search}"</h3>
          <p style={{ fontSize:'0.76rem', color:'var(--text-muted)', marginBottom:'0.75rem' }}>Try a different name, role, or worker ID.</p>
          <button className="glow-btn btn-ghost-cyan" onClick={() => setSearch('')}>Clear Search</button>
        </div>
      )}

      {/* Grid */}
      <div className="workers-grid">
        {filteredWorkers.map((worker) => (
          <div
            key={worker.id}
            className={`glass-panel worker-card ${worker.riskFlag ? 'card-risk-flag' : ''}`}
            onClick={() => { soundFx.playClick(); setSelectedWorker(worker); }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedWorker(worker)}
            aria-label={`View passport for ${worker.name}`}
          >
            <div className="worker-card-header">
              <div className="flex items-center gap-3">
                <div className="avatar-circle">
                  {worker.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <h3 className="worker-name">{worker.name}</h3>
                  <span className="worker-role">{worker.role} · {worker.id}</span>
                </div>
              </div>
              <span
                className="compliance-badge"
                style={{
                  background: worker.complianceScore >= 90 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                  color:      worker.complianceScore >= 90 ? 'var(--emerald)' : 'var(--red)',
                  border:     `1px solid ${worker.complianceScore >= 90 ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                }}
              >
                {worker.complianceScore}%
              </span>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'0.25rem' }}>
              <div className="detail-row">
                <span style={{ color:'var(--text-muted)' }}>Assigned Zone</span>
                <span style={{ fontWeight:600 }}>{worker.zone}</span>
              </div>
              <div className="detail-row">
                <span style={{ color:'var(--text-muted)' }}>Check-in</span>
                <span style={{ color:'var(--emerald)', fontWeight:600 }}>07:42 AM ✓</span>
              </div>
            </div>

            <div className="ppe-badges-box">
              <span style={{ fontSize:'0.58rem', color:'var(--text-muted)', display:'block', marginBottom:'0.35rem', textTransform:'uppercase', letterSpacing:'0.5px', fontFamily:'var(--font-mono)' }}>
                PPE Gear Verified
              </span>
              <div className="flex" style={{ flexWrap:'wrap', gap:'0.25rem' }}>
                {worker.ppeBadges.map((badge, idx) => (
                  <span
                    key={idx}
                    className={`gear-chip ${badge.startsWith('No') ? 'gear-chip-missing' : 'gear-chip-ok'}`}
                  >
                    {badge.startsWith('No') ? '✗' : '✓'} {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Passport Modal */}
      {selectedWorker && (
        <div className="modal-backdrop" onClick={() => setSelectedWorker(null)}>
          <div className="modal-content glass-panel max-w-lg w-full glow-border-cyan" style={{ padding:'1.5rem', maxWidth:'32rem' }} onClick={(e) => e.stopPropagation()}>
            {/* Modal header */}
            <div className="flex justify-between items-start" style={{ marginBottom:'1rem', paddingBottom:'0.875rem', borderBottom:'1px solid var(--border)' }}>
              <div className="flex items-center gap-3">
                <div style={{ width:44, height:44, borderRadius:'50%', background:'rgba(6,182,212,0.15)', border:'1px solid var(--border-cyan)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--cyan)', fontWeight:700, fontSize:'0.9rem', flexShrink:0 }}>
                  {selectedWorker.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-lg font-bold flex items-center gap-2" style={{ color:'var(--text-primary)' }}>
                    {selectedWorker.name}
                    <span className="badge badge-cyan" style={{ fontSize:'0.6rem' }}>PASSPORT VERIFIED</span>
                  </h3>
                  <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}>
                    {selectedWorker.role} · ID: {selectedWorker.id}
                  </p>
                </div>
              </div>
              <button className="btn-close" onClick={() => setSelectedWorker(null)} aria-label="Close passport">
                <X size={18} />
              </button>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem', fontSize:'0.75rem', fontFamily:'var(--font-mono)' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.65rem' }}>
                {[
                  { label:'OSHA COMPLIANCE INDEX', value:`${selectedWorker.complianceScore}%`, color: selectedWorker.complianceScore >= 90 ? 'var(--emerald)' : 'var(--red)' },
                  { label:'INFRACTIONS (30 DAYS)',  value:'0', color:'var(--text-primary)' },
                ].map((k) => (
                  <div key={k.label} style={{ padding:'0.75rem', background:'var(--bg-input)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-subtle)' }}>
                    <span style={{ fontSize:'0.58rem', color:'var(--text-muted)', display:'block', marginBottom:'4px', textTransform:'uppercase', letterSpacing:'0.4px' }}>{k.label}</span>
                    <span style={{ fontSize:'1.4rem', fontWeight:900, color:k.color, lineHeight:1 }}>{k.value}</span>
                  </div>
                ))}
              </div>

              <div style={{ padding:'0.75rem', background:'var(--bg-input)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-subtle)' }}>
                <span className="flex items-center gap-2" style={{ fontWeight:700, color:'var(--text-primary)', marginBottom:'0.5rem', fontSize:'0.76rem' }}>
                  <Award size={14} style={{ color:'var(--amber)' }} />
                  Certifications &amp; Site Licenses
                </span>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'0.3rem' }}>
                  {[
                    'OSHA 30-Hour Construction Safety (Exp: 2028)',
                    'Scaffolding & Fall Prevention License',
                    'First Aid & CPR Certified Responder',
                  ].map((cert) => (
                    <li key={cert} className="flex items-center gap-2" style={{ color:'var(--text-secondary)', fontSize:'0.72rem' }}>
                      <CheckSquare size={13} style={{ color:'var(--emerald)', flexShrink:0 }} />
                      {cert}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ padding:'0.75rem', background:'var(--bg-input)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-subtle)' }}>
                <span style={{ fontWeight:700, color:'var(--text-primary)', display:'block', marginBottom:'0.3rem', fontSize:'0.76rem' }}>
                  Gate Check-in Log
                </span>
                <span style={{ color:'var(--text-secondary)', fontSize:'0.72rem', lineHeight:1.5 }}>
                  Verified via Gate #1 biometric AI turnstile at 07:42 AM. All 4 mandatory PPE items confirmed.
                </span>
              </div>
            </div>

            <div style={{ marginTop:'1.125rem', display:'flex', justifyContent:'flex-end', gap:'0.5rem' }}>
              <button className="btn-secondary" onClick={() => setSelectedWorker(null)}>Close</button>
              <button
                className="glow-btn btn-cyan"
                onClick={() => {
                  soundFx.playSuccess();
                  alert(`Digital Safety Certificate exported for ${selectedWorker.name}`);
                }}
              >
                Download PDF Passport
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
