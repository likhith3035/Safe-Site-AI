import React, { useState } from 'react';
import { SITE_ZONES } from '../../utils/mockData';
import { PieChart, TrendingUp, AlertTriangle, ShieldCheck, MapPin, BarChart3, Clock, Zap } from 'lucide-react';

export default function RiskHeatmap() {
  const [selectedZone, setSelectedZone] = useState(SITE_ZONES[0]);

  const hourlyRiskData = [
    { hour: '07:00', risk: 25 },
    { hour: '08:00', risk: 45 },
    { hour: '09:00', risk: 65 },
    { hour: '10:00', risk: 88 }, // Peak risk (Shift handoff)
    { hour: '11:00', risk: 92 }, // Peak risk
    { hour: '12:00', risk: 40 }, // Lunch break lower
    { hour: '13:00', risk: 60 },
    { hour: '14:00', risk: 75 },
    { hour: '15:00', risk: 85 }, // Fatigue peak
    { hour: '16:00', risk: 50 },
  ];

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <div>
          <h2>📊 Predictive Safety Analytics & Risk Heatmap</h2>
          <p className="text-sm text-slate-400">
            Spatial hazard heatmapping & temporal AI risk prediction algorithms. Identifies high-risk site zones and peak danger time windows before accidents occur.
          </p>
        </div>
      </div>

      <div className="analytics-grid">
        {/* Left Column: 2D Site Map Heatmap */}
        <div className="blueprint-card">
          <div className="card-title-bar">
            <MapPin size={18} className="text-red-400" />
            <h3>Site Spatial Risk Heatmap (Skyline Tower Blueprint)</h3>
          </div>

          <div className="blueprint-map-canvas">
            <div className="blueprint-grid-overlay"></div>
            
            {/* Zone Heatmap Nodes */}
            {SITE_ZONES.map((zone) => (
              <div
                key={zone.id}
                className={`zone-heat-box ${selectedZone.id === zone.id ? 'selected-zone-box' : ''}`}
                style={{ backgroundColor: `${zone.color}33`, borderColor: zone.color }}
                onClick={() => setSelectedZone(zone)}
              >
                <div className="zone-heat-header">
                  <span className="font-bold text-xs" style={{ color: zone.color }}>{zone.id}</span>
                  <span className="zone-risk-score" style={{ backgroundColor: zone.color }}>{zone.riskIndex}% RISK</span>
                </div>
                <p className="text-xs text-slate-200 font-medium truncate">{zone.name}</p>
                <span className="text-3xs text-slate-400">{zone.activeWorkers} Workers Active</span>
              </div>
            ))}
          </div>

          <div className="zone-detail-banner" style={{ borderLeftColor: selectedZone.color }}>
            <div>
              <h4 className="text-sm font-bold text-slate-100">{selectedZone.name} ({selectedZone.id})</h4>
              <p className="text-xs text-slate-400">Primary Risk Vector: {selectedZone.primaryHazard}</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-mono font-bold" style={{ color: selectedZone.color }}>
                {selectedZone.riskIndex}% Hazard Score
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Predictive Hour Curve & AI Forecasts */}
        <div className="analytics-right-col">
          {/* Hourly Risk Curve */}
          <div className="hourly-curve-card">
            <div className="card-title-bar">
              <Clock size={18} className="text-indigo-400" />
              <h3>Peak Hazard Time Window Prediction</h3>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              AI historical pattern model predicts elevated hazard probability around <strong className="text-amber-400">10:00 - 11:30 AM</strong> (heavy crane lifts & shift handoff).
            </p>

            <div className="hourly-chart-bars">
              {hourlyRiskData.map((d, i) => (
                <div key={i} className="chart-bar-item">
                  <div className="bar-wrapper">
                    <div 
                      className="bar-fill" 
                      style={{ 
                        height: `${d.risk}%`,
                        backgroundColor: d.risk > 80 ? '#ef4444' : d.risk > 60 ? '#f59e0b' : '#10b981'
                      }}
                    >
                      <span className="bar-tooltip">{d.risk}%</span>
                    </div>
                  </div>
                  <span className="bar-label">{d.hour}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Predictive Recommendations */}
          <div className="ai-insights-card">
            <div className="card-title-bar">
              <Zap size={18} className="text-amber-400" />
              <h3>AI Predictive Safety Directives</h3>
            </div>

            <div className="directive-item">
              <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-red-300">Zone C Excavation Wall Stability Alert</h4>
                <p className="text-xs text-slate-300">
                  Predicted 84% probability of trench wall soil slippage due to high ground humidity. Recommend soil anchoring before 14:00.
                </p>
              </div>
            </div>

            <div className="directive-item">
              <ShieldCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-emerald-300">Scaffold Deck Lanyard Inspection</h4>
                <p className="text-xs text-slate-300">
                  Scaffold harness compliance improved by 14% after automated buzzer warnings were enabled on Camera 04.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
