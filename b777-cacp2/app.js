(() => {
  'use strict';

  const PANEL_CONFIGS = {
    cacp2: {
      id: 'cacp2',
      label: 'CACP-2',
      location: '5L/5R',
      cabinName: 'ECONOMY CLASS',
      defaultTempZoneIdx: 4,
      controlledRows: { min: 31, max: 74, fwdMax: 42 },
      lightingAreas: [
        { id: 'all', name: 'ALL ECONOMY CLASS', segs: [true, true] },
        { id: 'fwd', name: 'ECONOMY CLASS FWD', segs: [true, false] },
        { id: 'aft', name: 'ECONOMY CLASS AFT', segs: [false, true] },
      ],
      overrideLightingArea: { id: 'override', name: 'CABIN LIGHTING OVERRIDE', segs: [true, true] },
      entryAreas: [
        { id: 'door5', name: 'DOOR 5 CROSS AISLE', isCrossAisle: true, segs: [true] },
      ],
      overrideEntryArea: { id: 'override', name: 'ALL ENTRY & CROSS AISLE OVERRIDE', isCrossAisle: true, segs: [true] },
      readingAreas: [
        { id: 'all', name: 'ALL ECONOMY CLASS', segs: [true, true] },
        { id: 'fwd', name: 'ECONOMY CLASS FWD', segs: [true, false] },
        { id: 'aft', name: 'ECONOMY CLASS AFT', segs: [false, true] },
      ],
      overrideReadingArea: { id: 'override', name: 'READING LIGHTS OVERRIDE', segs: [true, true] },
      serviceAreas: [
        { id: 'all', name: 'ALL ECONOMY CLASS', segs: [true, true] },
        { id: 'fwd', name: 'ECONOMY CLASS FWD', segs: [true, false] },
        { id: 'aft', name: 'ECONOMY CLASS AFT', segs: [false, true] },
      ],
      overrideServiceArea: { id: 'override', name: 'SERVICE CALL OVERRIDE', segs: [true, true] },
      overrideChimeArea: { id: 'override', name: 'AREA CHIME OVERRIDE', segs: [true, true] },
      overridePaArea: { id: 'override', name: 'PA VOLUME OVERRIDE', segs: [true, true] },
    },
    cacp1: {
      id: 'cacp1',
      label: 'CACP-1',
      location: '1L/2L',
      cabinName: 'FIRST / BUSINESS CLASS',
      defaultTempZoneIdx: 1,
      controlledRows: { min: 1, max: 20, fwdMax: 7 },
      lightingAreas: [{ id: 'all', name: 'ALL FIRST / BUSINESS', segs: [true, true] }],
      entryAreas: [
        { id: 'door1l', name: 'DOOR 1L ENTRY LIGHT', isCrossAisle: false, segs: [true] },
        { id: 'door2l', name: 'DOOR 2L ENTRY LIGHT', isCrossAisle: false, segs: [true] },
      ],
    },
    cscp: {
      id: 'cscp',
      label: 'CSCP',
      location: '1L',
      cabinName: 'ALL CABINS',
      defaultTempZoneIdx: 0,
      controlledRows: { min: 1, max: 74, fwdMax: 20 },
    },
  };

  const ACTIVE_CONFIG = PANEL_CONFIGS.cacp2;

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

  function createDefaultState() {
    const lavStatuses = {};
    INITIAL_WASTE_TANKS.forEach((t) => t.lavs.forEach((l) => { lavStatuses[l] = 'VACANT'; }));

    const doorsLocked = {};
    DOOR_ORDER.forEach((d) => { doorsLocked[d] = d !== '2L'; });

    return {
      page: 'main',
      soundOn: true,
      autoBlankEnabled: true,
      isBlanked: false,
      panelOverride: false,
      brightnessLevel: 3,
      lockoutSeconds: 0,
      lightingAreaId: 'all',
      lightingScrollTop: 0,
      selectedSceneIdx: -1,
      zoneScenes: {
        fwd: { scene: 'HIGH', remaining: 0, running: false, held: false },
        aft: { scene: 'HIGH', remaining: 0, running: false, held: false },
      },
      entryAreaId: 'door5',
      entryStates: { door5: 'BRIGHT', door1l: 'BRIGHT', door2l: 'BRIGHT', override: 'BRIGHT' },
      readingAreaId: 'all',
      readingMomentary: null,
      serviceAreaId: 'all',
      seatCalls: ['74C'],
      lavCalls: [],
      chimeAreaId: 'all',
      areaChimes: { fwd: true, aft: true },
      seatChimeRow: '',
      seatChimeSeats: [],
      disabledChimes: [],
      selectedDisabledIdx: -1,
      tempZoneIdx: ACTIVE_CONFIG.defaultTempZoneIdx,
      tempZones: INITIAL_TEMP_ZONES.map((z) => ({ ...z })),
      wasteTanks: INITIAL_WASTE_TANKS.map((t) => ({ ...t, lavs: [...t.lavs] })),
      lavStatuses,
      potableBars: 4,
      paAreaId: 'all',
      paVolume: { fwd: 0, aft: 0 },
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

  const el = {
    louvers: document.getElementById('bezel-louvers'),
    lcdScreen: document.getElementById('lcd-screen'),
    header: document.getElementById('lcd-header'),
    canvas: document.getElementById('lcd-canvas'),
    footer: document.getElementById('lcd-footer'),
    modalLayer: document.getElementById('lcd-modal-layer'),
    blankOverlay: document.getElementById('lcd-blank-overlay'),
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
    btnInject74c: document.getElementById('btn-inject-call-74c'),
    btnInject35a: document.getElementById('btn-inject-call-35a'),
    btnInjectLav: document.getElementById('btn-inject-call-lav'),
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

  function isSeatInArea(seatStr, areaId) {
    if (areaId === 'all' || areaId === 'override') return true;
    const row = parseRowNum(seatStr);
    if (Number.isNaN(row)) return false;
    return areaId === 'fwd' ? row <= ACTIVE_CONFIG.controlledRows.fwdMax : row > ACTIVE_CONFIG.controlledRows.fwdMax;
  }

  function getValidSeatsForRow(row) {
    if (row >= 31 && row <= 70) return ['A', 'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
    if (row >= 71 && row <= 73) return ['A', 'C', 'D', 'F', 'G', 'H', 'J', 'L'];
    if (row === 74) return ['A', 'C'];
    return null;
  }

  function isFlightCrewOrBizRow(row) {
    return (row >= 1 && row <= 2) || (row >= 6 && row <= 20);
  }

  function getAreaList(baseAreas, overrideArea) {
    const list = [...baseAreas];
    if (state.panelOverride && overrideArea) list.push(overrideArea);
    return list;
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
      main: { title: 'CABIN CONTROLS MAIN MENU', prevPage: null, level: 0 },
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
    return map[state.page] || map.main;
  }

  function renderHeader() {
    const meta = getPageMeta();
    let leftHtml = '';
    if (meta.level >= 1) {
      leftHtml += `<button class="wince-btn nav-btn" type="button" data-nav="main">MAIN<br/>MENU</button>`;
    }
    if (meta.level === 2) {
      leftHtml += `<button class="wince-btn nav-btn" type="button" data-nav="${meta.prevPage}">PREVIOUS<br/>MENU</button>`;
    }
    const rightHtml = state.page === 'main'
      ? `<button class="wince-btn override-btn ${state.panelOverride ? 'is-green' : ''}" type="button" data-action="toggle-override">PANEL<br/>OVERRIDE</button>`
      : '';

    const titleCls = meta.level === 2 ? 'is-left' : 'is-centered';
    el.header.innerHTML = `
      ${leftHtml ? `<div class="lcd-header-nav">${leftHtml}</div>` : '<div style="width:6.9cqw;"></div>'}
      <div class="lcd-header-title ${titleCls}">${meta.title}</div>
      <div class="lcd-header-right">${rightHtml}</div>
    `;
  }

  function renderFooter() {
    el.footer.innerHTML = state.faults.reducedPower ? '<span>REDUCED POWER CONDITION</span>' : '';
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

  function renderMainMenu() {
    return `
      <div class="main-menu-grid">
        <button class="wince-btn main-menu-btn" type="button" data-nav="lightingMenu">LIGHTING</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="pa">PASSENGER ADDRESS</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="serviceCallMenu">SERVICE CALL / CHIME CONTROL</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="doorStatus">CABIN DOOR STATUS</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="cabinTemp">CABIN TEMPERATURE</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="displayControls">DISPLAY CONTROLS</button>
        <button class="wince-btn main-menu-btn" type="button" data-nav="waterWasteMenu">WATER / WASTE TANK STATUS</button>
      </div>
    `;
  }

  function renderCabinLighting() {
    const areas = getAreaList(ACTIVE_CONFIG.lightingAreas, ACTIVE_CONFIG.overrideLightingArea);
    if (!areas.some((a) => a.id === state.lightingAreaId)) state.lightingAreaId = 'all';

    let currentSceneName = '';
    let currentRem = 0;
    let isRunning = false;
    let isHeld = false;

    if (state.lightingAreaId === 'fwd' || state.lightingAreaId === 'aft') {
      const z = state.zoneScenes[state.lightingAreaId];
      currentSceneName = z.scene;
      currentRem = z.remaining;
      isRunning = z.running;
      isHeld = z.held;
    } else {
      const f = state.zoneScenes.fwd;
      const a = state.zoneScenes.aft;
      if (f.scene === a.scene) {
        currentSceneName = f.scene;
        currentRem = Math.max(f.remaining, a.remaining);
        isRunning = f.running || a.running;
        isHeld = f.held || a.held;
      } else {
        currentSceneName = 'NO SCENE SELECTED';
        currentRem = 0;
      }
    }

    const startDisabled = state.selectedSceneIdx < 0 || isRunning || isHeld;
    const holdDisabled = !isRunning && !isHeld;
    const resumeDisabled = !isHeld;

    const listItems = LIGHTING_SCENES.map((s, idx) => `
      <div class="scene-item ${state.selectedSceneIdx === idx ? 'selected' : ''}" data-scene-idx="${idx}">${s.name}</div>
    `).join('');

    return `
      <div class="lighting-layout">
        ${renderAreaSelector(state.lightingAreaId, areas, 'lighting')}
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
    const areas = getAreaList(ACTIVE_CONFIG.entryAreas, ACTIVE_CONFIG.overrideEntryArea);
    if (!areas.some((a) => a.id === state.entryAreaId)) state.entryAreaId = areas[0].id;
    const currArea = areas.find((a) => a.id === state.entryAreaId);
    const val = state.entryStates[currArea.id] || 'BRIGHT';
    const dimDisabled = !currArea.isCrossAisle;

    return `
      <div class="center-controls-layout">
        ${renderAreaSelector(state.entryAreaId, areas, 'entry')}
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
    const areas = getAreaList(ACTIVE_CONFIG.readingAreas, ACTIVE_CONFIG.overrideReadingArea);
    if (!areas.some((a) => a.id === state.readingAreaId)) state.readingAreaId = 'all';

    return `
      <div class="center-controls-layout">
        ${renderAreaSelector(state.readingAreaId, areas, 'reading')}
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
    const areas = getAreaList(ACTIVE_CONFIG.serviceAreas, ACTIVE_CONFIG.overrideServiceArea);
    if (!areas.some((a) => a.id === state.serviceAreaId)) state.serviceAreaId = 'all';

    const filteredSeats = state.seatCalls.filter((s) => isSeatInArea(s, state.serviceAreaId));
    const seatHtml = filteredSeats.map((s) => `<div>${s}</div>`).join('');
    const lavHtml = state.lavCalls.map((l) => `<div>${l}</div>`).join('');

    return `
      <div class="service-call-layout">
        ${renderAreaSelector(state.serviceAreaId, areas, 'service')}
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
    const areas = getAreaList(ACTIVE_CONFIG.serviceAreas, ACTIVE_CONFIG.overrideChimeArea);
    if (!areas.some((a) => a.id === state.chimeAreaId)) state.chimeAreaId = 'all';

    let enabled = true;
    if (state.chimeAreaId === 'fwd') enabled = state.areaChimes.fwd;
    else if (state.chimeAreaId === 'aft') enabled = state.areaChimes.aft;
    else enabled = state.areaChimes.fwd && state.areaChimes.aft;

    return `
      <div class="center-controls-layout">
        ${renderAreaSelector(state.chimeAreaId, areas, 'chime')}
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
    const rowNum = state.seatChimeRow ? parseInt(state.seatChimeRow, 10) : NaN;
    const validForRow = !Number.isNaN(rowNum) ? getValidSeatsForRow(rowNum) : null;
    const entryText = `${state.seatChimeRow}${state.seatChimeSeats.length ? ' ' + state.seatChimeSeats.join('') : ''}`;

    const disabledItems = state.disabledChimes.map((item, idx) => `
      <div class="chime-disabled-item ${state.selectedDisabledIdx === idx ? 'selected' : ''}" data-disabled-idx="${idx}">${item}</div>
    `).join('');

    const numKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
      .map((d) => `<button class="wince-btn numpad-key" type="button" data-row-digit="${d}">${d}</button>`)
      .join('');

    const seatBtns = SEAT_SLOTS.map((letter) => {
      const showLabel = validForRow ? validForRow.includes(letter) : false;
      const selected = state.seatChimeSeats.includes(letter);
      if (!showLabel) {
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
          <button class="wince-btn seat-action-btn" type="button" data-action="seat-disable">DISABLE<br/>CHIME</button>
          <button class="wince-btn seat-action-btn" type="button" data-action="seat-enable">ENABLE<br/>CHIME</button>
        </div>
      </div>
    `;
  }

  function renderCabinTemp() {
    const zones = state.tempZones;
    const z = zones[state.tempZoneIdx];
    const segs = zones.map((_, i) => `<span class="area-seg ${i === state.tempZoneIdx ? 'active' : ''}"></span>`).join('');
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
              <div class="temp-digit-card">${cToF(z.actualC)}<span class="temp-unit-sub">F</span></div>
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
    const areas = getAreaList(ACTIVE_CONFIG.serviceAreas, ACTIVE_CONFIG.overridePaArea);
    if (!areas.some((a) => a.id === state.paAreaId)) state.paAreaId = 'all';
    const steps = state.paAreaId === 'aft' ? state.paVolume.aft : state.paVolume.fwd;

    return `
      <div class="pa-layout">
        ${renderAreaSelector(state.paAreaId, areas, 'pa')}
        <div class="pa-center-wrap">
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
    const locked = state.lockoutSeconds > 0;
    const lockoutBtnCls = locked ? 'display-btn lockout-keep lockout-flat-green' : 'display-btn lockout-keep';
    return `
      <div class="display-controls-stack">
        <div class="group-box display-card">
          <div class="group-title">PANEL DIMMING</div>
          <div class="display-card-body">
            <button class="wince-btn display-btn" type="button" data-dim-delta="-1" ${state.brightnessLevel <= 1 ? 'disabled' : ''}>DIM</button>
            <button class="wince-btn display-btn" type="button" data-dim-delta="1" ${state.brightnessLevel >= 5 ? 'disabled' : ''}>BRIGHT</button>
          </div>
        </div>
        <div class="group-box display-card">
          <div class="group-title">PANEL LOCKOUT</div>
          <div class="display-card-body">
            <button class="wince-btn ${lockoutBtnCls}" type="button" data-action="start-lockout">
              ${locked ? state.lockoutSeconds : 'READY'}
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
      <div class="lcd-modal-box">
        <div class="lcd-modal-title ${m.isWarn ? 'is-warn' : ''}">${m.title}</div>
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
    listEl.scrollTop = state.lightingScrollTop;
    const maxScroll = Math.max(1, listEl.scrollHeight - listEl.clientHeight);
    const ratio = listEl.clientHeight / Math.max(1, listEl.scrollHeight);
    const thumbH = Math.max(18, ratio * 100);
    const topPct = (listEl.scrollTop / maxScroll) * (100 - thumbH);
    thumbEl.style.height = `${thumbH}%`;
    thumbEl.style.top = `${topPct}%`;
  }

  function render() {
    const brightnessMap = { 1: 0.68, 2: 0.84, 3: 1.0, 4: 1.1, 5: 1.2 };
    document.documentElement.style.setProperty('--lcd-brightness', String(brightnessMap[state.brightnessLevel] || 1));
    el.lcdScreen.classList.toggle('is-locked', state.lockoutSeconds > 0);

    renderHeader();
    renderFooter();

    let html = '';
    switch (state.page) {
      case 'main': html = renderMainMenu(); break;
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
    if (state.page === 'cabinLighting') {
      syncLightingScrollThumb();
      const listEl = document.getElementById('lighting-scene-list');
      if (listEl) {
        listEl.addEventListener('scroll', () => {
          state.lightingScrollTop = listEl.scrollTop;
          syncLightingScrollThumb();
        });
      }
    }
    renderModalLayer();
    renderBlankOverlay();
    renderInstructor();
  }

  function renderInstructor() {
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
    const target = e.target.closest('button, [data-scene-idx], [data-disabled-idx]');
    if (!target) return;
    if (state.lockoutSeconds > 0 && !target.classList.contains('lockout-keep')) return;
    if (target.disabled) return;
    playTouchBeep();

    if (target.dataset.nav) {
      state.page = target.dataset.nav;
      addLog(`进入页面 ${state.page}`);
      render();
      return;
    }
    if (target.dataset.action === 'toggle-override') {
      state.panelOverride = !state.panelOverride;
      addLog(`PANEL OVERRIDE ${state.panelOverride ? '开启' : '关闭'}`);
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
      state.page = 'wasteTank';
      render();
      return;
    }
    if (target.dataset.areaPrev || target.dataset.areaNext) {
      const dir = target.dataset.areaPrev ? -1 : 1;
      const key = target.dataset.areaPrev || target.dataset.areaNext;
      if (key === 'lighting') state.lightingAreaId = cycleArea(state.lightingAreaId, getAreaList(ACTIVE_CONFIG.lightingAreas, ACTIVE_CONFIG.overrideLightingArea), dir);
      else if (key === 'entry') state.entryAreaId = cycleArea(state.entryAreaId, getAreaList(ACTIVE_CONFIG.entryAreas, ACTIVE_CONFIG.overrideEntryArea), dir);
      else if (key === 'reading') state.readingAreaId = cycleArea(state.readingAreaId, getAreaList(ACTIVE_CONFIG.readingAreas, ACTIVE_CONFIG.overrideReadingArea), dir);
      else if (key === 'service') state.serviceAreaId = cycleArea(state.serviceAreaId, getAreaList(ACTIVE_CONFIG.serviceAreas, ACTIVE_CONFIG.overrideServiceArea), dir);
      else if (key === 'chime') state.chimeAreaId = cycleArea(state.chimeAreaId, getAreaList(ACTIVE_CONFIG.serviceAreas, ACTIVE_CONFIG.overrideChimeArea), dir);
      else if (key === 'pa') state.paAreaId = cycleArea(state.paAreaId, getAreaList(ACTIVE_CONFIG.serviceAreas, ACTIVE_CONFIG.overridePaArea), dir);
      else if (key === 'temp') state.tempZoneIdx = (state.tempZoneIdx + dir + state.tempZones.length) % state.tempZones.length;
      render();
      return;
    }
    if (target.dataset.sceneIdx !== undefined) {
      const idx = parseInt(target.dataset.sceneIdx, 10);
      state.selectedSceneIdx = state.selectedSceneIdx === idx ? -1 : idx;
      render();
      return;
    }
    if (target.dataset.scrollDir) {
      const dir = parseInt(target.dataset.scrollDir, 10);
      const listEl = document.getElementById('lighting-scene-list');
      if (listEl) {
        state.lightingScrollTop = Math.max(0, Math.min(listEl.scrollHeight - listEl.clientHeight, listEl.scrollTop + dir * 48));
        listEl.scrollTop = state.lightingScrollTop;
        syncLightingScrollThumb();
      }
      return;
    }
    if (target.dataset.action === 'scene-start' && state.selectedSceneIdx >= 0) {
      const s = LIGHTING_SCENES[state.selectedSceneIdx];
      const applyTo = state.lightingAreaId === 'fwd' ? ['fwd'] : state.lightingAreaId === 'aft' ? ['aft'] : ['fwd', 'aft'];
      applyTo.forEach((zKey) => { state.zoneScenes[zKey] = { scene: s.name, remaining: s.sec, running: true, held: false }; });
      addLog(`启动灯光情景 ${s.name} (${state.lightingAreaId})`);
      render();
      return;
    }
    if (target.dataset.action === 'scene-hold') {
      const applyTo = state.lightingAreaId === 'fwd' ? ['fwd'] : state.lightingAreaId === 'aft' ? ['aft'] : ['fwd', 'aft'];
      applyTo.forEach((zKey) => { if (state.zoneScenes[zKey].running) { state.zoneScenes[zKey].running = false; state.zoneScenes[zKey].held = true; } });
      render();
      return;
    }
    if (target.dataset.action === 'scene-resume') {
      const applyTo = state.lightingAreaId === 'fwd' ? ['fwd'] : state.lightingAreaId === 'aft' ? ['aft'] : ['fwd', 'aft'];
      applyTo.forEach((zKey) => { if (state.zoneScenes[zKey].held) { state.zoneScenes[zKey].running = true; state.zoneScenes[zKey].held = false; } });
      render();
      return;
    }
    if (target.dataset.entryLevel) {
      state.entryStates[state.entryAreaId] = target.dataset.entryLevel;
      addLog(`入口/过道灯 ${state.entryAreaId} -> ${target.dataset.entryLevel}`);
      render();
      return;
    }
    if (target.dataset.readingAction) {
      const act = target.dataset.readingAction;
      if (act === 'ON' || act === 'OFF') {
        state.readingMomentary = act;
        addLog(`阅读灯 ${state.readingAreaId} -> ${act}`);
        render();
        if (readingFlashTimer) clearTimeout(readingFlashTimer);
        readingFlashTimer = setTimeout(() => {
          state.readingMomentary = null;
          if (state.page === 'readingLights') render();
        }, 300);
      }
      return;
    }
    if (target.dataset.action === 'service-area-reset') {
      state.seatCalls = state.seatCalls.filter((s) => !isSeatInArea(s, state.serviceAreaId));
      addLog(`清除 ${state.serviceAreaId} 区域座椅呼叫`);
      render();
      return;
    }
    if (target.dataset.areaChime) {
      const enable = target.dataset.areaChime === 'enable';
      if (state.chimeAreaId === 'fwd') state.areaChimes.fwd = enable;
      else if (state.chimeAreaId === 'aft') state.areaChimes.aft = enable;
      else { state.areaChimes.fwd = enable; state.areaChimes.aft = enable; }
      addLog(`区域提示音 ${state.chimeAreaId} -> ${enable ? 'ENABLE' : 'DISABLE'}`);
      render();
      return;
    }
    if (target.dataset.rowDigit !== undefined) {
      if (state.seatChimeRow.length < 2) {
        state.seatChimeRow += target.dataset.rowDigit;
        state.seatChimeSeats = [];
        render();
      }
      return;
    }
    if (target.dataset.seatLetter) {
      if (!state.seatChimeRow) {
        pushModal({ title: 'ENTRY OUT OF SEQUENCE', body: 'Select Row Before Seats', isWarn: true });
        return;
      }
      const l = target.dataset.seatLetter;
      const idx = state.seatChimeSeats.indexOf(l);
      if (idx >= 0) state.seatChimeSeats.splice(idx, 1);
      else state.seatChimeSeats.push(l);
      render();
      return;
    }
    if (target.dataset.disabledIdx !== undefined) {
      const idx = parseInt(target.dataset.disabledIdx, 10);
      state.selectedDisabledIdx = idx;
      const item = state.disabledChimes[idx];
      if (item) {
        const parts = item.split(' ');
        state.seatChimeRow = parts[0] || '';
        state.seatChimeSeats = parts[1] ? parts[1].split('') : [];
      }
      render();
      return;
    }
    if (target.dataset.action === 'seat-clear') {
      state.seatChimeRow = '';
      state.seatChimeSeats = [];
      state.selectedDisabledIdx = -1;
      render();
      return;
    }
    if (target.dataset.action === 'seat-disable' || target.dataset.action === 'seat-enable') {
      const isDisable = target.dataset.action === 'seat-disable';
      const row = parseInt(state.seatChimeRow, 10);
      if (!state.seatChimeRow || Number.isNaN(row)) {
        pushModal({ title: 'NOT A VALID ENTRY', body: 'Row Number/Seat Does NOT Exist', isWarn: true });
        return;
      }
      if (isFlightCrewOrBizRow(row)) {
        pushModal({ title: 'NOT A VALID ENTRY', body: 'Row NOT Controlled By This Panel', isWarn: true });
        return;
      }
      const validSeats = getValidSeatsForRow(row);
      if (!validSeats || state.seatChimeSeats.some((s) => !validSeats.includes(s))) {
        pushModal({ title: 'NOT A VALID ENTRY', body: 'Row Number/Seat Does NOT Exist', isWarn: true });
        return;
      }
      const seatsToApply = state.seatChimeSeats.length ? [...state.seatChimeSeats].sort((a, b) => SEAT_SLOTS.indexOf(a) - SEAT_SLOTS.indexOf(b)) : [...validSeats];
      if (isDisable) {
        const entry = `${row} ${seatsToApply.join('')}`;
        if (!state.disabledChimes.includes(entry)) state.disabledChimes.push(entry);
        addLog(`禁用座椅提示音 ${entry}`);
      } else {
        state.disabledChimes = state.disabledChimes.filter((item) => {
          const [rStr, sStr = ''] = item.split(' ');
          if (parseInt(rStr, 10) !== row) return true;
          return sStr.split('').filter((ch) => !seatsToApply.includes(ch)).length > 0;
        });
        addLog(`恢复座椅提示音 ${row} ${seatsToApply.join('')}`);
      }
      state.seatChimeRow = '';
      state.seatChimeSeats = [];
      state.selectedDisabledIdx = -1;
      render();
      return;
    }
    if (target.dataset.tempDelta) {
      const delta = parseInt(target.dataset.tempDelta, 10);
      const z = state.tempZones[state.tempZoneIdx];
      const minC = Math.max(18, z.masterC - 6);
      const maxC = Math.min(29, z.masterC + 6);
      z.targetC = Math.max(minC, Math.min(maxC, z.targetC + delta));
      addLog(`调温 ${z.name} -> ${z.targetC}°C`);
      render();
      return;
    }
    if (target.dataset.action === 'temp-reset') {
      const z = state.tempZones[state.tempZoneIdx];
      z.targetC = z.masterC;
      addLog(`重置温区 ${z.name} -> ${z.masterC}°C`);
      render();
      return;
    }
    if (target.dataset.paDelta) {
      const delta = parseInt(target.dataset.paDelta, 10);
      const clamp = (v) => Math.max(0, Math.min(16, v + delta));
      if (state.paAreaId === 'fwd') state.paVolume.fwd = clamp(state.paVolume.fwd);
      else if (state.paAreaId === 'aft') state.paVolume.aft = clamp(state.paVolume.aft);
      else { state.paVolume.fwd = clamp(state.paVolume.fwd); state.paVolume.aft = clamp(state.paVolume.aft); }
      render();
      return;
    }
    if (target.dataset.action === 'pa-reset') {
      if (state.paAreaId === 'fwd') state.paVolume.fwd = 0;
      else if (state.paAreaId === 'aft') state.paVolume.aft = 0;
      else { state.paVolume.fwd = 0; state.paVolume.aft = 0; }
      addLog(`PA 音量归零 (${state.paAreaId})`);
      render();
      return;
    }
    if (target.dataset.dimDelta) {
      state.brightnessLevel = Math.max(1, Math.min(5, state.brightnessLevel + parseInt(target.dataset.dimDelta, 10)));
      render();
      return;
    }
    if (target.dataset.action === 'start-lockout') {
      if (state.lockoutSeconds > 0) return;
      state.lockoutSeconds = 30;
      addLog('启动 PANEL LOCKOUT 30秒清洁锁屏');
      render();
      if (lockoutTimer) clearInterval(lockoutTimer);
      lockoutTimer = setInterval(() => {
        state.lockoutSeconds -= 1;
        if (state.lockoutSeconds <= 0) {
          state.lockoutSeconds = 0;
          clearInterval(lockoutTimer);
          lockoutTimer = null;
        }
        render();
      }, 1000);
    }
  }

  function initStaticShell() {
    if (el.louvers) {
      el.louvers.innerHTML = Array.from({ length: 38 }, () => '<span class="bezel-louver"></span>').join('');
    }
    if (el.quickNavGrid) {
      const navs = [
        ['main', '主菜单'], ['cabinLighting', '客舱灯光'], ['entryLights', '入口过道灯'],
        ['readingLights', '阅读灯'], ['serviceCall', '呼叫状态'], ['seatChime', '座椅消音'],
        ['cabinTemp', '客舱温度'], ['wasteTank', '污水箱'], ['potableWater', '清水箱'],
        ['pa', 'PA 广播'], ['doorStatus', '舱门状态'], ['displayControls', '显示控制'],
      ];
      el.quickNavGrid.innerHTML = navs.map(([id, label]) => `<button class="quick-nav-btn" type="button" data-inst-nav="${id}">${label}</button>`).join('');
      el.quickNavGrid.addEventListener('click', (e) => {
        const b = e.target.closest('[data-inst-nav]');
        if (!b) return;
        state.isBlanked = false;
        state.page = b.dataset.instNav;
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
    if (el.btnInject74c) el.btnInject74c.addEventListener('click', () => { if (!state.seatCalls.includes('74C')) state.seatCalls.push('74C'); render(); });
    if (el.btnInject35a) el.btnInject35a.addEventListener('click', () => { if (!state.seatCalls.includes('35A')) state.seatCalls.push('35A'); render(); });
    if (el.btnInjectLav) el.btnInjectLav.addEventListener('click', () => { if (!state.lavCalls.includes('LAV 5A-1L')) state.lavCalls.push('LAV 5A-1L'); render(); });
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
        state.lockoutSeconds = 0;
        if (lockoutTimer) { clearInterval(lockoutTimer); lockoutTimer = null; }
        render();
      });
    }
    if (el.btnClearLog) el.btnClearLog.addEventListener('click', () => { state.logs = []; renderInstructor(); });

    setInterval(() => {
      let changed = false;
      ['fwd', 'aft'].forEach((k) => {
        const z = state.zoneScenes[k];
        if (z.running && z.remaining > 0) {
          z.remaining -= 1;
          changed = true;
          if (z.remaining <= 0) { z.remaining = 0; z.running = false; }
        }
      });
      if (changed && state.page === 'cabinLighting') render();
    }, 1000);

    setInterval(() => {
      let changed = false;
      state.tempZones.forEach((z) => {
        if (Math.abs(z.actualC - z.targetC) > 0.05) {
          z.actualC += z.actualC < z.targetC ? 0.5 : -0.5;
          changed = true;
        }
      });
      if (changed && state.page === 'cabinTemp') render();
    }, 1500);
  }

  initStaticShell();
  resetBlankTimer();
  render();
})();
