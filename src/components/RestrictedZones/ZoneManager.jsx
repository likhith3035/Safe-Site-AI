import React, { useState, useRef, useEffect } from 'react';
import { ShieldAlert, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function ZoneManager({ customZones, setCustomZones, cameras }) {
  const [activeCamId, setActiveCamId]   = useState('cam-01');
  const [newZoneName, setNewZoneName]   = useState('');
  const [isDrawing, setIsDrawing]       = useState(false);
  const [currentPoints, setCurrentPoints] = useState([]);
  const canvasRef = useRef(null);

  const activeCam = cameras.find((c) => c.id === activeCamId) || cameras[0];

  // Redraw canvas whenever zones or points change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // Background
    ctx.fillStyle = '#040810';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    // Header text
    ctx.fillStyle = 'rgba(148,163,184,0.7)';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`GEOPOLYGON DRAWING BOARD · ${activeCam.name}`, 18, 26);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = 'rgba(100,116,139,0.8)';
    ctx.fillText('Click on the canvas to place vertices and define a restricted geofence perimeter.', 18, 44);

    // Draw saved zones
    customZones.forEach((z) => {
      if (!z.points || z.points.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(z.points[0].x, z.points[0].y);
      z.points.forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fillStyle = 'rgba(239,68,68,0.18)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`🛑 ${z.name}`, z.points[0].x + 6, z.points[0].y - 7);
    });

    // Draw in-progress polygon
    if (currentPoints.length > 0) {
      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      currentPoints.forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      currentPoints.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
      });
    }
  }, [activeCamId, customZones, currentPoints, activeCam]);

  const handleCanvasClick = (e) => {
    if (!isDrawing) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width  / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top)  * scaleY;
    setCurrentPoints((prev) => [...prev, { x, y }]);
  };

  const startNewZone = () => {
    if (!newZoneName.trim()) {
      alert('Please enter a zone name first (e.g., Crane Drop Zone A).');
      return;
    }
    soundFx.playClick();
    setIsDrawing(true);
    setCurrentPoints([]);
  };

  const saveZone = () => {
    if (currentPoints.length < 3) {
      alert('A geofence polygon requires at least 3 points.');
      return;
    }
    soundFx.playSuccess();
    setCustomZones((prev) => [
      ...prev,
      { id:`ZONE-${Date.now()}`, name:newZoneName.trim(), camId:activeCamId, points:currentPoints },
    ]);
    setNewZoneName('');
    setIsDrawing(false);
    setCurrentPoints([]);
  };

  const cancelDrawing = () => {
    soundFx.playClick();
    setIsDrawing(false);
    setCurrentPoints([]);
  };

  const removeZone = (id) => {
    soundFx.playClick();
    setCustomZones((prev) => prev.filter((z) => z.id !== id));
  };

  return (
    <div className="zone-manager-container">

      {/* Header */}
      <div className="glass-panel glow-border-cyan zone-header">
        <h2 className="section-title flex items-center gap-2">
          <ShieldAlert size={18} style={{ color:'var(--red)', flexShrink:0 }} />
          Restricted Zone &amp; Geofence Manager
        </h2>
        <p className="section-desc" style={{ marginTop:'0.2rem' }}>
          Draw virtual high-risk boundaries on camera feeds. Any worker crossing into these polygons triggers instant critical alarms.
        </p>
      </div>

      <div className="zone-grid">

        {/* Canvas drawing area */}
        <div className="glass-panel zone-canvas-col">
          <div className="canvas-toolbar">
            <select
              className="form-select"
              value={activeCamId}
              onChange={(e) => { setActiveCamId(e.target.value); setIsDrawing(false); setCurrentPoints([]); }}
              aria-label="Select camera"
            >
              {cameras.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <div className="draw-controls">
              {!isDrawing ? (
                <>
                  <input
                    type="text"
                    className="form-input zone-input"
                    placeholder="Zone name (e.g. Crane Drop Zone A)"
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && startNewZone()}
                    aria-label="Zone name"
                  />
                  <button className="btn-primary-gradient" onClick={startNewZone}>
                    <Plus size={14} />
                    Draw Geofence
                  </button>
                </>
              ) : (
                <>
                  <span style={{ fontSize:'0.74rem', color:'var(--cyan)', fontWeight:600, animation:'pulse 1.5s infinite' }}>
                    ✦ {currentPoints.length} point{currentPoints.length !== 1 ? 's' : ''} placed
                  </span>
                  <button className="btn-emerald" onClick={saveZone}>
                    <CheckCircle2 size={14} />
                    Save Zone
                  </button>
                  <button className="btn-secondary" onClick={cancelDrawing}>Cancel</button>
                </>
              )}
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={800}
            height={450}
            className="zone-canvas"
            onClick={handleCanvasClick}
            role="img"
            aria-label="Geofence drawing canvas"
          />

          {isDrawing && (
            <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginTop:'0.5rem', textAlign:'center', fontFamily:'var(--font-mono)' }}>
              Click on the canvas to place vertices. Need ≥ 3 points to save a zone.
            </p>
          )}
        </div>

        {/* Zone list */}
        <div className="glass-panel active-zones-card">
          <h3>Active Geofences</h3>
          <p style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginTop:'2px' }}>
            {customZones.length} zone{customZones.length !== 1 ? 's' : ''} configured
          </p>

          <div className="zones-stack">
            {customZones.length === 0 ? (
              <div className="empty-zones">
                <ShieldAlert size={32} style={{ color:'var(--text-muted)' }} />
                <p style={{ fontSize:'0.75rem' }}>No geofences yet. Use the drawing board to add one.</p>
              </div>
            ) : (
              customZones.map((z) => (
                <div key={z.id} className="zone-card-item">
                  <div className="flex items-center justify-between" style={{ marginBottom:'0.3rem' }}>
                    <span className="zone-name font-bold" style={{ color:'var(--red)' }}>{z.name}</span>
                    <button
                      className="btn-delete-icon"
                      onClick={() => removeZone(z.id)}
                      aria-label={`Remove zone ${z.name}`}
                      title="Remove zone"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p style={{ fontSize:'0.68rem', color:'var(--text-muted)' }}>
                    {z.points.length} vertices defined
                  </p>
                  <span className="zone-cam-tag">{z.camId}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
