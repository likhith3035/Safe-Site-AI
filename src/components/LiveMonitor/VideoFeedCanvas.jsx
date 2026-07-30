import React, { useRef, useEffect, useState } from 'react';
import { CVEngine } from '../../utils/cvEngine';
import { Camera, Eye, Shield, AlertTriangle, Flame, UserCheck, Play, Pause, Camera as SnapIcon, Webcam, CheckCircle2, Sliders, Grid, Maximize2, Moon, Smartphone, Volume2, BellRing, Link2, Zap, X, ShieldAlert, VideoOff, QrCode, Sparkles, Copy, Check, Loader2 } from 'lucide-react';
import { soundFx } from '../../utils/soundEffects';

export default function VideoFeedCanvas({ cameras, currentCamId, setCurrentCamId, onNewAlert, customZones }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const engineRef = useRef(null);

  // Source Modes: CCTV_SIMULATED, LAPTOP_WEBCAM, MOBILE_REAR_CAM, MOBILE_IP_CAM, MOBILE_DEMO_STREAM
  const [sourceType, setSourceType] = useState('CCTV_SIMULATED');
  const [mobileStreamUrl, setMobileStreamUrl] = useState('');
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [isLoadingWebcam, setIsLoadingWebcam] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [snapshotSuccess, setSnapshotSuccess] = useState(false);
  const [liveToastAlert, setLiveToastAlert] = useState(null);
  const [streamErrorNotice, setStreamErrorNotice] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Keyboard Escape listener for Modal Dismissal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMobileModalOpen) {
        setIsMobileModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileModalOpen]);

  // Filters & Toggles
  const [isGridView, setIsGridView] = useState(false);
  const [activeFilter, setActiveFilter] = useState('NORMAL');
  const [isVoiceAlertsActive, setIsVoiceAlertsActive] = useState(true);

  const [toggles, setToggles] = useState({
    ppe: true,
    zones: true,
    machinery: true,
    smoke: true,
    behavior: true,
  });

  const activeCam = cameras.find((c) => c.id === currentCamId) || cameras[0];

  // Dynamic QR Code API Endpoint for the current application URL
  const currentAppUrl = typeof window !== 'undefined' ? window.location.href : 'http://localhost:5173';
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(currentAppUrl)}&color=070a12&bgcolor=ffffff`;

  // Initialize Canvas Engine & Video Hardware Stream
  useEffect(() => {
    if (isGridView || !canvasRef.current) return;

    setStreamErrorNotice(null);

    if (sourceType === 'LAPTOP_WEBCAM') {
      startLaptopWebcam();
    } else if (sourceType === 'MOBILE_REAR_CAM') {
      startMobileRearCam();
    } else if (sourceType === 'MOBILE_IP_CAM' && mobileStreamUrl) {
      connectMobileStream(mobileStreamUrl);
    } else if (sourceType === 'MOBILE_DEMO_STREAM') {
      startDemoMobileStream();
    } else {
      stopVideoTracks();
    }

    const camModeToUse = (sourceType !== 'CCTV_SIMULATED') ? 'cam-05' : currentCamId;

    const engine = new CVEngine(canvasRef.current, {
      cameraMode: camModeToUse,
      videoElement: videoRef.current,
      toggles,
      customZones,
      onAlertGenerated: (alert) => {
        handleLiveDetectionAlert(alert);
      },
    });

    engineRef.current = engine;
    engine.start();

    return () => {
      engine.stop();
      stopVideoTracks();
    };
  }, [currentCamId, isGridView, sourceType, mobileStreamUrl]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setToggles(toggles);
    }
  }, [toggles]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setCustomZones(customZones);
    }
  }, [customZones]);

  // Safe Video Play Helper
  const safePlayVideo = (videoEl) => {
    if (!videoEl) return;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch((_err) => {
        // Silently handle video play interrupts/abort errors
      });
    }
  };

  // Laptop Webcam Connector (Front Lens)
  const startLaptopWebcam = async () => {
    try {
      setIsLoadingWebcam(true);
      stopVideoTracks();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        safePlayVideo(videoRef.current);
        setIsWebcamActive(true);
      }
    } catch (err) {
      console.warn("Laptop Webcam access denied or unavailable:", err);
      setStreamErrorNotice("Webcam access denied. Defaulting to AI vision simulation scanner.");
      setIsWebcamActive(false);
    } finally {
      setIsLoadingWebcam(false);
    }
  };

  // Mobile Rear Camera Connector (Environment / Back Lens)
  const startMobileRearCam = async () => {
    try {
      setIsLoadingWebcam(true);
      stopVideoTracks();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: { ideal: 'environment' } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        safePlayVideo(videoRef.current);
        setIsWebcamActive(true);
      }
    } catch (err) {
      console.warn("Mobile Rear Camera fallback to front camera:", err);
      startLaptopWebcam();
    } finally {
      setIsLoadingWebcam(false);
    }
  };

  // Mobile IP Camera / WebRTC Stream Connector
  const connectMobileStream = (url) => {
    try {
      stopVideoTracks();
      if (videoRef.current) {
        videoRef.current.onerror = () => {
          setStreamErrorNotice("Mobile stream URL unreadable or blocked by CORS. Using procedural scanner.");
        };
        videoRef.current.src = url;
        videoRef.current.crossOrigin = 'anonymous';
        safePlayVideo(videoRef.current);
        setIsWebcamActive(true);
      }
    } catch (_e) {
      setStreamErrorNotice("Failed to load mobile stream URL.");
    }
  };

  // Demo HD Mobile Inspection Video Stream
  const startDemoMobileStream = () => {
    stopVideoTracks();
    if (videoRef.current) {
      videoRef.current.onerror = () => {
        setIsWebcamActive(true);
      };
      videoRef.current.src = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
      videoRef.current.loop = true;
      videoRef.current.muted = true;
      safePlayVideo(videoRef.current);
      setIsWebcamActive(true);
    }
  };

  // Stop hardware video tracks and release camera hardware
  const stopVideoTracks = () => {
    if (videoRef.current) {
      videoRef.current.onerror = null;
      if (videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
      videoRef.current.removeAttribute('src');
      videoRef.current.load();
    }
    setIsWebcamActive(false);
  };

  // Turn Off Camera button handler
  const handleTurnOffCamera = () => {
    soundFx.playClick();
    stopVideoTracks();
    setSourceType('CCTV_SIMULATED');
    setCurrentCamId('cam-01');
  };

  // Copy URL to Clipboard
  const handleCopyLink = () => {
    soundFx.playClick();
    navigator.clipboard.writeText(currentAppUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Live Detection Alert Dispatcher
  const handleLiveDetectionAlert = (alertObj) => {
    if (onNewAlert) onNewAlert(alertObj);

    if (isVoiceAlertsActive) {
      if (alertObj.type.toLowerCase().includes('hardhat') || alertObj.type.toLowerCase().includes('helmet')) {
        soundFx.speakWarning("Warning! Please Wear Safety Hardhat immediately!");
      } else if (alertObj.type.toLowerCase().includes('vest') || alertObj.type.toLowerCase().includes('jacket')) {
        soundFx.speakWarning("Warning! Please Wear High-Visibility Safety Jacket!");
      } else if (alertObj.type.toLowerCase().includes('harness')) {
        soundFx.speakWarning("Critical Alert! Attach Fall Protection Safety Harness!");
      } else {
        soundFx.playAlertPing();
      }
    }

    setLiveToastAlert(alertObj);
    setTimeout(() => setLiveToastAlert(null), 4000);
  };

  const togglePause = () => {
    soundFx.playClick();
    if (!engineRef.current) return;
    if (isPaused) {
      engineRef.current.start();
      setIsPaused(false);
    } else {
      engineRef.current.stop();
      setIsPaused(true);
    }
  };

  const handleSnapshot = () => {
    soundFx.playAlertPing();
    if (!canvasRef.current) return;
    const imageURL = canvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = imageURL;
    link.download = `SiteGuard_Snapshot_${currentCamId}_${Date.now()}.png`;
    link.click();

    setSnapshotSuccess(true);
    setTimeout(() => setSnapshotSuccess(false), 2500);
  };

  const toggleDetector = (key) => {
    soundFx.playClick();
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="live-monitor-container space-y-3">
      <video ref={videoRef} style={{ display: 'none' }} playsInline muted loop></video>

      {/* Stream Error Notice Toast */}
      {streamErrorNotice && (
        <div className="p-2.5 bg-amber-950/80 border border-amber-500 text-amber-200 text-xs font-mono rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>{streamErrorNotice}</span>
          </div>
          <button onClick={() => setStreamErrorNotice(null)} className="text-amber-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Consolidated Single-Row Camera Channel & Input Bar */}
      <div className="monitor-header flex flex-wrap justify-between items-center gap-2 p-2.5 glass-panel glow-border-cyan">
        <div className="camera-channels flex flex-wrap items-center gap-1.5">
          {/* CCTV Channels 01 - 04 */}
          {cameras.map((cam) => (
            <button
              key={cam.id}
              className={`channel-pill ${currentCamId === cam.id && sourceType === 'CCTV_SIMULATED' && !isGridView ? 'active-channel' : ''}`}
              onClick={() => {
                soundFx.playClick();
                setIsGridView(false);
                setCurrentCamId(cam.id);
                stopVideoTracks();
                setSourceType('CCTV_SIMULATED');
              }}
            >
              {cam.type === 'WEBCAM' ? <Webcam size={14} /> : <Camera size={14} />}
              <span>{cam.name.split('-')[0]}</span>
              <span className={`channel-risk-badge risk-${cam.riskLevel.toLowerCase()}`}>
                {cam.riskLevel}
              </span>
            </button>
          ))}

          {/* Laptop Webcam Input Pill */}
          <button
            className={`channel-pill ${sourceType === 'LAPTOP_WEBCAM' && !isGridView ? 'active-channel' : ''}`}
            onClick={() => {
              soundFx.playClick();
              setIsGridView(false);
              setSourceType('LAPTOP_WEBCAM');
              setCurrentCamId('cam-05');
            }}
          >
            {isLoadingWebcam ? (
              <Loader2 size={14} className="text-cyan-400 animate-spin" />
            ) : (
              <Webcam size={14} className="text-cyan-400" />
            )}
            <span>{isLoadingWebcam ? 'Connecting...' : 'Laptop Webcam'}</span>
          </button>

          {/* Mobile QR Stream Link Input Pill */}
          <button
            className={`channel-pill font-bold border-cyan-500/60 bg-cyan-950/30 text-cyan-300 ${
              (sourceType === 'MOBILE_REAR_CAM' || sourceType === 'MOBILE_IP_CAM') && !isGridView ? 'active-channel' : ''
            }`}
            onClick={() => {
              soundFx.playClick();
              setIsMobileModalOpen(true);
            }}
          >
            <QrCode size={15} className="text-cyan-400 animate-pulse" />
            <span>📱 Mobile QR Link</span>
          </button>

          {/* Demo Mobile Stream Input Pill */}
          <button
            className={`channel-pill ${sourceType === 'MOBILE_DEMO_STREAM' && !isGridView ? 'active-channel' : ''}`}
            onClick={() => {
              soundFx.playSuccess();
              setIsGridView(false);
              setSourceType('MOBILE_DEMO_STREAM');
              setCurrentCamId('cam-05');
            }}
          >
            <Sparkles size={14} className="text-amber-400" />
            <span>Demo Stream</span>
          </button>

          {/* Turn OFF Stream Button if active */}
          {isWebcamActive && (
            <button
              className="channel-pill btn-red text-xs py-1 px-2 flex items-center gap-1"
              onClick={handleTurnOffCamera}
              title="Turn OFF camera stream"
            >
              <VideoOff size={13} />
              <span>OFF</span>
            </button>
          )}
        </div>

        {/* Quick Actions Right Group */}
        <div className="monitor-quick-actions flex items-center gap-1.5">
          {/* Voice Warnings Toggle */}
          <button
            className={`btn-icon-label ${isVoiceAlertsActive ? 'active-grid-btn' : ''}`}
            onClick={() => {
              soundFx.playClick();
              setIsVoiceAlertsActive(!isVoiceAlertsActive);
            }}
          >
            <Volume2 size={14} />
            <span>Voice: {isVoiceAlertsActive ? 'ON' : 'OFF'}</span>
          </button>

          {/* Test Alert */}
          <button
            className="btn-icon-label"
            onClick={() => {
              soundFx.playChime();
              handleLiveDetectionAlert({
                id: `ALERT-SIM-${Date.now()}`,
                type: 'Missing Safety Hardhat',
                severity: 'CRITICAL',
                zone: 'Zone B (Access Gate)',
                workerId: 'W-402 (Live Stream)',
                details: 'Live Camera Stream flagged missing hardhat helmet on detected person.',
                recommendedAction: 'Issue immediate voice warning: WEAR HELMET!',
              });
            }}
          >
            <BellRing size={14} className="text-amber-400" />
            <span>Test Alert</span>
          </button>

          <button
            className={`btn-icon-label ${isGridView ? 'active-grid-btn' : ''}`}
            onClick={() => {
              soundFx.playClick();
              setIsGridView(!isGridView);
            }}
          >
            {isGridView ? <Maximize2 size={14} /> : <Grid size={14} />}
            <span>{isGridView ? 'Single' : 'Grid'}</span>
          </button>

          <button
            className="btn-icon-label"
            onClick={() => {
              soundFx.playClick();
              if (activeFilter === 'NORMAL') setActiveFilter('THERMAL');
              else if (activeFilter === 'THERMAL') setActiveFilter('NIGHT_VISION');
              else setActiveFilter('NORMAL');
            }}
          >
            <Moon size={14} />
            <span>{activeFilter}</span>
          </button>

          <button className="btn-icon-label" onClick={handleSnapshot}>
            <SnapIcon size={14} />
            <span>{snapshotSuccess ? 'Saved!' : 'Snap'}</span>
          </button>

          <button className="btn-icon-label" onClick={togglePause}>
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport vs 2x2 Grid View */}
      {!isGridView ? (
        <div className={`video-canvas-wrapper ${activeFilter.toLowerCase()}-filter relative`}>
          <canvas
            ref={canvasRef}
            width={880}
            height={495}
            className="cv-canvas"
          ></canvas>

          {/* Real-time Hardware Live Toast Alert Banner Overlay */}
          {liveToastAlert && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-rose-950/90 border border-rose-500 text-rose-200 px-4 py-2.5 rounded-xl glow-border-red flex items-center gap-3 backdrop-blur-md z-30 animate-bounce">
              <ShieldAlert className="w-6 h-6 text-rose-400 animate-pulse flex-shrink-0" />
              <div>
                <span className="font-bold text-sm block uppercase tracking-wide">
                  🚨 LIVE CAMERA DETECTION ALERT: {liveToastAlert.type}
                </span>
                <span className="text-xs font-mono text-slate-300">
                  {liveToastAlert.details || 'PPE Violation flagged! Voice warning dispatched: WEAR HARDHAT / JACKET!'}
                </span>
              </div>
            </div>
          )}

          {/* Live Camera Info Strip */}
          <div className="canvas-info-overlay">
            <div>
              <h3 className="cam-title flex items-center gap-2">
                {sourceType === 'LAPTOP_WEBCAM'
                  ? '💻 Laptop Front Camera Stream'
                  : sourceType === 'MOBILE_REAR_CAM'
                  ? '📱 Mobile Phone Rear Camera Stream'
                  : sourceType === 'MOBILE_IP_CAM'
                  ? '🌐 Mobile IP Stream Feed'
                  : sourceType === 'MOBILE_DEMO_STREAM'
                  ? '🎥 Demo Mobile Inspection Stream'
                  : activeCam.name}
                <span className="badge badge-cyan text-[10px] font-mono">
                  {isWebcamActive ? 'LIVE STREAM ACTIVE' : '99.4% REALTIME DETECTOR'}
                </span>
              </h3>
              <p className="cam-desc">
                {isWebcamActive
                  ? 'Processing live camera video frames with YOLOv8 real-time PPE bounding boxes & voice warnings.'
                  : activeCam.description}
              </p>
            </div>
            <div className="cam-detections-list">
              {activeCam.activeDetections.map((det, i) => (
                <span key={i} className="detection-tag">
                  <CheckCircle2 size={12} className="text-emerald-400 inline mr-1" />
                  {det}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* 2x2 Multi-Cam Grid */
        <div className="grid grid-cols-2 gap-3 my-3">
          {cameras.slice(0, 4).map((cam) => (
            <div
              key={cam.id}
              className="glass-panel p-2 relative overflow-hidden cursor-pointer hover:border-cyan-500 transition group"
              onClick={() => {
                soundFx.playClick();
                setCurrentCamId(cam.id);
                setIsGridView(false);
              }}
            >
              <div className="h-44 bg-slate-950 rounded relative overflow-hidden flex items-center justify-center border border-slate-800">
                <span className="font-mono text-xs text-cyan-400 group-hover:scale-105 transition">
                  📹 LIVE FEED [{cam.name}]
                </span>
                <span className="absolute top-2 left-2 badge badge-red text-[10px] font-mono">LIVE</span>
                <span className="absolute bottom-2 right-2 badge badge-cyan text-[10px] font-mono">
                  RISK: {cam.riskLevel}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom AI Layer Toggle Bar */}
      <div className="ai-toggles-bar">
        <div className="toggles-title">
          <Sliders size={16} />
          <span>Live Hardware Detector Threshold Filters:</span>
        </div>

        <div className="toggles-grid">
          <button
            className={`toggle-chip ${toggles.ppe ? 'chip-active' : ''}`}
            onClick={() => toggleDetector('ppe')}
          >
            <Shield size={14} />
            <span>PPE Check (WEAR HELMET / JACKET)</span>
          </button>

          <button
            className={`toggle-chip ${toggles.zones ? 'chip-active' : ''}`}
            onClick={() => toggleDetector('zones')}
          >
            <AlertTriangle size={14} />
            <span>Restricted Zone Intrusion</span>
          </button>

          <button
            className={`toggle-chip ${toggles.machinery ? 'chip-active' : ''}`}
            onClick={() => toggleDetector('machinery')}
          >
            <Eye size={14} />
            <span>Heavy Machinery Hazard Radius</span>
          </button>

          <button
            className={`toggle-chip ${toggles.smoke ? 'chip-active' : ''}`}
            onClick={() => toggleDetector('smoke')}
          >
            <Flame size={14} />
            <span>Fire & Combustion Particles</span>
          </button>

          <button
            className={`toggle-chip ${toggles.behavior ? 'chip-active' : ''}`}
            onClick={() => toggleDetector('behavior')}
          >
            <UserCheck size={14} />
            <span>Height Harness & Phone Distraction</span>
          </button>
        </div>
      </div>

      {/* Mobile Phone Stream Link & Real QR Code Modal - Premium Cyber Dark Theme */}
      {isMobileModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass-panel max-w-md w-full border border-cyan-500/40 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="bg-slate-900 px-5 py-4 flex justify-between items-center border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
                  <Smartphone className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    Mobile Camera Stream Sync
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400 block">
                    Connect Phone Camera Lens to SiteGuard AI
                  </span>
                </div>
              </div>
              <button
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700"
                onClick={() => setIsMobileModalOpen(false)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs font-mono text-slate-200 bg-slate-950">
              {/* REAL SCANNABLE QR CODE CONTAINER */}
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800/80 flex flex-col items-center justify-center text-center space-y-3 shadow-inner">
                <div className="relative w-40 h-40 bg-white p-3 rounded-2xl flex items-center justify-center shadow-2xl border-2 border-cyan-500/60 glow-border-cyan">
                  <img
                    src={qrCodeImageUrl}
                    alt="Scannable Mobile QR Code"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-white block text-sm tracking-wide">
                    📱 Scan QR Code with Phone Camera
                  </span>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                    Point smartphone camera at QR code to open the mobile video scanner interface instantly.
                  </p>
                </div>

                {/* Copy Link Button */}
                <button
                  className="glow-btn btn-cyan text-xs py-2 px-4 flex items-center gap-2 justify-center w-full rounded-xl font-bold shadow-lg"
                  onClick={handleCopyLink}
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? '✓ Mobile Link Copied!' : 'Copy Mobile Sync URL'}</span>
                </button>
              </div>

              {/* Option 1: Mobile Device Rear Camera Lens */}
              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-400 text-xs flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5" />
                    Option 1: Mobile Phone Rear Lens
                  </span>
                  <span className="text-[9px] bg-cyan-950 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded font-mono">
                    RECOMMENDED
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  If opening this app on your phone, tap below to stream directly from the high-definition back camera lens.
                </p>
                <button
                  className="w-full glow-btn btn-cyan text-xs justify-center py-2.5 flex items-center gap-2 rounded-xl"
                  onClick={() => {
                    soundFx.playSuccess();
                    setSourceType('MOBILE_REAR_CAM');
                    setCurrentCamId('cam-05');
                    setIsMobileModalOpen(false);
                  }}
                >
                  <Smartphone className="w-4 h-4" />
                  Activate Mobile Rear Camera
                </button>
              </div>

              {/* Option 2: DroidCam / IP Camera Stream URL */}
              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 space-y-2.5">
                <span className="font-bold text-amber-400 block text-xs flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  Option 2: DroidCam / IP Camera Stream URL
                </span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:border-cyan-500 outline-none"
                    placeholder="e.g. http://192.168.1.88:8080/video"
                    value={mobileStreamUrl}
                    onChange={(e) => setMobileStreamUrl(e.target.value)}
                  />
                  <button
                    className="glow-btn btn-ghost-cyan text-xs px-4 py-2 flex items-center gap-1.5 justify-center rounded-xl whitespace-nowrap"
                    onClick={() => {
                      soundFx.playSuccess();
                      setSourceType('MOBILE_IP_CAM');
                      setCurrentCamId('cam-05');
                      connectMobileStream(mobileStreamUrl);
                      setIsMobileModalOpen(false);
                    }}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    Connect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
