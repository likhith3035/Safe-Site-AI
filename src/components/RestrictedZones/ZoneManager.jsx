import React, { useState, useRef, useEffect } from 'react';
import { ShieldAlert, Plus, Trash2, CheckCircle2, Move, AlertTriangle } from 'lucide-react';

export default function ZoneManager({ customZones, setCustomZones, cameras }) {
  const [activeCamId, setActiveCamId] = useState('cam-01');
  const [newZoneName, setNewZoneName] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState([]);
  
  const canvasRef = useRef(null);

  const activeCam = cameras.find((c) => c.id === activeCamId) || cameras[0];

  // Canvas click drawer for geofence polygons
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f141d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw background camera placeholder grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`GEOPOLYGON DRAWING BOARD • ${activeCam.name}`, 20, 30);
    ctx.font = '12px sans-serif';
    ctx.fillText('Click points on the canvas below to define a red restricted geofence perimeter.', 20, 50);

    // Render existing zones
    customZones.forEach((z, idx) => {
      if (z.points && z.points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(z.points[0].x, z.points[0].y);
        z.points.forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(`🛑 ${z.name}`, z.points[0].x + 6, z.points[0].y - 6);
      }
    });

    // Render current in-progress points
    if (currentPoints.length > 0) {
      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
      currentPoints.forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      currentPoints.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
      });
    }
  }, [activeCamId, customZones, currentPoints]);

  const handleCanvasClick = (e) => {
    if (!isDrawing) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCurrentPoints((prev) => [...prev, { x, y }]);
  };

  const startNewZone = () => {
    if (!newZoneName.trim()) {
      alert('Please enter a zone name first (e.g. Crane Swing Radius, Deep Excavation Edge).');
      return;
    }
    setIsDrawing(true);
    setCurrentPoints([]);
  };

  const saveZone = () => {
    if (currentPoints.length < 3) {
      alert('A geofence polygon requires at least 3 clicked points.');
      return;
    }
    const newZone = {
      id: `ZONE-${Date.now()}`,
      name: newZoneName,
      camId: activeCamId,
      points: currentPoints,
    };
    setCustomZones((prev) => [...prev, newZone]);
    setNewZoneName('');
    setIsDrawing(false);
    setCurrentPoints([]);
  };

  const removeZone = (id) => {
    setCustomZones((prev) => prev.filter((z) => z.id !== id));
  };

  return (
    <div className="zone-manager-container">
      <div className="zone-header">
        <div>
          <h2>🛑 Restricted Zone & Geofence Manager</h2>
          <p className="text-sm text-slate-400">
            Define virtual high-risk boundaries directly on camera feeds. Any worker or equipment crossing into these polygons triggers instant critical alarms.
          </p>
        </div>
      </div>

      <div className="zone-grid">
        {/* Interactive Drawing Canvas */}
        <div className="zone-canvas-col">
          <div className="canvas-toolbar">
            <select
              value={activeCamId}
              onChange={(e) => setActiveCamId(e.target.value)}
              className="select-cam-dropdown"
            >
              {cameras.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="draw-controls">
              {!isDrawing ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g., Crane Drop Zone A"
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                    className="zone-input"
                  />
                  <button className="btn-primary-gradient" onClick={startNewZone}>
                    <Plus size={16} />
                    <span>Draw Geofence</span>
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 items-center">
                  <span className="text-xs text-sky-400 font-semibold animate-pulse">
                    Click points on canvas ({currentPoints.length} points)
                  </span>
                  <button className="btn-emerald" onClick={saveZone}>
                    <CheckCircle2 size={16} />
                    <span>Save Zone</span>
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setIsDrawing(false);
                      setCurrentPoints([]);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={800}
            height={450}
            className="zone-canvas"
            onClick={handleCanvasClick}
          ></canvas>
        </div>

        {/* Active Zones List Sidebar */}
        <div className="zone-list-col">
          <div className="active-zones-card">
            <h3>Active Configured Geofences</h3>
            <p className="text-xs text-slate-400 mb-3">Total Zones Monitored: {customZones.length}</p>

            <div className="zones-stack">
              {customZones.length === 0 ? (
                <div className="empty-zones">
                  <ShieldAlert size={36} className="text-slate-500 mb-2" />
                  <p className="text-xs text-slate-400">No custom geofences drawn yet. Use the drawing board on the left to add one.</p>
                </div>
              ) : (
                customZones.map((z) => (
                  <div key={z.id} className="zone-card-item">
                    <div className="flex items-center justify-between mb-1">
                      <span className="zone-name font-semibold text-red-400">{z.name}</span>
                      <button className="btn-delete-icon" onClick={() => removeZone(z.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-400">Points Defined: {z.points.length} vertices</p>
                    <span className="zone-cam-tag">{z.camId}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
