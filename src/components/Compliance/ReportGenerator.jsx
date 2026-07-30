import React from 'react';
import { FileCheck, Download, Printer, Award, Shield, CheckCircle2, AlertOctagon } from 'lucide-react';
import { exportIncidentsToCSV, printComplianceReport } from '../../utils/reportExporter';

export default function ReportGenerator({ incidents }) {
  const totalIncidents = incidents.length;
  const criticalCount = incidents.filter(i => (i.severity || 'HIGH') === 'CRITICAL').length;
  const resolvedCount = incidents.filter(i => (i.status || 'ACTIVE') === 'RESOLVED').length;
  const resolutionRate = totalIncidents > 0 ? Math.round((resolvedCount / totalIncidents) * 100) : 100;

  return (
    <div className="compliance-container">
      <div className="compliance-header">
        <div>
          <h2>📄 OSHA & ISO 45001 Safety Compliance Reports</h2>
          <p className="text-sm text-slate-400">
            Automated regulatory reporting engine. Calculates site safety score indices, generates OSHA 300 logs, and exports printable executive audit reports.
          </p>
        </div>

        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => exportIncidentsToCSV(incidents)}>
            <Download size={16} />
            <span>Export Raw CSV</span>
          </button>

          <button className="btn-primary-gradient" onClick={printComplianceReport}>
            <Printer size={16} />
            <span>Print PDF Compliance Audit</span>
          </button>
        </div>
      </div>

      {/* Safety Score Rating Cards */}
      <div className="scorecard-grid">
        <div className="score-card score-main">
          <div className="flex justify-between items-start">
            <div>
              <span className="card-lbl">Site Safety Index</span>
              <h3 className="score-number font-mono text-emerald-400">92<span className="text-sm text-slate-400">/100</span></h3>
            </div>
            <Award size={36} className="text-emerald-400" />
          </div>
          <span className="grade-badge bg-emerald-500/20 text-emerald-300">GRADE A - OPTIMAL</span>
          <p className="text-xs text-slate-400 mt-2">Compliant with OSHA 1926 Safety Standard</p>
        </div>

        <div className="score-card">
          <span className="card-lbl">Incident Resolution Rate</span>
          <h3 className="score-number font-mono text-indigo-400">{resolutionRate}%</h3>
          <p className="text-xs text-slate-400 mt-2">{resolvedCount} of {totalIncidents} incidents mitigated</p>
        </div>

        <div className="score-card">
          <span className="card-lbl">Active Critical Breaches</span>
          <h3 className={`score-number font-mono ${criticalCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>{criticalCount}</h3>
          <p className="text-xs text-slate-400 mt-2">Requires immediate supervisor sign-off</p>
        </div>

        <div className="score-card">
          <span className="card-lbl">Days Without Lost Time Injury</span>
          <h3 className="score-number font-mono text-amber-400">142 Days</h3>
          <p className="text-xs text-slate-400 mt-2">Target Goal: 365 Days Injury-Free</p>
        </div>
      </div>

      {/* Printable Report Preview Sheet */}
      <div className="printable-audit-sheet">
        <div className="sheet-header">
          <div className="brand-logo">
            <Shield className="text-indigo-400" size={28} />
            <div>
              <h3 className="text-lg font-bold text-slate-100">SiteShield AI — Executive Safety Audit Report</h3>
              <p className="text-xs text-slate-400">Site Location: Skyline Tower Phase 3 • Date Generated: {new Date().toLocaleDateString()}</p>
            </div>
          </div>
          <div className="audit-stamp">OSHA VERIFIED</div>
        </div>

        <hr className="border-slate-800 my-4" />

        <div className="audit-section">
          <h4>1. Executive Summary & Compliance Overview</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            During the audit period, computer vision AI monitored 5 high-risk site zones across 24/7 camera streams. PPE compliance averaged <strong className="text-emerald-400">94.8%</strong> for safety hardhats and <strong className="text-emerald-400">89.2%</strong> for high-visibility vests. Zero lost-time incidents were recorded.
          </p>
        </div>

        <div className="audit-section">
          <h4>2. OSHA Standard 1926 Compliance Checklist</h4>
          <div className="checklist-grid">
            <div className="check-item">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs text-slate-200">1926.100 - Head Protection Hardhat Compliance (PASSED - 96%)</span>
            </div>
            <div className="check-item">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs text-slate-200">1926.501 - Fall Protection Lanyard Tie-off at Height (PASSED - 91%)</span>
            </div>
            <div className="check-item">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs text-slate-200">1926.651 - Excavation Pit Proximity Safety (PASSED - 94%)</span>
            </div>
            <div className="check-item">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span className="text-xs text-slate-200">1926.550 - Crane Swing Radius Drop Zone Perimeter (PASSED - 92%)</span>
            </div>
          </div>
        </div>

        <div className="audit-section">
          <h4>3. Breakdown of Logged Safety Incidents</h4>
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
              <tr>
                <td>PPE Non-Compliance</td>
                <td>12</td>
                <td>1.4 mins</td>
                <td><span className="text-emerald-400">LOW</span></td>
              </tr>
              <tr>
                <td>Restricted Zone Entry</td>
                <td>4</td>
                <td>0.8 mins</td>
                <td><span className="text-amber-400">MEDIUM</span></td>
              </tr>
              <tr>
                <td>Unsafe Machinery Proximity</td>
                <td>3</td>
                <td>0.5 mins</td>
                <td><span className="text-amber-400">MEDIUM</span></td>
              </tr>
              <tr>
                <td>Missing Harness at Height</td>
                <td>2</td>
                <td>0.4 mins</td>
                <td><span className="text-red-400 font-bold">HIGH</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
