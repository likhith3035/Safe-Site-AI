// SiteShield AI - Mock Data & Initial State

export const INITIAL_CAMERAS = [
  {
    id: 'cam-01',
    name: 'Camera 01 - Tower Crane & Drop Zone',
    location: 'Zone A (North Tower Deck)',
    riskLevel: 'HIGH',
    type: 'SIMULATED',
    description: 'Monitors overhead load paths, drop zones, crane swing radius, and harness compliance.',
    activeDetections: ['Missing Helmet', 'Drop Zone Intrusion', 'Crane Swing Radius'],
  },
  {
    id: 'cam-02',
    name: 'Camera 02 - Turnstile Gate Entrance',
    location: 'Zone B (Access Gate 1)',
    riskLevel: 'LOW',
    type: 'SIMULATED',
    description: 'Automatic turnstile PPE check point verifying helmets, high-vis vests, and safety boots.',
    activeDetections: ['PPE Compliance Check', 'Face ID Verification'],
  },
  {
    id: 'cam-03',
    name: 'Camera 03 - Excavation Trench & Heavy Pit',
    location: 'Zone C (Basement Level -2)',
    riskLevel: 'CRITICAL',
    type: 'SIMULATED',
    description: 'Excavator proximity warning zone, trench wall stability, and hazardous soil/smoke detection.',
    activeDetections: ['Machinery Proximity', 'Trench Cave-in Risk', 'Smoke/Combustion'],
  },
  {
    id: 'cam-04',
    name: 'Camera 04 - Scaffold Assembly Deck (Lvl 4)',
    location: 'Zone D (East Elevation Scaffolding)',
    riskLevel: 'HIGH',
    type: 'SIMULATED',
    description: 'Height safety compliance: mandatory safety harness lanyards, guardrail check, and phone distraction.',
    activeDetections: ['Missing Harness', 'Phone Distraction', 'Unsecured Debris'],
  },
  {
    id: 'cam-05',
    name: 'Camera 05 - Live Webcam AI Feed',
    location: 'Mobile / Local Device Input',
    riskLevel: 'MEDIUM',
    type: 'WEBCAM',
    description: 'Live hardware camera stream with real-time AI vision detection overlay for instant verification.',
    activeDetections: ['Webcam Person Detection', 'Face Helmet AI', 'Vest Verification'],
  }
];

export const INITIAL_INCIDENTS = [
  {
    id: 'INC-2026-8901',
    timestamp: '2026-07-30 12:24:15',
    camera: 'Camera 01 - Tower Crane & Drop Zone',
    zone: 'Zone A (North Tower)',
    severity: 'CRITICAL',
    type: 'Drop Zone Intrusion',
    workerId: 'W-402 (Marcus Vance)',
    confidence: 97.4,
    status: 'ACTIVE',
    details: 'Worker entered red active crane swinging perimeter while 2.4-ton beam was aloft.',
    recommendedAction: 'Sound zone warning horn & pause crane hoist immediately.',
    snapshotColor: '#ff4d4d'
  },
  {
    id: 'INC-2026-8900',
    timestamp: '2026-07-30 12:18:40',
    camera: 'Camera 04 - Scaffold Deck (Lvl 4)',
    zone: 'Zone D (East Scaffold)',
    severity: 'CRITICAL',
    type: 'Missing Safety Harness at Height',
    workerId: 'W-118 (David Miller)',
    confidence: 95.8,
    status: 'ACTIVE',
    details: 'Worker operating on 14-meter scaffolding deck without tied-off safety lanyard harness.',
    recommendedAction: 'Dispatch Scaffold Safety Officer & lock elevated access hatch.',
    snapshotColor: '#ff4d4d'
  },
  {
    id: 'INC-2026-8899',
    timestamp: '2026-07-30 11:55:02',
    camera: 'Camera 03 - Excavation Trench',
    zone: 'Zone C (Basement -2)',
    severity: 'HIGH',
    type: 'Unsafe Equipment Proximity',
    workerId: 'W-309 (Alex Rivera)',
    confidence: 91.2,
    status: 'INVESTIGATING',
    details: 'Pedestrian worker within 1.1 meters of active CAT-330 excavator swing radius.',
    recommendedAction: 'Issue proximity vibration alert to worker smart badge.',
    snapshotColor: '#ff9f1c'
  },
  {
    id: 'INC-2026-8898',
    timestamp: '2026-07-30 11:32:19',
    camera: 'Camera 02 - Turnstile Gate Entrance',
    zone: 'Zone B (Access Gate)',
    severity: 'MEDIUM',
    type: 'Missing High-Vis Vest',
    workerId: 'W-204 (Elena Rostova)',
    confidence: 89.6,
    status: 'RESOLVED',
    details: 'Turnstile check flagged missing reflective safety vest during gate check-in.',
    recommendedAction: 'Issued high-vis vest at gate before entry granted.',
    snapshotColor: '#36b37e'
  },
  {
    id: 'INC-2026-8897',
    timestamp: '2026-07-30 10:45:11',
    camera: 'Camera 03 - Excavation Trench',
    zone: 'Zone C (Basement -2)',
    severity: 'HIGH',
    type: 'Combustion Smoke Cloud Detected',
    workerId: 'System Auto-Detect',
    confidence: 94.1,
    status: 'RESOLVED',
    details: 'Early thermal combustion smoke pattern detected near diesel generator exhaust stack.',
    recommendedAction: 'Generator shut off for inspection. Exhaust line cleared.',
    snapshotColor: '#36b37e'
  }
];

export const INITIAL_WORKERS = [
  { id: 'W-402', name: 'Marcus Vance', role: 'Steel Erector', zone: 'Zone A', complianceScore: 78, ppeBadges: ['Helmet', 'Vest', 'No Harness'], status: 'ON_SITE', riskFlag: true },
  { id: 'W-118', name: 'David Miller', role: 'Scaffold Mechanic', zone: 'Zone D', complianceScore: 64, ppeBadges: ['Helmet', 'Vest', 'No Harness'], status: 'ON_SITE', riskFlag: true },
  { id: 'W-309', name: 'Alex Rivera', role: 'Excavator Operator', zone: 'Zone C', complianceScore: 92, ppeBadges: ['Helmet', 'Vest', 'Goggles', 'Boots'], status: 'ON_SITE', riskFlag: false },
  { id: 'W-204', name: 'Elena Rostova', role: 'Quality Inspector', zone: 'Zone B', complianceScore: 98, ppeBadges: ['Helmet', 'Vest', 'Goggles', 'Gloves'], status: 'ON_SITE', riskFlag: false },
  { id: 'W-512', name: 'Chen Wei', role: 'Electrical Specialist', zone: 'Zone E', complianceScore: 96, ppeBadges: ['Helmet', 'Vest', 'Gloves', 'Arc Suit'], status: 'ON_SITE', riskFlag: false },
  { id: 'W-105', name: 'James Harrington', role: 'Safety Supervisor', zone: 'All Zones', complianceScore: 100, ppeBadges: ['Helmet', 'Vest', 'Goggles', 'Master Badge'], status: 'ON_SITE', riskFlag: false },
];

export const SEISMIC_TELEMETRY = {
  currentRichter: 1.8,
  pga: 0.024, // Peak Ground Acceleration in g
  faultLineDistanceKm: 14.2,
  faultName: 'Pacific Rift Sub-Fault 4B',
  status: 'STABLE', // STABLE, WARNING, CRITICAL_EARTHQUAKE
  warningTimeSeconds: 0,
  predictedMagnitude: 5.4,
  recentEvents: [
    { time: '2026-07-28 04:12', magnitude: 2.1, depth: '12 km', epicenter: '18 km SW', status: 'MINOR_TREMOR' },
    { time: '2026-07-21 19:45', magnitude: 3.4, depth: '8 km', epicenter: '11 km W', status: 'MODERATE_SHAKE' },
  ],
  evacuationProtocol: [
    'Lock crane boom in storm pin position immediately.',
    'Clear all workers from scaffolding above Level 2.',
    'Evacuate deep excavation trenches & basement pits due to wall collapse risk.',
    'Assemble at Primary Helipad & South Gate Muster Point.'
  ]
};

export const WEATHER_TELEMETRY = {
  windSpeedMph: 28,
  craneLimitMph: 35,
  gustSpeedMph: 34,
  temperatureF: 92,
  humidityPercent: 68,
  uvIndex: 9,
  heatRisk: 'HIGH_STRESS',
  lightningDistanceKm: 22,
  forecastSummary: 'Scattered thunderstorms expected at 15:30. Wind gusts up to 42 mph possible.',
  alerts: [
    { id: 'W-01', level: 'AMBER', message: 'Crane Wind Speed Limit Approaching (28/35 mph). Prepare for boom park.' },
    { id: 'W-02', level: 'ORANGE', message: 'High Heat Index Warning (102°F Feel). mandatory 15-min hydrations at 14:00.' }
  ]
};

export const SITE_ZONES = [
  { id: 'Zone A', name: 'North Tower Deck & Crane Drop', riskIndex: 86, color: '#ff4d4d', activeWorkers: 14, primaryHazard: 'Overhead Loads & Heights' },
  { id: 'Zone B', name: 'Main Entrance & Turnstile Gate', riskIndex: 12, color: '#2ec4b6', activeWorkers: 8, primaryHazard: 'Pedestrian Traffic' },
  { id: 'Zone C', name: 'Basement Pit & Excavation', riskIndex: 91, color: '#ff4d4d', activeWorkers: 9, primaryHazard: 'Heavy Machinery & Cave-in' },
  { id: 'Zone D', name: 'East Scaffolding Elevation', riskIndex: 79, color: '#ff9f1c', activeWorkers: 6, primaryHazard: 'Height Fall Hazard' },
  { id: 'Zone E', name: 'Substation & High Voltage Room', riskIndex: 45, color: '#7000ff', activeWorkers: 3, primaryHazard: 'Electrical Arc Flash' },
  { id: 'Zone F', name: 'Material Storage Yard', riskIndex: 25, color: '#2ec4b6', activeWorkers: 5, primaryHazard: 'Forklift Movement' },
];
