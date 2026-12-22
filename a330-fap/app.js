(() => {
  'use strict';

  // ==================== 全局状态 ====================
  const DEFAULT_TEMPS = {
    'SR 6-10': 25.5,
    'SR 11-25': 25.5,
    'SR 26-36': 25.5,
    'SR 37-43': 24.5,
    'SR 61-69': 26.0,
    'SR 70-78': 26.0,
  };

  const TEMP_ZONES = [
    { id: 'SR 6-10', title: 'SR6-10', btnLabel: ['SR', '6-10'], side: 'left', top: 21.6 },
    { id: 'SR 11-25', title: 'SR11-25', btnLabel: ['SR', '11-25'], side: 'right', top: 32.0 },
    { id: 'SR 26-36', title: 'SR26-36', btnLabel: ['SR', '26-36'], side: 'left', top: 42.3 },
    { id: 'SR 37-43', title: 'SR37-43', btnLabel: ['SR', '37-43'], side: 'right', top: 52.6 },
    { id: 'SR 61-69', title: 'SR61-69', btnLabel: ['SR', '61-69'], side: 'left', top: 62.9 },
    { id: 'SR 70-78', title: 'SR70-78', btnLabel: ['SR', '70-78'], side: 'right', top: 73.3 },
  ];

  const DOOR_DEFS = [
    { id: '1L', side: 'L', y: 85, h: 28, x: 29.7, tilt: 8.2 },
    { id: '1R', side: 'R', y: 85, h: 28, x: 83.8, tilt: -8.2 },
    { id: '2L', side: 'L', y: 248, h: 34, x: 23.75, tilt: 0 },
    { id: '2R', side: 'R', y: 248, h: 34, x: 89.75, tilt: 0 },
    { id: '3L', side: 'L', y: 462, h: 34, x: 23.75, tilt: 0 },
    { id: '3R', side: 'R', y: 462, h: 34, x: 89.75, tilt: 0 },
    { id: '4L', side: 'L', y: 594, h: 28, x: 29.25, tilt: -6.1 },
    { id: '4R', side: 'R', y: 594, h: 28, x: 84.25, tilt: 6.1 },
  ];

  const DOCK1_PAGES = ['audio', 'lights', 'doors', 'temp', 'water', 'smoke', 'seat', 'sysinfo'];
  const DOCK2_PAGES = ['prog', 'layout', 'level', 'swload', 'setup'];
  const PAGE_ORDER = [...DOCK1_PAGES, ...DOCK2_PAGES];

  const PAGE_LABELS = {
    status: 'CABIN STATUS',
    audio: 'AUDIO',
    lights: 'CABIN LIGHTING',
    doors: 'DOORS / SLIDES',
    temp: 'CABIN TEMPERATURE',
    water: 'WATER / WASTE',
    smoke: 'SMOKE DETECTION',
    seat: 'SEAT SETTINGS',
    sysinfo: 'SYSTEM INFO',
    prog: 'CABIN PROGRAMMING',
    layout: 'LAYOUT SELECTION',
    level: 'LEVEL ADJUSTMENT',
    swload: 'SOFTWARE LOADING',
    setup: 'FAP SET-UP',
  };

  const PAGE_SUBTITLES = {
    prog: 'ACTIVE LAYOUT: 1 MODIFIED - COUNT 003',
    level: 'ACTIVE LAYOUT: 1 MODIFIED - COUNT 003',
    swload: 'CIDS SOFTWARE CONFIGURATION',
  };

  const DOCK_SLOTS = {
    1: [
      { type: 'arrow', action: 'prev' },
      { type: 'page', page: 'audio', lines: ['Audio'] },
      { type: 'page', page: 'lights', lines: ['Lights'] },
      { type: 'page', page: 'doors', lines: ['Doors/', 'Slides'] },
      { type: 'page', page: 'temp', lines: ['Temp.'] },
      { type: 'page', page: 'water', lines: ['Water/', 'Waste'] },
      { type: 'page', page: 'smoke', lines: ['Smoke', 'Detect.'] },
      { type: 'page', page: 'seat', lines: ['Seat', 'Setting'] },
      { type: 'blank' },
      { type: 'page', page: 'sysinfo', lines: ['System', 'Info'] },
      { type: 'arrow', action: 'next' },
    ],
    2: [
      { type: 'arrow', action: 'prev' },
      { type: 'page', page: 'prog', lines: ['Cabin', 'Prog.'] },
      { type: 'page', page: 'layout', lines: ['Layout', 'Select'] },
      { type: 'page', page: 'level', lines: ['Level', 'Adjust'] },
      { type: 'blank' },
      { type: 'blank' },
      { type: 'blank' },
      { type: 'blank' },
      { type: 'page', page: 'swload', lines: ['SW', 'Load.'] },
      { type: 'page', page: 'setup', lines: ['FAP', 'Set-up'] },
      { type: 'arrow', action: 'next' },
    ],
  };

  const state = {
    page: 'status',
    dockPage: 1,
    screenOff: false,
    lockSeconds: 0,
    coverOpen: false,
    soundEnabled: true,
    cabinReady: false,
    selectedTempZone: null,
    temps: { ...DEFAULT_TEMPS },
    actualTemps: { ...DEFAULT_TEMPS },
    lights: {
      mainOn: true,
      aisle: true,
      wdo: true,
      rlOn: false,
      entry1: 'BRT',
      entry2: 'DIM 1',
      entry4: 'DIM 1',
      bc: 'DIM 1',
      yc: 'DIM 1',
    },
    doorsOpen: {
      '1L': false,
      '1R': false,
      '2L': false,
      '2R': false,
      '3L': false,
      '3R': false,
      '4L': false,
      '4R': false,
    },
    water: {
      potablePct: 25,
      wasteLPct: 8,
      wasteRPct: 8,
      preSelectPct: 100,
    },
    seat: {
      paxCall: false,
      readingLight: false,
      chimeInhibit: false,
    },
    momentary: {
      waterPreSelect: false,
      rlOff: false,
      callReset: false,
      setupDefault: false,
      setupSave: false,
      swLoadBtn: false,
      camRemove: false,
      obrmRemove: false,
    },
    sysInfoTab: 'cids',
    layoutView: 'CIDS',
    audio: {
      bgmOn: false,
      bgmVol: 50,
      bgmChan: 1,
      pramSelect: '',
      pramMemo: [],
      pramSelectedIdx: 0,
      pramOnAnnounce: '',
      pramMode: 'stop',
    },
    swLoading: {
      stage: 'ready',
      progress: 0,
    },
    setup: {
      brightness: 80,
      loudspeaker: 25,
      headphone: 30,
      touchClick: true,
      camInSlot: 'Z053H0045250',
      obrmInSlot: 'Z063H000065B',
    },
    keypad: {
      prog: { code: '', unlocked: false, error: false },
      layout: { code: '', unlocked: false, error: false },
      level: { code: '', unlocked: false, error: false },
    },
    hardkeys: {
      emer: false,
      pedPower: true,
      lightsMain: false,
      lavMaint: false,
    },
    faults: {
      smoke: false,
      evac: false,
    },
  };

  // ==================== DOM 引用 ====================
  const el = {
    lcdSurface: document.getElementById('lcd-surface'),
    lcdTitle: document.getElementById('lcd-title'),
    lcdSubtitle: document.getElementById('lcd-subtitle'),
    lcdContent: document.getElementById('lcd-content'),
    btnCaut: document.getElementById('btn-caut'),
    btnScreenOff: document.getElementById('btn-screen-off'),
    btnCabinReady: document.getElementById('btn-cabin-ready'),
    btnCabinStatus: document.getElementById('btn-cabin-status'),
    dockButtons: document.getElementById('dock-buttons'),
    dockProgressFill: document.getElementById('dock-progress-fill'),
    lcdAlertBanner: document.getElementById('lcd-alert-banner'),
    lcdToast: document.getElementById('lcd-toast'),
    screenOffMask: document.getElementById('screen-off-mask'),
    screenLockMask: document.getElementById('screen-lock-mask'),
    lockSeconds: document.getElementById('lock-seconds'),
    lockProgressFill: document.getElementById('lock-progress-fill'),
    coverClosedTrigger: document.getElementById('cover-closed-trigger'),
    coverCloseBar: document.getElementById('cover-close-bar'),
    hardkeyBay: document.getElementById('hardkey-bay'),
    btnSound: document.getElementById('btn-sound'),
    btnInstructor: document.getElementById('btn-instructor'),
    drawer: document.getElementById('instructor-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    quickNavGrid: document.getElementById('quick-nav-grid'),
    faultSmoke: document.getElementById('fault-smoke'),
    faultDoor2l: document.getElementById('fault-door2l'),
    faultEvac: document.getElementById('fault-evac'),
    faultClearAll: document.getElementById('fault-clear-all'),
    badgeSmoke: document.getElementById('badge-smoke'),
    badgeDoor2l: document.getElementById('badge-door2l'),
    badgeEvac: document.getElementById('badge-evac'),
    actionLog: document.getElementById('action-log'),
    btnClearLog: document.getElementById('btn-clear-log'),
    evacAudioName: document.getElementById('evac-audio-name'),
    evacAudioInput: document.getElementById('evac-audio-input'),
    evacAudioReset: document.getElementById('evac-audio-reset'),
  };

  // ==================== Web Audio & 无缝循环 EVAC 音频 ====================
  let audioCtx = null;
  let alarmInterval = null;
  let toastTimer = null;
  let lockInterval = null;
  let swLoadTimer = null;
  let evacRawBytes = null;
  let evacAudioBuffer = null;
  let evacSourceNode = null;
  let evacHasCustomAudio = false;
  let evacAudioLabel = '内置空客高频蜂鸣音';
  let evacLoadToken = 0;
  let evacStarting = false;

  function volumeScale() {
    return Math.max(0.25, state.setup.loudspeaker / 25);
  }

  function applyLcdBrightness() {
    const b = 0.72 + (state.setup.brightness / 100) * 0.35;
    if (el.lcdSurface) {
      el.lcdSurface.style.setProperty('--lcd-brightness', b.toFixed(3));
    }
  }

  function updateEvacAudioUI() {
    if (el.evacAudioName) el.evacAudioName.textContent = evacAudioLabel;
    if (el.evacAudioReset) el.evacAudioReset.classList.toggle('hidden', !evacHasCustomAudio);
  }

  function stopCustomEvacAudio() {
    evacStarting = false;
    if (evacSourceNode) {
      try {
        evacSourceNode.stop();
        evacSourceNode.disconnect();
      } catch (_) {}
      evacSourceNode = null;
    }
  }

  async function startCustomEvacAudio() {
    if (!evacHasCustomAudio || !state.faults.evac || !state.soundEnabled || evacSourceNode || evacStarting) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const token = evacLoadToken;
    evacStarting = true;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (!evacAudioBuffer && evacRawBytes) {
        try {
          evacAudioBuffer = await ctx.decodeAudioData(evacRawBytes.slice(0));
        } catch (_) {
          return;
        }
      }
      if (token !== evacLoadToken || !evacAudioBuffer || !state.faults.evac || !state.soundEnabled || evacSourceNode) return;
      const src = ctx.createBufferSource();
      src.buffer = evacAudioBuffer;
      src.loop = true;
      src.loopStart = 0;
      src.loopEnd = evacAudioBuffer.duration;
      src.onended = () => {
        if (evacSourceNode === src) evacSourceNode = null;
      };
      src.connect(ctx.destination);
      src.start(0);
      evacSourceNode = src;
    } finally {
      evacStarting = false;
    }
  }

  function setCustomEvacBytes(arrayBuffer, label) {
    stopCustomEvacAudio();
    evacLoadToken += 1;
    evacRawBytes = arrayBuffer;
    evacAudioBuffer = null;
    evacHasCustomAudio = Boolean(arrayBuffer);
    evacAudioLabel = label;
    updateEvacAudioUI();
    syncAlarmLoop();
  }

  function probeDefaultEvacAudio() {
    const tryLoadUrl = (url) =>
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => {
          if (buf && !evacHasCustomAudio) {
            setCustomEvacBytes(buf, url);
            return true;
          }
          return false;
        })
        .catch(() => false);

    tryLoadUrl('./assets/evac.wav?v=48937144').then((loaded) => {
      if (loaded || evacHasCustomAudio) return;
      fetch('/api/has-evac-audio')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.exists && data.url && !evacHasCustomAudio) {
            return tryLoadUrl(data.url);
          }
          return false;
        })
        .catch(() => {});
    });
  }

  function ensureAudio() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.min(0.3, gainVal * volumeScale()), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTouchBeep() {
    if (!state.setup.touchClick) return;
    playTone(960, 0.045, 'sine', 0.06);
  }
  function playHardkeyClick() {
    playTone(210, 0.055, 'triangle', 0.12);
    playTone(110, 0.045, 'sine', 0.09, 0.015);
  }
  function playMechanicalSnap(ctx, startTime, freq, q, duration, gainPeak) {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.pow(1 - i / sampleCount, 2.6);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = ctx.createGain();
    const scaled = gainPeak * (typeof volumeScale === 'function' ? volumeScale() : 1);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(scaled, startTime + 0.0015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.005);
  }

  function playEmerMechanicalClick() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    // “卡”——物理按键压下微动弹片触发瞬态声
    playMechanicalSnap(ctx, now, 2200, 1.2, 0.016, 0.42);
    playMechanicalSnap(ctx, now, 480, 1.5, 0.022, 0.28);
    // “塔”——约 38ms 后机械锁扣落位/回弹瞬态声
    playMechanicalSnap(ctx, now + 0.038, 3100, 1.4, 0.014, 0.34);
    playMechanicalSnap(ctx, now + 0.038, 680, 1.6, 0.018, 0.22);
  }
  function playCoverFlip() {
    playTone(340, 0.05, 'triangle', 0.08);
    playTone(520, 0.04, 'sine', 0.05, 0.03);
  }
  function playCabinChime() {
    playTone(880, 0.24, 'sine', 0.09, 0);
    playTone(659.25, 0.34, 'sine', 0.09, 0.22);
  }
  function playEvacPulse() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2900, now);
    filter.Q.setValueAtTime(2.2, now);

    const osc1 = ctx.createOscillator();
    osc1.type = 'square';
    osc1.frequency.setValueAtTime(2860, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(2910, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
    gain.gain.setValueAtTime(0.09, now + 0.48);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.52);
    osc2.stop(now + 0.52);
  }
  function playSmokePulse() {
    playTone(1760, 0.12, 'square', 0.04, 0);
    playTone(1760, 0.12, 'square', 0.04, 0.18);
    playTone(1760, 0.12, 'square', 0.04, 0.36);
  }

  function syncAlarmLoop() {
    if (alarmInterval) {
      clearInterval(alarmInterval);
      alarmInterval = null;
    }
    if (!state.soundEnabled) {
      stopCustomEvacAudio();
      return;
    }
    if (state.faults.evac && evacHasCustomAudio) {
      if (!evacSourceNode) startCustomEvacAudio();
    } else {
      stopCustomEvacAudio();
    }
    const useSynthEvac = state.faults.evac && !evacHasCustomAudio;
    if (useSynthEvac || state.faults.smoke) {
      const tick = () => {
        if (!state.soundEnabled) return;
        if (state.faults.evac && !evacHasCustomAudio) playEvacPulse();
        else if (state.faults.smoke) playSmokePulse();
      };
      tick();
      alarmInterval = setInterval(tick, useSynthEvac ? 600 : 2100);
    }
  }

  // ==================== 日志 & 状态辅助 ====================
  function hasAnyDoorOpen() {
    return Object.values(state.doorsOpen).some(Boolean);
  }

  function hasAnyFault() {
    return state.faults.smoke || state.faults.evac || hasAnyDoorOpen();
  }

  function logAction(msg) {
    if (!el.actionLog) return;
    const t = new Date().toTimeString().slice(0, 8);
    const li = document.createElement('li');
    li.innerHTML = `<span class="log-time">[${t}]</span>${msg}`;
    el.actionLog.prepend(li);
    while (el.actionLog.children.length > 60) {
      el.actionLog.removeChild(el.actionLog.lastChild);
    }
  }

  function showToast(msg, ms = 2200) {
    el.lcdToast.textContent = msg;
    el.lcdToast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.lcdToast.classList.add('hidden');
    }, ms);
  }

  const MOMENTARY_FLASH_MS = 220;
  const momentaryTimers = {};

  function clearMomentaryFlash(key) {
    if (momentaryTimers[key]) {
      clearTimeout(momentaryTimers[key]);
      delete momentaryTimers[key];
    }
    state.momentary[key] = false;
    const btn = el.lcdContent.querySelector(`[data-momentary="${key}"]`);
    if (btn) btn.classList.remove('active-green');
  }

  function triggerMomentaryFlash(key, ms = MOMENTARY_FLASH_MS) {
    if (momentaryTimers[key]) {
      clearTimeout(momentaryTimers[key]);
    }
    state.momentary[key] = true;
    const btn = el.lcdContent.querySelector(`[data-momentary="${key}"]`);
    if (btn) btn.classList.add('active-green');
    momentaryTimers[key] = setTimeout(() => {
      delete momentaryTimers[key];
      state.momentary[key] = false;
      const curBtn = el.lcdContent.querySelector(`[data-momentary="${key}"]`);
      if (curBtn) curBtn.classList.remove('active-green');
    }, ms);
  }

  // ==================== SVG 矢量图形生成器（1:1 复刻 A330 机身/温度计/水箱） ====================
  function lightColor(level) {
    if (!state.lights.mainOn || !level) return '#6c7582';
    switch (level) {
      case 'BRT': return '#fff619';
      case 'DIM 1': return '#dfd608';
      case 'DIM 2': return '#b3ac28';
      case 'Night': return '#8a842e';
      default: return '#6c7582';
    }
  }

  function lightTextColor() {
    return '#1b2028';
  }

  function buildFuselageSvg({ mode, showDoorLabels = false }) {
    const vb = showDoorLabels ? '0 0 180 680' : '0 0 120 680';
    const ox = showDoorLabels ? 30 : 0;

    let overlay = '';

    if (mode === 'lights') {
      const cE1 = lightColor(state.lights.entry1);
      const cBC = lightColor(state.lights.bc);
      const cE2 = lightColor(state.lights.entry2);
      const cYC = lightColor(state.lights.yc);
      const cE4 = lightColor(state.lights.entry4);
      overlay = `
        <rect x="${ox + 35}" y="114" width="50" height="14" fill="${cE1}" stroke="#353e49" stroke-width="1.2"/>
        <rect x="${ox + 39}" y="133" width="42" height="123" fill="${cBC}" stroke="#353e49" stroke-width="1.2"/>
        <text x="${ox + 60}" y="152" text-anchor="middle" font-size="13" font-family="Arial,sans-serif" fill="${lightTextColor(state.lights.bc)}">B/C</text>
        <rect x="${ox + 35}" y="261" width="50" height="15" fill="${cE2}" stroke="#353e49" stroke-width="1.2"/>
        <rect x="${ox + 39}" y="281" width="42" height="292" fill="${cYC}" stroke="#353e49" stroke-width="1.2"/>
        <text x="${ox + 60}" y="300" text-anchor="middle" font-size="13" font-family="Arial,sans-serif" fill="${lightTextColor(state.lights.yc)}">Y/C</text>
        <rect x="${ox + 35}" y="578" width="50" height="14" fill="${cE4}" stroke="#353e49" stroke-width="1.2"/>
      `;
    } else if (mode === 'doors') {
      overlay = DOOR_DEFS.map((d) => {
        const isOpen = state.doorsOpen[d.id];
        const fill = isOpen ? '#ff2317' : '#77e800';
        const stroke = isOpen ? '#6b0000' : '#254d00';
        const labelX = d.side === 'L' ? ox + 8 : ox + 112;
        const anchor = d.side === 'L' ? 'end' : 'start';
        const transform = d.tilt ? ` transform="rotate(${d.tilt} ${ox + d.x + 3.25} ${d.y + d.h / 2})"` : '';
        return `
          <g>
            <rect x="${ox + d.x}" y="${d.y}" width="6.5" height="${d.h}" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="1.2"${transform}/>
            ${showDoorLabels ? `<text x="${labelX}" y="${d.y + d.h / 2 + 4.5}" text-anchor="${anchor}" font-size="13.5" font-weight="600" fill="#ffffff">${d.id}</text>` : ''}
          </g>
        `;
      }).join('');
    } else if (mode === 'temp') {
      const ys = [96, 180, 264, 348, 432, 516];
      overlay = TEMP_ZONES.map((z, idx) => {
        const val = formatHalfTemp(state.actualTemps[z.id]);
        const selected = state.page === 'temp' && state.selectedTempZone === z.id;
        return `
          <rect x="${ox + 36}" y="${ys[idx]}" width="48" height="69" fill="#54e0ff" stroke="${selected ? '#79ee00' : '#3a8ea6'}" stroke-width="${selected ? '2.4' : '1'}"/>
          <text data-fuselage-temp="${z.id}" x="${ox + 60}" y="${ys[idx] + 39}" text-anchor="middle" font-size="14" font-weight="500" fill="#132b3a">${val}</text>
        `;
      }).join('') + `
        <text x="${ox + 60}" y="636" text-anchor="middle" font-size="13.5" fill="#465260">°C</text>
      `;
    } else if (mode === 'water' || mode === 'smoke') {
      const lavs = [
        [33, 128], [80, 290],
        [33, 476], [47, 476], [62, 476], [76, 476],
        [33, 578], [76, 578],
      ];
      overlay = lavs.map(([lx, ly]) =>
        `<rect x="${ox + lx}" y="${ly}" width="11" height="11" fill="#ebe9de" stroke="#5c6570" stroke-width="1"/>`
      ).join('');
      if (mode === 'smoke' && state.faults.smoke) {
        overlay += `
          <rect x="${ox + 28}" y="564" width="64" height="36" rx="4" fill="#ff2418" stroke="#fff3cd" stroke-width="2">
            <animate attributeName="opacity" values="1;0.4;1" dur="0.7s" repeatCount="indefinite"/>
          </rect>
          <text x="${ox + 60}" y="587" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">SMOKE</text>
        `;
      }
    } else if (mode === 'audio') {
      const barX = ox + 44;
      const barY = 240;
      const barW = 32;
      const barH = 88;
      const inset = 1.3;
      const innerH = barH - inset * 2;
      const fillH = state.audio.bgmOn ? (state.audio.bgmVol / 100) * innerH : 0;
      const fillY = barY + inset + innerH - fillH;
      const dividers = Array.from({ length: 9 }, (_, i) => {
        const y = (barY + ((i + 1) * barH) / 10).toFixed(2);
        return `<line x1="${barX}" y1="${y}" x2="${barX + barW}" y2="${y}" stroke="#7b8794" stroke-width="0.9"/>`;
      }).join('');
      const chanText = state.audio.bgmOn ? state.audio.bgmChan : 'OFF';
      overlay = `
        <text x="${ox + 60}" y="162" text-anchor="middle" font-size="13" font-weight="600" font-family="Arial,sans-serif" fill="#ffffff">BGM</text>
        <rect x="${ox + 36}" y="174" width="48" height="34" fill="#dceee6" stroke="#3c5060" stroke-width="1.3"/>
        <text x="${ox + 60}" y="196" text-anchor="middle" font-size="14" font-weight="700" font-family="Arial,sans-serif" fill="#14222c">${chanText}</text>
        <text x="${ox + 60}" y="228" text-anchor="middle" font-size="11.5" font-family="Arial,sans-serif" fill="#ffffff">CHAN.</text>
        <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="#e8ece6" stroke="#3c5060" stroke-width="1.3"/>
        ${fillH > 0 ? `<rect x="${barX + inset}" y="${fillY.toFixed(2)}" width="${barW - inset * 2}" height="${fillH.toFixed(2)}" fill="#2350e0"/>` : ''}
        ${dividers}
        <text x="${ox + 60}" y="346" text-anchor="middle" font-size="11.5" font-family="Arial,sans-serif" fill="#ffffff">VOL.</text>
      `;
    } else if (mode === 'prog') {
      const zoneLabel = (label, y) =>
        `<text x="${ox + 60}" y="${y}" text-anchor="middle" font-size="12" font-family="Arial,sans-serif" font-weight="600" fill="#132b3a">${label}</text>`;
      overlay = `
        <rect x="${ox + 36}" y="114" width="48" height="120" fill="#e8f1eb" stroke="#455566" stroke-width="1.2"/>
        ${zoneLabel('SR 6', 134)}
        ${zoneLabel('SR 9', 224)}
        <rect x="${ox + 36}" y="264" width="48" height="188" fill="#e8f1eb" stroke="#455566" stroke-width="1.2"/>
        ${zoneLabel('SR 31', 284)}
        ${zoneLabel('SR 46', 442)}
        <rect x="${ox + 36}" y="482" width="48" height="122" fill="#e8f1eb" stroke="#455566" stroke-width="1.2"/>
        ${zoneLabel('SR 61', 502)}
        ${zoneLabel('SR 74', 594)}
      `;
    }

    return `
      <svg viewBox="${vb}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="fuseGrad-${mode}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9ca6b4"/>
            <stop offset="22%" stop-color="#c3cbd6"/>
            <stop offset="50%" stop-color="#ced5df"/>
            <stop offset="82%" stop-color="#b4becb"/>
            <stop offset="100%" stop-color="#8d98a7"/>
          </linearGradient>
        </defs>
        ${mode !== 'doors' ? `
        <!-- 机身外侧微凸舱门翼缘 -->
        <rect x="${ox + 21}" y="255" width="7" height="22" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        <rect x="${ox + 92}" y="255" width="7" height="22" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        <rect x="${ox + 21}" y="468" width="7" height="22" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        <rect x="${ox + 92}" y="468" width="7" height="22" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        ` : ''}

        <!-- A330 主机身轮廓 -->
        <path d="M ${ox + 60} 8
                 C ${ox + 73} 20, ${ox + 87} 74, ${ox + 93} 155
                 L ${ox + 93} 526
                 C ${ox + 91} 588, ${ox + 85} 636, ${ox + 79} 666
                 L ${ox + 41} 666
                 C ${ox + 35} 636, ${ox + 29} 588, ${ox + 27} 526
                 L ${ox + 27} 155
                 C ${ox + 33} 74, ${ox + 47} 20, ${ox + 60} 8 Z"
              fill="url(#fuseGrad-${mode})" stroke="#2a333e" stroke-width="1.8"/>

        <!-- 驾驶舱 4 扇青色风挡 -->
        <path d="M ${ox + 59} 30 L ${ox + 59} 45 L ${ox + 48} 48 L ${ox + 51} 34 Z" fill="#8eedff" stroke="#293440" stroke-width="1.2"/>
        <path d="M ${ox + 61} 30 L ${ox + 69} 34 L ${ox + 72} 48 L ${ox + 61} 45 Z" fill="#8eedff" stroke="#293440" stroke-width="1.2"/>
        <path d="M ${ox + 49} 36 L ${ox + 46} 51 L ${ox + 41} 57 L ${ox + 44} 42 Z" fill="#77d8ee" stroke="#293440" stroke-width="1.2"/>
        <path d="M ${ox + 71} 36 L ${ox + 76} 42 L ${ox + 79} 57 L ${ox + 74} 51 Z" fill="#77d8ee" stroke="#293440" stroke-width="1.2"/>
        <line x1="${ox + 37}" y1="74" x2="${ox + 83}" y2="74" stroke="#2d3641" stroke-width="1.5"/>

        ${overlay}
      </svg>
    `;
  }

  // Scale 15°C (bottom y=292) to 31.5°C (top y=46)
  const tempToY = (t) => 292 - ((t - 15) / 16.5) * 246;
  const formatHalfTemp = (t) => (Math.round(t * 2) / 2).toFixed(1);
  const tempDelayTimers = {};
  const tempRampTimers = {};

  function syncLiveTempDom(zoneId) {
    const actual = state.actualTemps[zoneId];
    const actualTop = tempToY(actual);
    const displayTemp = formatHalfTemp(actual);

    if (state.page === 'temp' && state.selectedTempZone === zoneId) {
      const blueCol = document.getElementById('thermo-blue-col');
      if (blueCol) {
        blueCol.setAttribute('y', actualTop.toFixed(2));
        blueCol.setAttribute('height', (310 - actualTop).toFixed(2));
      }
      const bulbVal = document.getElementById('thermo-bulb-val');
      if (bulbVal) {
        bulbVal.textContent = `${displayTemp}°C`;
      }
    }

    el.lcdContent.querySelectorAll(`[data-fuselage-temp="${zoneId}"]`).forEach((node) => {
      node.textContent = displayTemp;
    });
  }

  function scheduleActualTempRamp(zoneId) {
    if (tempDelayTimers[zoneId]) {
      clearTimeout(tempDelayTimers[zoneId]);
      delete tempDelayTimers[zoneId];
    }
    if (tempRampTimers[zoneId]) {
      clearInterval(tempRampTimers[zoneId]);
      delete tempRampTimers[zoneId];
    }

    const target = state.temps[zoneId];
    if (Math.abs(state.actualTemps[zoneId] - target) < 0.005) {
      state.actualTemps[zoneId] = target;
      syncLiveTempDom(zoneId);
      return;
    }

    // 调完温度后先保持 2 秒，再以 0.5°C/s 平滑过渡到目标温度
    tempDelayTimers[zoneId] = setTimeout(() => {
      delete tempDelayTimers[zoneId];
      const stepPerTick = 0.025; // 50ms * 20 = 1s -> 0.5°C/s
      tempRampTimers[zoneId] = setInterval(() => {
        const curTarget = state.temps[zoneId];
        const curActual = state.actualTemps[zoneId];
        const diff = curTarget - curActual;
        if (Math.abs(diff) <= stepPerTick) {
          state.actualTemps[zoneId] = curTarget;
          syncLiveTempDom(zoneId);
          clearInterval(tempRampTimers[zoneId]);
          delete tempRampTimers[zoneId];
          return;
        }
        state.actualTemps[zoneId] = curActual + Math.sign(diff) * stepPerTick;
        syncLiveTempDom(zoneId);
      }, 50);
    }, 2000);
  }

  function buildThermometerSvg(selectedVal, actualVal) {
    const selectedY = tempToY(selectedVal);
    const actualTop = tempToY(actualVal);
    const cockpitY = tempToY(24.0);
    const ticks = [30, 28, 26, 24, 22, 20, 18, 16];

    return `
      <svg viewBox="0 0 180 390" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="glassTube" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8b95a3"/>
            <stop offset="35%" stop-color="#eef3f8"/>
            <stop offset="70%" stop-color="#b4becb"/>
            <stop offset="100%" stop-color="#7c8795"/>
          </linearGradient>
          <linearGradient id="blueCol" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#001688"/>
            <stop offset="45%" stop-color="#194fff"/>
            <stop offset="100%" stop-color="#00147a"/>
          </linearGradient>
          <radialGradient id="blueBulb" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#3a75ff"/>
            <stop offset="45%" stop-color="#0930d4"/>
            <stop offset="100%" stop-color="#020f6b"/>
          </radialGradient>
        </defs>

        <text x="52" y="34" font-size="16" font-weight="600" fill="#ffffff">°C</text>

        ${ticks.map((t) => {
          const ty = tempToY(t);
          return `
            <text x="68" y="${ty + 5}" text-anchor="end" font-size="14" font-weight="600" fill="#ffffff">${t}</text>
            <line x1="74" y1="${ty}" x2="82" y2="${ty}" stroke="#ffffff" stroke-width="1.8"/>
          `;
        }).join('')}

        <!-- 舒适区浅青色竖条 & 驾驶舱基准线 -->
        <rect x="115" y="${tempToY(27.0)}" width="14" height="${tempToY(21.0) - tempToY(27.0)}" fill="#cdeef8" stroke="#5b788a" stroke-width="1"/>
        <line x1="115" y1="${cockpitY}" x2="129" y2="${cockpitY}" stroke="#20303d" stroke-width="2"/>

        <!-- 目标温度绿色三角游标（随调节实时移动） -->
        <polygon points="122,${selectedY} 135,${selectedY - 9} 135,${selectedY + 9}" fill="#77e800" stroke="#224a00" stroke-width="1.2"/>

        <!-- 玻璃温度计管体 -->
        <rect x="90" y="26" width="18" height="282" rx="9" fill="url(#glassTube)" stroke="#4c5664" stroke-width="1.4"/>
        <!-- 蓝色液柱（客舱实际温度，调完 2 秒后平滑变化） -->
        <rect id="thermo-blue-col" x="92" y="${actualTop.toFixed(2)}" width="14" height="${(310 - actualTop).toFixed(2)}" fill="url(#blueCol)"/>
        <!-- 底部蓝色球泡 -->
        <circle cx="99" cy="334" r="32" fill="url(#blueBulb)" stroke="#9fb4d4" stroke-width="2"/>
        <text id="thermo-bulb-val" x="99" y="339" text-anchor="middle" font-size="15.5" font-weight="700" fill="#ffffff">${formatHalfTemp(actualVal)}°C</text>
      </svg>
    `;
  }

  function buildWaterTanksSvg() {
    const wPct = state.water.potablePct;
    const preY = 232 - (state.water.preSelectPct / 100) * 182;
    const waterTopY = 232 - (wPct / 100) * 182;
    const ticks = [100, 75, 50, 25, 0];

    const drawRuler = (rx, alignRight) => ticks.map((val) => {
      const y = 232 - (val / 100) * 182;
      const x1 = alignRight ? rx - 8 : rx;
      const x2 = alignRight ? rx : rx + 8;
      const tx = alignRight ? rx - 13 : rx + 13;
      const anc = alignRight ? 'end' : 'start';
      return `
        <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#ffffff" stroke-width="1.6"/>
        <text x="${tx}" y="${y + 4.5}" text-anchor="${anc}" font-size="13" font-weight="600" fill="#ffffff">${val}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 540 270" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="cylGlass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(180,192,208,0.62)"/>
            <stop offset="32%" stop-color="rgba(245,249,255,0.88)"/>
            <stop offset="68%" stop-color="rgba(210,220,232,0.58)"/>
            <stop offset="100%" stop-color="rgba(160,174,192,0.68)"/>
          </linearGradient>
          <linearGradient id="waterFillGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#1d35c8"/>
            <stop offset="45%" stop-color="#2c5aff"/>
            <stop offset="100%" stop-color="#182ea8"/>
          </linearGradient>
        </defs>

        <text x="92" y="20" text-anchor="middle" font-size="14" font-weight="600" fill="#ffffff">WASTE QUANTITY</text>
        <text x="54" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">L</text>
        <text x="118" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">%</text>
        <text x="180" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">R</text>

        <!-- Waste L -->
        <rect x="20" y="50" width="68" height="182" fill="url(#cylGlass)" stroke="#a8b4c4" stroke-width="1.2"/>
        <ellipse cx="54" cy="50" rx="34" ry="6" fill="#d8e0ea" stroke="#a8b4c4"/>
        <rect x="20" y="217" width="68" height="15" fill="rgba(120,130,145,0.65)"/>
        <ellipse cx="54" cy="232" rx="34" ry="6" fill="#8f9aa8" stroke="#c8d2de"/>

        ${drawRuler(96, false)}

        <!-- Waste R -->
        <rect x="146" y="50" width="68" height="182" fill="url(#cylGlass)" stroke="#a8b4c4" stroke-width="1.2"/>
        <ellipse cx="180" cy="50" rx="34" ry="6" fill="#d8e0ea" stroke="#a8b4c4"/>
        <rect x="146" y="217" width="68" height="15" fill="rgba(120,130,145,0.65)"/>
        <ellipse cx="180" cy="232" rx="34" ry="6" fill="#8f9aa8" stroke="#c8d2de"/>

        <!-- Water Quantity -->
        <text x="366" y="20" text-anchor="middle" font-size="14" font-weight="600" fill="#ffffff">WATER QUANTITY</text>
        <text x="278" y="42" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">%</text>
        ${drawRuler(290, true)}

        <!-- 绿色 Pre-Select 游标 -->
        <polygon id="water-preselect-arrow" points="297,${preY} 284,${preY - 6} 284,${preY + 6}" fill="#77e800" stroke="#1e4400" stroke-width="1.2"/>

        <rect x="298" y="50" width="136" height="182" fill="url(#cylGlass)" stroke="#a8b4c4" stroke-width="1.4"/>
        <ellipse cx="366" cy="50" rx="68" ry="8" fill="#dbe3ec" stroke="#b2becd"/>
        ${wPct > 0 ? `
        <rect x="298" y="${waterTopY}" width="136" height="${232 - waterTopY}" fill="url(#waterFillGrad)"/>
        <ellipse cx="366" cy="${waterTopY}" rx="68" ry="7" fill="#4b7cff" stroke="#b5ceff" stroke-width="1"/>
        ` : ''}
        <ellipse cx="366" cy="232" rx="68" ry="8" fill="#1832b5" stroke="#c5d6f0" stroke-width="1.4"/>
      </svg>
    `;
  }

  // ==================== 页面渲染 ====================
  function renderStatusPage() {
    return `
      <div class="status-columns">
        <div class="status-col" data-status-goto="lights" role="button" tabindex="0">
          <div class="status-col-title">LIGHTS</div>
          <div class="status-fuselage-wrap">${buildFuselageSvg({ mode: 'lights' })}</div>
        </div>
        <div class="status-col" data-status-goto="doors" role="button" tabindex="0">
          <div class="status-col-title">DOORS / SLIDES</div>
          <div class="status-fuselage-wrap">${buildFuselageSvg({ mode: 'doors' })}</div>
        </div>
        <div class="status-col" data-status-goto="temp" role="button" tabindex="0">
          <div class="status-col-title">TEMPERATURE</div>
          <div class="status-fuselage-wrap">${buildFuselageSvg({ mode: 'temp' })}</div>
        </div>
        <div class="status-col" data-status-goto="water" role="button" tabindex="0">
          <div class="status-col-title">WATER / WASTE</div>
          <div class="status-fuselage-wrap">${buildFuselageSvg({ mode: 'water' })}</div>
        </div>
      </div>
    `;
  }

  function renderLightsPage() {
    const mkBtn = (group, key, label = key) => {
      const active = state.lights[group] === key ? 'active-green' : '';
      return `<button class="fap-btn ${active}" data-light-group="${group}" data-light-val="${key}" type="button">${label}</button>`;
    };
    return `
      <div class="lights-top-bar">
        <button class="fap-btn lights-top-btn ${state.lights.mainOn ? 'active-green' : ''}" style="left:0%" data-light-toggle="mainOn" type="button"><span>Main</span><span>On/Off</span></button>
        <button class="fap-btn lights-top-btn ${state.lights.aisle ? 'active-green' : ''}" style="left:22.4%" data-light-toggle="aisle" type="button">AISLE</button>
        <button class="fap-btn lights-top-btn ${state.lights.wdo ? 'active-green' : ''}" style="left:33.8%" data-light-toggle="wdo" type="button">WDO</button>
        <button class="fap-btn lights-top-btn ${state.lights.rlOn ? 'active-green' : ''}" style="left:77.2%" data-light-rl="on" type="button"><span>R/L</span><span>On</span></button>
        <button class="fap-btn lights-top-btn ${state.momentary.rlOff ? 'active-green' : ''}" style="left:88.6%" data-light-rl="off" data-momentary="rlOff" type="button"><span>R/L</span><span>Off</span></button>
      </div>

      <div class="lights-fuselage-wrap">${buildFuselageSvg({ mode: 'lights' })}</div>

      <div class="fap-card lights-card" style="left:6.6%; top:16.5%; width:19%; height:12.4%;">
        <div class="fap-card-header">ENTRY 1</div>
        <div class="lights-btn-row cols-3">
          ${mkBtn('entry1', 'BRT')}${mkBtn('entry1', 'DIM 1')}${mkBtn('entry1', 'DIM 2')}
        </div>
      </div>

      <div class="fap-card lights-card" style="left:6.6%; top:33.5%; width:19%; height:12.4%;">
        <div class="fap-card-header">ENTRY 2</div>
        <div class="lights-btn-row cols-3">
          ${mkBtn('entry2', 'BRT')}${mkBtn('entry2', 'DIM 1')}${mkBtn('entry2', 'DIM 2')}
        </div>
      </div>

      <div class="fap-card lights-card" style="left:6.6%; top:73.6%; width:19%; height:12.4%;">
        <div class="fap-card-header">ENTRY 4</div>
        <div class="lights-btn-row cols-3">
          ${mkBtn('entry4', 'BRT')}${mkBtn('entry4', 'DIM 1')}${mkBtn('entry4', 'DIM 2')}
        </div>
      </div>

      <div class="fap-card lights-card" style="left:36%; top:26.2%; width:24.2%; height:12.4%;">
        <div class="fap-card-header">BUSINESS CLASS</div>
        <div class="lights-btn-row cols-4">
          ${mkBtn('bc', 'BRT')}${mkBtn('bc', 'DIM 1')}${mkBtn('bc', 'DIM 2')}${mkBtn('bc', 'Night')}
        </div>
      </div>

      <div class="fap-card lights-card" style="left:36%; top:55.3%; width:24.2%; height:12.4%;">
        <div class="fap-card-header">ECONOMY CLASS</div>
        <div class="lights-btn-row cols-4">
          ${mkBtn('yc', 'BRT')}${mkBtn('yc', 'DIM 1')}${mkBtn('yc', 'DIM 2')}${mkBtn('yc', 'Night')}
        </div>
      </div>
    `;
  }

  function renderDoorsPage() {
    return `
      <div class="doors-fuselage-wrap">
        ${buildFuselageSvg({ mode: 'doors', showDoorLabels: true })}
      </div>
      <div class="fap-card doors-legend-card">
        <div class="fap-card-header">LEGEND</div>
        <div class="legend-row">
          <span class="legend-swatch green"></span>
          <span>DOOR CLOSED &amp;<br/>ARMED</span>
        </div>
        <div class="legend-row">
          <span class="legend-swatch red"></span>
          <span>DOOR OPEN</span>
        </div>
      </div>
    `;
  }

  function renderTempPage() {
    const sel = state.selectedTempZone;
    const zoneObj = sel ? TEMP_ZONES.find((z) => z.id === sel) : null;
    const selectedVal = sel ? state.temps[sel] : 25.5;
    const actualVal = sel ? state.actualTemps[sel] : 25.5;

    return `
      <div class="temp-area-title">AREA SELECT</div>
      <div class="temp-fuselage-wrap">${buildFuselageSvg({ mode: 'temp' })}</div>

      ${TEMP_ZONES.map((z) => {
        const left = z.side === 'left' ? '58.6%' : '75.8%';
        const active = sel === z.id ? 'active-green' : '';
        return `
          <button class="fap-btn temp-zone-btn ${active}" style="left:${left}; top:${z.top}%;" data-temp-zone="${z.id}" type="button">
            <span>${z.btnLabel[0]}</span><span>${z.btnLabel[1]}</span>
          </button>
        `;
      }).join('')}

      ${zoneObj ? `
        <div class="fap-card temp-thermo-card">
          <div class="thermo-zone-title">${zoneObj.title}</div>
          <div class="thermo-body">
            <div class="thermo-svg-col">${buildThermometerSvg(selectedVal, actualVal)}</div>
            <div class="thermo-ctrl-col">
              <div class="thermo-ctrl-label">SELECTED<br/>TEMPERATURE</div>
              <div class="thermo-readout">${selectedVal.toFixed(1)}°C</div>
              <button class="fap-btn thermo-step-btn" data-temp-step="0.5" type="button">▲</button>
              <button class="fap-btn thermo-step-btn" data-temp-step="-0.5" type="button">▼</button>
            </div>
          </div>
        </div>
      ` : ''}

      <div class="fap-card temp-reset-card">
        <div class="temp-reset-top">
          <div class="temp-cockpit-box">24.0°C</div>
          <button class="fap-btn temp-reset-btn" id="btn-temp-reset" type="button">Reset</button>
        </div>
        <div class="temp-reset-caption">
          RESET TO COCKPIT<br/>SELECTED TEMPERATURE<br/>(ALL AREAS)
        </div>
      </div>
    `;
  }

  function renderWaterPage() {
    return `
      <div class="water-tanks-area">${buildWaterTanksSvg()}</div>
      <button class="fap-btn water-preselect-btn ${state.momentary.waterPreSelect ? 'active-green' : ''}" id="btn-water-preselect" data-momentary="waterPreSelect" type="button">
        <span>Pre-</span><span>Select</span>
      </button>
      <div class="water-fuselage-wrap">${buildFuselageSvg({ mode: 'water' })}</div>
    `;
  }

  function renderSmokePage() {
    return `
      <div class="smoke-fuselage-wrap">${buildFuselageSvg({ mode: 'smoke' })}</div>
    `;
  }

  function renderSeatPage() {
    return `
      <div class="fap-card seat-select-card" style="top:13.8%;">
        <div class="fap-card-header">PASSENGER CALL</div>
        <button class="fap-btn seat-select-btn ${state.seat.paxCall ? 'active-green' : ''}" data-seat-toggle="paxCall" type="button">Select</button>
      </div>
      <div class="fap-card seat-select-card" style="top:28.8%;">
        <div class="fap-card-header">READING LIGHT</div>
        <button class="fap-btn seat-select-btn ${state.seat.readingLight ? 'active-green' : ''}" data-seat-toggle="readingLight" type="button">Select</button>
      </div>
      <div class="fap-card seat-cabin-card">
        <div class="fap-card-header">CABIN SETTINGS</div>
        <div class="seat-cabin-row">
          <button class="fap-btn ${state.momentary.callReset ? 'active-green' : ''}" id="btn-call-reset" data-momentary="callReset" type="button"><span>Call</span><span>Reset</span></button>
          <button class="fap-btn ${state.seat.chimeInhibit ? 'active-green' : ''}" data-seat-toggle="chimeInhibit" type="button"><span>Chime</span><span>Inhibit</span></button>
        </div>
      </div>
    `;
  }

  function renderSysInfoPage() {
    const activeFaultLines = [];
    if (state.faults.smoke) activeFaultLines.push('WARN: AFT LAVATORY SMOKE DETECTOR ACTIVE');
    if (hasAnyDoorOpen()) {
      const openList = Object.keys(state.doorsOpen).filter((d) => state.doorsOpen[d]).join(', ');
      activeFaultLines.push(`CAUT: DOOR / SLIDE NOT ARMED (${openList})`);
    }
    if (state.faults.evac) activeFaultLines.push('EMER: EVACUATION COMMAND ACTIVE');

    const cidsText = activeFaultLines.length > 0
      ? activeFaultLines.join('<br/>')
      : 'SYSTEM OK';

    const iceText = 'DRAIN MAST &amp; POTABLE WATER ICE PROTECTION<br/><br/>FWD / AFT DRAIN MAST ...... NORMAL<br/>POTABLE WATER LINE ........ SYSTEM OK';

    return `
      <div class="sysinfo-panel">
        <div class="sysinfo-header">${state.sysInfoTab === 'cids' ? 'CIDS INTERNALS' : 'ICE PROTECTION'}</div>
        <div class="sysinfo-body">
          <div class="sysinfo-terminal">${state.sysInfoTab === 'cids' ? cidsText : iceText}</div>
          <div class="sysinfo-scrollbar"><div class="sysinfo-scroll-thumb"></div></div>
          <div class="sysinfo-side-btns">
            <div class="sysinfo-side-group">
              <button class="fap-btn ${state.sysInfoTab === 'cids' ? 'active-green' : ''}" data-sysinfo="cids" type="button"><span>CIDS</span><span>Intern.</span></button>
              <button class="fap-btn ${state.sysInfoTab === 'ice' ? 'active-green' : ''}" data-sysinfo="ice" type="button"><span>Ice</span><span>Prot.</span></button>
            </div>
            <div class="sysinfo-side-group">
              <button class="fap-btn disabled-key" type="button"><span>Prev.</span><span>Page</span></button>
              <button class="fap-btn disabled-key" type="button"><span>Next</span><span>Page</span></button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderAudioPage() {
    const a = state.audio;
    const upSvg = buildSetupArrowSvg(true);
    const downSvg = buildSetupArrowSvg(false);
    const volDis = a.bgmOn ? '' : 'disabled-key';
    const volAttr = a.bgmOn ? '' : 'disabled';
    const upEnabled = a.pramSelectedIdx > 0;
    const downEnabled = a.pramSelectedIdx < 4;
    const upTriFill = upEnabled ? '#1b222a' : '#9aa4b2';
    const downTriFill = downEnabled ? '#1b222a' : '#9aa4b2';

    const memoRows = Array.from({ length: 5 }, (_, i) => {
      const item = a.pramMemo[i];
      const text = item ? `${item} Found` : '';
      const selected = i === a.pramSelectedIdx ? ' selected' : '';
      return `<div class="audio-memo-row${selected}" data-pram-memo="${i}">${text}</div>`;
    }).join('');

    const selectKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];
    const selectGrid = selectKeys.map((k) => {
      if (k === 'clear') {
        return `<button class="fap-btn audio-key-word" data-pram-key="clear" type="button">Clear</button>`;
      }
      if (k === 'enter') {
        return `<button class="fap-btn audio-key-word" data-pram-key="enter" type="button">Enter</button>`;
      }
      return `<button class="fap-btn" data-pram-key="${k}" type="button">${k}</button>`;
    }).join('');

    return `
      <div class="audio-fuselage-wrap">${buildFuselageSvg({ mode: 'audio' })}</div>

      <div class="audio-section-title audio-bgm-title">BOARDING MUSIC</div>
      <div class="fap-card audio-bgm-card">
        <div class="fap-card-header">BGM</div>
        <div class="audio-bgm-grid">
          <div class="audio-bgm-col">
            <button class="fap-btn audio-bgm-btn ${a.bgmOn ? 'active-green' : ''}" data-audio-bgm="toggle" type="button"><span>ON/</span><span>OFF</span></button>
          </div>
          <div class="audio-bgm-col">
            <button class="fap-btn audio-bgm-btn ${volDis}" data-audio-bgm="volUp" ${volAttr} type="button" aria-label="Volume Up">${upSvg}</button>
            <button class="fap-btn audio-bgm-btn ${volDis}" data-audio-bgm="volDown" ${volAttr} type="button" aria-label="Volume Down">${downSvg}</button>
            <div class="audio-bgm-lbl">VOL</div>
          </div>
          <div class="audio-bgm-col">
            <button class="fap-btn audio-bgm-btn ${volDis}" data-audio-bgm="chanUp" ${volAttr} type="button" aria-label="Channel Up">${upSvg}</button>
            <button class="fap-btn audio-bgm-btn ${volDis}" data-audio-bgm="chanDown" ${volAttr} type="button" aria-label="Channel Down">${downSvg}</button>
            <div class="audio-bgm-lbl">CHAN</div>
          </div>
        </div>
      </div>

      <div class="audio-section-title audio-pram-title">PRERECORDED ANNOUNCEMENT</div>
      <div class="fap-card audio-pram-card">
        <div class="audio-pram-pane">
          <div class="audio-field-lbl">ON ANNOUNCE</div>
          <div class="audio-display-box">${a.pramOnAnnounce}</div>
          <div class="audio-field-lbl">MEMO</div>
          <div class="audio-memo-area">
            <div class="audio-memo-nums">
              <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
            </div>
            <div class="audio-memo-table">${memoRows}</div>
            <div class="audio-memo-btns">
              <button class="fap-btn ${upEnabled ? '' : 'disabled-key'}" data-pram="memoUp" ${upEnabled ? '' : 'disabled'} type="button" aria-label="Memo Up">
                <svg viewBox="0 0 24 24" class="layout-arrow-svg"><polygon points="12,5 4,18 20,18" fill="${upTriFill}"/></svg>
              </button>
              <button class="fap-btn" data-pram="clearMemo" type="button"><span>Clear</span><span>Memo</span></button>
              <button class="fap-btn" data-pram="clearAll" type="button"><span>Clear</span><span>All</span></button>
              <button class="fap-btn ${downEnabled ? '' : 'disabled-key'}" data-pram="memoDown" ${downEnabled ? '' : 'disabled'} type="button" aria-label="Memo Down">
                <svg viewBox="0 0 24 24" class="layout-arrow-svg"><polygon points="4,6 20,6 12,19" fill="${downTriFill}"/></svg>
              </button>
            </div>
          </div>
          <div class="audio-play-row">
            <button class="fap-btn ${a.pramMode === 'stop' ? 'active-green' : ''}" data-pram="stop" type="button">Stop</button>
            <button class="fap-btn ${a.pramMode === 'next' ? 'active-green' : ''}" data-pram="playNext" type="button"><span>Play</span><span>Next</span></button>
            <button class="fap-btn ${a.pramMode === 'all' ? 'active-green' : ''}" data-pram="playAll" type="button"><span>Play</span><span>All</span></button>
          </div>
        </div>
        <div class="audio-pram-divider"></div>
        <div class="audio-pram-pane">
          <div class="audio-field-lbl">SELECT</div>
          <div class="audio-display-box">${a.pramSelect}</div>
          <div class="audio-select-grid">${selectGrid}</div>
        </div>
      </div>
    `;
  }

  // ==================== 共享密码键盘 & Dock 第 2 页（工程与系统配置页面） ====================
  const KEYPAD_MAX_LEN = 3;

  function buildKeypadCard({ pageKey, titleLines, footerText = '', cardStyle }) {
    const kp = state.keypad[pageKey];
    const len = kp.code.length;
    const digitsDisabled = len >= KEYPAD_MAX_LEN;
    const enterDisabled = len < KEYPAD_MAX_LEN;
    const displayText = '*'.repeat(len);
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const headerHtml = kp.error
      ? `<div class="keypad-header is-error"><div class="keypad-err-line">ACCESS CODE INCORRECT</div><div class="keypad-err-line">ENTER ACCESS CODE AGAIN</div></div>`
      : `<div class="keypad-header"><div class="keypad-title">${titleLines.join('<br/>')}</div></div>`;

    return `
      <div class="keypad-card" style="${cardStyle}">
        ${headerHtml}
        <div class="keypad-display">${displayText}</div>
        <div class="keypad-grid">
          ${digits.map((d) => `<button class="fap-btn keypad-key ${digitsDisabled ? 'disabled-key' : ''}" data-keypad-page="${pageKey}" data-keypad-key="${d}" ${digitsDisabled ? 'disabled' : ''} type="button">${d}</button>`).join('')}
          <button class="fap-btn keypad-key-word" data-keypad-page="${pageKey}" data-keypad-key="clear" type="button">Clear</button>
          <button class="fap-btn keypad-key ${digitsDisabled ? 'disabled-key' : ''}" data-keypad-page="${pageKey}" data-keypad-key="0" ${digitsDisabled ? 'disabled' : ''} type="button">0</button>
          <button class="fap-btn keypad-key-word ${enterDisabled ? 'disabled-key' : ''}" data-keypad-page="${pageKey}" data-keypad-key="enter" ${enterDisabled ? 'disabled' : ''} type="button">Enter</button>
        </div>
        ${footerText ? `<div class="keypad-footer">${footerText}</div>` : ''}
      </div>
    `;
  }

  function renderProgPage() {
    const smokeBtn = (action) => `
      <button class="fap-btn prog-smoke-btn disabled-key" data-prog-action="${action}" disabled type="button">
        <span>Smoke</span><span>Prog.</span>
      </button>`;
    return `
      ${buildKeypadCard({
        pageKey: 'prog',
        titleLines: ['ENTER ACCESS CODE'],
        footerText: 'ACTIVE LAYOUT: 1 MODIFIED',
        cardStyle: 'left:33.5%; top:24.0%; width:23.8%; height:46.5%;',
      })}

      <div class="prog-er-tag">ER</div>
      <div class="prog-fuselage-wrap">${buildFuselageSvg({ mode: 'prog' })}</div>

      <button class="fap-btn prog-zones-btn prog-zones-btn-top disabled-key" data-prog-action="Cabin Zones" disabled type="button">
        <span>Cabin</span><span>Zones</span>
      </button>
      <button class="fap-btn prog-zones-btn prog-zones-btn-bot disabled-key" data-prog-action="Cabin Zones" disabled type="button">
        <span>Cabin</span><span>Zones</span>
      </button>

      <div class="fap-card prog-right-panel">
        <div class="prog-zone-block">
          <div class="fap-card-header">BUSINESS CLASS</div>
          ${smokeBtn('BUSINESS CLASS Smoke Prog.')}
        </div>
        <div class="prog-zone-divider"></div>
        <div class="prog-zone-block">
          <div class="fap-card-header">TOURIST CLASS F</div>
          ${smokeBtn('TOURIST CLASS F Smoke Prog.')}
        </div>
        <div class="prog-zone-divider"></div>
        <div class="prog-zone-block">
          <div class="fap-card-header">TOURIST CLASS A</div>
          ${smokeBtn('TOURIST CLASS A Smoke Prog.')}
        </div>
      </div>

      <button class="fap-btn prog-save-btn disabled-key" data-prog-action="Save" disabled type="button">Save</button>
    `;
  }

  function renderLayoutPage() {
    const unlocked = state.keypad.layout.unlocked;
    const arrowFill = unlocked ? '#1b222a' : '#98a2af';
    return `
      <div class="fap-card layout-main-card">
        <div class="layout-top-bar">
          <div class="layout-cam-box">
            <span>CAM IN SLOT</span>
            <div class="layout-cam-id">${state.setup.camInSlot}</div>
          </div>
          <div class="layout-date-hdr">PRODUCTION/<br/>CHANGE DATE</div>
        </div>

        <div class="layout-body">
          <div class="layout-table-box">
            <div class="layout-row layout-row-selected">
              <div>
                <strong>LAYOUT 1</strong><br/>
                CHINA EASTERN AIRLINES<br/>
                264SEATS &nbsp; 24B/C 240T/C<br/>
                A330-200 CES CAM 25 HC
              </div>
              <div class="layout-row-meta">
                <span>26.06.2017</span>
              </div>
            </div>
            <div class="layout-row">
              <div>
                <strong>LAYOUT 1 MODIFIED</strong><br/>
                AUDIO LEVEL MODIFIED
              </div>
              <div class="layout-row-meta">
                <span>01.02.2026</span>
                <span class="layout-active-tag">ACTIVE</span>
              </div>
            </div>
          </div>

          <div class="layout-side-col">
            <div class="layout-side-group">
              <button class="fap-btn ${unlocked ? '' : 'disabled-key'}" type="button" aria-label="Scroll Up">
                <svg viewBox="0 0 24 24" class="layout-arrow-svg"><polygon points="12,5 4,18 20,18" fill="${arrowFill}"/></svg>
              </button>
              <button class="fap-btn ${unlocked ? '' : 'disabled-key'}" type="button" aria-label="Scroll Down">
                <svg viewBox="0 0 24 24" class="layout-arrow-svg"><polygon points="4,6 20,6 12,19" fill="${arrowFill}"/></svg>
              </button>
            </div>
            <div class="layout-side-group">
              <button class="fap-btn ${unlocked ? '' : 'disabled-key'}" data-layout-load="true" type="button">Load</button>
            </div>
          </div>
        </div>
      </div>

      ${buildKeypadCard({
        pageKey: 'layout',
        titleLines: ['ENTER ACCESS CODE'],
        footerText: 'ACTIVE LAYOUT: 1 MODIFIED',
        cardStyle: 'left:37.5%; top:22.0%; width:23.8%; height:46.5%;',
      })}
    `;
  }

  function renderLevelPage() {
    const unlocked = state.keypad.level.unlocked;
    const disCls = unlocked ? '' : 'disabled-key';
    return `
      ${buildKeypadCard({
        pageKey: 'level',
        titleLines: ['ENTER ACCESS CODE'],
        footerText: 'ACTIVE LAYOUT: 1 MODIFIED',
        cardStyle: 'left:37.5%; top:21.5%; width:24.2%; height:46.5%;',
      })}

      <div class="fap-card level-card" style="top:13.5%;">
        <div class="fap-card-header">CABIN ZONES</div>
        <button class="fap-btn level-adjust-btn ${disCls}" data-level-action="CABIN ZONES" type="button">Adjust</button>
      </div>
      <div class="fap-card level-card" style="top:28.0%;">
        <div class="fap-card-header">ROOMS</div>
        <button class="fap-btn level-adjust-btn ${disCls}" data-level-action="ROOMS" type="button">Adjust</button>
      </div>
      <div class="fap-card level-card" style="top:42.5%;">
        <div class="fap-card-header">ATTENDANT AREAS</div>
        <button class="fap-btn level-adjust-btn ${disCls}" data-level-action="ATTENDANT AREAS" type="button">Adjust</button>
      </div>
      <div class="fap-card level-card" style="top:57.0%;">
        <div class="fap-card-header">LAVATORIES</div>
        <button class="fap-btn level-adjust-btn ${disCls}" data-level-action="LAVATORIES" type="button">Adjust</button>
      </div>
    `;
  }

  function renderSwLoadPage() {
    if (state.swLoading.stage === 'loading') {
      return `
        <div class="swload-wait-panel">
          <div class="swload-wait-text">
            WAIT UNTIL ALL CIDS COMPONENTS<br/>HAVE SENT THEIR CONFIGURATION
          </div>
          <div class="swload-progress-bar">
            <div class="swload-progress-track">
              <div class="swload-progress-fill" style="width:${state.swLoading.progress}%;"></div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="swload-panel">
        <div class="swload-top-meta">
          <div class="swload-comp-title">CIDS COMPONENTS</div>
          <div class="swload-obrm-head">
            <span>OBRM</span>
            <div class="swload-obrm-cols">
              <div>ACTIVE<div class="swload-obrm-val">${state.setup.obrmInSlot}</div></div>
              <div>IN SLOT<div class="swload-obrm-val">${state.setup.obrmInSlot}</div></div>
            </div>
          </div>
          <div></div>
        </div>

        <div class="swload-table-wrap">
          <div class="swload-table">
            <div class="swload-row">
              <div class="swload-cell">DIRECTOR 1 (ACT.)<br/>PNR: Z014H000333B<br/>SER: 014H00014346<br/>FIN: 101RH</div>
              <div class="swload-cell swload-cell-green">MAINBOARD<br/>DIB<br/>SDF(ACT)</div>
              <div class="swload-cell swload-cell-green">KID0A-DMB3-343<br/>KID0E-DIB1-341<br/>KID18-SDF8-340</div>
              <div class="swload-cell swload-cell-green">KID0A-DMB3-343<br/>KID0E-DIB1-341<br/>KID18-SDF8-340</div>
            </div>
            <div class="swload-row">
              <div class="swload-cell">DIRECTOR 2 (PAS.)<br/>PNR: Z014H000333B<br/>SER: 014H00008432<br/>FIN: 102RH</div>
              <div class="swload-cell swload-cell-green">MAINBOARD<br/>DIB<br/>SDF(PAS)</div>
              <div class="swload-cell swload-cell-green">KID0A-DMB3-343<br/>KID0E-DIB1-341<br/>KID18-SDF8-340</div>
              <div class="swload-cell swload-cell-green">KID0A-DMB3-343<br/>KID0E-DIB1-341<br/>KID18-SDF8-340</div>
            </div>
            <div class="swload-row" style="flex:1;">
              <div class="swload-cell">FAP-01<br/>PNR: Z145H0053120<br/>SER: 145H00003144<br/>FIN: 120RH</div>
              <div class="swload-cell swload-cell-green">MAINBOARD</div>
              <div class="swload-cell swload-cell-green">ADX04-MPF5-340</div>
              <div class="swload-cell swload-cell-yellow">ADX04-MPF5-340</div>
            </div>
          </div>

          <div class="sysinfo-scrollbar"><div class="sysinfo-scroll-thumb"></div></div>

          <div class="swload-side">
            <div class="swload-side-group">
              <button class="fap-btn disabled-key" type="button"><span>Prev.</span><span>Page</span></button>
              <button class="fap-btn disabled-key" type="button"><span>Next</span><span>Page</span></button>
            </div>
            <div class="swload-side-group">
              <button class="fap-btn ${state.momentary.swLoadBtn ? 'active-green' : ''}" id="btn-swload-run" data-momentary="swLoadBtn" type="button"><span>Load</span><span>SW</span></button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function buildSetupArrowSvg(isUp) {
    if (isUp) {
      return `
        <svg viewBox="0 0 24 24" class="setup-step-svg" aria-hidden="true">
          <polygon points="12,3 3,20 21,20" fill="#1b222a"/>
          <line x1="9" y1="14" x2="15" y2="14" stroke="#f0f4f8" stroke-width="2" stroke-linecap="round"/>
          <line x1="12" y1="11" x2="12" y2="17" stroke="#f0f4f8" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 24 24" class="setup-step-svg" aria-hidden="true">
        <polygon points="3,4 21,4 12,21" fill="#1b222a"/>
        <line x1="9" y1="10" x2="15" y2="10" stroke="#f0f4f8" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  }

  function renderSetupPage() {
    const s = state.setup;
    const upSvg = buildSetupArrowSvg(true);
    const downSvg = buildSetupArrowSvg(false);
    return `
      <div class="fap-card setup-main-card">
        <div class="setup-col">
          <div class="setup-col-title">DISPLAY</div>
          <div class="setup-ctrl-unit">
            <div class="setup-sub-lbl">BRIGHTNESS</div>
            <div class="setup-readout">${s.brightness} %</div>
            <div class="setup-slider-pair">
              <div class="setup-vtrack"><div class="setup-vfill" style="height:${s.brightness}%;"></div></div>
              <div class="setup-step-col">
                <button class="fap-btn setup-step-btn" data-setup-step="brightness:10" type="button" aria-label="Increase Brightness">${upSvg}</button>
                <button class="fap-btn setup-step-btn" data-setup-step="brightness:-10" type="button" aria-label="Decrease Brightness">${downSvg}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="setup-col">
          <div class="setup-col-title">VOLUME</div>
          <div class="setup-sub-row">
            <div class="setup-ctrl-unit">
              <div class="setup-sub-lbl">LOUDSPEAKER</div>
              <div class="setup-readout">${s.loudspeaker} %</div>
              <div class="setup-slider-pair">
                <div class="setup-vtrack"><div class="setup-vfill" style="height:${s.loudspeaker}%;"></div></div>
                <div class="setup-step-col">
                  <button class="fap-btn setup-step-btn" data-setup-step="loudspeaker:5" type="button" aria-label="Increase Loudspeaker">${upSvg}</button>
                  <button class="fap-btn setup-step-btn" data-setup-step="loudspeaker:-5" type="button" aria-label="Decrease Loudspeaker">${downSvg}</button>
                </div>
              </div>
            </div>

            <div class="setup-ctrl-unit">
              <div class="setup-sub-lbl">HEADPHONE</div>
              <div class="setup-readout">${s.headphone} %</div>
              <div class="setup-slider-pair">
                <div class="setup-vtrack"><div class="setup-vfill" style="height:${s.headphone}%;"></div></div>
                <div class="setup-step-col">
                  <button class="fap-btn setup-step-btn" data-setup-step="headphone:5" type="button" aria-label="Increase Headphone">${upSvg}</button>
                  <button class="fap-btn setup-step-btn" data-setup-step="headphone:-5" type="button" aria-label="Decrease Headphone">${downSvg}</button>
                </div>
              </div>
            </div>
          </div>

          <div class="setup-touch-click">
            <div class="setup-sub-lbl">TOUCHSCREEN<br/>CLICK</div>
            <button class="fap-btn setup-touch-btn ${s.touchClick ? 'active-green' : ''}" id="btn-setup-touchclick" type="button">
              <span>ON/</span><span>OFF</span>
            </button>
          </div>
        </div>
      </div>

      <button class="fap-btn setup-side-btn ${state.momentary.setupDefault ? 'active-green' : ''}" style="left:79.4%;" id="btn-setup-default" data-momentary="setupDefault" type="button">Default</button>
      <button class="fap-btn setup-side-btn ${state.momentary.setupSave ? 'active-green' : ''}" style="left:90.6%;" id="btn-setup-save" data-momentary="setupSave" type="button">Save</button>

      <div class="fap-card setup-slot-card" style="left:45.8%;">
        <div class="setup-sub-lbl">IN SLOT</div>
        <div class="setup-slot-id">${s.camInSlot}</div>
        <div class="setup-slot-badge">CAM</div>
        <button class="fap-btn setup-remove-btn ${state.momentary.camRemove ? 'active-green' : ''}" data-slot-remove="camRemove" data-momentary="camRemove" type="button">Remove</button>
      </div>

      <div class="fap-card setup-slot-card" style="left:62.8%;">
        <div class="setup-sub-lbl">IN SLOT</div>
        <div class="setup-slot-id">${s.obrmInSlot}</div>
        <div class="setup-slot-badge setup-slot-badge-obrm">OBRM</div>
        <button class="fap-btn setup-remove-btn ${state.momentary.obrmRemove ? 'active-green' : ''}" data-slot-remove="obrmRemove" data-momentary="obrmRemove" type="button">Remove</button>
      </div>
    `;
  }

  function bindContentEvents() {
    // Cabin Status 分区点击跳转
    el.lcdContent.querySelectorAll('[data-status-goto]').forEach((col) => {
      col.addEventListener('click', () => {
        goToPage(col.dataset.statusGoto);
      });
      col.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToPage(col.dataset.statusGoto);
        }
      });
    });

    // Cabin Lighting
    el.lcdContent.querySelectorAll('[data-light-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.lightGroup;
        const val = btn.dataset.lightVal;
        const turningOff = state.lights[group] === val;
        state.lights[group] = turningOff ? null : val;
        playTouchBeep();
        logAction(`调节灯光 ${group.toUpperCase()} → ${turningOff ? 'OFF' : val}`);
        render();
      });
    });
    el.lcdContent.querySelectorAll('[data-light-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.lightToggle;
        state.lights[k] = !state.lights[k];
        if (k === 'mainOn') state.hardkeys.lightsMain = !state.lights.mainOn;
        playTouchBeep();
        logAction(`切换 ${k} → ${state.lights[k] ? 'ON' : 'OFF'}`);
        render();
      });
    });
    el.lcdContent.querySelectorAll('[data-light-rl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.lightRl;
        if (val === 'on') {
          clearMomentaryFlash('rlOff');
          state.lights.rlOn = true;
        } else {
          state.lights.rlOn = false;
          triggerMomentaryFlash('rlOff');
        }
        playTouchBeep();
        logAction(`阅读灯总控 R/L ${val.toUpperCase()}`);
        render();
      });
    });

    // Temperature
    el.lcdContent.querySelectorAll('[data-temp-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedTempZone = btn.dataset.tempZone;
        playTouchBeep();
        logAction(`选中温区 ${state.selectedTempZone} (${state.temps[state.selectedTempZone].toFixed(1)}°C)`);
        render();
      });
    });
    el.lcdContent.querySelectorAll('[data-temp-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = state.selectedTempZone;
        if (!id) return;
        const delta = parseFloat(btn.dataset.tempStep);
        const next = Math.max(18.0, Math.min(30.0, Math.round((state.temps[id] + delta) * 2) / 2));
        state.temps[id] = next;
        scheduleActualTempRamp(id);
        playTouchBeep();
        logAction(`调节 ${id} 目标温度 → ${next.toFixed(1)}°C`);
        render();
      });
    });
    const resetBtn = document.getElementById('btn-temp-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        TEMP_ZONES.forEach((z) => {
          state.temps[z.id] = 24.0;
          scheduleActualTempRamp(z.id);
        });
        playTouchBeep();
        logAction('温度 Reset → 全客舱恢复驾驶舱设定 24.0°C');
        render();
      });
    }

    // Water / Waste
    const preBtn = document.getElementById('btn-water-preselect');
    if (preBtn) {
      preBtn.addEventListener('click', () => {
        const steps = [25, 50, 75, 100, 0];
        const idx = steps.indexOf(state.water.preSelectPct);
        state.water.preSelectPct = steps[(idx + 1) % steps.length];
        triggerMomentaryFlash('waterPreSelect');
        playTouchBeep();
        logAction(`水箱 Pre-Select → ${state.water.preSelectPct}%`);
        render();
      });
    }

    // Seat Settings
    el.lcdContent.querySelectorAll('[data-seat-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.seatToggle;
        state.seat[k] = !state.seat[k];
        playTouchBeep();
        logAction(`Seat Setting ${k} → ${state.seat[k] ? 'ON' : 'OFF'}`);
        render();
      });
    });
    const callResetBtn = document.getElementById('btn-call-reset');
    if (callResetBtn) {
      callResetBtn.addEventListener('click', () => {
        triggerMomentaryFlash('callReset');
        playTouchBeep();
        logAction('按下 Call Reset（清除全部旅客呼叫铃）');
      });
    }

    // System Info
    el.lcdContent.querySelectorAll('[data-sysinfo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sysInfoTab = btn.dataset.sysinfo;
        playTouchBeep();
        logAction(`System Info → ${state.sysInfoTab === 'cids' ? 'CIDS Internals' : 'Ice Protection'}`);
        render();
      });
    });

    // AUDIO — Boarding Music + PRAM
    el.lcdContent.querySelectorAll('[data-audio-bgm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled || btn.classList.contains('disabled-key')) return;
        const action = btn.dataset.audioBgm;
        const a = state.audio;
        if (action === 'toggle') {
          a.bgmOn = !a.bgmOn;
          logAction(`AUDIO BGM → ${a.bgmOn ? 'ON' : 'OFF'}`);
        } else if (!a.bgmOn) {
          return;
        } else if (action === 'volUp') {
          a.bgmVol = Math.min(100, a.bgmVol + 10);
          logAction(`AUDIO BGM VOL → ${a.bgmVol}`);
        } else if (action === 'volDown') {
          a.bgmVol = Math.max(0, a.bgmVol - 10);
          logAction(`AUDIO BGM VOL → ${a.bgmVol}`);
        } else if (action === 'chanUp') {
          a.bgmChan = a.bgmChan >= 9 ? 1 : a.bgmChan + 1;
          logAction(`AUDIO BGM CHAN → ${a.bgmChan}`);
        } else if (action === 'chanDown') {
          a.bgmChan = a.bgmChan <= 1 ? 9 : a.bgmChan - 1;
          logAction(`AUDIO BGM CHAN → ${a.bgmChan}`);
        }
        playTouchBeep();
        render();
      });
    });

    el.lcdContent.querySelectorAll('[data-pram-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.pramKey;
        const a = state.audio;
        if (k === 'clear') {
          a.pramSelect = '';
          logAction('AUDIO PRAM SELECT Clear');
        } else if (k === 'enter') {
          if (a.pramSelect && a.pramMemo.length < 5) {
            a.pramMemo.push(a.pramSelect);
            a.pramSelectedIdx = Math.min(4, a.pramMemo.length);
            logAction(`AUDIO PRAM MEMO 加入 ${a.pramSelect} Found`);
          }
          a.pramSelect = '';
        } else {
          if (a.pramSelect.length >= 3) return;
          a.pramSelect += k;
        }
        playTouchBeep();
        render();
      });
    });

    el.lcdContent.querySelectorAll('[data-pram-memo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.pramMemo, 10);
        state.audio.pramSelectedIdx = idx;
        playTouchBeep();
        logAction(`AUDIO PRAM MEMO 选中第 ${idx + 1} 行`);
        render();
      });
    });

    el.lcdContent.querySelectorAll('[data-pram]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled || btn.classList.contains('disabled-key')) return;
        const action = btn.dataset.pram;
        const a = state.audio;
        if (action === 'memoUp') {
          if (a.pramSelectedIdx <= 0) return;
          a.pramSelectedIdx -= 1;
        } else if (action === 'memoDown') {
          if (a.pramSelectedIdx >= 4) return;
          a.pramSelectedIdx += 1;
        } else if (action === 'clearMemo') {
          if (a.pramMemo[a.pramSelectedIdx]) {
            a.pramMemo.splice(a.pramSelectedIdx, 1);
          } else if (a.pramMemo.length > 0) {
            a.pramMemo.pop();
          }
          a.pramSelectedIdx = Math.min(4, a.pramMemo.length);
          logAction('AUDIO PRAM Clear Memo');
        } else if (action === 'clearAll') {
          a.pramMemo = [];
          a.pramSelectedIdx = 0;
          logAction('AUDIO PRAM Clear All');
        } else if (action === 'stop') {
          a.pramMode = 'stop';
          a.pramOnAnnounce = '';
          logAction('AUDIO PRAM Stop');
        } else if (action === 'playNext') {
          if (a.pramMemo.length === 0) return;
          const item = a.pramMemo.shift();
          a.pramOnAnnounce = item;
          a.pramMode = 'next';
          a.pramSelectedIdx = Math.min(4, a.pramMemo.length);
          logAction(`AUDIO PRAM Play Next → ${item}`);
        } else if (action === 'playAll') {
          if (a.pramMemo.length === 0) return;
          const item = a.pramMemo.shift();
          a.pramOnAnnounce = item;
          a.pramMode = 'all';
          a.pramSelectedIdx = Math.min(4, a.pramMemo.length);
          logAction(`AUDIO PRAM Play All → ${item}`);
        }
        playTouchBeep();
        render();
      });
    });

    // Access Code Keypads (Dock Page 2)
    el.lcdContent.querySelectorAll('[data-keypad-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled || btn.classList.contains('disabled-key')) return;
        const p = btn.dataset.keypadPage;
        const k = btn.dataset.keypadKey;
        const kp = state.keypad[p];
        if (!kp) return;
        if (k === 'clear') {
          kp.code = '';
          kp.error = false;
          playTouchBeep();
          logAction(`${PAGE_LABELS[p]} 密码键盘按下 Clear`);
        } else if (k === 'enter') {
          if (kp.code.length < KEYPAD_MAX_LEN) return;
          kp.error = true;
          kp.code = '';
          playTouchBeep();
          logAction(`${PAGE_LABELS[p]} 访问密码错误 (ACCESS CODE INCORRECT)`);
        } else {
          if (kp.code.length >= KEYPAD_MAX_LEN) return;
          kp.error = false;
          kp.code += k;
          playTouchBeep();
        }
        render();
      });
    });

    el.lcdContent.querySelectorAll('[data-keypad-lock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.keypadLock;
        if (state.keypad[p]) {
          state.keypad[p].unlocked = false;
          state.keypad[p].code = '';
          state.keypad[p].error = false;
          playTouchBeep();
          logAction(`${PAGE_LABELS[p]} 已重新锁定`);
          render();
        }
      });
    });

    // Software Loading replay
    const swLoadRun = document.getElementById('btn-swload-run');
    if (swLoadRun) {
      swLoadRun.addEventListener('click', () => {
        triggerMomentaryFlash('swLoadBtn');
        playTouchBeep();
        logAction('触发 Load SW 配置自检刷新');
        startSwLoadSequence();
      });
    }

    // FAP Set-up
    el.lcdContent.querySelectorAll('[data-setup-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [field, deltaStr] = btn.dataset.setupStep.split(':');
        const delta = parseInt(deltaStr, 10);
        state.setup[field] = Math.max(0, Math.min(100, state.setup[field] + delta));
        if (field === 'brightness') applyLcdBrightness();
        playTouchBeep();
        logAction(`FAP Set-up ${field} → ${state.setup[field]}%`);
        render();
      });
    });

    const touchClickBtn = document.getElementById('btn-setup-touchclick');
    if (touchClickBtn) {
      touchClickBtn.addEventListener('click', () => {
        state.setup.touchClick = !state.setup.touchClick;
        if (state.setup.touchClick) playTouchBeep();
        logAction(`FAP Set-up Touchscreen Click → ${state.setup.touchClick ? 'ON' : 'OFF'}`);
        render();
      });
    }

    const setupDefault = document.getElementById('btn-setup-default');
    if (setupDefault) {
      setupDefault.addEventListener('click', () => {
        state.setup.brightness = 80;
        state.setup.loudspeaker = 25;
        state.setup.headphone = 30;
        state.setup.touchClick = true;
        applyLcdBrightness();
        triggerMomentaryFlash('setupDefault');
        playTouchBeep();
        logAction('FAP Set-up 恢复出厂默认 (80% / 25% / 30% / ON)');
        render();
      });
    }

    const setupSave = document.getElementById('btn-setup-save');
    if (setupSave) {
      setupSave.addEventListener('click', () => {
        triggerMomentaryFlash('setupSave');
        playTouchBeep();
        logAction('FAP Set-up 参数已保存');
      });
    }

    el.lcdContent.querySelectorAll('[data-slot-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.slotRemove;
        triggerMomentaryFlash(key);
        playTouchBeep();
        logAction(`FAP Set-up 请求移除插槽模块 (${key === 'camRemove' ? 'CAM' : 'OBRM'})`);
      });
    });
  }

  function renderDockButtons() {
    const slots = DOCK_SLOTS[state.dockPage];
    el.dockButtons.innerHTML = slots.map((slot) => {
      if (slot.type === 'blank') {
        return `<button class="fap-btn dock-btn dock-blank" type="button" tabindex="-1" aria-hidden="true"></button>`;
      }
      if (slot.type === 'arrow') {
        const isPrev = slot.action === 'prev';
        const isActive = (isPrev && state.dockPage === 2) || (!isPrev && state.dockPage === 1);
        const pts = isPrev ? '17,4 6,12 17,20' : '7,4 18,12 7,20';
        const label = isPrev ? 'Previous' : 'Next';
        return `
          <button class="fap-btn dock-btn dock-arrow ${isActive ? 'active-arrow' : ''}" data-action="${slot.action}" type="button" aria-label="${label}">
            <svg viewBox="0 0 24 24" class="arrow-svg"><polygon points="${pts}" /></svg>
          </button>
        `;
      }
      const isCurrent = state.page === slot.page;
      return `
        <button class="fap-btn dock-btn ${isCurrent ? 'active-green' : ''}" data-page="${slot.page}" type="button">
          ${slot.lines.map((l) => `<span>${l}</span>`).join('')}
        </button>
      `;
    }).join('');
  }

  function renderDockAndChrome() {
    el.lcdTitle.textContent = PAGE_LABELS[state.page];
    if (el.lcdSubtitle) {
      const sub = PAGE_SUBTITLES[state.page] || '';
      el.lcdSubtitle.textContent = sub;
      el.lcdSubtitle.classList.toggle('hidden', !sub);
    }
    el.btnCaut.classList.toggle('active-amber', hasAnyFault());
    el.btnCabinReady.classList.toggle('hidden', state.page !== 'status');
    el.btnCabinReady.classList.toggle('active-green', state.cabinReady);
    el.btnCabinStatus.classList.toggle('active-green', state.page === 'status');

    // Dock 动态页与滚动条位置
    renderDockButtons();
    el.dockProgressFill.style.transform = state.dockPage === 2 ? 'translateX(92%)' : 'translateX(0%)';

    // 告警横幅（纯英文显示）
    if (state.faults.evac) {
      el.lcdAlertBanner.textContent = 'EVACUATION COMMAND ACTIVE';
      el.lcdAlertBanner.classList.remove('hidden');
    } else if (state.faults.smoke && state.page === 'smoke') {
      el.lcdAlertBanner.textContent = 'AFT LAVATORY SMOKE DETECTED';
      el.lcdAlertBanner.classList.remove('hidden');
    } else if (state.doorsOpen['2L'] && state.page === 'doors') {
      el.lcdAlertBanner.textContent = 'DOOR 2L NOT ARMED / OPEN';
      el.lcdAlertBanner.classList.remove('hidden');
    } else {
      el.lcdAlertBanner.classList.add('hidden');
    }
  }

  function renderHardkeys() {
    el.coverClosedTrigger.classList.toggle('hidden', state.coverOpen);
    el.coverCloseBar.classList.toggle('hidden', !state.coverOpen);

    const setClass = (hk, cls, active) => {
      const node = el.hardkeyBay.querySelector(`[data-hk="${hk}"]`);
      if (node) node.classList.toggle(cls, active);
    };

    setClass('emer', 'hk-lit', state.hardkeys.emer);
    setClass('pedPower', 'hk-lit-green', state.hardkeys.pedPower);
    setClass('lightsMain', 'hk-lit-green', state.lights.mainOn);
    setClass('lavMaint', 'hk-lit-green', state.hardkeys.lavMaint);
    setClass('screenLock', 'hk-lit-amber', state.lockSeconds > 0);
    setClass('evacCmd', 'hk-lit-green', state.faults.evac);
    setClass('smokeReset', 'hk-lit-red', state.faults.smoke);
  }

  function renderMasks() {
    el.screenOffMask.classList.toggle('hidden', !state.screenOff);
    const locked = !state.screenOff && state.lockSeconds > 0;
    el.screenLockMask.classList.toggle('hidden', !locked);
    if (locked) {
      el.lockSeconds.textContent = String(state.lockSeconds);
      if (el.lockProgressFill) {
        const pct = Math.max(0, Math.min(100, ((30 - state.lockSeconds) / 30) * 100));
        el.lockProgressFill.style.width = `${pct.toFixed(2)}%`;
      }
    }
  }

  function renderInstructorUI() {
    if (el.btnSound) {
      const dot = el.btnSound.querySelector('.pill-dot');
      if (dot) dot.classList.toggle('active', state.soundEnabled);
      if (el.btnSound.lastChild) {
        el.btnSound.lastChild.textContent = state.soundEnabled ? ' 音效: 开' : ' 音效: 关';
      }
    }

    if (el.quickNavGrid) {
      Array.from(el.quickNavGrid.children).forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.page === state.page);
      });
    }

    if (el.faultSmoke && el.badgeSmoke) {
      el.faultSmoke.classList.toggle('fault-active', state.faults.smoke);
      el.badgeSmoke.textContent = state.faults.smoke ? '告警中' : '正常';
    }

    if (el.faultDoor2l && el.badgeDoor2l) {
      el.faultDoor2l.classList.toggle('fault-active', state.doorsOpen['2L']);
      el.badgeDoor2l.textContent = state.doorsOpen['2L'] ? '未预位' : '正常';
    }

    if (el.faultEvac && el.badgeEvac) {
      el.faultEvac.classList.toggle('fault-active', state.faults.evac);
      el.badgeEvac.textContent = state.faults.evac ? '撤离中' : '待命';
    }
  }

  function render() {
    let html = '';
    switch (state.page) {
      case 'status': html = renderStatusPage(); break;
      case 'audio': html = renderAudioPage(); break;
      case 'lights': html = renderLightsPage(); break;
      case 'doors': html = renderDoorsPage(); break;
      case 'temp': html = renderTempPage(); break;
      case 'water': html = renderWaterPage(); break;
      case 'smoke': html = renderSmokePage(); break;
      case 'seat': html = renderSeatPage(); break;
      case 'sysinfo': html = renderSysInfoPage(); break;
      case 'prog': html = renderProgPage(); break;
      case 'layout': html = renderLayoutPage(); break;
      case 'level': html = renderLevelPage(); break;
      case 'swload': html = renderSwLoadPage(); break;
      case 'setup': html = renderSetupPage(); break;
    }
    el.lcdContent.innerHTML = html;
    bindContentEvents();
    renderDockAndChrome();
    renderHardkeys();
    renderMasks();
    renderInstructorUI();
  }

  // ==================== 导航与物理按键事件 ====================
  function clearSwLoadTimer() {
    if (swLoadTimer) {
      clearInterval(swLoadTimer);
      swLoadTimer = null;
    }
  }

  function startSwLoadSequence() {
    clearSwLoadTimer();
    state.swLoading.stage = 'loading';
    state.swLoading.progress = 0;
    render();
    swLoadTimer = setInterval(() => {
      state.swLoading.progress += 10;
      if (state.swLoading.progress >= 100) {
        clearSwLoadTimer();
        state.swLoading.progress = 100;
        state.swLoading.stage = 'ready';
        render();
        return;
      }
      const fill = el.lcdContent.querySelector('.swload-progress-fill');
      if (fill) fill.style.width = `${state.swLoading.progress}%`;
    }, 220);
  }

  function goToPage(page) {
    if (state.page === 'swload' && page !== 'swload') {
      clearSwLoadTimer();
    }
    if (state.keypad[page]) {
      state.keypad[page].code = '';
      state.keypad[page].error = false;
    }
    state.page = page;
    if (DOCK1_PAGES.includes(page)) state.dockPage = 1;
    else if (DOCK2_PAGES.includes(page)) state.dockPage = 2;

    playTouchBeep();
    logAction(`切换页面 → ${PAGE_LABELS[page]}`);

    if (page === 'swload') {
      startSwLoadSequence();
      return;
    }
    render();
  }

  function switchDockPage(nextDockPage) {
    if (state.dockPage === nextDockPage) return;
    state.dockPage = nextDockPage;
    playTouchBeep();
    logAction(`切换底部导航栏 → 第 ${nextDockPage} 页`);
    renderDockAndChrome();
  }

  function startScreenLock30s() {
    if (state.lockSeconds > 0 || lockInterval) return;
    state.lockSeconds = 30;
    logAction('按下 SCREEN 30 sec. LOCK（锁定触摸屏 30 秒）');
    render();
    lockInterval = setInterval(() => {
      state.lockSeconds -= 1;
      if (state.lockSeconds <= 0) {
        clearInterval(lockInterval);
        lockInterval = null;
        state.lockSeconds = 0;
        logAction('30 秒清洁锁屏自动解除');
      }
      renderMasks();
      renderHardkeys();
    }, 1000);
  }

  function cancelScreenLock() {
    if (lockInterval) {
      clearInterval(lockInterval);
      lockInterval = null;
    }
    state.lockSeconds = 0;
  }

  function handleHardkey(id) {
    if (id === 'screenLock' && state.lockSeconds > 0) return;
    if (id === 'emer') {
      playEmerMechanicalClick();
    } else {
      playHardkeyClick();
    }
    switch (id) {
      case 'emer':
        state.hardkeys.emer = !state.hardkeys.emer;
        logAction(`硬按键 EMER → ${state.hardkeys.emer ? '接通应急呼叫' : '复位'}`);
        break;
      case 'pedPower':
        state.hardkeys.pedPower = !state.hardkeys.pedPower;
        logAction(`硬按键 PED POWER → ${state.hardkeys.pedPower ? 'ON' : 'OFF'}`);
        break;
      case 'lightsMain':
        state.lights.mainOn = !state.lights.mainOn;
        logAction(`硬按键 LIGHTS MAIN ON/OFF → 主照明 ${state.lights.mainOn ? '开启' : '关闭'}`);
        break;
      case 'lavMaint':
        state.hardkeys.lavMaint = !state.hardkeys.lavMaint;
        logAction(`硬按键 LAV MAINT → ${state.hardkeys.lavMaint ? '激活' : '关闭'}`);
        break;
      case 'screenLock':
        startScreenLock30s();
        return;
      case 'evacCmd':
        state.faults.evac = true;
        logAction('硬按键 EVAC CMD → 触发客舱撤离警报！');
        syncAlarmLoop();
        break;
      case 'evacReset':
        state.faults.evac = false;
        logAction('硬按键 EVAC RESET → 解除撤离警报');
        syncAlarmLoop();
        break;
      case 'smokeReset':
        state.faults.smoke = false;
        logAction('硬按键 SMOKE RESET → 消音并复位烟雾告警');
        syncAlarmLoop();
        break;
    }
    render();
  }

  function initQuickNav() {
    if (!el.quickNavGrid) return;
    ['status', ...PAGE_ORDER].forEach((pageKey) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qnav-btn';
      btn.dataset.page = pageKey;
      btn.textContent = PAGE_LABELS[pageKey];
      btn.addEventListener('click', () => goToPage(pageKey));
      el.quickNavGrid.appendChild(btn);
    });
  }

  function bindGlobalEvents() {
    el.btnCaut.addEventListener('click', () => {
      playTouchBeep();
      if (state.faults.smoke) {
        state.page = 'smoke';
        showToast('告警：后洗手间烟雾探测触发 (AFT LAV SMOKE)');
        render();
      } else if (hasAnyDoorOpen()) {
        state.page = 'doors';
        showToast('告警：存在未关闭/未预位舱门');
        render();
      } else if (state.faults.evac) {
        showToast('紧急撤离指令 (EVAC CMD) 激活中');
      } else {
        showToast('CAUT：当前无客舱告警');
      }
    });

    el.btnScreenOff.addEventListener('click', () => {
      state.screenOff = true;
      playTouchBeep();
      logAction('按下 Screen Off（熄屏）');
      renderMasks();
    });

    el.screenOffMask.addEventListener('click', () => {
      state.screenOff = false;
      playTouchBeep();
      logAction('轻触屏幕唤醒');
      renderMasks();
    });

    el.btnCabinReady.addEventListener('click', () => {
      state.cabinReady = !state.cabinReady;
      playTouchBeep();
      logAction(`CABIN READY → ${state.cabinReady ? '已就绪 (GREEN)' : '取消'}`);
      renderDockAndChrome();
    });

    el.btnCabinStatus.addEventListener('click', () => goToPage('status'));

    el.dockButtons.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.page) goToPage(btn.dataset.page);
      else if (btn.dataset.action === 'prev') switchDockPage(1);
      else if (btn.dataset.action === 'next') switchDockPage(2);
    });

    el.coverClosedTrigger.addEventListener('click', () => {
      state.coverOpen = true;
      playCoverFlip();
      logAction('掀开底部防误触保护盖');
      renderHardkeys();
    });

    el.coverCloseBar.addEventListener('click', () => {
      state.coverOpen = false;
      playCoverFlip();
      logAction('合上底部防误触保护盖');
      renderHardkeys();
    });

    el.hardkeyBay.querySelectorAll('[data-hk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.coverOpen) return;
        handleHardkey(btn.dataset.hk);
      });
    });

    if (el.btnSound) {
      el.btnSound.addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        if (state.soundEnabled) playTouchBeep();
        syncAlarmLoop();
        renderInstructorUI();
      });
    }

    if (el.btnInstructor && el.drawer) {
      el.btnInstructor.addEventListener('click', () => {
        el.drawer.classList.toggle('hidden');
        el.drawer.setAttribute('aria-hidden', String(el.drawer.classList.contains('hidden')));
      });
    }

    if (el.btnCloseDrawer && el.drawer) {
      el.btnCloseDrawer.addEventListener('click', () => {
        el.drawer.classList.add('hidden');
        el.drawer.setAttribute('aria-hidden', 'true');
      });
    }

    if (el.faultSmoke) {
      el.faultSmoke.addEventListener('click', () => {
        state.faults.smoke = !state.faults.smoke;
        logAction(state.faults.smoke ? '教员注入特情：后洗手间烟雾告警 (LAV SMOKE)' : '教员解除烟雾告警');
        syncAlarmLoop();
        render();
      });
    }

    if (el.faultDoor2l) {
      el.faultDoor2l.addEventListener('click', () => {
        state.doorsOpen['2L'] = !state.doorsOpen['2L'];
        if (state.doorsOpen['2L']) playCabinChime();
        logAction(state.doorsOpen['2L'] ? '教员注入特情：2L 舱门未预位 / 开启' : '教员解除 2L 舱门告警');
        render();
      });
    }

    if (el.faultEvac) {
      el.faultEvac.addEventListener('click', () => {
        state.faults.evac = !state.faults.evac;
        logAction(state.faults.evac ? '教员注入特情：EVAC 撤离警报' : '教员解除 EVAC 撤离警报');
        syncAlarmLoop();
        render();
      });
    }

    if (el.faultClearAll) {
      el.faultClearAll.addEventListener('click', () => {
        state.faults.smoke = false;
        state.faults.evac = false;
        Object.keys(state.doorsOpen).forEach((k) => (state.doorsOpen[k] = false));
        state.hardkeys.emer = false;
        cancelScreenLock();
        syncAlarmLoop();
        logAction('教员一键清除所有特情与锁屏');
        render();
      });
    }

    if (el.btnClearLog && el.actionLog) {
      el.btnClearLog.addEventListener('click', () => {
        el.actionLog.innerHTML = '';
      });
    }

    if (el.evacAudioInput) {
      el.evacAudioInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        file.arrayBuffer().then((buf) => {
          setCustomEvacBytes(buf, file.name);
          logAction(`已导入自定义 EVAC 音频：${file.name}`);
        });
        e.target.value = '';
      });
    }

    if (el.evacAudioReset) {
      el.evacAudioReset.addEventListener('click', () => {
        setCustomEvacBytes(null, '内置空客高频蜂鸣音');
        logAction('已恢复内置 EVAC 蜂鸣音');
      });
    }


    const btnGuide = document.getElementById('btn-guide');
    const guideOverlay = document.getElementById('guide-modal-overlay');
    const btnCloseGuide = document.getElementById('btn-close-guide');
    const toggleGuideModal = (open) => {
      if (!guideOverlay) return;
      guideOverlay.classList.toggle('hidden', !open);
      guideOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open) {
        const body = guideOverlay.querySelector('.guide-modal-body');
        if (body) body.scrollTop = 0;
      }
    };
    if (btnGuide && guideOverlay) {
      btnGuide.addEventListener('click', () => {
        playTouchBeep();
        toggleGuideModal(true);
      });
    }
    if (btnCloseGuide) {
      btnCloseGuide.addEventListener('click', () => {
        playTouchBeep();
        toggleGuideModal(false);
      });
    }
    if (guideOverlay) {
      guideOverlay.addEventListener('click', (e) => {
        if (e.target === guideOverlay) toggleGuideModal(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !guideOverlay.classList.contains('hidden')) {
          toggleGuideModal(false);
        }
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.faults.evac && state.soundEnabled) {
        const ctx = ensureAudio();
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        if (evacHasCustomAudio && !evacSourceNode && !evacStarting) {
          startCustomEvacAudio();
        }
      }
    });
  }

  initQuickNav();
  bindGlobalEvents();
  applyLcdBrightness();
  updateEvacAudioUI();
  probeDefaultEvacAudio();
  logAction('A330 FAP 1:1 数字仿真系统已就绪');
  render();
})();
