import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import VideoFeedCanvas from './components/LiveMonitor/VideoFeedCanvas';
import VideoUploadAnalyzer from './components/VideoUpload/VideoUploadAnalyzer';
import AlertFeed from './components/Alerts/AlertFeed';
import ZoneManager from './components/RestrictedZones/ZoneManager';
import SeismicMonitor from './components/SeismicWeather/SeismicMonitor';
import RiskHeatmap from './components/Analytics/RiskHeatmap';
import ReportGenerator from './components/Compliance/ReportGenerator';
import WorkerDirectory from './components/Workers/WorkerDirectory';
import DronePatrolMonitor from './components/Drone/DronePatrolMonitor';
import CraneTelemetry from './components/Equipment/CraneTelemetry';
import SiteGuardAiAssistant from './components/AI/SiteGuardAiAssistant';
import EmergencyEvacuationModal from './components/Emergency/EmergencyEvacuationModal';

import { INITIAL_CAMERAS, INITIAL_INCIDENTS } from './utils/mockData';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('live');
  const [cameras, setCameras] = useState(INITIAL_CAMERAS);
  const [currentCamId, setCurrentCamId] = useState('cam-01');
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [customZones, setCustomZones] = useState([
    {
      id: 'ZONE-DEFAULT-01',
      name: 'Tower Crane Overhead Drop Area',
      camId: 'cam-01',
      points: [{ x: 320, y: 180 }, { x: 560, y: 180 }, { x: 560, y: 380 }, { x: 320, y: 380 }],
    }
  ]);
  const [seismicStatus, setSeismicStatus] = useState('STABLE');
  const [isSirenActive, setIsSirenActive] = useState(false);

  // New Modals State
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [isEvacModalOpen, setIsEvacModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const audioCtxRef = useRef(null);
  const sirenOscRef = useRef(null);

  // Sound Siren Generator using Web Audio API
  const toggleSiren = () => {
    if (isSirenActive) {
      stopSirenSound();
      setIsSirenActive(false);
    } else {
      startSirenSound();
      setIsSirenActive(true);
    }
  };

  const startSirenSound = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, ctx.currentTime);

      let high = false;
      const interval = setInterval(() => {
        if (!audioCtxRef.current) {
          clearInterval(interval);
          return;
        }
        osc.frequency.exponentialRampToValueAtTime(high ? 440 : 880, ctx.currentTime + 0.4);
        high = !high;
      }, 500);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      sirenOscRef.current = { osc, interval, ctx };
    } catch (e) {
      console.warn("Web Audio API sound siren unavailable:", e);
    }
  };

  const stopSirenSound = () => {
    if (sirenOscRef.current) {
      clearInterval(sirenOscRef.current.interval);
      try {
        sirenOscRef.current.osc.stop();
        sirenOscRef.current.ctx.close();
      } catch (e) {}
      sirenOscRef.current = null;
    }
  };

  const handleNewAlert = (alertObj) => {
    setIncidents((prev) => [alertObj, ...prev]);
  };

  return (
    <div className={`app-root ${isSirenActive ? 'siren-flashing-border' : ''}`}>
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeAlertsCount={incidents.filter((i) => (i.status || 'ACTIVE') === 'ACTIVE').length}
        isSirenActive={isSirenActive}
        toggleSiren={toggleSiren}
        seismicStatus={seismicStatus}
        theme={theme}
        setTheme={setTheme}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        onOpenEvacModal={() => setIsEvacModalOpen(true)}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />

      {/* Main Layout (Sidebar + Body Content) */}
      <div className="app-body">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeAlertsCount={incidents.filter((i) => i.status === 'ACTIVE').length}
          seismicStatus={seismicStatus}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />

        <main className="main-content">
          {activeTab === 'live' && (
            <VideoFeedCanvas
              cameras={cameras}
              currentCamId={currentCamId}
              setCurrentCamId={setCurrentCamId}
              onNewAlert={handleNewAlert}
            />
          )}

          {activeTab === 'crane' && <CraneTelemetry />}

          {activeTab === 'upload' && (
            <VideoUploadAnalyzer onNewAlert={handleNewAlert} />
          )}

          {activeTab === 'alerts' && (
            <AlertFeed incidents={incidents} setIncidents={setIncidents} />
          )}

          {activeTab === 'zones' && (
            <ZoneManager
              customZones={customZones}
              setCustomZones={setCustomZones}
              cameras={cameras}
            />
          )}

          {activeTab === 'seismic' && (
            <SeismicMonitor
              isSirenActive={isSirenActive}
              toggleSiren={toggleSiren}
              setSeismicStatus={setSeismicStatus}
            />
          )}

          {activeTab === 'analytics' && <RiskHeatmap />}

          {activeTab === 'compliance' && <ReportGenerator incidents={incidents} />}

          {activeTab === 'workers' && <WorkerDirectory />}

          {activeTab === 'drone' && <DronePatrolMonitor />}
        </main>
      </div>

      {/* SiteGuard AI Assistant Modal / Drawer */}
      <SiteGuardAiAssistant
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
        setActiveTab={setActiveTab}
        toggleSiren={toggleSiren}
        incidents={incidents}
        cameras={cameras}
        customZones={customZones}
      />

      {/* Emergency Evacuation Dispatch Modal */}
      <EmergencyEvacuationModal
        isOpen={isEvacModalOpen}
        onClose={() => setIsEvacModalOpen(false)}
        toggleSiren={toggleSiren}
        isSirenActive={isSirenActive}
      />
    </div>
  );
}
