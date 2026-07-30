import React, { useState } from 'react';
import { SITE_ZONES } from '../../utils/mockData';
import { MapPin, Clock, Zap, AlertTriangle, ShieldCheck } from 'lucide-react';

const hourlyRiskData = [
  { hour:'07:00', risk:25 }, { hour:'08:00', risk:45 }, { hour:'09:00', risk:65 },
  { hour:'10:00', risk:88 }, { hour:'11:00', risk:92 }, { hour:'12:00', risk:40 },
  { hour:'13:00', risk:60 }, { hour:'14:00', risk:75 }, { hour:'15:00', risk:85 },
  { hour:'16:00', risk:50 },
];

export default function RiskHeatmap() {
  const [selectedZone, setSelectedZone] = useState(SITE_ZONES[0]);

  const maxRisk = Math.max(...hourlyRiskData.map((d) => d.risk));

  return (
    <div className="analytics-container">

      {/* Header */}
      <div className="glass-panel glow-border-cyan" style={{ padding:'0.875rem 1.125rem' }}>
        <h2 className="section-title">Predictive Safety Analytics &amp; Risk Heatmap</h2>
        <p className="section-desc" style={{ marginTop:'0.2rem' }}>
          Spatial hazard heatmapping and temporal AI risk-prediction algorithms. Identifies high-risk zones and peak danger windows before accidents occur.
        </p>
      </div>

      <div className="analytics-grid">

        {/* Left — Blueprint heatmap */}
        <div className="glass-panel blueprint-card">
          <div className="card-title-bar">
            <MapPin size={16} style={{ color:'var(--red)', flexShrink:0 }} />
            <h3>Site Spatial Risk Heatmap — Skyline Tower Blueprint</h3>
          </div>

          <div className="blueprint-map-canvas">
            <div className="blueprint-grid-overlay" />
            {SITE_ZONES.map((zone) => (
              <div
                key={zone.id}
                className={`zone-heat-box ${selectedZone.id === zone.id ? 'selected-zone-box' : ''}`}
                style={{ backgroundColor:`${zone.color}22`, borderColor:zone.color }}
                onClick={() => setSelectedZone(zone)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedZone(zone)}
                aria-pressed={selectedZone.id === zone.id}
              >
                <div className="zone-heat-header">
                  <span style={{ fontWeight:700, fontSize:'0.72rem', color:zone.color }}>{zone.id}</span>
                  <span className="zone-risk-score" style={{ backgroundColor:zone.color }}>
                    {zone.riskIndex}%
                  </span>
                </div>
                <p style={{ fontSize:'0.68rem', color:'var(--text-secondary)', fontWeight:600, margin:'0.25rem 0 0', lineHeight:1.3 }}>
                  {zone.name}
                </p>
                <span style={{ fontSize:'0.6rem', color:'var(--text-muted)' }}>
                  {zone.activeWorkers} workers
                </span>
              </div>
            ))}
          </div>

          <div className="zone-detail-banner" style={{ borderLeftColor:selectedZone.color }}>
            <div>
              <h4 style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--text-primary)', marginBottom:'2px' }}>
                {selectedZone.name} <span style={{ color:'var(--text-muted)', fontSize:'0.78rem' }}>({selectedZone.id})</span>
              </h4>
              <p style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>
                Primary Risk: {selectedZone.primaryHazard}
              </p>
            </div>
            <div style={{ textAlign:'right', flexShrink:0 }}>
              <span style={{ fontSize:'1.3rem', fontFamily:'var(--font-mono)', fontWeight:900, color:selectedZone.color, display:'block' }}>
                {selectedZone.riskIndex}%
              </span>
              <span style={{ fontSize:'0.62rem', color:'var(--text-muted)' }}>Hazard Score</span>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="analytics-right-col">

          {/* Hourly chart */}
          <div className="glass-panel hourly-curve-card">
            <div className="card-title-bar">
              <Clock size={16} style={{ color:'var(--indigo)', flexShrink:0 }} />
              <h3>Peak Hazard Time Window Prediction</h3>
            </div>
            <p style={{ fontSize:'0.72rem', color:'var(--text-secondary)', marginBottom:'0.75rem', lineHeight:1.5 }}>
              AI historical pattern model predicts elevated hazard probability around{' '}
              <strong style={{ color:'var(--amber)' }}>10:00–11:30 AM</strong> (heavy crane lifts &amp; shift handoff).
            </p>
            <div className="hourly-chart-bars">
              {hourlyRiskData.map((d, i) => (
                <div key={i} className="chart-bar-item" title={`${d.hour}: ${d.risk}% risk`}>
                  <div className="bar-wrapper">
                    <div
                      className="bar-fill"
                      style={{
                        height:`${(d.risk / maxRisk) * 100}%`,
                        backgroundColor: d.risk > 80 ? 'var(--red)' : d.risk > 60 ? 'var(--amber)' : 'var(--emerald)',
                      }}
                    />
                  </div>
                  <span className="bar-label">{d.hour.split(':')[0]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI directives */}
          <div className="glass-panel ai-insights-card">
            <div className="card-title-bar">
              <Zap size={16} style={{ color:'var(--amber)', flexShrink:0 }} />
              <h3>AI Predictive Safety Directives</h3>
            </div>

            <div className="directive-item">
              <AlertTriangle size={15} style={{ color:'var(--red)', flexShrink:0, marginTop:2 }} />
              <div>
                <h4 style={{ color:'#fca5a5' }}>Zone C — Excavation Wall Stability Alert</h4>
                <p>
                  Predicted 84% probability of trench wall slippage due to high ground humidity.
                  Recommend soil anchoring before 14:00.
                </p>
              </div>
            </div>

            <div className="directive-item">
              <ShieldCheck size={15} style={{ color:'var(--emerald)', flexShrink:0, marginTop:2 }} />
              <div>
                <h4 style={{ color:'#6ee7b7' }}>Scaffold Deck Lanyard Compliance +14%</h4>
                <p>
                  Harness compliance improved after automated buzzer warnings were enabled on Camera 04.
                  Continue monitoring at shift start.
                </p>
              </div>
            </div>

            <div className="directive-item">
              <AlertTriangle size={15} style={{ color:'var(--amber)', flexShrink:0, marginTop:2 }} />
              <div>
                <h4 style={{ color:'var(--amber)' }}>Zone A — Crane Swing Radius Overcrowding</h4>
                <p>
                  14 active workers detected in Zone A during peak lift window. Recommend reducing to ≤8.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
