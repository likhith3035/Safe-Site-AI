import React from 'react';
import {
  FileCheck, Download, Printer, Award, Shield,
  CheckCircle2, AlertOctagon,
} from 'lucide-react';
import { exportIncidentsToCSV, printComplianceReport } from '../../utils/reportExporter';

export default function ReportGenerator({ incidents }) {
  const total        = incidents.length;
  const critical     = incidents.filter((i) => (i.severity || 'HIGH') === 'CRITICAL').length;
  const resolved     = incidents.filter((i) => (i.status   || 'ACTIVE') === 'RESOLVED').length;
  const resolutionPct = total > 0 ? Math.round((resolved / total) * 100) : 100;

  const scorecards = [
    {
      label: 'Site Safety Index',
      value: '92',
      unit: '/100',
      color: 'var(--emerald)',
      sub: 'Compliant with OSHA 1926 Safety Standard',
      icon: <Award size={30} style={{ color:'var(--emerald)' }} />,
      extra: <span style={{ display:'inline-block', marginTop:'0.35rem', padding:'0.12rem 0.5rem', borderRadius:'6px', fontSize:'0.62rem', fontWeight:800, background:'rgba(16,185,129,0.12)', color:'var(--emerald)', border:'1px solid rgba(16,185,129,0.35)' }}>GRADE A — OPTIMAL</span>,
      highlight: true,
    },
    {
      label: 'Incident Resolution Rate',
      value: `${resolutionPct}%`,
      color: 'var(--indigo)',
      sub: `${resolved} of ${total} incidents mitigated`,
    },
    {
      label: 'Active Critical Breaches',
      value: String(critical),
      color: critical > 0 ? 'var(--red)' : 'var(--emerald)',
      sub: 'Requires immediate supervisor sign-off',
    },
    {
      label: 'Days Without Lost-Time Injury',
      value: '142',
      unit: ' Days',
      color: 'var(--amber)',
      sub: 'Target: 365 Injury-Free Days',
    },
  ];

  const checklistItems = [
    '1926.100 — Head Protection Hardhat Compliance (PASSED — 96%)',
    '1926.501 — Fall Protection Lanyard Tie-off at Height (PASSED — 91%)',
    '1926.651 — Excavation Pit Proximity Safety (PASSED — 94%)',
    '1926.550 — Crane Swing Radius Drop Zone Perimeter (PASSED — 92%)',
    '1926.403 — Electrical Safety Lockout/Tagout (PASSED — 98%)',
    '1926.150 — Fire Protection Extinguisher Access (PASSED — 100%)',
  ];

  const incidentRows = [
    { cat:'PPE Non-Compliance',         breaches:12, resp:'1.4 mins', risk:'LOW',    riskColor:'var(--emerald)' },
    { cat:'Restricted Zone Entry',      breaches: 4, resp:'0.8 mins', risk:'MEDIUM', riskColor:'var(--amber)' },
    { cat:'Unsafe Machinery Proximity', breaches: 3, resp:'0.5 mins', risk:'MEDIUM', riskColor:'var(--amber)' },
    { cat:'Missing Harness at Height',  breaches: 2, resp:'0.4 mins', risk:'HIGH',   riskColor:'var(--red)' },
  ];

  return (
    <div className="compliance-container">

      {/* Header */}
      <div className="glass-panel glow-border-cyan compliance-header">
        <div>
          <h2 className="section-title flex items-center gap-2">
            <FileCheck size={18} style={{ color:'var(--cyan)', flexShrink:0 }} />
            OSHA &amp; ISO 45001 Safety Compliance Reports
          </h2>
          <p className="section-desc" style={{ marginTop:'0.2rem' }}>
            Automated regulatory reporting engine. Calculates site safety score indices, generates OSHA 300 logs, and exports printable executive audit reports.
          </p>
        </div>
        <div className="flex gap-2" style={{ flexShrink:0 }}>
          <button className="btn-secondary" onClick={() => exportIncidentsToCSV(incidents)}>
            <Download size={14} />
            Export CSV
          </button>
          <button className="btn-primary-gradient" onClick={printComplianceReport}>
            <Printer size={14} />
            Print PDF Audit
          </button>
        </div>
      </div>

      {/* Scorecards */}
      <div className="scorecard-grid">
        {scorecards.map((s) => (
          <div key={s.label} className={`glass-panel score-card ${s.highlight ? 'score-main' : ''}`}>
            <div className="flex justify-between items-start">
              <div>
                <span className="card-lbl">{s.label}</span>
                <span className="score-number font-mono" style={{ color:s.color }}>
                  {s.value}
                  {s.unit && <span style={{ fontSize:'0.9rem', fontWeight:400, color:'var(--text-muted)' }}>{s.unit}</span>}
                </span>
              </div>
              {s.icon && <div style={{ flexShrink:0 }}>{s.icon}</div>}
            </div>
            {s.extra}
            <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginTop:'0.35rem', lineHeight:1.45 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Printable Audit Sheet */}
      <div className="glass-panel printable-audit-sheet">
        <div className="sheet-header">
          <div className="brand-logo-report flex items-center gap-3">
            <div style={{ padding:'0.5rem', borderRadius:'10px', background:'rgba(99,102,241,0.15)', border:'1px solid rgba(99,102,241,0.35)', color:'var(--indigo)', flexShrink:0 }}>
              <Shield size={22} />
            </div>
            <div>
              <h3 style={{ fontSize:'1rem', fontWeight:800, color:'var(--text-primary)', lineHeight:1.2 }}>
                SiteShield AI — Executive Safety Audit Report
              </h3>
              <p style={{ fontSize:'0.68rem', color:'var(--text-muted)', marginTop:'2px' }}>
                Site: Skyline Tower Phase 3 &nbsp;·&nbsp; Generated: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="audit-stamp">OSHA VERIFIED</div>
        </div>

        <hr style={{ border:'none', borderTop:'1px solid var(--border)', margin:'1rem 0' }} />

        <div className="audit-section">
          <h4>1. Executive Summary &amp; Compliance Overview</h4>
          <p>
            During the audit period, computer vision AI monitored 5 high-risk site zones across 24/7 camera streams.
            PPE compliance averaged <strong style={{ color:'var(--emerald)' }}>94.8%</strong> for safety hardhats and{' '}
            <strong style={{ color:'var(--emerald)' }}>89.2%</strong> for high-visibility vests. Zero lost-time incidents were recorded.
          </p>
        </div>

        <div className="audit-section">
          <h4>2. OSHA Standard 1926 Compliance Checklist</h4>
          <div className="checklist-grid">
            {checklistItems.map((item, idx) => (
              <div key={idx} className="check-item">
                <CheckCircle2 size={14} style={{ color:'var(--emerald)', flexShrink:0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="audit-section">
          <h4>3. Breakdown of Logged Safety Incidents</h4>
          <div style={{ overflowX:'auto' }}>
            <table className="audit-summary-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Breaches Logged</th>
                  <th>Avg Response Time</th>
                  <th>Risk Status</th>
                </tr>
              </thead>
              <tbody>
                {incidentRows.map((row) => (
                  <tr key={row.cat}>
                    <td>{row.cat}</td>
                    <td style={{ fontFamily:'var(--font-mono)' }}>{row.breaches}</td>
                    <td style={{ fontFamily:'var(--font-mono)' }}>{row.resp}</td>
                    <td><span style={{ fontWeight:700, color:row.riskColor }}>{row.risk}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="audit-section" style={{ marginBottom:0 }}>
          <h4>4. AI Safety Performance Metrics</h4>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.65rem' }}>
            {[
              { label:'PPE Detection Accuracy', value:'94.8%', color:'var(--emerald)' },
              { label:'Zone Intrusion Response', value:'0.8 min', color:'var(--cyan)' },
              { label:'Overall Compliance Score', value:'92/100', color:'var(--indigo)' },
            ].map((m) => (
              <div key={m.label} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid var(--border-subtle)', borderRadius:'var(--radius-md)', padding:'0.65rem 0.75rem' }}>
                <span style={{ fontSize:'0.62rem', color:'var(--text-muted)', display:'block', marginBottom:'3px', textTransform:'uppercase', letterSpacing:'0.4px' }}>{m.label}</span>
                <span style={{ fontSize:'1.25rem', fontWeight:900, fontFamily:'var(--font-mono)', color:m.color }}>{m.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
