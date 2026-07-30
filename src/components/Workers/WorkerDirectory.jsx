import React, { useState } from 'react';
import { INITIAL_WORKERS } from '../../utils/mockData';
import { Users, Search, ShieldCheck, ShieldAlert, Award, UserPlus, CheckCircle2, X, FileText, Calendar, CheckSquare } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function WorkerDirectory() {
  const [workers, setWorkers] = useState(INITIAL_WORKERS);
  const [search, setSearch] = useState('');
  const [selectedWorker, setSelectedWorker] = useState(null);

  const filteredWorkers = workers.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase()) ||
    w.role.toLowerCase().includes(search.toLowerCase()) ||
    w.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="workers-container space-y-4">
      <div className="workers-header flex flex-col md:flex-row justify-between items-start md:items-center gap-3 p-4 glass-panel glow-border-cyan">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            👷 Construction Worker Digital Safety Passports
            <span className="badge badge-cyan font-mono text-xs">ROSTER: {workers.length} ACTIVE</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time biometric turnstile check-ins, OSHA certification badges, and PPE compliance scores. Click any worker to view digital safety passport.
          </p>
        </div>

        <button
          className="btn-primary-gradient font-bold text-xs px-3 py-2"
          onClick={() => {
            soundFx.playClick();
            alert('New worker digital badge registration wizard opened.');
          }}
        >
          <UserPlus size={16} />
          <span>Register New Worker Badge</span>
        </button>
      </div>

      {/* Search Toolbar */}
      <div className="workers-toolbar">
        <div className="search-box">
          <Search size={16} className="search-icon text-cyan-400" />
          <input
            type="text"
            placeholder="Search workers by name, ID, or trade role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filteredWorkers.length === 0 && (
        <div className="glass-panel p-8 text-center space-y-3 my-4 border border-slate-800 rounded-xl">
          <Users className="w-10 h-10 text-slate-500 mx-auto animate-pulse" />
          <h3 className="text-sm font-bold text-slate-200">No personnel records found matching "{search}"</h3>
          <p className="text-xs text-slate-400">Try searching for a different worker name, role, or ID.</p>
          <button
            className="glow-btn btn-cyan text-xs py-1.5 px-4 inline-flex items-center gap-2"
            onClick={() => setSearch('')}
          >
            Clear Search Filter
          </button>
        </div>
      )}

      {/* Workers Grid */}
      <div className="workers-grid">
        {filteredWorkers.map((worker) => (
          <div
            key={worker.id}
            className={`worker-card glass-panel cursor-pointer hover:border-cyan-500 transition group ${
              worker.riskFlag ? 'card-risk-flag' : ''
            }`}
            onClick={() => {
              soundFx.playClick();
              setSelectedWorker(worker);
            }}
          >
            <div className="worker-card-header flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="avatar-circle font-bold bg-slate-800 text-cyan-400 group-hover:bg-cyan-600 group-hover:text-white transition">
                  {worker.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <h3 className="worker-name font-bold text-slate-100 text-sm group-hover:text-cyan-300 transition">
                    {worker.name}
                  </h3>
                  <span className="worker-role text-xs text-slate-400">{worker.role} • {worker.id}</span>
                </div>
              </div>
              <span
                className={`compliance-badge ${
                  worker.complianceScore >= 90 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                }`}
              >
                {worker.complianceScore}% SAFETY
              </span>
            </div>

            <div className="worker-details space-y-1 my-2">
              <div className="detail-row flex justify-between text-xs">
                <span className="text-slate-400">Assigned Zone:</span>
                <span className="font-semibold text-slate-200">{worker.zone}</span>
              </div>
              <div className="detail-row flex justify-between text-xs">
                <span className="text-slate-400">Gate Checked:</span>
                <span className="font-semibold text-emerald-400">07:42 AM (Biometric Verified)</span>
              </div>
            </div>

            <div className="ppe-badges-box mt-3 pt-2 border-t border-slate-800">
              <span className="text-[10px] text-slate-400 block mb-1 font-mono uppercase">VERIFIED GEAR BADGES:</span>
              <div className="flex flex-wrap gap-1">
                {worker.ppeBadges.map((badge, idx) => (
                  <span
                    key={idx}
                    className={`gear-chip ${badge.startsWith('No') ? 'gear-chip-missing' : 'gear-chip-ok'}`}
                  >
                    {badge.startsWith('No') ? '❌ ' : '✅ '}{badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Digital Safety Passport Modal */}
      {selectedWorker && (
        <div className="modal-backdrop">
          <div className="modal-content glass-panel max-w-lg w-full glow-border-cyan p-6">
            <div className="flex justify-between items-start mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center font-bold text-cyan-300 text-lg">
                  {selectedWorker.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    {selectedWorker.name}
                    <span className="badge badge-cyan text-xs font-mono">PASSPORT VERIFIED</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">{selectedWorker.role} | ID: {selectedWorker.id}</p>
                </div>
              </div>

              <button
                className="text-slate-400 hover:text-white p-1"
                onClick={() => setSelectedWorker(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">OSHA COMPLIANCE INDEX</span>
                  <span className="text-xl font-bold text-emerald-400">{selectedWorker.complianceScore}%</span>
                </div>
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">SITE INFRACTIONS (30 DAYS)</span>
                  <span className="text-xl font-bold text-slate-200">0 INFRACTIONS</span>
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded border border-slate-800 space-y-2">
                <span className="text-slate-300 font-bold block flex items-center gap-1">
                  <Award className="w-4 h-4 text-amber-400" />
                  Certifications & Site Licenses
                </span>
                <ul className="space-y-1 text-slate-400">
                  <li className="flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5 text-emerald-400" /> OSHA 30-Hour Construction Safety (Exp: 2028)</li>
                  <li className="flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5 text-emerald-400" /> Scaffolding & Fall Prevention License</li>
                  <li className="flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5 text-emerald-400" /> First Aid & CPR Certified Responder</li>
                </ul>
              </div>

              <div className="p-3 bg-slate-900 rounded border border-slate-800">
                <span className="text-slate-300 font-bold block mb-1">Gate Check-in Audio Vector</span>
                <span className="text-slate-400 block">Checked in via Gate #1 Facial & Helmet Recognition AI turnstile at 07:42 AM. All 4 mandatory PPE items verified.</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                className="glow-btn btn-cyan text-xs"
                onClick={() => {
                  soundFx.playSuccess();
                  alert(`Digital Safety Certificate exported for ${selectedWorker.name}`);
                }}
              >
                Download PDF Passport Badge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
