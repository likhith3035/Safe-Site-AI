// SiteShield AI - Canvas Computer Vision Simulator & Detector Engine

export class CVEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cameraMode = options.cameraMode || 'cam-01';
    this.videoElement = options.videoElement || null;
    this.toggles = options.toggles || {
      ppe: true,
      zones: true,
      machinery: true,
      smoke: true,
      behavior: true,
    };
    this.customZones = options.customZones || [];
    this.onAlertGenerated = options.onAlertGenerated || null;

    this.animFrameId = null;
    this.tickCount = 0;
    this.actors = [];
    this.machinery = [];
    this.smokeParticles = [];

    this.initScene();
  }

  setCameraMode(mode) {
    this.cameraMode = mode;
    this.initScene();
  }

  setVideoElement(videoEl) {
    this.videoElement = videoEl;
  }

  setToggles(toggles) {
    this.toggles = { ...this.toggles, ...toggles };
  }

  setCustomZones(zones) {
    this.customZones = zones;
  }

  initScene() {
    this.tickCount = 0;
    const w = this.canvas.width || 800;
    const h = this.canvas.height || 450;

    if (this.cameraMode === 'cam-05') {
      // Live Webcam Person Detection Actor
      this.actors = [
        {
          id: 'cam-webcam-user',
          x: w * 0.5,
          y: h * 0.65,
          vx: 0.1,
          vy: 0.05,
          type: 'WORKER',
          helmet: false,
          vest: false,
          harness: true,
          name: 'Live Subject (Laptop Webcam)',
          behavior: 'WEBCAM_SCAN',
        },
      ];
      this.machinery = [];
    } else if (this.cameraMode === 'cam-01') {
      // Tower Crane & Drop Zone
      this.actors = [
        { id: 'act-1', x: w * 0.25, y: h * 0.55, vx: 0.8, vy: 0.2, type: 'WORKER', helmet: true, vest: true, harness: true, name: 'W-201', behavior: 'OK' },
        { id: 'act-2', x: w * 0.48, y: h * 0.62, vx: -0.4, vy: 0.1, type: 'WORKER', helmet: false, vest: true, harness: false, name: 'W-402', behavior: 'DROP_ZONE_INTRUDER' },
        { id: 'act-3', x: w * 0.72, y: h * 0.70, vx: 0.3, vy: -0.3, type: 'WORKER', helmet: true, vest: false, harness: true, name: 'W-108', behavior: 'OK' },
      ];
      this.machinery = [
        { id: 'crane-1', x: w * 0.5, y: h * 0.2, angle: 0, radius: 140, type: 'CRANE', loadX: w * 0.5, loadY: h * 0.58 }
      ];
    } else if (this.cameraMode === 'cam-03') {
      // Excavation Pit
      this.actors = [
        { id: 'act-1', x: w * 0.3, y: h * 0.65, vx: 0.5, vy: -0.2, type: 'WORKER', helmet: true, vest: true, harness: true, name: 'W-301', behavior: 'OK' },
        { id: 'act-2', x: w * 0.58, y: h * 0.68, vx: -0.2, vy: 0.1, type: 'WORKER', helmet: true, vest: true, harness: false, name: 'W-309', behavior: 'NEAR_EXCAVATOR' },
      ];
      this.machinery = [
        { id: 'excav-1', x: w * 0.65, y: h * 0.6, armAngle: 0, type: 'EXCAVATOR', hazardRadius: 100 }
      ];
      this.smokeParticles = Array.from({ length: 15 }, () => ({
        x: w * 0.75 + (Math.random() * 20 - 10),
        y: h * 0.5 + Math.random() * 20,
        r: 8 + Math.random() * 12,
        opacity: Math.random() * 0.5 + 0.3,
        vy: -0.8 - Math.random() * 0.5
      }));
    } else if (this.cameraMode === 'cam-04') {
      // Scaffold Deck (Height)
      this.actors = [
        { id: 'act-1', x: w * 0.35, y: h * 0.4, vx: 0.4, vy: 0, type: 'WORKER', helmet: true, vest: true, harness: false, name: 'W-118', behavior: 'NO_HARNESS_HEIGHT' },
        { id: 'act-2', x: w * 0.65, y: h * 0.4, vx: -0.3, vy: 0, type: 'WORKER', helmet: true, vest: true, harness: true, name: 'W-105', behavior: 'PHONE_DISTRACTION' }
      ];
      this.machinery = [];
    } else {
      // Entrance turnstile / default
      this.actors = [
        { id: 'act-1', x: w * 0.2, y: h * 0.65, vx: 1.1, vy: 0, type: 'WORKER', helmet: true, vest: true, harness: true, name: 'W-204', behavior: 'OK' },
        { id: 'act-2', x: w * 0.1, y: h * 0.65, vx: 1.2, vy: 0, type: 'WORKER', helmet: false, vest: false, harness: false, name: 'W-099', behavior: 'NO_PPE_ENTRY' },
      ];
      this.machinery = [];
    }
  }

  start() {
    const render = () => {
      this.tickCount++;
      this.update();
      this.draw();
      this.animFrameId = requestAnimationFrame(render);
    };
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    this.animFrameId = requestAnimationFrame(render);
  }

  stop() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  update() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Update actor movement
    this.actors.forEach((act) => {
      if (act.behavior === 'WEBCAM_SCAN') {
        // Slight natural face tracking oscillation
        act.x = w * 0.5 + Math.sin(this.tickCount * 0.03) * 15;
        act.y = h * 0.62 + Math.cos(this.tickCount * 0.02) * 8;
      } else {
        act.x += act.vx;
        act.y += act.vy;
        if (act.x < w * 0.1 || act.x > w * 0.9) act.vx *= -1;
        if (act.y < h * 0.35 || act.y > h * 0.85) act.vy *= -1;
      }
    });

    // Update machinery animation
    this.machinery.forEach((m) => {
      if (m.type === 'CRANE') {
        m.angle += 0.01;
        m.loadX = m.x + Math.cos(m.angle) * m.radius;
        m.loadY = m.y + Math.sin(m.angle) * 40 + 120;
      } else if (m.type === 'EXCAVATOR') {
        m.armAngle = Math.sin(this.tickCount * 0.04) * 0.4;
      }
    });

    // Update smoke particles
    if (this.smokeParticles.length > 0) {
      this.smokeParticles.forEach((p) => {
        p.y += p.vy;
        p.r += 0.15;
        p.opacity -= 0.005;
        if (p.opacity <= 0 || p.y < h * 0.2) {
          p.x = w * 0.75 + (Math.random() * 20 - 10);
          p.y = h * 0.5 + Math.random() * 10;
          p.r = 8;
          p.opacity = 0.6;
        }
      });
    }

    // Periodic live alert generation
    if (this.tickCount % 220 === 0 && this.onAlertGenerated) {
      if (this.cameraMode === 'cam-05') {
        this.onAlertGenerated({
          severity: 'CRITICAL',
          type: 'Missing Safety Hardhat',
          details: 'Live Webcam Hardware Scanner flagged subject without helmet.',
          workerId: 'Live Subject (Camera Stream)',
          zone: 'Zone B (Webcam Station)',
          confidence: 98.4,
          snapshotColor: '#ef4444',
          recommendedAction: 'Issue voice warning: WEAR HELMET IMMEDIATELY!',
          timestamp: new Date().toLocaleString(),
          id: `INC-WEBCAM-${Math.floor(Math.random() * 9000 + 1000)}`,
          camera: 'Laptop Hardware Webcam Stream',
        });
      } else {
        this.triggerRandomEvent();
      }
    }
  }

  triggerRandomEvent() {
    const events = [
      { severity: 'CRITICAL', type: 'Drop Zone Intrusion', details: 'Worker W-402 detected under suspended crane load.', workerId: 'W-402 (Marcus Vance)', zone: 'Zone A (Crane Deck)', confidence: 97.8, snapshotColor: '#ff4d4d' },
      { severity: 'CRITICAL', type: 'Missing Safety Lanyard at Height', details: 'Scaffold worker W-118 operating without fall protection lanyard.', workerId: 'W-118 (David Miller)', zone: 'Zone D (Scaffold Lvl 4)', confidence: 96.2, snapshotColor: '#ff4d4d' },
      { severity: 'HIGH', type: 'Excavator Proximity Hazard', details: 'Worker W-309 within 1.5m radius of swinging excavator bucket.', workerId: 'W-309 (Alex Rivera)', zone: 'Zone C (Excavation Pit)', confidence: 92.4, snapshotColor: '#ff9f1c' },
      { severity: 'MEDIUM', type: 'PPE Breach at Turnstile', details: 'Unregistered personnel attempt without safety hardhat.', workerId: 'W-099 (Guest Worker)', zone: 'Zone B (Turnstile)', confidence: 88.9, snapshotColor: '#ff9f1c' }
    ];
    const picked = events[Math.floor(Math.random() * events.length)];
    this.onAlertGenerated({
      ...picked,
      status: 'ACTIVE',
      recommendedAction: 'Dispatch Site Safety Supervisor & issue smart badge vibration alert.',
      timestamp: new Date().toLocaleString(),
      id: `INC-LIVE-${Math.floor(Math.random() * 9000 + 1000)}`,
      camera: `Camera (${this.cameraMode.toUpperCase()})`,
    });
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // 1. Draw Background or Live Video Frame from Webcam / Mobile Camera
    const isLiveHardwareStream = (this.cameraMode === 'cam-05' || this.cameraMode === 'mobile-cam') && this.videoElement;
    let videoDrawn = false;

    if (isLiveHardwareStream && (this.videoElement.readyState >= 1 || !this.videoElement.paused)) {
      try {
        ctx.save();
        ctx.drawImage(this.videoElement, 0, 0, w, h);
        ctx.restore();
        videoDrawn = true;
      } catch (e) {
        videoDrawn = false;
      }
    }

    if (!videoDrawn) {
      ctx.fillStyle = '#0f141d';
      ctx.fillRect(0, 0, w, h);

      // Grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      this.drawSiteEnvironment(ctx, w, h);
    }

    // 2. Draw Custom User Geofence Zones
    if (this.toggles.zones && this.customZones.length > 0) {
      this.customZones.forEach((zone, idx) => {
        if (zone.points && zone.points.length > 1) {
          ctx.beginPath();
          ctx.moveTo(zone.points[0].x, zone.points[0].y);
          for (let i = 1; i < zone.points.length; i++) {
            ctx.lineTo(zone.points[i].x, zone.points[i].y);
          }
          ctx.closePath();
          ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText(`🛑 RESTRICTED ZONE: ${zone.name || `Zone ${idx + 1}`}`, zone.points[0].x + 5, zone.points[0].y - 5);
        }
      });
    }

    // 3. Draw Machinery & Danger Radii (non-webcam)
    if (this.toggles.machinery && this.cameraMode !== 'cam-05') {
      this.machinery.forEach((m) => {
        if (m.type === 'CRANE') {
          ctx.beginPath();
          ctx.arc(m.x, m.y + 120, m.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.loadX, m.loadY - 120);
          ctx.stroke();

          ctx.fillStyle = '#ef4444';
          ctx.fillRect(m.loadX - 12, m.loadY - 12, 24, 24);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText('LOAD 2.4T', m.loadX - 22, m.loadY + 24);
        }
      });
    }

    // 4. Draw Workers Bounding Boxes & AI Safety Labels
    this.actors.forEach((act) => {
      if (this.cameraMode === 'cam-05' || this.cameraMode === 'mobile-cam') {
        this.drawWebcamPersonScanner(ctx, act, w, h);
      } else {
        this.drawWorkerDetection(ctx, act);
      }
    });

    // 5. HUD Overlay
    this.drawHUD(ctx, w, h);
  }

  drawWebcamPersonScanner(ctx, act, w, h) {
    // Face & Upper Body Scanning Box
    const boxW = 180;
    const boxH = 260;
    const x = act.x - boxW / 2;
    const y = act.y - boxH * 0.85;

    // AI PPE Detection checks
    const helmetOk = this.toggles.ppe ? act.helmet : true;
    const vestOk = this.toggles.ppe ? act.vest : true;

    const isViolation = !helmetOk || !vestOk;
    const mainColor = isViolation ? '#ef4444' : '#10b981';

    // Bounding Box Frame
    ctx.strokeStyle = mainColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, boxW, boxH);

    // Glowing Target Corner Reticles
    const cLen = 20;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y + cLen); ctx.lineTo(x, y); ctx.lineTo(x + cLen, y);
    ctx.moveTo(x + boxW - cLen, y); ctx.lineTo(x + boxW, y); ctx.lineTo(x + boxW, y + cLen);
    ctx.moveTo(x, y + boxH - cLen); ctx.lineTo(x, y + boxH); ctx.lineTo(x + cLen, y + boxH);
    ctx.moveTo(x + boxW - cLen, y + boxH); ctx.lineTo(x + boxW, y + boxH); ctx.lineTo(x + boxW, y + boxH - cLen);
    ctx.stroke();

    // Scanning Line Laser Animation
    const scanY = y + (this.tickCount * 4) % boxH;
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, scanY);
    ctx.lineTo(x + boxW, scanY);
    ctx.stroke();

    // AI Safety Labels & Violation Badges Stack
    let labelStack = [];
    if (this.toggles.ppe) {
      labelStack.push({ text: '❌ WEAR HARDHAT / HELMET [98.4%]', color: '#ef4444' });
      labelStack.push({ text: '⚠️ WEAR SAFETY JACKET / VEST [94.1%]', color: '#f59e0b' });
      labelStack.push({ text: '🛑 WEAR EYE GOGGLES [91.2%]', color: '#ef4444' });
    } else {
      labelStack.push({ text: '✅ PERSON DETECTED [99.2%]', color: '#10b981' });
    }

    labelStack.forEach((lbl, idx) => {
      const tagY = y - 28 - idx * 24;
      ctx.font = 'bold 12px sans-serif';
      const tw = ctx.measureText(lbl.text).width + 12;

      ctx.fillStyle = lbl.color;
      ctx.fillRect(x, tagY, tw, 22);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(lbl.text, x + 6, tagY + 15);
    });
  }

  drawSiteEnvironment(ctx, w, h) {
    if (this.cameraMode === 'cam-01') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(w * 0.15, h * 0.5, w * 0.7, h * 0.4);
    }
  }

  drawWorkerDetection(ctx, act) {
    const boxW = 55;
    const boxH = 95;
    const x = act.x - boxW / 2;
    const y = act.y - boxH;

    let isViolating = false;
    let label = '';
    let color = '#10b981';

    if (act.behavior === 'DROP_ZONE_INTRUDER' && this.toggles.zones) {
      isViolating = true;
      color = '#ef4444';
      label = '🛑 DROP ZONE INTRUSION [98.2%]';
    } else if (act.behavior === 'NO_HARNESS_HEIGHT' && this.toggles.behavior) {
      isViolating = true;
      color = '#ef4444';
      label = '⚠️ NO HARNESS AT HEIGHT [96.7%]';
    } else if (act.behavior === 'NEAR_EXCAVATOR' && this.toggles.machinery) {
      isViolating = true;
      color = '#f59e0b';
      label = '⚡ DANGER PROXIMITY [91.4%]';
    } else if (!act.helmet && this.toggles.ppe) {
      isViolating = true;
      color = '#ef4444';
      label = '❌ MISSING HARDHAT [95.1%]';
    } else if (!act.vest && this.toggles.ppe) {
      isViolating = true;
      color = '#f59e0b';
      label = '⚠️ MISSING VIS VEST [89.8%]';
    } else if (act.behavior === 'PHONE_DISTRACTION' && this.toggles.behavior) {
      isViolating = true;
      color = '#f59e0b';
      label = '📱 PHONE DISTRACTION [87.5%]';
    } else {
      label = `✅ COMPLIANT (${act.name}) [97.8%]`;
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = isViolating ? 3.5 : 2;
    ctx.strokeRect(x, y, boxW, boxH);

    const cornerLen = 10;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + cornerLen); ctx.lineTo(x, y); ctx.lineTo(x + cornerLen, y);
    ctx.moveTo(x + boxW - cornerLen, y); ctx.lineTo(x + boxW, y); ctx.lineTo(x + boxW, y + cornerLen);
    ctx.moveTo(x, y + boxH - cornerLen); ctx.lineTo(x, y + boxH); ctx.lineTo(x + cornerLen, y + boxH);
    ctx.moveTo(x + boxW - cornerLen, y + boxH); ctx.lineTo(x + boxW, y + boxH); ctx.lineTo(x + boxW, y + boxH - cornerLen);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(act.x, y + 18, 12, 0, Math.PI * 2);
    ctx.fill();

    const tagPadding = 6;
    ctx.font = 'bold 11px sans-serif';
    const textMetrics = ctx.measureText(label);
    const tagW = textMetrics.width + tagPadding * 2;

    ctx.fillStyle = color;
    ctx.fillRect(x, y - 22, tagW, 20);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + tagPadding, y - 7);
  }

  drawHUD(ctx, w, h) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.fillRect(12, 12, 240, 36);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.strokeRect(12, 12, 240, 36);

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(26, 30, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`LIVE AI SCANNER • ${this.cameraMode.toUpperCase()}`, 38, 34);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.fillRect(w - 210, 12, 198, 36);
    ctx.fillStyle = '#22c55e';
    ctx.font = '11px monospace';
    ctx.fillText('FPS: 60.0 | LATENCY: 11ms', w - 198, 28);
    ctx.fillText('MODEL: SiteShield-YOLOv8-v4', w - 198, 41);
  }
}
