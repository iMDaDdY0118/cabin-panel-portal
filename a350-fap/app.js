(() => {
  'use strict';

  const ACCESS_CODE_CONFIG = '350';
  const ACCESS_CODE_OTHER = '433';

  const DOCK_ROW1 = [
    { id: 'status', label: 'Cabin\nStatus' },
    { id: 'lights', label: 'Lights' },
    { id: 'temp', label: 'Temp' },
    { id: 'doors', label: 'Doors/\nSlides' },
    { id: 'water', label: 'Water/\nWaste' },
    { id: 'smoke', label: 'Smoke\nDetect' },
  ];

  const DOCK_ROW2 = [
    { id: 'windowDim', label: 'Window\nDim' },
    { id: 'humi', label: 'Humi' },
    { id: 'seat', label: 'Seat\nSettng' },
    { id: 'ifePower', label: 'IFE\nPower' },
    { id: 'galleyCool', label: 'Galley\nCool' },
    { id: 'sysinfo', label: 'System\nInfo' },
  ];

  const DOCK_CONFIG_ALL = [
    { id: 'fapSetup', label: 'FAP\nSet-up' },
    { id: 'levelAdjust', label: 'Level\nAdjust' },
    { id: 'layoutSelect', label: 'Layout\nSelect', only1L: true },
    { id: 'cabinProg', label: 'Cabin\nProg' },
    { id: 'swLoad', label: 'SW\nLoad', only1L: true },
    { id: 'videoSetUp', label: 'Video\nSet-up' },
    { id: 'lightsPA', label: 'Lights\nP&A' },
    { id: 'testDiag', label: 'Test\nDiag' },
  ];

  const MENU_DOCK = [
    { id: 'manuals', label: 'Manuals' },
    { id: 'mail', label: 'Mail' },
    { id: 'appsStatus', label: 'Apps Status' },
    { id: 'crewWifi', label: 'Crew WiFi' },
  ];

  // A350-900 288座客舱布局（严格对齐实拍 IMG_6493–6500）
  const SEAT_LAYOUT = [
    ...[1, 6, 7, 8, 9, 10, 11, 12, 15, 16].map((r) => ({ row: r, cols: ['A', 'D', 'H', 'L'] })),
    ...[25, 26, 27, 28].map((r) => ({ row: r, cols: ['A', 'C', 'D', 'F', 'G', 'H', 'J', 'L'] })),
    ...[31, 32, 33, 34, 35, 36, 37, 38, 39].map((r) => ({ row: r, cols: ['A', 'B', 'C', 'D', 'F', 'H', 'J', 'K', 'L'] })),
    { row: 61, cols: ['B', 'C', 'J', 'K'] },
    ...[62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75].map((r) => ({
      row: r,
      cols: ['A', 'B', 'C', 'D', 'F', 'H', 'J', 'K', 'L'],
    })),
    { row: 76, cols: ['B', 'C', 'D', 'F', 'H'] },
  ];
  const ALL_COLS = ['A', 'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
  const TOTAL_SEATS = SEAT_LAYOUT.reduce((sum, r) => sum + r.cols.length, 0);

  const DOOR_DEFS = [
    { id: '1L', x: 74, y: 54, w: 6, h: 17, tilt: 10, labelX: 25, labelY: 66 },
    { id: '1R', x: 104, y: 54, w: 6, h: 17, tilt: -10, labelX: 120, labelY: 66 },
    { id: '2L', x: 72, y: 128, w: 6, h: 19, tilt: 0, labelX: 25, labelY: 141 },
    { id: '2R', x: 106, y: 128, w: 6, h: 19, tilt: 0, labelX: 120, labelY: 141 },
    { id: '3L', x: 72, y: 280, w: 6, h: 19, tilt: 0, labelX: 25, labelY: 293 },
    { id: '3R', x: 106, y: 280, w: 6, h: 19, tilt: 0, labelX: 120, labelY: 293 },
    { id: '4L', x: 74, y: 354, w: 6, h: 17, tilt: -8, labelX: 25, labelY: 366 },
    { id: '4R', x: 104, y: 354, w: 6, h: 17, tilt: 8, labelX: 120, labelY: 366 },
  ];

  const state = {
    station: '1L', // '1L' | '2L'
    flightPhase: 'ground', // 'ground' | 'inflight'
    hardwareMode: 'cids', // 'cids' | 'menu'
    dockRow: 'row1', // 'row1' | 'row2' | 'config'
    dockExpanded: false,
    page: 'status',
    menuPage: 'appMenu', // 'appMenu' | 'manuals' | 'mail' | 'appsStatus' | 'crewWifi'
    soundEnabled: true,
    coverOpen: false,
    screenOff: false,
    lockSeconds: 0,
    configUnlocked: false,
    ifeUnlocked: false,

    // 灯光状态
    lights: {
      tab: 'Zones', // 'Entries' | 'Zones' | 'Rooms'
      nightMode: false,
      mainOn: true,
      rlOn: false,
      entireScenario: 'TTL',
      selectedEntry: 'Entry 4',
      entries: {
        'Entry 1': { mode: 'Bright', pct: 100 },
        'Entry 4': { mode: 'Bright', pct: 100 },
      },
      selectedZone: 'Business Class',
      zones: {
        'Business Class': { scenario: 'TTL', localScenario: null, pct: 32, timerTotal: 0, timerRemain: 0, timerState: 'idle' },
        'Premium Economy': { scenario: 'TTL', localScenario: null, pct: 32, timerTotal: 0, timerRemain: 0, timerState: 'idle' },
        'Economy Class': { scenario: 'TTL', localScenario: null, pct: 32, timerTotal: 0, timerRemain: 0, timerState: 'idle' },
      },
      selectedRoom: 'Door 2 Bar Area',
      rooms: {
        'Door 2 Bar Area': { scenario: 'TTL', localScenario: null, pct: 68, timerTotal: 0, timerRemain: 0, timerState: 'idle' },
        'ECO Galley': { scenario: 'Low Dim', mode: 'Low Dim', localScenario: null, pct: 47, timerTotal: 0, timerRemain: 0, timerState: 'idle' },
        'YC AFT Galley': { scenario: 'Low Dim', mode: 'Low Dim', localScenario: null, pct: 47, timerTotal: 0, timerRemain: 0, timerState: 'idle' },
      },
    },

    // 温度与加热器
    temp: {
      subpage: 'Temperature Selection', // 'Temperature Selection' | 'Heater Control'
      dropdownOpen: false,
      tab: 'Zones', // 'Zones' | 'Rooms' | 'Entries'
      selectedZone: 6, // index 0..6
      zones: [
        { name: 'Seat Rows 1-8', temp: 24.0, actualTemp: 24.0 },
        { name: 'Seat Rows 9-12', temp: 24.0, actualTemp: 24.0 },
        { name: 'Seat Rows 15-16', temp: 24.0, actualTemp: 24.0 },
        { name: 'Seat Rows 25-32', temp: 24.0, actualTemp: 24.0 },
        { name: 'Seat Rows 33-39', temp: 24.0, actualTemp: 24.0 },
        { name: 'Seat Rows 61-69', temp: 24.0, actualTemp: 24.0 },
        { name: 'Seat Rows 70-76', temp: 24.0, actualTemp: 24.0 },
      ],
      selectedRoom: 'CCRC',
      rooms: [
        { name: 'FCRC', temp: 23.0, actualTemp: 23.0, min: 15, max: 30 },
        { name: 'CCRC', temp: 23.0, actualTemp: 23.0, min: 15, max: 30 },
        { name: 'Aft Galley', temp: 0, actualTemp: 0, min: 0, max: 30 },
      ],
      entryPage: 0,
      selectedEntry: 0,
      entries: [
        { name: 'Floor Panel 1L', status: 'On', val: '2.0', isHeater: true },
        { name: 'Floor Panel 1R', status: 'On', val: '2.0', isHeater: true },
        { name: 'Floor Panel 2L', status: 'On', val: '2.0', isHeater: true },
        { name: 'Floor Panel 2R', status: 'On', val: '2.0', isHeater: true },
        { name: 'Floor Panel 3L', status: 'On', val: '2.0', isHeater: true },
        { name: 'Floor Panel 3R', status: 'On', val: '5.0', isHeater: true },
        { name: 'Floor Panel 4L', status: 'On', val: '3.5', isHeater: true },
        { name: 'Floor Panel 4R', status: 'On', val: '3.5', isHeater: true },
        { name: 'Heated Air Outlet Door 1', status: 'Off', val: 'Low', isOutlet: true },
        { name: 'Heated Air Outlet Door 2', status: 'Off', val: 'Low', isOutlet: true },
        { name: 'Heated Air Outlet Door 3', status: 'Off', val: '--', isOutlet: true },
      ],
      heaterRoomOn: true,
    },

    // 舱门三态: 'armed' | 'attention' | 'unlocked'
    doors: {
      '1L': 'armed', '1R': 'armed',
      '2L': 'armed', '2R': 'armed',
      '3L': 'armed', '3R': 'armed',
      '4L': 'armed', '4R': 'armed',
    },

    // 水与污物
    water: {
      autoFlush: false,
      wasteLeft: 1,
      wasteRight: 0,
      potablePct: 79,
      preSelectPct: 100,
    },

    // 舷窗调光
    windowDim: {
      selectedZone: 'Business Class',
      side: null,
      level: null,
      localControl: true,
    },

    // 加湿
    humi: {
      selected: 'FCRC',
      groups: { FCRC: true, CCRC: true },
    },

    // 座椅设置
    seat: {
      tab: 'Passenger Call', // 'Passenger Call' | 'Reading Light'
      page: 0,
      multiSelect: false,
      multiAnchor: null,
      inhibited: new Set(),
      readingText: '',
      chimeInhibit: { FC: false, BC: false, PC: false, YC: false },
    },

    // IFE 电源
    ife: {
      subpage: 'Seat Power', // 'Seat Power' | 'IFE Monuments'
      dropdownOpen: false,
      tab: 'Overview', // 'Overview' | 'Forward' | 'Middle' | 'Aft'
      zonePower: { Forward: true, Middle: true, Aft: true, Monuments: true },
      monuments: {
        'IFE HEADEND': true,
        CONNECTIVITY: true,
        'RCC PRIM': true,
        'RCC SEC': true,
        FCRC: true,
      },
    },

    // 厨房制冷（严格对齐实拍 IMG_6509 / IMG_6510 与 1–4 号门位置关系）
    galley: {
      page: 0,
      selected: 0,
      units: [
        { name: 'G1F-ACU', on: false, set: 4.0, actual: 12.0, x: 92, y: 51 },
        { name: 'G1A-ACU', on: true, set: 4.0, actual: 5.0, x: 92, y: 63 },
        { name: 'G2F-ACU', on: true, set: 4.0, actual: 3.0, x: 92, y: 132 },
        { name: 'B2A-LH ACU', on: true, set: 4.0, actual: 3.0, x: 92, y: 143 },
        { name: 'B2A-RH ACU', on: false, set: 4.0, actual: 4.0, x: 92, y: 279 },
        { name: 'G3A-ACU', on: true, set: 4.0, actual: 3.5, x: 92, y: 290 },
        { name: 'G4F-ACU', on: true, set: 4.0, actual: 3.5, x: 92, y: 361 },
        { name: 'G4AL-ACU', on: true, set: 4.0, actual: 3.0, x: 87, y: 389 },
        { name: 'G4AR-ACU', on: true, set: 4.0, actual: 3.5, x: 97, y: 389 },
      ],
    },

    sysinfoTab: 'CIDS Internals',

    // FAP Set-up
    setup: {
      brightness: 80,
      loudspeaker: 80,
      headphone: 80,
      touchClick: true,
    },

    // Level Adjust
    level: {
      tab: 'Zones',
      page: 0,
      selected: 0,
      zones: [
        { name: 'First Class', ann: -2, chime: 0 },
        { name: 'Business Class', ann: -2, chime: 0 },
        { name: 'Premium Economy', ann: -2, chime: 0 },
        { name: 'Economy Class', ann: -2, chime: 0 },
      ],
      entries: [
        { name: 'Entry 1', ann: -2, chime: 0 },
        { name: 'Entry 2', ann: -2, chime: 0 },
        { name: 'Entry 3', ann: -2, chime: 0 },
        { name: 'Entry 4', ann: -2, chime: 0 },
      ],
      rooms: [
        { name: 'FCRC', ann: -2, chime: 0 },
        { name: 'CCRC', ann: -2, chime: 0 },
      ],
      lavs: [
        'Lav 11', 'Lav 36', 'Lav 37', 'Lav 53', 'Lav 54', 'Lav 74', 'Lav 83', 'Lav 84',
      ].map((name) => ({ name, ann: 0, chime: 0 })),
    },

    layoutTab: 'CIDS',
    cabinProgTab: 'Zone Programming',
    cabinProgSelected: 0,
    cabinProgBoundaries: [
      { top: 'First Class', topSr: 1, bot: 'Business Class', botSr: 6, min: 1, max: 16 },
      { top: 'Business Class', topSr: 16, bot: 'Premium Economy', botSr: 25, min: 6, max: 28 },
      { top: 'Premium Economy', topSr: 28, bot: 'Economy Class', botSr: 31, min: 25, max: 76 },
    ],

    video: {
      preview: true,
      loading: false,
      brightness: 0,
    },

    lightsPA: {
      subpage: 'Cabin Illumination',
      dropdownOpen: false,
      tab: 'Assignment',
      autoTab: 'Passenger Signs',
      modifiedCount: 0,
      dirty: false,
      filter: { areaType: null, controlMode: null, controlState: null, template: null, lightGroup: null, dayNight: null },
      assignPage: 0,
      assignMulti: false,
      assignSelected: [0],
      modPage: 0,
      modSelected: 0,
      livePlay: false,
      autoPage: 0,
      autoMulti: false,
      autoSelected: [0],
      templates: [
        { id: 'F4000-100%', name: 'F4000-100%', kind: 'Discrete', y: 510, ca: 89, cb: 201, fadeSec: 5.0, usage: 79 },
        { id: 'F4000-50%', name: 'F4000-50%', kind: 'Discrete', y: 459, ca: 89, cb: 201, fadeSec: 5.0, usage: 7 },
        { id: 'F4000-10%', name: 'F4000-10%', kind: 'Discrete', y: 340, ca: 89, cb: 201, fadeSec: 5.0, usage: 2 },
        { id: 'F4000-2,5%', name: 'F4000-2,5%', kind: 'Discrete', y: 240, ca: 89, cb: 201, fadeSec: 5.0, usage: 6 },
        { id: 'F4000-off', name: 'F4000-off', kind: 'Discrete', y: 0, ca: 89, cb: 201, fadeSec: 5.0, usage: 46 },
        { id: 'CopiDim', name: 'CopiDim', kind: 'Discrete', y: 240, ca: 89, cb: 201, fadeSec: 1.0, usage: 0 },
        { id: 'Emergency', name: 'Emergency', kind: 'Discrete', y: 510, ca: 89, cb: 201, fadeSec: 2.0, usage: 45 },
        { id: 'CL - Closed', name: 'CL - Closed', kind: 'Discrete', y: 485, ca: 58, cb: 232, fadeSec: 1.0, usage: 18 },
        { id: 'Lav 53 Day', name: 'Lav 53 Day', kind: 'Scenario', y: 510, ca: 89, cb: 201, fadeSec: 2.1, usage: 1 },
        { id: 'Lav 53 Night', name: 'Lav 53 Night', kind: 'Scenario', y: 340, ca: 89, cb: 201, fadeSec: 2.1, usage: 1 },
        { id: 'Lav 54 Day', name: 'Lav 54 Day', kind: 'Scenario', y: 510, ca: 89, cb: 201, fadeSec: 2.1, usage: 1 },
        { id: 'Lav 54 Night', name: 'Lav 54 Night', kind: 'Scenario', y: 340, ca: 89, cb: 201, fadeSec: 2.1, usage: 1 },
      ],
      assignments: [
        { id: 0, areaType: 'Zones', areaName: 'First Class', mode: 'Scenario Control', stateName: 'Bright', group: 'Light Group 1', dayNight: 'Day', templateId: 'F4000-100%' },
        { id: 1, areaType: 'Zones', areaName: 'First Class', mode: 'Scenario Control', stateName: 'OFF', group: 'Light Group 1', dayNight: 'Day', templateId: 'F4000-off' },
        { id: 2, areaType: 'Zones', areaName: 'First Class', mode: 'Scenario Control', stateName: 'Excessive Altitude State', group: 'Light Group 1', dayNight: 'Day', templateId: 'Emergency' },
        { id: 3, areaType: 'Zones', areaName: 'First Class', mode: 'Scenario Control', stateName: 'Low Air Flow', group: 'Light Group 1', dayNight: 'Day', templateId: null, customY: 510, colDisabled: true, fadeSec: 20.001 },
        { id: 4, areaType: 'Zones', areaName: 'First Class', mode: 'Scenario Control', stateName: 'Smoke', group: 'Light Group 1', dayNight: 'Day', templateId: null, customY: 510, colDisabled: true, fadeSec: 20.001 },
        { id: 5, areaType: 'Zones', areaName: 'First Class', mode: 'Scenario Control', stateName: 'Main On', group: '', dayNight: 'Day', labelOnly: 'BRT' },
        { id: 6, areaType: 'Lavatory', areaName: 'Lav 84', mode: 'Lavatory Control', stateName: 'Door Closed & Unlocked', group: 'Light Group 3', dayNight: 'Day', templateId: 'CL - Closed' },
        { id: 7, areaType: 'Lavatory', areaName: 'Lav 84', mode: 'Lavatory Control', stateName: 'Door Closed & Unlocked', group: 'Light Group 3', dayNight: 'Night', templateId: 'CL - Closed' },
        { id: 8, areaType: 'Lavatory', areaName: 'Lav 84', mode: 'Lavatory Control', stateName: 'Maintenance', group: 'Light Group 3', dayNight: 'Day', templateId: 'F4000-100%' },
        { id: 9, areaType: 'Lavatory', areaName: 'Lav 84', mode: 'Lavatory Control', stateName: 'Hundred Percent Switch', group: 'Light Group 3', dayNight: 'Day', templateId: 'F4000-100%' },
        { id: 10, areaType: 'Lavatory', areaName: 'Lav 84', mode: 'Lavatory Control', stateName: 'Excessive Altitude State', group: 'Light Group 3', dayNight: 'Night', templateId: 'Emergency' },
        { id: 11, areaType: 'Lavatory', areaName: 'Lav 84', mode: 'Lavatory Control', stateName: 'Smoke', group: 'Light Group 3', dayNight: 'Night', templateId: 'Emergency' },
      ],
      autoDimming: {
        'Passenger Signs': [
          { group: 'Zones', name: 'First Class', minLevel: 40, threshold: 30 },
          { group: 'Zones', name: 'Premium Economy', minLevel: 40, threshold: 30 },
          { group: 'Zones', name: 'Economy Class', minLevel: 40, threshold: 30 },
          { group: 'Zones', name: 'Business Class', minLevel: 40, threshold: 30 },
          { group: 'Rooms', name: 'Entry 1', minLevel: 0, threshold: 0 },
          { group: 'Rooms', name: 'FCRC', minLevel: 5, threshold: 0 },
          { group: 'Rooms', name: 'CCRC', minLevel: 5, threshold: 0 },
          { group: 'Rooms', name: 'Entry 2', minLevel: 0, threshold: 0 },
          { group: 'Rooms', name: 'Entry 3', minLevel: 0, threshold: 0 },
          { group: 'Rooms', name: 'Entry 4', minLevel: 0, threshold: 0 },
        ],
        'Decor Lights': [],
        'Reading Lights': [
          { group: 'Zones', name: 'First Class', minLevel: 85, threshold: 30, hysteresis: 10, fadeSec: 120 },
          { group: 'Zones', name: 'Business Class', minLevel: 85, threshold: 30, hysteresis: 10, fadeSec: 120 },
          { group: 'Zones', name: 'Premium Economy', minLevel: 92, threshold: 30, hysteresis: 10, fadeSec: 120 },
          { group: 'Zones', name: 'Economy Class', minLevel: 92, threshold: 30, hysteresis: 10, fadeSec: 120 },
          { group: 'Rooms', name: 'Entry 1', minLevel: 80, threshold: 0, hysteresis: 0, fadeSec: 120 },
          { group: 'Rooms', name: 'Entry 2', minLevel: 80, threshold: 0, hysteresis: 0, fadeSec: 120 },
          { group: 'Rooms', name: 'Entry 3', minLevel: 80, threshold: 0, hysteresis: 0, fadeSec: 120 },
          { group: 'Rooms', name: 'Entry 4', minLevel: 80, threshold: 0, hysteresis: 0, fadeSec: 120 },
          { group: 'Rooms', name: 'FCRC', minLevel: 30, threshold: 0, hysteresis: 0, fadeSec: 120 },
          { group: 'Rooms', name: 'CCRC', minLevel: 30, threshold: 0, hysteresis: 0, fadeSec: 120 },
          { group: 'Rooms', name: 'YC AFT Galley', minLevel: 0, threshold: 0, hysteresis: 0, fadeSec: 120 },
        ],
      },
    },

    // MENU 模式状态
    menu: {
      wifiOn: true,
      wifiRestarting: false,
      telemedicineOk: true,
      manualsRestarting: false,
      mailRestarting: false,
    },

    // 故障与硬键
    faults: {
      smoke: false,
      water: true,
      galley: true,
      heater: true,
      evac: false,
    },
    hardkeys: {
      emer: false,
      pedPower: true,
      lavMaint: false,
      paxSys: true,
    },

    // 弹窗状态
    modal: null,
    authBuffer: '',
    logs: [],
  };

  // ==================== DOM 引用（全部空值保护） ====================
  const el = {
    lcdSurface: document.getElementById('lcd-surface'),
    lcdContent: document.getElementById('lcd-content'),
    lcdModalLayer: document.getElementById('lcd-modal-layer'),
    lcdAlertBanner: document.getElementById('lcd-alert-banner'),
    lcdToast: document.getElementById('lcd-toast'),
    screenOffMask: document.getElementById('screen-off-mask'),
    screenLockMask: document.getElementById('screen-lock-mask'),
    lockProgressFill: document.getElementById('lock-progress-fill'),
    lockElapsed: document.getElementById('lock-elapsed'),
    btnHwCids: document.getElementById('btn-hw-cids'),
    btnHwMenu: document.getElementById('btn-hw-menu'),
    hkEmer: document.getElementById('hk-emer'),
    coverClosedTrigger: document.getElementById('cover-closed-trigger'),
    coverCloseBar: document.getElementById('cover-close-bar'),
    panelSwitcher: document.getElementById('panel-switcher'),
    btnSound: document.getElementById('btn-sound'),
    btnGuide: document.getElementById('btn-guide'),
    btnCloseGuide: document.getElementById('btn-close-guide'),
    guideModalOverlay: document.getElementById('guide-modal-overlay'),
    btnInstructor: document.getElementById('btn-instructor'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    instructorDrawer: document.getElementById('instructor-drawer'),
    btnPhaseGround: document.getElementById('btn-phase-ground'),
    btnPhaseInflight: document.getElementById('btn-phase-inflight'),
    btnToggleConfigAuth: document.getElementById('btn-toggle-config-auth'),
    btnResetAll: document.getElementById('btn-reset-all'),
    doorToggleGrid: document.getElementById('door-toggle-grid'),
    faultSmoke: document.getElementById('fault-smoke'),
    faultWater: document.getElementById('fault-water'),
    faultGalley: document.getElementById('fault-galley'),
    faultHeater: document.getElementById('fault-heater'),
    faultEvac: document.getElementById('fault-evac'),
    faultClearAll: document.getElementById('fault-clear-all'),
    badgeSmoke: document.getElementById('badge-smoke'),
    badgeWater: document.getElementById('badge-water'),
    badgeGalley: document.getElementById('badge-galley'),
    badgeHeater: document.getElementById('badge-heater'),
    badgeEvac: document.getElementById('badge-evac'),
    actionLog: document.getElementById('action-log'),
    btnClearLog: document.getElementById('btn-clear-log'),
  };

  // ==================== 音频引擎 (复用 A330/A320 无缝循环 evac.wav) ====================
  let audioCtx = null;
  let evacRawBytes = null;
  let evacBuffer = null;
  let evacSource = null;
  let evacStarting = false;
  let evacFallbackTimer = null;
  let lockTimer = null;
  let toastTimer = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function volumeScale() {
    return Math.max(0.25, state.setup.loudspeaker / 80);
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.06, delay = 0) {
    if (!state.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal * volumeScale(), now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function playTouchBeep() {
    if (!state.setup.touchClick) return;
    playTone(960, 0.045, 'sine', 0.06);
  }

  function playHardkeyClick() {
    playTone(220, 0.04, 'triangle', 0.12);
    playTone(115, 0.05, 'sine', 0.09, 0.015);
  }

  function playCoverSound() {
    playTone(340, 0.06, 'triangle', 0.08);
    playTone(520, 0.05, 'sine', 0.05, 0.03);
  }

  function playCabinChime() {
    playTone(880, 0.24, 'sine', 0.12, 0);
    playTone(659.25, 0.34, 'sine', 0.1, 0.2);
  }

  function probeDefaultEvacAudio() {
    if (evacRawBytes) return Promise.resolve(evacRawBytes);
    return fetch('./assets/evac.wav', { cache: 'no-store' })
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP ' + res.status))))
      .then((buf) => {
        evacRawBytes = buf;
        return buf;
      })
      .catch(() =>
        fetch('/api/has-evac-audio', { cache: 'no-store' })
          .then((r) => r.json())
          .then((d) => (d && d.url ? fetch('./' + d.url, { cache: 'no-store' }) : null))
          .then((r) => (r && r.ok ? r.arrayBuffer() : null))
          .then((buf) => {
            if (buf) evacRawBytes = buf;
            return buf;
          })
          .catch(() => null)
      );
  }

  function stopEvacLoop() {
    evacStarting = false;
    if (evacFallbackTimer) {
      clearInterval(evacFallbackTimer);
      evacFallbackTimer = null;
    }
    if (evacSource) {
      try {
        evacSource.stop();
        evacSource.disconnect();
      } catch (_) {}
      evacSource = null;
    }
  }

  function startFallbackEvacBeep() {
    if (evacFallbackTimer || !state.faults.evac || !state.soundEnabled) return;
    const pulse = () => {
      if (!state.faults.evac || !state.soundEnabled) return;
      playTone(2550, 0.14, 'square', 0.11, 0);
      playTone(2550, 0.14, 'square', 0.11, 0.2);
    };
    pulse();
    evacFallbackTimer = setInterval(pulse, 520);
  }

  async function syncAlarmLoop() {
    if (!state.faults.evac || !state.soundEnabled) {
      stopEvacLoop();
      return;
    }
    if (evacSource || evacStarting) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    evacStarting = true;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (!evacBuffer) {
        if (!evacRawBytes) await probeDefaultEvacAudio();
        if (evacRawBytes) {
          try {
            evacBuffer = await ctx.decodeAudioData(evacRawBytes.slice(0));
          } catch (_) {
            evacBuffer = null;
          }
        }
      }
      if (!state.faults.evac || !state.soundEnabled || evacSource) return;
      if (evacBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = evacBuffer;
        src.loop = true;
        src.loopStart = 0;
        src.loopEnd = evacBuffer.duration;
        src.onended = () => {
          if (evacSource === src) evacSource = null;
        };
        src.connect(ctx.destination);
        src.start(0);
        evacSource = src;
      } else {
        startFallbackEvacBeep();
      }
    } finally {
      evacStarting = false;
    }
  }

  // ==================== 工具函数 ====================
  function addLog(msg) {
    const t = new Date().toTimeString().slice(0, 8);
    state.logs.unshift(`${t} · ${msg}`);
    if (state.logs.length > 60) state.logs.length = 60;
    if (el.actionLog) {
      el.actionLog.innerHTML = state.logs.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
    }
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function showToast(msg, ms = 2200) {
    if (!el.lcdToast) return;
    el.lcdToast.textContent = msg;
    el.lcdToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el.lcdToast) el.lcdToast.classList.add('hidden');
    }, ms);
  }

  function hasAnyCaution() {
    const anyDoorIssue = Object.values(state.doors).some((v) => v !== 'armed');
    return (
      state.faults.smoke ||
      state.faults.water ||
      state.faults.galley ||
      state.faults.heater ||
      state.faults.evac ||
      anyDoorIssue
    );
  }

  function getActiveDockItems() {
    if (state.dockRow === 'row1') return DOCK_ROW1;
    if (state.dockRow === 'row2') return DOCK_ROW2;
    return DOCK_CONFIG_ALL.filter((item) => !(state.station === '2L' && item.only1L));
  }

  function getDockBrandText() {
    return state.dockRow === 'config' ? 'CIDS Configuration' : 'CIDS';
  }

  function isInFlightRestricted(pageId) {
    return state.flightPhase === 'inflight' && ['layoutSelect', 'videoSetUp', 'lightsPA'].includes(pageId);
  }

  function requiresConfigAuth(pageId) {
    return ['levelAdjust', 'layoutSelect', 'cabinProg', 'swLoad', 'videoSetUp', 'lightsPA', 'testDiag'].includes(pageId);
  }

  function formatInhibitedSeats() {
    if (state.seat.inhibited.size === 0) return '';
    const byRow = new Map();
    for (const key of state.seat.inhibited) {
      const m = key.match(/^(\d+)([A-Z])$/);
      if (!m) continue;
      const row = Number(m[1]);
      const col = m[2];
      if (!byRow.has(row)) byRow.set(row, new Set());
      byRow.get(row).add(col);
    }
    const rows = Array.from(byRow.keys()).sort((a, b) => a - b);
    const parts = [];
    for (const row of rows) {
      const rowDef = SEAT_LAYOUT.find((r) => r.row === row);
      const validCols = rowDef ? rowDef.cols : ALL_COLS;
      const selectedSet = byRow.get(row);
      const ordered = validCols.filter((c) => selectedSet.has(c));
      let i = 0;
      while (i < ordered.length) {
        const startIdx = validCols.indexOf(ordered[i]);
        let j = i;
        while (
          j + 1 < ordered.length &&
          validCols.indexOf(ordered[j + 1]) === validCols.indexOf(ordered[j]) + 1
        ) {
          j += 1;
        }
        if (j > i) {
          parts.push(`${row}${ordered[i]}-${ordered[j]}`);
        } else {
          parts.push(`${row}${ordered[i]}`);
        }
        i = j + 1;
      }
    }
    return parts.join(', ');
  }

  // ==================== 纯矢量小图标与通用组件 ====================
  function svgDoubleTri(dir) {
    if (dir === 'up') {
      return '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><polygon points="12,4 5,11 19,11"/><polygon points="12,12 5,19 19,19"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><polygon points="5,5 19,5 12,12"/><polygon points="5,13 19,13 12,20"/></svg>';
  }

  function svgSingleTri(dir) {
    if (dir === 'up') {
      return '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><polygon points="12,6 5,17 19,17"/></svg>';
    }
    if (dir === 'left') {
      return '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><polygon points="6,12 17,5 17,19"/></svg>';
    }
    if (dir === 'right') {
      return '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><polygon points="18,12 7,5 7,19"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><polygon points="5,7 19,7 12,18"/></svg>';
  }

  function svgKeyboardIcon() {
    return `<svg viewBox="0 0 36 24" class="kbd-icon-svg" aria-hidden="true">
      <rect x="2" y="4" width="32" height="17" rx="1.5" fill="none" stroke="#ffffff" stroke-width="1.6"/>
      <rect x="5" y="7" width="3" height="2.6" fill="#ffffff"/><rect x="9.5" y="7" width="3" height="2.6" fill="#ffffff"/>
      <rect x="14" y="7" width="3" height="2.6" fill="#ffffff"/><rect x="18.5" y="7" width="3" height="2.6" fill="#ffffff"/>
      <rect x="23" y="7" width="3" height="2.6" fill="#ffffff"/><rect x="27.5" y="7" width="3.5" height="2.6" fill="#ffffff"/>
      <rect x="5" y="11" width="3.5" height="2.6" fill="#ffffff"/><rect x="10" y="11" width="3" height="2.6" fill="#ffffff"/>
      <rect x="14.5" y="11" width="3" height="2.6" fill="#ffffff"/><rect x="19" y="11" width="3" height="2.6" fill="#ffffff"/>
      <rect x="23.5" y="11" width="3" height="2.6" fill="#ffffff"/><rect x="28" y="11" width="3" height="2.6" fill="#ffffff"/>
      <rect x="5" y="15.2" width="4" height="2.6" fill="#ffffff"/><rect x="10.5" y="15.2" width="15" height="2.6" fill="#ffffff"/>
      <rect x="27" y="15.2" width="4" height="2.6" fill="#ffffff"/>
    </svg>`;
  }

  function renderScrollRail(opts = {}) {
    const {
      upAttr = '',
      downAttr = '',
      upDisabled = true,
      downDisabled = true,
      showThumb = false,
      thumbTop = 0,
      thumbHeight = 35,
      single = false,
      narrow = false,
    } = opts;
    const upIcon = single ? svgSingleTri('up') : svgDoubleTri('up');
    const downIcon = single ? svgSingleTri('down') : svgDoubleTri('down');
    const cls = narrow ? 'scroll-rail narrow' : 'scroll-rail';
    return `
      <div class="${cls}">
        <div class="scroll-track">
          ${showThumb ? `<div class="scroll-thumb" style="top:${thumbTop}%;height:${thumbHeight}%;"></div>` : ''}
        </div>
        <button class="a350-btn a350-arrow-btn no-notch" ${upDisabled ? 'disabled' : ''} ${upAttr} type="button">${upIcon}</button>
        <button class="a350-btn a350-arrow-btn no-notch" ${downDisabled ? 'disabled' : ''} ${downAttr} type="button">${downIcon}</button>
      </div>
    `;
  }

  function renderSummaryBox(head, bodyHtml, opts = {}) {
    const { isInfo = false, style = '', showRail = true, doubleArrow = false, horizontalRail = false } = opts;
    const upIcon = doubleArrow ? svgDoubleTri('up') : svgSingleTri('up');
    const downIcon = doubleArrow ? svgDoubleTri('down') : svgSingleTri('down');
    const railHtml = !showRail
      ? ''
      : horizontalRail
      ? `<div class="summary-scroll-rail horizontal-split">
           <div class="scroll-track" style="width:2.0cqw;flex:none;"></div>
           <div style="display:flex;flex-direction:column;gap:0.45cqh;flex:1;">
             <button class="a350-btn no-notch" style="flex:1;width:100%;padding:0;" disabled type="button">${upIcon}</button>
             <button class="a350-btn no-notch" style="flex:1;width:100%;padding:0;" disabled type="button">${downIcon}</button>
           </div>
         </div>`
      : `<div class="summary-scroll-rail">
           <div class="scroll-track"></div>
           <button class="a350-btn sq-btn-sm no-notch" style="width:100%;height:6.4cqh;" disabled type="button">${upIcon}</button>
           <button class="a350-btn sq-btn-sm no-notch" style="width:100%;height:6.4cqh;" disabled type="button">${downIcon}</button>
         </div>`;
    return `
      <div class="summary-box ${isInfo ? 'info' : ''}" style="${style}">
        <div class="summary-box-head">${head}</div>
        <div class="summary-box-content">
          <div class="summary-box-body">${bodyHtml}</div>
          ${railHtml}
        </div>
      </div>
    `;
  }

  function renderGaugeBox(valLabel, fillPct, fillCls = '', plusAttr = '', minusAttr = '') {
    return `
      <div class="v-gauge-group">
        <div class="v-gauge-track">
          <div class="v-gauge-val">${valLabel}</div>
          <div class="v-gauge-inner-groove">
            <div class="v-gauge-fill ${fillCls}" style="height:${Math.max(0, Math.min(100, fillPct))}%;"></div>
          </div>
        </div>
        <div class="v-gauge-btns">
          <button class="a350-btn a350-arrow-btn no-notch" ${plusAttr} type="button">+</button>
          <button class="a350-btn a350-arrow-btn no-notch" ${minusAttr} type="button">−</button>
        </div>
      </div>
    `;
  }

  // ==================== A350 机身矢量 SVG 生成器 (1:1 实机修长比例) ====================
  function buildFuselageSvg(mode) {
    const uid = 'f_' + mode;
    // 统一中心 cx = 92, 纵跨 y = 4 .. 439 (高 435)，标准裁切视口 32..152 (120×440, 0.273 宽高比)
    const fuselageBodyPath =
      'M 92 4 C 102 4, 110 42, 111 82 L 111 338 C 111 364, 106 382, 99 398 L 130 434 L 130 439 L 54 439 L 54 434 L 85 398 C 78 382, 73 364, 73 338 L 73 82 C 74 42, 82 4, 92 4 Z';
    const wingLeftPath = 'M 73 152 L 38 198 L 38 274 L 73 274 Z';
    const wingRightPath = 'M 111 152 L 146 198 L 146 274 L 111 274 Z';

    const subtleDoors = DOOR_DEFS.map((d) => {
      const cx = d.x + d.w / 2;
      const cy = d.y + d.h / 2;
      return `<g transform="rotate(${d.tilt} ${cx} ${cy})"><rect x="${d.x}" y="${d.y}" width="${d.w - 0.8}" height="${d.h}" fill="none" stroke="rgba(168, 210, 255, 0.52)" stroke-width="0.85"/></g>`;
    }).join('');

    let inner = '';
    if (mode === 'lights' || mode === 'statusLights') {
      const main = state.lights.mainOn;
      const e1 = main ? '#ffec2b' : '#2d4c84';
      const e4 = main ? '#ffec2b' : '#2d4c84';
      const cream = main ? '#eff1e0' : '#2d4c84';
      const sel = mode === 'lights' ? state.lights.tab : '';
      const bcSel = sel === 'Zones' && state.lights.selectedZone === 'Business Class';
      const pcSel = sel === 'Zones' && state.lights.selectedZone === 'Premium Economy';
      const ycSel = sel === 'Zones' && state.lights.selectedZone === 'Economy Class';
      const hlBox = (y, h) => `<rect x="78" y="${y}" width="28" height="${h}" fill="none" stroke="#c7eb1f" stroke-width="1.5"/>`;
      // 1:1 对齐实拍 IMG_6468 / IMG_6470 与 1L–4R 机门对应关系：
      // Entry 1 位于 1 号门 (54..65)；Door 2 Bar Area 位于 2 号门 (128..141)；
      // Door 3 横条位于 3 号门 (280..292)；Entry 4 位于 4 号门 (357..370)
      inner = subtleDoors + `
        <rect x="81" y="54" width="22" height="11" fill="${e1}" stroke="#122854" stroke-width="0.9"/>
        ${sel === 'Entries' && state.lights.selectedEntry === 'Entry 1' ? hlBox(52, 15) : ''}
        <rect x="81" y="67" width="22" height="22" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        <text x="92" y="80" text-anchor="middle" font-size="8.5" font-weight="700" fill="#10203e">BC</text>
        ${bcSel ? hlBox(65.5, 25) : ''}
        <rect x="81" y="91" width="22" height="5" fill="${cream}" stroke="#122854" stroke-width="0.8"/>
        ${bcSel ? hlBox(89.8, 7.4) : ''}
        <rect x="81" y="98" width="22" height="10" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        <text x="92" y="106" text-anchor="middle" font-size="7.8" font-weight="700" fill="#10203e">PC</text>
        ${pcSel ? hlBox(96.5, 13) : ''}
        <rect x="81" y="110" width="22" height="16" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        <text x="92" y="121" text-anchor="middle" font-size="8.2" font-weight="700" fill="#10203e">YC</text>
        ${ycSel ? hlBox(108.5, 19) : ''}
        <rect x="81" y="128" width="22" height="13" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        ${sel === 'Rooms' && state.lights.selectedRoom === 'Door 2 Bar Area' ? hlBox(126.5, 16) : ''}
        <rect x="81" y="144" width="22" height="55" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        <text x="92" y="155" text-anchor="middle" font-size="8.2" font-weight="700" fill="#10203e">YC</text>
        ${ycSel ? hlBox(142.5, 58) : ''}
        <rect x="81" y="201" width="22" height="76" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        <text x="92" y="213" text-anchor="middle" font-size="8.2" font-weight="700" fill="#10203e">YC</text>
        ${ycSel ? hlBox(199.5, 79) : ''}
        <rect x="81" y="280" width="22" height="12" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        ${sel === 'Rooms' && state.lights.selectedRoom === 'ECO Galley' ? hlBox(278.5, 15) : ''}
        <rect x="81" y="295" width="22" height="59" fill="${cream}" stroke="#122854" stroke-width="0.9"/>
        ${ycSel ? hlBox(293.5, 62) : ''}
        <rect x="81" y="357" width="22" height="13" fill="${e4}" stroke="#122854" stroke-width="0.9"/>
        ${(sel === 'Entries' && state.lights.selectedEntry === 'Entry 4') || (sel === 'Rooms' && state.lights.selectedRoom === 'YC AFT Galley') ? hlBox(355, 17) : ''}
      `;
    } else if (mode === 'tempZones' || mode === 'statusTemp') {
      // 1:1 对齐实拍 IMG_6476：Zone 1 顶齐 1 号门 (56)，Zone 2 下半含 2 号门，Zone 5 底齐 3 号门顶 (281)，Zone 7 底齐 4 号门底 (370)
      const yStarts = [56, 105, 150, 194, 238, 282, 326];
      const hs = [48, 44, 43, 43, 43, 43, 44];
      inner =
        subtleDoors +
        yStarts
          .map((y, idx) => {
            const h = hs[idx];
            const t = state.temp.zones[idx].actualTemp.toFixed(1);
            const sel = mode === 'tempZones' && state.temp.selectedZone === idx;
            return `
              <rect x="82" y="${y}" width="20" height="${h}" fill="#c6e5ff" stroke="#183f84" stroke-width="0.9"/>
              <text x="92" y="${y + 11.5}" text-anchor="middle" font-size="8.4" font-weight="700" fill="#0d2148" data-fuse-zone="${idx}">${t}</text>
              ${sel ? `<rect x="77" y="${y - 2}" width="30" height="${h + 4}" fill="none" stroke="#e4fb72" stroke-width="1.5"/>` : ''}
            `;
          })
          .join('') +
        `<text x="92" y="427" text-anchor="middle" font-size="10.5" font-weight="700" fill="#e8f2ff">°C</text>`;
    } else if (mode === 'tempRooms' || mode === 'tempEntries') {
      const fcrc = state.temp.rooms[0].actualTemp.toFixed(1);
      const ccrc = state.temp.rooms[1].actualTemp.toFixed(1);
      const galley = state.temp.rooms[2].actualTemp === 0 ? '0' : state.temp.rooms[2].actualTemp.toFixed(1);
      const heaterFault = state.faults.heater;
      const highlightFwd = mode === 'tempEntries' && state.temp.selectedEntry <= 1;
      // 1:1 对齐实拍 IMG_6478 / IMG_6480：
      // FCRC 在 1 号门间 (55..78)；2 号门上下缘各一对 (117 / 143)；
      // 3 号门上缘白点 (266)、下缘橙色 Heater 故障点 (294)；CCRC (322..344)；Aft Galley 在 4 号门间 (353..374)
      inner =
        subtleDoors +
        `
        <rect x="84" y="47" width="5.5" height="5.5" fill="#ffffff"/><rect x="94.5" y="47" width="5.5" height="5.5" fill="#ffffff"/>
        <rect x="82" y="55" width="20" height="23" fill="#c6e5ff" stroke="#183f84" stroke-width="0.9"/>
        <text x="92" y="67" text-anchor="middle" font-size="8.2" font-weight="700" fill="#0d2148" data-fuse-room="FCRC">${fcrc}</text>
        <rect x="75" y="72" width="6" height="6" fill="#ffffff" stroke="${highlightFwd ? '#c7eb1f' : 'none'}" stroke-width="1.5"/>
        <rect x="103" y="72" width="6" height="6" fill="#ffffff" stroke="${highlightFwd ? '#c7eb1f' : 'none'}" stroke-width="1.5"/>
        <rect x="76" y="117" width="6" height="6" fill="#ffffff"/><rect x="102" y="117" width="6" height="6" fill="#ffffff"/>
        <rect x="76" y="143" width="6" height="6" fill="#ffffff"/><rect x="102" y="143" width="6" height="6" fill="#ffffff"/>
        <rect x="76" y="266" width="6" height="6" fill="#ffffff"/><rect x="102" y="266" width="6" height="6" fill="#ffffff"/>
        <rect x="76" y="294" width="6" height="6" fill="${heaterFault ? '#f29307' : '#ffffff'}"/>
        <rect x="102" y="294" width="6" height="6" fill="${heaterFault ? '#f29307' : '#ffffff'}"/>
        ${heaterFault ? `
          <rect x="16" y="290" width="52" height="14" fill="#f29307"/>
          <text x="42" y="300" text-anchor="middle" font-size="9.5" font-weight="700" fill="#140b00">Heater</text>
          <rect x="116" y="290" width="52" height="14" fill="#f29307"/>
          <text x="142" y="300" text-anchor="middle" font-size="9.5" font-weight="700" fill="#140b00">Heater</text>
        ` : ''}
        <rect x="82" y="322" width="20" height="22" fill="#c6e5ff" stroke="#183f84" stroke-width="0.9"/>
        <text x="92" y="334" text-anchor="middle" font-size="8.2" font-weight="700" fill="#0d2148" data-fuse-room="CCRC">${ccrc}</text>
        <rect x="82" y="353" width="20" height="21" fill="#c6e5ff" stroke="#183f84" stroke-width="0.9"/>
        <text x="92" y="365" text-anchor="middle" font-size="8.2" font-weight="700" fill="#0d2148" data-fuse-room="Aft Galley">${galley}</text>
        <rect x="75" y="354" width="5.5" height="5.5" fill="#ffffff"/><rect x="103.5" y="354" width="5.5" height="5.5" fill="#ffffff"/>
        <text x="92" y="427" text-anchor="middle" font-size="10.5" font-weight="700" fill="#e8f2ff">°C</text>
      `;
    } else if (mode === 'doors' || mode === 'statusDoors') {
      const showLabels = mode === 'doors';
      inner = DOOR_DEFS.map((d) => {
        const st = state.doors[d.id];
        const fill = st === 'armed' ? '#c7eb1f' : st === 'attention' ? '#f29307' : '#ff2d20';
        const cx = d.x + d.w / 2;
        const cy = d.y + d.h / 2;
        return `
          <g transform="rotate(${d.tilt} ${cx} ${cy})">
            <rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" fill="${fill}" stroke="#102552" stroke-width="0.8"/>
            ${st === 'unlocked' ? `<rect x="${d.x - 3}" y="${d.y + 4}" width="${d.w}" height="${d.h}" fill="none" stroke="#ff4e45" stroke-width="1.1"/>` : ''}
          </g>
          ${showLabels ? `<text x="${d.labelX}" y="${d.labelY}" font-size="10.5" font-weight="700" fill="#ffffff">Door ${d.id}</text>` : ''}
        `;
      }).join('');
    } else if (mode === 'water' || mode === 'statusWater') {
      // 1:1 对齐实拍 IMG_6468 / IMG_6486 与 1–4 号门对应位置
      const lavs = [
        { x: 83, y: 45 }, { x: 96, y: 45 },
        { x: 91, y: 63 },
        { x: 89, y: 129 }, { x: 89, y: 139 },
        { x: 76, y: 150 }, { x: 102, y: 150 },
        { x: 76, y: 266, warn: state.faults.water, tag: 'Lav 53', side: 'L' },
        { x: 102, y: 266, warn: state.faults.water, tag: 'Lav 54', side: 'R' },
        { x: 89, y: 282 }, { x: 89, y: 292 },
        { x: 101, y: 344 },
        { x: 89, y: 358 },
        { x: 81, y: 380 }, { x: 98, y: 380 },
        { x: 85, y: 392 }, { x: 94, y: 392 },
      ];
      inner =
        subtleDoors +
        lavs
          .map((l) => {
            const fill = l.warn ? '#f29307' : '#5382ce';
            let callout = '';
            if (l.warn && mode === 'water') {
              if (l.side === 'L') {
                callout = `<rect x="14" y="${l.y + 4}" width="54" height="14" fill="#f29307"/>
                  <text x="41" y="${l.y + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#140b00">${l.tag}</text>`;
              } else {
                callout = `<rect x="116" y="${l.y - 4}" width="54" height="14" fill="#f29307"/>
                  <text x="143" y="${l.y + 6}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#140b00">${l.tag}</text>`;
              }
            }
            return `<rect x="${l.x}" y="${l.y}" width="5.5" height="5.5" fill="${fill}" stroke="#12306a" stroke-width="0.6"/>${callout}`;
          })
          .join('');
    } else if (mode === 'smoke' || mode === 'statusSmoke') {
      // 1:1 对齐实拍 IMG_6468 / IMG_6489：1 号门上方一对 (37)，2 号门下方一对 (150)，3 号门上方一对 (267)，4R 上方错位一对 (348/342)，4 号门下方一对 (382)
      const pts = [
        { x: 85, y: 37 }, { x: 94, y: 37 },
        { x: 76, y: 150 }, { x: 102, y: 150 },
        { x: 76, y: 267 }, { x: 102, y: 267 },
        { x: 93, y: 348 }, { x: 101, y: 342 },
        { x: 82, y: 382, aft: true }, { x: 96, y: 382, aft: true },
      ];
      inner =
        subtleDoors +
        pts
          .map((p) => {
            const isAlarm = state.faults.smoke && p.aft;
            return `<rect x="${p.x}" y="${p.y}" width="6" height="6" fill="${isAlarm ? '#ff2a1f' : '#ffffff'}" stroke="#102552" stroke-width="0.6"/>`;
          })
          .join('');
    } else if (mode === 'galley') {
      const selName = state.galley.units[state.galley.selected]?.name;
      inner =
        subtleDoors +
        state.galley.units
          .map((u) => {
            const fill = u.on ? '#c7eb1f' : '#2d5ab0';
            const isSel = u.name === selName;
            const isWarn = state.faults.galley && u.name === 'G4AR-ACU';
            return `
              <rect x="${u.x - 3.5}" y="${u.y - 3.5}" width="7" height="7" fill="${isWarn ? '#f29307' : fill}" stroke="${isSel ? '#e6ff54' : '#0f285e'}" stroke-width="${isSel ? 1.8 : 0.7}"/>
            `;
          })
          .join('');
    } else if (mode === 'ifeOverview' || mode === 'ifeForward' || mode === 'ifeMiddle' || mode === 'ifeAft') {
      const drawZoneBlock = (yBox, rows, isOn) => {
        const col = isOn ? '#c7eb1f' : '#4872b8';
        const hBox = rows === 4 ? 72 : 54;
        let g = `<rect x="74" y="${yBox}" width="36" height="${hBox}" fill="none" stroke="${col}" stroke-width="1.4"/>`;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < 3; c++) {
            g += `<rect x="${78.2 + c * 10.6}" y="${yBox + 3 + r * 16.8}" width="6.4" height="14.5" fill="${col}"/>`;
          }
        }
        return g;
      };
      inner = subtleDoors;
      if (mode === 'ifeOverview' || mode === 'ifeForward') {
        inner += drawZoneBlock(73, 3, state.ife.zonePower.Forward);
      }
      if (mode === 'ifeOverview' || mode === 'ifeMiddle') {
        inner += drawZoneBlock(168, 4, state.ife.zonePower.Middle);
      }
      if (mode === 'ifeOverview' || mode === 'ifeAft') {
        inner += drawZoneBlock(301, 3, state.ife.zonePower.Aft);
      }
    } else if (mode === 'cabinProg') {
      const b = state.cabinProgBoundaries;
      const selY = [74, 132, 172][state.cabinProgSelected] || 74;
      inner =
        subtleDoors +
        `
        <rect x="81" y="56" width="22" height="314" fill="#d8ecff" stroke="#183f84" stroke-width="0.9"/>
        <text x="92" y="67" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR 1</text>
        <line x1="81" y1="73" x2="103" y2="73" stroke="#183f84" stroke-width="0.8"/>
        <text x="92" y="88" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR ${b[0].topSr}</text>
        <line x1="81" y1="93" x2="103" y2="93" stroke="#183f84" stroke-width="0.8"/>
        <text x="92" y="102" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR ${b[0].botSr}</text>
        <text x="92" y="147" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR ${b[1].topSr}</text>
        <line x1="81" y1="152" x2="103" y2="152" stroke="#183f84" stroke-width="0.8"/>
        <text x="92" y="162" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR ${b[1].botSr}</text>
        <text x="92" y="180" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR ${b[2].topSr}</text>
        <line x1="81" y1="185" x2="103" y2="185" stroke="#183f84" stroke-width="0.8"/>
        <text x="92" y="195" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR ${b[2].botSr}</text>
        <text x="92" y="365" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">SR 76</text>
        <rect x="75" y="${selY}" width="34" height="38" fill="none" stroke="#e4fb72" stroke-width="1.3"/>
      `;
    } else if (mode === 'videoCam') {
      inner =
        subtleDoors +
        `
        <rect x="88" y="38" width="8" height="9" fill="none" stroke="#c7eb1f" stroke-width="1.3"/>
        <text x="40" y="47" font-size="10.5" font-weight="700" fill="#e8f2ff">Ckpt</text>
      `;
    }

    const vb =
      mode === 'doors'
        ? '0 0 184 440'
        : mode === 'videoCam'
        ? '24 0 132 440'
        : mode === 'water' || mode === 'tempRooms' || mode === 'tempEntries'
        ? '12 0 160 440'
        : '32 0 120 440';
    return `
      <svg viewBox="${vb}" class="fuselage-svg" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}_body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#112b64" stop-opacity="0.72"/>
            <stop offset="45%" stop-color="#1e499e" stop-opacity="0.76"/>
            <stop offset="100%" stop-color="#356ecf" stop-opacity="0.84"/>
          </linearGradient>
          <linearGradient id="${uid}_wl" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stop-color="#1d469a" stop-opacity="0.78"/>
            <stop offset="72%" stop-color="#2a5ec0" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#356ecf" stop-opacity="0.02"/>
          </linearGradient>
          <linearGradient id="${uid}_wr" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#1d469a" stop-opacity="0.78"/>
            <stop offset="72%" stop-color="#2a5ec0" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#356ecf" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <path d="${wingLeftPath}" fill="url(#${uid}_wl)"/>
        <path d="${wingRightPath}" fill="url(#${uid}_wr)"/>
        <path d="${fuselageBodyPath}" fill="url(#${uid}_body)" stroke="rgba(148, 195, 255, 0.25)" stroke-width="0.8"/>
        ${inner}
      </svg>
    `;
  }

  // ==================== 公共外壳渲染 ====================
  function renderSidebar(extraHtml = '') {
    const cautionCls = hasAnyCaution() ? 'sb-caution active-orange' : 'sb-caution';
    return `
      <aside class="cids-sidebar">
        <div class="sb-top-pair">
          <button class="sb-screen-off" data-action="screen-off" type="button">
            <span>Screen</span><span>Off</span>
          </button>
          <button class="${cautionCls}" data-action="open-caution" type="button">Caution</button>
        </div>
        ${extraHtml}
      </aside>
    `;
  }

  function chevronSvg(dir) {
    const pts1 = dir === 'up' ? '4,11 12,5 20,11 20,14.5 12,8.5 4,14.5' : '4,5.5 12,11.5 20,5.5 20,9 12,15 4,9';
    const pts2 = dir === 'up' ? '4,17.5 12,11.5 20,17.5 20,21 12,15 4,21' : '4,12 12,18 20,12 20,15.5 12,21.5 4,15.5';
    return `<svg viewBox="0 0 24 24" class="dock-chevron-svg" aria-hidden="true"><polygon points="${pts1}"/><polygon points="${pts2}"/></svg>`;
  }

  function renderDock() {
    const items = getActiveDockItems();
    const currentId = state.hardwareMode === 'menu' ? state.menuPage : state.page;

    const btns = items
      .map((item) => {
        const active = currentId === item.id ? 'active' : '';
        const lines = item.label.split('\n').map((l) => `<span>${escapeHtml(l)}</span>`).join('');
        return `<button class="a350-btn dock-btn ${active}" data-nav="${item.id}" type="button">${lines}</button>`;
      })
      .join('');

    let drawerHtml = '';
    if (state.dockExpanded && state.hardwareMode === 'cids') {
      const cfgItems = DOCK_CONFIG_ALL.filter((i) => !(state.station === '2L' && i.only1L));
      const renderRowBtns = (arr) =>
        arr
          .map((i) => {
            const act = state.page === i.id ? 'active' : '';
            const lines = i.label.split('\n').map((l) => `<span>${escapeHtml(l)}</span>`).join('');
            return `<button class="a350-btn dock-btn ${act}" data-drawer-nav="${i.id}" type="button">${lines}</button>`;
          })
          .join('');

      drawerHtml = `
        <div class="dock-drawer-overlay">
          <div class="dock-drawer-row">
            <div class="dock-brand-label">CIDS</div>
            <div class="dock-drawer-grid">${renderRowBtns(DOCK_ROW1)}</div>
          </div>
          <div class="dock-drawer-row">
            <div class="dock-brand-label">CIDS</div>
            <div class="dock-drawer-grid">${renderRowBtns(DOCK_ROW2)}</div>
          </div>
          <div class="dock-drawer-row">
            <div class="dock-brand-label">CIDS Configuration</div>
            <div class="dock-drawer-grid">${renderRowBtns(cfgItems)}</div>
            <button class="a350-btn no-notch dock-expand-btn" data-action="toggle-dock" type="button" aria-label="Collapse">${chevronSvg('down')}</button>
          </div>
        </div>
      `;
    }

    if (state.hardwareMode === 'menu') {
      const menuBtns = MENU_DOCK.map((i) => {
        const act = state.menuPage === i.id ? 'active' : '';
        return `<button class="a350-btn dock-btn ${act}" data-menu-nav="${i.id}" type="button">${escapeHtml(i.label)}</button>`;
      }).join('');
      return `
        <div class="cids-dock-bar">
          <div class="dock-brand-label"></div>
          <div class="dock-buttons-row">${menuBtns}</div>
        </div>
      `;
    }

    return `
      <div class="cids-dock-bar">
        <div class="dock-brand-label">${getDockBrandText()}</div>
        <div class="dock-buttons-row">${btns}</div>
        <button class="a350-btn no-notch dock-expand-btn" data-action="toggle-dock" type="button" aria-label="Expand">${chevronSvg('up')}</button>
        ${drawerHtml}
      </div>
    `;
  }

  function wrapPage(title, tabsHtml, sidebarExtra, bodyHtml, hasActiveTab = true, bodyCls = '', headerExtraHtml = '', shellOverlayHtml = '') {
    return `
      <div class="cids-shell">
        <div class="cids-main-row">
          ${renderSidebar(sidebarExtra)}
          <div class="cids-workspace">
            <div class="cids-header-row">
              <div style="display:flex;flex-direction:column;min-width:0;">
                <div class="cids-page-title">${escapeHtml(title)}</div>
                ${headerExtraHtml}
              </div>
              ${tabsHtml ? `<div class="cids-tabs">${tabsHtml}</div>` : ''}
            </div>
            ${hasActiveTab ? '<div class="cids-tab-line"></div>' : ''}
            <div class="cids-body ${bodyCls}">${bodyHtml}</div>
          </div>
        </div>
        ${shellOverlayHtml}
        ${renderDock()}
      </div>
    `;
  }

  // ==================== 各页面渲染 (1:1 对齐实拍比例) ====================
  function renderStatusPage() {
    const sb = `
      <div class="sb-band-head">Aircraft-wide Adjustment</div>
      <div class="sb-band">
        <div class="sb-band-subhead">Cabin Ready</div>
        <div class="sb-band-body" style="align-items:flex-end;">
          <button class="a350-btn sq-btn" disabled type="button">Cabin<br/>Ready</button>
        </div>
      </div>
    `;
    const cols = [
      { title: 'Lights', mode: 'statusLights', page: 'lights' },
      { title: 'Temp', mode: 'statusTemp', page: 'temp' },
      { title: 'Doors/\nSlides', mode: 'statusDoors', page: 'doors' },
      { title: 'Water\nWaste', mode: 'statusWater', page: 'water' },
      { title: 'Smoke\nDetect', mode: 'statusSmoke', page: 'smoke' },
    ];
    const body = `
      <div class="status-five-cols">
        ${cols
          .map(
            (c) => `
          <button class="status-col status-col-btn" data-nav="${c.page}" type="button" aria-label="${escapeHtml(c.title.replace('\n', ' '))}">
            <div class="status-col-title">${escapeHtml(c.title).replace('\n', '<br/>')}</div>
            <div class="status-col-svg-wrap">${buildFuselageSvg(c.mode)}</div>
          </button>
        `
          )
          .join('')}
      </div>
    `;
    return wrapPage('Cabin Status', '', sb, body, false, 'status-body');
  }

  function renderLightsPage() {
    const L = state.lights;
    const tabs = ['Entries', 'Zones', 'Rooms']
      .map((t) => `<button class="cids-tab ${L.tab === t ? 'active' : ''}" data-lights-tab="${t}" type="button">${t}</button>`)
      .join('');

    const sb = `
      <div class="sb-band-head">Aircraft-wide Adjustment</div>
      <div class="sb-band">
        <div class="sb-band-subhead">General Lights</div>
        <div class="sb-band-body" style="padding:0.85cqh 0.6cqw 1.1cqh;">
          <div style="display:grid;grid-template-columns:repeat(3, 5.25cqw);justify-content:space-between;gap:0.75cqh 0.45cqw;">
            <div></div>
            <button class="a350-btn sq-btn-sm ${L.nightMode ? 'active' : ''}" style="width:5.25cqw;height:6.9cqh;" data-lights-general="night" type="button">Night<br/>Mode</button>
            <button class="a350-btn sq-btn-sm ${L.mainOn ? 'active' : ''}" style="width:5.25cqw;height:6.9cqh;" data-lights-general="main" type="button">Main<br/>On</button>
            <button class="a350-btn sq-btn-sm" style="width:5.25cqw;height:6.9cqh;" data-lights-general="rloff" type="button">R/L<br/>OFF</button>
            <button class="a350-btn sq-btn-sm ${L.rlOn ? 'active' : ''}" style="width:5.25cqw;height:6.9cqh;" data-lights-general="rlon" type="button">R/L<br/>ON</button>
            <div></div>
          </div>
        </div>
      </div>
      <div class="sb-band" style="margin-top:0.9cqh;">
        <div class="sb-band-subhead">Entire Scenario</div>
        <div class="sb-band-body" style="flex-direction:row;align-items:flex-end;gap:0.55cqw;">
          <div style="flex:1;height:3.6cqh;background:#d6e6f8;color:#0f172a;padding:0 0.55cqw;font-size:1.05cqw;font-weight:700;display:flex;align-items:center;">${escapeHtml(L.entireScenario)}</div>
          <button class="a350-btn sq-btn-sm no-notch" style="width:5.25cqw;height:6.9cqh;" data-action="open-entire-scenario" type="button">Select</button>
        </div>
      </div>
    `;

    let middleList = '';
    let rightPanel = '';

    if (L.tab === 'Entries') {
      middleList = `
        <div class="a350-panel" style="width:39.5%;height:73.5cqh;align-self:flex-start;">
          <div class="a350-panel-head">Entries</div>
          <div class="a350-panel-body">
            <div class="scroll-list-wrap">
              <div class="scroll-list-items">
                ${['Entry 1', 'Entry 4']
                  .map((name) => {
                    const d = L.entries[name];
                    const act = L.selectedEntry === name ? 'active' : '';
                    return `<button class="a350-btn list-item-btn ${act}" data-select-entry="${name}" type="button">
                      <div class="list-item-col"><span>${name}</span><span class="list-item-sub">${d.mode}</span></div>
                      <div class="list-item-right"><span>${d.pct}%</span><span class="light-swatch" style="background:${d.pct >= 90 ? '#ffef35' : d.pct >= 50 ? '#ece892' : '#d6d4aa'};"></span></div>
                    </button>`;
                  })
                  .join('')}
              </div>
              ${renderScrollRail()}
            </div>
          </div>
        </div>
      `;
      const cur = L.entries[L.selectedEntry];
      rightPanel = `
        <div class="a350-panel" style="width:36%;align-self:flex-start;">
          <div class="a350-panel-head">Local Adjustment</div>
          <div class="a350-panel-body" style="padding:1.4cqh 1.4cqw 2.0cqh;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;padding-right:2.6cqw;">
              <div style="display:flex;flex-direction:column;gap:1.2cqh;">
                ${['Bright', 'Medium\nDim', 'Low\nDim']
                  .map((m) => {
                    const key = m.replace('\n', ' ');
                    return `<button class="a350-btn sq-btn ${cur.mode === key ? 'active' : ''}" data-entry-mode="${key}" type="button">${m.replace('\n', '<br/>')}</button>`;
                  })
                  .join('')}
              </div>
              <div class="entry-vbar-wrap">
                <div style="font-size:1.08cqw;font-weight:700;color:#e8f2ff;">${cur.pct} %</div>
                <div class="entry-vbar-track">
                  <div class="entry-vbar-fill" style="height:${cur.pct}%;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (L.tab === 'Zones') {
      middleList = `
        <div class="a350-panel" style="width:39.5%;height:73.5cqh;align-self:flex-start;">
          <div class="a350-panel-head">Zones</div>
          <div class="a350-panel-body">
            <div class="scroll-list-wrap">
              <div class="scroll-list-items">
                ${Object.keys(L.zones)
                  .map((name) => {
                    const z = L.zones[name];
                    const act = L.selectedZone === name ? 'active' : '';
                    const stText =
                      z.timerTotal > 0 && z.timerState === 'held'
                        ? 'Hold'
                        : z.timerTotal > 0 && z.timerState === 'running'
                        ? formatMMSS(z.timerRemain)
                        : 'End';
                    return `<button class="a350-btn list-item-btn ${act}" data-select-zone="${name}" type="button">
                      <div class="list-item-col"><span>${name}</span><span class="list-item-sub">${escapeHtml(z.scenario)}</span></div>
                      <div class="list-item-right top-align"><span data-light-zone-status="${escapeHtml(name)}">${stText}</span></div>
                    </button>`;
                  })
                  .join('')}
              </div>
              ${renderScrollRail()}
            </div>
          </div>
        </div>
      `;
      const cur = L.zones[L.selectedZone];
      const hasActiveTimer = cur.timerTotal > 0 && (cur.timerState === 'running' || cur.timerState === 'held');
      const fillPct = cur.timerTotal > 0 ? Math.max(0, Math.min(100, ((cur.timerTotal - cur.timerRemain) / cur.timerTotal) * 100)) : 100;
      const fillCls = cur.timerState === 'running' ? 'running' : cur.timerState === 'held' ? 'held' : '';
      const remStr = cur.timerTotal > 0 ? formatMMSS(cur.timerRemain) : '00:10';
      const totStr = cur.timerTotal > 0 ? formatMMSS(cur.timerTotal) : '00:10';
      rightPanel = `
        <div class="a350-panel" style="width:36%;align-self:flex-start;">
          <div class="a350-panel-head">Local Adjustment</div>
          <div class="a350-panel-body" style="gap:0.95cqh;padding:1.0cqh 1.0cqw 1.4cqh;">
            <div style="display:flex;align-items:flex-end;gap:0.8cqw;">
              <div style="flex:1;height:3.5cqh;background:#d6e6f8;color:#0f172a;padding:0 0.55cqw;font-size:1.02cqw;font-weight:700;display:flex;align-items:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;" data-local-scenario-display="zone">${escapeHtml(cur.localScenario || 'None')}</div>
              <button class="a350-btn sq-btn no-notch" data-action="open-local-scenario" type="button">Select</button>
              <div style="width:4.2cqw;"></div>
            </div>
            <div>
              <div style="font-size:1.05cqw;font-weight:600;color:#e6f0ff;margin-bottom:0.45cqh;">Entire Scenario: ${escapeHtml(L.entireScenario)}</div>
              <div class="light-timer-track"><div class="light-timer-fill ${fillCls}" data-light-timer-fill="active" style="width:${fillPct.toFixed(1)}%;"></div></div>
              <div style="display:flex;justify-content:space-between;font-size:0.95cqw;color:#dbeafe;margin-top:0.35cqh;"><span data-light-timer-rem="active">${remStr}</span><span data-light-timer-total="active">${totStr}</span></div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(4, 5.35cqw);justify-content:space-between;gap:0.5cqw;">
              <button class="a350-btn sq-btn no-notch light-ctrl-btn" data-light-ctrl="hold" ${hasActiveTimer ? '' : 'disabled'} type="button">Hold</button>
              <button class="a350-btn sq-btn no-notch light-ctrl-btn" data-light-ctrl="recov" ${hasActiveTimer ? '' : 'disabled'} type="button">Recov</button>
              <button class="a350-btn sq-btn no-notch light-ctrl-btn" data-light-ctrl="skip" ${hasActiveTimer ? '' : 'disabled'} type="button">Skip<br/>to End</button>
              <button class="a350-btn sq-btn no-notch light-ctrl-btn" data-light-ctrl="repeat" ${hasActiveTimer ? '' : 'disabled'} type="button">Repeat</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:0.6cqh;">
              <div style="display:flex;flex-direction:column;gap:0.85cqh;">
                <button class="a350-btn sq-btn ${cur.scenario === 'Bright' ? 'active' : ''}" data-zone-bright="100" type="button">Bright</button>
                <button class="a350-btn sq-btn ${cur.scenario === 'Off' ? 'active' : ''}" data-zone-bright="0" type="button">Off</button>
              </div>
              ${renderGaugeBox(`${cur.pct} %`, cur.pct, '', 'data-zone-step="5"', 'data-zone-step="-5"')}
            </div>
          </div>
        </div>
      `;
    } else {
      middleList = `
        <div class="a350-panel" style="width:39.5%;height:73.5cqh;align-self:flex-start;">
          <div class="a350-panel-head">Rooms</div>
          <div class="a350-panel-body">
            <div class="scroll-list-wrap">
              <div class="scroll-list-items">
                ${Object.keys(L.rooms)
                  .map((name) => {
                    const r = L.rooms[name];
                    const act = L.selectedRoom === name ? 'active' : '';
                    const stText =
                      r.timerTotal > 0 && r.timerState === 'held'
                        ? 'Hold'
                        : r.timerTotal > 0 && r.timerState === 'running'
                        ? formatMMSS(r.timerRemain)
                        : 'End';
                    const rightContent =
                      name === 'Door 2 Bar Area'
                        ? `<div class="list-item-col" style="align-items:flex-end;"><span data-light-room-status="${escapeHtml(name)}">${stText}</span><span class="list-item-sub">${r.pct}%</span></div>`
                        : `<div class="list-item-right"><span>${r.pct}%</span><span class="light-swatch" style="background:${r.pct >= 90 ? '#ffef35' : r.pct >= 55 ? '#ece892' : '#e6d99a'};"></span></div>`;
                    return `<button class="a350-btn list-item-btn ${act}" data-select-room="${name}" type="button">
                      <div class="list-item-col"><span>${name}</span><span class="list-item-sub">${escapeHtml(r.scenario)}</span></div>
                      ${rightContent}
                    </button>`;
                  })
                  .join('')}
              </div>
              ${renderScrollRail()}
            </div>
          </div>
        </div>
      `;
      const cur = L.rooms[L.selectedRoom];
      if (L.selectedRoom === 'Door 2 Bar Area') {
        const hasActiveTimer = cur.timerTotal > 0 && (cur.timerState === 'running' || cur.timerState === 'held');
        const fillPct = cur.timerTotal > 0 ? Math.max(0, Math.min(100, ((cur.timerTotal - cur.timerRemain) / cur.timerTotal) * 100)) : 100;
        const fillCls = cur.timerState === 'running' ? 'running' : cur.timerState === 'held' ? 'held' : '';
        const remStr = cur.timerTotal > 0 ? formatMMSS(cur.timerRemain) : '00:10';
        const totStr = cur.timerTotal > 0 ? formatMMSS(cur.timerTotal) : '00:10';
        rightPanel = `
          <div class="a350-panel" style="width:36%;align-self:flex-start;">
            <div class="a350-panel-head">Local Adjustment</div>
            <div class="a350-panel-body" style="gap:0.95cqh;padding:1.0cqh 1.0cqw 1.4cqh;">
              <div style="display:flex;align-items:flex-end;gap:0.8cqw;">
                <div style="flex:1;height:3.5cqh;background:#d6e6f8;color:#0f172a;padding:0 0.55cqw;font-size:1.02cqw;font-weight:700;display:flex;align-items:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;" data-local-scenario-display="room">${escapeHtml(cur.localScenario || 'None')}</div>
                <button class="a350-btn sq-btn no-notch" data-action="open-local-scenario" type="button">Select</button>
                <div style="width:4.2cqw;"></div>
              </div>
              <div>
                <div style="font-size:1.05cqw;font-weight:600;color:#e6f0ff;margin-bottom:0.45cqh;">Entire Scenario: ${escapeHtml(L.entireScenario)}</div>
                <div class="light-timer-track"><div class="light-timer-fill ${fillCls}" data-light-timer-fill="active" style="width:${fillPct.toFixed(1)}%;"></div></div>
                <div style="display:flex;justify-content:space-between;font-size:0.95cqw;color:#dbeafe;margin-top:0.35cqh;"><span data-light-timer-rem="active">${remStr}</span><span data-light-timer-total="active">${totStr}</span></div>
              </div>
              <div style="height:6.5cqh;"></div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:0.6cqh;">
                <div style="display:flex;flex-direction:column;gap:0.85cqh;">
                  <button class="a350-btn sq-btn ${cur.scenario === 'Bright' ? 'active' : ''}" data-room-bright="100" type="button">Bright</button>
                  <button class="a350-btn sq-btn ${cur.scenario === 'Off' ? 'active' : ''}" data-room-bright="0" type="button">Off</button>
                </div>
                ${renderGaugeBox(`${cur.pct} %`, cur.pct, '', 'data-room-step="5"', 'data-room-step="-5"')}
              </div>
            </div>
          </div>
        `;
      } else {
        const curMode = cur.mode || cur.scenario || 'Low Dim';
        rightPanel = `
          <div class="a350-panel" style="width:36%;align-self:flex-start;">
            <div class="a350-panel-head">Local Adjustment</div>
            <div class="a350-panel-body" style="padding:1.4cqh 1.4cqw 2.0cqh;">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;padding-right:2.6cqw;">
                <div style="display:flex;flex-direction:column;gap:1.2cqh;">
                  ${['Bright', 'Medium\nDim', 'Low\nDim']
                    .map((m) => {
                      const key = m.replace('\n', ' ');
                      return `<button class="a350-btn sq-btn ${curMode === key ? 'active' : ''}" data-room-mode="${key}" type="button">${m.replace('\n', '<br/>')}</button>`;
                    })
                    .join('')}
                </div>
                <div class="entry-vbar-wrap">
                  <div style="font-size:1.08cqw;font-weight:700;color:#e8f2ff;">${cur.pct} %</div>
                  <div class="entry-vbar-track">
                    <div class="entry-vbar-fill" style="height:${cur.pct}%;background:${cur.pct >= 90 ? '#ffef35' : cur.pct >= 55 ? '#ece892' : '#e6d388'};"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }
    }

    const body = `
      <div class="fuselage-col" style="width:19.5%;">${buildFuselageSvg('lights')}</div>
      ${middleList}
      ${rightPanel}
    `;
    return wrapPage('Lighting', tabs, sb, body, true, 'full-bleed-bottom');
  }

  function renderTempPage() {
    const T = state.temp;
    const isSel = T.subpage === 'Temperature Selection';
    const tabList = isSel ? ['Zones', 'Rooms', 'Entries'] : ['Rooms', 'Entries'];
    if (!tabList.includes(T.tab)) T.tab = tabList[0];

    const tabs = tabList
      .map((t) => `<button class="cids-tab ${T.tab === t ? 'active' : ''}" data-temp-tab="${t}" type="button">${t}</button>`)
      .join('');

    const sbDropdown = `
      <div class="sb-dropdown-wrap">
        <div class="sb-dropdown-btn">
          <div class="sb-dropdown-label">${escapeHtml(T.subpage).replace(' ', '<br/>')}</div>
          <button class="a350-btn sq-btn-sm no-notch" style="width:5.2cqw;height:6.6cqh;" data-action="toggle-temp-dd" type="button">${chevronSvg(T.dropdownOpen ? 'up' : 'down')}</button>
        </div>
        ${T.dropdownOpen ? `
          <div class="sb-dropdown-menu">
            <div class="sb-dropdown-btn">
              <div class="sb-dropdown-label">${escapeHtml(T.subpage).replace(' ', '<br/>')}</div>
              <button class="a350-btn sq-btn-sm no-notch" style="width:5.0cqw;height:6.4cqh;" data-action="toggle-temp-dd" type="button">${chevronSvg('up')}</button>
            </div>
            <button class="a350-btn ${isSel ? 'active' : ''}" style="height:7.0cqh;align-items:flex-start;padding-left:0.7cqw;" data-temp-subpage="Temperature Selection" type="button">Temperature<br/>Selection</button>
            <button class="a350-btn ${!isSel ? 'active' : ''}" style="height:7.0cqh;align-items:flex-start;padding-left:0.7cqw;" data-temp-subpage="Heater Control" type="button">Heater<br/>Control</button>
          </div>
        ` : ''}
      </div>
    `;

    const sbExtra = isSel
      ? `${sbDropdown}
         <div class="sb-band-head">Aircraft-wide Adjustment</div>
         <div class="sb-band">
           <div class="sb-band-subhead">All Zones</div>
           <div class="sb-band-body" style="flex-direction:row;align-items:flex-start;justify-content:space-between;gap:0.4cqw;">
             <div style="font-size:1.02cqw;color:#fff;font-weight:700;padding-top:2.2cqh;">Reset value: 22.0 °C</div>
             <div style="display:flex;flex-direction:column;gap:0.85cqh;">
               <button class="a350-btn sq-btn-sm no-notch" style="width:5.25cqw;height:6.9cqh;" data-action="temp-reset-all" type="button">Reset</button>
               <button class="a350-btn sq-btn-sm no-notch" style="width:5.25cqw;height:6.9cqh;" disabled type="button">Adjust</button>
             </div>
           </div>
         </div>`
      : `${sbDropdown}
         <div class="sb-band-head">Aircraft-wide Adjustment</div>
         <div class="sb-band">
           <div class="sb-band-subhead">Heated Air Outlets</div>
           <div class="sb-band-body" style="align-items:flex-end;">
             <button class="a350-btn sq-btn-sm no-notch" style="width:5.25cqw;height:6.9cqh;" data-action="heater-reset-sys" type="button">Reset<br/>System</button>
           </div>
         </div>`;

    const renderTempScale = (val, minT, maxT, stepAttr) => {
      const pct = Math.max(0, Math.min(100, ((val - minT) / (maxT - minT)) * 100));
      return `
        <div class="temp-scale-wrap">
          <div class="temp-scale-bar">
            <span class="temp-scale-top-lbl">${maxT.toFixed(1)} °C</span>
            <div class="temp-tick-line major"></div>
            <div class="temp-tick-line"></div>
            <div class="temp-tick-line major"></div>
            <div class="temp-tick-line"></div>
            <div class="temp-tick-line major"></div>
            <div class="temp-current-box" style="bottom:${pct}%;">${val.toFixed(1)} °C</div>
            <span class="temp-scale-bot-lbl">${minT.toFixed(1)} °C</span>
          </div>
          <div class="v-gauge-btns">
            <button class="a350-btn a350-arrow-btn no-notch" ${stepAttr}="0.5" type="button">+</button>
            <button class="a350-btn a350-arrow-btn no-notch" ${stepAttr}="-0.5" type="button">−</button>
          </div>
        </div>
      `;
    };

    let body = '';
    if (isSel) {
      if (T.tab === 'Zones') {
        const cur = T.zones[T.selectedZone];
        body = `
          <div class="fuselage-col" style="width:19.5%;">${buildFuselageSvg('tempZones')}</div>
          <div class="a350-panel" style="width:24.5%;align-self:flex-start;">
            <div class="a350-panel-head">Zones</div>
            <div class="a350-panel-body" style="gap:0.6cqh;padding:0.7cqh 0.65cqw;">
              ${T.zones
                .map((z, idx) => `<button class="a350-btn list-item-btn ${T.selectedZone === idx ? 'active' : ''}" style="height:6.9cqh;" data-temp-zone="${idx}" type="button">
                  <div class="list-item-col" style="justify-content:flex-start;padding-top:0.2cqh;"><span>${z.name}</span></div>
                  <div class="list-item-right bot-align"><span>${z.temp.toFixed(1)} °C</span></div>
                </button>`)
                .join('')}
            </div>
          </div>
          <div class="a350-panel" style="width:25.5%;align-self:flex-start;">
            <div class="a350-panel-head">Temperature Adjustment</div>
            <div class="a350-panel-body" style="padding:1.4cqh 1.0cqw;">
              ${renderTempScale(cur.temp, 18, 30, 'data-temp-step')}
            </div>
          </div>
        `;
      } else if (T.tab === 'Rooms') {
        const cur = T.rooms.find((r) => r.name === T.selectedRoom) || T.rooms[1];
        body = `
          <div class="fuselage-col" style="width:25%;">${buildFuselageSvg('tempRooms')}</div>
          <div style="flex:1;display:flex;flex-direction:column;gap:2.0cqh;min-height:0;padding-bottom:1.5cqh;">
            <div style="display:flex;gap:2.2cqw;align-items:flex-start;">
              <div class="a350-panel" style="width:45%;height:48cqh;">
                <div class="a350-panel-head">Rooms</div>
                <div class="a350-panel-body">
                  <div class="scroll-list-wrap">
                    <div class="scroll-list-items">
                      ${T.rooms
                        .map((r) => `<button class="a350-btn list-item-btn ${T.selectedRoom === r.name ? 'active' : ''}" data-temp-room="${r.name}" type="button">
                          <div class="list-item-col" style="justify-content:flex-start;padding-top:0.25cqh;"><span>${r.name}</span></div>
                          <div class="list-item-right bot-align"><span>${r.name === 'Aft Galley' ? r.temp : r.temp.toFixed(1) + ' °C'}</span></div>
                        </button>`)
                        .join('')}
                    </div>
                    ${renderScrollRail()}
                  </div>
                </div>
              </div>
              <div class="a350-panel" style="width:34%;align-self:flex-start;">
                <div class="a350-panel-head">Temperature Adjustment</div>
                <div class="a350-panel-body" style="padding:1.4cqh 1.0cqw;">
                  ${renderTempScale(cur.temp, 15, 30, 'data-temp-room-step')}
                </div>
              </div>
            </div>
            ${state.faults.heater ? renderSummaryBox('Caution Summary', 'HEATER FAULT IN:<br/>&nbsp;&nbsp;AIROUTLET HEATER 3', { style: 'width:83%;height:21.5cqh;', horizontalRail: true }) : ''}
          </div>
        `;
      } else {
        const pageSize = 5;
        const start = T.entryPage * pageSize;
        const slice = T.entries.slice(start, start + pageSize);
        const maxPage = Math.ceil(T.entries.length / pageSize) - 1;
        const cur = T.entries[T.selectedEntry] || T.entries[0];
        const isHigh = cur.val === 'High';
        body = `
          <div class="fuselage-col" style="width:25%;">${buildFuselageSvg('tempEntries')}</div>
          <div style="flex:1;display:flex;flex-direction:column;gap:2.0cqh;min-height:0;padding-bottom:1.5cqh;">
            <div style="display:flex;gap:2.2cqw;align-items:flex-start;">
              <div class="a350-panel" style="width:45%;height:48cqh;">
                <div class="a350-panel-head">Entries</div>
                <div class="a350-panel-body">
                  <div class="scroll-list-wrap">
                    <div class="scroll-list-items">
                      ${slice
                        .map((e, i) => {
                          const idx = start + i;
                          return `<button class="a350-btn list-item-btn compact-row ${T.selectedEntry === idx ? 'active' : ''}" data-temp-entry="${idx}" type="button">
                            <div class="list-item-col"><span>${e.name}</span><span class="list-item-sub">${e.status}</span></div>
                            <div class="list-item-right bot-align"><span>${e.val}</span></div>
                          </button>`;
                        })
                        .join('')}
                    </div>
                    ${renderScrollRail({
                      upAttr: 'data-temp-entry-page="-1"',
                      downAttr: 'data-temp-entry-page="1"',
                      upDisabled: T.entryPage === 0,
                      downDisabled: T.entryPage >= maxPage,
                      showThumb: true,
                      thumbTop: (T.entryPage / Math.max(1, maxPage)) * 62,
                      thumbHeight: 38,
                    })}
                  </div>
                </div>
              </div>
              <div class="a350-panel" style="width:34%;align-self:flex-start;">
                <div class="a350-panel-head">Heating Level</div>
                <div class="a350-panel-body" style="padding:1.4cqh 1.0cqw;">
                  <div class="temp-scale-wrap">
                    <div class="temp-scale-bar">
                      <span class="temp-scale-top-lbl">High</span>
                      <div class="temp-tick-line major"></div>
                      <div class="temp-tick-line"></div>
                      <div class="temp-tick-line"></div>
                      <div class="temp-tick-line"></div>
                      <div class="temp-tick-line major"></div>
                      <div class="temp-current-box" style="bottom:${isHigh ? 92 : 6}%;">${isHigh ? 'High' : 'Low'}</div>
                    </div>
                    <div class="v-gauge-btns">
                      <button class="a350-btn sq-btn no-notch ${isHigh ? 'active' : ''}" data-action="temp-level-high" type="button">High</button>
                      <button class="a350-btn sq-btn no-notch ${!isHigh ? 'active' : ''}" data-action="temp-level-low" type="button">Low</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            ${state.faults.heater ? renderSummaryBox('Caution Summary', 'HEATER FAULT IN:<br/>&nbsp;&nbsp;AIROUTLET HEATER 3', { style: 'width:83%;height:21.5cqh;', horizontalRail: true }) : ''}
          </div>
        `;
      }
    } else {
      if (T.tab === 'Rooms') {
        body = `
          <div class="a350-panel" style="width:34.5%;height:49cqh;align-self:flex-start;">
            <div class="a350-panel-head">Rooms</div>
            <div class="a350-panel-body">
              <div class="scroll-list-wrap">
                <div class="scroll-list-items">
                  <button class="a350-btn list-item-btn active" type="button">
                    <div class="list-item-col"><span>Aft Galley</span><span class="list-item-sub">${T.heaterRoomOn ? 'On' : 'Off'}</span></div>
                  </button>
                </div>
                ${renderScrollRail()}
              </div>
            </div>
          </div>
          <div style="width:25.5%;display:flex;flex-direction:column;gap:2.6cqh;align-self:flex-start;">
            <div class="a350-panel">
              <div class="a350-panel-head">Heater Control</div>
              <div class="a350-panel-body" style="flex-direction:row;gap:0.9cqw;padding:1.1cqh 0.9cqw;">
                <button class="a350-btn sq-btn ${T.heaterRoomOn ? 'active' : ''}" data-action="toggle-heater-room" type="button">Heater<br/>${T.heaterRoomOn ? 'On' : 'Off'}</button>
                <button class="a350-btn sq-btn no-notch" data-action="heater-reset-galley" type="button">Reset</button>
              </div>
            </div>
            <div class="a350-panel" style="min-height:17cqh;">
              <div class="a350-panel-head">Heater Status</div>
              <div class="a350-panel-body" style="padding:1.0cqh 0.9cqw;gap:0.45cqh;font-size:1.08cqw;">
                <div style="display:flex;justify-content:space-between;font-weight:700;padding-right:2.5cqw;"><span>Heater</span><span>Status</span></div>
                <div style="display:flex;justify-content:space-between;padding-right:2.5cqw;"><span>Aft Galley</span><span>${T.heaterRoomOn ? 'ON' : 'OFF'}</span></div>
              </div>
            </div>
          </div>
        `;
      } else {
        const pageSize = 5;
        const start = T.entryPage * pageSize;
        const slice = T.entries.slice(start, start + pageSize);
        const maxPage = Math.ceil(T.entries.length / pageSize) - 1;
        const cur = T.entries[T.selectedEntry];
        body = `
          <div class="a350-panel" style="width:34.5%;height:49cqh;align-self:flex-start;">
            <div class="a350-panel-head">Entries</div>
            <div class="a350-panel-body">
              <div class="scroll-list-wrap">
                <div class="scroll-list-items">
                  ${slice
                    .map((e, i) => {
                      const idx = start + i;
                      return `<button class="a350-btn list-item-btn compact-row ${T.selectedEntry === idx ? 'active' : ''}" data-temp-entry="${idx}" type="button">
                        <div class="list-item-col"><span>${e.name}</span><span class="list-item-sub">${e.status}</span></div>
                      </button>`;
                    })
                    .join('')}
                </div>
                ${renderScrollRail({
                  upAttr: 'data-temp-entry-page="-1"',
                  downAttr: 'data-temp-entry-page="1"',
                  upDisabled: T.entryPage === 0,
                  downDisabled: T.entryPage >= maxPage,
                  showThumb: true,
                  thumbTop: (T.entryPage / Math.max(1, maxPage)) * 62,
                  thumbHeight: 38,
                })}
              </div>
            </div>
          </div>
          <div class="a350-panel" style="width:25.5%;align-self:flex-start;">
            <div class="a350-panel-head">Heater Control</div>
            <div class="a350-panel-body" style="padding:1.1cqh 0.9cqw;">
              <button class="a350-btn sq-btn ${cur.status === 'On' ? 'active' : ''}" data-action="toggle-heater-entry" type="button">Heater<br/>${cur.status}</button>
            </div>
          </div>
        `;
      }
    }

    return wrapPage(`Temperature >> ${T.subpage}`, tabs, sbExtra, body, true, isSel ? 'full-bleed-bottom' : '');
  }

  function renderDoorsPage() {
    const sb = `
      <div class="sb-band" style="margin-top:4.5cqh;">
        <div class="sb-band-subhead">Legend</div>
        <div class="sb-band-body" style="gap:3.2cqh;padding:2.0cqh 1.0cqw 2.4cqh;font-size:1.08cqw;font-weight:700;">
          <div style="display:flex;align-items:center;gap:1.2cqw;">
            <span style="width:0.95cqw;height:3.6cqh;background:#c7eb1f;display:inline-block;flex-shrink:0;"></span>
            <span>Door: Locked<br/>Slide: Armed</span>
          </div>
          <div style="display:flex;align-items:center;gap:1.2cqw;">
            <span style="width:0.95cqw;height:3.6cqh;background:#f29307;display:inline-block;flex-shrink:0;"></span>
            <span>Attention</span>
          </div>
          <div style="display:flex;align-items:center;gap:1.0cqw;">
            <span style="position:relative;width:1.4cqw;height:4.4cqh;display:inline-block;flex-shrink:0;">
              <span style="position:absolute;right:0;top:0;width:0.85cqw;height:3.2cqh;background:#ff2d20;"></span>
              <span style="position:absolute;left:0;bottom:0;width:0.85cqw;height:3.2cqh;border:1.3px solid #ff4e45;"></span>
            </span>
            <span>Door Unlocked</span>
          </div>
        </div>
      </div>
    `;
    const body = `<div style="width:100%;height:100%;display:flex;justify-content:center;align-items:flex-end;">${buildFuselageSvg('doors')}</div>`;
    return wrapPage('Doors/Slides', '', sb, body, false, 'full-bleed-bottom');
  }

  function renderWaterPage() {
    const W = state.water;
    const sb = `
      <div class="sb-band-head">Aircraft-wide Adjustment</div>
      <div class="sb-band">
        <div class="sb-band-subhead">General Settings</div>
        <div class="sb-band-body" style="align-items:center;padding:1.4cqh 0.8cqw 1.6cqh;">
          <button class="a350-btn sq-btn ${W.autoFlush ? 'active' : ''}" data-action="toggle-auto-flush" type="button">Auto<br/>Flush</button>
        </div>
      </div>
    `;
    const body = `
      <div class="water-layout">
        <div style="display:flex;flex-direction:column;align-items:center;min-height:0;height:100%;">
          <div style="flex:1;min-height:0;width:100%;display:flex;justify-content:center;align-items:flex-end;">${buildFuselageSvg('water')}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:2.2cqh;min-height:0;padding-top:1.0cqh;padding-bottom:2.0cqh;">
          <div class="tank-card" style="flex:1;">
            <div class="tank-card-head">Waste Quantity</div>
            <div class="tank-card-body">
              <div class="tank-row">
                <div>
                  <div class="tank-bar-outer"><div class="tank-bar-fill" style="height:${W.wasteLeft}%;"></div></div>
                  <div class="tank-pct-box">${W.wasteLeft}%</div>
                </div>
                <div class="tank-scale-col dual">
                  <span>100%</span><span>50%</span><span>0%</span>
                </div>
                <div>
                  <div class="tank-bar-outer"><div class="tank-bar-fill" style="height:${W.wasteRight}%;"></div></div>
                  <div class="tank-pct-box">${W.wasteRight}%</div>
                </div>
              </div>
              <div style="display:flex;justify-content:space-between;margin-top:0.4cqh;">
                <div class="tank-vol-meta"><strong>Left</strong><br/>Max Volume<br/>620 l/163 US Gal</div>
                <div class="tank-vol-meta" style="text-align:right;"><strong>Right</strong><br/>Max Volume<br/>620 l/163 US Gal</div>
              </div>
            </div>
          </div>
          <div class="tank-card" style="flex:1;">
            <div class="tank-card-head">Water Quantity</div>
            <div class="tank-card-body">
              <div class="tank-row" style="justify-content:flex-start;gap:0.75cqw;">
                <div>
                  <div class="tank-bar-outer">
                    <div class="tank-bar-fill" style="height:${W.potablePct}%;"><div class="tank-bar-segments"></div></div>
                  </div>
                  <div class="tank-pct-box">${W.potablePct}%</div>
                </div>
                <div class="tank-scale-col single">
                  <span>100%</span><span>50%</span><span>0%</span>
                </div>
                <div style="display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;height:21cqh;margin-left:auto;gap:0.8cqh;padding-right:0.3cqw;">
                  <div style="font-size:1.02cqw;line-height:1.3;"><strong>Pre-select</strong><br/><strong>${W.preSelectPct}%</strong></div>
                  <button class="a350-btn sq-btn no-notch" data-action="open-water-preselect" type="button">Adjust</button>
                </div>
              </div>
              <div class="tank-vol-meta" style="margin-top:0.4cqh;">Max Volume<br/>1060 l/280 US Gal</div>
            </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:2.2cqh;min-height:0;padding-top:1.0cqh;padding-bottom:2.0cqh;">
          ${state.faults.water ? `
            ${renderSummaryBox(
              'Caution Summary',
              'Check lavatory - perform toilet flush cycle in Lav 53, Lav 54<div class="summary-divider"></div>Potable water ice protection inop<br/>&nbsp;&nbsp;SVCE PANEL',
              { style: 'flex:1;' }
            )}
            ${renderSummaryBox(
              'Information Summary',
              'Potable water system reduced performance - low water pressure on ground',
              { isInfo: true, style: 'flex:1;' }
            )}
          ` : `
            ${renderSummaryBox('Information Summary', 'Water / Waste System Normal', { isInfo: true, style: 'flex:1;' })}
          `}
        </div>
      </div>
    `;
    return wrapPage('Water/Waste', '', sb, body, false, 'full-bleed-bottom');
  }

  function renderSmokePage() {
    const body = `
      <div class="fuselage-col" style="width:20%;margin-left:1.5cqw;">
        ${buildFuselageSvg('smoke')}
      </div>
      ${state.faults.smoke ? renderSummaryBox('Caution Summary', 'AFT LAVATORY SMOKE DETECTED<br/>Lav 83 / Lav 84', { style: 'width:46%;height:26cqh;align-self:flex-start;margin-top:3cqh;margin-left:3cqw;' }) : ''}
    `;
    return wrapPage('Smoke Detection', '', '', body, false, 'full-bleed-bottom');
  }

  function renderWindowDimPage() {
    const W = state.windowDim;
    const body = `
      <div class="a350-panel" style="width:33.5%;height:54cqh;align-self:flex-start;margin-top:1.5cqh;">
        <div class="a350-panel-head">Control Zones</div>
        <div class="a350-panel-body">
          <div class="scroll-list-wrap">
            <div class="scroll-list-items">
              <button class="a350-btn list-item-btn active" style="align-items:flex-start;padding-top:1.1cqh;" type="button">Business Class</button>
            </div>
            ${renderScrollRail()}
          </div>
        </div>
      </div>
      <div style="width:32%;display:flex;flex-direction:column;gap:2.6cqh;align-self:flex-start;margin-top:1.5cqh;">
        <div class="a350-panel">
          <div class="a350-panel-head">Adjustment</div>
          <div class="a350-panel-body" style="display:grid;grid-template-columns:repeat(3, 1fr);gap:1.2cqw;padding:1.2cqh 1.1cqw 1.4cqh;">
            ${['Left', 'Left & Right', 'Right']
              .map(
                (side) => `
              <div style="display:flex;flex-direction:column;align-items:flex-start;gap:0.95cqh;">
                <div style="font-size:1.05cqw;font-weight:600;white-space:nowrap;">${side}</div>
                ${['Clear', 'Medium', 'Dark']
                  .map((lvl) => `<button class="a350-btn sq-btn no-notch wdim-btn" data-wdim="${side}|${lvl}" type="button">${lvl}</button>`)
                  .join('')}
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="a350-panel">
          <div class="a350-panel-head">Local Control</div>
          <div class="a350-panel-body" style="padding:1.1cqh 1.1cqw;">
            <button class="a350-btn sq-btn ${W.localControl ? 'active' : ''}" data-action="toggle-wdim-local" type="button">${W.localControl ? 'On' : 'Off'}</button>
          </div>
        </div>
      </div>
    `;
    return wrapPage('Window Dimming', '', '', body, false);
  }

  function renderHumiPage() {
    const H = state.humi;
    const tabs = `<button class="cids-tab active" type="button">Humidification</button>`;
    const curOn = H.groups[H.selected];
    const body = `
      <div class="a350-panel" style="width:34%;height:50cqh;align-self:flex-start;margin-top:1.2cqh;">
        <div class="a350-panel-head">Humidification Groups</div>
        <div class="a350-panel-body">
          <div class="scroll-list-wrap">
            <div class="scroll-list-items">
              ${['FCRC', 'CCRC']
                .map(
                  (g) => `<button class="a350-btn list-item-btn ${H.selected === g ? 'active' : ''}" data-humi-sel="${g}" type="button">
                  <div class="list-item-col"><span>${g}</span><span class="list-item-sub">${H.groups[g] ? 'ON' : 'OFF'}</span></div>
                </button>`
                )
                .join('')}
            </div>
            ${renderScrollRail()}
          </div>
        </div>
      </div>
      <div style="width:26%;display:flex;flex-direction:column;gap:2.6cqh;align-self:flex-start;margin-top:1.2cqh;">
        <div class="a350-panel">
          <div class="a350-panel-head">Adjustment</div>
          <div class="a350-panel-body" style="flex-direction:row;gap:0.9cqw;padding:1.1cqh 0.9cqw;">
            <button class="a350-btn sq-btn ${curOn ? 'active' : ''}" data-action="toggle-humi" type="button">${curOn ? 'On' : 'Off'}</button>
            <button class="a350-btn sq-btn no-notch" data-action="reset-humi" type="button">Reset</button>
          </div>
        </div>
        <div class="a350-panel" style="min-height:17cqh;">
          <div class="a350-panel-head">Status</div>
          <div class="a350-panel-body" style="padding:1.0cqh 0.9cqw;gap:0.45cqh;font-size:1.08cqw;">
            <div style="display:flex;justify-content:space-between;font-weight:700;padding-right:2.5cqw;"><span>Humidifier</span><span>Status</span></div>
            <div style="display:flex;justify-content:space-between;padding-right:2.5cqw;"><span>${H.selected}</span><span>${curOn ? 'ON' : 'OFF'}</span></div>
          </div>
        </div>
      </div>
    `;
    return wrapPage('Humidification', tabs, '', body, true);
  }

  function renderSeatPage() {
    const S = state.seat;
    const tabs = ['Passenger Call', 'Reading Light']
      .map((t) => `<button class="cids-tab ${S.tab === t ? 'active' : ''}" data-seat-tab="${t}" type="button">${t}</button>`)
      .join('');

    const sb = `
      <div class="sb-band-head">Aircraft-wide Adjustment</div>
      <div class="sb-band">
        <div class="sb-band-subhead">PAX Call Reset</div>
        <div class="sb-band-body" style="padding:0.8cqh 0.55cqw 1.0cqh;">
          <div style="display:grid;grid-template-columns:repeat(3, 5.1cqw);justify-content:space-between;gap:0.75cqh 0.45cqw;">
            <button class="a350-btn sq-btn-sm" style="width:5.1cqw;height:6.8cqh;" data-pax-reset="FC" type="button">FC</button>
            <button class="a350-btn sq-btn-sm" style="width:5.1cqw;height:6.8cqh;" data-pax-reset="BC" type="button">BC</button>
            <button class="a350-btn sq-btn-sm" style="width:5.1cqw;height:6.8cqh;" data-pax-reset="PC" type="button">PC</button>
            <div></div><div></div>
            <button class="a350-btn sq-btn-sm" style="width:5.1cqw;height:6.8cqh;" data-pax-reset="YC" type="button">YC</button>
          </div>
        </div>
      </div>
      <div class="sb-band" style="margin-top:0.8cqh;">
        <div class="sb-band-subhead">PAX Call Chime Inhibit</div>
        <div class="sb-band-body" style="padding:0.8cqh 0.55cqw 1.0cqh;">
          <div style="display:grid;grid-template-columns:repeat(3, 5.1cqw);justify-content:space-between;gap:0.75cqh 0.45cqw;">
            ${['FC', 'BC', 'PC']
              .map((c) => `<button class="a350-btn sq-btn-sm ${S.chimeInhibit[c] ? 'active' : ''}" style="width:5.1cqw;height:6.8cqh;" data-chime-inhibit="${c}" type="button">${c}</button>`)
              .join('')}
            <div></div><div></div>
            <button class="a350-btn sq-btn-sm ${S.chimeInhibit.YC ? 'active' : ''}" style="width:5.1cqw;height:6.8cqh;" data-chime-inhibit="YC" type="button">YC</button>
          </div>
        </div>
      </div>
    `;

    let body = '';
    if (S.tab === 'Passenger Call') {
      const pageSize = 7;
      const maxPage = Math.ceil(SEAT_LAYOUT.length / pageSize) - 1;
      const start = S.page * pageSize;
      const visibleRows = SEAT_LAYOUT.slice(start, start + pageSize);

      const rowsHtml = visibleRows
        .map((r) => {
          const seatCell = (c) => {
            if (!r.cols.includes(c)) return '<div></div>';
            const id = r.row + c;
            const cls = [
              'seat-cell',
              S.inhibited.has(id) ? 'inhibited' : '',
              S.multiSelect && S.multiAnchor === id ? 'anchor-sel' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `<button class="${cls}" data-seat="${id}" type="button"></button>`;
          };
          const left = ['A', 'B', 'C'].map(seatCell).join('');
          const mid = ['D', 'F', 'G', 'H'].map(seatCell).join('');
          const right = ['J', 'K', 'L'].map(seatCell).join('');
          return `<div class="seat-row">${left}<div class="seat-aisle-num">${r.row}</div>${mid}<div class="seat-aisle-num">${r.row}</div>${right}</div>`;
        })
        .join('');

      body = `
        <div class="seat-grid-card">
          <div style="font-size:1.08cqw;color:#e6f0ff;margin-bottom:0.6cqh;">Pax Call per seat inhibited</div>
          <div class="seat-grid-frame">
            <div style="flex:1;display:flex;gap:0.7cqw;min-height:0;">
              <div style="flex:1;display:flex;flex-direction:column;min-height:0;">
                <div class="seat-col-headers">
                  <span>A</span><span>B</span><span>C</span><span></span>
                  <span>D</span><span>F</span><span>G</span><span>H</span><span></span>
                  <span>J</span><span>K</span><span>L</span>
                </div>
                <div id="seat-rows-area" class="seat-rows-area">${rowsHtml}</div>
              </div>
              ${renderScrollRail({
                upAttr: 'data-seat-page="-1"',
                downAttr: 'data-seat-page="1"',
                upDisabled: S.page === 0,
                downDisabled: S.page >= maxPage,
                showThumb: true,
                thumbTop: (S.page / Math.max(1, maxPage)) * 74,
                thumbHeight: 26,
              })}
            </div>
            <div class="seat-bottom-bar">
              <button class="a350-btn sq-btn no-notch" data-action="seat-enable-all" type="button">Enable<br/>All</button>
              <button class="a350-btn sq-btn no-notch" data-action="seat-inhibit-all" type="button">Inhibit<br/>All</button>
              <div style="font-size:1.0cqw;white-space:nowrap;line-height:1.35;margin:0 0.4cqw;">&nbsp;&nbsp;${S.inhibited.size} Inhibited<br/>${TOTAL_SEATS} Total</div>
              <button class="a350-btn sq-btn no-notch ${S.multiSelect ? 'active' : ''}" data-action="seat-multi-select" type="button">Multi<br/>Select</button>
              <div style="font-size:1.02cqw;margin-left:auto;align-self:flex-start;padding-top:0.4cqh;">Inhibited Seats:</div>
              <div class="seat-input-box" style="flex:0 0 21cqw;">${escapeHtml(formatInhibitedSeats())}</div>
              <button class="a350-btn sq-btn no-notch" data-action="open-qwerty" type="button" aria-label="On-Screen Keyboard">${svgKeyboardIcon()}</button>
            </div>
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="a350-panel" style="width:57.5%;height:46cqh;align-self:flex-start;margin-top:1.2cqh;">
          <div class="a350-panel-head">Reading Lights, Seats to Switch On/Off</div>
          <div class="a350-panel-body" style="gap:0.9cqh;">
            <div style="flex:1;display:flex;gap:0.75cqw;min-height:0;">
              <div style="flex:1;background:#d8e6f5;color:#0f172a;border:1px solid #8eb5e8;padding:0.8cqw;font-size:1.2cqw;font-weight:600;">
                ${escapeHtml(S.readingText)}
              </div>
              <div style="width:1.8cqw;background:rgba(130, 182, 250, 0.28);border:1px solid rgba(155, 198, 252, 0.25);"></div>
              <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:0.6cqh;">
                <button class="a350-btn sq-btn no-notch" disabled type="button">${svgDoubleTri('up')}</button>
                <button class="a350-btn sq-btn no-notch" disabled type="button">${svgDoubleTri('down')}</button>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.7cqw;">
              <button class="a350-btn sq-btn no-notch" ${S.readingText ? '' : 'disabled'} data-action="rl-on" type="button">R/L<br/>ON</button>
              <button class="a350-btn sq-btn no-notch" ${S.readingText ? '' : 'disabled'} data-action="rl-off" type="button">R/L<br/>OFF</button>
              <button class="a350-btn sq-btn no-notch" style="margin-left:auto;" data-action="seat-select-tab" type="button">Seat<br/>Select</button>
              <button class="a350-btn sq-btn no-notch" data-action="open-qwerty" type="button" aria-label="On-Screen Keyboard">${svgKeyboardIcon()}</button>
            </div>
          </div>
        </div>
      `;
    }
    return wrapPage('Seat Settings', tabs, sb, body);
  }

  function renderAuthBox(target, title = 'Authentication', extraStyle = '', extraCls = '') {
    const stars = '*'.repeat(state.authBuffer.length);
    return `
      <div class="auth-box ${extraCls}" style="${extraStyle}">
        <div class="auth-head"><span>${escapeHtml(title)}</span></div>
        <div class="auth-body">
          <div style="font-size:1.05cqw;font-weight:600;color:#e8f2ff;">Enter access code.</div>
          <div class="auth-input">${stars}</div>
          <div class="auth-keypad">
            ${['7', '8', '9', '4', '5', '6', '1', '2', '3', '0']
              .map((d) => `<button class="a350-btn auth-key no-notch" data-auth-digit="${d}" type="button">${d}</button>`)
              .join('')}
            <button class="a350-btn auth-key no-notch" disabled type="button">.</button>
            <button class="a350-btn auth-key clear-key no-notch" data-auth-clear="1" type="button">Clear</button>
          </div>
        </div>
        <div class="auth-foot">
          <button class="a350-btn sq-btn no-notch" ${state.authBuffer.length >= 3 ? '' : 'disabled'} data-auth-ok="${target}" type="button">OK</button>
        </div>
      </div>
    `;
  }

  function renderIfePowerPage() {
    const I = state.ife;
    const isSeat = I.subpage === 'Seat Power';
    const tabs = isSeat
      ? ['Overview', 'Forward', 'Middle', 'Aft']
          .map((t) => `<button class="cids-tab compact-tab ${I.tab === t ? 'active' : ''}" data-ife-tab="${t}" type="button">${t}</button>`)
          .join('')
      : '';

    const legendHtml =
      isSeat && I.tab === 'Overview'
        ? `<div class="sb-band" style="margin-top:2.2cqh;">
             <div class="sb-band-subhead">Legend</div>
             <div class="sb-band-body" style="gap:1.6cqh;padding:1.2cqh 0.85cqw 1.6cqh;font-size:1.05cqw;font-weight:600;">
               <div style="display:flex;align-items:center;gap:0.85cqw;"><span style="width:1.45cqw;height:2.0cqh;background:#c7eb1f;display:inline-block;"></span>Power On</div>
               <div style="display:flex;align-items:center;gap:0.85cqw;"><span style="width:1.45cqw;height:2.0cqh;background:#f29307;display:inline-block;"></span>Attention</div>
               <div style="display:flex;align-items:center;gap:0.85cqw;"><span style="width:1.45cqw;height:2.0cqh;background:#4872b8;border:1px solid rgba(190,220,255,0.45);display:inline-block;"></span>Power Off</div>
             </div>
           </div>`
        : '';

    const sb = `
      <div class="sb-dropdown-wrap">
        <div class="sb-dropdown-btn">
          <div class="sb-dropdown-label">${escapeHtml(I.subpage)}</div>
          <button class="a350-btn sq-btn-sm no-notch" style="width:5.2cqw;height:6.6cqh;" data-action="toggle-ife-dd" type="button">${chevronSvg(I.dropdownOpen ? 'up' : 'down')}</button>
        </div>
        ${I.dropdownOpen ? `
          <div class="sb-dropdown-menu">
            <div class="sb-dropdown-btn">
              <div class="sb-dropdown-label">${escapeHtml(I.subpage)}</div>
              <button class="a350-btn sq-btn-sm no-notch" style="width:5.0cqw;height:6.4cqh;" data-action="toggle-ife-dd" type="button">${chevronSvg('up')}</button>
            </div>
            <button class="a350-btn ${!isSeat ? 'active' : ''}" style="height:6.8cqh;align-items:flex-start;padding-left:0.7cqw;" data-ife-subpage="IFE Monuments" type="button">IFE Monuments</button>
            <button class="a350-btn ${isSeat ? 'active' : ''}" style="height:6.8cqh;align-items:flex-start;padding-left:0.7cqw;" data-ife-subpage="Seat Power" type="button">Seat Power</button>
          </div>
        ` : ''}
      </div>
      ${legendHtml}
    `;

    let body = '';
    let shellOverlay = '';
    if (!isSeat) {
      if (state.ifeUnlocked) {
        const monumentOrder = ['IFE HEADEND', 'CONNECTIVITY', 'RCC PRIM', 'RCC SEC', 'FCRC'];
        body = `
          <div style="display:grid;grid-template-columns:repeat(2, 23.5%);column-gap:7.2%;row-gap:2.5cqh;align-content:start;width:100%;margin-top:2.2cqh;margin-left:-0.9cqw;">
            ${monumentOrder
              .map(
                (name) => `
              <div class="a350-panel">
                <div class="a350-panel-head">${name}</div>
                <div class="a350-panel-body" style="padding:0.85cqh 0.7cqw 0.95cqh;align-items:flex-start;">
                  <button class="a350-btn sq-btn ${I.monuments[name] ? 'active' : ''}" data-ife-monument="${name}" type="button">Power</button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `;
      } else {
        shellOverlay = renderAuthBox('ife', 'Authentication', '', 'auth-lcd-center');
      }
    } else if (I.tab === 'Overview') {
      const right = state.ifeUnlocked
        ? renderSummaryBox('Information', 'Electrical power supply OK.', { isInfo: true, showRail: false, style: 'width:46%;height:15.5cqh;align-self:flex-start;margin-top:22cqh;margin-left:14cqw;' })
        : renderAuthBox('ife', 'Authentication', 'margin:0;align-self:center;margin-left:15cqw;');
      body = `
        <div class="fuselage-col" style="width:19%;">${buildFuselageSvg('ifeOverview')}</div>
        ${right}
      `;
    } else {
      const modeMap = { Forward: 'ifeForward', Middle: 'ifeMiddle', Aft: 'ifeAft' };
      const right = state.ifeUnlocked
        ? `<div class="summary-box info" style="width:46%;height:18cqh;align-self:center;margin-left:8cqw;">
             <div class="summary-box-head">${I.tab} Seat Power</div>
             <div class="summary-box-content">
               <div class="summary-box-body" style="display:flex;align-items:center;justify-content:space-between;">
                 <span>${I.tab} Zone Power</span>
                 <button class="a350-btn sq-btn ${I.zonePower[I.tab] ? 'active' : ''}" data-ife-toggle="${I.tab}" type="button">${I.zonePower[I.tab] ? 'On' : 'Off'}</button>
               </div>
             </div>
           </div>`
        : renderAuthBox('ife', 'Authentication', 'margin:0;align-self:center;margin-left:15cqw;');
      body = `
        <div class="fuselage-col" style="width:19%;">${buildFuselageSvg(modeMap[I.tab])}</div>
        ${right}
      `;
    }
    return wrapPage(`IFE Power >> ${I.subpage}`, tabs, sb, body, isSeat, isSeat ? 'full-bleed-bottom' : '', '', shellOverlay);
  }

  function renderGalleyCoolPage() {
    const G = state.galley;
    const sb = `
      <div class="sb-band-head">Aircraft-wide Adjustment</div>
      <div class="sb-band">
        <div class="sb-band-body" style="flex-direction:row;justify-content:space-between;align-items:center;padding:0.85cqh 0.75cqw;font-size:1.05cqw;">
          <span>System Status:</span><strong>${state.faults.galley ? 'Cockpt off' : 'Cooling'}</strong>
        </div>
      </div>
    `;
    const pageSize = 6;
    const start = G.page * pageSize;
    const slice = G.units.slice(start, start + pageSize);
    const maxPage = Math.ceil(G.units.length / pageSize) - 1;
    const cur = G.units[G.selected];

    const body = `
      <div class="fuselage-col" style="width:18.5%;">${buildFuselageSvg('galley')}</div>
      <div style="flex:1;display:flex;flex-direction:column;gap:2.0cqh;min-height:0;padding-top:1.5cqh;padding-bottom:1.5cqh;">
        <div style="display:flex;gap:2.4cqw;height:52.5cqh;min-height:0;">
          <div class="a350-panel" style="width:45%;height:100%;">
            <div class="a350-panel-head">Cooling Units</div>
            <div class="a350-panel-body" style="padding:0.75cqh 0.7cqw;">
              <div class="scroll-list-wrap">
                <div class="scroll-list-items" style="gap:0.55cqh;">
                  ${slice
                    .map((u, i) => {
                      const idx = start + i;
                      return `<button class="a350-btn list-item-btn compact-row ${G.selected === idx ? 'active' : ''}" style="height:6.9cqh;" data-galley-sel="${idx}" type="button">
                        <div class="list-item-col"><span>${u.name}</span><span class="list-item-sub">${u.on ? 'On' : 'Off'}</span></div>
                        <div class="list-item-right bot-align"><span>${u.set.toFixed(1)}°C</span></div>
                      </button>`;
                    })
                    .join('')}
                </div>
                ${renderScrollRail({
                  upAttr: 'data-galley-page="-1"',
                  downAttr: 'data-galley-page="1"',
                  upDisabled: G.page === 0,
                  downDisabled: G.page >= maxPage,
                  showThumb: true,
                  thumbTop: (G.page / Math.max(1, maxPage)) * 55,
                  thumbHeight: 45,
                })}
              </div>
            </div>
          </div>
          <div style="width:39.5%;display:flex;flex-direction:column;gap:2.0cqh;height:100%;">
            <div class="a350-panel" style="flex:0 0 auto;">
              <div class="a350-panel-head">Status</div>
              <div class="a350-panel-body" style="gap:1.0cqh;padding:1.0cqh 1.0cqw 1.2cqh;font-size:1.05cqw;">
                <div style="display:flex;justify-content:space-between;padding-right:3.5cqw;"><span>Selected Temp:</span><strong>${cur.set.toFixed(1)}°C</strong></div>
                <div style="display:flex;justify-content:space-between;padding-right:3.5cqw;"><span>ACU Status:</span><strong>${cur.on ? 'On' : 'Off'}</strong></div>
              </div>
            </div>
            <div class="a350-panel" style="flex:1;">
              <div class="a350-panel-head">Temperatures</div>
              <div class="a350-panel-body" style="padding:0;gap:0;">
                <table class="a350-table" style="height:100%;">
                  <tbody>
                    <tr><td style="text-align:right;padding-right:4.2cqw;font-weight:700;">${cur.actual.toFixed(1)}°C</td></tr>
                    <tr><td>&nbsp;</td></tr>
                    <tr><td>&nbsp;</td></tr>
                    <tr><td>&nbsp;</td></tr>
                    <tr><td>&nbsp;</td></tr>
                    <tr><td>&nbsp;</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        ${state.faults.galley
          ? renderSummaryBox(
              'Caution Summary',
              'Partial system fault<br/>&nbsp;&nbsp;Cooling performance may be affected when aircraft on ground<br/>&nbsp;&nbsp;&nbsp;&nbsp;Pay attention to possible temperature warnings<br/><br/>Cooling unit temperature warning · Not sufficient cooling of: G4AR-ACU',
              { style: 'width:87.5%;height:20.5cqh;', horizontalRail: true }
            )
          : ''}
      </div>
    `;
    return wrapPage('Galley Cooling', '', sb, body, false, 'full-bleed-bottom');
  }

  function renderSysInfoPage() {
    const tabs = [
      { id: 'CIDS Internals', badge: '<span class="tab-warn-badge">!</span>' },
      { id: 'Power Management', badge: '' },
      { id: 'Miscellaneous', badge: '' },
    ]
      .map((t) => `<button class="cids-tab compact-tab ${state.sysinfoTab === t.id ? 'active' : ''}" data-sysinfo-tab="${t.id}" type="button"><span>${t.id}</span>${t.badge}</button>`)
      .join('');

    let body = '';
    if (state.sysinfoTab === 'CIDS Internals') {
      body = renderSummaryBox(
        'Caution Summary',
        `Limited AAP functions available:<br/>&nbsp;&nbsp;&nbsp;&nbsp;FCRC
         <div class="summary-divider"></div>
         Check PA/Signs/PAX Call/Lights:<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;Business Class<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;SR 6, SR 7, SR 9, SR 10, SR 10,<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;SR 11, SR 12, SR 16<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;Economy Class<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;SR 76
         <div class="summary-divider"></div>
         Check Loudspeaker:<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;Economy Class<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Lav 84 OR<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;Entry 2<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Att 2L CL<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;Entry 4<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Att 4L OL<br/>
         &nbsp;&nbsp;&nbsp;&nbsp;CCRC<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Bunk`,
        { style: 'width:45.5%;height:71cqh;align-self:flex-start;margin-top:1.5cqh;', doubleArrow: true }
      );
    } else if (state.sysinfoTab === 'Power Management') {
      body = renderSummaryBox('Information', 'System Ok', { isInfo: true, showRail: false, style: 'width:42.5%;height:15.5cqh;margin:auto;' });
    } else {
      body = renderSummaryBox('Information', 'System ok', { isInfo: true, showRail: false, style: 'width:42.5%;height:15.5cqh;margin:auto;' });
    }
    return wrapPage('System Info', tabs, '', body);
  }

  // ==================== CIDS Configuration 页面 ====================
  function renderFapSetupPage() {
    const S = state.setup;
    const mkGauge = (label, key, val) => `
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:0.9cqh;">
        <div style="font-size:1.12cqw;font-weight:600;color:#e6f0ff;">${label}</div>
        ${renderGaugeBox(`${val} %`, val, 'white', `data-setup-step="${key}|10"`, `data-setup-step="${key}|-10"`)}
      </div>
    `;

    const body = `
      <div style="width:88%;display:flex;flex-direction:column;gap:3.2cqh;align-self:flex-start;margin-top:1.5cqh;">
        <div class="a350-panel">
          <div class="a350-panel-head">FAP Internal Settings</div>
          <div class="a350-panel-body" style="padding:1.2cqh 1.1cqw 1.0cqh;gap:2.2cqh;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;padding-right:8.5cqw;">
              ${mkGauge('Brightness', 'brightness', S.brightness)}
              ${mkGauge('Loudspeaker', 'loudspeaker', S.loudspeaker)}
              ${mkGauge('Headphone', 'headphone', S.headphone)}
              <div style="display:flex;flex-direction:column;align-items:flex-start;gap:0.9cqh;">
                <div style="font-size:1.12cqw;font-weight:600;color:#e6f0ff;">Touchscreen Click</div>
                <button class="a350-btn sq-btn ${S.touchClick ? 'active' : ''}" data-action="toggle-touch-click" type="button">Sound<br/>${S.touchClick ? 'On' : 'Off'}</button>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:0.9cqw;border-top:1px solid rgba(162,204,255,0.28);padding-top:1.0cqh;">
              <button class="a350-btn sq-btn no-notch" data-action="setup-load" type="button">Load</button>
              <button class="a350-btn sq-btn no-notch" data-action="setup-save" type="button">Save</button>
            </div>
          </div>
        </div>
        <div class="a350-panel">
          <div class="a350-panel-head">CF Cards Removal</div>
          <div class="a350-panel-body" style="flex-direction:row;align-items:flex-start;padding:1.5cqh 1.1cqw 1.8cqh;">
            <div style="width:36%;"></div>
            <div style="flex:1;display:flex;flex-direction:column;gap:1.1cqh;">
              <div style="display:flex;align-items:center;gap:0.75cqw;font-size:1.05cqw;">
                <span style="width:1.45cqw;height:1.95cqh;background:#78d2f0;display:inline-block;"></span><strong>CAM</strong>
              </div>
              <div style="font-size:1.02cqw;color:#e6f0ff;">ADX501581100450</div>
              <button class="a350-btn sq-btn no-notch" data-action="cf-remove-cam" type="button">Remove</button>
            </div>
            <div style="flex:0.85;display:flex;flex-direction:column;gap:1.1cqh;">
              <div style="display:flex;align-items:center;gap:0.75cqw;font-size:1.05cqw;">
                <span style="width:1.45cqw;height:1.95cqh;background:#161b26;border:1px solid #94a3b8;display:inline-block;"></span><strong>OBRM</strong>
              </div>
              <div style="font-size:1.02cqw;color:#e6f0ff;">ADX2B16877A0008</div>
              <button class="a350-btn sq-btn no-notch" data-action="cf-remove-obrm" type="button">Remove</button>
            </div>
          </div>
        </div>
      </div>
    `;
    return wrapPage('FAP Set-up', '', '', body, false);
  }

  function renderInFlightUnavailable(title, msg) {
    const body = renderSummaryBox('Information', msg, { isInfo: true, showRail: false, style: 'width:46%;height:17cqh;margin:auto;' });
    return wrapPage(title, '', '', body, false);
  }

  function renderConfigGate(title, sidebarExtra, unlockedRenderFn) {
    if (isInFlightRestricted(state.page)) {
      const msg =
        state.page === 'layoutSelect'
          ? 'Function is currently not available:<br/><br/>- in flight'
          : 'Function is currently not available.<br/><br/>In flight condition.';
      return renderInFlightUnavailable(title, msg);
    }
    if (!state.configUnlocked) {
      return wrapPage(title, '', sidebarExtra, '', false, '', '', renderAuthBox('config', 'Authentication', '', 'auth-lcd-center'));
    }
    return unlockedRenderFn();
  }

  function renderLevelAdjustPage() {
    const L = state.level;
    const sb = `
      <div class="sb-band-head">Aircraft-wide Adjustment</div>
      <div class="sb-band">
        <div class="sb-band-subhead">Active Layout</div>
        <div class="sb-band-body" style="flex-direction:row;align-items:center;justify-content:space-between;gap:0.4cqw;">
          <div style="font-size:1.0cqw;font-weight:700;line-height:1.3;">Layout 1<br/>Modified - Count 002</div>
          <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.7cqh;" disabled type="button">Save<br/>All</button>
        </div>
      </div>
      ${state.configUnlocked ? `
        <div class="sb-band" style="margin-top:1.4cqh;">
          <div class="sb-band-subhead">Volume</div>
          <div class="sb-band-body" style="align-items:flex-end;">
            <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.7cqh;" data-action="level-adjust-all" type="button">Adjust<br/>All</button>
          </div>
        </div>
      ` : ''}
    `;

    return renderConfigGate('Online Level Adjustment', sb, () => {
      const tabs = ['Zones', 'Entries', 'Rooms', 'Lavatories']
        .map((t) => `<button class="cids-tab compact-tab ${L.tab === t ? 'active' : ''}" data-level-tab="${t}" type="button">${t}</button>`)
        .join('');
      const listMap = { Zones: L.zones, Entries: L.entries, Rooms: L.rooms, Lavatories: L.lavs };
      const list = listMap[L.tab];
      const pageSize = 6;
      const start = L.tab === 'Lavatories' ? L.page * pageSize : 0;
      const slice = list.slice(start, start + pageSize);
      const cur = list[L.selected] || list[0];
      const annPct = ((cur.ann + 12) / 18) * 100;
      const chimePct = ((cur.chime + 12) / 18) * 100;
      const emptyCount = Math.max(0, 6 - slice.length);

      const body = `
        <div class="a350-panel" style="width:49.5%;height:71cqh;align-self:flex-start;margin-top:0.8cqh;">
          <div class="a350-panel-head">${L.tab}</div>
          <div class="a350-panel-body" style="padding:0;gap:0;">
            <div style="flex:1;display:flex;min-height:0;">
              <table class="a350-table" style="flex:1;">
                <thead><tr><th style="width:56%;">Location</th><th style="width:22%;">Ann</th><th style="width:22%;">Chime</th></tr></thead>
                <tbody>
                  ${slice
                    .map((r, i) => {
                      const idx = start + i;
                      return `<tr class="clickable striped-row-slot ${L.selected === idx ? 'selected' : ''}" data-level-row="${idx}">
                        <td>${r.name}</td><td>${r.ann} dB</td><td>${r.chime} dB</td>
                      </tr>`;
                    })
                    .join('')}
                  ${Array.from({ length: emptyCount }, () => '<tr class="striped-row-slot"><td>&nbsp;</td><td></td><td></td></tr>').join('')}
                </tbody>
              </table>
              <div style="display:flex;padding:4.6cqh 0.45cqw 0.4cqh;">
                ${renderScrollRail({
                  upAttr: 'data-level-page="-1"',
                  downAttr: 'data-level-page="1"',
                  upDisabled: L.tab !== 'Lavatories' || L.page === 0,
                  downDisabled: L.tab !== 'Lavatories' || L.page >= 1,
                  showThumb: L.tab === 'Lavatories',
                  thumbTop: L.page * 50,
                  thumbHeight: 50,
                })}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:0.75cqw;padding:0.75cqh 6.5cqw 0.9cqh;border-top:1px solid rgba(155,198,252,0.22);">
              <button class="a350-btn sq-btn no-notch" ${L.selected <= 0 ? 'disabled' : ''} data-level-row-step="-1" type="button">${svgSingleTri('up')}</button>
              <button class="a350-btn sq-btn no-notch" ${L.selected >= list.length - 1 ? 'disabled' : ''} data-level-row-step="1" type="button">${svgSingleTri('down')}</button>
            </div>
          </div>
        </div>
        <div class="a350-panel" style="width:42.5%;align-self:flex-start;margin-top:0.8cqh;">
          <div class="a350-panel-head">Volume</div>
          <div class="a350-panel-body" style="padding:1.1cqh 1.0cqw 1.0cqh;gap:1.4cqh;">
            <div style="display:flex;justify-content:space-between;padding-right:0.5cqw;">
              <div>
                <div style="font-size:1.05cqw;font-weight:600;margin-bottom:0.8cqh;">Announcement Volume</div>
                ${renderGaugeBox(`${cur.ann} dB`, Math.max(8, Math.min(100, annPct)), 'white', 'data-vol-step="ann|1"', 'data-vol-step="ann|-1"')}
              </div>
              <div>
                <div style="font-size:1.05cqw;font-weight:600;margin-bottom:0.8cqh;">Chime Volume</div>
                ${renderGaugeBox(`${cur.chime} dB`, Math.max(8, Math.min(100, chimePct)), 'white', 'data-vol-step="chime|1"', 'data-vol-step="chime|-1"')}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;border-top:1px solid rgba(155,198,252,0.24);padding-top:0.9cqh;">
              <button class="a350-btn sq-btn no-notch" data-action="level-default" type="button">Load<br/>Default</button>
            </div>
          </div>
        </div>
      `;
      return wrapPage('Online Level Adjustment', tabs, sb, body);
    });
  }

  function renderLayoutSelectPage() {
    const sb = `
      <div class="sb-band-head" style="margin-top:2.2cqh;">Repository Information</div>
      <div class="sb-band">
        <div class="sb-band-body" style="font-size:1.02cqw;line-height:1.55;">
          <strong>CAM in Repository:</strong><br/>ADX591580900450
        </div>
      </div>
    `;
    return renderConfigGate('Layout Selection', sb, () => {
      const tabs = ['CIDS', 'Smoke']
        .map((t) => `<button class="cids-tab ${state.layoutTab === t ? 'active' : ''}" data-layout-tab="${t}" type="button">${t}</button>`)
        .join('');
      const isCids = state.layoutTab === 'CIDS';
      const emptyRows = Array.from({ length: 7 }, () =>
        isCids
          ? '<tr style="height:6.2cqh;"><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>'
          : '<tr style="height:6.2cqh;"><td>&nbsp;</td><td></td><td></td><td></td></tr>'
      ).join('');
      const body = `
        <div class="a350-panel" style="width:97%;height:72cqh;align-self:flex-start;margin-top:0.8cqh;">
          <div style="flex:1;display:flex;min-height:0;">
            <table class="a350-table" style="flex:1;">
              ${isCids
                ? `<thead><tr><th style="width:14%;">Layout</th><th style="width:24%;">Modification</th><th style="width:36%;">Description</th><th style="width:14%;">Date</th><th style="width:12%;">Active</th></tr></thead>
                   <tbody>
                     <tr class="selected" style="height:8.5cqh;"><td>Layout 1</td><td></td><td>CHINA EASTERN AIRLINES<br/>288S 4FC 36BC 32PC 216YC<br/>A350-900 CES01</td><td>26.03.2021</td><td style="text-align:center;font-size:1.8cqw;vertical-align:middle;">✓</td></tr>
                     ${emptyRows}
                   </tbody>`
                : `<thead><tr><th style="width:36%;">Layout</th><th style="width:38%;">Description</th><th style="width:14%;">Date</th><th style="width:12%;">Active</th></tr></thead>
                   <tbody>
                     <tr class="selected" style="height:8.5cqh;"><td>Smoke Layout 1</td><td>CHINA EASTERN AIRLINES<br/>288S 4FC 36BC 32PC 216YC<br/>A350-900 CES01</td><td>28.10.2022</td><td style="text-align:center;font-size:1.8cqw;vertical-align:middle;">✓</td></tr>
                     ${emptyRows}
                   </tbody>`}
            </table>
            <div style="display:flex;padding:4.5cqh 0.45cqw 0.4cqh;">
              ${renderScrollRail()}
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;padding:0.75cqh 6.5cqw 0.9cqh 0.9cqw;border-top:1px solid rgba(155,198,252,0.22);">
            <button class="a350-btn sq-btn no-notch" data-action="layout-load" type="button">Load</button>
            <div style="display:flex;gap:0.75cqw;">
              <button class="a350-btn sq-btn no-notch" disabled type="button">${svgSingleTri('up')}</button>
              <button class="a350-btn sq-btn no-notch" disabled type="button">${svgSingleTri('down')}</button>
            </div>
          </div>
        </div>
      `;
      return wrapPage('Layout Selection', tabs, sb, body);
    });
  }

  function renderCabinProgPage() {
    const sb = `
      <div class="sb-band-head">Aircraft-wide Adjustments</div>
      <div class="sb-band">
        <div class="sb-band-subhead">Active Layout</div>
        <div class="sb-band-body" style="flex-direction:row;align-items:center;justify-content:space-between;gap:0.4cqw;">
          <div style="font-size:1.0cqw;font-weight:700;line-height:1.3;">Layout 1<br/>Modified - Count 001</div>
          <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.7cqh;" disabled type="button">Save<br/>All</button>
        </div>
      </div>
    `;
    return renderConfigGate('Cabin Programming', sb, () => {
      const tabs = ['Zone Programming', 'Smoke Programming']
        .map((t) => `<button class="cids-tab ${state.cabinProgTab === t ? 'active' : ''}" data-cprog-tab="${t}" type="button">${t}</button>`)
        .join('');
      const b = state.cabinProgBoundaries;
      const cur = b[state.cabinProgSelected];
      const right =
        state.cabinProgTab === 'Zone Programming'
          ? `
          <div class="a350-panel" style="width:30%;height:73.5cqh;align-self:flex-start;">
            <div class="a350-panel-head">Zone Boundaries</div>
            <div class="a350-panel-body" style="gap:0.9cqh;">
              ${b
                .map(
                  (item, idx) => `<button class="a350-btn list-item-btn ${state.cabinProgSelected === idx ? 'active' : ''}" data-cprog-sel="${idx}" type="button">
                  <div class="list-item-col"><span>${item.top}</span><span class="list-item-sub">${item.bot}</span></div>
                  <div class="list-item-col" style="align-items:flex-end;"><span>SR ${item.topSr}</span><span class="list-item-sub">SR ${item.botSr}</span></div>
                </button>`
                )
                .join('')}
            </div>
          </div>
          <div class="a350-panel" style="width:46%;align-self:flex-start;">
            <div class="a350-panel-head">Zone Boundary Adjustment</div>
            <div class="a350-panel-body" style="padding:1.2cqh 1.2cqw 1.6cqh;">
              <div style="display:flex;align-items:center;justify-content:space-between;padding-right:4cqw;">
                <div style="display:flex;flex-direction:column;gap:0.8cqh;width:13cqw;font-size:1.12cqw;font-weight:700;">
                  <span>${cur.top}</span>
                  <div style="height:1.5px;background:rgba(225,240,255,0.85);"></div>
                  <span>${cur.bot}</span>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;gap:0.45cqh;">
                  <span style="font-size:1.0cqw;font-weight:700;">SR ${cur.min}</span>
                  <div style="background:#d2e5f9;color:#0f172a;padding:0.55cqh 1.2cqw;font-size:1.08cqw;font-weight:700;min-width:5.4cqw;text-align:center;">SR ${cur.topSr}</div>
                  <div style="background:#d2e5f9;color:#0f172a;padding:0.55cqh 1.2cqw;font-size:1.08cqw;font-weight:700;min-width:5.4cqw;text-align:center;">SR ${cur.botSr}</div>
                  <span style="font-size:1.0cqw;font-weight:700;">SR ${cur.max}</span>
                </div>
                <div class="v-gauge-btns">
                  <button class="a350-btn a350-arrow-btn no-notch" data-cprog-step="-1" type="button">${svgSingleTri('up')}</button>
                  <button class="a350-btn a350-arrow-btn no-notch" data-cprog-step="1" type="button">${svgSingleTri('down')}</button>
                </div>
              </div>
            </div>
          </div>`
          : renderSummaryBox(
              'Information',
              '<strong>Non Smoker Aircraft</strong><br/><br/>Switch off non smoker aircraft in aircraft-wide adjustment to enable smoke programming.',
              { isInfo: true, showRail: false, style: 'width:48.5%;height:21cqh;align-self:center;margin-left:14cqw;' }
            );

      const body = `<div class="fuselage-col" style="width:17.5%;">${buildFuselageSvg('cabinProg')}</div>${right}`;
      return wrapPage('Cabin Programming', tabs, sb, body, true, 'full-bleed-bottom');
    });
  }

  function renderSwLoadPage() {
    const sb = `
      <div class="sb-band-head" style="margin-top:2.2cqh;">OBRM Information</div>
      <div class="sb-band">
        <div class="sb-band-body" style="font-size:1.02cqw;line-height:1.5;">
          <strong>Repository:</strong>
        </div>
      </div>
    `;
    // SW Load 为未知维护密码（非 350/433），输入任何密码均提示错误
    return wrapPage('Software Loading', '', sb, '', false, '', '', renderAuthBox('unknown', 'Authentication', '', 'auth-lcd-center'));
  }

  function buildVideoLoadingSpinnerSvg() {
    const count = 12;
    let chevrons = '';
    for (let i = 0; i < count; i++) {
      const deg = i * (360 / count);
      // 顺时针前端（约 3 点钟→6 点钟方向）最亮，其余渐隐呈灰色小圈
      const t = (i + 1) / count;
      const opacity = (0.1 + Math.pow(t, 2.2) * 0.88).toFixed(2);
      chevrons += `<path d="M -2.7 -29.5 L 1.4 -26.2 L -2.7 -22.9" fill="none" stroke="#dce4ee" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}" transform="rotate(${deg})"/>`;
    }
    return `
      <svg viewBox="-40 -40 80 80" class="video-loading-spinner" aria-label="Loading Camera Feed">
        <circle cx="0" cy="0" r="26.2" fill="none" stroke="rgba(165, 185, 212, 0.24)" stroke-width="7.2"/>
        ${chevrons}
      </svg>
    `;
  }

  function renderVideoSetUpPage() {
    const V = state.video;
    const sb = state.configUnlocked && !isInFlightRestricted('videoSetUp')
      ? `<div class="sb-band" style="margin-top:2.0cqh;">
           <div class="sb-band-subhead">Video Inhibition Mode</div>
           <div class="sb-band-body" style="align-items:flex-end;">
             <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.7cqh;" disabled type="button">Inhibit<br/>Off</button>
           </div>
         </div>
         <div class="sb-band" style="margin-top:1.4cqh;">
           <div class="sb-band-subhead">Camera Selection</div>
           <div class="sb-band-body" style="gap:0.7cqh;">
             <div style="display:flex;align-items:center;gap:0.5cqw;">
               <div style="flex:1;height:3.6cqh;background:#d6e6f8;color:#0f172a;padding:0 0.4cqw;font-size:0.9cqw;font-weight:700;display:flex;align-items:center;">COCKPIT ENTRANCE</div>
               <button class="a350-btn sq-btn-sm no-notch" style="width:5.0cqw;height:6.5cqh;" disabled type="button">${svgSingleTri('up')}</button>
             </div>
             <div style="display:flex;justify-content:flex-end;gap:0.5cqw;">
               <button class="a350-btn sq-btn-sm no-notch" style="width:5.0cqw;height:6.5cqh;" type="button">Select</button>
               <button class="a350-btn sq-btn-sm no-notch" style="width:5.0cqw;height:6.5cqh;" type="button">${svgSingleTri('down')}</button>
             </div>
           </div>
         </div>`
      : '';
    return renderConfigGate('Video Systems Set-up', sb, () => {
      const brightFactor = (1 + (V.brightness / 50) * 0.55).toFixed(2);
      const stageContent = !V.preview
        ? ''
        : V.loading
        ? buildVideoLoadingSpinnerSvg()
        : `<div class="video-feed-wrap" style="filter:brightness(${brightFactor}) contrast(1.06);"><img src="./assets/cockpit-entrance-cctv.jpg" alt="Cockpit Entrance Live Camera" class="video-feed-img" draggable="false"/></div>`;
      const body = `
        <div class="fuselage-col" style="width:21%;">${buildFuselageSvg('videoCam')}</div>
        <div class="video-right-col">
          <div class="video-stage">${stageContent}</div>
          <div class="video-ctrl-bar">
            <div style="display:flex;flex-direction:column;gap:0.8cqh;">
              <div style="font-size:1.02cqw;font-weight:700;">COCKPIT ENTRANCE</div>
              <div style="display:flex;gap:0.55cqw;">
                <button class="a350-btn sq-btn ${V.preview ? 'active' : ''}" data-action="video-preview" type="button">Preview</button>
                <button class="a350-btn sq-btn no-notch" data-action="video-default" ${V.brightness === 0 ? 'disabled' : ''} type="button">Default</button>
                <button class="a350-btn sq-btn no-notch" disabled type="button">Set-up<br/>Detail</button>
              </div>
            </div>
            <div style="margin-left:auto;display:flex;align-items:center;gap:0.75cqw;">
              <span style="font-size:1.02cqw;font-weight:600;align-self:flex-start;">Brightness</span>
              ${renderGaugeBox(
                `${V.brightness}`,
                50 + V.brightness,
                'white',
                `data-video-bright="10" ${V.brightness >= 50 ? 'disabled' : ''}`,
                `data-video-bright="-10" ${V.brightness <= -50 ? 'disabled' : ''}`
              )}
            </div>
            <div style="display:flex;flex-direction:column;gap:0.65cqh;">
              <button class="a350-btn sq-btn no-notch" disabled type="button">Zoom<br/>In</button>
              <button class="a350-btn sq-btn no-notch" disabled type="button">Zoom<br/>Out</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3, 4.6cqw);gap:0.45cqw;">
              <div></div><button class="a350-btn no-notch" style="width:4.6cqw;height:6.4cqh;" disabled type="button">${svgSingleTri('up')}</button><div></div>
              <button class="a350-btn no-notch" style="width:4.6cqw;height:6.4cqh;" disabled type="button">${svgSingleTri('left')}</button>
              <button class="a350-btn no-notch" style="width:4.6cqw;height:6.4cqh;" disabled type="button">${svgSingleTri('down')}</button>
              <button class="a350-btn no-notch" style="width:4.6cqw;height:6.4cqh;" disabled type="button">${svgSingleTri('right')}</button>
            </div>
          </div>
        </div>
      `;
      return wrapPage('Video Systems Set-up', '', sb, body, false, 'full-bleed-bottom video-setup-body');
    });
  }

  // ==================== Lights P&A 色轮 / 色块 / 筛选引擎 (1:1 IMG_6576–6600) ====================
  function lpaFormatFade(sec) {
    const total = Math.max(0, Number(sec) || 0);
    const mins = Math.floor(total / 60);
    const rem = total - mins * 60;
    const whole = Math.floor(rem);
    const ms = Math.round((rem - whole) * 1000);
    return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
  }

  function lpaLumHex(y) {
    const v = Math.round(Math.max(0, Math.min(255, (Math.max(0, Math.min(510, y)) / 510) * 255)));
    const h = v.toString(16).padStart(2, '0');
    return `#${h}${h}${h}`;
  }

  function lpaCaCbToDisk(ca, cb) {
    let nx = (cb - 180) / 128;
    let ny = (ca - 108) / 128;
    const r = Math.hypot(nx, ny);
    if (r > 0.96) {
      nx = (nx / r) * 0.96;
      ny = (ny / r) * 0.96;
    }
    return { nx, ny, r: Math.min(1, r) };
  }

  function lpaDiskToCaCb(nx, ny) {
    const r = Math.hypot(nx, ny);
    let cx = nx;
    let cy = ny;
    if (r > 0.96) {
      cx = (nx / r) * 0.96;
      cy = (ny / r) * 0.96;
    }
    const cb = Math.round(Math.max(0, Math.min(255, 180 + cx * 128)));
    const ca = Math.round(Math.max(0, Math.min(255, 108 + cy * 128)));
    return { ca, cb };
  }

  function lpaCaCbToRgb(ca, cb) {
    const { nx, ny, r } = lpaCaCbToDisk(ca, cb);
    // 角度与 IMG_6592 色轮严格一致：0°(12点)=黄绿(#6cff26)，52°=黄，96°=红，148°=品红，218°=蓝，286°=青
    let deg = (Math.atan2(nx, -ny) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    const stops = [
      { a: 0, rgb: [108, 255, 38] },
      { a: 52, rgb: [255, 238, 24] },
      { a: 96, rgb: [255, 48, 28] },
      { a: 148, rgb: [234, 34, 255] },
      { a: 218, rgb: [27, 62, 255] },
      { a: 286, rgb: [36, 234, 255] },
      { a: 360, rgb: [108, 255, 38] },
    ];
    let c0 = stops[0];
    let c1 = stops[1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (deg >= stops[i].a && deg <= stops[i + 1].a) {
        c0 = stops[i];
        c1 = stops[i + 1];
        break;
      }
    }
    const t = c1.a === c0.a ? 0 : (deg - c0.a) / (c1.a - c0.a);
    const sat = Math.min(1, Math.pow(r, 0.85));
    const out = [0, 1, 2].map((i) => {
      const pure = c0.rgb[i] + (c1.rgb[i] - c0.rgb[i]) * t;
      return Math.round(255 * (1 - sat) + pure * sat);
    });
    return out;
  }

  function lpaRgbToHex(rgb) {
    return '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }

  function lpaColHex(ca, cb) {
    return lpaRgbToHex(lpaCaCbToRgb(ca, cb));
  }

  function lpaResultHex(y, ca, cb) {
    if (y <= 0) return '#080a0e';
    const scale = 0.16 + 0.84 * (Math.min(510, y) / 510);
    return lpaRgbToHex(lpaCaCbToRgb(ca, cb).map((v) => v * scale));
  }

  function getLpaTemplate(id) {
    return state.lightsPA.templates.find((t) => t.id === id) || state.lightsPA.templates[0];
  }

  function getFilteredLpaAssignments() {
    const F = state.lightsPA.filter;
    return state.lightsPA.assignments.filter((row) => {
      if (F.areaType && row.areaType !== F.areaType) return false;
      if (F.controlMode && row.mode !== F.controlMode) return false;
      if (F.controlState && row.stateName !== F.controlState) return false;
      if (F.template && row.templateId !== F.template) return false;
      if (F.lightGroup && row.group !== F.lightGroup) return false;
      if (F.dayNight && row.dayNight !== F.dayNight) return false;
      return true;
    });
  }

  function getLpaFilterSummary() {
    const F = state.lightsPA.filter;
    const parts = [];
    if (F.areaType) parts.push(F.areaType);
    if (F.controlMode) parts.push(F.controlMode);
    if (F.controlState) parts.push(F.controlState);
    if (F.template) parts.push(F.template);
    if (F.lightGroup) parts.push(F.lightGroup);
    if (F.dayNight) parts.push(F.dayNight);
    return parts.join(' / ');
  }

  function renderLightsPAPage() {
    const LP = state.lightsPA;
    const isCabin = LP.subpage === 'Cabin Illumination';
    const countStr = String(LP.modifiedCount).padStart(3, '0');
    const sb = state.configUnlocked && !isInFlightRestricted('lightsPA')
      ? `<div class="sb-dropdown-wrap">
           <div class="sb-dropdown-btn">
             <div class="sb-dropdown-label">${escapeHtml(LP.subpage)}</div>
             <button class="a350-btn sq-btn-sm no-notch" style="width:5.2cqw;height:6.6cqh;" data-action="toggle-lpa-dd" type="button">${chevronSvg(LP.dropdownOpen ? 'up' : 'down')}</button>
           </div>
           ${LP.dropdownOpen ? `
             <div class="sb-dropdown-menu">
               <div class="sb-dropdown-btn">
                 <div class="sb-dropdown-label">${escapeHtml(LP.subpage)}</div>
                 <button class="a350-btn sq-btn-sm no-notch" style="width:5.0cqw;height:6.4cqh;" data-action="toggle-lpa-dd" type="button">${chevronSvg('up')}</button>
               </div>
               <button class="a350-btn ${isCabin ? 'active' : ''}" style="height:6.8cqh;align-items:flex-start;padding-left:0.7cqw;" data-lpa-subpage="Cabin Illumination" type="button">Cabin Illumination</button>
               <button class="a350-btn ${!isCabin ? 'active' : ''}" style="height:6.8cqh;align-items:flex-start;padding-left:0.7cqw;" data-lpa-subpage="Auto Dimming" type="button">Auto Dimming</button>
             </div>` : ''}
         </div>
         <div class="sb-band" style="margin-top:0.8cqh;">
           <div class="sb-band-subhead">Changed Layout</div>
           <div class="sb-band-body" style="flex-direction:row;align-items:center;justify-content:space-between;gap:0.4cqw;">
             <div style="font-size:0.98cqw;font-weight:700;line-height:1.3;">Layout 1<br/>Modified Count ${countStr}</div>
             <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.7cqh;" data-action="lpa-save-all" ${LP.dirty ? '' : 'disabled'} type="button">Save<br/>All</button>
           </div>
         </div>`
      : '';

    return renderConfigGate(`Lights Programming and Adjustment >> ${LP.subpage}`, sb, () => {
      if (isCabin) {
        const tabs = ['Assignment', 'Modification']
          .map((t) => `<button class="cids-tab ${LP.tab === t ? 'active' : ''}" data-lpa-tab="${t}" type="button">${t}</button>`)
          .join('');
        const filteredAssign = getFilteredLpaAssignments();
        const filterSummary = getLpaFilterSummary();
        const headerFilter = `
          <div style="display:flex;align-items:flex-end;gap:0.75cqw;padding-bottom:0.55cqh;">
            <div>
              <div style="font-size:0.98cqw;color:#dbeafe;margin-bottom:0.35cqh;">Filter Settings</div>
              <div style="width:17cqw;height:3.2cqh;background:#d6e6f8;color:#0f172a;padding:0 0.45cqw;font-size:0.94cqw;font-weight:700;display:flex;align-items:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">${escapeHtml(filterSummary)}</div>
            </div>
            <button class="a350-btn sq-btn-sm no-notch" style="height:6.0cqh;" data-action="open-lpa-filter" type="button">Edit<br/>Filter</button>
            <div style="font-size:0.96cqw;line-height:1.5;color:#dbeafe;">${LP.tab === 'Assignment' ? `${filteredAssign.length} displayed<br/>${LP.assignments.length} total` : `${LP.templates.length} displayed<br/>${LP.templates.length} total`}</div>
          </div>
        `;
        const mkSwatch = (lum, col, colDisabled = false) => `
          <div style="display:inline-flex;gap:0.5cqw;align-items:flex-start;">
            <div style="text-align:center;"><div style="font-size:0.9cqw;font-weight:700;margin-bottom:0.22cqh;">Lum</div><div style="width:2.3cqw;height:2.9cqh;background:${lum};border:1px solid #163060;"></div></div>
            <div style="text-align:center;"><div style="font-size:0.9cqw;font-weight:700;margin-bottom:0.22cqh;">Col</div><div style="width:2.3cqw;height:2.9cqh;background:${colDisabled ? '#14171f' : col};border:1px solid #163060;display:flex;align-items:center;justify-content:center;font-weight:800;color:#ffdd44;">${colDisabled ? '×' : ''}</div></div>
          </div>
        `;

        const pageSize = 6;
        let tableHtml = '';
        let scrollRailHtml = '';
        let footerBtns = '';

        if (LP.tab === 'Assignment') {
          const maxPage = Math.max(0, Math.ceil(filteredAssign.length / pageSize) - 1);
          if (LP.assignPage > maxPage) LP.assignPage = maxPage;
          const start = LP.assignPage * pageSize;
          const slice = filteredAssign.slice(start, start + pageSize);
          const emptyCount = Math.max(0, pageSize - slice.length);
          const selCount = LP.assignSelected.filter((id) => filteredAssign.some((r) => r.id === id)).length;

          tableHtml = `
            <table class="a350-table" style="flex:1;">
              <thead><tr><th style="width:28%;">Area</th><th style="width:28%;">Control State</th><th>Assignment/<br/>Adjustment</th></tr></thead>
              <tbody>
                ${slice
                  .map((r) => {
                    const isSel = LP.assignSelected.includes(r.id);
                    let rightCell = '';
                    if (r.labelOnly) {
                      rightCell = `<div style="padding-left:6cqw;"><strong>${escapeHtml(r.labelOnly)}</strong></div>`;
                    } else if (r.templateId) {
                      const t = getLpaTemplate(r.templateId);
                      rightCell = `<div style="display:flex;gap:0.8cqw;align-items:center;">${mkSwatch(lpaLumHex(t.y), lpaColHex(t.ca, t.cb))}<div><strong>Fade-time</strong>&nbsp;&nbsp;${escapeHtml(t.name)}<br/>${lpaFormatFade(t.fadeSec)} min</div></div>`;
                    } else {
                      rightCell = `<div style="display:flex;gap:0.8cqw;align-items:center;">${mkSwatch(lpaLumHex(r.customY || 510), '#14171f', !!r.colDisabled)}<div><strong>Fade-time</strong><br/>${lpaFormatFade(r.fadeSec || 20.001)} min</div></div>`;
                    }
                    return `<tr class="clickable ${isSel ? 'selected' : ''}" data-lpa-assign-row="${r.id}">
                      <td><strong>${escapeHtml(r.areaType === 'Lavatory' ? 'Lav' : r.areaType)}</strong><br/>${escapeHtml(r.areaName)}<br/><span style="font-size:0.9cqw;">${escapeHtml(r.mode)}</span></td>
                      <td><strong>${escapeHtml(r.stateName)}</strong>${r.group ? `<br/>${escapeHtml(r.group)}` : ''}${r.areaType === 'Lavatory' && r.stateName === 'Door Closed & Unlocked' ? `<br/>${escapeHtml(r.dayNight)}` : ''}</td>
                      <td>${rightCell}</td>
                    </tr>`;
                  })
                  .join('')}
                ${Array.from({ length: emptyCount }, () => '<tr class="striped-row-slot"><td>&nbsp;</td><td></td><td></td></tr>').join('')}
              </tbody>
            </table>
          `;
          scrollRailHtml = renderScrollRail({
            upAttr: 'data-lpa-assign-page="-1"',
            downAttr: 'data-lpa-assign-page="1"',
            upDisabled: LP.assignPage <= 0,
            downDisabled: LP.assignPage >= maxPage,
            showThumb: maxPage > 0,
            thumbTop: maxPage > 0 ? (LP.assignPage / maxPage) * 55 : 0,
            thumbHeight: 45,
          });
          footerBtns = `
            <button class="a350-btn sq-btn no-notch" data-action="open-lpa-assign-edit" ${selCount === 0 ? 'disabled' : ''} type="button">Edit</button>
            <div style="margin-left:auto;display:flex;align-items:center;gap:0.65cqw;">
              <div style="font-size:0.98cqw;text-align:right;line-height:1.3;">${selCount} selected<br/>${filteredAssign.length} total</div>
              <button class="a350-btn sq-btn no-notch" data-action="lpa-assign-desel" ${selCount === 0 ? 'disabled' : ''} type="button">Desel<br/>All</button>
              <button class="a350-btn sq-btn ${LP.assignMulti ? 'active' : ''}" data-action="lpa-assign-multi" type="button">Multi<br/>Select</button>
            </div>
          `;
        } else {
          const maxPage = Math.max(0, Math.ceil(LP.templates.length / pageSize) - 1);
          if (LP.modPage > maxPage) LP.modPage = maxPage;
          const start = LP.modPage * pageSize;
          const slice = LP.templates.slice(start, start + pageSize);
          const emptyCount = Math.max(0, pageSize - slice.length);
          const curTempl = LP.templates[LP.modSelected] || LP.templates[0];
          const isDiscrete = curTempl && curTempl.kind === 'Discrete';

          tableHtml = `
            <table class="a350-table" style="flex:1;">
              <thead><tr><th style="width:24%;">Template</th><th style="width:54%;">Values</th><th style="width:22%;">Usage</th></tr></thead>
              <tbody>
                ${slice
                  .map((t, i) => {
                    const idx = start + i;
                    const isSel = LP.modSelected === idx;
                    const valCell =
                      t.kind === 'Discrete'
                        ? `<div style="display:flex;align-items:center;gap:0.9cqw;font-size:0.94cqw;">
                             <div style="display:inline-flex;align-items:flex-end;gap:0.35cqw;">
                               <div><div style="font-size:0.86cqw;font-weight:700;margin-bottom:0.18cqh;">Lum</div><div style="width:2.2cqw;height:2.7cqh;background:${lpaLumHex(t.y)};border:1px solid #163060;"></div></div>
                               <div style="line-height:1.25;min-width:3.5cqw;">Y&nbsp;&nbsp;${t.y}</div>
                             </div>
                             <div style="display:inline-flex;align-items:flex-end;gap:0.35cqw;">
                               <div><div style="font-size:0.86cqw;font-weight:700;margin-bottom:0.18cqh;">Col</div><div style="width:2.2cqw;height:2.7cqh;background:${lpaColHex(t.ca, t.cb)};border:1px solid #163060;"></div></div>
                               <div style="line-height:1.22;min-width:4.5cqw;">Ca&nbsp;${t.ca}<br/>Cb&nbsp;${t.cb}</div>
                             </div>
                             <div style="line-height:1.25;"><strong>Fade-time</strong><br/>${lpaFormatFade(t.fadeSec)} min</div>
                           </div>`
                        : `<div style="line-height:1.28;font-size:0.95cqw;"><strong>Runtime</strong><br/>${lpaFormatFade(t.fadeSec)} min</div>`;
                    return `<tr class="clickable ${isSel ? 'selected' : ''}" data-lpa-mod-row="${idx}">
                      <td><strong>${escapeHtml(t.name)}</strong><br/><span style="font-size:0.9cqw;">${escapeHtml(t.kind)}</span></td>
                      <td>${valCell}</td>
                      <td>${t.usage} assignments</td>
                    </tr>`;
                  })
                  .join('')}
                ${Array.from({ length: emptyCount }, () => '<tr class="striped-row-slot"><td>&nbsp;</td><td></td><td></td></tr>').join('')}
              </tbody>
            </table>
          `;
          scrollRailHtml = renderScrollRail({
            upAttr: 'data-lpa-mod-page="-1"',
            downAttr: 'data-lpa-mod-page="1"',
            upDisabled: LP.modPage <= 0,
            downDisabled: LP.modPage >= maxPage,
            showThumb: maxPage > 0,
            thumbTop: maxPage > 0 ? (LP.modPage / maxPage) * 55 : 0,
            thumbHeight: 45,
          });
          footerBtns = `
            <button class="a350-btn sq-btn no-notch" data-action="open-lpa-templ" type="button">Edit<br/>Templ</button>
            <button class="a350-btn sq-btn no-notch" data-action="open-lpa-usage" type="button">Usage<br/>Detail</button>
            <button class="a350-btn sq-btn ${LP.livePlay ? 'active' : ''}" data-action="lpa-live-play" ${isDiscrete ? '' : 'disabled'} type="button">Live<br/>Play</button>
            <div style="margin-left:auto;display:flex;gap:0.65cqw;">
              <button class="a350-btn sq-btn no-notch" data-lpa-mod-step="-1" ${LP.modSelected <= 0 ? 'disabled' : ''} type="button">${svgSingleTri('up')}</button>
              <button class="a350-btn sq-btn no-notch" data-lpa-mod-step="1" ${LP.modSelected >= LP.templates.length - 1 ? 'disabled' : ''} type="button">${svgSingleTri('down')}</button>
            </div>
          `;
        }

        const body = `
          <div class="a350-panel" style="width:97%;height:67cqh;align-self:flex-start;">
            <div style="flex:1;display:flex;min-height:0;overflow:hidden;">
              ${tableHtml}
              <div style="display:flex;padding:4.6cqh 0.45cqw 0.4cqh;">
                ${scrollRailHtml}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.75cqw;padding:0.65cqh 0.75cqw 0.75cqh;border-top:1px solid rgba(155,198,252,0.22);">
              ${footerBtns}
            </div>
          </div>
        `;
        return wrapPage('Lights Programming and Adjustment >> Cabin Illumination', tabs, sb, body, true, '', headerFilter);
      } else {
        const tabs = ['Passenger Signs', 'Decor Lights', 'Reading Lights']
          .map((t) => `<button class="cids-tab compact-tab ${LP.autoTab === t ? 'active' : ''}" data-lpa-autotab="${t}" type="button">${t}</button>`)
          .join('');
        const list = LP.autoDimming[LP.autoTab] || [];
        const pageSize = 6;
        const maxPage = Math.max(0, Math.ceil(list.length / pageSize) - 1);
        if (LP.autoPage > maxPage) LP.autoPage = maxPage;
        const start = LP.autoPage * pageSize;
        const slice = list.slice(start, start + pageSize);
        const emptyCount = Math.max(0, pageSize - slice.length);
        const selCount = LP.autoSelected.filter((idx) => idx >= 0 && idx < list.length).length;

        const body = `
          <div class="a350-panel" style="width:69%;height:68cqh;align-self:flex-start;margin-top:0.8cqh;">
            <div style="flex:1;display:flex;min-height:0;">
              <table class="a350-table" style="flex:1;">
                <thead><tr><th style="width:36%;">${LP.autoTab === 'Decor Lights' ? 'Control' : 'Area'}</th><th>Adjustment</th></tr></thead>
                <tbody>
                  ${slice
                    .map((item, i) => {
                      const idx = start + i;
                      const isSel = LP.autoSelected.includes(idx);
                      const adjHtml =
                        LP.autoTab === 'Reading Lights'
                          ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:0.15cqh 1.0cqw;">
                               <span>Minimum Level: ${item.minLevel} %</span><span>Threshold: ${item.threshold} %</span>
                               <span>Hysteresis: ${item.hysteresis} %</span><span>Fade-time: ${item.fadeSec} s</span>
                             </div>`
                          : `Minimum Level: ${item.minLevel} % &nbsp;&nbsp; Threshold: ${item.threshold} %`;
                      return `<tr class="clickable striped-row-slot ${isSel ? 'selected' : ''}" data-lpa-auto-row="${idx}">
                        <td><strong>${escapeHtml(item.group)}</strong><br/>${escapeHtml(item.name)}</td>
                        <td>${adjHtml}</td>
                      </tr>`;
                    })
                    .join('')}
                  ${Array.from({ length: emptyCount }, () => '<tr class="striped-row-slot"><td>&nbsp;</td><td></td></tr>').join('')}
                </tbody>
              </table>
              <div style="display:flex;padding:4.6cqh 0.45cqw 0.4cqh;">
                ${renderScrollRail({
                  upAttr: 'data-lpa-auto-page="-1"',
                  downAttr: 'data-lpa-auto-page="1"',
                  upDisabled: LP.autoPage <= 0,
                  downDisabled: LP.autoPage >= maxPage,
                  showThumb: maxPage > 0,
                  thumbTop: maxPage > 0 ? (LP.autoPage / maxPage) * 55 : 0,
                  thumbHeight: 45,
                })}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.75cqw;padding:0.7cqh 0.75cqw;border-top:1px solid rgba(155,198,252,0.22);">
              <button class="a350-btn sq-btn no-notch" data-action="open-lpa-auto-edit" ${selCount === 0 ? 'disabled' : ''} type="button">Edit</button>
              <div style="margin-left:auto;display:flex;align-items:center;gap:0.65cqw;">
                <div style="font-size:0.98cqw;text-align:right;line-height:1.3;">${selCount} selected<br/>${list.length} total</div>
                <button class="a350-btn sq-btn no-notch" data-action="lpa-auto-desel" ${selCount === 0 ? 'disabled' : ''} type="button">Desel<br/>All</button>
                <button class="a350-btn sq-btn ${LP.autoMulti ? 'active' : ''}" data-action="lpa-auto-multi" type="button">Multi<br/>Select</button>
              </div>
            </div>
          </div>
        `;
        return wrapPage('Lights Programming and Adjustment >> Auto Dimming', tabs, sb, body);
      }
    });
  }

  function renderTestDiagPage() {
    // Test Diag (TDF) 为未知维护密码（非 350/433），输入任何密码均提示 TDF >> Information 错误
    return wrapPage('Test and Diagnostic >> System State', '', '', '', false, '', '', renderAuthBox('unknown', 'Authentication', '', 'auth-lcd-center'));
  }

  // ==================== MENU 应用模式 (1:1 IMG_6457 / 6528–6532) ====================
  function renderMenuMode() {
    if (state.menuPage === 'appMenu') {
      return `
        <div class="cids-shell">
          <div class="cids-main-row">
            <div class="cids-workspace" style="padding:2.2cqh 0 0 26cqw;">
              <div class="cids-page-title" style="padding-bottom:1.8cqh;">Application Menu</div>
              <div class="a350-panel" style="width:58cqw;height:78cqh;">
                <div class="a350-panel-head">Applications</div>
                <div class="a350-panel-body" style="padding:1.2cqh 1.0cqw;gap:1.2cqh;">
                  <button class="a350-btn menu-app-btn no-notch" data-menu-nav="crewWifi" type="button">Crew Wifi</button>
                  <button class="a350-btn menu-app-btn no-notch" data-menu-nav="manuals" type="button">Manuals</button>
                  <button class="a350-btn menu-app-btn no-notch" data-menu-nav="mail" type="button">Mail</button>
                  <button class="a350-btn menu-app-btn no-notch" data-menu-nav="appsStatus" type="button">Applications Status</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const flightSb = `
      <div class="sb-band" style="margin-top:8.5cqh;">
        <div class="sb-band-subhead">Current Flight</div>
        <div class="sb-band-body" style="padding:0.9cqh 0.75cqw 1.1cqh;gap:0.25cqh;font-size:1.0cqw;">
          <div style="display:grid;grid-template-columns:52% 48%;row-gap:0.35cqh;">
            <span>Tail Number</span><strong>.B-32CZ</strong>
            <span>Flight Number</span><strong>CES787</strong>
            <span>Flight</span><strong>ZSPD-LIRF</strong>
            <span>Flight Phase</span><strong>CRZ</strong>
          </div>
        </div>
      </div>
    `;

    let title = '';
    let extraSb = flightSb;
    let body = '';
    let headerExtra = '';

    if (state.menuPage === 'manuals') {
      title = 'Manuals';
      extraSb += `
        <div class="sb-band" style="margin-top:2.0cqh;">
          <div class="sb-band-subhead">Search In Manual(s)</div>
          <div class="sb-band-body" style="padding:0.85cqh 0.6cqw;">
            <div style="display:grid;grid-template-columns:repeat(3, 5.1cqw);justify-content:space-between;gap:0.75cqh 0.4cqw;">
              <div></div>
              <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.6cqh;" type="button">New<br/>Search</button>
              <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.6cqh;" disabled type="button">Last<br/>Result</button>
              <div></div>
              <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.6cqh;" type="button">Book-<br/>marks</button>
              <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.6cqh;" type="button">Table of<br/>Content</button>
            </div>
          </div>
        </div>
        <div class="sb-band" style="margin-top:2.0cqh;">
          <div class="sb-band-subhead">Display On Content</div>
          <div class="sb-band-body" style="flex-direction:row;align-items:center;gap:0.45cqw;">
            <div style="flex:1;height:6.2cqh;border:1px solid rgba(205,228,255,0.75);background:rgba(12,34,82,0.5);"></div>
            <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.5cqh;" type="button">${chevronSvg('down')}</button>
          </div>
        </div>
        <div class="sb-band" style="margin-top:2.0cqh;">
          <div class="sb-band-subhead">Level Of Information</div>
          <div class="sb-band-body" style="flex-direction:row;justify-content:space-between;">
            <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.6cqh;" disabled type="button">1</button>
            <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.6cqh;" disabled type="button">2</button>
            <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.6cqh;" disabled type="button">3</button>
          </div>
        </div>
      `;
      body = renderSummaryBox('No content available', 'No content available to display', { isInfo: true, showRail: false, style: 'width:95.5%;height:77cqh;align-self:flex-start;' });
    } else if (state.menuPage === 'mail') {
      title = 'Mail';
      extraSb += `
        <div class="sb-band" style="margin-top:2.8cqh;">
          <div class="sb-band-subhead">Ground Communication</div>
          <div class="sb-band-body" style="flex-direction:row;align-items:center;justify-content:space-between;gap:0.4cqw;">
            <div style="font-size:1.05cqw;font-weight:700;">✕ Not available</div>
            <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.7cqh;" data-action="mail-update" type="button">Update<br/>Data</button>
          </div>
        </div>
        <div style="margin-top:2.8cqh;">
          ${renderSummaryBox('Information Summary', '&nbsp;', { isInfo: true, showRail: false, style: 'height:13cqh;' })}
        </div>
      `;
      headerExtra = `
        <div style="display:flex;align-items:center;gap:0.9cqw;margin-left:auto;padding-bottom:0.6cqh;">
          <button class="a350-btn sq-btn-sm no-notch" style="height:6.5cqh;" disabled type="button">Set<br/>Current</button>
          <div style="display:flex;align-items:center;border:1px solid rgba(190,218,255,0.65);background:rgba(20,48,108,0.55);height:6.5cqh;padding:0 0.7cqw;gap:1.5cqw;font-size:0.98cqw;">
            <div>initial<br/>current</div><div style="text-align:right;">---<br/>04.02.2014</div>
          </div>
          <button class="a350-btn sq-btn-sm no-notch" style="height:6.5cqh;" disabled type="button">${chevronSvg('down')}</button>
        </div>
      `;
      const emptyRows = Array.from({ length: 5 }, () => '<tr style="height:8.2cqh;"><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr>').join('');
      body = `
        <div class="a350-panel" style="width:97%;height:71.5cqh;align-self:flex-start;">
          <div style="flex:1;display:flex;min-height:0;">
            <table class="a350-table" style="flex:1;">
              <thead><tr><th style="width:36%;">Subject</th><th style="width:18%;">Document Type</th><th style="width:18%;">Document Classification</th><th style="width:10%;">Status</th><th class="sort-active" style="width:18%;">UTC ▼</th></tr></thead>
              <tbody>
                <tr style="height:8.2cqh;"><td>Read me</td><td>Text file</td><td>Read only</td><td>Read</td><td>07.01.2022<br/>11:02</td></tr>
                ${emptyRows}
              </tbody>
            </table>
            <div style="padding:4.6cqh 0.45cqw 0.4cqh;">
              ${renderScrollRail({ single: true })}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:0.65cqw;padding:0.75cqh 0.75cqw;border-top:1px solid rgba(155,198,252,0.22);">
            <button class="a350-btn sq-btn-sm no-notch" disabled type="button">Open</button>
            <button class="a350-btn sq-btn-sm no-notch" type="button">Create<br/>New</button>
            <button class="a350-btn sq-btn-sm no-notch" disabled type="button">Move</button>
            <button class="a350-btn sq-btn-sm no-notch" disabled type="button">Copy</button>
            <button class="a350-btn sq-btn-sm no-notch" disabled type="button">Send/<br/>Export</button>
            <button class="a350-btn sq-btn-sm no-notch" disabled type="button">Delete</button>
            <div style="margin-left:auto;font-size:0.95cqw;line-height:1.35;">0 file(s) select.<br/>1 file(s) total</div>
            <button class="a350-btn sq-btn-sm no-notch" type="button">Select<br/>All</button>
            <button class="a350-btn sq-btn-sm no-notch" disabled type="button">Desel.<br/>All</button>
          </div>
        </div>
      `;
    } else if (state.menuPage === 'appsStatus') {
      title = 'Status Page';
      body = `
        <div style="width:55.5%;display:flex;flex-direction:column;gap:8.5cqh;align-self:flex-start;margin-top:1.5cqh;">
          <table class="a350-table" style="border:1px solid rgba(155,198,252,0.35);">
            <thead><tr><th style="width:48%;">Application</th><th style="width:32%;">Status</th><th style="width:20%;">Action</th></tr></thead>
            <tbody>
              <tr style="height:8.2cqh;"><td style="vertical-align:middle;"><strong>Manuals</strong></td><td style="vertical-align:middle;"><span class="status-badge-sq ok"></span>OK</td><td style="vertical-align:middle;"><button class="a350-btn sq-btn no-notch" data-action="restart-manuals" type="button">Restart</button></td></tr>
              <tr style="height:8.2cqh;"><td style="vertical-align:middle;"><strong>Mail</strong></td><td style="vertical-align:middle;"><span class="status-badge-sq ok"></span>OK</td><td style="vertical-align:middle;"><button class="a350-btn sq-btn no-notch" data-action="restart-mail" type="button">Restart</button></td></tr>
            </tbody>
          </table>
          <table class="a350-table" style="border:1px solid rgba(155,198,252,0.35);">
            <thead><tr><th style="width:48%;">Application</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td><strong>Ground Communication</strong></td><td><span class="status-badge-sq na"></span>Not available</td></tr>
              <tr><td><strong>Cockpit printer</strong></td><td><span class="status-badge-sq ok"></span>Available</td></tr>
              <tr><td><strong>USB</strong></td><td><span class="status-badge-sq fault"></span>Fault</td></tr>
            </tbody>
          </table>
        </div>
      `;
    } else {
      title = 'Crew WiFi';
      extraSb += `
        <div class="sb-band" style="margin-top:3.2cqh;">
          <div class="sb-band-subhead">One Flight Password</div>
          <div class="sb-band-body" style="align-items:flex-end;">
            <button class="a350-btn sq-btn-sm no-notch" style="width:5.1cqw;height:6.7cqh;" data-action="show-wifi-pwd" type="button">Show</button>
          </div>
        </div>
      `;
      body = `
        <div style="width:55.5%;display:flex;flex-direction:column;gap:3.2cqh;align-self:flex-start;margin-top:1.5cqh;">
          ${state.menu.wifiRestarting
            ? `<div class="summary-box info" style="height:12.5cqh;">
                 <div class="summary-box-head">WLAN Unit</div>
                 <div class="summary-box-content"><div class="summary-box-body" style="display:flex;flex-direction:column;gap:0.8cqh;padding:0.4cqh 1.2cqw;">
                   <div><strong>Restarting WLAN Unit</strong></div>
                   <div class="wifi-progress-stripe"></div>
                 </div></div>
               </div>`
            : `<div class="a350-panel">
                 <div class="a350-panel-head">WLAN Unit</div>
                 <div class="a350-panel-body" style="flex-direction:row;align-items:center;padding:1.2cqh 1.0cqw;">
                   <button class="a350-btn sq-btn ${state.menu.wifiOn ? 'active' : ''}" data-action="toggle-wifi" type="button">WiFi</button>
                   <span style="margin-left:7.5cqw;font-size:1.12cqw;font-weight:700;">Status: <span class="status-badge-sq ok"></span>OK</span>
                   <button class="a350-btn sq-btn no-notch" style="margin-left:auto;" data-action="restart-wifi" type="button">Restart</button>
                 </div>
               </div>`}
          <div class="a350-panel">
            <div class="a350-panel-head">Authentication Server</div>
            <div class="a350-panel-body" style="flex-direction:row;align-items:center;padding:1.2cqh 1.0cqw;">
              <span style="margin-left:13cqw;font-size:1.12cqw;font-weight:700;">Status: <span class="status-badge-sq ok"></span>OK</span>
              <button class="a350-btn sq-btn no-notch" style="margin-left:auto;" ${state.menu.wifiRestarting ? 'disabled' : ''} type="button">Restart</button>
            </div>
          </div>
          <div class="a350-panel">
            <div class="a350-panel-head">Telemedicine</div>
            <div class="a350-panel-body" style="padding:1.6cqh 1.0cqw;">
              <span style="margin-left:13cqw;font-size:1.12cqw;font-weight:700;">Status: <span class="status-badge-sq ${state.menu.telemedicineOk ? 'ok' : 'fault'}"></span>${state.menu.telemedicineOk ? 'Available' : 'Failure'}</span>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="cids-shell">
        <div class="cids-main-row">
          <aside class="cids-sidebar">${extraSb}</aside>
          <div class="cids-workspace">
            <div class="cids-header-row">
              <div class="cids-page-title">${title}</div>
              ${headerExtra}
            </div>
            ${state.menuPage === 'mail' ? '<div class="cids-tab-line"></div>' : ''}
            <div class="cids-body">${body}</div>
          </div>
        </div>
        ${renderDock()}
      </div>
    `;
  }

  // ==================== 模态弹窗渲染 (1:1 实拍比例) ====================
  function renderModal() {
    if (!state.modal) {
      el.lcdModalLayer.classList.add('hidden');
      el.lcdModalLayer.innerHTML = '';
      return;
    }
    el.lcdModalLayer.classList.remove('hidden');
    const M = state.modal;

    if (M.type === 'cautionSummary') {
      const rows = [];
      if (state.faults.galley) rows.push({ date: '18.12.2026', utc: '23:19', app: 'Galley Cooling', page: 'galleyCool', status: 'visited' });
      if (state.faults.water) rows.push({ date: '18.12.2026', utc: '20:52', app: 'Water/Waste', page: 'water', status: 'new' });
      if (state.faults.heater) rows.push({ date: '18.12.2026', utc: '18:10', app: 'Temperature', page: 'temp', status: 'visited' });
      if (state.faults.smoke) rows.push({ date: '19.12.2026', utc: '04:52', app: 'Smoke Detection', page: 'smoke', status: 'new' });
      rows.push({ date: '16.12.2026', utc: '09:32', app: 'System Info', page: 'sysinfo', status: 'visited' });
      const selIdx = Math.min(M.sel || 0, rows.length - 1);
      const emptyCount = Math.max(0, 6 - rows.length);

      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal orange-modal" style="width:56%;height:74%;">
          <div class="lcd-modal-head">Caution Summary</div>
          <div class="lcd-modal-body" style="padding:1.4cqh 1.2cqw 0.8cqh;">
            <div class="a350-panel" style="flex:1;">
              <div style="flex:1;display:flex;min-height:0;">
                <table class="a350-table" style="flex:1;">
                  <thead><tr><th style="width:20%;">Date</th><th style="width:14%;">UTC</th><th style="width:44%;">Application</th><th style="width:22%;">Status</th></tr></thead>
                  <tbody>
                    ${rows
                      .map((r, i) => `<tr class="clickable" style="height:6.8cqh;" data-caution-row="${i}|${r.page}" class="${i === selIdx ? 'selected' : ''}">
                        <td>${r.date}</td><td>${r.utc}</td><td>${r.app}</td><td>${r.status}</td>
                      </tr>`.replace('class="clickable" style="height:6.8cqh;" data-caution-row="' + i + '|' + r.page + '" class="' + (i === selIdx ? 'selected' : '') + '"', `class="clickable ${i === selIdx ? 'selected' : ''}" style="height:6.8cqh;" data-caution-row="${i}|${r.page}"`))
                      .join('')}
                    ${Array.from({ length: emptyCount }, () => '<tr style="height:6.8cqh;"><td>&nbsp;</td><td></td><td></td><td></td></tr>').join('')}
                  </tbody>
                </table>
                <div style="display:flex;padding:4.2cqh 0.45cqw 0.4cqh;">
                  ${renderScrollRail()}
                </div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;padding:0.75cqh 6.3cqw 0.85cqh 0.75cqw;border-top:1px solid rgba(155,198,252,0.22);">
                <button class="a350-btn sq-btn no-notch" data-caution-goto="${rows[selIdx].page}" type="button">Go To</button>
                <div style="display:flex;gap:0.7cqw;">
                  <button class="a350-btn sq-btn no-notch" ${selIdx <= 0 ? 'disabled' : ''} data-caution-step="-1" type="button">${svgSingleTri('up')}</button>
                  <button class="a350-btn sq-btn no-notch" ${selIdx >= rows.length - 1 ? 'disabled' : ''} data-caution-step="1" type="button">${svgSingleTri('down')}</button>
                </div>
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Close</button>
          </div>
        </div>
      `;
    } else if (M.type === 'cleanConfirm') {
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:36%;height:30%;">
          <div class="lcd-modal-head">Clean Function >> Confirmation</div>
          <div class="lcd-modal-body" style="font-size:1.08cqw;line-height:1.45;font-weight:600;">
            Confirm subpanel action:<br/>Lock screen and subpanel for 30 seconds<br/>for display cleaning purpose?
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="confirm-clean-lock" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'waterPreselect') {
      const steps = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 0];
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:26%;height:69%;">
          <div class="lcd-modal-head">Water/Waste >> Pre-select</div>
          <div class="lcd-modal-body" style="padding:1.4cqh 1.2cqw;">
            <div class="a350-panel" style="flex:1;">
              <div class="a350-panel-head">Pre-select Water Quantity</div>
              <div class="a350-panel-body" style="flex-direction:row;align-items:stretch;justify-content:space-between;padding:1.0cqh 1.2cqw;">
                <div style="display:flex;flex-direction:column;justify-content:space-between;border-left:1.5px solid #e6f0ff;width:8.5cqw;">
                  ${steps
                    .map((v) => {
                      const active = M.val === v;
                      return `<div style="display:flex;align-items:center;justify-content:space-between;height:1.8cqh;">
                        <span style="width:${v % 25 === 0 ? '2.2cqw' : '1.4cqw'};height:1.2px;background:#e6f0ff;"></span>
                        <span style="font-size:0.95cqw;font-weight:700;padding:0 0.35cqw;border:${active ? '1.5px solid #ffffff' : '1px solid transparent'};background:${active ? 'rgba(20,56,134,0.9)' : 'transparent'};">${v}%</span>
                      </div>`;
                    })
                    .join('')}
                </div>
                <div class="v-gauge-btns" style="align-self:flex-end;">
                  <button class="a350-btn a350-arrow-btn no-notch" ${M.val >= 100 ? 'disabled' : ''} data-preselect-step="5" type="button">+</button>
                  <button class="a350-btn a350-arrow-btn no-notch" ${M.val <= 0 ? 'disabled' : ''} data-preselect-step="-5" type="button">−</button>
                </div>
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="apply-preselect" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'localScenario' || M.type === 'entireScenario') {
      const isRoom = M.type === 'localScenario' && state.lights.tab === 'Rooms';
      const list =
        M.type === 'entireScenario'
          ? ['Board/Deboard', 'TTL', 'Cruise']
          : isRoom
          ? ['Board/Vulcano', 'Relax / DEMO', 'Cruise/Purple', 'Dining/Magnoli', 'Sunset/Tiffany', 'Sunrise/Golden']
          : ['Board/Deboard', 'Relax / DEMO', 'Cruise', 'Dining', 'Sunset/Sleep', 'Sunrise/Brkfast'];
      const title = M.type === 'entireScenario' ? 'Lighting >> Entire Scenario' : 'Lighting>>Local Scenario';
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:33.5%;height:69%;">
          <div class="lcd-modal-head">${title}</div>
          <div class="lcd-modal-body" style="padding:1.8cqh 1.4cqw;">
            <div style="flex:1;background:rgba(110,168,250,0.18);padding:1.2cqh 1.0cqw;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:7.2cqh;gap:0.9cqh 0.85cqw;align-content:start;">
              ${list
                .map((s) => `<button class="a350-btn ${M.val === s ? 'active' : ''}" style="height:7.2cqh;align-items:flex-start;padding-left:0.8cqw;" data-pick-scenario="${s}" type="button">${s}${M.type === 'entireScenario' && s === 'TTL' ? '<span style="font-size:0.92cqw;">End</span>' : ''}</button>`)
                .join('')}
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="apply-scenario" type="button">Start</button>
          </div>
        </div>
      `;
    } else if (M.type === 'infoError') {
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:29%;height:26%;">
          <div class="lcd-modal-head">${escapeHtml(M.title)}</div>
          <div class="lcd-modal-body" style="font-size:1.05cqw;line-height:1.45;">
            The code provided is incorrect.<br/>Please enter the correct code.
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Close</button>
          </div>
        </div>
      `;
    } else if (M.type === 'qwerty') {
      const r1 = ['→|', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '←'];
      const r2 = ["'", 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '(', ')', 'Del.'];
      const r3 = ['⇧', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ':', '!', '↵'];
      const r4 = ['⇧', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '?', '▲'];
      const renderRow = (arr, extraMap = {}) =>
        `<div class="qwerty-row">${arr
          .map((k) => {
            const cls = extraMap[k] || '';
            const val = k === '←' || k === 'Del.' ? '<-' : k === '→|' || k === '⇧' || k === '↵' || k === '▲' ? '' : k;
            return `<button class="a350-btn q-key no-notch ${cls}" data-qwerty="${val}" type="button">${k}</button>`;
          })
          .join('')}</div>`;
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:88%;height:77%;">
          <div class="lcd-modal-head" style="height:3.6cqh;">&nbsp;</div>
          <div class="lcd-modal-body" style="padding:1.2cqh 2.6cqw 1.0cqh;gap:1.2cqh;">
            <div style="display:flex;gap:0.8cqw;height:18cqh;padding-left:6.5cqw;padding-right:8.5cqw;">
              <button class="a350-btn sq-btn no-notch" style="align-self:flex-end;" data-qwerty="CLEAR" type="button">Clear<br/>All</button>
              <div style="flex:1;background:#c6d8ec;color:#0f172a;padding:0.7cqh 0.9cqw;font-size:1.25cqw;font-weight:600;border:1px solid #9bbbe2;">
                ${escapeHtml(M.text)}|
              </div>
              <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:0.6cqh;">
                <button class="a350-btn sq-btn no-notch" disabled type="button">${svgSingleTri('up')}</button>
                <button class="a350-btn sq-btn no-notch" disabled type="button">${svgSingleTri('down')}</button>
              </div>
            </div>
            <div class="qwerty-grid">
              ${renderRow(r1, { '→|': 'wide center-key', '←': 'wide center-key' })}
              ${renderRow(r2, { 'Del.': 'center-key' })}
              ${renderRow(r3, { '⇧': 'wide center-key', '↵': 'wide center-key' })}
              ${renderRow(r4, { '⇧': 'wide center-key', '▲': 'center-key' })}
              <div class="qwerty-row">
                <button class="a350-btn q-key no-notch" data-qwerty="/" type="button">/</button>
                <button class="a350-btn q-key no-notch" data-qwerty="\\" type="button">\</button>
                <button class="a350-btn q-key no-notch" data-qwerty="@" type="button">@</button>
                <button class="a350-btn q-key space no-notch" data-qwerty=" " type="button">&nbsp;</button>
                <button class="a350-btn q-key center-key no-notch" data-qwerty="" type="button">◄</button>
                <button class="a350-btn q-key center-key no-notch" data-qwerty="" type="button">▼</button>
                <button class="a350-btn q-key center-key no-notch" data-qwerty="" type="button">►</button>
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="apply-qwerty" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaFilter') {
      const filters = [
        { label: 'Filter By Area Type', key: 'areaType', opts: ['Zones', 'Rooms', 'Lavatory'] },
        { label: 'Filter By control mode', key: 'controlMode', opts: ['Scenario Control', 'Classic Control', 'Lavatory Control'] },
        { label: 'Filter By control state', key: 'controlState', opts: ['Bright', 'OFF', 'Low Air Flow', 'Smoke', 'Maintenance', 'Door Closed & Unlocked', 'Excessive Altitude State', 'Hundred Percent Switch'] },
        { label: 'Filter By template', key: 'template', opts: ['F4000-100%', 'F4000-50%', 'F4000-10%', 'F4000-2,5%', 'F4000-off', 'Emergency', 'CL - Closed'] },
        { label: 'Filter By light group', key: 'lightGroup', opts: ['Light Group 1', 'Light Group 2', 'Light Group 3', 'Light Group 4', 'Light Group 5', 'Light Group 6'] },
        { label: 'Filter By day/night mode', key: 'dayNight', opts: ['Day', 'Night'] },
        { label: 'Aircraft wide/area specific filter', key: null, opts: [] },
      ];
      const activeCat = filters[M.sel] || filters[0];
      const draft = M.draft || {};
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:64%;height:78%;">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> ${state.lightsPA.tab} >> Edit Filter Settings</div>
          <div class="lcd-modal-body" style="display:grid;grid-template-columns:1fr 1.12fr;gap:1.4cqw;padding:1.4cqh 1.6cqw;">
            <div class="a350-panel">
              <div class="a350-panel-head">Filter Selection</div>
              <div class="a350-panel-body" style="gap:0.6cqh;">
                ${filters
                  .map((f, idx) => {
                    const picked = f.key && draft[f.key];
                    return `<button class="a350-btn list-item-btn compact-row ${M.sel === idx ? 'active' : ''}" data-filter-cat="${idx}" type="button">
                      <div class="list-item-col"><span>${f.label}</span>${picked ? `<span class="list-item-sub">${escapeHtml(picked)}</span>` : ''}</div>
                    </button>`;
                  })
                  .join('')}
              </div>
            </div>
            <div class="a350-panel">
              <div class="a350-panel-head">${activeCat.label}</div>
              <div class="a350-panel-body" style="gap:0.6cqh;overflow-y:auto;">
                ${activeCat.opts.length
                  ? activeCat.opts
                      .map((opt) => {
                        const isPicked = draft[activeCat.key] === opt;
                        const cnt = state.lightsPA.assignments.filter((r) => {
                          if (activeCat.key === 'areaType') return r.areaType === opt;
                          if (activeCat.key === 'controlMode') return r.mode === opt;
                          if (activeCat.key === 'controlState') return r.stateName === opt;
                          if (activeCat.key === 'template') return r.templateId === opt;
                          if (activeCat.key === 'lightGroup') return r.group === opt;
                          if (activeCat.key === 'dayNight') return r.dayNight === opt;
                          return false;
                        }).length;
                        return `<button class="a350-btn list-item-btn compact-row ${isPicked ? 'active' : ''}" data-filter-pick="${activeCat.key}|${escapeHtml(opt)}" type="button">
                          <div class="list-item-col"><span>${escapeHtml(opt)}</span><span class="list-item-sub">${cnt} Displayed</span></div>
                        </button>`;
                      })
                      .join('')
                  : '<div style="font-size:1.0cqw;color:#dbeafe;padding:0.8cqh 0.4cqw;">All aircraft areas included.</div>'}
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" style="margin-right:auto;" data-action="clear-lpa-filter" type="button">Clear</button>
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="apply-lpa-filter" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaAssignEdit') {
      const discreteTempls = state.lightsPA.templates.filter((t) => t.kind === 'Discrete');
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:62%;height:74%;">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> Cabin Illumination >> Assignment >> Edit</div>
          <div class="lcd-modal-body" style="padding:1.2cqh 1.4cqw;gap:0.8cqh;">
            <div style="font-size:1.02cqw;color:#dbeafe;">Select template to assign (${M.rowIds.length} item${M.rowIds.length > 1 ? 's' : ''} selected):</div>
            <div class="a350-panel" style="flex:1;overflow:hidden;">
              <div class="a350-panel-head">Available Templates</div>
              <div class="a350-panel-body" style="gap:0.55cqh;overflow-y:auto;">
                ${discreteTempls
                  .map(
                    (t) => `<button class="a350-btn list-item-btn compact-row ${M.templateId === t.id ? 'active' : ''}" data-assign-pick-templ="${escapeHtml(t.id)}" type="button">
                      <div class="list-item-col"><span>${escapeHtml(t.name)}</span><span class="list-item-sub">Fade-time ${lpaFormatFade(t.fadeSec)} min</span></div>
                      <div class="list-item-right">
                        <span style="width:2.0cqw;height:2.5cqh;background:${lpaLumHex(t.y)};border:1px solid #163060;display:inline-block;"></span>
                        <span style="width:2.0cqw;height:2.5cqh;background:${lpaColHex(t.ca, t.cb)};border:1px solid #163060;display:inline-block;"></span>
                      </div>
                    </button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="apply-lpa-assign-edit" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaTempl') {
      const disk = lpaCaCbToDisk(M.ca, M.cb);
      const crossLeft = (50 + disk.nx * 50).toFixed(1);
      const crossTop = (50 + disk.ny * 50).toFixed(1);
      const resHex = lpaResultHex(M.y, M.ca, M.cb);
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:76%;height:82%;">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> Cabin Illumination >> Modification >> ${escapeHtml(M.name)}</div>
          <div class="lcd-modal-body" style="padding:1.2cqh 1.4cqw;gap:1.4cqh;justify-content:space-between;">
            <div class="a350-panel" style="width:28%;align-self:flex-start;">
              <div class="a350-panel-head">Time Adjustment</div>
              <div class="a350-panel-body" style="padding:0.9cqh 0.9cqw 1.0cqh;gap:0.65cqh;">
                <div style="font-size:0.96cqw;color:#dbeafe;">Fade-time(min:sec)</div>
                <div style="display:flex;align-items:flex-start;gap:0.65cqw;">
                  <div style="display:flex;flex-direction:column;gap:0.7cqh;flex:1;">
                    <div style="height:3.6cqh;background:#d6e6f8;color:#0f172a;padding:0 0.45cqw;font-size:1.0cqw;font-weight:700;display:flex;align-items:center;" data-templ-fade-val="1">${lpaFormatFade(M.fadeSec)}</div>
                    <button class="a350-btn sq-btn no-notch" data-templ-fade-reset="1" type="button">Edit</button>
                  </div>
                  <div class="v-gauge-btns">
                    <button class="a350-btn sq-btn no-notch" data-templ-fade="0.5" type="button">${svgSingleTri('up')}</button>
                    <button class="a350-btn sq-btn no-notch" data-templ-fade="-0.5" ${M.fadeSec <= 0 ? 'disabled' : ''} type="button">${svgSingleTri('down')}</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="a350-panel" style="width:100%;">
              <div class="a350-panel-head">Colour Adjustment</div>
              <div class="a350-panel-body" style="padding:1.0cqh 1.1cqw 1.2cqh;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1.0cqw;">
                  <div>
                    <div style="font-size:0.98cqw;font-weight:600;color:#dbeafe;margin-bottom:0.6cqh;">Luminance</div>
                    ${renderGaugeBox(`${M.y}`, (M.y / 510) * 100, 'white', `data-templ-y="15" ${M.y >= 510 ? 'disabled' : ''}`, `data-templ-y="-15" ${M.y <= 0 ? 'disabled' : ''}`)}
                  </div>
                  <div style="display:flex;align-items:center;padding-top:1.4cqh;">
                    <div class="color-wheel-disc" data-color-wheel="1">
                      <div class="color-wheel-cross" data-color-wheel-cross="1" style="left:${crossLeft}%;top:${crossTop}%;">+</div>
                    </div>
                  </div>
                  <div data-templ-ca-box="1">
                    <div style="font-size:0.98cqw;font-weight:600;color:#dbeafe;margin-bottom:0.6cqh;">Ca Adjustment</div>
                    ${renderGaugeBox(`${M.ca}`, (M.ca / 255) * 100, 'cyan', `data-templ-ca="8" ${M.ca >= 255 ? 'disabled' : ''}`, `data-templ-ca="-8" ${M.ca <= 0 ? 'disabled' : ''}`)}
                  </div>
                  <div data-templ-cb-box="1">
                    <div style="font-size:0.98cqw;font-weight:600;color:#dbeafe;margin-bottom:0.6cqh;">Cb Adjustment</div>
                    ${renderGaugeBox(`${M.cb}`, (M.cb / 255) * 100, 'cyan', `data-templ-cb="8" ${M.cb >= 255 ? 'disabled' : ''}`, `data-templ-cb="-8" ${M.cb <= 0 ? 'disabled' : ''}`)}
                  </div>
                  <div style="display:flex;flex-direction:column;align-items:center;gap:0.9cqh;">
                    <div style="font-size:0.98cqw;font-weight:600;color:#dbeafe;">Result</div>
                    <div class="lpa-result-swatch" data-templ-result="1" style="background:${resHex};"></div>
                    <button class="a350-btn sq-btn ${M.liveView ? 'active' : ''}" data-action="templ-live-view" type="button">Live<br/>View</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="apply-lpa-templ" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaUsage') {
      const usageRows = [
        { area: 'Zones<br/><strong>First Class</strong><br/><span style="font-size:0.9cqw;">Scenario Control</span>', st: 'Bright<br/>Light Group 1' },
        { area: 'Zones<br/><strong>Premium Economy</strong><br/><span style="font-size:0.9cqw;">Scenario Control</span>', st: 'Bright<br/>Light Group 1' },
        { area: 'Zones<br/><strong>Economy Class</strong><br/><span style="font-size:0.9cqw;">Scenario Control</span>', st: 'Bright<br/>Light Group 1' },
        { area: 'Rooms<br/><strong>Entry 1</strong><br/><span style="font-size:0.9cqw;">Classic Control</span>', st: 'Bright<br/>Light Group 1' },
        { area: 'Rooms<br/><strong>Entry 1</strong><br/><span style="font-size:0.9cqw;">Classic Control</span>', st: 'Bright<br/>Light Group 6' },
        { area: 'Rooms<br/><strong>Entry 2</strong><br/><span style="font-size:0.9cqw;">Scenario Control</span>', st: 'Bright<br/>Light Group 1' },
        { area: 'Rooms<br/><strong>Entry 3</strong><br/><span style="font-size:0.9cqw;">Classic Control</span>', st: 'Bright<br/>Light Group 1' },
        { area: 'Rooms<br/><strong>Entry 4</strong><br/><span style="font-size:0.9cqw;">Classic Control</span>', st: 'Bright<br/>Light Group 1' },
        { area: 'Lav<br/><strong>Lav 83</strong><br/><span style="font-size:0.9cqw;">Lavatory Control</span>', st: 'Hundred Percent Switch<br/>Light Group 3' },
        { area: 'Lav<br/><strong>Lav 84</strong><br/><span style="font-size:0.9cqw;">Lavatory Control</span>', st: 'Maintenance<br/>Light Group 1' },
        { area: 'Lav<br/><strong>Lav 84</strong><br/><span style="font-size:0.9cqw;">Lavatory Control</span>', st: 'Hundred Percent Switch<br/>Light Group 1' },
      ];
      const pageSize = 7;
      const maxPage = Math.max(0, Math.ceil(usageRows.length / pageSize) - 1);
      const pg = Math.max(0, Math.min(maxPage, M.page || 0));
      const slice = usageRows.slice(pg * pageSize, pg * pageSize + pageSize);
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:66%;height:84%;">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> Cabin Illumination >> Modification >> ${escapeHtml(M.name || '')}</div>
          <div class="lcd-modal-body" style="flex-direction:row;gap:0.75cqw;padding:1.0cqh 1.2cqw;">
            <table class="a350-table" style="flex:1;">
              <thead><tr><th style="width:46%;">Area</th><th>Control State</th></tr></thead>
              <tbody>
                ${slice.map((r) => `<tr><td>${r.area}</td><td>${r.st}</td></tr>`).join('')}
              </tbody>
            </table>
            ${renderScrollRail({
              upAttr: 'data-usage-page="-1"',
              downAttr: 'data-usage-page="1"',
              upDisabled: pg <= 0,
              downDisabled: pg >= maxPage,
              showThumb: maxPage > 0,
              thumbTop: maxPage > 0 ? (pg / maxPage) * 55 : 0,
              thumbHeight: 45,
            })}
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Close</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaAutoEdit') {
      const isRead = state.lightsPA.autoTab === 'Reading Lights';
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:${isRead ? '72%' : '48%'};">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> Auto Dimming >> ${escapeHtml(state.lightsPA.autoTab)} >> Edit</div>
          <div class="lcd-modal-body" style="padding:1.4cqh 1.4cqw;">
            <div style="display:flex;justify-content:space-around;gap:1.2cqw;align-items:flex-start;">
              <div>
                <div style="font-size:1.0cqw;font-weight:600;margin-bottom:0.6cqh;">Minimum Level</div>
                ${renderGaugeBox(`${M.minLevel} %`, M.minLevel, 'white', `data-auto-edit="minLevel|5" ${M.minLevel >= 100 ? 'disabled' : ''}`, `data-auto-edit="minLevel|-5" ${M.minLevel <= 0 ? 'disabled' : ''}`)}
              </div>
              <div>
                <div style="font-size:1.0cqw;font-weight:600;margin-bottom:0.6cqh;">Threshold</div>
                ${renderGaugeBox(`${M.threshold} %`, M.threshold, 'cyan', `data-auto-edit="threshold|5" ${M.threshold >= 100 ? 'disabled' : ''}`, `data-auto-edit="threshold|-5" ${M.threshold <= 0 ? 'disabled' : ''}`)}
              </div>
              ${isRead ? `
                <div>
                  <div style="font-size:1.0cqw;font-weight:600;margin-bottom:0.6cqh;">Hysteresis</div>
                  ${renderGaugeBox(`${M.hysteresis} %`, M.hysteresis, 'cyan', `data-auto-edit="hysteresis|5" ${M.hysteresis >= 100 ? 'disabled' : ''}`, `data-auto-edit="hysteresis|-5" ${M.hysteresis <= 0 ? 'disabled' : ''}`)}
                </div>
                <div>
                  <div style="font-size:1.0cqw;font-weight:600;margin-bottom:0.6cqh;">Fade-time</div>
                  ${renderGaugeBox(`${M.fadeSec} s`, Math.min(100, (M.fadeSec / 240) * 100), 'white', `data-auto-edit="fadeSec|10" ${M.fadeSec >= 240 ? 'disabled' : ''}`, `data-auto-edit="fadeSec|-10" ${M.fadeSec <= 0 ? 'disabled' : ''}`)}
                </div>` : ''}
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn sq-btn no-notch" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn sq-btn no-notch" data-action="apply-lpa-auto-edit" type="button">OK</button>
          </div>
        </div>
      `;
    }
  }

  // ==================== 主渲染与硬件状态同步 ====================
  function syncHardwareVisuals() {
    if (el.btnHwCids) {
      el.btnHwCids.classList.toggle('lit-green', state.hardwareMode === 'cids');
      el.btnHwCids.classList.toggle('lit-amber', state.hardwareMode !== 'cids');
    }
    if (el.btnHwMenu) {
      el.btnHwMenu.classList.toggle('lit-green', state.hardwareMode === 'menu');
      el.btnHwMenu.classList.toggle('lit-amber', state.hardwareMode !== 'menu');
    }
    if (el.hkEmer) {
      el.hkEmer.classList.toggle('lit', state.hardkeys.emer);
    }

    document.querySelectorAll('.hk-key[data-hk]').forEach((btn) => {
      const k = btn.getAttribute('data-hk');
      btn.classList.remove('hk-lit-green', 'hk-lit-amber', 'hk-lit-red');
      if (k === 'pedPower' && state.hardkeys.pedPower) btn.classList.add('hk-lit-green');
      if (k === 'lightsMain' && state.lights.mainOn) btn.classList.add('hk-lit-green');
      if (k === 'lavMaint' && state.hardkeys.lavMaint) btn.classList.add('hk-lit-green');
      if (k === 'paxSys' && state.hardkeys.paxSys) btn.classList.add('hk-lit-green');
      if (k === 'screenLock' && state.lockSeconds > 0) btn.classList.add('hk-lit-amber');
      if (k === 'evacCmd' && state.faults.evac) btn.classList.add('hk-lit-red');
      if (k === 'smokeReset' && state.faults.smoke) btn.classList.add('hk-lit-red');
    });

    if (el.lcdAlertBanner) {
      if (state.faults.evac) {
        el.lcdAlertBanner.textContent = 'EVACUATION COMMAND ACTIVE';
        el.lcdAlertBanner.classList.remove('hidden');
      } else {
        el.lcdAlertBanner.classList.add('hidden');
      }
    }

    document.documentElement.style.setProperty('--lcd-brightness', String(0.8 + (state.setup.brightness / 100) * 0.3));
  }

  function syncInstructorDrawer() {
    if (el.btnPhaseGround) el.btnPhaseGround.classList.toggle('active', state.flightPhase === 'ground');
    if (el.btnPhaseInflight) el.btnPhaseInflight.classList.toggle('active', state.flightPhase === 'inflight');
    if (el.btnToggleConfigAuth) {
      el.btnToggleConfigAuth.textContent = state.configUnlocked ? '锁定工程认证' : '一键解锁工程认证';
    }
    const setBadge = (node, active) => {
      if (!node) return;
      node.textContent = active ? '告警中' : '正常';
      node.classList.toggle('active', active);
    };
    setBadge(el.badgeSmoke, state.faults.smoke);
    setBadge(el.badgeWater, state.faults.water);
    setBadge(el.badgeGalley, state.faults.galley);
    setBadge(el.badgeHeater, state.faults.heater);
    setBadge(el.badgeEvac, state.faults.evac);

    if (el.doorToggleGrid) {
      el.doorToggleGrid.innerHTML = DOOR_DEFS.map((d) => {
        const st = state.doors[d.id];
        const cls = st === 'armed' ? 'armed' : st === 'attention' ? 'attn' : 'unlocked';
        const txt = st === 'armed' ? 'Armed' : st === 'attention' ? 'Attention' : 'Unlocked';
        return `<button class="door-toggle-btn" data-toggle-door="${d.id}" type="button">
          <span>Door ${d.id}</span><span class="door-pill ${cls}">${txt}</span>
        </button>`;
      }).join('');
    }
  }

  function render() {
    if (!el.lcdContent) return;
    if (state.hardwareMode === 'menu') {
      el.lcdContent.innerHTML = renderMenuMode();
    } else {
      const map = {
        status: renderStatusPage,
        lights: renderLightsPage,
        temp: renderTempPage,
        doors: renderDoorsPage,
        water: renderWaterPage,
        smoke: renderSmokePage,
        windowDim: renderWindowDimPage,
        humi: renderHumiPage,
        seat: renderSeatPage,
        ifePower: renderIfePowerPage,
        galleyCool: renderGalleyCoolPage,
        sysinfo: renderSysInfoPage,
        fapSetup: renderFapSetupPage,
        levelAdjust: renderLevelAdjustPage,
        layoutSelect: renderLayoutSelectPage,
        cabinProg: renderCabinProgPage,
        swLoad: renderSwLoadPage,
        videoSetUp: renderVideoSetUpPage,
        lightsPA: renderLightsPAPage,
        testDiag: renderTestDiagPage,
      };
      const fn = map[state.page] || renderStatusPage;
      el.lcdContent.innerHTML = fn();
    }
    renderModal();
    syncHardwareVisuals();
    syncInstructorDrawer();
  }

  // ==================== 30 秒 Clean Function 锁屏 ====================
  function startCleanLock() {
    clearInterval(lockTimer);
    state.lockSeconds = 30;
    state.modal = null;
    if (el.screenLockMask) el.screenLockMask.classList.remove('hidden');
    const updateBar = () => {
      const elapsed = 30 - state.lockSeconds;
      if (el.lockElapsed) el.lockElapsed.textContent = `00:${String(elapsed).padStart(2, '0')}`;
      if (el.lockProgressFill) el.lockProgressFill.style.width = `${(elapsed / 30) * 100}%`;
    };
    updateBar();
    syncHardwareVisuals();
    lockTimer = setInterval(() => {
      state.lockSeconds -= 1;
      if (state.lockSeconds <= 0) {
        clearInterval(lockTimer);
        state.lockSeconds = 0;
        if (el.screenLockMask) el.screenLockMask.classList.add('hidden');
        syncHardwareVisuals();
        addLog('30秒清洁锁屏结束');
      } else {
        updateBar();
      }
    }, 1000);
  }

  // ==================== 温度 2 秒延迟升温/降温引擎 ====================
  let tempDebounceTimer = null;
  let tempRampInterval = null;

  function scheduleActualTempRamp() {
    clearTimeout(tempDebounceTimer);
    clearInterval(tempRampInterval);
    tempDebounceTimer = setTimeout(() => {
      tempRampInterval = setInterval(() => {
        let changed = false;
        const step = 0.025; // 50ms * 20 = 0.5°C/s
        state.temp.zones.forEach((z, idx) => {
          const diff = z.temp - z.actualTemp;
          if (Math.abs(diff) > 0.001) {
            z.actualTemp = Math.abs(diff) <= step ? z.temp : z.actualTemp + Math.sign(diff) * step;
            changed = true;
            document.querySelectorAll(`[data-fuse-zone="${idx}"]`).forEach((n) => {
              n.textContent = z.actualTemp.toFixed(1);
            });
          }
        });
        state.temp.rooms.forEach((r) => {
          const diff = r.temp - r.actualTemp;
          if (Math.abs(diff) > 0.001) {
            r.actualTemp = Math.abs(diff) <= step ? r.temp : r.actualTemp + Math.sign(diff) * step;
            changed = true;
            document.querySelectorAll(`[data-fuse-room="${r.name}"]`).forEach((n) => {
              n.textContent = r.actualTemp === 0 ? '0' : r.actualTemp.toFixed(1);
            });
          }
        });
        if (!changed) {
          clearInterval(tempRampInterval);
          tempRampInterval = null;
        }
      }, 50);
    }, 2000);
  }

  // ==================== 288 座 Multi Select 区间计算 ====================
  function parseSeatId(seatId) {
    const m = String(seatId || '').match(/^(\d+)([A-Z])$/);
    if (!m) return null;
    const rowNum = Number(m[1]);
    const rowIdx = SEAT_LAYOUT.findIndex((r) => r.row === rowNum);
    const colIdx = ALL_COLS.indexOf(m[2]);
    if (rowIdx < 0 || colIdx < 0) return null;
    return { rowIdx, colIdx, rowNum, col: m[2] };
  }

  function applySeatRange(seatA, seatB) {
    const a = parseSeatId(seatA);
    const b = parseSeatId(seatB);
    if (!a || !b) return;
    const rMin = Math.min(a.rowIdx, b.rowIdx);
    const rMax = Math.max(a.rowIdx, b.rowIdx);
    const cMin = Math.min(a.colIdx, b.colIdx);
    const cMax = Math.max(a.colIdx, b.colIdx);
    for (let r = rMin; r <= rMax; r++) {
      const rowDef = SEAT_LAYOUT[r];
      for (const col of rowDef.cols) {
        const ci = ALL_COLS.indexOf(col);
        if (ci >= cMin && ci <= cMax) {
          state.seat.inhibited.add(rowDef.row + col);
        }
      }
    }
  }

  // ==================== Lighting Local Scenario 倒计时引擎 ====================
  let lightScenarioInterval = null;

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function getLocalScenarioDuration(sc) {
    if (sc === 'Board/Deboard' || sc === 'Cruise') return 0;
    if (/relax/i.test(sc)) return 180; // Relax 3 分钟
    return 60; // 其余 1 分钟
  }

  function getActiveLightTarget() {
    if (state.lights.tab === 'Zones') return state.lights.zones[state.lights.selectedZone];
    if (state.lights.tab === 'Rooms') return state.lights.rooms[state.lights.selectedRoom];
    return null;
  }

  function syncLightTimerDom() {
    if (state.hardwareMode !== 'cids' || state.page !== 'lights') return;
    const cur = getActiveLightTarget();
    if (cur && cur.timerTotal > 0) {
      const fillEl = document.querySelector('[data-light-timer-fill="active"]');
      const remEl = document.querySelector('[data-light-timer-rem="active"]');
      const totEl = document.querySelector('[data-light-timer-total="active"]');
      const pct = Math.max(0, Math.min(100, ((cur.timerTotal - cur.timerRemain) / cur.timerTotal) * 100));
      if (fillEl) {
        fillEl.style.width = `${pct.toFixed(1)}%`;
        fillEl.classList.toggle('running', cur.timerState === 'running');
        fillEl.classList.toggle('held', cur.timerState === 'held');
      }
      if (remEl) remEl.textContent = formatMMSS(cur.timerRemain);
      if (totEl) totEl.textContent = formatMMSS(cur.timerTotal);
    }
    Object.keys(state.lights.zones).forEach((name) => {
      const z = state.lights.zones[name];
      const node = document.querySelector(`[data-light-zone-status="${name}"]`);
      if (!node) return;
      node.textContent = z.timerTotal > 0 && z.timerState === 'held' ? 'Hold' : z.timerTotal > 0 && z.timerState === 'running' ? formatMMSS(z.timerRemain) : 'End';
    });
    Object.keys(state.lights.rooms).forEach((name) => {
      const r = state.lights.rooms[name];
      const node = document.querySelector(`[data-light-room-status="${name}"]`);
      if (!node) return;
      node.textContent = r.timerTotal > 0 && r.timerState === 'held' ? 'Hold' : r.timerTotal > 0 && r.timerState === 'running' ? formatMMSS(r.timerRemain) : 'End';
    });
  }

  function ensureLightScenarioTimer() {
    if (lightScenarioInterval) return;
    lightScenarioInterval = setInterval(() => {
      let anyRunning = false;
      let anyFinished = false;
      const tickTarget = (item) => {
        if (item.timerTotal > 0 && item.timerState === 'running') {
          item.timerRemain = Math.max(0, item.timerRemain - 1);
          if (item.timerRemain <= 0) {
            item.timerState = 'done';
            anyFinished = true;
          } else {
            anyRunning = true;
          }
        }
      };
      Object.values(state.lights.zones).forEach(tickTarget);
      Object.values(state.lights.rooms).forEach(tickTarget);
      if (!anyRunning) {
        clearInterval(lightScenarioInterval);
        lightScenarioInterval = null;
      }
      if (anyFinished) {
        if (state.hardwareMode === 'cids' && state.page === 'lights') render();
      } else {
        syncLightTimerDom();
      }
    }, 1000);
  }

  // ==================== Video Systems Set-up 2 秒读取转圈 ====================
  let videoLoadTimer = null;

  function clearVideoFeedTimer() {
    if (videoLoadTimer) {
      clearTimeout(videoLoadTimer);
      videoLoadTimer = null;
    }
  }

  function startVideoFeedLoading() {
    clearVideoFeedTimer();
    state.video.preview = true;
    state.video.loading = true;
    videoLoadTimer = setTimeout(() => {
      videoLoadTimer = null;
      if (state.hardwareMode === 'cids' && state.page === 'videoSetUp' && state.configUnlocked && !isInFlightRestricted('videoSetUp') && state.video.preview) {
        state.video.loading = false;
        render();
      }
    }, 2000);
  }

  // ==================== 事件绑定 ====================
  function navigateTo(pageId) {
    if (state.station === '2L' && (pageId === 'layoutSelect' || pageId === 'swLoad')) {
      pageId = 'fapSetup';
    }
    const pageChanged = state.page !== pageId || state.hardwareMode !== 'cids';
    if (pageChanged) {
      state.configUnlocked = false;
      state.ifeUnlocked = false;
      state.seat.multiSelect = false;
      state.seat.multiAnchor = null;
      clearVideoFeedTimer();
      state.video.loading = false;
    }
    state.hardwareMode = 'cids';
    state.page = pageId;
    state.dockExpanded = false;
    state.authBuffer = '';
    if (DOCK_ROW1.some((i) => i.id === pageId)) state.dockRow = 'row1';
    else if (DOCK_ROW2.some((i) => i.id === pageId)) state.dockRow = 'row2';
    else state.dockRow = 'config';

    if (pageId === 'videoSetUp' && state.configUnlocked && !isInFlightRestricted('videoSetUp')) {
      startVideoFeedLoading();
    }
    addLog(`切换页面: ${pageId}`);
    render();
  }

  // 288 座 Multi Select（支持两点选区如 6A→6L + 滑动拖选）、Window Dimming 按压变绿与 Lights P&A 色轮拖拽
  let draggingSeats = false;
  let didDragSeats = false;
  let dragStartSeat = null;
  let dragLastSeat = null;
  let activeWdimBtn = null;
  let draggingWheel = null;

  function applyColorWheelPointer(wheelEl, e) {
    if (!wheelEl || !state.modal || state.modal.type !== 'lpaTempl') return;
    const rect = wheelEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const { ca, cb } = lpaDiskToCaCb(nx, ny);
    state.modal.ca = ca;
    state.modal.cb = cb;
    const disk = lpaCaCbToDisk(ca, cb);
    const cross = wheelEl.querySelector('[data-color-wheel-cross="1"]');
    if (cross) {
      cross.style.left = `${(50 + disk.nx * 50).toFixed(1)}%`;
      cross.style.top = `${(50 + disk.ny * 50).toFixed(1)}%`;
    }
    const resEl = document.querySelector('[data-templ-result="1"]');
    if (resEl) resEl.style.background = lpaResultHex(state.modal.y, ca, cb);
    const caBox = document.querySelector('[data-templ-ca-box="1"]');
    if (caBox) {
      const v = caBox.querySelector('.v-gauge-val');
      const f = caBox.querySelector('.v-gauge-fill');
      if (v) v.textContent = String(ca);
      if (f) f.style.height = `${((ca / 255) * 100).toFixed(1)}%`;
    }
    const cbBox = document.querySelector('[data-templ-cb-box="1"]');
    if (cbBox) {
      const v = cbBox.querySelector('.v-gauge-val');
      const f = cbBox.querySelector('.v-gauge-fill');
      if (v) v.textContent = String(cb);
      if (f) f.style.height = `${((cb / 255) * 100).toFixed(1)}%`;
    }
  }

  if (el.lcdSurface) {
    el.lcdSurface.addEventListener('pointerdown', (e) => {
      const wheelEl = e.target.closest('[data-color-wheel="1"]');
      if (wheelEl && state.modal && state.modal.type === 'lpaTempl') {
        draggingWheel = wheelEl;
        playTouchBeep();
        applyColorWheelPointer(wheelEl, e);
        return;
      }
      const pressBtn = e.target.closest('.wdim-btn[data-wdim], .light-ctrl-btn[data-light-ctrl]');
      if (pressBtn && !pressBtn.disabled) {
        activeWdimBtn = pressBtn;
        pressBtn.classList.add('pressing');
        return;
      }
      const seatBtn = e.target.closest('.seat-cell[data-seat]');
      if (seatBtn && state.seat.multiSelect) {
        draggingSeats = true;
        didDragSeats = false;
        dragStartSeat = seatBtn.dataset.seat;
        dragLastSeat = dragStartSeat;
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (draggingWheel) {
        applyColorWheelPointer(draggingWheel, e);
        return;
      }
    });

    el.lcdSurface.addEventListener('pointermove', (e) => {
      if (!draggingSeats || !state.seat.multiSelect) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const seatBtn = target && target.closest('.seat-cell[data-seat]');
      if (seatBtn && seatBtn.dataset.seat !== dragLastSeat) {
        didDragSeats = true;
        dragLastSeat = seatBtn.dataset.seat;
        seatBtn.classList.add('inhibited');
      }
    });

    const releasePressVisuals = () => {
      if (activeWdimBtn) {
        activeWdimBtn.classList.remove('pressing');
        activeWdimBtn = null;
      }
      if (draggingWheel) {
        draggingWheel = null;
        if (state.modal && state.modal.type === 'lpaTempl') renderModal();
      }
    };

    window.addEventListener('pointercancel', releasePressVisuals);
    window.addEventListener('pointerup', () => {
      releasePressVisuals();
      if (draggingSeats && state.seat.multiSelect) {
        draggingSeats = false;
        if (didDragSeats && dragStartSeat && dragLastSeat && dragStartSeat !== dragLastSeat) {
          applySeatRange(dragStartSeat, dragLastSeat);
          state.seat.multiAnchor = null;
          state.seat.multiSelect = false;
          playTouchBeep();
          addLog(`Multi Select 划选禁用: ${dragStartSeat} → ${dragLastSeat}`);
          render();
        } else if (dragStartSeat) {
          playTouchBeep();
          if (!state.seat.multiAnchor) {
            state.seat.multiAnchor = dragStartSeat;
            addLog(`Multi Select 起点: ${dragStartSeat}`);
            render();
          } else {
            const fromSeat = state.seat.multiAnchor;
            const toSeat = dragStartSeat;
            applySeatRange(fromSeat, toSeat);
            state.seat.multiAnchor = null;
            state.seat.multiSelect = false;
            addLog(`Multi Select 区间禁用: ${fromSeat} → ${toSeat}`);
            render();
          }
        }
        dragStartSeat = null;
        dragLastSeat = null;
        didDragSeats = false;
      }
    });

    el.lcdSurface.addEventListener('click', (e) => {
      const btn = e.target.closest('button, tr.clickable');
      if (!btn || btn.disabled) return;
      playTouchBeep();

      const act = btn.dataset.action;
      if (act === 'screen-off') {
        state.screenOff = true;
        if (el.screenOffMask) el.screenOffMask.classList.remove('hidden');
        return;
      }
      if (act === 'open-caution') {
        state.modal = { type: 'cautionSummary', sel: 0 };
        render();
        return;
      }
      if (act === 'close-modal') {
        state.modal = null;
        render();
        return;
      }
      if (act === 'toggle-dock') {
        state.dockExpanded = !state.dockExpanded;
        render();
        return;
      }
      if (act === 'confirm-clean-lock') {
        startCleanLock();
        return;
      }

      if (btn.dataset.nav || btn.dataset.drawerNav) {
        navigateTo(btn.dataset.nav || btn.dataset.drawerNav);
        return;
      }
      if (btn.dataset.menuNav) {
        state.menuPage = btn.dataset.menuNav;
        render();
        return;
      }

      // Caution Summary Go To
      if (btn.dataset.cautionGoto) {
        const target = btn.dataset.cautionGoto;
        state.modal = null;
        navigateTo(target);
        return;
      }
      if (btn.dataset.cautionRow) {
        const [idx] = btn.dataset.cautionRow.split('|');
        state.modal.sel = Number(idx);
        render();
        return;
      }
      if (btn.dataset.cautionStep) {
        state.modal.sel = Math.max(0, (state.modal.sel || 0) + Number(btn.dataset.cautionStep));
        render();
        return;
      }

      // Lights
      if (btn.dataset.lightsTab) { state.lights.tab = btn.dataset.lightsTab; render(); return; }
      if (btn.dataset.lightsGeneral) {
        const g = btn.dataset.lightsGeneral;
        if (g === 'night') state.lights.nightMode = !state.lights.nightMode;
        if (g === 'main') state.lights.mainOn = !state.lights.mainOn;
        if (g === 'rlon') state.lights.rlOn = true;
        if (g === 'rloff') state.lights.rlOn = false;
        render();
        return;
      }
      if (btn.dataset.selectEntry) { state.lights.selectedEntry = btn.dataset.selectEntry; render(); return; }
      if (btn.dataset.entryMode) {
        const pctMap = { Bright: 100, 'Medium Dim': 65, 'Low Dim': 35 };
        state.lights.entries[state.lights.selectedEntry] = { mode: btn.dataset.entryMode, pct: pctMap[btn.dataset.entryMode] };
        render();
        return;
      }
      if (btn.dataset.selectZone) { state.lights.selectedZone = btn.dataset.selectZone; render(); return; }
      if (btn.dataset.zoneBright !== undefined) {
        const val = Number(btn.dataset.zoneBright);
        const z = state.lights.zones[state.lights.selectedZone];
        z.pct = val;
        z.scenario = val >= 100 ? 'Bright' : 'Off';
        z.localScenario = null;
        z.timerTotal = 0;
        z.timerRemain = 0;
        z.timerState = 'idle';
        render();
        return;
      }
      if (btn.dataset.zoneStep) {
        const z = state.lights.zones[state.lights.selectedZone];
        z.pct = Math.max(0, Math.min(100, z.pct + Number(btn.dataset.zoneStep)));
        render();
        return;
      }
      if (btn.dataset.selectRoom) { state.lights.selectedRoom = btn.dataset.selectRoom; render(); return; }
      if (btn.dataset.roomMode) {
        const pctMap = { Bright: 100, 'Medium Dim': 65, 'Low Dim': 47 };
        const r = state.lights.rooms[state.lights.selectedRoom];
        if (r) {
          r.mode = btn.dataset.roomMode;
          r.scenario = btn.dataset.roomMode;
          r.pct = pctMap[btn.dataset.roomMode] !== undefined ? pctMap[btn.dataset.roomMode] : 47;
        }
        render();
        return;
      }
      if (btn.dataset.roomBright !== undefined) {
        const val = Number(btn.dataset.roomBright);
        const r = state.lights.rooms[state.lights.selectedRoom];
        r.pct = val;
        r.scenario = val >= 100 ? 'Bright' : 'Off';
        r.localScenario = null;
        r.timerTotal = 0;
        r.timerRemain = 0;
        r.timerState = 'idle';
        render();
        return;
      }
      if (btn.dataset.roomStep) {
        const r = state.lights.rooms[state.lights.selectedRoom];
        r.pct = Math.max(0, Math.min(100, r.pct + Number(btn.dataset.roomStep)));
        render();
        return;
      }
      if (act === 'open-entire-scenario') { state.modal = { type: 'entireScenario', val: state.lights.entireScenario }; render(); return; }
      if (act === 'open-local-scenario') {
        const cur = getActiveLightTarget();
        const defaultVal = state.lights.tab === 'Rooms' ? 'Board/Vulcano' : 'Board/Deboard';
        state.modal = { type: 'localScenario', val: (cur && cur.localScenario) || defaultVal };
        render();
        return;
      }
      if (btn.dataset.pickScenario) { state.modal.val = btn.dataset.pickScenario; render(); return; }
      if (btn.dataset.lightCtrl) {
        const cur = getActiveLightTarget();
        if (!cur || cur.timerTotal <= 0 || (cur.timerState !== 'running' && cur.timerState !== 'held')) return;
        const ctrl = btn.dataset.lightCtrl;
        if (ctrl === 'hold') {
          cur.timerState = 'held';
          addLog(`Lighting Scenario Hold (${cur.localScenario})`);
          syncLightTimerDom();
        } else if (ctrl === 'recov') {
          cur.timerState = 'running';
          ensureLightScenarioTimer();
          addLog(`Lighting Scenario Recov (${cur.localScenario})`);
          syncLightTimerDom();
        } else if (ctrl === 'skip') {
          cur.timerRemain = 0;
          cur.timerState = 'done';
          addLog(`Lighting Scenario Skip to End (${cur.localScenario})`);
          render();
        } else if (ctrl === 'repeat') {
          cur.timerRemain = cur.timerTotal;
          cur.timerState = 'running';
          ensureLightScenarioTimer();
          addLog(`Lighting Scenario Repeat (${cur.localScenario})`);
          syncLightTimerDom();
        }
        return;
      }
      if (act === 'apply-scenario') {
        if (state.modal.type === 'entireScenario') {
          const sc = state.modal.val;
          const pctMap = { 'Board/Deboard': 100, Cruise: 60, TTL: 32 };
          const targetPct = pctMap[sc] !== undefined ? pctMap[sc] : 50;
          state.lights.entireScenario = sc;
          Object.keys(state.lights.zones).forEach((zKey) => {
            const z = state.lights.zones[zKey];
            z.scenario = sc;
            z.localScenario = null;
            z.pct = targetPct;
            z.timerTotal = 0;
            z.timerRemain = 0;
            z.timerState = 'idle';
          });
          if (state.lights.rooms['Door 2 Bar Area']) {
            const r = state.lights.rooms['Door 2 Bar Area'];
            r.scenario = sc;
            r.localScenario = null;
            r.pct = targetPct;
            r.timerTotal = 0;
            r.timerRemain = 0;
            r.timerState = 'idle';
          }
          addLog(`Entire Scenario 同步全舱与 Door 2 Bar Area -> ${sc}`);
        } else {
          const cur = getActiveLightTarget();
          const sc = state.modal.val;
          if (cur) {
            cur.scenario = sc;
            cur.localScenario = sc;
            const dur = getLocalScenarioDuration(sc);
            cur.timerTotal = dur;
            cur.timerRemain = dur;
            cur.timerState = dur > 0 ? 'running' : 'done';
            if (dur > 0) ensureLightScenarioTimer();
            addLog(`Local Scenario 启动: ${sc}${dur > 0 ? ` (${formatMMSS(dur)} 倒计时)` : ''}`);
          }
        }
        state.modal = null;
        render();
        return;
      }

      // Temp
      if (btn.dataset.tempTab) { state.temp.tab = btn.dataset.tempTab; render(); return; }
      if (act === 'toggle-temp-dd') { state.temp.dropdownOpen = !state.temp.dropdownOpen; render(); return; }
      if (btn.dataset.tempSubpage) { state.temp.subpage = btn.dataset.tempSubpage; state.temp.dropdownOpen = false; render(); return; }
      if (btn.dataset.tempZone !== undefined) { state.temp.selectedZone = Number(btn.dataset.tempZone); render(); return; }
      if (btn.dataset.tempStep) {
        const z = state.temp.zones[state.temp.selectedZone];
        z.temp = Math.max(18, Math.min(30, z.temp + Number(btn.dataset.tempStep)));
        scheduleActualTempRamp();
        render();
        return;
      }
      if (act === 'temp-reset-all') {
        state.temp.zones.forEach((z) => { z.temp = 22.0; });
        scheduleActualTempRamp();
        render();
        return;
      }
      if (btn.dataset.tempRoom) { state.temp.selectedRoom = btn.dataset.tempRoom; render(); return; }
      if (btn.dataset.tempRoomStep) {
        const r = state.temp.rooms.find((x) => x.name === state.temp.selectedRoom);
        if (r) {
          r.temp = Math.max(15, Math.min(30, r.temp + Number(btn.dataset.tempRoomStep)));
          scheduleActualTempRamp();
        }
        render();
        return;
      }
      if (btn.dataset.tempEntry !== undefined) { state.temp.selectedEntry = Number(btn.dataset.tempEntry); render(); return; }
      if (btn.dataset.tempEntryPage) { state.temp.entryPage += Number(btn.dataset.tempEntryPage); render(); return; }
      if (act === 'temp-level-high') { state.temp.entries[state.temp.selectedEntry].val = 'High'; render(); return; }
      if (act === 'temp-level-low') { state.temp.entries[state.temp.selectedEntry].val = 'Low'; render(); return; }
      if (act === 'toggle-heater-room') { state.temp.heaterRoomOn = !state.temp.heaterRoomOn; render(); return; }
      if (act === 'toggle-heater-entry') {
        const cur = state.temp.entries[state.temp.selectedEntry];
        cur.status = cur.status === 'On' ? 'Off' : 'On';
        render();
        return;
      }

      // Water
      if (act === 'toggle-auto-flush') { state.water.autoFlush = !state.water.autoFlush; render(); return; }
      if (act === 'open-water-preselect') { state.modal = { type: 'waterPreselect', val: state.water.preSelectPct }; render(); return; }
      if (btn.dataset.preselectStep) {
        state.modal.val = Math.max(0, Math.min(100, state.modal.val + Number(btn.dataset.preselectStep)));
        render();
        return;
      }
      if (act === 'apply-preselect') { state.water.preSelectPct = state.modal.val; state.modal = null; render(); return; }

      // Window Dim & Humi (Window Dimming 瞬时按压变绿、松开恢复)
      if (btn.dataset.wdim) {
        const [side, level] = btn.dataset.wdim.split('|');
        state.windowDim.side = side;
        state.windowDim.level = level;
        addLog(`Window Dimming: ${side} -> ${level}`);
        return;
      }
      if (act === 'toggle-wdim-local') { state.windowDim.localControl = !state.windowDim.localControl; render(); return; }
      if (btn.dataset.humiSel) { state.humi.selected = btn.dataset.humiSel; render(); return; }
      if (act === 'toggle-humi') { state.humi.groups[state.humi.selected] = !state.humi.groups[state.humi.selected]; render(); return; }
      if (act === 'reset-humi') { state.humi.groups[state.humi.selected] = true; render(); return; }

      // Seat Settings
      if (btn.dataset.seatTab) { state.seat.tab = btn.dataset.seatTab; render(); return; }
      if (btn.dataset.seat && !state.seat.multiSelect) {
        const s = btn.dataset.seat;
        if (state.seat.inhibited.has(s)) state.seat.inhibited.delete(s);
        else state.seat.inhibited.add(s);
        render();
        return;
      }
      if (btn.dataset.seatPage) { state.seat.page += Number(btn.dataset.seatPage); render(); return; }
      if (act === 'seat-enable-all') { state.seat.inhibited.clear(); render(); return; }
      if (act === 'seat-inhibit-all') {
        SEAT_LAYOUT.forEach((r) => r.cols.forEach((c) => state.seat.inhibited.add(r.row + c)));
        render();
        return;
      }
      if (act === 'seat-multi-select') {
        state.seat.multiSelect = !state.seat.multiSelect;
        state.seat.multiAnchor = null;
        render();
        return;
      }
      if (btn.dataset.chimeInhibit) {
        const c = btn.dataset.chimeInhibit;
        state.seat.chimeInhibit[c] = !state.seat.chimeInhibit[c];
        render();
        return;
      }
      if (btn.dataset.paxReset) { showToast(`PAX Call Reset: ${btn.dataset.paxReset}`); return; }
      if (act === 'seat-select-tab') { state.seat.tab = 'Passenger Call'; render(); return; }
      if (act === 'open-qwerty') { state.modal = { type: 'qwerty', text: state.seat.readingText }; render(); return; }
      if (btn.dataset.qwerty !== undefined) {
        const k = btn.dataset.qwerty;
        if (k === 'CLEAR') state.modal.text = '';
        else if (k === '<-') state.modal.text = state.modal.text.slice(0, -1);
        else state.modal.text += k;
        render();
        return;
      }
      if (act === 'apply-qwerty') { state.seat.readingText = state.modal.text; state.modal = null; render(); return; }

      // IFE Power (同子菜单内切换子页/页签免重复输密，离开子菜单后才重锁)
      if (act === 'toggle-ife-dd') { state.ife.dropdownOpen = !state.ife.dropdownOpen; render(); return; }
      if (btn.dataset.ifeSubpage) {
        state.ife.subpage = btn.dataset.ifeSubpage;
        state.ife.dropdownOpen = false;
        state.authBuffer = '';
        render();
        return;
      }
      if (btn.dataset.ifeTab) {
        state.ife.tab = btn.dataset.ifeTab;
        state.authBuffer = '';
        render();
        return;
      }
      if (btn.dataset.ifeToggle) {
        const k = btn.dataset.ifeToggle;
        state.ife.zonePower[k] = !state.ife.zonePower[k];
        render();
        return;
      }
      if (btn.dataset.ifeMonument) {
        const k = btn.dataset.ifeMonument;
        state.ife.monuments[k] = !state.ife.monuments[k];
        addLog(`IFE Monuments ${k} Power -> ${state.ife.monuments[k] ? 'ON' : 'OFF'}`);
        render();
        return;
      }

      // Galley Cool & SysInfo
      if (btn.dataset.galleySel !== undefined) { state.galley.selected = Number(btn.dataset.galleySel); render(); return; }
      if (btn.dataset.galleyPage) { state.galley.page += Number(btn.dataset.galleyPage); render(); return; }
      if (btn.dataset.sysinfoTab) { state.sysinfoTab = btn.dataset.sysinfoTab; render(); return; }

      // FAP Set-up & Config
      if (btn.dataset.setupStep) {
        const [k, delta] = btn.dataset.setupStep.split('|');
        state.setup[k] = Math.max(0, Math.min(100, state.setup[k] + Number(delta)));
        render();
        return;
      }
      if (act === 'toggle-touch-click') { state.setup.touchClick = !state.setup.touchClick; render(); return; }
      if (act === 'setup-load' || act === 'setup-save' || act === 'cf-remove-cam' || act === 'cf-remove-obrm') {
        showToast('Setting updated');
        return;
      }

      // Auth Keypad
      if (btn.dataset.authDigit !== undefined) {
        if (state.authBuffer.length < 3) state.authBuffer += btn.dataset.authDigit;
        render();
        return;
      }
      if (btn.dataset.authClear) { state.authBuffer = ''; render(); return; }
      if (btn.dataset.authOk) {
        const target = btn.dataset.authOk;
        const expected = target === 'unknown' ? null : target === 'config' ? ACCESS_CODE_CONFIG : ACCESS_CODE_OTHER;
        if (expected && state.authBuffer === expected) {
          state.authBuffer = '';
          if (target === 'ife') state.ifeUnlocked = true;
          else {
            state.configUnlocked = true;
            if (state.page === 'videoSetUp' && !isInFlightRestricted('videoSetUp')) {
              startVideoFeedLoading();
            }
          }
          addLog(`认证通过 (${target})`);
          render();
        } else {
          state.authBuffer = '';
          const titleMap = {
            ife: 'IFE Power >> Information',
            swLoad: 'Software Loading >> Information',
            testDiag: 'TDF >> Information',
          };
          state.modal = { type: 'infoError', title: titleMap[state.page] || titleMap[target] || 'Information' };
          addLog(`认证失败 (${state.page})`);
          render();
        }
        return;
      }

      // Level Adjust
      if (btn.dataset.levelTab) { state.level.tab = btn.dataset.levelTab; state.level.selected = 0; state.level.page = 0; render(); return; }
      if (btn.dataset.levelRow !== undefined) { state.level.selected = Number(btn.dataset.levelRow); render(); return; }
      if (btn.dataset.levelRowStep) {
        const listMap = { Zones: state.level.zones, Entries: state.level.entries, Rooms: state.level.rooms, Lavatories: state.level.lavs };
        const list = listMap[state.level.tab];
        state.level.selected = Math.max(0, Math.min(list.length - 1, state.level.selected + Number(btn.dataset.levelRowStep)));
        render();
        return;
      }
      if (btn.dataset.levelPage) { state.level.page += Number(btn.dataset.levelPage); render(); return; }
      if (btn.dataset.volStep) {
        const [field, delta] = btn.dataset.volStep.split('|');
        const listMap = { Zones: state.level.zones, Entries: state.level.entries, Rooms: state.level.rooms, Lavatories: state.level.lavs };
        const cur = listMap[state.level.tab][state.level.selected];
        if (cur) cur[field] = Math.max(-12, Math.min(6, cur[field] + Number(delta)));
        render();
        return;
      }
      if (act === 'level-default') {
        const listMap = { Zones: state.level.zones, Entries: state.level.entries, Rooms: state.level.rooms, Lavatories: state.level.lavs };
        const isLav = state.level.tab === 'Lavatories';
        listMap[state.level.tab].forEach((r) => { r.ann = isLav ? 0 : -2; r.chime = 0; });
        render();
        return;
      }

      // Layout / Cabin Prog / Video / Lights P&A
      if (btn.dataset.layoutTab) { state.layoutTab = btn.dataset.layoutTab; render(); return; }
      if (btn.dataset.cprogTab) { state.cabinProgTab = btn.dataset.cprogTab; render(); return; }
      if (btn.dataset.cprogSel !== undefined) { state.cabinProgSelected = Number(btn.dataset.cprogSel); render(); return; }
      if (btn.dataset.cprogStep) {
        const b = state.cabinProgBoundaries[state.cabinProgSelected];
        const d = Number(btn.dataset.cprogStep);
        if (b.botSr + d > b.topSr && b.botSr + d <= b.max) b.botSr += d;
        render();
        return;
      }
      if (act === 'video-preview') {
        if (state.video.preview) {
          clearVideoFeedTimer();
          state.video.preview = false;
          state.video.loading = false;
          addLog('关闭 Video Preview 画面');
        } else {
          startVideoFeedLoading();
          addLog('开启 Video Preview（读取中 2s）');
        }
        render();
        return;
      }
      if (act === 'video-default') {
        state.video.brightness = 0;
        addLog('Video Brightness 恢复默认 0');
        render();
        return;
      }
      if (btn.dataset.videoBright) {
        state.video.brightness = Math.max(-50, Math.min(50, state.video.brightness + Number(btn.dataset.videoBright)));
        addLog(`Video Brightness -> ${state.video.brightness}`);
        render();
        return;
      }
      // Lights P&A 全量交互（Assignment / Modification / Colour Adjustment / Auto Dimming / Filter）
      if (act === 'toggle-lpa-dd') { state.lightsPA.dropdownOpen = !state.lightsPA.dropdownOpen; render(); return; }
      if (btn.dataset.lpaSubpage) { state.lightsPA.subpage = btn.dataset.lpaSubpage; state.lightsPA.dropdownOpen = false; render(); return; }
      if (btn.dataset.lpaTab) { state.lightsPA.tab = btn.dataset.lpaTab; render(); return; }
      if (btn.dataset.lpaAutotab) {
        state.lightsPA.autoTab = btn.dataset.lpaAutotab;
        state.lightsPA.autoPage = 0;
        const len = (state.lightsPA.autoDimming[state.lightsPA.autoTab] || []).length;
        state.lightsPA.autoSelected = len > 0 ? [0] : [];
        render();
        return;
      }
      if (act === 'lpa-save-all') {
        state.lightsPA.modifiedCount += 1;
        state.lightsPA.dirty = false;
        showToast(`Layout 1 Saved (Count ${String(state.lightsPA.modifiedCount).padStart(3, '0')})`);
        addLog(`Lights P&A Save All -> Count ${String(state.lightsPA.modifiedCount).padStart(3, '0')}`);
        render();
        return;
      }
      if (btn.dataset.lpaAssignRow !== undefined) {
        const id = Number(btn.dataset.lpaAssignRow);
        const LP = state.lightsPA;
        if (LP.assignMulti) {
          const i = LP.assignSelected.indexOf(id);
          if (i >= 0) LP.assignSelected.splice(i, 1);
          else LP.assignSelected.push(id);
        } else {
          LP.assignSelected = [id];
        }
        render();
        return;
      }
      if (btn.dataset.lpaAssignPage) { state.lightsPA.assignPage = Math.max(0, state.lightsPA.assignPage + Number(btn.dataset.lpaAssignPage)); render(); return; }
      if (act === 'lpa-assign-multi') { state.lightsPA.assignMulti = !state.lightsPA.assignMulti; render(); return; }
      if (act === 'lpa-assign-desel') { state.lightsPA.assignSelected = []; render(); return; }
      if (act === 'open-lpa-assign-edit') {
        const filtered = getFilteredLpaAssignments();
        const rowIds = state.lightsPA.assignSelected.filter((id) => filtered.some((r) => r.id === id));
        if (!rowIds.length) return;
        const firstRow = state.lightsPA.assignments.find((r) => r.id === rowIds[0]);
        state.modal = { type: 'lpaAssignEdit', rowIds, templateId: (firstRow && firstRow.templateId) || 'F4000-100%' };
        render();
        return;
      }
      if (btn.dataset.assignPickTempl) { state.modal.templateId = btn.dataset.assignPickTempl; render(); return; }
      if (act === 'apply-lpa-assign-edit') {
        const M = state.modal;
        M.rowIds.forEach((id) => {
          const row = state.lightsPA.assignments.find((r) => r.id === id);
          if (row) {
            row.templateId = M.templateId;
            row.colDisabled = false;
            delete row.labelOnly;
          }
        });
        state.lightsPA.dirty = true;
        addLog(`Lights P&A Assignment 指定模板 -> ${M.templateId}`);
        state.modal = null;
        render();
        return;
      }
      if (btn.dataset.lpaModRow !== undefined) { state.lightsPA.modSelected = Number(btn.dataset.lpaModRow); render(); return; }
      if (btn.dataset.lpaModPage) { state.lightsPA.modPage = Math.max(0, state.lightsPA.modPage + Number(btn.dataset.lpaModPage)); render(); return; }
      if (btn.dataset.lpaModStep) {
        const LP = state.lightsPA;
        LP.modSelected = Math.max(0, Math.min(LP.templates.length - 1, LP.modSelected + Number(btn.dataset.lpaModStep)));
        LP.modPage = Math.floor(LP.modSelected / 6);
        render();
        return;
      }
      if (act === 'lpa-live-play') {
        state.lightsPA.livePlay = !state.lightsPA.livePlay;
        const t = state.lightsPA.templates[state.lightsPA.modSelected];
        showToast(state.lightsPA.livePlay ? `Live Play: ${t ? t.name : 'Active'}` : 'Live Play Stopped');
        render();
        return;
      }
      if (act === 'open-lpa-filter') {
        state.modal = { type: 'lpaFilter', sel: 0, draft: { ...state.lightsPA.filter } };
        render();
        return;
      }
      if (btn.dataset.filterCat !== undefined) { state.modal.sel = Number(btn.dataset.filterCat); render(); return; }
      if (btn.dataset.filterPick) {
        const [k, v] = btn.dataset.filterPick.split('|');
        state.modal.draft[k] = state.modal.draft[k] === v ? null : v;
        render();
        return;
      }
      if (act === 'clear-lpa-filter') {
        state.modal.draft = { areaType: null, controlMode: null, controlState: null, template: null, lightGroup: null, dayNight: null };
        render();
        return;
      }
      if (act === 'apply-lpa-filter') {
        state.lightsPA.filter = { ...state.modal.draft };
        state.lightsPA.assignPage = 0;
        const filtered = getFilteredLpaAssignments();
        state.lightsPA.assignSelected = filtered.length ? [filtered[0].id] : [];
        state.modal = null;
        render();
        return;
      }
      if (act === 'open-lpa-templ') {
        const t = state.lightsPA.templates[state.lightsPA.modSelected] || state.lightsPA.templates[0];
        state.modal = { type: 'lpaTempl', idx: state.lightsPA.modSelected, name: t.name, y: t.y, ca: t.ca, cb: t.cb, fadeSec: t.fadeSec, liveView: false };
        render();
        return;
      }
      if (btn.dataset.templY) { state.modal.y = Math.max(0, Math.min(510, state.modal.y + Number(btn.dataset.templY))); render(); return; }
      if (btn.dataset.templCa) { state.modal.ca = Math.max(0, Math.min(255, state.modal.ca + Number(btn.dataset.templCa))); render(); return; }
      if (btn.dataset.templCb) { state.modal.cb = Math.max(0, Math.min(255, state.modal.cb + Number(btn.dataset.templCb))); render(); return; }
      if (btn.dataset.templFade) { state.modal.fadeSec = Math.max(0, Math.min(300, Number((state.modal.fadeSec + Number(btn.dataset.templFade)).toFixed(3)))); render(); return; }
      if (btn.dataset.templFadeReset) { state.modal.fadeSec = state.modal.fadeSec === 5.0 ? 2.0 : 5.0; render(); return; }
      if (act === 'templ-live-view') {
        state.modal.liveView = !state.modal.liveView;
        showToast(state.modal.liveView ? 'Live View Active' : 'Live View Off');
        render();
        return;
      }
      if (act === 'apply-lpa-templ') {
        const M = state.modal;
        const t = state.lightsPA.templates[M.idx];
        if (t) {
          t.y = M.y;
          t.ca = M.ca;
          t.cb = M.cb;
          t.fadeSec = M.fadeSec;
          state.lightsPA.dirty = true;
          addLog(`修改灯光模板 ${t.name}: Y=${t.y}, Ca=${t.ca}, Cb=${t.cb}, Fade=${lpaFormatFade(t.fadeSec)}`);
        }
        state.modal = null;
        render();
        return;
      }
      if (act === 'open-lpa-usage') {
        const t = state.lightsPA.templates[state.lightsPA.modSelected];
        state.modal = { type: 'lpaUsage', name: t ? t.name : '', page: 0 };
        render();
        return;
      }
      if (btn.dataset.usagePage) { state.modal.page = Math.max(0, (state.modal.page || 0) + Number(btn.dataset.usagePage)); render(); return; }
      if (btn.dataset.lpaAutoRow !== undefined) {
        const idx = Number(btn.dataset.lpaAutoRow);
        const LP = state.lightsPA;
        if (LP.autoMulti) {
          const i = LP.autoSelected.indexOf(idx);
          if (i >= 0) LP.autoSelected.splice(i, 1);
          else LP.autoSelected.push(idx);
        } else {
          LP.autoSelected = [idx];
        }
        render();
        return;
      }
      if (btn.dataset.lpaAutoPage) { state.lightsPA.autoPage = Math.max(0, state.lightsPA.autoPage + Number(btn.dataset.lpaAutoPage)); render(); return; }
      if (act === 'lpa-auto-multi') { state.lightsPA.autoMulti = !state.lightsPA.autoMulti; render(); return; }
      if (act === 'lpa-auto-desel') { state.lightsPA.autoSelected = []; render(); return; }
      if (act === 'open-lpa-auto-edit') {
        const list = state.lightsPA.autoDimming[state.lightsPA.autoTab] || [];
        const indices = state.lightsPA.autoSelected.filter((i) => i >= 0 && i < list.length);
        if (!indices.length) return;
        const first = list[indices[0]];
        state.modal = {
          type: 'lpaAutoEdit',
          indices,
          minLevel: first.minLevel,
          threshold: first.threshold,
          hysteresis: first.hysteresis || 0,
          fadeSec: first.fadeSec || 120,
        };
        render();
        return;
      }
      if (btn.dataset.autoEdit) {
        const [field, delta] = btn.dataset.autoEdit.split('|');
        const maxVal = field === 'fadeSec' ? 240 : 100;
        state.modal[field] = Math.max(0, Math.min(maxVal, state.modal[field] + Number(delta)));
        render();
        return;
      }
      if (act === 'apply-lpa-auto-edit') {
        const M = state.modal;
        const list = state.lightsPA.autoDimming[state.lightsPA.autoTab] || [];
        M.indices.forEach((i) => {
          const item = list[i];
          if (item) {
            item.minLevel = M.minLevel;
            item.threshold = M.threshold;
            if (state.lightsPA.autoTab === 'Reading Lights') {
              item.hysteresis = M.hysteresis;
              item.fadeSec = M.fadeSec;
            }
          }
        });
        state.lightsPA.dirty = true;
        addLog(`Auto Dimming (${state.lightsPA.autoTab}) 已更新`);
        state.modal = null;
        render();
        return;
      }

      // MENU Actions
      if (act === 'toggle-wifi') { state.menu.wifiOn = !state.menu.wifiOn; render(); return; }
      if (act === 'restart-wifi') {
        state.menu.wifiRestarting = true;
        state.menu.telemedicineOk = false;
        render();
        setTimeout(() => {
          state.menu.wifiRestarting = false;
          state.menu.telemedicineOk = true;
          render();
        }, 2000);
        return;
      }
      if (act === 'show-wifi-pwd') { showToast('One Flight Password: A350-CREW-787'); return; }
    });
  }

  // 硬件中框 CIDS / MENU 键
  if (el.btnHwCids) {
    el.btnHwCids.addEventListener('click', () => {
      playHardkeyClick();
      if (state.hardwareMode !== 'cids') {
        state.configUnlocked = false;
        state.ifeUnlocked = false;
        state.authBuffer = '';
      }
      state.hardwareMode = 'cids';
      addLog('切换至 CIDS 模式');
      render();
    });
  }
  if (el.btnHwMenu) {
    el.btnHwMenu.addEventListener('click', () => {
      playHardkeyClick();
      state.configUnlocked = false;
      state.ifeUnlocked = false;
      state.authBuffer = '';
      state.hardwareMode = 'menu';
      state.menuPage = 'appMenu';
      addLog('切换至 MENU 应用模式');
      render();
    });
  }

  // 保护盖与硬键
  if (el.coverClosedTrigger) {
    el.coverClosedTrigger.addEventListener('click', () => {
      state.coverOpen = true;
      playCoverSound();
      el.coverClosedTrigger.classList.add('hidden');
      if (el.coverCloseBar) el.coverCloseBar.classList.remove('hidden');
      addLog('掀开底部保护盖');
    });
  }
  if (el.coverCloseBar) {
    el.coverCloseBar.addEventListener('click', () => {
      state.coverOpen = false;
      playCoverSound();
      el.coverCloseBar.classList.add('hidden');
      if (el.coverClosedTrigger) el.coverClosedTrigger.classList.remove('hidden');
      addLog('合上底部保护盖');
    });
  }

  document.querySelectorAll('[data-hk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.coverOpen) return;
      playHardkeyClick();
      const hk = btn.getAttribute('data-hk');
      if (hk === 'emer') {
        state.hardkeys.emer = !state.hardkeys.emer;
        if (state.hardkeys.emer) playCabinChime();
        addLog(`EMER ${state.hardkeys.emer ? '接通' : '断开'}`);
      } else if (hk === 'pedPower') {
        state.hardkeys.pedPower = !state.hardkeys.pedPower;
      } else if (hk === 'lightsMain') {
        state.lights.mainOn = !state.lights.mainOn;
      } else if (hk === 'lavMaint') {
        state.hardkeys.lavMaint = !state.hardkeys.lavMaint;
      } else if (hk === 'paxSys') {
        state.hardkeys.paxSys = !state.hardkeys.paxSys;
      } else if (hk === 'screenLock') {
        state.modal = { type: 'cleanConfirm' };
        addLog('请求 30 秒清洁锁屏');
      } else if (hk === 'evacCmd') {
        state.faults.evac = true;
        syncAlarmLoop();
        addLog('触发 EVAC CMD 撤离警报');
      } else if (hk === 'evacReset') {
        state.faults.evac = false;
        syncAlarmLoop();
        addLog('复位 EVAC 撤离警报');
      } else if (hk === 'smokeReset') {
        state.faults.smoke = false;
        addLog('复位烟雾告警');
      }
      render();
    });
  });

  if (el.screenOffMask) {
    el.screenOffMask.addEventListener('click', () => {
      state.screenOff = false;
      el.screenOffMask.classList.add('hidden');
      playTouchBeep();
    });
  }

  // 顶部 1L / 2L 切换
  if (el.panelSwitcher) {
    el.panelSwitcher.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-station]');
      if (!tab) return;
      const st = tab.dataset.station;
      state.station = st;
      el.panelSwitcher.querySelectorAll('.panel-tab').forEach((t) => {
        const active = t.dataset.station === st;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (st === '2L' && (state.page === 'layoutSelect' || state.page === 'swLoad')) {
        state.page = 'fapSetup';
      }
      addLog(`切换面板位置: ${st} FAP`);
      render();
    });
  }

  // 顶部音效 / 说明 / 教员控制台
  if (el.btnSound) {
    el.btnSound.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      const dot = el.btnSound.querySelector('.pill-dot');
      if (dot) dot.classList.toggle('active', state.soundEnabled);
      el.btnSound.innerHTML = `<span class="pill-dot ${state.soundEnabled ? 'active' : ''}"></span> 音效: ${state.soundEnabled ? '开' : '关'}`;
      syncAlarmLoop();
    });
  }
  if (el.btnGuide && el.guideModalOverlay) {
    el.btnGuide.addEventListener('click', () => el.guideModalOverlay.classList.remove('hidden'));
  }
  if (el.btnCloseGuide && el.guideModalOverlay) {
    el.btnCloseGuide.addEventListener('click', () => el.guideModalOverlay.classList.add('hidden'));
  }
  if (el.btnInstructor && el.instructorDrawer) {
    el.btnInstructor.addEventListener('click', () => el.instructorDrawer.classList.toggle('hidden'));
  }
  if (el.btnCloseDrawer && el.instructorDrawer) {
    el.btnCloseDrawer.addEventListener('click', () => el.instructorDrawer.classList.add('hidden'));
  }

  // 教员控制项
  if (el.btnPhaseGround) {
    el.btnPhaseGround.addEventListener('click', () => {
      state.flightPhase = 'ground';
      if (state.page === 'videoSetUp' && state.configUnlocked) startVideoFeedLoading();
      addLog('教员切换: 地面状态');
      render();
    });
  }
  if (el.btnPhaseInflight) {
    el.btnPhaseInflight.addEventListener('click', () => {
      state.flightPhase = 'inflight';
      clearVideoFeedTimer();
      state.video.loading = false;
      addLog('教员切换: 空中状态');
      render();
    });
  }
  if (el.btnToggleConfigAuth) {
    el.btnToggleConfigAuth.addEventListener('click', () => {
      state.configUnlocked = !state.configUnlocked;
      state.ifeUnlocked = state.configUnlocked;
      if (state.configUnlocked && state.page === 'videoSetUp' && !isInFlightRestricted('videoSetUp')) {
        startVideoFeedLoading();
      } else {
        clearVideoFeedTimer();
        state.video.loading = false;
      }
      addLog(`教员${state.configUnlocked ? '解锁' : '锁定'}工程认证`);
      render();
    });
  }
  if (el.btnResetAll) {
    el.btnResetAll.addEventListener('click', () => {
      state.faults = { smoke: false, water: true, galley: true, heater: true, evac: false };
      Object.keys(state.doors).forEach((k) => { state.doors[k] = 'armed'; });
      stopEvacLoop();
      state.modal = null;
      navigateTo('status');
    });
  }
  if (el.doorToggleGrid) {
    el.doorToggleGrid.addEventListener('click', (e) => {
      const b = e.target.closest('[data-toggle-door]');
      if (!b) return;
      const id = b.dataset.toggleDoor;
      const order = ['armed', 'attention', 'unlocked'];
      state.doors[id] = order[(order.indexOf(state.doors[id]) + 1) % 3];
      addLog(`教员修改 Door ${id} -> ${state.doors[id]}`);
      render();
    });
  }
  if (el.faultSmoke) el.faultSmoke.addEventListener('click', () => { state.faults.smoke = !state.faults.smoke; render(); });
  if (el.faultWater) el.faultWater.addEventListener('click', () => { state.faults.water = !state.faults.water; render(); });
  if (el.faultGalley) el.faultGalley.addEventListener('click', () => { state.faults.galley = !state.faults.galley; render(); });
  if (el.faultHeater) el.faultHeater.addEventListener('click', () => { state.faults.heater = !state.faults.heater; render(); });
  if (el.faultEvac) {
    el.faultEvac.addEventListener('click', () => {
      state.faults.evac = !state.faults.evac;
      syncAlarmLoop();
      render();
    });
  }
  if (el.faultClearAll) {
    el.faultClearAll.addEventListener('click', () => {
      state.faults = { smoke: false, water: false, galley: false, heater: false, evac: false };
      Object.keys(state.doors).forEach((k) => { state.doors[k] = 'armed'; });
      syncAlarmLoop();
      addLog('教员清除全部告警');
      render();
    });
  }
  if (el.btnClearLog && el.actionLog) {
    el.btnClearLog.addEventListener('click', () => { state.logs = []; el.actionLog.innerHTML = ''; });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.faults.evac && state.soundEnabled) {
      syncAlarmLoop();
    }
  });

  probeDefaultEvacAudio();
  render();
})();
