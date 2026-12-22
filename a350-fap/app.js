(() => {
  'use strict';

  const ACCESS_CODE = '123';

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
    { id: '1L', x: 64, y: 42, w: 7, h: 17, tilt: 11, labelX: 22, labelY: 53 },
    { id: '1R', x: 109, y: 42, w: 7, h: 17, tilt: -11, labelX: 124, labelY: 53 },
    { id: '2L', x: 56, y: 106, w: 7, h: 18, tilt: 0, labelX: 16, labelY: 118 },
    { id: '2R', x: 117, y: 106, w: 7, h: 18, tilt: 0, labelX: 130, labelY: 118 },
    { id: '3L', x: 56, y: 234, w: 7, h: 18, tilt: 0, labelX: 16, labelY: 246 },
    { id: '3R', x: 117, y: 234, w: 7, h: 18, tilt: 0, labelX: 130, labelY: 246 },
    { id: '4L', x: 63, y: 316, w: 7, h: 17, tilt: -9, labelX: 22, labelY: 328 },
    { id: '4R', x: 110, y: 316, w: 7, h: 17, tilt: 9, labelX: 124, labelY: 328 },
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
        'Business Class': { scenario: 'TTL', pct: 32 },
        'Premium Economy': { scenario: 'TTL', pct: 32 },
        'Economy Class': { scenario: 'TTL', pct: 32 },
      },
      selectedRoom: 'Door 2 Bar Area',
      rooms: {
        'Door 2 Bar Area': { scenario: 'TTL', pct: 43 },
        'ECO Galley': { scenario: 'Low Dim', pct: 47 },
        'YC AFT Galley': { scenario: 'Low Dim', pct: 47 },
      },
    },

    // 温度与加热器
    temp: {
      subpage: 'Temperature Selection', // 'Temperature Selection' | 'Heater Control'
      dropdownOpen: false,
      tab: 'Zones', // 'Zones' | 'Rooms' | 'Entries'
      selectedZone: 6, // index 0..6
      zones: [
        { name: 'Seat Rows 1-8', temp: 24.0 },
        { name: 'Seat Rows 9-12', temp: 24.0 },
        { name: 'Seat Rows 15-16', temp: 24.0 },
        { name: 'Seat Rows 25-32', temp: 24.0 },
        { name: 'Seat Rows 33-39', temp: 24.0 },
        { name: 'Seat Rows 61-69', temp: 24.0 },
        { name: 'Seat Rows 70-76', temp: 24.0 },
      ],
      selectedRoom: 'CCRC',
      rooms: [
        { name: 'FCRC', temp: 23.0, min: 15, max: 30 },
        { name: 'CCRC', temp: 23.0, min: 15, max: 30 },
        { name: 'Aft Galley', temp: 0, min: 0, max: 30 },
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
    },

    // 厨房制冷
    galley: {
      page: 0,
      selected: 0,
      units: [
        { name: 'G1F-ACU', on: false, set: 4.0, actual: 12.0, x: 102, y: 46 },
        { name: 'G1A-ACU', on: true, set: 4.0, actual: 5.0, x: 86, y: 68 },
        { name: 'G2F-ACU', on: true, set: 4.0, actual: 3.0, x: 86, y: 102 },
        { name: 'B2A-LH ACU', on: true, set: 4.0, actual: 3.0, x: 86, y: 122 },
        { name: 'B2A-RH ACU', on: false, set: 4.0, actual: 4.0, x: 86, y: 234 },
        { name: 'G3A-ACU', on: true, set: 4.0, actual: 3.5, x: 86, y: 312 },
        { name: 'G4F-ACU', on: true, set: 4.0, actual: 3.5, x: 86, y: 326 },
        { name: 'G4AR-ACU', on: true, set: 4.0, actual: 3.5, x: 98, y: 344 },
        { name: 'G4AL-ACU', on: true, set: 4.0, actual: 3.0, x: 74, y: 344 },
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
      loading: false,
      brightness: 0,
    },

    lightsPA: {
      subpage: 'Cabin Illumination',
      dropdownOpen: false,
      tab: 'Assignment',
      autoTab: 'Passenger Signs',
      selectedRow: 0,
      filterText: '',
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

  // ==================== 音频引擎 ====================
  let audioCtx = null;
  let evacBuffer = null;
  let evacSource = null;
  let evacProbePromise = null;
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

  async function probeDefaultEvacAudio() {
    if (evacBuffer) return evacBuffer;
    if (evacProbePromise) return evacProbePromise;
    evacProbePromise = (async () => {
      const ctx = getAudioCtx();
      if (!ctx) return null;
      const tryDecode = async (url) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const buf = await res.arrayBuffer();
        return ctx.decodeAudioData(buf);
      };
      try {
        evacBuffer = await tryDecode('./assets/evac.wav');
        return evacBuffer;
      } catch (_) {
        try {
          const r = await fetch('/api/has-evac-audio');
          const d = await r.json();
          if (d && d.url) {
            evacBuffer = await tryDecode('./' + d.url);
            return evacBuffer;
          }
        } catch (__) {
          return null;
        }
      }
      return null;
    })();
    return evacProbePromise;
  }

  function stopEvacLoop() {
    if (evacSource) {
      try {
        evacSource.stop();
        evacSource.disconnect();
      } catch (_) {}
      evacSource = null;
    }
  }

  async function syncAlarmLoop() {
    if (!state.faults.evac || !state.soundEnabled) {
      stopEvacLoop();
      return;
    }
    if (evacSource) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const buf = await probeDefaultEvacAudio();
    if (!buf || !state.faults.evac || !state.soundEnabled || evacSource) return;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = buf.duration;
    gain.gain.value = 0.72 * volumeScale();
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
    evacSource = src;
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
      if (!byRow.has(row)) byRow.set(row, []);
      byRow.get(row).push(col);
    }
    const rows = Array.from(byRow.keys()).sort((a, b) => a - b);
    const parts = [];
    for (const row of rows) {
      const cols = byRow.get(row).sort((a, b) => ALL_COLS.indexOf(a) - ALL_COLS.indexOf(b));
      if (cols.length >= 2) {
        parts.push(`${row}: ${cols[0]}..${cols[cols.length - 1]}`);
      } else {
        parts.push(`${row}: ${cols[0]}`);
      }
    }
    return parts.join(', ');
  }

  // ==================== A350 机身矢量 SVG 生成器 ====================
  function buildFuselageSvg(mode) {
    const bodyPath =
      'M 90 12 C 102 12, 117 44, 121 88 L 121 152 L 166 218 L 166 250 L 121 232 L 121 312 C 121 344, 114 366, 102 384 L 136 408 L 136 416 L 96 402 L 90 416 L 84 402 L 44 416 L 44 408 L 78 384 C 66 366, 59 344, 59 312 L 59 232 L 14 250 L 14 218 L 59 152 L 59 88 C 63 44, 78 12, 90 12 Z';

    let inner = '';
    if (mode === 'lights' || mode === 'statusLights') {
      const main = state.lights.mainOn;
      const e1 = main ? '#fff338' : '#324e82';
      const e4 = main ? '#fff338' : '#324e82';
      const bc = main ? '#f5f2d8' : '#324e82';
      const pc = main ? '#f5f2d8' : '#324e82';
      const yc = main ? '#f5f2d8' : '#324e82';
      const sel = mode === 'lights' ? state.lights.tab : '';
      inner = `
        <rect x="75" y="45" width="30" height="11" fill="${e1}" stroke="#102552" stroke-width="1"/>
        ${sel === 'Entries' && state.lights.selectedEntry === 'Entry 1' ? '<rect x="73" y="43" width="34" height="15" fill="none" stroke="#c7eb1f" stroke-width="2"/>' : ''}
        <rect x="75" y="59" width="30" height="24" fill="${bc}" stroke="#102552" stroke-width="1"/>
        <text x="90" y="75" text-anchor="middle" font-size="9" font-weight="700" fill="#0e1b38">BC</text>
        ${sel === 'Zones' && state.lights.selectedZone === 'Business Class' ? '<rect x="73" y="57" width="34" height="28" fill="none" stroke="#c7eb1f" stroke-width="2"/>' : ''}
        <rect x="75" y="86" width="30" height="13" fill="${pc}" stroke="#102552" stroke-width="1"/>
        <text x="90" y="96" text-anchor="middle" font-size="8" font-weight="700" fill="#0e1b38">PC</text>
        ${sel === 'Zones' && state.lights.selectedZone === 'Premium Economy' ? '<rect x="73" y="84" width="34" height="17" fill="none" stroke="#c7eb1f" stroke-width="2"/>' : ''}
        <rect x="75" y="102" width="30" height="17" fill="${yc}" stroke="#102552" stroke-width="1"/>
        <text x="90" y="114" text-anchor="middle" font-size="8" font-weight="700" fill="#0e1b38">YC</text>
        <rect x="75" y="122" width="30" height="9" fill="#d8e3f5" stroke="#102552" stroke-width="1"/>
        ${sel === 'Rooms' && state.lights.selectedRoom === 'Door 2 Bar Area' ? '<rect x="73" y="120" width="34" height="13" fill="none" stroke="#c7eb1f" stroke-width="2"/>' : ''}
        <rect x="75" y="134" width="30" height="106" fill="${yc}" stroke="#102552" stroke-width="1"/>
        <text x="90" y="155" text-anchor="middle" font-size="9" font-weight="700" fill="#0e1b38">YC</text>
        <text x="90" y="210" text-anchor="middle" font-size="9" font-weight="700" fill="#0e1b38">YC</text>
        <rect x="75" y="244" width="30" height="60" fill="${yc}" stroke="#102552" stroke-width="1"/>
        <rect x="75" y="307" width="30" height="11" fill="${e4}" stroke="#102552" stroke-width="1"/>
        ${sel === 'Entries' && state.lights.selectedEntry === 'Entry 4' ? '<rect x="73" y="305" width="34" height="15" fill="none" stroke="#c7eb1f" stroke-width="2"/>' : ''}
      `;
    } else if (mode === 'tempZones' || mode === 'statusTemp') {
      const rects = [
        { y: 46, h: 36 }, { y: 84, h: 34 }, { y: 120, h: 34 },
        { y: 156, h: 36 }, { y: 194, h: 36 }, { y: 232, h: 38 }, { y: 272, h: 42 },
      ];
      inner = rects
        .map((r, idx) => {
          const t = state.temp.zones[idx].temp.toFixed(1);
          const sel = mode === 'tempZones' && state.temp.selectedZone === idx;
          return `
            <rect x="74" y="${r.y}" width="32" height="${r.h}" fill="#bde4ff" stroke="${sel ? '#c7eb1f' : '#204d94'}" stroke-width="${sel ? 2.4 : 1}"/>
            <text x="90" y="${r.y + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0c1d3d">${t}</text>
          `;
        })
        .join('') + `<text x="90" y="346" text-anchor="middle" font-size="11" font-weight="700" fill="#e2eeff">°C</text>`;
    } else if (mode === 'tempRooms' || mode === 'tempEntries') {
      const fcrc = state.temp.rooms[0].temp.toFixed(1);
      const ccrc = state.temp.rooms[1].temp.toFixed(1);
      const galley = state.temp.rooms[2].temp;
      const heaterFault = state.faults.heater;
      inner = `
        <rect x="74" y="48" width="32" height="24" fill="#bde4ff" stroke="#1f498c" stroke-width="1"/>
        <text x="90" y="63" text-anchor="middle" font-size="9" font-weight="700" fill="#0c1d3d">${fcrc}</text>
        <rect x="74" y="264" width="32" height="24" fill="#bde4ff" stroke="#1f498c" stroke-width="1"/>
        <text x="90" y="279" text-anchor="middle" font-size="9" font-weight="700" fill="#0c1d3d">${ccrc}</text>
        <rect x="74" y="302" width="32" height="20" fill="#bde4ff" stroke="#1f498c" stroke-width="1"/>
        <text x="90" y="315" text-anchor="middle" font-size="9" font-weight="700" fill="#0c1d3d">${galley}</text>
        <rect x="65" y="106" width="7" height="7" fill="#fff"/>
        <rect x="108" y="106" width="7" height="7" fill="#fff"/>
        <rect x="65" y="236" width="7" height="7" fill="${heaterFault ? '#f27405' : '#fff'}"/>
        <rect x="108" y="236" width="7" height="7" fill="${heaterFault ? '#f27405' : '#fff'}"/>
        ${heaterFault ? `
          <rect x="16" y="232" width="42" height="14" rx="2" fill="#f27405"/>
          <text x="37" y="242" text-anchor="middle" font-size="8.5" font-weight="700" fill="#140b00">Heater</text>
          <rect x="122" y="232" width="42" height="14" rx="2" fill="#f27405"/>
          <text x="143" y="242" text-anchor="middle" font-size="8.5" font-weight="700" fill="#140b00">Heater</text>
        ` : ''}
      `;
    } else if (mode === 'doors' || mode === 'statusDoors') {
      const showLabels = mode === 'doors';
      inner = DOOR_DEFS.map((d) => {
        const st = state.doors[d.id];
        const fill = st === 'armed' ? '#c7eb1f' : st === 'attention' ? '#f27405' : '#ff2d20';
        const cx = d.x + d.w / 2;
        const cy = d.y + d.h / 2;
        return `
          <g transform="rotate(${d.tilt} ${cx} ${cy})">
            <rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="1.2" fill="${fill}" stroke="#102552" stroke-width="0.9"/>
            ${st === 'unlocked' ? `<rect x="${d.x - 2}" y="${d.y - 2}" width="${d.w + 4}" height="${d.h + 4}" fill="none" stroke="#ff5e54" stroke-width="1"/>` : ''}
          </g>
          ${showLabels ? `<text x="${d.labelX}" y="${d.labelY}" font-size="10.5" font-weight="700" fill="#ffffff">Door ${d.id}</text>` : ''}
        `;
      }).join('');
    } else if (mode === 'water' || mode === 'statusWater') {
      const lavs = [
        { x: 76, y: 40 }, { x: 96, y: 40 },
        { x: 74, y: 112 }, { x: 98, y: 112 },
        { x: 72, y: 230, warn: state.faults.water, tag: 'Lav 53', side: 'L' },
        { x: 100, y: 230, warn: state.faults.water, tag: 'Lav 54', side: 'R' },
        { x: 76, y: 314 }, { x: 96, y: 314 },
      ];
      inner = lavs
        .map((l) => {
          const fill = l.warn ? '#f27405' : '#537ac2';
          let callout = '';
          if (l.warn && mode === 'water') {
            if (l.side === 'L') {
              callout = `<rect x="14" y="${l.y - 3}" width="44" height="14" rx="2" fill="#f27405"/>
                <text x="36" y="${l.y + 7}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#140b00">${l.tag}</text>`;
            } else {
              callout = `<rect x="122" y="${l.y - 3}" width="44" height="14" rx="2" fill="#f27405"/>
                <text x="144" y="${l.y + 7}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#140b00">${l.tag}</text>`;
            }
          }
          return `<rect x="${l.x}" y="${l.y}" width="8" height="8" fill="${fill}" stroke="#14326e" stroke-width="0.8"/>${callout}`;
        })
        .join('');
    } else if (mode === 'smoke' || mode === 'statusSmoke') {
      const pts = [
        { x: 80, y: 38 }, { x: 92, y: 38 },
        { x: 68, y: 112 }, { x: 104, y: 112 },
        { x: 72, y: 232 }, { x: 100, y: 232 },
        { x: 96, y: 288 }, { x: 106, y: 294 },
        { x: 78, y: 318, aft: true }, { x: 94, y: 318, aft: true },
      ];
      inner = pts
        .map((p) => {
          const isAlarm = state.faults.smoke && p.aft;
          return `<rect x="${p.x}" y="${p.y}" width="8" height="8" fill="${isAlarm ? '#ff2a1f' : '#ffffff'}" stroke="#102552" stroke-width="0.8"/>`;
        })
        .join('');
    } else if (mode === 'galley') {
      const selName = state.galley.units[state.galley.selected]?.name;
      inner = state.galley.units
        .map((u) => {
          const fill = u.on ? '#c7eb1f' : '#2d5ab0';
          const isSel = u.name === selName;
          const isWarn = state.faults.galley && u.name === 'G4AR-ACU';
          return `
            <rect x="${u.x - 5}" y="${u.y - 5}" width="10" height="10" fill="${isWarn ? '#f27405' : fill}" stroke="${isSel ? '#e6ff54' : '#0f285e'}" stroke-width="${isSel ? 2 : 0.9}"/>
            ${isWarn ? `<rect x="122" y="${u.y - 7}" width="44" height="14" rx="2" fill="#f27405"/><text x="144" y="${u.y + 3}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#140b00">G4AR</text>` : ''}
          `;
        })
        .join('');
    } else if (mode === 'ifeOverview' || mode === 'ifeForward' || mode === 'ifeMiddle' || mode === 'ifeAft') {
      const drawGrid = (yStart, rows) => {
        let g = '';
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < 3; c++) {
            g += `<rect x="${77 + c * 9}" y="${yStart + r * 12}" width="7" height="9" fill="#c7eb1f"/>`;
          }
        }
        return g;
      };
      if (mode === 'ifeOverview' || mode === 'ifeForward') {
        inner += `<rect x="73" y="54" width="34" height="40" fill="none" stroke="#c7eb1f" stroke-width="1.5"/>` + drawGrid(57, 3);
      }
      if (mode === 'ifeOverview' || mode === 'ifeMiddle') {
        inner += `<rect x="73" y="138" width="34" height="52" fill="none" stroke="#c7eb1f" stroke-width="1.5"/>` + drawGrid(141, 4);
      }
      if (mode === 'ifeOverview' || mode === 'ifeAft') {
        inner += `<rect x="73" y="252" width="34" height="40" fill="none" stroke="#c7eb1f" stroke-width="1.5"/>` + drawGrid(255, 3);
      }
    } else if (mode === 'cabinProg') {
      const b = state.cabinProgBoundaries;
      const lines = [
        { y: 52, lbl: 'SR 1' },
        { y: 68, lbl: `SR ${b[0].topSr}` },
        { y: 88, lbl: `SR ${b[0].botSr}` },
        { y: 120, lbl: `SR ${b[1].topSr}` },
        { y: 145, lbl: `SR ${b[1].botSr}` },
        { y: 175, lbl: `SR ${b[2].topSr}` },
        { y: 205, lbl: `SR ${b[2].botSr}` },
        { y: 300, lbl: 'SR 76' },
      ];
      inner = `<rect x="74" y="46" width="32" height="260" fill="#d9ecff" stroke="#1b438c" stroke-width="1"/>` +
        lines.map((l) => `<line x1="74" y1="${l.y}" x2="106" y2="${l.y}" stroke="#1b438c" stroke-width="0.9"/><text x="90" y="${l.y + 9}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#0d234a">${l.lbl}</text>`).join('');
    } else if (mode === 'videoCam') {
      inner = `
        <rect x="85" y="34" width="10" height="10" fill="#c7eb1f" stroke="#102552" stroke-width="1"/>
        <text x="64" y="42" font-size="9" font-weight="700" fill="#e2eeff">Ckpt</text>
      `;
    }

    return `
      <svg viewBox="0 0 180 424" class="fuselage-svg" aria-hidden="true">
        <defs>
          <linearGradient id="a350FuseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1c4496" stop-opacity="0.72"/>
            <stop offset="55%" stop-color="#2b61c2" stop-opacity="0.78"/>
            <stop offset="100%" stop-color="#4884e6" stop-opacity="0.82"/>
          </linearGradient>
        </defs>
        <path d="${bodyPath}" fill="url(#a350FuseGrad)" stroke="rgba(165, 208, 255, 0.45)" stroke-width="1.2"/>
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

  function renderDock() {
    const items = getActiveDockItems();
    const colsCls = items.length === 8 ? '' : items.length === 6 ? 'cols-6' : 'cols-4';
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
            <div style="width:6.2cqw;"></div>
          </div>
          <div class="dock-drawer-row">
            <div class="dock-brand-label">CIDS</div>
            <div class="dock-drawer-grid">${renderRowBtns(DOCK_ROW2)}</div>
            <div style="width:6.2cqw;"></div>
          </div>
          <div class="dock-drawer-row">
            <div class="dock-brand-label">CIDS Configuration</div>
            <div class="dock-drawer-grid">${renderRowBtns(cfgItems)}</div>
            <button class="a350-btn dock-expand-btn" data-action="toggle-dock" type="button" aria-label="Collapse">⌄⌄</button>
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
          <div class="dock-buttons-row cols-4">${menuBtns}</div>
        </div>
      `;
    }

    return `
      <div class="cids-dock-bar">
        <div class="dock-brand-label">${getDockBrandText()}</div>
        <div class="dock-buttons-row ${colsCls}">${btns}</div>
        <button class="a350-btn dock-expand-btn" data-action="toggle-dock" type="button" aria-label="Expand">⌃⌃</button>
        ${drawerHtml}
      </div>
    `;
  }

  function wrapPage(title, tabsHtml, sidebarExtra, bodyHtml, hasActiveTab = true) {
    return `
      <div class="cids-shell">
        <div class="cids-main-row">
          ${renderSidebar(sidebarExtra)}
          <div class="cids-workspace">
            <div class="cids-header-row">
              <div class="cids-page-title">${escapeHtml(title)}</div>
              ${tabsHtml ? `<div class="cids-tabs">${tabsHtml}</div>` : ''}
            </div>
            <div class="cids-tab-line ${hasActiveTab ? '' : 'subtle'}"></div>
            <div class="cids-body">${bodyHtml}</div>
          </div>
        </div>
        ${renderDock()}
      </div>
    `;
  }

  // ==================== 各页面渲染 ====================
  function renderStatusPage() {
    const sb = `
      <div class="sb-section-title">Aircraft-wide Adjustment</div>
      <div class="sb-sub-label">Cabin Ready</div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="a350-btn a350-square-btn" disabled type="button">Cabin<br/>Ready</button>
      </div>
    `;
    const cols = [
      { title: 'Lights', mode: 'statusLights' },
      { title: 'Temp', mode: 'statusTemp' },
      { title: 'Doors/\nSlides', mode: 'statusDoors' },
      { title: 'Water\nWaste', mode: 'statusWater' },
      { title: 'Smoke\nDetect', mode: 'statusSmoke' },
    ];
    const body = `
      <div class="status-five-cols">
        ${cols
          .map(
            (c) => `
          <div class="status-col">
            <div class="status-col-title">${escapeHtml(c.title).replace('\n', '<br/>')}</div>
            <div class="status-col-svg-wrap">${buildFuselageSvg(c.mode)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
    return wrapPage('Cabin Status', '', sb, body, false);
  }

  function renderLightsPage() {
    const L = state.lights;
    const tabs = ['Entries', 'Zones', 'Rooms']
      .map((t) => `<button class="cids-tab ${L.tab === t ? 'active' : ''}" data-lights-tab="${t}" type="button">${t}</button>`)
      .join('');

    const sb = `
      <div class="sb-section-title">Aircraft-wide Adjustment</div>
      <div class="sb-sub-label">General Lights</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.55cqw;">
        <button class="a350-btn ${L.nightMode ? 'active' : ''}" style="height:6.5cqh;" data-lights-general="night" type="button">Night<br/>Mode</button>
        <button class="a350-btn ${L.mainOn ? 'active' : ''}" style="height:6.5cqh;" data-lights-general="main" type="button">Main<br/>On</button>
        <button class="a350-btn ${!L.rlOn ? '' : ''}" style="height:6.5cqh;" data-lights-general="rloff" type="button">R/L<br/>OFF</button>
        <button class="a350-btn ${L.rlOn ? 'active' : ''}" style="height:6.5cqh;" data-lights-general="rlon" type="button">R/L<br/>ON</button>
      </div>
      <div class="sb-sub-label" style="margin-top:0.8cqh;">Entire Scenario</div>
      <div style="display:flex;align-items:center;gap:0.5cqw;">
        <div style="flex:1;background:#d8e6f8;color:#0f172a;padding:0.5cqh 0.6cqw;font-size:1.18cqw;font-weight:700;border-radius:0.25cqw;">${escapeHtml(L.entireScenario)}</div>
        <button class="a350-btn" style="height:5.2cqh;" data-action="open-entire-scenario" type="button">Select</button>
      </div>
    `;

    let middleList = '';
    let rightPanel = '';

    if (L.tab === 'Entries') {
      middleList = `
        <div class="a350-panel" style="flex:1;">
          <div class="a350-panel-head">Entries</div>
          <div class="a350-panel-body">
            ${['Entry 1', 'Entry 4']
              .map((name) => {
                const d = L.entries[name];
                const act = L.selectedEntry === name ? 'active' : '';
                return `<button class="a350-btn list-item-btn ${act}" data-select-entry="${name}" type="button">
                  <div class="list-item-col"><span>${name}</span><span class="list-item-sub">${d.mode}</span></div>
                  <span>${d.pct}%</span>
                </button>`;
              })
              .join('')}
          </div>
        </div>
      `;
      const cur = L.entries[L.selectedEntry];
      rightPanel = `
        <div class="a350-panel" style="flex:1.15;">
          <div class="a350-panel-head">Local Adjustment</div>
          <div class="a350-panel-body" style="justify-content:center;">
            <div style="display:flex;align-items:center;justify-content:space-around;">
              <div style="display:flex;flex-direction:column;gap:0.9cqh;">
                ${['Bright', 'Medium Dim', 'Low Dim']
                  .map((m) => `<button class="a350-btn ${cur.mode === m ? 'active' : ''}" style="width:10.5cqw;height:6.5cqh;" data-entry-mode="${m}" type="button">${m}</button>`)
                  .join('')}
              </div>
              <div class="v-gauge-group">
                <div class="v-gauge-track">
                  <div class="v-gauge-fill yellow" style="height:${cur.pct}%;"></div>
                  <div class="v-gauge-val">${cur.pct} %</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (L.tab === 'Zones') {
      middleList = `
        <div class="a350-panel" style="flex:1;">
          <div class="a350-panel-head">Zones</div>
          <div class="a350-panel-body">
            ${Object.keys(L.zones)
              .map((name) => {
                const z = L.zones[name];
                const act = L.selectedZone === name ? 'active' : '';
                return `<button class="a350-btn list-item-btn ${act}" data-select-zone="${name}" type="button">
                  <div class="list-item-col"><span>${name}</span><span class="list-item-sub">${z.scenario}</span></div>
                  <span>End</span>
                </button>`;
              })
              .join('')}
          </div>
        </div>
      `;
      const cur = L.zones[L.selectedZone];
      rightPanel = `
        <div class="a350-panel" style="flex:1.15;">
          <div class="a350-panel-head">Local Adjustment</div>
          <div class="a350-panel-body">
            <div style="display:flex;align-items:center;gap:0.6cqw;">
              <div style="flex:1;background:#d8e6f8;color:#0f172a;padding:0.45cqh 0.6cqw;font-size:1.18cqw;font-weight:700;border-radius:0.25cqw;">None</div>
              <button class="a350-btn" style="height:5cqh;" data-action="open-local-scenario" type="button">Select</button>
            </div>
            <div style="font-size:1.15cqw;font-weight:600;color:#e2eeff;">Entire Scenario: ${escapeHtml(L.entireScenario)}</div>
            <div style="height:1.1cqh;background:#fff;border-radius:0.2cqw;"></div>
            <div style="display:flex;justify-content:space-between;font-size:1.05cqw;color:#dbeafe;"><span>00:10</span><span>00:10</span></div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.45cqw;">
              <button class="a350-btn" disabled type="button">Hold</button>
              <button class="a350-btn" disabled type="button">Recov</button>
              <button class="a350-btn" disabled type="button">Skip<br/>to End</button>
              <button class="a350-btn" disabled type="button">Repeat</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-around;margin-top:auto;">
              <div style="display:flex;flex-direction:column;gap:0.9cqh;">
                <button class="a350-btn" style="width:7.2cqw;height:6cqh;" data-zone-bright="100" type="button">Bright</button>
                <button class="a350-btn" style="width:7.2cqw;height:6cqh;" data-zone-bright="0" type="button">Off</button>
              </div>
              <div class="v-gauge-group">
                <div class="v-gauge-track">
                  <div class="v-gauge-fill" style="height:${cur.pct}%;"></div>
                  <div class="v-gauge-val">${cur.pct} %</div>
                </div>
                <div class="v-gauge-btns">
                  <button class="a350-btn a350-arrow-btn" data-zone-step="5" type="button">+</button>
                  <button class="a350-btn a350-arrow-btn" data-zone-step="-5" type="button">-</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      middleList = `
        <div class="a350-panel" style="flex:1;">
          <div class="a350-panel-head">Rooms</div>
          <div class="a350-panel-body">
            ${Object.keys(L.rooms)
              .map((name) => {
                const r = L.rooms[name];
                const act = L.selectedRoom === name ? 'active' : '';
                return `<button class="a350-btn list-item-btn ${act}" data-select-room="${name}" type="button">
                  <div class="list-item-col"><span>${name}</span><span class="list-item-sub">${r.scenario}</span></div>
                  <span>${name === 'Door 2 Bar Area' ? 'End' : r.pct + '%'}</span>
                </button>`;
              })
              .join('')}
          </div>
        </div>
      `;
      const cur = L.rooms[L.selectedRoom];
      rightPanel = `
        <div class="a350-panel" style="flex:1.15;">
          <div class="a350-panel-head">Local Adjustment</div>
          <div class="a350-panel-body">
            <div style="display:flex;align-items:center;gap:0.6cqw;">
              <div style="flex:1;background:#d8e6f8;color:#0f172a;padding:0.45cqh 0.6cqw;font-size:1.18cqw;font-weight:700;border-radius:0.25cqw;">None</div>
              <button class="a350-btn" style="height:5cqh;" data-action="open-local-scenario" type="button">Select</button>
            </div>
            <div style="font-size:1.15cqw;font-weight:600;color:#e2eeff;">Entire Scenario: ${escapeHtml(L.entireScenario)}</div>
            <div style="height:1.1cqh;background:#fff;border-radius:0.2cqw;"></div>
            <div style="display:flex;justify-content:space-between;font-size:1.05cqw;color:#dbeafe;"><span>00:10</span><span>00:10</span></div>
            <div style="display:flex;align-items:center;justify-content:space-around;margin-top:auto;">
              <div style="display:flex;flex-direction:column;gap:0.9cqh;">
                <button class="a350-btn" style="width:7.2cqw;height:6cqh;" data-room-bright="100" type="button">Bright</button>
                <button class="a350-btn" style="width:7.2cqw;height:6cqh;" data-room-bright="0" type="button">Off</button>
              </div>
              <div class="v-gauge-group">
                <div class="v-gauge-track">
                  <div class="v-gauge-fill" style="height:${cur.pct}%;"></div>
                  <div class="v-gauge-val">${cur.pct} %</div>
                </div>
                <div class="v-gauge-btns">
                  <button class="a350-btn a350-arrow-btn" data-room-step="5" type="button">+</button>
                  <button class="a350-btn a350-arrow-btn" data-room-step="-5" type="button">-</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const body = `
      <div style="width:20%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('lights')}</div>
      ${middleList}
      ${rightPanel}
    `;
    return wrapPage('Lighting', tabs, sb, body);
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
          <button class="a350-btn a350-arrow-btn" data-action="toggle-temp-dd" type="button">${T.dropdownOpen ? '⌃⌃' : '⌄⌄'}</button>
        </div>
        ${T.dropdownOpen ? `
          <div class="sb-dropdown-menu">
            <button class="a350-btn ${isSel ? 'active' : ''}" data-temp-subpage="Temperature Selection" type="button">Temperature Selection</button>
            <button class="a350-btn ${!isSel ? 'active' : ''}" data-temp-subpage="Heater Control" type="button">Heater Control</button>
          </div>
        ` : ''}
      </div>
    `;

    const sbExtra = isSel
      ? `${sbDropdown}
         <div class="sb-section-title">Aircraft-wide Adjustment</div>
         <div class="sb-sub-label">All Zones</div>
         <div style="font-size:1.12cqw;color:#fff;font-weight:600;">Reset value: 22.0 °C</div>
         <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.7cqh;">
           <button class="a350-btn a350-square-btn" data-action="temp-reset-all" type="button">Reset</button>
           <button class="a350-btn a350-square-btn" disabled type="button">Adjust</button>
         </div>`
      : `${sbDropdown}
         <div class="sb-section-title">Aircraft-wide Adjustment</div>
         <div class="sb-sub-label">Heated Air Outlets</div>
         <div style="display:flex;justify-content:flex-end;">
           <button class="a350-btn a350-square-btn" data-action="heater-reset-sys" type="button">Reset<br/>System</button>
         </div>`;

    let body = '';
    if (isSel) {
      if (T.tab === 'Zones') {
        const cur = T.zones[T.selectedZone];
        const pct = ((cur.temp - 18) / (30 - 18)) * 100;
        body = `
          <div style="width:20%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('tempZones')}</div>
          <div class="a350-panel" style="flex:1.1;">
            <div class="a350-panel-head">Zones</div>
            <div class="a350-panel-body" style="gap:0.45cqh;">
              ${T.zones
                .map((z, idx) => `<button class="a350-btn list-item-btn ${T.selectedZone === idx ? 'active' : ''}" style="min-height:5.3cqh;" data-temp-zone="${idx}" type="button">
                  <span>${z.name}</span><span>${z.temp.toFixed(1)} °C</span>
                </button>`)
                .join('')}
            </div>
          </div>
          <div class="a350-panel" style="flex:1;">
            <div class="a350-panel-head">Temperature Adjustment</div>
            <div class="a350-panel-body" style="justify-content:center;align-items:center;">
              <div class="temp-scale-wrap">
                <div class="temp-scale-bar">
                  <div class="temp-scale-tick">30.0 °C</div>
                  <div class="temp-current-box" style="bottom:${pct}%;">${cur.temp.toFixed(1)} °C</div>
                  <div class="temp-scale-tick">18.0 °C</div>
                </div>
                <div class="v-gauge-btns">
                  <button class="a350-btn a350-arrow-btn" data-temp-step="0.5" type="button">+</button>
                  <button class="a350-btn a350-arrow-btn" data-temp-step="-0.5" type="button">-</button>
                </div>
              </div>
            </div>
          </div>
        `;
      } else if (T.tab === 'Rooms') {
        const cur = T.rooms.find((r) => r.name === T.selectedRoom) || T.rooms[1];
        const minT = 15;
        const pct = Math.max(0, Math.min(100, ((cur.temp - minT) / (30 - minT)) * 100));
        body = `
          <div style="width:22%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('tempRooms')}</div>
          <div class="a350-panel" style="flex:1;">
            <div class="a350-panel-head">Rooms</div>
            <div class="a350-panel-body">
              ${T.rooms
                .map((r) => `<button class="a350-btn list-item-btn ${T.selectedRoom === r.name ? 'active' : ''}" data-temp-room="${r.name}" type="button">
                  <span>${r.name}</span><span>${r.name === 'Aft Galley' ? r.temp : r.temp.toFixed(1) + ' °C'}</span>
                </button>`)
                .join('')}
            </div>
          </div>
          <div style="flex:1.1;display:flex;flex-direction:column;gap:0.9cqh;min-height:0;">
            <div class="a350-panel" style="flex:1.2;">
              <div class="a350-panel-head">Temperature Adjustment</div>
              <div class="a350-panel-body" style="justify-content:center;align-items:center;">
                <div class="temp-scale-wrap">
                  <div class="temp-scale-bar">
                    <div class="temp-scale-tick">30.0 °C</div>
                    <div class="temp-current-box" style="bottom:${pct}%;">${cur.temp.toFixed(1)} °C</div>
                    <div class="temp-scale-tick">15.0 °C</div>
                  </div>
                  <div class="v-gauge-btns">
                    <button class="a350-btn a350-arrow-btn" data-temp-room-step="0.5" type="button">+</button>
                    <button class="a350-btn a350-arrow-btn" data-temp-room-step="-0.5" type="button">-</button>
                  </div>
                </div>
              </div>
            </div>
            ${state.faults.heater ? `
              <div class="summary-box" style="flex:0.8;">
                <div class="summary-box-head">Caution Summary</div>
                <div class="summary-box-body">HEATER FAULT IN:<br/>&nbsp;&nbsp;AIROUTLET HEATER 3</div>
              </div>
            ` : ''}
          </div>
        `;
      } else {
        const pageSize = 5;
        const start = T.entryPage * pageSize;
        const slice = T.entries.slice(start, start + pageSize);
        const maxPage = Math.ceil(T.entries.length / pageSize) - 1;
        body = `
          <div style="width:22%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('tempEntries')}</div>
          <div class="a350-panel" style="flex:1.15;">
            <div class="a350-panel-head">Entries</div>
            <div class="a350-panel-body">
              <div class="scroll-list-wrap">
                <div class="scroll-list-items">
                  ${slice
                    .map((e, i) => {
                      const idx = start + i;
                      return `<button class="a350-btn list-item-btn ${T.selectedEntry === idx ? 'active' : ''}" data-temp-entry="${idx}" type="button">
                        <div class="list-item-col"><span>${e.name}</span><span class="list-item-sub">${e.status}</span></div>
                        <span>${e.val}</span>
                      </button>`;
                    })
                    .join('')}
                </div>
                <div class="scroll-rail">
                  <div class="scroll-track"><div class="scroll-thumb" style="top:${(T.entryPage / Math.max(1, maxPage)) * 65}%;height:35%;"></div></div>
                  <button class="a350-btn a350-arrow-btn" ${T.entryPage === 0 ? 'disabled' : ''} data-temp-entry-page="-1" type="button">⌃⌃</button>
                  <button class="a350-btn a350-arrow-btn" ${T.entryPage >= maxPage ? 'disabled' : ''} data-temp-entry-page="1" type="button">⌄⌄</button>
                </div>
              </div>
            </div>
          </div>
          <div style="flex:1;display:flex;flex-direction:column;gap:0.9cqh;min-height:0;">
            <div class="a350-panel" style="flex:1.2;">
              <div class="a350-panel-head">Heating Level</div>
              <div class="a350-panel-body" style="justify-content:center;align-items:center;">
                <div style="display:flex;gap:1cqw;align-items:center;">
                  <div style="display:flex;flex-direction:column;justify-content:space-between;height:14cqh;font-size:1.2cqw;font-weight:700;">
                    <span>High</span><span>Low</span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:1cqh;">
                    <button class="a350-btn" style="width:7cqw;height:5.8cqh;" data-action="temp-level-high" type="button">High</button>
                    <button class="a350-btn active" style="width:7cqw;height:5.8cqh;" data-action="temp-level-low" type="button">Low</button>
                  </div>
                </div>
              </div>
            </div>
            ${state.faults.heater ? `
              <div class="summary-box" style="flex:0.8;">
                <div class="summary-box-head">Caution Summary</div>
                <div class="summary-box-body">HEATER FAULT IN:<br/>&nbsp;&nbsp;AIROUTLET HEATER 3</div>
              </div>
            ` : ''}
          </div>
        `;
      }
    } else {
      if (T.tab === 'Rooms') {
        body = `
          <div class="a350-panel" style="flex:1;">
            <div class="a350-panel-head">Rooms</div>
            <div class="a350-panel-body">
              <button class="a350-btn list-item-btn active" type="button">
                <div class="list-item-col"><span>Aft Galley</span><span class="list-item-sub">${T.heaterRoomOn ? 'On' : 'Off'}</span></div>
              </button>
            </div>
          </div>
          <div style="flex:1.3;display:flex;flex-direction:column;gap:1cqh;">
            <div class="a350-panel">
              <div class="a350-panel-head">Heater Control</div>
              <div class="a350-panel-body" style="flex-direction:row;gap:1cqw;">
                <button class="a350-btn a350-square-btn ${T.heaterRoomOn ? 'active' : ''}" data-action="toggle-heater-room" type="button">Heater<br/>${T.heaterRoomOn ? 'On' : 'Off'}</button>
                <button class="a350-btn a350-square-btn" data-action="heater-reset-galley" type="button">Reset</button>
              </div>
            </div>
            <div class="a350-panel" style="flex:1;">
              <div class="a350-panel-head">Heater Status</div>
              <div class="a350-panel-body">
                <table class="a350-table">
                  <thead><tr><th>Heater</th><th>Status</th></tr></thead>
                  <tbody><tr><td>Aft Galley</td><td>${T.heaterRoomOn ? 'ON' : 'OFF'}</td></tr></tbody>
                </table>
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
          <div class="a350-panel" style="flex:1;">
            <div class="a350-panel-head">Entries</div>
            <div class="a350-panel-body">
              <div class="scroll-list-wrap">
                <div class="scroll-list-items">
                  ${slice
                    .map((e, i) => {
                      const idx = start + i;
                      return `<button class="a350-btn list-item-btn ${T.selectedEntry === idx ? 'active' : ''}" data-temp-entry="${idx}" type="button">
                        <div class="list-item-col"><span>${e.name}</span><span class="list-item-sub">${e.status}</span></div>
                      </button>`;
                    })
                    .join('')}
                </div>
                <div class="scroll-rail">
                  <div class="scroll-track"><div class="scroll-thumb" style="top:${(T.entryPage / Math.max(1, maxPage)) * 65}%;height:35%;"></div></div>
                  <button class="a350-btn a350-arrow-btn" ${T.entryPage === 0 ? 'disabled' : ''} data-temp-entry-page="-1" type="button">⌃⌃</button>
                  <button class="a350-btn a350-arrow-btn" ${T.entryPage >= maxPage ? 'disabled' : ''} data-temp-entry-page="1" type="button">⌄⌄</button>
                </div>
              </div>
            </div>
          </div>
          <div class="a350-panel" style="flex:1.15;">
            <div class="a350-panel-head">Heater Control</div>
            <div class="a350-panel-body">
              <button class="a350-btn a350-square-btn ${cur.status === 'On' ? 'active' : ''}" data-action="toggle-heater-entry" type="button">Heater<br/>${cur.status}</button>
            </div>
          </div>
        `;
      }
    }

    return wrapPage(`Temperature >> ${T.subpage}`, tabs, sbExtra, body);
  }

  function renderDoorsPage() {
    const sb = `
      <div class="sb-section-title">Legend</div>
      <div style="display:flex;flex-direction:column;gap:1.5cqh;margin-top:0.5cqh;font-size:1.18cqw;font-weight:700;">
        <div style="display:flex;align-items:center;gap:0.8cqw;">
          <span style="width:0.75cqw;height:3.8cqh;background:#c7eb1f;display:inline-block;"></span>
          <span>Door: Locked<br/>Slide: Armed</span>
        </div>
        <div style="display:flex;align-items:center;gap:0.8cqw;">
          <span style="width:0.75cqw;height:3.8cqh;background:#f27405;display:inline-block;"></span>
          <span>Attention</span>
        </div>
        <div style="display:flex;align-items:center;gap:0.8cqw;">
          <span style="width:0.75cqw;height:3.8cqh;background:#ff2d20;border:1px solid #ff7a70;display:inline-block;"></span>
          <span>Door Unlocked</span>
        </div>
      </div>
    `;
    const body = `<div style="width:100%;height:100%;display:flex;justify-content:center;align-items:center;">${buildFuselageSvg('doors')}</div>`;
    return wrapPage('Doors/Slides', '', sb, body, false);
  }

  function renderWaterPage() {
    const W = state.water;
    const sb = `
      <div class="sb-section-title">Aircraft-wide Adjustment</div>
      <div class="sb-sub-label">General Settings</div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="a350-btn a350-square-btn ${W.autoFlush ? 'active' : ''}" data-action="toggle-auto-flush" type="button">Auto<br/>Flush</button>
      </div>
    `;
    const body = `
      <div class="water-layout">
        <div style="display:flex;flex-direction:column;align-items:center;min-height:0;">
          ${state.faults.water ? '<div style="border:1px solid #fff;padding:0.25cqh 0.7cqw;font-size:1.15cqw;font-weight:700;margin-bottom:0.4cqh;">No Water Pressure</div>' : ''}
          <div style="flex:1;min-height:0;display:flex;justify-content:center;">${buildFuselageSvg('water')}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.8cqh;min-height:0;">
          <div class="tank-card" style="flex:1;">
            <div style="font-size:1.22cqw;font-weight:700;">Waste Quantity</div>
            <div class="tank-row">
              <div style="text-align:center;">
                <div class="tank-bar-outer"><div class="tank-bar-fill" style="height:${W.wasteLeft}%;"></div></div>
                <div class="tank-pct-box">${W.wasteLeft}%</div>
                <div style="font-size:0.95cqw;margin-top:0.2cqh;">Left<br/>Max Volume<br/>620 l/163 US Gal</div>
              </div>
              <div style="display:flex;flex-direction:column;justify-content:space-between;height:18cqh;font-size:0.95cqw;">
                <span>100%</span><span>50%</span><span>0%</span>
              </div>
              <div style="text-align:center;">
                <div class="tank-bar-outer"><div class="tank-bar-fill" style="height:${W.wasteRight}%;"></div></div>
                <div class="tank-pct-box">${W.wasteRight}%</div>
                <div style="font-size:0.95cqw;margin-top:0.2cqh;">Right<br/>Max Volume<br/>620 l/163 US Gal</div>
              </div>
            </div>
          </div>
          <div class="tank-card" style="flex:1;">
            <div style="font-size:1.22cqw;font-weight:700;">Water Quantity</div>
            <div class="tank-row">
              <div style="text-align:center;">
                <div class="tank-bar-outer"><div class="tank-bar-fill" style="height:${W.potablePct}%;"></div></div>
                <div class="tank-pct-box">${W.potablePct}%</div>
                <div style="font-size:0.95cqw;margin-top:0.2cqh;">Max Volume<br/>1060 l/280 US Gal</div>
              </div>
              <div style="display:flex;flex-direction:column;justify-content:space-between;height:18cqh;font-size:0.95cqw;">
                <span>100%</span><span>50%</span><span>0%</span>
              </div>
              <div style="display:flex;flex-direction:column;align-items:center;gap:0.6cqh;">
                <div style="font-size:1.1cqw;">Pre-select<br/><strong>${W.preSelectPct}%</strong></div>
                <button class="a350-btn a350-square-btn" data-action="open-water-preselect" type="button">Adjust</button>
              </div>
            </div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.8cqh;min-height:0;">
          ${state.faults.water ? `
            <div class="summary-box" style="flex:1.1;">
              <div class="summary-box-head">Caution Summary</div>
              <div class="summary-box-body">
                Check lavatory - perform toilet flush cycle in Lav 53, Lav 54
                <div class="summary-divider"></div>
                Potable water ice protection inop<br/>&nbsp;&nbsp;SVCE PANEL
              </div>
            </div>
            <div class="summary-box info" style="flex:0.85;">
              <div class="summary-box-head">Information Summary</div>
              <div class="summary-box-body">Potable water system reduced performance - low water pressure on ground</div>
            </div>
          ` : `
            <div class="summary-box info" style="flex:1;">
              <div class="summary-box-head">Information Summary</div>
              <div class="summary-box-body">Water / Waste System Normal</div>
            </div>
          `}
        </div>
      </div>
    `;
    return wrapPage('Water/Waste', '', sb, body, false);
  }

  function renderSmokePage() {
    const body = `
      <div style="width:45%;height:100%;display:flex;justify-content:center;align-items:center;">
        ${buildFuselageSvg('smoke')}
      </div>
      ${state.faults.smoke ? `
        <div class="summary-box" style="width:42%;align-self:flex-start;margin-top:2cqh;">
          <div class="summary-box-head">Caution Summary</div>
          <div class="summary-box-body">AFT LAVATORY SMOKE DETECTED<br/>Lav 83 / Lav 84</div>
        </div>
      ` : ''}
    `;
    return wrapPage('Smoke Detection', '', '', body, false);
  }

  function renderWindowDimPage() {
    const W = state.windowDim;
    const body = `
      <div class="a350-panel" style="flex:0.95;">
        <div class="a350-panel-head">Control Zones</div>
        <div class="a350-panel-body">
          <button class="a350-btn list-item-btn active" type="button">Business Class</button>
        </div>
      </div>
      <div style="flex:1.25;display:flex;flex-direction:column;gap:1cqh;">
        <div class="a350-panel" style="flex:1.4;">
          <div class="a350-panel-head">Adjustment</div>
          <div class="a350-panel-body" style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.8cqw;text-align:center;">
            ${['Left', 'Left & Right', 'Right']
              .map(
                (side) => `
              <div style="display:flex;flex-direction:column;gap:0.7cqh;">
                <div style="font-size:1.15cqw;font-weight:700;">${side}</div>
                ${['Clear', 'Medium', 'Dark']
                  .map((lvl) => {
                    const act = W.side === side && W.level === lvl ? 'active' : '';
                    return `<button class="a350-btn ${act}" style="height:6.5cqh;" data-wdim="${side}|${lvl}" type="button">${lvl}</button>`;
                  })
                  .join('')}
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="a350-panel" style="flex:0.75;">
          <div class="a350-panel-head">Local Control</div>
          <div class="a350-panel-body">
            <button class="a350-btn a350-square-btn ${W.localControl ? 'active' : ''}" data-action="toggle-wdim-local" type="button">${W.localControl ? 'On' : 'Off'}</button>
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
      <div class="a350-panel" style="flex:0.95;">
        <div class="a350-panel-head">Humidification Groups</div>
        <div class="a350-panel-body">
          ${['FCRC', 'CCRC']
            .map(
              (g) => `<button class="a350-btn list-item-btn ${H.selected === g ? 'active' : ''}" data-humi-sel="${g}" type="button">
              <div class="list-item-col"><span>${g}</span><span class="list-item-sub">${H.groups[g] ? 'ON' : 'OFF'}</span></div>
            </button>`
            )
            .join('')}
        </div>
      </div>
      <div style="flex:1.25;display:flex;flex-direction:column;gap:1cqh;">
        <div class="a350-panel">
          <div class="a350-panel-head">Adjustment</div>
          <div class="a350-panel-body" style="flex-direction:row;gap:1cqw;">
            <button class="a350-btn a350-square-btn ${curOn ? 'active' : ''}" data-action="toggle-humi" type="button">${curOn ? 'On' : 'Off'}</button>
            <button class="a350-btn a350-square-btn" data-action="reset-humi" type="button">Reset</button>
          </div>
        </div>
        <div class="a350-panel" style="flex:1;">
          <div class="a350-panel-head">Status</div>
          <div class="a350-panel-body">
            <table class="a350-table">
              <thead><tr><th>Humidifier</th><th>Status</th></tr></thead>
              <tbody><tr><td>${H.selected}</td><td>${curOn ? 'ON' : 'OFF'}</td></tr></tbody>
            </table>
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
      <div class="sb-section-title">Aircraft-wide Adjustment</div>
      <div class="sb-sub-label">PAX Call Reset</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.45cqw;">
        <button class="a350-btn" style="height:5.2cqh;" data-pax-reset="FC" type="button">FC</button>
        <button class="a350-btn" style="height:5.2cqh;" data-pax-reset="BC" type="button">BC</button>
        <button class="a350-btn" style="height:5.2cqh;" data-pax-reset="PC" type="button">PC</button>
        <div></div><div></div>
        <button class="a350-btn" style="height:5.2cqh;" data-pax-reset="YC" type="button">YC</button>
      </div>
      <div class="sb-sub-label" style="margin-top:0.7cqh;">PAX Call Chime Inhibit</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0.45cqw;">
        ${['FC', 'BC', 'PC']
          .map((c) => `<button class="a350-btn ${S.chimeInhibit[c] ? 'active' : ''}" style="height:5.2cqh;" data-chime-inhibit="${c}" type="button">${c}</button>`)
          .join('')}
        <div></div><div></div>
        <button class="a350-btn ${S.chimeInhibit.YC ? 'active' : ''}" style="height:5.2cqh;" data-chime-inhibit="YC" type="button">YC</button>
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
          const left = ['A', 'B', 'C']
            .map((c) => (r.cols.includes(c) ? `<button class="seat-cell ${S.inhibited.has(r.row + c) ? 'inhibited' : ''}" data-seat="${r.row}${c}" type="button"></button>` : '<div></div>'))
            .join('');
          const mid = ['D', 'F', 'G', 'H']
            .map((c) => (r.cols.includes(c) ? `<button class="seat-cell ${S.inhibited.has(r.row + c) ? 'inhibited' : ''}" data-seat="${r.row}${c}" type="button"></button>` : '<div></div>'))
            .join('');
          const right = ['J', 'K', 'L']
            .map((c) => (r.cols.includes(c) ? `<button class="seat-cell ${S.inhibited.has(r.row + c) ? 'inhibited' : ''}" data-seat="${r.row}${c}" type="button"></button>` : '<div></div>'))
            .join('');
          return `<div class="seat-row">${left}<div class="seat-aisle-num">${r.row}</div>${mid}<div class="seat-aisle-num">${r.row}</div>${right}</div>`;
        })
        .join('');

      body = `
        <div class="seat-grid-card">
          <div style="font-size:1.15cqw;color:#e2eeff;margin-bottom:0.3cqh;">Pax Call per seat inhibited</div>
          <div style="flex:1;display:flex;gap:0.7cqw;min-height:0;">
            <div style="flex:1;display:flex;flex-direction:column;min-height:0;">
              <div class="seat-col-headers">
                <span>A</span><span>B</span><span>C</span><span></span>
                <span>D</span><span>F</span><span>G</span><span>H</span><span></span>
                <span>J</span><span>K</span><span>L</span>
              </div>
              <div id="seat-rows-area" class="seat-rows-area">${rowsHtml}</div>
            </div>
            <div class="scroll-rail">
              <div class="scroll-track"><div class="scroll-thumb" style="top:${(S.page / Math.max(1, maxPage)) * 75}%;height:25%;"></div></div>
              <button class="a350-btn a350-arrow-btn" ${S.page === 0 ? 'disabled' : ''} data-seat-page="-1" type="button">▲</button>
              <button class="a350-btn a350-arrow-btn" ${S.page >= maxPage ? 'disabled' : ''} data-seat-page="1" type="button">▼</button>
            </div>
          </div>
          <div class="seat-bottom-bar">
            <button class="a350-btn" style="height:5.4cqh;" data-action="seat-enable-all" type="button">Enable<br/>All</button>
            <button class="a350-btn" style="height:5.4cqh;" data-action="seat-inhibit-all" type="button">Inhibit<br/>All</button>
            <div style="font-size:1.05cqw;white-space:nowrap;">${S.inhibited.size} Inhibited<br/>${TOTAL_SEATS} Total</div>
            <button class="a350-btn ${S.multiSelect ? 'active' : ''}" style="height:5.4cqh;" data-action="seat-multi-select" type="button">Multi<br/>Select</button>
            <div style="font-size:1.05cqw;">Inhibited Seats:</div>
            <div class="seat-input-box">${escapeHtml(formatInhibitedSeats())}</div>
            <button class="a350-btn" style="height:5.4cqh;width:5cqw;" data-action="open-qwerty" type="button">⌨</button>
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="a350-panel" style="flex:1;">
          <div class="a350-panel-head">Reading Lights, Seats to Switch On/Off</div>
          <div class="a350-panel-body">
            <div style="flex:1;background:#ffffff;color:#0f172a;border-radius:0.3cqw;padding:1cqw;font-size:1.3cqw;font-weight:600;">
              ${escapeHtml(S.readingText)}
            </div>
            <div style="display:flex;align-items:center;gap:0.8cqw;">
              <button class="a350-btn" ${S.readingText ? '' : 'disabled'} data-action="rl-on" type="button">R/L ON</button>
              <button class="a350-btn" ${S.readingText ? '' : 'disabled'} data-action="rl-off" type="button">R/L OFF</button>
              <button class="a350-btn" data-action="seat-select-tab" type="button">Seat Select</button>
              <button class="a350-btn" style="margin-left:auto;width:6cqw;" data-action="open-qwerty" type="button">⌨</button>
            </div>
          </div>
        </div>
      `;
    }
    return wrapPage('Seat Settings', tabs, sb, body);
  }

  function renderAuthBox(target, title = 'Authentication') {
    const stars = '*'.repeat(state.authBuffer.length);
    return `
      <div class="auth-box">
        <div class="auth-head"><span>${escapeHtml(title)}</span></div>
        <div class="auth-body">
          <div style="font-size:1.2cqw;font-weight:600;">Enter access code.</div>
          <div class="auth-input">${stars}</div>
          <div class="auth-keypad">
            ${['7', '8', '9', '4', '5', '6', '1', '2', '3', '0']
              .map((d) => `<button class="a350-btn auth-key" data-auth-digit="${d}" type="button">${d}</button>`)
              .join('')}
            <button class="a350-btn auth-key" disabled type="button"></button>
            <button class="a350-btn auth-key" data-auth-clear="1" type="button">Clear</button>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:0.5cqh;">
            <button class="a350-btn" style="width:8.5cqw;height:5.4cqh;" ${state.authBuffer.length >= 3 ? '' : 'disabled'} data-auth-ok="${target}" type="button">OK</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderIfePowerPage() {
    const I = state.ife;
    const isSeat = I.subpage === 'Seat Power';
    const tabs = isSeat
      ? ['Overview', 'Forward', 'Middle', 'Aft']
          .map((t) => `<button class="cids-tab ${I.tab === t ? 'active' : ''}" data-ife-tab="${t}" type="button">${t}</button>`)
          .join('')
      : '';

    const sb = `
      <div class="sb-dropdown-wrap">
        <div class="sb-dropdown-btn">
          <div class="sb-dropdown-label">${escapeHtml(I.subpage)}</div>
          <button class="a350-btn a350-arrow-btn" data-action="toggle-ife-dd" type="button">${I.dropdownOpen ? '⌃⌃' : '⌄⌄'}</button>
        </div>
        ${I.dropdownOpen ? `
          <div class="sb-dropdown-menu">
            <button class="a350-btn ${!isSeat ? 'active' : ''}" data-ife-subpage="IFE Monuments" type="button">IFE Monuments</button>
            <button class="a350-btn ${isSeat ? 'active' : ''}" data-ife-subpage="Seat Power" type="button">Seat Power</button>
          </div>
        ` : ''}
      </div>
      <div class="sb-section-title">Legend</div>
      <div style="display:flex;flex-direction:column;gap:1.1cqh;font-size:1.15cqw;font-weight:600;">
        <div style="display:flex;align-items:center;gap:0.7cqw;"><span style="width:1.4cqw;height:1.4cqw;background:#c7eb1f;display:inline-block;"></span>Power On</div>
        <div style="display:flex;align-items:center;gap:0.7cqw;"><span style="width:1.4cqw;height:1.4cqw;background:#f27405;display:inline-block;"></span>Attention</div>
        <div style="display:flex;align-items:center;gap:0.7cqw;"><span style="width:1.4cqw;height:1.4cqw;background:#4869a8;display:inline-block;"></span>Power Off</div>
      </div>
    `;

    let body = '';
    if (!isSeat) {
      body = state.ifeUnlocked
        ? `<div class="summary-box info" style="width:48%;margin:auto;">
             <div class="summary-box-head">IFE Monuments Control</div>
             <div class="summary-box-body" style="display:flex;align-items:center;justify-content:space-between;">
               <span>IFE Monuments Power</span>
               <button class="a350-btn ${I.zonePower.Monuments ? 'active' : ''}" data-ife-toggle="Monuments" type="button">${I.zonePower.Monuments ? 'On' : 'Off'}</button>
             </div>
           </div>`
        : renderAuthBox('ife');
    } else if (I.tab === 'Overview') {
      body = `
        <div style="width:36%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('ifeOverview')}</div>
        <div class="summary-box info" style="width:46%;align-self:center;">
          <div class="summary-box-head">Information</div>
          <div class="summary-box-body">Electrical power supply OK.</div>
        </div>
      `;
    } else {
      const modeMap = { Forward: 'ifeForward', Middle: 'ifeMiddle', Aft: 'ifeAft' };
      const right = state.ifeUnlocked
        ? `<div class="summary-box info" style="width:46%;align-self:center;">
             <div class="summary-box-head">${I.tab} Seat Power</div>
             <div class="summary-box-body" style="display:flex;align-items:center;justify-content:space-between;">
               <span>${I.tab} Zone Power</span>
               <button class="a350-btn ${I.zonePower[I.tab] ? 'active' : ''}" data-ife-toggle="${I.tab}" type="button">${I.zonePower[I.tab] ? 'On' : 'Off'}</button>
             </div>
           </div>`
        : renderAuthBox('ife');
      body = `
        <div style="width:36%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg(modeMap[I.tab])}</div>
        ${right}
      `;
    }
    return wrapPage(`IFE Power >> ${I.subpage}`, tabs, sb, body, isSeat);
  }

  function renderGalleyCoolPage() {
    const G = state.galley;
    const sb = `
      <div class="sb-section-title">Aircraft-wide Adjustment</div>
      <div style="display:flex;justify-content:space-between;font-size:1.15cqw;">
        <span>System Status:</span><strong>${state.faults.galley ? 'Cockpt off' : 'Cooling'}</strong>
      </div>
    `;
    const pageSize = 6;
    const start = G.page * pageSize;
    const slice = G.units.slice(start, start + pageSize);
    const maxPage = Math.ceil(G.units.length / pageSize) - 1;
    const cur = G.units[G.selected];

    const body = `
      <div style="width:20%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('galley')}</div>
      <div class="a350-panel" style="flex:1.15;">
        <div class="a350-panel-head">Cooling Units</div>
        <div class="a350-panel-body">
          <div class="scroll-list-wrap">
            <div class="scroll-list-items">
              ${slice
                .map((u, i) => {
                  const idx = start + i;
                  return `<button class="a350-btn list-item-btn ${G.selected === idx ? 'active' : ''}" style="min-height:5.5cqh;" data-galley-sel="${idx}" type="button">
                    <div class="list-item-col"><span>${u.name}</span><span class="list-item-sub">${u.on ? 'On' : 'Off'}</span></div>
                    <span>${u.set.toFixed(1)}°C</span>
                  </button>`;
                })
                .join('')}
            </div>
            <div class="scroll-rail">
              <div class="scroll-track"><div class="scroll-thumb" style="top:${(G.page / Math.max(1, maxPage)) * 60}%;height:40%;"></div></div>
              <button class="a350-btn a350-arrow-btn" ${G.page === 0 ? 'disabled' : ''} data-galley-page="-1" type="button">⌃⌃</button>
              <button class="a350-btn a350-arrow-btn" ${G.page >= maxPage ? 'disabled' : ''} data-galley-page="1" type="button">⌄⌄</button>
            </div>
          </div>
        </div>
      </div>
      <div style="flex:1.1;display:flex;flex-direction:column;gap:0.75cqh;min-height:0;">
        <div class="a350-panel">
          <div class="a350-panel-head">Status</div>
          <div class="a350-panel-body" style="gap:0.4cqh;font-size:1.15cqw;">
            <div style="display:flex;justify-content:space-between;"><span>Selected Temp:</span><strong>${cur.set.toFixed(1)}°C</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>ACU Status:</span><strong>${cur.on ? 'On' : 'Off'}</strong></div>
          </div>
        </div>
        <div class="a350-panel">
          <div class="a350-panel-head">Temperatures</div>
          <div class="a350-panel-body" style="padding:0.4cqh;">
            <table class="a350-table">
              <tbody><tr><td>${cur.actual.toFixed(1)}°C</td></tr><tr><td>&nbsp;</td></tr></tbody>
            </table>
          </div>
        </div>
        ${state.faults.galley ? `
          <div class="summary-box" style="flex:1;">
            <div class="summary-box-head">Caution Summary</div>
            <div class="summary-box-body">
              Partial system fault<br/>&nbsp;&nbsp;Cooling performance may be affected when aircraft on ground<br/>
              <div class="summary-divider"></div>
              Cooling unit temperature warning<br/>&nbsp;&nbsp;Not sufficient cooling of:<br/>&nbsp;&nbsp;&nbsp;&nbsp;G4AR-ACU
            </div>
          </div>
        ` : ''}
      </div>
    `;
    return wrapPage('Galley Cooling', '', sb, body, false);
  }

  function renderSysInfoPage() {
    const tabs = [
      { id: 'CIDS Internals', badge: '<span class="tab-warn-badge">!</span>' },
      { id: 'Power Management', badge: '' },
      { id: 'Miscellaneous', badge: '' },
    ]
      .map((t) => `<button class="cids-tab ${state.sysinfoTab === t.id ? 'active' : ''}" data-sysinfo-tab="${t.id}" type="button"><span>${t.id}</span>${t.badge}</button>`)
      .join('');

    let body = '';
    if (state.sysinfoTab === 'CIDS Internals') {
      body = `
        <div class="summary-box" style="flex:1;">
          <div class="summary-box-head">Caution Summary</div>
          <div class="summary-box-body">
            Limited AAP functions available:<br/>&nbsp;&nbsp;FCRC
            <div class="summary-divider"></div>
            Check PA/Signs/PAX Call/Lights:<br/>
            &nbsp;&nbsp;Business Class<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;SR 6, SR 7, SR 9, SR 10, SR 10, SR 11, SR 12, SR 16<br/>
            &nbsp;&nbsp;Economy Class<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;SR 76
            <div class="summary-divider"></div>
            Check Loudspeaker:<br/>
            &nbsp;&nbsp;Economy Class: Lav 84 OR &nbsp;|&nbsp; Entry 2: Att 2L CL &nbsp;|&nbsp; Entry 4: Att 4L OL &nbsp;|&nbsp; CCRC: Bunk
          </div>
        </div>
      `;
    } else if (state.sysinfoTab === 'Power Management') {
      body = `
        <div class="summary-box info" style="width:52%;margin:auto;">
          <div class="summary-box-head">Information</div>
          <div class="summary-box-body">System Ok</div>
        </div>
      `;
    } else {
      body = `
        <div class="summary-box info" style="width:52%;margin:auto;">
          <div class="summary-box-head">Information</div>
          <div class="summary-box-body">System ok</div>
        </div>
      `;
    }
    return wrapPage('System Info', tabs, '', body);
  }

  // ==================== CIDS Configuration 页面 ====================
  function renderFapSetupPage() {
    const S = state.setup;
    const mkGauge = (label, key, val) => `
      <div style="display:flex;flex-direction:column;align-items:center;gap:0.6cqh;">
        <div style="font-size:1.18cqw;font-weight:600;">${label}</div>
        <div class="v-gauge-group">
          <div class="v-gauge-track">
            <div class="v-gauge-fill" style="height:${val}%;"></div>
            <div class="v-gauge-val">${val} %</div>
          </div>
          <div class="v-gauge-btns">
            <button class="a350-btn a350-arrow-btn" data-setup-step="${key}|10" type="button">+</button>
            <button class="a350-btn a350-arrow-btn" data-setup-step="${key}|-10" type="button">-</button>
          </div>
        </div>
      </div>
    `;

    const body = `
      <div style="flex:1;display:flex;flex-direction:column;gap:1.1cqh;">
        <div class="a350-panel" style="flex:1.45;">
          <div class="a350-panel-head">FAP Internal Settings</div>
          <div class="a350-panel-body" style="justify-content:space-between;">
            <div style="display:flex;justify-content:space-around;align-items:flex-start;">
              ${mkGauge('Brightness', 'brightness', S.brightness)}
              ${mkGauge('Loudspeaker', 'loudspeaker', S.loudspeaker)}
              ${mkGauge('Headphone', 'headphone', S.headphone)}
              <div style="display:flex;flex-direction:column;align-items:center;gap:0.8cqh;">
                <div style="font-size:1.18cqw;font-weight:600;">Touchscreen Click</div>
                <button class="a350-btn a350-square-btn ${S.touchClick ? 'active' : ''}" data-action="toggle-touch-click" type="button">Sound<br/>${S.touchClick ? 'On' : 'Off'}</button>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:0.9cqw;border-top:1px solid rgba(125,174,248,0.3);padding-top:0.8cqh;">
              <button class="a350-btn" style="width:7.5cqw;height:5.4cqh;" data-action="setup-load" type="button">Load</button>
              <button class="a350-btn" style="width:7.5cqw;height:5.4cqh;" data-action="setup-save" type="button">Save</button>
            </div>
          </div>
        </div>
        <div class="a350-panel" style="flex:0.75;">
          <div class="a350-panel-head">CF Cards Removal</div>
          <div class="a350-panel-body" style="flex-direction:row;justify-content:space-around;align-items:center;">
            <div style="display:flex;align-items:center;gap:1cqw;">
              <span style="width:1.4cqw;height:1.4cqw;background:#9bd7ff;display:inline-block;"></span>
              <div><strong>CAM</strong><br/><span style="font-size:1.05cqw;">ADX501581100450</span></div>
              <button class="a350-btn" data-action="cf-remove-cam" type="button">Remove</button>
            </div>
            <div style="display:flex;align-items:center;gap:1cqw;">
              <span style="width:1.4cqw;height:1.4cqw;background:#0f172a;border:1px solid #94a3b8;display:inline-block;"></span>
              <div><strong>OBRM</strong><br/><span style="font-size:1.05cqw;">ADX2B16877A0008</span></div>
              <button class="a350-btn" data-action="cf-remove-obrm" type="button">Remove</button>
            </div>
          </div>
        </div>
      </div>
    `;
    return wrapPage('FAP Set-up', '', '', body, false);
  }

  function renderInFlightUnavailable(title, msg) {
    const body = `
      <div class="summary-box info" style="width:52%;margin:auto;">
        <div class="summary-box-head">Information</div>
        <div class="summary-box-body">${msg}</div>
      </div>
    `;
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
      return wrapPage(title, '', sidebarExtra, renderAuthBox('config'), false);
    }
    return unlockedRenderFn();
  }

  function renderLevelAdjustPage() {
    const L = state.level;
    const sb = `
      <div class="sb-section-title">Aircraft-wide Adjustment</div>
      <div class="sb-sub-label">Active Layout</div>
      <div style="font-size:1.15cqw;font-weight:700;">Layout 1</div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="a350-btn a350-square-btn" disabled type="button">Save<br/>All</button>
      </div>
      ${state.configUnlocked ? `
        <div class="sb-sub-label" style="margin-top:0.5cqh;">Volume</div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="a350-btn a350-square-btn" data-action="level-adjust-all" type="button">Adjust<br/>All</button>
        </div>
      ` : ''}
    `;

    return renderConfigGate('Online Level Adjustment', sb, () => {
      const tabs = ['Zones', 'Entries', 'Rooms', 'Lavatories']
        .map((t) => `<button class="cids-tab ${L.tab === t ? 'active' : ''}" data-level-tab="${t}" type="button">${t}</button>`)
        .join('');
      const listMap = { Zones: L.zones, Entries: L.entries, Rooms: L.rooms, Lavatories: L.lavs };
      const list = listMap[L.tab];
      const pageSize = 6;
      const start = L.tab === 'Lavatories' ? L.page * pageSize : 0;
      const slice = list.slice(start, start + pageSize);
      const cur = list[L.selected] || list[0];
      const annPct = ((cur.ann + 12) / 18) * 100;
      const chimePct = ((cur.chime + 12) / 18) * 100;

      const body = `
        <div class="a350-panel" style="flex:1.15;">
          <div class="a350-panel-head">${L.tab}</div>
          <div class="a350-panel-body">
            <table class="a350-table">
              <thead><tr><th>Location</th><th>Ann</th><th>Chime</th></tr></thead>
              <tbody>
                ${slice
                  .map((r, i) => {
                    const idx = start + i;
                    return `<tr class="clickable ${L.selected === idx ? 'selected' : ''}" data-level-row="${idx}">
                      <td>${r.name}</td><td>${r.ann} dB</td><td>${r.chime} dB</td>
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
            ${L.tab === 'Lavatories' ? `
              <div style="display:flex;justify-content:flex-end;gap:0.6cqw;margin-top:auto;">
                <button class="a350-btn a350-arrow-btn" ${L.page === 0 ? 'disabled' : ''} data-level-page="-1" type="button">⌃⌃</button>
                <button class="a350-btn a350-arrow-btn" ${L.page >= 1 ? 'disabled' : ''} data-level-page="1" type="button">⌄⌄</button>
              </div>
            ` : ''}
          </div>
        </div>
        <div class="a350-panel" style="flex:1;">
          <div class="a350-panel-head">Volume</div>
          <div class="a350-panel-body" style="justify-content:space-between;">
            <div style="display:flex;justify-content:space-around;">
              <div style="text-align:center;">
                <div style="font-size:1.1cqw;margin-bottom:0.4cqh;">Announcement<br/>Volume</div>
                <div class="v-gauge-group">
                  <div class="v-gauge-track">
                    <div class="v-gauge-fill" style="height:${Math.max(5, Math.min(100, annPct))}%;"></div>
                    <div class="v-gauge-val">${cur.ann} dB</div>
                  </div>
                  <div class="v-gauge-btns">
                    <button class="a350-btn a350-arrow-btn" data-vol-step="ann|1" type="button">+</button>
                    <button class="a350-btn a350-arrow-btn" data-vol-step="ann|-1" type="button">-</button>
                  </div>
                </div>
              </div>
              <div style="text-align:center;">
                <div style="font-size:1.1cqw;margin-bottom:0.4cqh;">Chime<br/>Volume</div>
                <div class="v-gauge-group">
                  <div class="v-gauge-track">
                    <div class="v-gauge-fill" style="height:${Math.max(5, Math.min(100, chimePct))}%;"></div>
                    <div class="v-gauge-val">${cur.chime} dB</div>
                  </div>
                  <div class="v-gauge-btns">
                    <button class="a350-btn a350-arrow-btn" data-vol-step="chime|1" type="button">+</button>
                    <button class="a350-btn a350-arrow-btn" data-vol-step="chime|-1" type="button">-</button>
                  </div>
                </div>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="a350-btn" data-action="level-default" type="button">Load Default</button>
            </div>
          </div>
        </div>
      `;
      return wrapPage('Online Level Adjustment', tabs, sb, body);
    });
  }

  function renderLayoutSelectPage() {
    const sb = `
      <div class="sb-section-title">Repository Information</div>
      <div style="font-size:1.12cqw;line-height:1.4;">CAM in Repository:<br/><strong>ADX591580900450</strong></div>
    `;
    return renderConfigGate('Layout Selection', sb, () => {
      const tabs = ['CIDS', 'Smoke']
        .map((t) => `<button class="cids-tab ${state.layoutTab === t ? 'active' : ''}" data-layout-tab="${t}" type="button">${t}</button>`)
        .join('');
      const body = `
        <div style="flex:1;display:flex;flex-direction:column;gap:1cqh;">
          <table class="a350-table">
            ${state.layoutTab === 'CIDS'
              ? `<thead><tr><th>Layout</th><th>Modification</th><th>Description</th><th>Date</th><th>Active</th></tr></thead>
                 <tbody><tr class="selected"><td>Layout 1</td><td></td><td>CHINA EASTERN AIRLINES<br/>288S 4FC 36BC 32PC 216YC<br/>A350-900 CES01</td><td>26.03.2021</td><td>✓</td></tr></tbody>`
              : `<thead><tr><th>Layout</th><th>Description</th><th>Date</th><th>Active</th></tr></thead>
                 <tbody><tr class="selected"><td>Smoke Layout 1</td><td>CHINA EASTERN AIRLINES<br/>288S 4FC 36BC 32PC 216YC<br/>A350-900 CES01</td><td>28.10.2022</td><td>✓</td></tr></tbody>`}
          </table>
          <div><button class="a350-btn" style="width:8cqw;height:5.5cqh;" data-action="layout-load" type="button">Load</button></div>
        </div>
      `;
      return wrapPage('Layout Selection', tabs, sb, body);
    });
  }

  function renderCabinProgPage() {
    const sb = `
      <div class="sb-section-title">Aircraft-wide Adjustments</div>
      <div class="sb-sub-label">Active Layout</div>
      <div style="font-size:1.15cqw;font-weight:700;">Layout 1</div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="a350-btn a350-square-btn" disabled type="button">Save<br/>All</button>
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
          <div class="a350-panel" style="flex:1;">
            <div class="a350-panel-head">Zone Boundaries</div>
            <div class="a350-panel-body">
              ${b
                .map(
                  (item, idx) => `<button class="a350-btn list-item-btn ${state.cabinProgSelected === idx ? 'active' : ''}" data-cprog-sel="${idx}" type="button">
                  <div class="list-item-col"><span>${item.top}</span><span class="list-item-sub">${item.bot}</span></div>
                  <div class="list-item-col" style="align-items:flex-end;"><span>SR ${item.topSr}</span><span>SR ${item.botSr}</span></div>
                </button>`
                )
                .join('')}
            </div>
          </div>
          <div class="a350-panel" style="flex:0.95;">
            <div class="a350-panel-head">Zone Boundary Adjustment</div>
            <div class="a350-panel-body" style="justify-content:center;">
              <div style="display:flex;align-items:center;justify-content:space-around;">
                <div style="display:flex;flex-direction:column;gap:2.5cqh;font-size:1.2cqw;font-weight:700;">
                  <span>${cur.top}</span><span>${cur.bot}</span>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;gap:0.6cqh;">
                  <span style="font-size:1.05cqw;">SR ${cur.min}</span>
                  <div style="background:#d8e6f8;color:#0f172a;padding:0.4cqh 1cqw;font-weight:700;">SR ${cur.topSr}</div>
                  <div style="background:#d8e6f8;color:#0f172a;padding:0.4cqh 1cqw;font-weight:700;">SR ${cur.botSr}</div>
                  <span style="font-size:1.05cqw;">SR ${cur.max}</span>
                </div>
                <div class="v-gauge-btns">
                  <button class="a350-btn a350-arrow-btn" data-cprog-step="-1" type="button">▲</button>
                  <button class="a350-btn a350-arrow-btn" data-cprog-step="1" type="button">▼</button>
                </div>
              </div>
            </div>
          </div>`
          : `
          <div class="summary-box info" style="flex:1;align-self:center;">
            <div class="summary-box-head">Information</div>
            <div class="summary-box-body">
              <strong>Non Smoker Aircraft</strong><br/><br/>
              Switch off non smoker aircraft in aircraft-wide adjustment to enable smoke programming.
            </div>
          </div>`;

      const body = `<div style="width:20%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('cabinProg')}</div>${right}`;
      return wrapPage('Cabin Programming', tabs, sb, body);
    });
  }

  function renderSwLoadPage() {
    const sb = `
      <div class="sb-section-title">OBRM Information</div>
      <div style="font-size:1.12cqw;">Repository: ADX2B16877A0008</div>
    `;
    return renderConfigGate('Software Loading', sb, () => {
      const body = `
        <div class="summary-box info" style="width:55%;margin:auto;">
          <div class="summary-box-head">Software Loading</div>
          <div class="summary-box-body">OBRM Ready · Active Software Package: A350-CIDS-V4.2<br/>Status: Verified</div>
        </div>
      `;
      return wrapPage('Software Loading', '', sb, body, false);
    });
  }

  function renderVideoSetUpPage() {
    const sb = state.configUnlocked && !isInFlightRestricted('videoSetUp')
      ? `<div class="sb-section-title">Video Inhibition Mode</div>
         <button class="a350-btn" disabled type="button">Inhibit Off</button>
         <div class="sb-section-title">Camera Selection</div>
         <div style="background:#d8e6f8;color:#0f172a;padding:0.45cqh 0.6cqw;font-size:1.1cqw;font-weight:700;">COCKPIT ENTRANCE</div>`
      : '';
    return renderConfigGate('Video Systems Set-up', sb, () => {
      const body = `
        <div style="width:18%;display:flex;justify-content:center;min-height:0;">${buildFuselageSvg('videoCam')}</div>
        <div style="flex:1;display:flex;flex-direction:column;gap:0.8cqh;">
          <div style="flex:1;border:1.5px solid #9cc2f5;border-radius:0.35cqw;background:linear-gradient(180deg,#1c2a44 0%,#0b1322 100%);display:flex;align-items:center;justify-content:center;">
            ${state.video.loading
              ? '<div style="font-size:1.5cqw;font-weight:700;color:#93c5fd;">Loading Camera Feed...</div>'
              : `<svg viewBox="0 0 320 180" style="width:88%;height:88%;">
                   <rect x="20" y="15" width="280" height="150" fill="#172338" stroke="#4f6d9a" stroke-width="2"/>
                   <polygon points="70,165 110,45 210,45 250,165" fill="#283956" stroke="#6482b0"/>
                   <rect x="125" y="48" width="70" height="108" fill="#1e2d47" stroke="#89a8d8" stroke-width="2"/>
                   <circle cx="182" cy="105" r="4" fill="#cbd5e1"/>
                   <text x="160" y="30" text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="bold">CAM 1 · COCKPIT ENTRANCE (LIVE)</text>
                 </svg>`}
          </div>
          <div style="display:flex;align-items:center;gap:0.8cqw;">
            <button class="a350-btn active" data-action="video-preview" type="button">Preview</button>
            <button class="a350-btn" disabled type="button">Default</button>
            <button class="a350-btn" disabled type="button">Set-up Detail</button>
            <span style="margin-left:auto;font-size:1.15cqw;">Brightness: ${state.video.brightness}</span>
            <button class="a350-btn a350-arrow-btn" data-video-bright="10" type="button">+</button>
            <button class="a350-btn a350-arrow-btn" data-video-bright="-10" type="button">-</button>
          </div>
        </div>
      `;
      return wrapPage('Video Systems Set-up', '', sb, body, false);
    });
  }

  function renderLightsPAPage() {
    const LP = state.lightsPA;
    const isCabin = LP.subpage === 'Cabin Illumination';
    const sb = state.configUnlocked && !isInFlightRestricted('lightsPA')
      ? `<div class="sb-dropdown-wrap">
           <div class="sb-dropdown-btn">
             <div class="sb-dropdown-label">${escapeHtml(LP.subpage)}</div>
             <button class="a350-btn a350-arrow-btn" data-action="toggle-lpa-dd" type="button">${LP.dropdownOpen ? '⌃⌃' : '⌄⌄'}</button>
           </div>
           ${LP.dropdownOpen ? `
             <div class="sb-dropdown-menu">
               <button class="a350-btn ${isCabin ? 'active' : ''}" data-lpa-subpage="Cabin Illumination" type="button">Cabin Illumination</button>
               <button class="a350-btn ${!isCabin ? 'active' : ''}" data-lpa-subpage="Auto Dimming" type="button">Auto Dimming</button>
             </div>` : ''}
         </div>
         <div class="sb-section-title">Changed Layout</div>
         <div style="font-size:1.1cqw;">Layout 1<br/>Modified Count 000</div>
         <div style="display:flex;justify-content:flex-end;"><button class="a350-btn a350-square-btn" disabled type="button">Save All</button></div>`
      : '';

    return renderConfigGate(`Lights Programming and Adjustment >> ${LP.subpage}`, sb, () => {
      if (isCabin) {
        const tabs = ['Assignment', 'Modification']
          .map((t) => `<button class="cids-tab ${LP.tab === t ? 'active' : ''}" data-lpa-tab="${t}" type="button">${t}</button>`)
          .join('');
        const tableHtml =
          LP.tab === 'Assignment'
            ? `<table class="a350-table">
                 <thead><tr><th>Area</th><th>Control State</th><th>Assignment/Adjustment</th></tr></thead>
                 <tbody>
                   <tr class="selected"><td>Zones / First Class / Scenario Control</td><td>Bright / Light Group 1</td><td>Fade-time 00:05.000 min · F4000-100%</td></tr>
                   <tr><td>Zones / First Class / Scenario Control</td><td>OFF / Light Group 1</td><td>Fade-time 00:05.000 min · F4000-off</td></tr>
                   <tr><td>Zones / First Class / Scenario Control</td><td>Excessive Altitude State</td><td>Fade-time 00:02.000 min · Emergency</td></tr>
                   <tr><td>Zones / First Class / Scenario Control</td><td>Low Air Flow / Light Group 1</td><td>Fade-time 00:20.001 min</td></tr>
                   <tr><td>Zones / First Class / Scenario Control</td><td>Smoke / Light Group 1</td><td>Fade-time 00:20.001 min</td></tr>
                 </tbody>
               </table>`
            : `<table class="a350-table">
                 <thead><tr><th>Template</th><th>Values</th><th>Usage</th></tr></thead>
                 <tbody>
                   <tr class="selected"><td>F4000-100% (Discrete)</td><td>Lum Y 510 · Ca 89 / Cb 201 · 00:05.000 min</td><td>79 assignments</td></tr>
                   <tr><td>F4000-50% (Discrete)</td><td>Lum Y 459 · Ca 89 / Cb 201 · 00:05.000 min</td><td>7 assignments</td></tr>
                   <tr><td>F4000-10% (Discrete)</td><td>Lum Y 340 · Ca 89 / Cb 201 · 00:05.000 min</td><td>2 assignments</td></tr>
                   <tr><td>F4000-2,5% (Discrete)</td><td>Lum Y 240 · Ca 89 / Cb 201 · 00:05.000 min</td><td>6 assignments</td></tr>
                   <tr><td>F4000-off (Discrete)</td><td>Lum Y 0 · Ca 89 / Cb 201 · 00:05.000 min</td><td>46 assignments</td></tr>
                 </tbody>
               </table>`;
        const footerBtns =
          LP.tab === 'Assignment'
            ? `<button class="a350-btn" data-action="open-lpa-filter" type="button">Edit Filter</button>
               <span style="margin-left:auto;font-size:1.1cqw;">1 selected / 446 total</span>`
            : `<button class="a350-btn" data-action="open-lpa-templ" type="button">Edit Templ</button>
               <button class="a350-btn" data-action="open-lpa-usage" type="button">Usage Detail</button>
               <button class="a350-btn" disabled type="button">Live Play</button>`;
        const body = `
          <div style="flex:1;display:flex;flex-direction:column;gap:0.8cqh;">
            <div style="display:flex;align-items:center;gap:0.8cqw;">
              <span style="font-size:1.15cqw;">Filter Settings</span>
              <div style="flex:1;height:4cqh;background:#dbeafe;border-radius:0.25cqw;"></div>
              <button class="a350-btn" data-action="open-lpa-filter" type="button">Edit Filter</button>
              <span style="font-size:1.1cqw;">${LP.tab === 'Assignment' ? '446 displayed / 446 total' : '106 displayed / 106 total'}</span>
            </div>
            <div style="flex:1;overflow:auto;">${tableHtml}</div>
            <div style="display:flex;align-items:center;gap:0.8cqw;">${footerBtns}</div>
          </div>
        `;
        return wrapPage('Lights Programming and Adjustment >> Cabin Illumination', tabs, sb, body);
      } else {
        const tabs = ['Passenger Signs', 'Decor Lights', 'Reading Lights']
          .map((t) => `<button class="cids-tab ${LP.autoTab === t ? 'active' : ''}" data-lpa-autotab="${t}" type="button">${t}</button>`)
          .join('');
        const body = `
          <div style="flex:1;overflow:auto;">
            <table class="a350-table">
              <thead><tr><th>${LP.autoTab === 'Decor Lights' ? 'Control' : 'Area'}</th><th>Adjustment</th></tr></thead>
              <tbody>
                ${LP.autoTab === 'Decor Lights'
                  ? '<tr><td colspan="2" style="text-align:center;">0 entries</td></tr>'
                  : LP.autoTab === 'Passenger Signs'
                  ? `<tr class="selected"><td>Zones / First Class</td><td>Minimum Level: 40 % · Threshold: 30 %</td></tr>
                     <tr><td>Zones / Premium Economy</td><td>Minimum Level: 40 % · Threshold: 30 %</td></tr>
                     <tr><td>Zones / Economy Class</td><td>Minimum Level: 40 % · Threshold: 30 %</td></tr>
                     <tr><td>Zones / Business Class</td><td>Minimum Level: 40 % · Threshold: 30 %</td></tr>`
                  : `<tr class="selected"><td>Zones / First Class</td><td>Minimum Level: 85 % · Threshold: 30 % · Hysteresis: 10 % · Fade-time: 120 s</td></tr>
                     <tr><td>Zones / Business Class</td><td>Minimum Level: 85 % · Threshold: 30 % · Hysteresis: 10 % · Fade-time: 120 s</td></tr>
                     <tr><td>Zones / Premium Economy</td><td>Minimum Level: 92 % · Threshold: 30 % · Hysteresis: 10 % · Fade-time: 120 s</td></tr>`}
              </tbody>
            </table>
          </div>
        `;
        return wrapPage('Lights Programming and Adjustment >> Auto Dimming', tabs, sb, body);
      }
    });
  }

  function renderTestDiagPage() {
    return renderConfigGate('Test and Diagnostic >> System State', '', () => {
      const body = `
        <div class="summary-box info" style="width:55%;margin:auto;">
          <div class="summary-box-head">System State</div>
          <div class="summary-box-body">CIDS Director 1: PASS<br/>CIDS Director 2: PASS<br/>FAP 1L / 2L Bus: OK</div>
        </div>
      `;
      return wrapPage('Test and Diagnostic >> System State', '', '', body, false);
    });
  }

  // ==================== MENU 应用模式 ====================
  function renderMenuMode() {
    if (state.menuPage === 'appMenu') {
      return `
        <div class="cids-shell">
          <div class="cids-main-row">
            <div class="cids-workspace" style="padding:2.4cqh 3cqw;">
              <div class="cids-page-title">Application Menu</div>
              <div class="cids-tab-line subtle"></div>
              <div class="a350-panel" style="width:30cqw;margin-top:1cqh;">
                <div class="a350-panel-head">Applications</div>
                <div class="a350-panel-body">
                  <button class="a350-btn menu-app-btn" data-menu-nav="crewWifi" type="button">Crew Wifi</button>
                  <button class="a350-btn menu-app-btn" data-menu-nav="manuals" type="button">Manuals</button>
                  <button class="a350-btn menu-app-btn" data-menu-nav="mail" type="button">Mail</button>
                  <button class="a350-btn menu-app-btn" data-menu-nav="appsStatus" type="button">Applications Status</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const flightSb = `
      <div class="sb-section-title" style="margin-top:0;">Current Flight</div>
      <div style="font-size:1.1cqw;line-height:1.45;">
        Tail Number: <strong>.B-32CZ</strong><br/>
        Flight Number: <strong>CES787</strong><br/>
        Flight: <strong>ZSPD-LIRF</strong><br/>
        Flight Phase: <strong>CRZ</strong>
      </div>
    `;

    let title = '';
    let extraSb = flightSb;
    let body = '';

    if (state.menuPage === 'manuals') {
      title = 'Manuals';
      extraSb += `
        <div class="sb-section-title">Search In Manual(s)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.45cqw;">
          <button class="a350-btn" type="button">New Search</button>
          <button class="a350-btn" disabled type="button">Last Result</button>
          <button class="a350-btn" type="button">Book-marks</button>
          <button class="a350-btn" type="button">Table of Content</button>
        </div>
      `;
      body = `
        <div class="summary-box info" style="flex:1;">
          <div class="summary-box-head">No content available</div>
          <div class="summary-box-body">No content available to display</div>
        </div>
      `;
    } else if (state.menuPage === 'mail') {
      title = 'Mail';
      extraSb += `
        <div class="sb-section-title">Ground Communication</div>
        <div style="font-size:1.1cqw;">✕ Not available</div>
        <button class="a350-btn" data-action="mail-update" type="button">Update Data</button>
      `;
      body = `
        <div style="flex:1;display:flex;flex-direction:column;gap:0.8cqh;">
          <table class="a350-table">
            <thead><tr><th>Subject</th><th>Document Type</th><th>Document Classification</th><th>Status</th><th class="sort-active">UTC ▼</th></tr></thead>
            <tbody><tr><td>Read me</td><td>Text file</td><td>Read only</td><td>Read</td><td>07.01.2022 11:02</td></tr></tbody>
          </table>
        </div>
      `;
    } else if (state.menuPage === 'appsStatus') {
      title = 'Status Page';
      body = `
        <div style="flex:1;display:flex;flex-direction:column;gap:1.2cqh;">
          <table class="a350-table">
            <thead><tr><th>Application</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              <tr><td>Manuals</td><td><span class="status-badge-sq ok"></span>OK</td><td><button class="a350-btn" data-action="restart-manuals" type="button">Restart</button></td></tr>
              <tr><td>Mail</td><td><span class="status-badge-sq ok"></span>OK</td><td><button class="a350-btn" data-action="restart-mail" type="button">Restart</button></td></tr>
            </tbody>
          </table>
          <table class="a350-table">
            <thead><tr><th>Application</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>Ground Communication</td><td><span class="status-badge-sq na"></span>Not available</td></tr>
              <tr><td>Cockpit printer</td><td><span class="status-badge-sq ok"></span>Available</td></tr>
              <tr><td>USB</td><td><span class="status-badge-sq fault"></span>Fault</td></tr>
            </tbody>
          </table>
        </div>
      `;
    } else {
      title = 'Crew WiFi';
      extraSb += `
        <div class="sb-section-title">One Flight Password</div>
        <button class="a350-btn" data-action="show-wifi-pwd" type="button">Show</button>
      `;
      body = `
        <div style="flex:1;display:flex;flex-direction:column;gap:1cqh;">
          <div class="a350-panel">
            <div class="a350-panel-head">WLAN Unit</div>
            <div class="a350-panel-body">
              ${state.menu.wifiRestarting
                ? `<div>Restarting WLAN Unit</div><div class="wifi-progress-stripe"></div>`
                : `<div style="display:flex;align-items:center;gap:1.2cqw;">
                     <button class="a350-btn ${state.menu.wifiOn ? 'active' : ''}" style="width:8cqw;height:5.8cqh;" data-action="toggle-wifi" type="button">WiFi</button>
                     <span>Status: <span class="status-badge-sq ok"></span>OK</span>
                     <button class="a350-btn" style="margin-left:auto;" data-action="restart-wifi" type="button">Restart</button>
                   </div>`}
            </div>
          </div>
          <div class="a350-panel">
            <div class="a350-panel-head">Authentication Server</div>
            <div class="a350-panel-body" style="flex-direction:row;align-items:center;justify-content:space-between;">
              <span>Status: <span class="status-badge-sq ok"></span>OK</span>
              <button class="a350-btn" ${state.menu.wifiRestarting ? 'disabled' : ''} type="button">Restart</button>
            </div>
          </div>
          <div class="a350-panel">
            <div class="a350-panel-head">Telemedicine</div>
            <div class="a350-panel-body">
              <span>Status: <span class="status-badge-sq ${state.menu.telemedicineOk ? 'ok' : 'fault'}"></span>${state.menu.telemedicineOk ? 'Available' : 'Failure'}</span>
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
            <div class="cids-header-row"><div class="cids-page-title">${title}</div></div>
            <div class="cids-tab-line subtle"></div>
            <div class="cids-body">${body}</div>
          </div>
        </div>
        ${renderDock()}
      </div>
    `;
  }

  // ==================== 模态弹窗渲染 ====================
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

      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal orange-modal" style="width:76%;">
          <div class="lcd-modal-head">Caution Summary</div>
          <div class="lcd-modal-body">
            <table class="a350-table">
              <thead><tr><th>Date</th><th>UTC</th><th>Application</th><th>Status</th></tr></thead>
              <tbody>
                ${rows
                  .map((r, i) => `<tr class="clickable ${i === selIdx ? 'selected' : ''}" data-caution-row="${i}|${r.page}">
                    <td>${r.date}</td><td>${r.utc}</td><td>${r.app}</td><td>${r.status}</td>
                  </tr>`)
                  .join('')}
              </tbody>
            </table>
          </div>
          <div class="lcd-modal-foot" style="justify-content:space-between;">
            <button class="a350-btn" data-caution-goto="${rows[selIdx].page}" type="button">Go To</button>
            <button class="a350-btn" data-action="close-modal" type="button">Close</button>
          </div>
        </div>
      `;
    } else if (M.type === 'cleanConfirm') {
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:52%;">
          <div class="lcd-modal-head">Clean Function >> Confirmation</div>
          <div class="lcd-modal-body" style="font-size:1.25cqw;line-height:1.45;">
            Confirm subpanel action:<br/>Lock screen and subpanel for 30 seconds<br/>for display cleaning purpose?
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn" data-action="confirm-clean-lock" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'waterPreselect') {
      const steps = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 0];
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:52%;">
          <div class="lcd-modal-head">Water/Waste >> Pre-select</div>
          <div class="lcd-modal-body">
            <div style="font-weight:700;">Pre-select Water Quantity</div>
            <div style="display:flex;align-items:center;justify-content:space-around;">
              <div style="max-height:32cqh;overflow-y:auto;width:12cqw;display:flex;flex-direction:column;gap:0.25cqh;">
                ${steps
                  .map((v) => `<div style="padding:0.2cqh 0.6cqw;border:${M.val === v ? '1.5px solid #fff' : '1px solid transparent'};font-weight:${M.val === v ? '700' : '500'};">${v}%</div>`)
                  .join('')}
              </div>
              <div class="v-gauge-btns">
                <button class="a350-btn a350-arrow-btn" ${M.val >= 100 ? 'disabled' : ''} data-preselect-step="5" type="button">+</button>
                <button class="a350-btn a350-arrow-btn" ${M.val <= 0 ? 'disabled' : ''} data-preselect-step="-5" type="button">-</button>
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn" data-action="apply-preselect" type="button">OK</button>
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
        <div class="lcd-modal" style="width:58%;">
          <div class="lcd-modal-head">${title}</div>
          <div class="lcd-modal-body" style="display:grid;grid-template-columns:1fr 1fr;gap:0.8cqw;">
            ${list
              .map((s) => `<button class="a350-btn ${M.val === s ? 'active' : ''}" style="height:6.2cqh;" data-pick-scenario="${s}" type="button">${s}</button>`)
              .join('')}
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn" data-action="apply-scenario" type="button">Start</button>
          </div>
        </div>
      `;
    } else if (M.type === 'infoError') {
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:48%;">
          <div class="lcd-modal-head">${escapeHtml(M.title)}</div>
          <div class="lcd-modal-body" style="font-size:1.25cqw;">
            The code provided is incorrect.<br/>Please enter the correct code.
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Close</button>
          </div>
        </div>
      `;
    } else if (M.type === 'qwerty') {
      const rows = [
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '<-'],
        ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '(', ')'],
        ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ':', '!'],
        ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '?'],
      ];
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:88%;">
          <div class="lcd-modal-head">On-Screen Keyboard</div>
          <div class="lcd-modal-body">
            <div style="display:flex;gap:0.7cqw;">
              <button class="a350-btn" data-qwerty="CLEAR" type="button">Clear<br/>All</button>
              <div style="flex:1;background:#fff;color:#0f172a;padding:0.6cqh 0.8cqw;min-height:7cqh;font-size:1.3cqw;font-weight:600;border-radius:0.25cqw;">
                ${escapeHtml(M.text)}|
              </div>
            </div>
            <div class="qwerty-grid">
              ${rows
                .map(
                  (r) => `<div class="qwerty-row">${r
                    .map((k) => `<button class="a350-btn q-key" data-qwerty="${k}" type="button">${k}</button>`)
                    .join('')}</div>`
                )
                .join('')}
              <div class="qwerty-row">
                <button class="a350-btn q-key" data-qwerty="/" type="button">/</button>
                <button class="a350-btn q-key space" data-qwerty=" " type="button">Space</button>
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn" data-action="apply-qwerty" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaFilter') {
      const filters = [
        'Filter By Area Type', 'Filter By control mode', 'Filter By control state',
        'Filter By template', 'Filter By light group', 'Filter By day/night mode',
        'Aircraft wide/area specific filter',
      ];
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:78%;">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> ${state.lightsPA.tab} >> Edit Filter Settings</div>
          <div class="lcd-modal-body" style="display:grid;grid-template-columns:1fr 1fr;gap:1cqw;">
            <div style="display:flex;flex-direction:column;gap:0.55cqh;">
              ${filters
                .map((f, idx) => `<button class="a350-btn ${M.sel === idx ? 'active' : ''}" data-filter-cat="${idx}" type="button">${f}</button>`)
                .join('')}
            </div>
            <div style="border:1px solid rgba(125,174,248,0.4);padding:0.8cqw;font-size:1.15cqw;">
              ${M.sel === 0 ? 'Zones (72 Displayed) · First Class · Business Class · Premium Economy · Economy Class'
                : M.sel === 1 ? 'Scenario Control (96 Displayed) · Lavatory Control (288 Displayed)'
                : 'Select a filter category on the left.'}
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn" data-action="close-modal" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaTempl') {
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:78%;">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> Cabin Illumination >> Modification >> F4000-100%</div>
          <div class="lcd-modal-body">
            <div style="display:flex;align-items:center;gap:1.5cqw;justify-content:space-around;">
              <div class="v-gauge-group">
                <div class="v-gauge-track"><div class="v-gauge-fill" style="height:100%;"></div><div class="v-gauge-val">510</div></div>
              </div>
              <div class="color-wheel-disc"><div class="color-wheel-cross">+</div></div>
              <div class="v-gauge-group">
                <div class="v-gauge-track"><div class="v-gauge-fill cyan" style="height:35%;"></div><div class="v-gauge-val">89</div></div>
              </div>
              <div class="v-gauge-group">
                <div class="v-gauge-track"><div class="v-gauge-fill cyan" style="height:75%;"></div><div class="v-gauge-val">201</div></div>
              </div>
            </div>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Cancel</button>
            <button class="a350-btn" data-action="close-modal" type="button">OK</button>
          </div>
        </div>
      `;
    } else if (M.type === 'lpaUsage') {
      el.lcdModalLayer.innerHTML = `
        <div class="lcd-modal" style="width:76%;">
          <div class="lcd-modal-head">Lights Programming and Adjustment >> Cabin Illumination >> Modification >> Usage Detail</div>
          <div class="lcd-modal-body">
            <table class="a350-table">
              <thead><tr><th>Area</th><th>Control State</th></tr></thead>
              <tbody>
                <tr><td>Zones / First Class / Scenario Control</td><td>Bright / Light Group 1</td></tr>
                <tr><td>Zones / Premium Economy / Scenario Control</td><td>Bright / Light Group 1</td></tr>
                <tr><td>Zones / Economy Class / Scenario Control</td><td>Bright / Light Group 1</td></tr>
                <tr><td>Rooms / Entry 1 / Classic Control</td><td>Bright / Light Group 1</td></tr>
              </tbody>
            </table>
          </div>
          <div class="lcd-modal-foot">
            <button class="a350-btn" data-action="close-modal" type="button">Close</button>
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

  // ==================== 事件绑定 ====================
  function navigateTo(pageId) {
    if (state.station === '2L' && (pageId === 'layoutSelect' || pageId === 'swLoad')) {
      pageId = 'fapSetup';
    }
    state.hardwareMode = 'cids';
    state.page = pageId;
    state.dockExpanded = false;
    state.authBuffer = '';
    if (DOCK_ROW1.some((i) => i.id === pageId)) state.dockRow = 'row1';
    else if (DOCK_ROW2.some((i) => i.id === pageId)) state.dockRow = 'row2';
    else state.dockRow = 'config';

    if (pageId === 'videoSetUp' && state.configUnlocked && !isInFlightRestricted('videoSetUp')) {
      state.video.loading = true;
      setTimeout(() => {
        state.video.loading = false;
        render();
      }, 650);
    }
    addLog(`切换页面: ${pageId}`);
    render();
  }

  // 288 座 Multi Select 滑动拖选支持
  let draggingSeats = false;
  let dragSelected = new Set();

  if (el.lcdSurface) {
    el.lcdSurface.addEventListener('pointerdown', (e) => {
      const seatBtn = e.target.closest('.seat-cell[data-seat]');
      if (seatBtn && state.seat.multiSelect) {
        draggingSeats = true;
        dragSelected = new Set([seatBtn.dataset.seat]);
        seatBtn.classList.add('inhibited');
      }
    });

    el.lcdSurface.addEventListener('pointermove', (e) => {
      if (!draggingSeats || !state.seat.multiSelect) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const seatBtn = target && target.closest('.seat-cell[data-seat]');
      if (seatBtn) {
        dragSelected.add(seatBtn.dataset.seat);
        seatBtn.classList.add('inhibited');
      }
    });

    window.addEventListener('pointerup', () => {
      if (draggingSeats && state.seat.multiSelect) {
        draggingSeats = false;
        for (const s of dragSelected) state.seat.inhibited.add(s);
        dragSelected.clear();
        state.seat.multiSelect = false;
        playTouchBeep();
        addLog('Multi Select 批量禁用座椅呼叫');
        render();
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
      if (btn.dataset.zoneBright !== undefined) { state.lights.zones[state.lights.selectedZone].pct = Number(btn.dataset.zoneBright); render(); return; }
      if (btn.dataset.zoneStep) {
        const z = state.lights.zones[state.lights.selectedZone];
        z.pct = Math.max(0, Math.min(100, z.pct + Number(btn.dataset.zoneStep)));
        render();
        return;
      }
      if (btn.dataset.selectRoom) { state.lights.selectedRoom = btn.dataset.selectRoom; render(); return; }
      if (btn.dataset.roomBright !== undefined) { state.lights.rooms[state.lights.selectedRoom].pct = Number(btn.dataset.roomBright); render(); return; }
      if (btn.dataset.roomStep) {
        const r = state.lights.rooms[state.lights.selectedRoom];
        r.pct = Math.max(0, Math.min(100, r.pct + Number(btn.dataset.roomStep)));
        render();
        return;
      }
      if (act === 'open-entire-scenario') { state.modal = { type: 'entireScenario', val: state.lights.entireScenario }; render(); return; }
      if (act === 'open-local-scenario') { state.modal = { type: 'localScenario', val: 'Board/Deboard' }; render(); return; }
      if (btn.dataset.pickScenario) { state.modal.val = btn.dataset.pickScenario; render(); return; }
      if (act === 'apply-scenario') {
        if (state.modal.type === 'entireScenario') state.lights.entireScenario = state.modal.val;
        else if (state.lights.tab === 'Zones') state.lights.zones[state.lights.selectedZone].scenario = state.modal.val;
        else state.lights.rooms[state.lights.selectedRoom].scenario = state.modal.val;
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
        render();
        return;
      }
      if (act === 'temp-reset-all') { state.temp.zones.forEach((z) => { z.temp = 22.0; }); render(); return; }
      if (btn.dataset.tempRoom) { state.temp.selectedRoom = btn.dataset.tempRoom; render(); return; }
      if (btn.dataset.tempRoomStep) {
        const r = state.temp.rooms.find((x) => x.name === state.temp.selectedRoom);
        if (r) r.temp = Math.max(15, Math.min(30, r.temp + Number(btn.dataset.tempRoomStep)));
        render();
        return;
      }
      if (btn.dataset.tempEntry !== undefined) { state.temp.selectedEntry = Number(btn.dataset.tempEntry); render(); return; }
      if (btn.dataset.tempEntryPage) { state.temp.entryPage += Number(btn.dataset.tempEntryPage); render(); return; }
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

      // Window Dim & Humi
      if (btn.dataset.wdim) {
        const [side, level] = btn.dataset.wdim.split('|');
        state.windowDim.side = side;
        state.windowDim.level = level;
        render();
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
      if (act === 'seat-multi-select') { state.seat.multiSelect = !state.seat.multiSelect; render(); return; }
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

      // IFE Power
      if (act === 'toggle-ife-dd') { state.ife.dropdownOpen = !state.ife.dropdownOpen; render(); return; }
      if (btn.dataset.ifeSubpage) { state.ife.subpage = btn.dataset.ifeSubpage; state.ife.dropdownOpen = false; render(); return; }
      if (btn.dataset.ifeTab) { state.ife.tab = btn.dataset.ifeTab; state.authBuffer = ''; render(); return; }
      if (btn.dataset.ifeToggle) {
        const k = btn.dataset.ifeToggle;
        state.ife.zonePower[k] = !state.ife.zonePower[k];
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
        if (state.authBuffer === ACCESS_CODE) {
          state.authBuffer = '';
          if (target === 'ife') state.ifeUnlocked = true;
          else state.configUnlocked = true;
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
          render();
        }
        return;
      }

      // Level Adjust
      if (btn.dataset.levelTab) { state.level.tab = btn.dataset.levelTab; state.level.selected = 0; state.level.page = 0; render(); return; }
      if (btn.dataset.levelRow !== undefined) { state.level.selected = Number(btn.dataset.levelRow); render(); return; }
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
      if (btn.dataset.videoBright) {
        state.video.brightness = Math.max(-50, Math.min(50, state.video.brightness + Number(btn.dataset.videoBright)));
        render();
        return;
      }
      if (act === 'toggle-lpa-dd') { state.lightsPA.dropdownOpen = !state.lightsPA.dropdownOpen; render(); return; }
      if (btn.dataset.lpaSubpage) { state.lightsPA.subpage = btn.dataset.lpaSubpage; state.lightsPA.dropdownOpen = false; render(); return; }
      if (btn.dataset.lpaTab) { state.lightsPA.tab = btn.dataset.lpaTab; render(); return; }
      if (btn.dataset.lpaAutotab) { state.lightsPA.autoTab = btn.dataset.lpaAutotab; render(); return; }
      if (act === 'open-lpa-filter') { state.modal = { type: 'lpaFilter', sel: 0 }; render(); return; }
      if (btn.dataset.filterCat !== undefined) { state.modal.sel = Number(btn.dataset.filterCat); render(); return; }
      if (act === 'open-lpa-templ') { state.modal = { type: 'lpaTempl' }; render(); return; }
      if (act === 'open-lpa-usage') { state.modal = { type: 'lpaUsage' }; render(); return; }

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
      state.hardwareMode = 'cids';
      addLog('切换至 CIDS 模式');
      render();
    });
  }
  if (el.btnHwMenu) {
    el.btnHwMenu.addEventListener('click', () => {
      playHardkeyClick();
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
    el.btnPhaseGround.addEventListener('click', () => { state.flightPhase = 'ground'; addLog('教员切换: 地面状态'); render(); });
  }
  if (el.btnPhaseInflight) {
    el.btnPhaseInflight.addEventListener('click', () => { state.flightPhase = 'inflight'; addLog('教员切换: 空中状态'); render(); });
  }
  if (el.btnToggleConfigAuth) {
    el.btnToggleConfigAuth.addEventListener('click', () => {
      state.configUnlocked = !state.configUnlocked;
      state.ifeUnlocked = state.configUnlocked;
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
