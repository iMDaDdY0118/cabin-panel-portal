(() => {
  'use strict';

  const PANEL_CONFIGS = {
    cscp: {
      id: 'cscp',
      label: 'CSCP (1L)',
      location: '1L',
      drawerSub: 'B777-300ER CSCP (1L) 全舱主控面板',
      hasTopLevelMenu: true,
      hasOverride: false,
      hasSpecialFunctions: true,
      defaultPage: 'cscpRoot',
      defaultTempZoneIdx: 0,
      controlledRowCheck: (row) => (row >= 1 && row <= 2) || (row >= 6 && row <= 20) || (row >= 31 && row <= 74),
      lightingAreas: [
        { id: 'first', name: 'FIRST CLASS', segs: [true, false, false, false, false, false], zones: ['first'] },
        { id: 'bizFwd', name: 'BUSINESS CLASS FWD', segs: [false, true, false, false, false, false], zones: ['bizFwd'] },
        { id: 'bizAft', name: 'BUSINESS CLASS AFT', segs: [false, false, true, false, false, false], zones: ['bizAft'] },
        { id: 'econFwd', name: 'ECONOMY CLASS FWD', segs: [false, false, false, true, false, false], zones: ['econFwd'] },
        { id: 'econAft', name: 'ECONOMY CLASS AFT', segs: [false, false, false, false, true, false], zones: ['econAft'] },
        { id: 'dome2', name: 'DOOR 2 DOME LIGHT', segs: [false, false, false, false, false, true], zones: ['dome2'] },
        { id: 'all', name: 'ALL AREAS', segs: [true, true, true, true, true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft', 'dome2'] },
      ],
      overrideLightingArea: null,
      entryAreas: [
        { id: 'door1l', name: 'DOOR 1L ENTRY LIGHT', isCrossAisle: true, segs: [true, false, false, false], keys: ['door1l'] },
        { id: 'door2l', name: 'DOOR 2L ENTRY LIGHT', isCrossAisle: true, segs: [false, true, false, false], keys: ['door2l'] },
        { id: 'door1ca', name: 'DOOR 1 CROSS AISLE', isCrossAisle: true, segs: [false, false, true, false], keys: ['door1ca'] },
        { id: 'door5ca', name: 'DOOR 5 CROSS AISLE', isCrossAisle: true, segs: [false, false, false, true], keys: ['door5ca'] },
        { id: 'allEntry', name: 'ALL ENTRY & CROSS AISLE', isCrossAisle: false, segs: [true, true, true, true], keys: ['door1l', 'door2l', 'door1ca', 'door5ca'] },
      ],
      overrideEntryArea: null,
      readingAreas: [
        { id: 'first', name: 'FIRST CLASS', segs: [true, false, false, false, false], zones: ['first'] },
        { id: 'bizFwd', name: 'BUSINESS CLASS FWD', segs: [false, true, false, false, false], zones: ['bizFwd'] },
        { id: 'bizAft', name: 'BUSINESS CLASS AFT', segs: [false, false, true, false, false], zones: ['bizAft'] },
        { id: 'econFwd', name: 'ECONOMY CLASS FWD', segs: [false, false, false, true, false], zones: ['econFwd'] },
        { id: 'econAft', name: 'ECONOMY CLASS AFT', segs: [false, false, false, false, true], zones: ['econAft'] },
        { id: 'all', name: 'ALL AREAS', segs: [true, true, true, true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      ],
      overrideReadingArea: null,
      serviceAreas: [
        { id: 'first', name: 'FIRST CLASS', segs: [true, false, false, false, false], zones: ['first'] },
        { id: 'bizFwd', name: 'BUSINESS CLASS FWD', segs: [false, true, false, false, false], zones: ['bizFwd'] },
        { id: 'bizAft', name: 'BUSINESS CLASS AFT', segs: [false, false, true, false, false], zones: ['bizAft'] },
        { id: 'econFwd', name: 'ECONOMY CLASS FWD', segs: [false, false, false, true, false], zones: ['econFwd'] },
        { id: 'econAft', name: 'ECONOMY CLASS AFT', segs: [false, false, false, false, true], zones: ['econAft'] },
        { id: 'all', name: 'ALL AREAS', segs: [true, true, true, true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      ],
      overrideServiceArea: null,
      overrideChimeArea: null,
      overridePaArea: null,
    },
    cacp1: {
      id: 'cacp1',
      label: 'CACP (2L)',
      location: '2L',
      drawerSub: 'B777-300ER CACP (2L) 公务舱控制面板',
      hasTopLevelMenu: false,
      hasOverride: true,
      hasSpecialFunctions: true,
      defaultPage: 'main',
      defaultTempZoneIdx: 1,
      controlledRowCheck: (row) => row >= 6 && row <= 20,
      lightingAreas: [
        { id: 'allBizDome', name: 'ALL BUSINESS CLASS & DOME LIGHT', segs: [true, true, true], zones: ['bizFwd', 'bizAft', 'dome2'] },
        { id: 'bizFwd', name: 'BUSINESS CLASS FWD', segs: [true, false, false], zones: ['bizFwd'] },
        { id: 'bizAft', name: 'BUSINESS CLASS AFT', segs: [false, true, false], zones: ['bizAft'] },
        { id: 'dome2', name: 'DOOR 2 DOME LIGHT', segs: [false, false, true], zones: ['dome2'] },
      ],
      overrideLightingArea: { id: 'override', name: 'CABIN LIGHTING OVERRIDE', segs: [true, true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft', 'dome2'] },
      entryAreas: [
        { id: 'door2l', name: 'DOOR 2L ENTRY LIGHT', isCrossAisle: true, segs: [true], keys: ['door2l'] },
      ],
      overrideEntryArea: { id: 'override', name: 'ALL ENTRY & CROSS AISLE OVERRIDE', isCrossAisle: false, segs: [true], keys: ['door1l', 'door2l', 'door1ca', 'door5ca'] },
      readingAreas: [
        { id: 'allBiz', name: 'ALL BUSINESS CLASS', segs: [true, true], zones: ['bizFwd', 'bizAft'] },
        { id: 'bizFwd', name: 'BUSINESS CLASS FWD', segs: [true, false], zones: ['bizFwd'] },
        { id: 'bizAft', name: 'BUSINESS CLASS AFT', segs: [false, true], zones: ['bizAft'] },
      ],
      overrideReadingArea: { id: 'override', name: 'READING LIGHTS OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      serviceAreas: [
        { id: 'allBiz', name: 'ALL BUSINESS CLASS', segs: [true, true], zones: ['bizFwd', 'bizAft'] },
        { id: 'bizFwd', name: 'BUSINESS CLASS FWD', segs: [true, false], zones: ['bizFwd'] },
        { id: 'bizAft', name: 'BUSINESS CLASS AFT', segs: [false, true], zones: ['bizAft'] },
      ],
      overrideServiceArea: { id: 'override', name: 'SERVICE CALL OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      overrideChimeArea: { id: 'override', name: 'AREA CHIME OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      overridePaArea: { id: 'override', name: 'PA VOLUME OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
    },
    cacp2: {
      id: 'cacp2',
      label: 'CACP (5L)',
      location: '5L',
      drawerSub: 'B777-300ER CACP (5L) 经济舱控制面板',
      hasTopLevelMenu: false,
      hasOverride: true,
      hasSpecialFunctions: false,
      defaultPage: 'main',
      defaultTempZoneIdx: 4,
      controlledRowCheck: (row) => row >= 31 && row <= 74,
      lightingAreas: [
        { id: 'allEcon', name: 'ALL ECONOMY CLASS', segs: [true, true], zones: ['econFwd', 'econAft'] },
        { id: 'econFwd', name: 'ECONOMY CLASS FWD', segs: [true, false], zones: ['econFwd'] },
        { id: 'econAft', name: 'ECONOMY CLASS AFT', segs: [false, true], zones: ['econAft'] },
      ],
      overrideLightingArea: { id: 'override', name: 'CABIN LIGHTING OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft', 'dome2'] },
      entryAreas: [
        { id: 'door5ca', name: 'DOOR 5 CROSS AISLE', isCrossAisle: true, segs: [true], keys: ['door5ca'] },
      ],
      overrideEntryArea: { id: 'override', name: 'ALL ENTRY & CROSS AISLE OVERRIDE', isCrossAisle: false, segs: [true], keys: ['door1l', 'door2l', 'door1ca', 'door5ca'] },
      readingAreas: [
        { id: 'allEcon', name: 'ALL ECONOMY CLASS', segs: [true, true], zones: ['econFwd', 'econAft'] },
        { id: 'econFwd', name: 'ECONOMY CLASS FWD', segs: [true, false], zones: ['econFwd'] },
        { id: 'econAft', name: 'ECONOMY CLASS AFT', segs: [false, true], zones: ['econAft'] },
      ],
      overrideReadingArea: { id: 'override', name: 'READING LIGHTS OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      serviceAreas: [
        { id: 'allEcon', name: 'ALL ECONOMY CLASS', segs: [true, true], zones: ['econFwd', 'econAft'] },
        { id: 'econFwd', name: 'ECONOMY CLASS FWD', segs: [true, false], zones: ['econFwd'] },
        { id: 'econAft', name: 'ECONOMY CLASS AFT', segs: [false, true], zones: ['econAft'] },
      ],
      overrideServiceArea: { id: 'override', name: 'SERVICE CALL OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      overrideChimeArea: { id: 'override', name: 'AREA CHIME OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
      overridePaArea: { id: 'override', name: 'PA VOLUME OVERRIDE', segs: [true, true], zones: ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'] },
    },
  };

  const LIGHTING_SCENES = [
    { name: 'BOARDING / DEBOARDING', sec: 10 },
    { name: 'TAKEOFF / TAXI / LANDING', sec: 10 },
    { name: 'DINING - NORMAL', sec: 60 },
    { name: 'RELAXATION - NORMAL', sec: 30 },
    { name: 'SUNSET - NORMAL', sec: 300 },
    { name: 'SLEEP - NORMAL', sec: 10 },
    { name: 'SUNRISE - NORMAL', sec: 130 },
    { name: 'BREAKFAST - NORMAL', sec: 300 },
    { name: 'CRUISE- NORMAL', sec: 10 },
    { name: 'DINING - HIGH', sec: 60 },
    { name: 'RELAXATION - HIGH', sec: 30 },
    { name: 'SUNSET - HIGH', sec: 300 },
    { name: 'SLEEP - HIGH', sec: 10 },
    { name: 'SUNRISE - HIGH', sec: 595 },
    { name: 'BREAKFAST - HIGH', sec: 300 },
    { name: 'CRUISE - HIGH', sec: 10 },
    { name: 'HIGH', sec: 10 },
    { name: 'MEDIUM', sec: 10 },
    { name: 'LOW', sec: 10 },
    { name: 'SLEEP', sec: 300 },
    { name: 'NIGHT', sec: 10 },
    { name: 'WAKE-UP', sec: 300 },
    { name: 'LIGHTING DEMO', sec: 206 },
    { name: 'CABIN LIGHTING SYSTEM RESET', sec: 10 },
  ];

  const SEAT_SLOTS = ['A', 'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
  const DOOR_ORDER = ['1R', '2R', '3R', '4R', '5R', '1L', '2L', '3L', '4L', '5L'];

  const INITIAL_TEMP_ZONES = [
    { name: 'FIRST CLASS ROWS 1-2', actualC: 24, targetC: 24, masterC: 24 },
    { name: 'BUSINESS CLASS ROWS 6-7', actualC: 24, targetC: 24, masterC: 24 },
    { name: 'BUSINESS CLASS ROWS 8-12', actualC: 24, targetC: 24, masterC: 24 },
    { name: 'BUSINESS CLASS ROWS 15-20', actualC: 23, targetC: 24, masterC: 24 },
    { name: 'ECONOMY CLASS ROWS 31-42', actualC: 23, targetC: 22, masterC: 22 },
    { name: 'ECONOMY CLASS ROWS 43-74', actualC: 22, targetC: 22, masterC: 22 },
  ];

  const INITIAL_WASTE_TANKS = [
    { id: 'WASTE TANK 1', bars: 10, lavs: ['LAV 2F-1R', 'LAV 3F-1R', 'LAV 3F-RC', 'LAV 5A-1R'] },
    { id: 'WASTE TANK 2', bars: 4, lavs: ['LAV 2F-1L', 'LAV 3F-LC'] },
    { id: 'WASTE TANK 3', bars: 14, lavs: ['LAV 1F-2L', 'LAV 3F-1L', 'LAV 5A-1L', 'LAV 5F-RC'] },
  ];

  const FAULT_PRIORITY = [
    'smokeLav', 'smokeOfcr', 'smokeOfar', 'tempLockout', 'wasteFull',
    'waterLow', 'interphoneFail', 'paFail', 'funcDecomp', 'funcInvalid',
  ];

  const FAULT_DEFS = {
    smokeLav: { title: 'SMOKE DETECTED', body: 'LAV 1F-2L', isWarn: false },
    smokeOfcr: { title: 'SMOKE DETECTED', body: 'DOOR 1 OFCR', isWarn: false },
    smokeOfar: { title: 'SMOKE DETECTED', body: 'DOOR 5 OFAR', isWarn: false },
    tempLockout: { title: 'CABIN TEMPERATURE LOCKOUT', body: 'ECS No Communication', isWarn: true },
    wasteFull: { title: 'WASTE TANK FULL', body: 'One or more waste tanks are full.', isWarn: false, gotoWaste: true },
    waterLow: { title: 'POTABLE WATER LEVEL AT 1/4', body: '378 LITERS REMAINING', isWarn: true },
    interphoneFail: { title: 'CABIN INTERPHONE FAILURE', body: 'Cabin Interphone System Inoperative', isWarn: true },
    paFail: { title: 'PA FAILURE', body: 'Passenger Address System Inoperative', isWarn: true },
    funcDecomp: { title: 'FUNCTION LOCK OUT', body: 'Decompression', isWarn: false },
    funcInvalid: { title: 'FUNCTION LOCK OUT', body: 'Invalid Data', isWarn: false },
  };

  function svgTri(dir, outlineOnly = false) {
    const pts = {
      left: '17,3 4,10 17,17',
      right: '3,3 16,10 3,17',
      up: '3,16 10,3 17,16',
      down: '3,4 10,17 17,4',
    }[dir];
    if (outlineOnly) {
      return `<svg class="tri-svg" viewBox="0 0 20 20"><polygon points="${pts}" fill="#E4E6E8" stroke="#55595D" stroke-width="1.3"/></svg>`;
    }
    return `<svg class="tri-svg" viewBox="0 0 20 20"><polygon points="${pts}" fill="#141414"/></svg>`;
  }

  function createPanelState(panelId) {
    const cfg = PANEL_CONFIGS[panelId];
    return {
      page: cfg.defaultPage,
      panelOverride: false,
      brightnessLevel: 3,
      lockoutSeconds: 0,
      lightingAreaId: cfg.lightingAreas[0].id,
      lightingScrollTop: 0,
      selectedSceneIdx: -1,
      entryAreaId: cfg.entryAreas[0].id,
      readingAreaId: cfg.readingAreas[0].id,
      serviceAreaId: cfg.serviceAreas[0].id,
      chimeAreaId: cfg.serviceAreas[0].id,
      paAreaId: cfg.serviceAreas[0].id,
      tempZoneIdx: cfg.defaultTempZoneIdx,
      seatChimeRow: '',
      seatChimeSeats: [],
      selectedDisabledIdx: -1,
      maintPassword: '',
      maintAuthError: false,
    };
  }

  function createDefaultState() {
    const lavStatuses = {};
    INITIAL_WASTE_TANKS.forEach((t) => t.lavs.forEach((l) => { lavStatuses[l] = 'VACANT'; }));

    const doorsLocked = {};
    DOOR_ORDER.forEach((d) => { doorsLocked[d] = d !== '2L'; });

    const newScene = () => ({ scene: 'HIGH', remaining: 0, running: false, held: false });

    return {
      activePanelId: 'cscp',
      panels: {
        cscp: createPanelState('cscp'),
        cacp1: createPanelState('cacp1'),
        cacp2: createPanelState('cacp2'),
      },
      soundOn: true,
      autoBlankEnabled: true,
      isBlanked: false,
      zoneScenes: {
        first: newScene(),
        bizFwd: newScene(),
        bizAft: newScene(),
        econFwd: newScene(),
        econAft: newScene(),
        dome2: newScene(),
      },
      entryStates: { door1l: 'BRIGHT', door2l: 'BRIGHT', door1ca: 'BRIGHT', door5ca: 'BRIGHT' },
      specialFunctions: { logoLight: 'BRT', downLtOn: true, stowageLt: 'BRT' },
      readingMomentary: null,
      seatCalls: ['1A', '10A', '35A', '74C'],
      lavCalls: ['LAV 5A-1L'],
      areaChimes: { first: true, bizFwd: true, bizAft: true, econFwd: true, econAft: true },
      disabledChimes: [],
      tempZones: INITIAL_TEMP_ZONES.map((z) => ({ ...z, rampStartAt: null, lastStepAt: 0 })),
      wasteTanks: INITIAL_WASTE_TANKS.map((t) => ({ ...t, lavs: [...t.lavs] })),
      lavStatuses,
      potableBars: 4,
      paVolume: { first: 0, bizFwd: 0, bizAft: 0, econFwd: 0, econAft: 0 },
      ciAltMode: false,
      paAltMode: false,
      doorsLocked,
      faults: {
        smokeLav: false, smokeOfcr: false, smokeOfar: false, tempLockout: false,
        wasteFull: false, waterLow: false, interphoneFail: false, paFail: false,
        funcDecomp: false, funcInvalid: false, reducedPower: false,
      },
      modalQueue: [],
      logs: [],
    };
  }

  let state = createDefaultState();
  let audioCtx = null;
  let blankTimer = null;
  let lockoutTimer = null;
  let readingFlashTimer = null;

  function activeConfig() {
    return PANEL_CONFIGS[state.activePanelId] || PANEL_CONFIGS.cscp;
  }

  function activePanel() {
    return state.panels[state.activePanelId] || state.panels.cscp;
  }

  const el = {
    louvers: document.getElementById('bezel-louvers'),
    lcdScreen: document.getElementById('lcd-screen'),
    header: document.getElementById('lcd-header'),
    canvas: document.getElementById('lcd-canvas'),
    footer: document.getElementById('lcd-footer'),
    modalLayer: document.getElementById('lcd-modal-layer'),
    blankOverlay: document.getElementById('lcd-blank-overlay'),
    panelSwitcher: document.getElementById('panel-switcher'),
    drawerPanelSub: document.getElementById('drawer-panel-sub'),
    btnSound: document.getElementById('btn-sound'),
    btnGuide: document.getElementById('btn-guide'),
    btnCloseGuide: document.getElementById('btn-close-guide'),
    guideOverlay: document.getElementById('guide-modal-overlay'),
    btnInstructor: document.getElementById('btn-instructor'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    drawer: document.getElementById('instructor-drawer'),
    drawerBackdrop: document.getElementById('drawer-backdrop'),
    chkAutoBlank: document.getElementById('chk-auto-blank'),
    btnTriggerBlank: document.getElementById('btn-trigger-blank'),
    btnResetAll: document.getElementById('btn-reset-all'),
    quickNavGrid: document.getElementById('quick-nav-grid'),
    btnInject1a: document.getElementById('btn-inject-call-1a'),
    btnInject10a: document.getElementById('btn-inject-call-10a'),
    btnInject74c: document.getElementById('btn-inject-call-74c'),
    btnInject35a: document.getElementById('btn-inject-call-35a'),
    btnInjectLav: document.getElementById('btn-inject-call-lav'),
    btnInjectDr1: document.getElementById('btn-inject-call-dr1'),
    btnInjectRest: document.getElementById('btn-inject-call-rest'),
    btnResetLavCalls: document.getElementById('btn-reset-lav-calls'),
    doorToggleGrid: document.getElementById('door-toggle-grid'),
    rngWater: document.getElementById('rng-water'),
    lblWaterBars: document.getElementById('lbl-water-bars'),
    lblWaterLiters: document.getElementById('lbl-water-liters'),
    rngWaste0: document.getElementById('rng-waste-0'),
    rngWaste1: document.getElementById('rng-waste-1'),
    rngWaste2: document.getElementById('rng-waste-2'),
    lblWaste0: document.getElementById('lbl-waste-0'),
    lblWaste1: document.getElementById('lbl-waste-1'),
    lblWaste2: document.getElementById('lbl-waste-2'),
    lavStatusGrid: document.getElementById('lav-status-grid'),
    faultClearAll: document.getElementById('fault-clear-all'),
    actionLog: document.getElementById('action-log'),
    btnClearLog: document.getElementById('btn-clear-log'),
  };

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, durationSec, gainVal = 0.06, delaySec = 0) {
    if (!state.soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  function playTouchBeep() { playTone(960, 0.045, 0.055, 0); }
  function playTwoToneChime() { playTone(520, 0.18, 0.09, 0); playTone(780, 0.24, 0.09, 0.2); }

  function addLog(msg) {
    const time = new Date().toTimeString().slice(0, 8);
    state.logs.unshift(`[${time}] ${msg}`);
    if (state.logs.length > 60) state.logs.length = 60;
    renderInstructor();
  }

  function resetBlankTimer() {
    if (blankTimer) { clearTimeout(blankTimer); blankTimer = null; }
    if (!state.autoBlankEnabled || state.isBlanked) return;
    blankTimer = setTimeout(() => {
      state.isBlanked = true;
      renderBlankOverlay();
      addLog('30秒无操作自动息屏');
    }, 30000);
  }

  function renderBlankOverlay() {
    if (el.blankOverlay) el.blankOverlay.classList.toggle('hidden', !state.isBlanked);
  }

  function formatHHMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const hh = String(Math.floor(s / 3600)).padStart(2, '0');
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function cToF(c) { return Math.round((c * 9) / 5 + 32); }

  function parseRowNum(seatStr) {
    const m = String(seatStr || '').match(/^(\d+)/);
    return m ? parseInt(m[1], 10) : NaN;
  }

  function getZoneForRow(row) {
    if (row >= 1 && row <= 2) return 'first';
    if (row >= 6 && row <= 12) return 'bizFwd';
    if (row >= 13 && row <= 20) return 'bizAft';
    if (row >= 31 && row <= 42) return 'econFwd';
    if (row >= 43 && row <= 74) return 'econAft';
    return null;
  }

  function getZoneForLavCall(callName) {
    if (callName === 'DR1 UPR REST' || callName === 'LAV 1F-2L') return 'first';
    if (callName === 'LAV 2F-1L' || callName === 'LAV 2F-1R') return 'bizFwd';
    if (callName === 'LAV 3F-1L' || callName === 'LAV 3F-1R' || callName === 'LAV 3F-LC' || callName === 'LAV 3F-RC') return 'econFwd';
    if (callName === 'LAV 5A-1L' || callName === 'LAV 5A-1R' || callName === 'LAV 5F-RC' || callName === 'DR5 UPR REST') return 'econAft';
    return 'econAft';
  }

  function isSeatInArea(seatStr, areaObj) {
    if (!areaObj || !areaObj.zones) return true;
    const row = parseRowNum(seatStr);
    if (Number.isNaN(row)) return false;
    const z = getZoneForRow(row);
    return z ? areaObj.zones.includes(z) : false;
  }

  function isLavInArea(lavStr, areaObj) {
    if (!areaObj || !areaObj.zones) return true;
    return areaObj.zones.includes(getZoneForLavCall(lavStr));
  }

  function getValidSeatsForRow(row) {
    if ((row >= 1 && row <= 2) || (row >= 6 && row <= 20)) return ['A', 'D', 'H', 'L'];
    if (row >= 31 && row <= 70) return ['A', 'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
    if (row >= 71 && row <= 73) return ['A', 'C', 'D', 'F', 'G', 'H', 'J', 'L'];
    if (row === 74) return ['A', 'C'];
    return null;
  }

  function getAreaList(kind) {
    const cfg = activeConfig();
    const p = activePanel();
    const cscp = PANEL_CONFIGS.cscp;
    const isOverride = cfg.hasOverride && p.panelOverride;
    if (kind === 'lighting') {
      if (!isOverride) return cfg.lightingAreas;
      const allZones = ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft', 'dome2'];
      return [
        ...cscp.lightingAreas.filter((a) => a.id !== 'all'),
        { id: 'override', name: 'CABIN LIGHTING OVERRIDE', segs: [true, true, true, true, true, true], zones: allZones },
      ];
    }
    if (kind === 'entry') {
      if (!isOverride) return cfg.entryAreas;
      const allKeys = ['door1l', 'door2l', 'door1ca', 'door5ca'];
      return [
        ...cscp.entryAreas.filter((a) => a.id !== 'allEntry'),
        { id: 'override', name: 'ALL ENTRY & CROSS AISLE OVERRIDE', isCrossAisle: false, segs: [true, true, true, true], keys: allKeys },
      ];
    }
    if (kind === 'reading') {
      if (!isOverride) return cfg.readingAreas;
      const allZones = ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'];
      return [
        ...cscp.readingAreas.filter((a) => a.id !== 'all'),
        { id: 'override', name: 'READING LIGHTS OVERRIDE', segs: [true, true, true, true, true], zones: allZones },
      ];
    }
    if (kind === 'service' || kind === 'chime' || kind === 'pa') {
      if (!isOverride) return cfg.serviceAreas;
      const allZones = ['first', 'bizFwd', 'bizAft', 'econFwd', 'econAft'];
      const overrideNames = {
        service: 'SERVICE CALL OVERRIDE',
        chime: 'AREA CHIME OVERRIDE',
        pa: 'PA VOLUME OVERRIDE',
      };
      return [
        ...cscp.serviceAreas.filter((a) => a.id !== 'all'),
        { id: 'override', name: overrideNames[kind], segs: [true, true, true, true, true], zones: allZones },
      ];
    }
    return [];
  }

  function cycleArea(currentId, list, dir) {
    const idx = Math.max(0, list.findIndex((a) => a.id === currentId));
    return list[(idx + dir + list.length) % list.length].id;
  }

  function pushModal(modalObj) {
    state.modalQueue.push(modalObj);
    renderModalLayer();
  }

  function triggerFault(key, active) {
    state.faults[key] = active;
    if (active && FAULT_DEFS[key]) {
      const def = FAULT_DEFS[key];
      if (!state.modalQueue.some((m) => m.faultKey === key)) {
        state.modalQueue.push({ ...def, faultKey: key });
        state.modalQueue.sort((a, b) => {
          const ia = a.faultKey ? FAULT_PRIORITY.indexOf(a.faultKey) : 99;
          const ib = b.faultKey ? FAULT_PRIORITY.indexOf(b.faultKey) : 99;
          return ia - ib;
        });
      }
      if (key === 'wasteFull') playTwoToneChime();
    } else if (!active) {
      state.modalQueue = state.modalQueue.filter((m) => m.faultKey !== key);
    }
    render();
  }

  function getPageMeta() {
    const map = {
      cscpRoot: { title: 'CABIN SYSTEM CONTROL PANEL', prevPage: null, level: 0 },
      cabinMaintenance: { title: 'CABIN SYSTEM CONTROL PANEL', prevPage: 'cscpRoot', level: 0 },
      cabinMaintenanceHome: { title: 'CABIN MAINTENANCE', prevPage: 'cscpRoot', level: 0 },
      cabinMaintenanceDenied: { title: 'CABIN SYSTEM CONTROL PANEL', prevPage: 'cabinMaintenance', level: 0 },
      main: { title: 'CABIN CONTROLS MAIN MENU', prevPage: 'cscpRoot', level: 0 },
      specialFunctions: { title: 'SPECIAL FUNCTIONS', prevPage: 'main', level: 1 },
      lightingMenu: { title: 'LIGHTING MENU', prevPage: 'main', level: 1 },
      cabinLighting: { title: 'CABIN LIGHTING', prevPage: 'lightingMenu', level: 2 },
      entryLights: { title: 'ENTRY WAY & CROSS AISLE LIGHTS', prevPage: 'lightingMenu', level: 2 },
      readingLights: { title: 'READING LIGHTS', prevPage: 'lightingMenu', level: 2 },
      serviceCallMenu: { title: 'SERVICE CALL / CHIME CONTROL MENU', prevPage: 'main', level: 1 },
      serviceCall: { title: 'SERVICE CALL', prevPage: 'serviceCallMenu', level: 2 },
      areaChime: { title: 'AREA CHIME CONTROL', prevPage: 'serviceCallMenu', level: 2 },
      seatChime: { title: 'SEAT CHIME CONTROL', prevPage: 'serviceCallMenu', level: 2 },
      cabinTemp: { title: 'CABIN TEMPERATURE', prevPage: 'main', level: 1 },
      waterWasteMenu: { title: 'WATER / WASTE TANK STATUS MENU', prevPage: 'main', level: 1 },
      wasteTank: { title: 'LAVATORY / WASTE TANK STATUS', prevPage: 'waterWasteMenu', level: 2 },
      potableWater: { title: 'POTABLE WATER STATUS', prevPage: 'waterWasteMenu', level: 2 },
      pa: { title: 'PASSENGER ADDRESS', prevPage: 'main', level: 1 },
      doorStatus: { title: 'CABIN DOOR STATUS', prevPage: 'main', level: 1 },
      displayControls: { title: 'DISPLAY CONTROLS', prevPage: 'main', level: 1 },
    };
    return map[activePanel().page] || map.main;
  }

  function renderHeader() {
    const cfg = activeConfig();
    const p = activePanel();
    const meta = getPageMeta();
    let leftHtml = '';
    if (p.page === 'main' && cfg.hasTopLevelMenu) {
      leftHtml = `<button class="wince-btn nav-btn" type="button" data-nav="cscpRoot">EXIT</button>`;
    } else if (meta.level >= 1) {
      leftHtml += `<button class="wince-btn nav-btn" type="button" data-nav="main">MAIN<br/>MENU</button>`;
      if (meta.level === 2) {
        leftHtml += `<button class="wince-btn nav-btn" type="button" data-nav="${meta.prevPage}">PREVIOUS<br/>MENU</button>`;
      }
    }

    const rightHtml = (p.page === 'main' && cfg.hasOverride)
      ? `<button class="wince-btn override-btn ${p.panelOverride ? 'is-green' : ''}" type="button" data-action="toggle-override">PANEL<br/>OVERRIDE</button>`
      : '';

    const titleCls = meta.level === 2 ? 'is-left' : 'is-centered';
    el.header.innerHTML = `
      ${leftHtml ? `<div class="lcd-header-nav">${leftHtml}</div>` : '<div style="width:14.2cqw;"></div>'}
      <div class="lcd-header-title ${titleCls}">${meta.title}</div>
      <div class="lcd-header-right">${rightHtml || '<div style="width:14.2cqw;"></div>'}</div>
    `;
  }

  function renderFooter() {
    const cfg = activeConfig();
    const parts = [];
    if (cfg.id === 'cscp' && state.faults.interphoneFail) {
      parts.push(`<button class="wince-btn footer-recovery-btn ${state.ciAltMode ? 'is-green' : ''}" type="button" data-action="toggle-ci-alt">${state.ciAltMode ? 'CI ALT' : 'CI NORM/ALT'}</button>`);
    }
    if (cfg.id === 'cscp' && state.faults.paFail) {
      parts.push(`<button class="wince-btn footer-recovery-btn ${state.paAltMode ? 'is-green' : ''}" type="button" data-action="toggle-pa-alt">${state.paAltMode ? 'PA ALT' : 'PA NORM/ALT'}</button>`);
    }
    if (state.faults.reducedPower) {
      parts.push('<span>REDUCED POWER CONDITION</span>');
    }
    el.footer.innerHTML = parts.join('');
  }

  function renderAreaSelector(areaId, list, actionPrefix) {
    const current = list.find((a) => a.id === areaId) || list[0];
    const segsHtml = current.segs.map((on) => `<span class="area-seg ${on ? 'active' : ''}"></span>`).join('');
    return `
      <div class="area-bar">
        <button class="wince-btn area-arrow-btn" type="button" data-area-prev="${actionPrefix}">${svgTri('left')}</button>
        <div class="area-center">
          <div class="area-segments">${segsHtml}</div>
          <div class="area-name-box">${current.name}</div>
        </div>
        <button class="wince-btn area-arrow-btn" type="button" data-area-next="${actionPrefix}">${svgTri('right')}</button>
      </div>
    `;
  }

  function renderSegBar16(filledCount, mode, withScale = true) {
    let clsForIdx = () => '';
    if (mode === 'waste') {
      const color = filledCount <= 4 ? 'fill-green' : filledCount <= 12 ? 'fill-amber' : 'fill-red';
      clsForIdx = (i) => (i < filledCount ? color : '');
    } else if (mode === 'water') {
      const color = filledCount >= 9 ? 'fill-green' : filledCount >= 5 ? 'fill-amber' : 'fill-red';
      clsForIdx = (i) => (i < filledCount ? color : '');
    } else if (mode === 'pa') {
      clsForIdx = (i) => (i < filledCount ? 'fill-green' : '');
    }
    const cells = Array.from({ length: 16 }, (_, i) => `<div class="seg-cell ${clsForIdx(i)}"></div>`).join('');
    const scaleHtml = withScale
      ? `<div class="seg-scale"><span style="left:0;">E</span><span style="left:12.5%;transform:translateX(-50%);">1/8</span><span style="left:25%;transform:translateX(-50%);">1/4</span><span style="left:37.5%;transform:translateX(-50%);">3/8</span><span style="left:50%;transform:translateX(-50%);">1/2</span><span style="left:62.5%;transform:translateX(-50%);">5/8</span><span style="left:75%;transform:translateX(-50%);">3/4</span><span style="left:87.5%;transform:translateX(-50%);">7/8</span><span style="right:0;">F</span></div>`
      : '';
    return `${scaleHtml}<div class="seg-bar-16">${cells}</div>`;
  }

  function renderCscpRoot() {
    return `
      <div class="sub-menu-stack is-two">
        <button class="wince-btn sub-menu-btn" type="button" data-nav="main">CABIN CONTROLS</button>
        <button class="wince-btn sub-menu-btn" type="button" data-nav="cabinMaintenance">CABIN MAINTENANCE</button>
      </div>
    `;
  }

  function renderCabinMaintenance() {
    const p = activePanel();
    const keys = [
      ['1', ''], ['2', 'ABC'], ['3', 'DEF'],
      ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'],
      ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'],
      ['*', ''], ['0', ''], ['#', ''],
    ];
    const keysHtml = keys.map(([main, sub]) => `
      <button class="wince-btn maint-key-btn" type="button" data-maint-key="${main}">
        ${sub ? `<span class="maint-key-sub">${sub}</span>` : ''}
        <span class="maint-key-num">${main}</span>
      </button>
    `).join('');
    const masked = '*'.repeat(p.maintPassword.length);
    const hasInput = p.maintPassword.length > 0;
    return `
      <div class="maint-auth-frame">
        <div class="maint-auth-prompt">SECURITY VERIFICATION REQUIRED. USE THE KEYPAD TO ENTER YOUR<br/>PASSWORD. THEN SELECT THE CONTINUE BUTTON.</div>
        <div class="maint-auth-input-row">
          <div class="maint-auth-display">${masked}</div>
          <button class="wince-btn maint-auth-clear" type="button" data-action="maint-clear" ${hasInput ? '' : 'disabled'}>CLEAR</button>
        </div>
        <div class="maint-keypad-box">
          <div class="maint-keypad-grid">${keysHtml}</div>
        </div>
        <div class="maint-auth-actions">
          <button class="wince-btn maint-action-btn maint-action-continue" type="button" data-action="maint-continue" ${hasInput ? '' : 'disabled'}>CONTINUE</button>
          <button class="wince-btn maint-action-btn maint-action-cancel" type="button" data-action="maint-cancel">CANCEL</button>
        </div>
      </div>
    `;
  }

  function renderCabinMaintenanceHome() {
    return `
      <div class="maint-home-layout">
        <div class="maint-home-top-bar">
          <button class="wince-btn maint-home-top-btn" type="button" data-maint-tab="CABIN TESTS">CABIN TESTS</button>
          <button class="wince-btn maint-home-top-btn" type="button" data-maint-tab="CABIN CONFIGURATION">CABIN<br/>CONFIGURATION</button>
          <button class="wince-btn maint-home-top-btn" type="button" data-maint-tab="CABIN FAULTS REVIEW">CABIN FAULTS<br/>REVIEW</button>
          <button class="wince-btn maint-home-top-btn" type="button" data-maint-tab="CABIN REPORT">CABIN REPORT</button>
        </div>
        <div class="maint-home-center">CABIN MAINTENANCE</div>
        <div class="maint-home-bottom-bar">
          <button class="wince-btn maint-home-bottom-btn" type="button" data-action="maint-home-help">HELP</button>
          <button class="wince-btn maint-home-bottom-btn" type="button" disabled>STOP<br/>PRINT</button>
          <button class="wince-btn maint-home-bottom-btn" type="button" data-action="maint-home-exit">EXIT</button>
        </div>
      </div>
    `;
  }

  function renderCabinMaintenanceDenied() {
    return `
      <div class="maint-auth-frame maint-denied-frame">
        <div class="maint-denied-text">
          <div class="maint-denied-note">NOTE:</div>
          <div class="maint-denied-msg">ACCESS DENIED</div>
        </div>
        <div class="maint-denied-actions">
          <button class="wince-btn maint-denied-clear-btn" type="button" data-action="maint-denied-clear">CLEAR<br/>SCREEN</button>
        </div>
      </div>
    `;
  }

  function renderMainMenu() {
    const cfg = activeConfig();
    const showSpecial = cfg.id === 'cscp' || (cfg.hasOverride && activePanel().panelOverride);
    return `
      <div class="main-menu-grid">
        <button class="wince-btn main-menu-btn" type="button" data-nav="lightingMenu">LIGHTING</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="pa">PASSENGER ADDRESS</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="serviceCallMenu">SERVICE CALL / CHIME CONTROL</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="doorStatus">CABIN DOOR STATUS</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="cabinTemp">CABIN TEMPERATURE</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="displayControls">DISPLAY CONTROLS</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="waterWasteMenu">WATER / WASTE TANK STATUS</button>
        ${showSpecial ? '<button class="wince-btn main-menu-btn special-func-slot" type="button" data-nav="specialFunctions">SPECIAL FUNCTIONS</button>' : ''}
      </div>
    `;
  }

  function renderSpecialFunctions() {
    const sf = state.specialFunctions;
    return `
      <div class="special-func-grid">
        <div class="special-func-col">
          <button class="wince-btn special-func-btn ${sf.logoLight === 'DIM' ? 'is-green' : ''}" type="button" data-sf-logo="DIM">LOGO LIGHT-DIM</button>
          <button class="wince-btn special-func-btn ${sf.logoLight === 'BRT' ? 'is-green' : ''}" type="button" data-sf-logo="BRT">LOGO LIGHT-BRT</button>
          <button class="wince-btn special-func-btn ${sf.logoLight === 'OFF' ? 'is-green' : ''}" type="button" data-sf-logo="OFF">LOGO LIGHT-OFF</button>
          <button class="wince-btn special-func-btn ${sf.downLtOn ? 'is-green' : ''}" type="button" data-sf-down="toggle">DOWN LT ON/OFF</button>
        </div>
        <div class="special-func-col">
          <button class="wince-btn special-func-btn ${sf.stowageLt === 'DIM' ? 'is-green' : ''}" type="button" data-sf-stowage="DIM">STOWAGE LT-DIM</button>
          <button class="wince-btn special-func-btn ${sf.stowageLt === 'BRT' ? 'is-green' : ''}" type="button" data-sf-stowage="BRT">STOWAGE LT-BRT</button>
          <button class="wince-btn special-func-btn ${sf.stowageLt === 'OFF' ? 'is-green' : ''}" type="button" data-sf-stowage="OFF">STOWAGE LT-OFF</button>
        </div>
      </div>
    `;
  }

  function renderCabinLighting() {
    const p = activePanel();
    const areas = getAreaList('lighting');
    if (!areas.some((a) => a.id === p.lightingAreaId)) p.lightingAreaId = areas[0].id;
    const currArea = areas.find((a) => a.id === p.lightingAreaId) || areas[0];
    const zoneKeys = currArea.zones;

    let currentSceneName = '';
    let currentRem = 0;
    let isRunning = false;
    let isHeld = false;

    const firstScene = state.zoneScenes[zoneKeys[0]].scene;
    const allSame = zoneKeys.every((zk) => state.zoneScenes[zk].scene === firstScene);
    if (allSame) {
      currentSceneName = firstScene;
      currentRem = Math.max(...zoneKeys.map((zk) => state.zoneScenes[zk].remaining));
      isRunning = zoneKeys.some((zk) => state.zoneScenes[zk].running);
      isHeld = zoneKeys.some((zk) => state.zoneScenes[zk].held);
    } else {
      currentSceneName = 'NO SCENE SELECTED';
      currentRem = 0;
    }

    const startDisabled = p.selectedSceneIdx < 0;
    const holdDisabled = !isRunning && !isHeld;
    const resumeDisabled = !isHeld;

    const listItems = LIGHTING_SCENES.map((s, idx) => `
      <div class="scene-item ${p.selectedSceneIdx === idx ? 'selected' : ''}" data-scene-idx="${idx}">${s.name}</div>
    `).join('');

    return `
      <div class="lighting-layout">
        ${renderAreaSelector(p.lightingAreaId, areas, 'lighting')}
        <div class="lighting-body">
          <div class="current-scene-box">
            <div class="current-scene-label">CURRENT<br/>SCENE</div>
            <div class="current-scene-val recess-box">${currentSceneName}</div>
          </div>
          <div class="lighting-top-actions">
            <button class="wince-btn lighting-sq-btn ${isHeld ? 'is-green' : ''}" type="button" data-action="scene-hold" ${holdDisabled ? 'disabled' : ''}>HOLD<br/>SCENE</button>
            <button class="wince-btn lighting-sq-btn" type="button" data-action="scene-resume" ${resumeDisabled ? 'disabled' : ''}>RESUME<br/>SCENE</button>
          </div>
          <div class="scene-list-outer">
            <div id="lighting-scene-list" class="scene-list">${listItems}</div>
            <div class="scroll-col">
              <button class="wince-btn scroll-arrow-btn" type="button" data-scroll-dir="-1">${svgTri('up', true)}</button>
              <div class="scroll-track"><div id="lighting-scroll-thumb" class="scroll-thumb"></div></div>
              <button class="wince-btn scroll-arrow-btn" type="button" data-scroll-dir="1">${svgTri('down', true)}</button>
            </div>
          </div>
          <div class="lighting-right-bottom">
            <button class="wince-btn lighting-sq-btn" type="button" data-action="scene-start" ${startDisabled ? 'disabled' : ''}>START<br/>SCENE</button>
            <div class="time-rem-box">
              <div class="time-rem-label">TIME REMAINING</div>
              <div class="time-rem-val">${formatHHMMSS(currentRem)}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderEntryLights() {
    const p = activePanel();
    const areas = getAreaList('entry');
    if (!areas.some((a) => a.id === p.entryAreaId)) p.entryAreaId = areas[0].id;
    const currArea = areas.find((a) => a.id === p.entryAreaId) || areas[0];
    const keys = currArea.keys || [currArea.id];
    const firstVal = state.entryStates[keys[0]] || 'BRIGHT';
    const val = keys.every((k) => state.entryStates[k] === firstVal) ? firstVal : '';
    const dimDisabled = !currArea.isCrossAisle;

    return `
      <div class="center-controls-layout">
        ${renderAreaSelector(p.entryAreaId, areas, 'entry')}
        <div class="center-box-wrap">
          <div class="triple-btn-box">
            <button class="wince-btn sq-ctrl-btn ${val === 'OFF' ? 'is-green' : ''}" type="button" data-entry-level="OFF">OFF</button>
            <button class="wince-btn sq-ctrl-btn ${val === 'DIM' ? 'is-green' : ''}" type="button" data-entry-level="DIM" ${dimDisabled ? 'disabled' : ''}>DIM</button>
            <button class="wince-btn sq-ctrl-btn ${val === 'BRIGHT' ? 'is-green' : ''}" type="button" data-entry-level="BRIGHT">BRIGHT</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderReadingLights() {
    const p = activePanel();
    const areas = getAreaList('reading');
    if (!areas.some((a) => a.id === p.readingAreaId)) p.readingAreaId = areas[0].id;

    return `
      <div class="center-controls-layout">
        ${renderAreaSelector(p.readingAreaId, areas, 'reading')}
        <div class="center-box-wrap">
          <div class="triple-btn-box">
            <button class="wince-btn sq-ctrl-btn ${state.readingMomentary ? '' : 'is-green'}" type="button" data-reading-action="NORMAL">NORMAL</button>
            <button class="wince-btn sq-ctrl-btn ${state.readingMomentary === 'OFF' ? 'is-green' : ''}" type="button" data-reading-action="OFF">OFF</button>
            <button class="wince-btn sq-ctrl-btn ${state.readingMomentary === 'ON' ? 'is-green' : ''}" type="button" data-reading-action="ON">ON</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderServiceCall() {
    const p = activePanel();
    const areas = getAreaList('service');
    if (!areas.some((a) => a.id === p.serviceAreaId)) p.serviceAreaId = areas[0].id;
    const currArea = areas.find((a) => a.id === p.serviceAreaId) || areas[0];

    const filteredSeats = state.seatCalls.filter((s) => isSeatInArea(s, currArea));
    const filteredLavs = state.lavCalls.filter((l) => isLavInArea(l, currArea));
    const seatHtml = filteredSeats.map((s) => `<div>${s}</div>`).join('');
    const lavHtml = filteredLavs.map((l) => `<div>${l}</div>`).join('');

    return `
      <div class="service-call-layout">
        ${renderAreaSelector(p.serviceAreaId, areas, 'service')}
        <div class="service-call-bottom">
          <div class="group-box service-col-box">
            <div class="group-title">ACTIVE SEAT CALLS</div>
            <div class="group-body">
              <div class="call-list-box">${seatHtml}</div>
            </div>
          </div>
          <div class="group-box service-col-box">
            <div class="group-title">ACTIVE LAVATORY CALLS</div>
            <div class="group-body">
              <div class="call-list-box">${lavHtml}</div>
            </div>
          </div>
          <div class="service-reset-wrap">
            <button class="wince-btn sq-reset-btn" type="button" data-action="service-area-reset">AREA<br/>RESET</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderAreaChime() {
    const p = activePanel();
    const areas = getAreaList('chime');
    if (!areas.some((a) => a.id === p.chimeAreaId)) p.chimeAreaId = areas[0].id;
    const currArea = areas.find((a) => a.id === p.chimeAreaId) || areas[0];
    const enabled = currArea.zones.every((zk) => state.areaChimes[zk]);

    return `
      <div class="center-controls-layout">
        ${renderAreaSelector(p.chimeAreaId, areas, 'chime')}
        <div class="center-box-wrap">
          <div class="dual-btn-box">
            <button class="wince-btn sq-ctrl-btn ${!enabled ? 'is-green' : ''}" type="button" data-area-chime="disable">DISABLE<br/>CHIME</button>
            <button class="wince-btn sq-ctrl-btn ${enabled ? 'is-green' : ''}" type="button" data-area-chime="enable">ENABLE<br/>CHIME</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSeatChime() {
    const p = activePanel();
    const rowNum = p.seatChimeRow ? parseInt(p.seatChimeRow, 10) : NaN;
    const validForRow = !Number.isNaN(rowNum) ? getValidSeatsForRow(rowNum) : null;
    const entryText = `${p.seatChimeRow}${p.seatChimeSeats.join('')}`;

    const disabledItems = state.disabledChimes.map((item, idx) => `
      <div class="chime-disabled-item ${p.selectedDisabledIdx === idx ? 'selected' : ''}">${item}</div>
    `).join('');

    const numKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
      .map((d) => `<button class="wince-btn numpad-key" type="button" data-row-digit="${d}">${d}</button>`)
      .join('');

    const seatBtns = SEAT_SLOTS.map((letter) => {
      const isAvailable = !validForRow || validForRow.includes(letter);
      const selected = p.seatChimeSeats.includes(letter);
      if (!isAvailable) {
        return `<button class="wince-btn seat-letter-btn" type="button" disabled></button>`;
      }
      return `<button class="wince-btn seat-letter-btn ${selected ? 'is-green' : ''}" type="button" data-seat-letter="${letter}">${letter}</button>`;
    }).join('');

    return `
      <div class="seat-chime-layout">
        <div class="seat-chime-top">
          <div class="seat-chime-left">
            <div class="row-seat-bar">
              <div class="group-box row-seat-box">
                <div class="group-title">ROW / SEAT</div>
                <div class="group-body">
                  <div class="row-seat-display">${entryText}</div>
                </div>
              </div>
              <button class="wince-btn clear-btn" type="button" data-action="seat-clear">CLEAR</button>
            </div>
            <div class="group-box">
              <div class="group-title">ROW SELECT</div>
              <div class="group-body">
                <div class="numpad-grid-5x2">${numKeys}</div>
              </div>
            </div>
          </div>
          <div class="group-box">
            <div class="group-title">CHIMES DISABLED</div>
            <div class="group-body">
              <div class="chimes-disabled-list">${disabledItems}</div>
            </div>
          </div>
        </div>
        <div class="group-box">
          <div class="group-title">SEAT SELECT</div>
          <div class="group-body">
            <div class="seat-letter-row">${seatBtns}</div>
          </div>
        </div>
        <div class="seat-bottom-actions">
          <button class="wince-btn seat-action-btn" type="button" data-action="seat-disable">DISABLE<br/>CHIMES</button>
          <button class="wince-btn seat-action-btn" type="button" data-action="seat-enable">ENABLE<br/>CHIMES</button>
        </div>
      </div>
    `;
  }

  function renderCabinTemp() {
    const p = activePanel();
    const zones = state.tempZones;
    const z = zones[p.tempZoneIdx];
    const segs = zones.map((_, i) => `<span class="area-seg ${i === p.tempZoneIdx ? 'active' : ''}"></span>`).join('');
    const locked = state.faults.tempLockout;
    const minC = Math.max(18, z.masterC - 6);
    const maxC = Math.min(29, z.masterC + 6);
    const actualRounded = Math.round(z.actualC);

    return `
      <div class="temp-layout">
        <div class="area-bar">
          <button class="wince-btn area-arrow-btn" type="button" data-area-prev="temp">${svgTri('left')}</button>
          <div class="area-center">
            <div class="area-segments">${segs}</div>
            <div class="area-name-box">${z.name}</div>
          </div>
          <button class="wince-btn area-arrow-btn" type="button" data-area-next="temp">${svgTri('right')}</button>
        </div>
        <div class="temp-boxes-row">
          <div class="group-box temp-actual-box">
            <div class="group-title">ACTUAL</div>
            <div class="group-body temp-actual-body">
              <div class="temp-digit-card">${actualRounded}<span class="temp-unit-sub">C</span></div>
              <div class="temp-digit-card">${cToF(actualRounded)}<span class="temp-unit-sub">F</span></div>
            </div>
          </div>
          <div class="group-box temp-target-box">
            <div class="group-title">TARGET</div>
            <div class="group-body temp-target-body">
              <div class="temp-target-controls">
                <button class="wince-btn temp-tri-btn" type="button" data-temp-delta="-1" ${locked || z.targetC <= minC ? 'disabled' : ''}>${svgTri('down')}</button>
                <div class="temp-digit-card">${z.targetC}<span class="temp-unit-sub">C</span></div>
                <button class="wince-btn temp-tri-btn" type="button" data-temp-delta="1" ${locked || z.targetC >= maxC ? 'disabled' : ''}>${svgTri('up')}</button>
              </div>
              <button class="wince-btn sq-reset-btn" type="button" data-action="temp-reset" ${locked ? 'disabled' : ''}>AREA<br/>RESET</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderWasteTank() {
    const rows = state.wasteTanks.map((tank) => {
      const lavLines = tank.lavs.map((lav) => {
        const st = state.lavStatuses[lav] || 'VACANT';
        return `<div class="waste-lav-line"><span>${lav}</span><span>${st}</span></div>`;
      }).join('');
      return `
        <div class="waste-pair-row">
          <div class="group-box">
            <div class="group-title">LAVATORIES</div>
            <div class="waste-lav-list">${lavLines}</div>
          </div>
          <div class="group-box">
            <div class="group-title">${tank.id}</div>
            <div class="group-body">
              <div class="waste-bar-frame">
                ${renderSegBar16(tank.bars, 'waste', true)}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
    return `<div class="waste-layout">${rows}</div>`;
  }

  function renderPotableWater() {
    const liters = Math.round(state.potableBars * 94.5);
    return `
      <div class="potable-layout">
        <div class="potable-bar-box">
          ${renderSegBar16(state.potableBars, 'water', true)}
        </div>
        <div class="potable-liters-box">
          <div class="potable-num-box">${liters}</div>
          <div class="potable-liters-text">LITERS REMAINING</div>
        </div>
      </div>
    `;
  }

  function renderPA() {
    const p = activePanel();
    const areas = getAreaList('pa');
    if (!areas.some((a) => a.id === p.paAreaId)) p.paAreaId = areas[0].id;
    const currArea = areas.find((a) => a.id === p.paAreaId) || areas[0];
    const steps = Math.max(...currArea.zones.map((zk) => state.paVolume[zk]));

    return `
      <div class="pa-layout">
        ${renderAreaSelector(p.paAreaId, areas, 'pa')}
        <div class="pa-center-wrap">
          <div class="pa-panels-row">
            <div class="group-box pa-volume-box">
              <div class="group-title">VOLUME</div>
              <div class="pa-volume-grid">
                <div class="pa-bar-frame">
                  ${renderSegBar16(steps, 'pa', false)}
                </div>
                <div class="pa-steps-box">
                  <div class="pa-steps-head">STEPS ABOVE<br/>MINIMUM</div>
                  <div class="pa-steps-num">${steps}</div>
                </div>
                <div class="pa-arrows-row">
                  <button class="wince-btn pa-arrow-btn" type="button" data-pa-delta="-1" ${steps <= 0 ? 'disabled' : ''}>${svgTri('left')}</button>
                  <button class="wince-btn pa-arrow-btn" type="button" data-pa-delta="1" ${steps >= 16 ? 'disabled' : ''}>${svgTri('right')}</button>
                </div>
                <div style="display:flex;justify-content:center;">
                  <button class="wince-btn sq-reset-btn" type="button" data-action="pa-reset">AREA<br/>RESET</button>
                </div>
              </div>
            </div>
            <div class="group-box pa-ans-box">
              <div class="group-title">ANS</div>
              <div class="pa-ans-body">
                <button class="wince-btn pa-ans-btn" type="button" data-pa-ans="ON">ON</button>
                <button class="wince-btn pa-ans-btn" type="button" data-pa-ans="OFF">OFF</button>
                <div class="pa-ans-note">APPLIES TO<br/>ENTIRE AIRPLANE</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDoorStatus() {
    const doors = [
      { id: '1R', x: 96, y: 92, top: true, lx: 96, ly: 54 },
      { id: '2R', x: 186, y: 78, top: true, lx: 186, ly: 40 },
      { id: '3R', x: 296, y: 78, top: true, lx: 296, ly: 40 },
      { id: '4R', x: 396, y: 78, top: true, lx: 396, ly: 40 },
      { id: '5R', x: 472, y: 82, top: true, lx: 472, ly: 48 },
      { id: '1L', x: 96, y: 148, top: false, lx: 96, ly: 196 },
      { id: '2L', x: 186, y: 162, top: false, lx: 186, ly: 208 },
      { id: '3L', x: 296, y: 162, top: false, lx: 296, ly: 208 },
      { id: '4L', x: 396, y: 162, top: false, lx: 396, ly: 208 },
      { id: '5L', x: 472, y: 158, top: false, lx: 472, ly: 200 },
    ];

    const doorsSvg = doors.map((d) => {
      const locked = state.doorsLocked[d.id];
      const fill = locked ? '#52E058' : '#E8362B';
      const label = locked ? 'LOCKED' : 'NOT LOCKED';
      const w = locked ? 46 : 66;
      const lineY1 = d.top ? 74 : 166;
      const lineY2 = d.top ? d.ly + 9 : d.ly - 9;
      return `
        <g>
          <line x1="${d.x + 8}" y1="${lineY1}" x2="${d.lx}" y2="${lineY2}" stroke="#4a4e52" stroke-width="1"/>
          <rect x="${d.lx - w / 2}" y="${d.ly - 8}" width="${w}" height="15" fill="${fill}"/>
          <text x="${d.lx}" y="${d.ly + 3}" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" fill="#141414">${label}</text>
          <rect x="${d.x - 16}" y="${d.y - 7}" width="32" height="14" fill="${fill}"/>
          <text x="${d.x}" y="${d.y + 4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10.5" fill="#141414">${d.id}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="door-status-wrap">
        <div class="door-svg-box">
          <svg class="door-svg" viewBox="0 0 560 240" aria-label="B777-300ER Cabin Door Status">
            <!-- 细线机翼与发动机短舱（对齐图 209） -->
            <line x1="255" y1="74" x2="278" y2="14" stroke="#4a4e52" stroke-width="1"/>
            <line x1="340" y1="74" x2="340" y2="14" stroke="#4a4e52" stroke-width="1"/>
            <path d="M 248,22 L 248,34 L 266,34" fill="none" stroke="#4a4e52" stroke-width="1"/>
            <line x1="255" y1="166" x2="278" y2="226" stroke="#4a4e52" stroke-width="1"/>
            <line x1="340" y1="166" x2="340" y2="226" stroke="#4a4e52" stroke-width="1"/>
            <path d="M 248,218 L 248,206 L 266,206" fill="none" stroke="#4a4e52" stroke-width="1"/>

            <!-- 简洁细线机身轮廓（左端平切收窄，右端圆弧） -->
            <path d="M 52,88 L 52,152 Q 80,166 130,166 L 478,166 C 514,166 530,144 530,120 C 530,96 514,74 478,74 L 130,74 Q 80,74 52,88 Z"
                  fill="none" stroke="#4a4e52" stroke-width="1.2"/>
            ${doorsSvg}
          </svg>
        </div>
      </div>
    `;
  }

  function renderDisplayControls() {
    const p = activePanel();
    const locked = p.lockoutSeconds > 0;
    const lockoutBtnCls = locked ? 'display-btn lockout-keep lockout-flat-green' : 'display-btn lockout-keep';
    return `
      <div class="display-controls-stack">
        <div class="group-box display-card">
          <div class="group-title">PANEL DIMMING</div>
          <div class="display-card-body">
            <button class="wince-btn display-btn" type="button" data-dim-delta="-1" ${p.brightnessLevel <= 1 ? 'disabled' : ''}>DIM</button>
            <button class="wince-btn display-btn" type="button" data-dim-delta="1" ${p.brightnessLevel >= 5 ? 'disabled' : ''}>BRIGHT</button>
          </div>
        </div>
        <div class="group-box display-card">
          <div class="group-title">PANEL LOCKOUT</div>
          <div class="display-card-body">
            <button class="wince-btn ${lockoutBtnCls}" type="button" data-action="start-lockout">
              ${locked ? p.lockoutSeconds : 'READY'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderModalLayer() {
    if (!state.modalQueue.length) {
      el.modalLayer.classList.add('hidden');
      el.modalLayer.innerHTML = '';
      return;
    }
    const m = state.modalQueue[0];
    el.modalLayer.classList.remove('hidden');
    el.modalLayer.innerHTML = `
      <div class="lcd-modal-box ${m.isWarn ? 'is-warn' : 'is-alert'}">
        <div class="lcd-modal-title">${m.title}</div>
        <div class="lcd-modal-body">${m.body}</div>
        <div class="lcd-modal-actions">
          ${m.gotoWaste ? '<button class="wince-btn lcd-modal-btn" type="button" data-action="modal-goto-waste">WASTE TANK STATUS</button>' : ''}
          <button class="wince-btn lcd-modal-btn" type="button" data-action="modal-clear">CLEAR</button>
        </div>
      </div>
    `;
  }

  function syncLightingScrollThumb() {
    const listEl = document.getElementById('lighting-scene-list');
    const thumbEl = document.getElementById('lighting-scroll-thumb');
    if (!listEl || !thumbEl) return;
    listEl.scrollTop = activePanel().lightingScrollTop;
    const maxScroll = Math.max(1, listEl.scrollHeight - listEl.clientHeight);
    const ratio = listEl.clientHeight / Math.max(1, listEl.scrollHeight);
    const thumbH = Math.max(18, ratio * 100);
    const topPct = (listEl.scrollTop / maxScroll) * (100 - thumbH);
    thumbEl.style.height = `${thumbH}%`;
    thumbEl.style.top = `${topPct}%`;
  }

  function renderPanelSwitcher() {
    const cfg = activeConfig();
    if (el.panelSwitcher) {
      el.panelSwitcher.querySelectorAll('.panel-tab').forEach((btn) => {
        const isActive = btn.dataset.panelId === state.activePanelId;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    }
    if (el.drawerPanelSub) {
      el.drawerPanelSub.textContent = cfg.drawerSub;
    }
  }

  function render() {
    const p = activePanel();
    const brightnessMap = { 1: 0.68, 2: 0.84, 3: 1.0, 4: 1.1, 5: 1.2 };
    document.documentElement.style.setProperty('--lcd-brightness', String(brightnessMap[p.brightnessLevel] || 1));
    el.lcdScreen.classList.toggle('is-locked', p.lockoutSeconds > 0);

    const isMaintHome = p.page === 'cabinMaintenanceHome';
    el.header.classList.toggle('hidden', isMaintHome);
    el.footer.classList.toggle('hidden', isMaintHome);
    el.canvas.classList.toggle('is-maint-home', isMaintHome);

    renderPanelSwitcher();
    if (!isMaintHome) {
      renderHeader();
      renderFooter();
    }

    let html = '';
    switch (p.page) {
      case 'cscpRoot': html = renderCscpRoot(); break;
      case 'cabinMaintenance': html = renderCabinMaintenance(); break;
      case 'cabinMaintenanceHome': html = renderCabinMaintenanceHome(); break;
      case 'cabinMaintenanceDenied': html = renderCabinMaintenanceDenied(); break;
      case 'main': html = renderMainMenu(); break;
      case 'specialFunctions': html = renderSpecialFunctions(); break;
      case 'lightingMenu':
        html = `<div class="sub-menu-stack">
          <button class="wince-btn sub-menu-btn" type="button" data-nav="cabinLighting">CABIN LIGHTING</button>
          <button class="wince-btn sub-menu-btn" type="button" data-nav="entryLights">ENTRY WAY &amp; CROSS AISLE LIGHTS</button>
          <button class="wince-btn sub-menu-btn" type="button" data-nav="readingLights">READING LIGHTS</button>
        </div>`;
        break;
      case 'cabinLighting': html = renderCabinLighting(); break;
      case 'entryLights': html = renderEntryLights(); break;
      case 'readingLights': html = renderReadingLights(); break;
      case 'serviceCallMenu':
        html = `<div class="sub-menu-stack">
          <button class="wince-btn sub-menu-btn" type="button" data-nav="serviceCall">SERVICE CALL</button>
          <button class="wince-btn sub-menu-btn" type="button" data-nav="areaChime">AREA CHIME CONTROL</button>
          <button class="wince-btn sub-menu-btn" type="button" data-nav="seatChime">SEAT CHIME CONTROL</button>
        </div>`;
        break;
      case 'serviceCall': html = renderServiceCall(); break;
      case 'areaChime': html = renderAreaChime(); break;
      case 'seatChime': html = renderSeatChime(); break;
      case 'cabinTemp': html = renderCabinTemp(); break;
      case 'waterWasteMenu':
        html = `<div class="sub-menu-stack is-two">
          <button class="wince-btn sub-menu-btn" type="button" data-nav="wasteTank">LAVATORY / WASTE TANK STATUS</button>
          <button class="wince-btn sub-menu-btn" type="button" data-nav="potableWater">POTABLE WATER STATUS</button>
        </div>`;
        break;
      case 'wasteTank': html = renderWasteTank(); break;
      case 'potableWater': html = renderPotableWater(); break;
      case 'pa': html = renderPA(); break;
      case 'doorStatus': html = renderDoorStatus(); break;
      case 'displayControls': html = renderDisplayControls(); break;
      default: html = renderMainMenu();
    }

    el.canvas.innerHTML = html;
    if (p.page === 'cabinLighting') {
      syncLightingScrollThumb();
      const listEl = document.getElementById('lighting-scene-list');
      if (listEl) {
        listEl.addEventListener('scroll', () => {
          p.lightingScrollTop = listEl.scrollTop;
          syncLightingScrollThumb();
        });
      }
    }
    renderModalLayer();
    renderBlankOverlay();
    renderInstructor();
  }

  function renderQuickNav() {
    if (!el.quickNavGrid) return;
    const cfg = activeConfig();
    const navs = [];
    if (cfg.hasTopLevelMenu) navs.push(['cscpRoot', '顶层菜单']);
    navs.push(
      ['main', '主菜单'], ['cabinLighting', '客舱灯光'], ['entryLights', '入口过道灯'],
      ['readingLights', '阅读灯'], ['serviceCall', '呼叫状态'], ['seatChime', '座椅消音'],
      ['cabinTemp', '客舱温度'], ['wasteTank', '污水箱'], ['potableWater', '清水箱'],
      ['pa', 'PA 广播'], ['doorStatus', '舱门状态'], ['displayControls', '显示控制']
    );
    if (cfg.id === 'cscp' || (cfg.hasOverride && activePanel().panelOverride)) navs.push(['specialFunctions', '特殊功能']);
    el.quickNavGrid.innerHTML = navs.map(([id, label]) => `<button class="quick-nav-btn" type="button" data-inst-nav="${id}">${label}</button>`).join('');
  }

  function renderInstructor() {
    renderQuickNav();
    if (el.chkAutoBlank) el.chkAutoBlank.checked = state.autoBlankEnabled;
    if (el.doorToggleGrid) {
      el.doorToggleGrid.innerHTML = DOOR_ORDER.map((d) => {
        const locked = state.doorsLocked[d];
        return `<button class="door-toggle-btn ${locked ? '' : 'unlocked'}" type="button" data-inst-door="${d}">${d}<br/>${locked ? 'LOCK' : 'OPEN'}</button>`;
      }).join('');
    }
    if (el.rngWater) el.rngWater.value = String(state.potableBars);
    if (el.lblWaterBars) el.lblWaterBars.textContent = String(state.potableBars);
    if (el.lblWaterLiters) el.lblWaterLiters.textContent = String(Math.round(state.potableBars * 94.5));
    [el.rngWaste0, el.rngWaste1, el.rngWaste2].forEach((rng, i) => { if (rng) rng.value = String(state.wasteTanks[i].bars); });
    [el.lblWaste0, el.lblWaste1, el.lblWaste2].forEach((lbl, i) => { if (lbl) lbl.textContent = String(state.wasteTanks[i].bars); });
    if (el.lavStatusGrid) {
      el.lavStatusGrid.innerHTML = Object.keys(state.lavStatuses).map((lav) => `
        <button class="lav-toggle-btn" type="button" data-inst-lav="${lav}"><span>${lav}</span><span>${state.lavStatuses[lav]}</span></button>
      `).join('');
    }
    const badgeMap = {
      smokeLav: 'badge-smoke-lav', smokeOfcr: 'badge-smoke-ofcr', smokeOfar: 'badge-smoke-ofar',
      tempLockout: 'badge-temp-lockout', wasteFull: 'badge-waste-full', waterLow: 'badge-water-low',
      interphoneFail: 'badge-interphone', paFail: 'badge-pa-fail', funcDecomp: 'badge-func-decomp',
      funcInvalid: 'badge-func-invalid', reducedPower: 'badge-reduced-power',
    };
    Object.keys(badgeMap).forEach((k) => {
      const badge = document.getElementById(badgeMap[k]);
      if (badge) {
        badge.textContent = state.faults[k] ? '告警中' : '正常';
        if (badge.parentElement) badge.parentElement.classList.toggle('active', Boolean(state.faults[k]));
      }
    });
    if (el.actionLog) el.actionLog.innerHTML = state.logs.map((item) => `<li>${item}</li>`).join('');
  }

  function handleLcdClick(e) {
    resetBlankTimer();
    const target = e.target.closest('button, [data-scene-idx]');
    if (!target) return;
    const cfg = activeConfig();
    const p = activePanel();
    if (p.lockoutSeconds > 0 && !target.classList.contains('lockout-keep')) return;
    if (target.disabled) return;
    playTouchBeep();

    if (target.dataset.nav) {
      p.page = target.dataset.nav;
      if (p.page === 'cabinMaintenance') {
        p.maintPassword = '';
        p.maintAuthError = false;
      }
      addLog(`[${cfg.label}] 进入页面 ${p.page}`);
      render();
      return;
    }
    if (target.dataset.maintKey !== undefined) {
      if (p.maintPassword.length < 12) {
        p.maintPassword += target.dataset.maintKey;
      }
      p.maintAuthError = false;
      render();
      return;
    }
    if (target.dataset.action === 'maint-clear') {
      p.maintPassword = '';
      p.maintAuthError = false;
      render();
      return;
    }
    if (target.dataset.action === 'maint-continue') {
      if (p.maintPassword === '77795530') {
        p.maintPassword = '';
        p.maintAuthError = false;
        p.page = 'cabinMaintenanceHome';
        addLog(`[${cfg.label}] MAINTENANCE 密码验证通过`);
        render();
      } else if (p.maintPassword.length > 0) {
        p.maintPassword = '';
        p.maintAuthError = false;
        p.page = 'cabinMaintenanceDenied';
        addLog(`[${cfg.label}] MAINTENANCE 密码错误 (ACCESS DENIED)`);
        render();
      }
      return;
    }
    if (target.dataset.action === 'maint-denied-clear') {
      p.maintPassword = '';
      p.maintAuthError = false;
      p.page = 'cabinMaintenance';
      render();
      return;
    }
    if (target.dataset.action === 'maint-home-exit') {
      p.page = 'cscpRoot';
      addLog(`[${cfg.label}] 退出 CABIN MAINTENANCE`);
      render();
      return;
    }
    if (target.dataset.maintTab) {
      addLog(`[${cfg.label}] CABIN MAINTENANCE -> ${target.dataset.maintTab}`);
      return;
    }
    if (target.dataset.action === 'maint-home-help') {
      addLog(`[${cfg.label}] CABIN MAINTENANCE -> HELP`);
      return;
    }
    if (target.dataset.action === 'maint-cancel') {
      p.maintPassword = '';
      p.maintAuthError = false;
      p.page = 'cscpRoot';
      addLog(`[${cfg.label}] 退出 MAINTENANCE 密码验证`);
      render();
      return;
    }
    if (target.dataset.action === 'toggle-override' && cfg.hasOverride) {
      p.panelOverride = !p.panelOverride;
      addLog(`[${cfg.label}] PANEL OVERRIDE ${p.panelOverride ? '开启' : '关闭'}`);
      render();
      return;
    }
    if (target.dataset.action === 'toggle-ci-alt') {
      state.ciAltMode = !state.ciAltMode;
      addLog(`[${cfg.label}] CI 切换至 ${state.ciAltMode ? 'ALT' : 'NORM'}`);
      render();
      return;
    }
    if (target.dataset.action === 'toggle-pa-alt') {
      state.paAltMode = !state.paAltMode;
      addLog(`[${cfg.label}] PA 切换至 ${state.paAltMode ? 'ALT' : 'NORM'}`);
      render();
      return;
    }
    if (target.dataset.sfLogo) {
      state.specialFunctions.logoLight = state.specialFunctions.logoLight === target.dataset.sfLogo ? null : target.dataset.sfLogo;
      addLog(`[${cfg.label}] LOGO LIGHT -> ${state.specialFunctions.logoLight || 'DESELECTED'}`);
      render();
      return;
    }
    if (target.dataset.sfDown) {
      state.specialFunctions.downLtOn = !state.specialFunctions.downLtOn;
      addLog(`[${cfg.label}] DOWN LT -> ${state.specialFunctions.downLtOn ? 'ON' : 'OFF'}`);
      render();
      return;
    }
    if (target.dataset.sfStowage) {
      state.specialFunctions.stowageLt = state.specialFunctions.stowageLt === target.dataset.sfStowage ? null : target.dataset.sfStowage;
      addLog(`[${cfg.label}] STOWAGE LT -> ${state.specialFunctions.stowageLt || 'DESELECTED'}`);
      render();
      return;
    }
    if (target.dataset.action === 'modal-clear') {
      state.modalQueue.shift();
      renderModalLayer();
      return;
    }
    if (target.dataset.action === 'modal-goto-waste') {
      state.modalQueue.shift();
      p.page = 'wasteTank';
      render();
      return;
    }
    if (target.dataset.areaPrev || target.dataset.areaNext) {
      const dir = target.dataset.areaPrev ? -1 : 1;
      const key = target.dataset.areaPrev || target.dataset.areaNext;
      if (key === 'lighting') p.lightingAreaId = cycleArea(p.lightingAreaId, getAreaList('lighting'), dir);
      else if (key === 'entry') p.entryAreaId = cycleArea(p.entryAreaId, getAreaList('entry'), dir);
      else if (key === 'reading') p.readingAreaId = cycleArea(p.readingAreaId, getAreaList('reading'), dir);
      else if (key === 'service') p.serviceAreaId = cycleArea(p.serviceAreaId, getAreaList('service'), dir);
      else if (key === 'chime') p.chimeAreaId = cycleArea(p.chimeAreaId, getAreaList('chime'), dir);
      else if (key === 'pa') p.paAreaId = cycleArea(p.paAreaId, getAreaList('pa'), dir);
      else if (key === 'temp') p.tempZoneIdx = (p.tempZoneIdx + dir + state.tempZones.length) % state.tempZones.length;
      render();
      return;
    }
    if (target.dataset.sceneIdx !== undefined) {
      const idx = parseInt(target.dataset.sceneIdx, 10);
      p.selectedSceneIdx = p.selectedSceneIdx === idx ? -1 : idx;
      render();
      return;
    }
    if (target.dataset.scrollDir) {
      const dir = parseInt(target.dataset.scrollDir, 10);
      const listEl = document.getElementById('lighting-scene-list');
      if (listEl) {
        p.lightingScrollTop = Math.max(0, Math.min(listEl.scrollHeight - listEl.clientHeight, listEl.scrollTop + dir * 48));
        listEl.scrollTop = p.lightingScrollTop;
        syncLightingScrollThumb();
      }
      return;
    }
    if (target.dataset.action === 'scene-start' && p.selectedSceneIdx >= 0) {
      const s = LIGHTING_SCENES[p.selectedSceneIdx];
      const areas = getAreaList('lighting');
      const currArea = areas.find((a) => a.id === p.lightingAreaId) || areas[0];
      currArea.zones.forEach((zKey) => { state.zoneScenes[zKey] = { scene: s.name, remaining: s.sec, running: true, held: false }; });
      addLog(`[${cfg.label}] 启动灯光情景 ${s.name} (${currArea.name})`);
      render();
      return;
    }
    if (target.dataset.action === 'scene-hold') {
      const areas = getAreaList('lighting');
      const currArea = areas.find((a) => a.id === p.lightingAreaId) || areas[0];
      currArea.zones.forEach((zKey) => { if (state.zoneScenes[zKey].running) { state.zoneScenes[zKey].running = false; state.zoneScenes[zKey].held = true; } });
      render();
      return;
    }
    if (target.dataset.action === 'scene-resume') {
      const areas = getAreaList('lighting');
      const currArea = areas.find((a) => a.id === p.lightingAreaId) || areas[0];
      currArea.zones.forEach((zKey) => { if (state.zoneScenes[zKey].held) { state.zoneScenes[zKey].running = true; state.zoneScenes[zKey].held = false; } });
      render();
      return;
    }
    if (target.dataset.entryLevel) {
      const areas = getAreaList('entry');
      const currArea = areas.find((a) => a.id === p.entryAreaId) || areas[0];
      const keys = currArea.keys || [currArea.id];
      keys.forEach((k) => { state.entryStates[k] = target.dataset.entryLevel; });
      addLog(`[${cfg.label}] 入口/过道灯 ${currArea.name} -> ${target.dataset.entryLevel}`);
      render();
      return;
    }
    if (target.dataset.readingAction) {
      const act = target.dataset.readingAction;
      if (act === 'ON' || act === 'OFF') {
        state.readingMomentary = act;
        addLog(`[${cfg.label}] 阅读灯 ${p.readingAreaId} -> ${act}`);
        render();
        if (readingFlashTimer) clearTimeout(readingFlashTimer);
        readingFlashTimer = setTimeout(() => {
          state.readingMomentary = null;
          if (activePanel().page === 'readingLights') render();
        }, 300);
      }
      return;
    }
    if (target.dataset.action === 'service-area-reset') {
      const areas = getAreaList('service');
      const currArea = areas.find((a) => a.id === p.serviceAreaId) || areas[0];
      state.seatCalls = state.seatCalls.filter((s) => !isSeatInArea(s, currArea));
      state.lavCalls = state.lavCalls.filter((l) => !isLavInArea(l, currArea));
      addLog(`[${cfg.label}] 清除 ${currArea.name} 区域座椅及洗手间呼叫`);
      render();
      return;
    }
    if (target.dataset.areaChime) {
      const enable = target.dataset.areaChime === 'enable';
      const areas = getAreaList('chime');
      const currArea = areas.find((a) => a.id === p.chimeAreaId) || areas[0];
      currArea.zones.forEach((zk) => { state.areaChimes[zk] = enable; });
      addLog(`[${cfg.label}] 区域提示音 ${currArea.name} -> ${enable ? 'ENABLE' : 'DISABLE'}`);
      render();
      return;
    }
    if (target.dataset.rowDigit !== undefined) {
      if (p.seatChimeRow.length < 2) {
        p.seatChimeRow += target.dataset.rowDigit;
        p.seatChimeSeats = [];
        render();
      }
      return;
    }
    if (target.dataset.seatLetter) {
      if (!p.seatChimeRow) {
        pushModal({ title: 'ENTRY OUT OF SEQUENCE', body: 'Select Row Before Seats.', isWarn: true });
        return;
      }
      const l = target.dataset.seatLetter;
      const idx = p.seatChimeSeats.indexOf(l);
      if (idx >= 0) p.seatChimeSeats.splice(idx, 1);
      else p.seatChimeSeats.push(l);
      render();
      return;
    }
    if (target.dataset.action === 'seat-clear') {
      p.seatChimeRow = '';
      p.seatChimeSeats = [];
      p.selectedDisabledIdx = -1;
      render();
      return;
    }
    if (target.dataset.action === 'seat-disable' || target.dataset.action === 'seat-enable') {
      const isDisable = target.dataset.action === 'seat-disable';
      const row = parseInt(p.seatChimeRow, 10);
      if (!p.seatChimeRow || Number.isNaN(row)) {
        pushModal({ title: 'NOT A VALID ENTRY', body: 'Row Number/Seat Does NOT Exist', isWarn: true });
        return;
      }
      const validSeats = getValidSeatsForRow(row);
      if (!validSeats || p.seatChimeSeats.some((s) => !validSeats.includes(s))) {
        pushModal({ title: 'NOT A VALID ENTRY', body: 'Row Number/Seat Does NOT Exist', isWarn: true });
        return;
      }
      if (!p.panelOverride && !cfg.controlledRowCheck(row)) {
        pushModal({ title: 'NOT A VALID ENTRY', body: 'Row NOT Controlled By This Panel', isWarn: true });
        return;
      }
      const seatsToApply = p.seatChimeSeats.length ? [...p.seatChimeSeats].sort((a, b) => SEAT_SLOTS.indexOf(a) - SEAT_SLOTS.indexOf(b)) : [...validSeats];
      if (isDisable) {
        const existingIdx = state.disabledChimes.findIndex((item) => {
          const m = item.match(/^(\d+)\s*([A-Z]*)$/);
          return m && parseInt(m[1], 10) === row;
        });
        let mergedSeats = [...seatsToApply];
        if (existingIdx >= 0) {
          const m = state.disabledChimes[existingIdx].match(/^(\d+)\s*([A-Z]*)$/);
          const prevSeats = m && m[2] ? m[2].split('') : [];
          mergedSeats = Array.from(new Set([...prevSeats, ...seatsToApply]))
            .sort((a, b) => SEAT_SLOTS.indexOf(a) - SEAT_SLOTS.indexOf(b));
        }
        const entry = `${row}${mergedSeats.join('')}`;
        if (existingIdx >= 0) {
          state.disabledChimes[existingIdx] = entry;
          p.selectedDisabledIdx = existingIdx;
        } else {
          state.disabledChimes.unshift(entry);
          p.selectedDisabledIdx = 0;
        }
        p.seatChimeSeats = [];
        addLog(`[${cfg.label}] 禁用座椅提示音 ${entry}`);
      } else {
        state.disabledChimes = state.disabledChimes.reduce((acc, item) => {
          const m = item.match(/^(\d+)\s*([A-Z]*)$/);
          if (!m || parseInt(m[1], 10) !== row) {
            acc.push(item);
            return acc;
          }
          const remaining = (m[2] || '').split('').filter((ch) => !seatsToApply.includes(ch));
          if (remaining.length > 0) acc.push(`${row}${remaining.join('')}`);
          return acc;
        }, []);
        p.seatChimeRow = '';
        p.seatChimeSeats = [];
        p.selectedDisabledIdx = -1;
        addLog(`[${cfg.label}] 恢复座椅提示音 ${row}${seatsToApply.join('')}`);
      }
      render();
      return;
    }
    if (target.dataset.tempDelta) {
      const delta = parseInt(target.dataset.tempDelta, 10);
      const z = state.tempZones[p.tempZoneIdx];
      const minC = Math.max(18, z.masterC - 6);
      const maxC = Math.min(29, z.masterC + 6);
      z.targetC = Math.max(minC, Math.min(maxC, z.targetC + delta));
      z.rampStartAt = Date.now() + 2000;
      z.lastStepAt = 0;
      addLog(`[${cfg.label}] 调温 ${z.name} -> ${z.targetC}°C`);
      render();
      return;
    }
    if (target.dataset.action === 'temp-reset') {
      const z = state.tempZones[p.tempZoneIdx];
      z.targetC = z.masterC;
      z.rampStartAt = Date.now() + 2000;
      z.lastStepAt = 0;
      addLog(`[${cfg.label}] 重置温区 ${z.name} -> ${z.masterC}°C`);
      render();
      return;
    }
    if (target.dataset.paDelta) {
      const delta = parseInt(target.dataset.paDelta, 10);
      const areas = getAreaList('pa');
      const currArea = areas.find((a) => a.id === p.paAreaId) || areas[0];
      currArea.zones.forEach((zk) => {
        state.paVolume[zk] = Math.max(0, Math.min(16, state.paVolume[zk] + delta));
      });
      render();
      return;
    }
    if (target.dataset.action === 'pa-reset') {
      const areas = getAreaList('pa');
      const currArea = areas.find((a) => a.id === p.paAreaId) || areas[0];
      currArea.zones.forEach((zk) => { state.paVolume[zk] = 0; });
      addLog(`[${cfg.label}] PA 音量归零 (${currArea.name})`);
      render();
      return;
    }
    if (target.dataset.paAns) {
      addLog(`[${cfg.label}] ANS -> ${target.dataset.paAns}`);
      return;
    }
    if (target.dataset.dimDelta) {
      p.brightnessLevel = Math.max(1, Math.min(5, p.brightnessLevel + parseInt(target.dataset.dimDelta, 10)));
      render();
      return;
    }
    if (target.dataset.action === 'start-lockout') {
      if (p.lockoutSeconds > 0) return;
      p.lockoutSeconds = 30;
      addLog(`[${cfg.label}] 启动 PANEL LOCKOUT 30秒清洁锁屏`);
      render();
      if (!lockoutTimer) {
        lockoutTimer = setInterval(() => {
          let anyActive = false;
          Object.values(state.panels).forEach((panel) => {
            if (panel.lockoutSeconds > 0) {
              panel.lockoutSeconds -= 1;
              if (panel.lockoutSeconds > 0) anyActive = true;
            }
          });
          if (!anyActive) {
            clearInterval(lockoutTimer);
            lockoutTimer = null;
          }
          render();
        }, 1000);
      }
    }
  }

  function initStaticShell() {
    if (el.louvers) {
      el.louvers.innerHTML = Array.from({ length: 38 }, () => '<span class="bezel-louver"></span>').join('');
    }
    if (el.panelSwitcher) {
      el.panelSwitcher.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-panel-id]');
        if (!btn) return;
        const nextId = btn.dataset.panelId;
        if (!PANEL_CONFIGS[nextId] || nextId === state.activePanelId) return;
        state.activePanelId = nextId;
        state.isBlanked = false;
        resetBlankTimer();
        playTouchBeep();
        addLog(`切换面板至 ${PANEL_CONFIGS[nextId].label}`);
        render();
      });
    }
    if (el.quickNavGrid) {
      el.quickNavGrid.addEventListener('click', (e) => {
        const b = e.target.closest('[data-inst-nav]');
        if (!b) return;
        state.isBlanked = false;
        activePanel().page = b.dataset.instNav;
        resetBlankTimer();
        render();
      });
    }
    el.lcdScreen.addEventListener('click', handleLcdClick);
    if (el.blankOverlay) {
      el.blankOverlay.addEventListener('click', (e) => {
        e.stopPropagation();
        state.isBlanked = false;
        resetBlankTimer();
        renderBlankOverlay();
      });
    }
    if (el.btnSound) {
      el.btnSound.addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        el.btnSound.innerHTML = `<span class="pill-dot ${state.soundOn ? 'active' : ''}"></span> 音效: ${state.soundOn ? '开' : '关'}`;
      });
    }
    if (el.btnGuide && el.guideOverlay) el.btnGuide.addEventListener('click', () => el.guideOverlay.classList.remove('hidden'));
    if (el.btnCloseGuide && el.guideOverlay) el.btnCloseGuide.addEventListener('click', () => el.guideOverlay.classList.add('hidden'));

    const openDrawer = () => { if (el.drawer) el.drawer.classList.remove('hidden'); if (el.drawerBackdrop) el.drawerBackdrop.classList.remove('hidden'); };
    const closeDrawer = () => { if (el.drawer) el.drawer.classList.add('hidden'); if (el.drawerBackdrop) el.drawerBackdrop.classList.add('hidden'); };
    if (el.btnInstructor) el.btnInstructor.addEventListener('click', openDrawer);
    if (el.btnCloseDrawer) el.btnCloseDrawer.addEventListener('click', closeDrawer);
    if (el.drawerBackdrop) el.drawerBackdrop.addEventListener('click', closeDrawer);

    if (el.chkAutoBlank) el.chkAutoBlank.addEventListener('change', () => { state.autoBlankEnabled = el.chkAutoBlank.checked; resetBlankTimer(); });
    if (el.btnTriggerBlank) el.btnTriggerBlank.addEventListener('click', () => { state.isBlanked = true; renderBlankOverlay(); });
    if (el.btnResetAll) {
      el.btnResetAll.addEventListener('click', () => {
        const keepSound = state.soundOn;
        state = createDefaultState();
        state.soundOn = keepSound;
        if (lockoutTimer) { clearInterval(lockoutTimer); lockoutTimer = null; }
        addLog('教员执行一键恢复默认状态');
        resetBlankTimer();
        render();
      });
    }
    if (el.btnInject1a) el.btnInject1a.addEventListener('click', () => { if (!state.seatCalls.includes('1A')) state.seatCalls.push('1A'); render(); });
    if (el.btnInject10a) el.btnInject10a.addEventListener('click', () => { if (!state.seatCalls.includes('10A')) state.seatCalls.push('10A'); render(); });
    if (el.btnInject74c) el.btnInject74c.addEventListener('click', () => { if (!state.seatCalls.includes('74C')) state.seatCalls.push('74C'); render(); });
    if (el.btnInject35a) el.btnInject35a.addEventListener('click', () => { if (!state.seatCalls.includes('35A')) state.seatCalls.push('35A'); render(); });
    if (el.btnInjectLav) el.btnInjectLav.addEventListener('click', () => { if (!state.lavCalls.includes('LAV 5A-1L')) state.lavCalls.push('LAV 5A-1L'); render(); });
    if (el.btnInjectDr1) el.btnInjectDr1.addEventListener('click', () => { if (!state.lavCalls.includes('DR1 UPR REST')) state.lavCalls.push('DR1 UPR REST'); render(); });
    if (el.btnInjectRest) el.btnInjectRest.addEventListener('click', () => { if (!state.lavCalls.includes('DR5 UPR REST')) state.lavCalls.push('DR5 UPR REST'); render(); });
    if (el.btnResetLavCalls) el.btnResetLavCalls.addEventListener('click', () => { state.lavCalls = []; addLog('门外复位全部洗手间/休息室呼叫'); render(); });
    if (el.doorToggleGrid) {
      el.doorToggleGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-inst-door]');
        if (!btn) return;
        const d = btn.dataset.instDoor;
        state.doorsLocked[d] = !state.doorsLocked[d];
        render();
      });
    }
    if (el.rngWater) {
      el.rngWater.addEventListener('input', () => {
        const prev = state.potableBars;
        state.potableBars = parseInt(el.rngWater.value, 10);
        if (prev > 4 && state.potableBars <= 4) triggerFault('waterLow', true);
        else if (state.potableBars > 4) triggerFault('waterLow', false);
        else render();
      });
    }
    [el.rngWaste0, el.rngWaste1, el.rngWaste2].forEach((rng, idx) => {
      if (!rng) return;
      rng.addEventListener('input', () => {
        state.wasteTanks[idx].bars = parseInt(rng.value, 10);
        triggerFault('wasteFull', state.wasteTanks.some((t) => t.bars >= 16));
      });
    });
    if (el.lavStatusGrid) {
      el.lavStatusGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-inst-lav]');
        if (!btn) return;
        const lav = btn.dataset.instLav;
        const order = ['VACANT', 'OCCUPIED', 'INOP'];
        state.lavStatuses[lav] = order[(order.indexOf(state.lavStatuses[lav]) + 1) % order.length];
        render();
      });
    }
    const faultBtnMap = {
      'fault-smoke-lav': 'smokeLav', 'fault-smoke-ofcr': 'smokeOfcr', 'fault-smoke-ofar': 'smokeOfar',
      'fault-temp-lockout': 'tempLockout', 'fault-waste-full': 'wasteFull', 'fault-water-low': 'waterLow',
      'fault-interphone': 'interphoneFail', 'fault-pa-fail': 'paFail', 'fault-func-decomp': 'funcDecomp',
      'fault-func-invalid': 'funcInvalid', 'fault-reduced-power': 'reducedPower',
    };
    Object.keys(faultBtnMap).forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => triggerFault(faultBtnMap[id], !state.faults[faultBtnMap[id]]));
    });
    if (el.faultClearAll) {
      el.faultClearAll.addEventListener('click', () => {
        Object.keys(state.faults).forEach((k) => { state.faults[k] = false; });
        state.modalQueue = [];
        Object.values(state.panels).forEach((panel) => { panel.lockoutSeconds = 0; });
        if (lockoutTimer) { clearInterval(lockoutTimer); lockoutTimer = null; }
        render();
      });
    }
    if (el.btnClearLog) el.btnClearLog.addEventListener('click', () => { state.logs = []; renderInstructor(); });

    setInterval(() => {
      let changed = false;
      Object.keys(state.zoneScenes).forEach((k) => {
        const z = state.zoneScenes[k];
        if (z.running && z.remaining > 0) {
          z.remaining -= 1;
          changed = true;
          if (z.remaining <= 0) { z.remaining = 0; z.running = false; }
        }
      });
      if (changed && activePanel().page === 'cabinLighting') render();
    }, 1000);

    setInterval(() => {
      if (state.faults.tempLockout) return;
      const now = Date.now();
      let changed = false;
      state.tempZones.forEach((z) => {
        if (z.rampStartAt === null) return;
        const diff = z.targetC - z.actualC;
        if (Math.abs(diff) <= 0.05) {
          z.actualC = z.targetC;
          z.rampStartAt = null;
          z.lastStepAt = 0;
          return;
        }
        if (now >= z.rampStartAt && (z.lastStepAt === 0 || now - z.lastStepAt >= 2000)) {
          if (Math.abs(diff) >= 1) {
            z.actualC += diff > 0 ? 1 : -1;
          } else {
            z.actualC = z.targetC;
          }
          z.lastStepAt = now;
          if (Math.abs(z.targetC - z.actualC) <= 0.05) {
            z.actualC = z.targetC;
            z.rampStartAt = null;
            z.lastStepAt = 0;
          }
          changed = true;
        }
      });
      if (changed && activePanel().page === 'cabinTemp') render();
    }, 250);
  }

  initStaticShell();
  resetBlankTimer();
  render();
})();
