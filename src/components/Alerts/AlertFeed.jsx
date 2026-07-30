import React, { useState } from 'react';
import { AlertOctagon, CheckCircle2, Search, Download, Send, Eye, Filter, ShieldAlert } from 'lucide-react';
import { exportIncidentsToCSV } from '../../utils/reportExporter';
import { soundFx } from '../../utils/soundEffects';

const SEVERITY_FILTERS = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'RESOLVED'];

export default function AlertFeed({ incidents, setIncidents }) {
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [searchTerm, setSearchTerm]         = useState('');
  const [selectedIncident, setSelectedIncident] = useState(null);

  const filteredIncidents = incidents.filter((inc) => {
    const severity = inc.severity || 'HIGH';
    const status   = inc.status   || 'ACTIVE';
    const matchesSev =
      filterSeverity === 'ALL' ||
      (filterSeverity === 'RESOLVED' ? status === 'RESOLVED' : severity === filterSeverity);
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (inc.type     || '').toLowerCase().includes(q) ||
      (inc.camera   || '').toLowerCase().includes(q) ||
      (inc.workerId || '').toLowerCase().includes(q) ||
      (inc.zone     || '').toLowerCase().includes(q);
    return matchesSev && matchesSearch;
  });

  const markResolved = (id) => {
    soundFx.playSuccess();
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === id ? { ...inc, status: 'RESOLVED', snapshotColor: '#10b981' } : inc
      )
    );
  };

  const dispatchSupervisor = (inc) => {
    soundFx.playAlertPing();
    alert(`🚨 Dispatch notification sent for Incident [${inc.id}] — ${inc.zone || 'Site'}`);
  };

  const activeCount   = incidents.filter((i) => (i.status || 'ACTIVE') === 'ACTIVE').length;
  const criticalCount = incidents.filter((i) => i.severity === 'CRITICAL').length;
  const resolvedCount = incidents.filter((i) => i.status === 'RESOLVED').length;

  return (
    <div className="alert-feed-container">

      {/* Header */}
      <div className="glass-panel glow-border-cyan alert-feed-header">
        <div>
          <h2 className="section-title flex items-center gap-2">
            Safety Incidents &amp; Real-Time Alert Log
            {activeCount > 0 && (
              <span className="badge badge-red animate-pulse">{activeCount} ACTIVE</span>
            )}
          </h2>
          <p className="section-desc">
            Real-time event stream from SiteShield AI computer-vision cameras. Resolve breaches, audit compliance, or dispatch supervisors.
          </p>
        </div>
        <button className="btn-secondary" onClick={() => exportIncidentsToCSV(incidents)}>
          <Download size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* KPI row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.75rem' }}>
        {[
          { label:'Active Incidents',   value: activeCount,   color:'var(--red)' },
          { label:'Critical Alerts',    value: criticalCount, color:'var(--amber)' },
          { label:'Resolved Today',     value: resolvedCount, color:'var(--emerald)' },
        ].map((k) => (
          <div key={k.label} className="glass-panel" style={{ padding:'0.875rem 1rem' }}>
            <span style={{ fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.5px', display:'block', marginBottom:'4px' }}>{k.label}</span>
            <span style={{ fontSize:'1.6rem', fontWeight:900, color:k.color, fontFamily:'var(--font-mono)', lineHeight:1 }}>{k.value}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="glass-panel alert-toolbar">
        <div className="search-box" style={{ flex:'1 1 260px', maxWidth:'360px' }}>
          <Search size={14} className="search-icon" />
          <input
            type="text"
            placeholder="Search by type, worker, zone, or camera…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search incidents"
          />
        </div>
        <div className="severity-filters">
          <Filter size={14} style={{ color:'var(--text-muted)', flexShrink:0 }} />
          {SEVERITY_FILTERS.map((sev) => (
            <button
              key={sev}
              className={`filter-btn ${filterSeverity === sev ? 'filter-active' : ''}`}
              onClick={() => setFilterSeverity(sev)}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel table-responsive">
        <table className="incidents-table">
          <thead>
            <tr>
              <th>Incident ID</th>
              <th>Timestamp</th>
              <th>Severity</th>
              <th>Violation Type</th>
              <th>Zone / Camera</th>
              <th>Worker</th>
              <th>Confidence</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredIncidents.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign:'center', padding:'2.5rem', color:'var(--text-muted)', fontSize:'0.82rem' }}>
                  No incidents match the selected filters.
                </td>
              </tr>
            ) : (
              filteredIncidents.map((inc) => {
                const status   = inc.status   || 'ACTIVE';
                const severity = inc.severity || 'HIGH';
                return (
                  <tr key={inc.id} className={status === 'ACTIVE' ? 'row-active-alert' : ''}>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:'0.7rem', color:'#a5b4fc' }}>{inc.id}</td>
                    <td style={{ fontSize:'0.72rem', color:'var(--text-secondary)', whiteSpace:'nowrap' }}>{inc.timestamp}</td>
                    <td>
                      <span className={`badge-severity badge-${severity.toLowerCase()}`}>{severity}</span>
                    </td>
                    <td style={{ fontWeight:600 }}>{inc.type || 'Safety Breach'}</td>
                    <td style={{ fontSize:'0.72rem', color:'var(--text-secondary)' }}>
                      <div>{inc.zone || '—'}</div>
                      <div style={{ fontSize:'0.65rem', color:'var(--text-muted)', marginTop:'1px' }}>{inc.camera || 'Main Feed'}</div>
                    </td>
                    <td style={{ fontSize:'0.72rem', color:'#c7d2fe' }}>{inc.workerId || 'Unassigned'}</td>
                    <td>
                      <span className="confidence-pill">{inc.confidence || 95.0}%</span>
                    </td>
                    <td>
                      <span className={`status-pill status-${status.toLowerCase()}`}>{status}</span>
                    </td>
                    <td>
                      <div className="action-buttons-cell">
                        <button
                          className="btn-action-icon"
                          title="View details"
                          onClick={() => { soundFx.playClick(); setSelectedIncident(inc); }}
                          aria-label="View incident details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          className="btn-action-icon"
                          title="Dispatch supervisor"
                          onClick={() => dispatchSupervisor(inc)}
                          style={{ color:'var(--amber)' }}
                          aria-label="Dispatch supervisor"
                        >
                          <Send size={14} />
                        </button>
                        {status !== 'RESOLVED' && (
                          <button
                            className="btn-action-icon"
                            title="Mark resolved"
                            onClick={() => markResolved(inc.id)}
                            style={{ color:'var(--emerald)' }}
                            aria-label="Mark as resolved"
                          >
                            <CheckCircle2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selectedIncident && (
        <div className="modal-overlay" onClick={() => setSelectedIncident(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="flex items-center gap-2">
                <ShieldAlert size={20} style={{ color:'var(--red)', flexShrink:0 }} />
                <h3>Incident Detail — {selectedIncident.id}</h3>
              </div>
              <button className="btn-close" onClick={() => setSelectedIncident(null)} aria-label="Close">×</button>
            </div>

            <div className="modal-body">
              <div className="snapshot-preview-box" style={{ borderColor: selectedIncident.snapshotColor || 'var(--red)' }}>
                <div className="snapshot-watermark">AI COMPUTER VISION SNAPSHOT · {selectedIncident.camera}</div>
                <div className="snapshot-content">
                  <span className="snapshot-tag">{selectedIncident.type}</span>
                  <span className="snapshot-conf">Confidence: {selectedIncident.confidence}%</span>
                </div>
              </div>

              <div className="incident-meta-grid">
                <div>
                  <span className="meta-label">Zone / Location</span>
                  <p className="meta-val">{selectedIncident.zone}</p>
                </div>
                <div>
                  <span className="meta-label">Camera Sensor</span>
                  <p className="meta-val">{selectedIncident.camera}</p>
                </div>
                <div>
                  <span className="meta-label">Worker ID</span>
                  <p className="meta-val">{selectedIncident.workerId}</p>
                </div>
                <div>
                  <span className="meta-label">Severity</span>
                  <p className="meta-val">
                    <span className={`badge-severity badge-${(selectedIncident.severity || 'high').toLowerCase()}`}>
                      {selectedIncident.severity}
                    </span>
                  </p>
                </div>
              </div>

              <div className="detail-box">
                <h4>AI Hazard Description</h4>
                <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.55 }}>{selectedIncident.details}</p>
              </div>

              <div className="detail-box" style={{ borderColor:'rgba(245,158,11,0.2)' }}>
                <h4>Automated Safety Action Plan</h4>
                <p style={{ fontSize:'0.8rem', color:'var(--amber)', lineHeight:1.55 }}>{selectedIncident.recommendedAction}</p>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedIncident(null)}>Close</button>
              {selectedIncident.status !== 'RESOLVED' && (
                <button
                  className="btn-primary-gradient"
                  onClick={() => { markResolved(selectedIncident.id); setSelectedIncident(null); }}
                >
                  <CheckCircle2 size={14} />
                  Mark Resolved
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
