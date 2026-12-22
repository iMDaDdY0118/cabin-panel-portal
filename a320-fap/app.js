(() => {
  'use strict';

  // ==================== 全局状态 ====================
  const DEFAULT_TEMPS = {
    FWD: 22.0,
    AFT: 21.5,
  };

  const TEMP_ZONES = [
    { id: 'FWD', title: 'FWD CABIN', btnLabel: ['FWD'], side: 'left', top: 30.5 },
    { id: 'AFT', title: 'AFT CABIN', btnLabel: ['AFT'], side: 'right', top: 57.5 },
  ];

  const DOOR_DEFS = [
    { id: '1L', side: 'L', y: 86, h: 28, x: 35.8, tilt: 9.0, label: '1L', canDisarm: true },
    { id: '1R', side: 'R', y: 86, h: 28, x: 77.7, tilt: -9.0, label: '1R', canDisarm: true },
    { id: 'EMER_FWD_L', side: 'L', y: 314, h: 24, x: 31.4, tilt: 0, label: 'FWD L', overwing: 'L' },
    { id: 'EMER_AFT_L', side: 'L', y: 348, h: 24, x: 31.4, tilt: 0, label: 'AFT L', overwing: 'L' },
    { id: 'EMER_FWD_R', side: 'R', y: 314, h: 24, x: 82.1, tilt: 0, label: 'FWD R', overwing: 'R' },
    { id: 'EMER_AFT_R', side: 'R', y: 348, h: 24, x: 82.1, tilt: 0, label: 'AFT R', overwing: 'R' },
    { id: '4L', side: 'L', y: 590, h: 28, x: 35.4, tilt: -5.5, label: '4L', canDisarm: true },
    { id: '4R', side: 'R', y: 590, h: 28, x: 78.1, tilt: 5.5, label: '4R', canDisarm: true },
  ];

  const DOCK1_PAGES = ['audio', 'lights', 'doors', 'temp', 'water', 'smoke', 'seat', 'sysinfo'];
  const DOCK2_PAGES = ['prog', 'layout', 'level', 'mcdu', 'swload', 'setup'];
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
    mcdu: 'CIDS MCDU MENU',
    swload: 'SOFTWARE LOADING',
    setup: 'FAP SET-UP',
  };

  const PAGE_SUBTITLES = {
    prog: 'ACTIVE LAYOUT: 1 MODIFIED - COUNT 002',
    level: 'ACTIVE LAYOUT: 1 MODIFIED - COUNT 002',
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
      { type: 'page', page: 'mcdu', lines: ['CIDS', 'MCDU'] },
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
      handRail: true,
      rlOn: false,
      fwdEntry: 'BRT',
      aftEntry: 'BRT',
      fwdCabin: 'BRT',
      aftCabin: 'BRT',
    },
    doors: {
      '1L': 'open',
      '1R': 'disarmed',
      'EMER_FWD_L': 'armed',
      'EMER_AFT_L': 'armed',
      'EMER_FWD_R': 'armed',
      'EMER_AFT_R': 'armed',
      '4L': 'disarmed',
      '4R': 'disarmed',
    },
    water: {
      potablePct: 60,
      wastePct: 5,
    },
    seat: {
      paxCall: false,
      readingLight: false,
      chimeInhibit: false,
    },
    momentary: {
      rlReset: false,
      waterResetWarn: false,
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
      stage: 'ready', // 'loading' | 'ready'
      progress: 0,
    },
    setup: {
      brightness: 0,
      loudspeaker: 30,
      headphone: 30,
      touchClick: true,
      camInSlot: 'Z054H6045370',
      obrmInSlot: 'Z064H000034D',
    },
    keypad: {
      prog: { code: '', unlocked: false, error: false },
      layout: { code: '', unlocked: false, error: false },
      level: { code: '', unlocked: false, error: false },
      mcdu: { code: '', unlocked: false, error: false },
    },
    hardkeys: {
      emer: false,
      pedPower: true,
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
    faultDoor1l: document.getElementById('fault-door1l'),
    faultDisarmed: document.getElementById('fault-disarmed'),
    faultEvac: document.getElementById('fault-evac'),
    faultClearAll: document.getElementById('fault-clear-all'),
    badgeSmoke: document.getElementById('badge-smoke'),
    badgeDoor1l: document.getElementById('badge-door1l'),
    badgeDisarmed: document.getElementById('badge-disarmed'),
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
    return Math.max(0.15, state.setup.loudspeaker / 100);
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
    gain.gain.exponentialRampToValueAtTime(gainVal * volumeScale(), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTouchBeep() {
    if (!state.setup.touchClick) return;
    playTone(960, 0.045, 'sine', 0.08);
  }

  function playHardkeyClick() {
    playTone(210, 0.055, 'triangle', 0.14);
    playTone(110, 0.045, 'sine', 0.1, 0.015);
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
    playTone(340, 0.05, 'triangle', 0.1);
    playTone(520, 0.04, 'sine', 0.06, 0.03);
  }

  function playCabinChime() {
    playTone(880, 0.24, 'sine', 0.1, 0);
    playTone(659.25, 0.34, 'sine', 0.1, 0.22);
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
    playTone(1760, 0.12, 'square', 0.06, 0);
    playTone(1760, 0.12, 'square', 0.06, 0.18);
    playTone(1760, 0.12, 'square', 0.06, 0.36);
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
    return Object.values(state.doors).some((s) => s === 'open');
  }

  function hasAnySlideDisarmed() {
    return Object.values(state.doors).some((s) => s === 'disarmed');
  }

  function hasAnyFault() {
    return state.faults.smoke || state.faults.evac;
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

  function applyLcdBrightness() {
    const b = 0.84 + (state.setup.brightness / 100) * 0.28;
    if (el.lcdSurface) {
      el.lcdSurface.style.setProperty('--lcd-brightness', b.toFixed(3));
    }
  }

  // ==================== SVG 矢量图形生成器（1:1 复刻 A320 窄体机身/温度计/水箱） ====================
  function lightColor(level) {
    if (!state.lights.mainOn || !level) return '#6c7582';
    switch (level) {
      case 'BRT': return '#fff619';
      case 'DIM 1': return '#dfd608';
      case 'DIM 2': return '#b3ac28';
      default: return '#6c7582';
    }
  }

  function doorColors(doorState) {
    switch (doorState) {
      case 'open': return { fill: '#ff2317', stroke: '#6b0000' };
      case 'disarmed': return { fill: '#e8d019', stroke: '#5c4e00' };
      default: return { fill: '#77e800', stroke: '#254d00' };
    }
  }

  function buildFuselageSvg({ mode, showDoorLabels = false }) {
    const vb = showDoorLabels ? '0 0 380 680' : '0 0 120 680';
    const ox = showDoorLabels ? 130 : 0;

    let overlay = '';

    if (mode === 'lights') {
      const cFE = lightColor(state.lights.fwdEntry);
      const cFC = lightColor(state.lights.fwdCabin);
      const cAC = lightColor(state.lights.aftCabin);
      const cAE = lightColor(state.lights.aftEntry);
      overlay = `
        <rect x="${ox + 41}" y="114" width="38" height="14" fill="${cFE}" stroke="#353e49" stroke-width="1.2"/>
        <rect x="${ox + 43}" y="136" width="34" height="58" fill="${cFC}" stroke="#353e49" stroke-width="1.2"/>
        <text x="${ox + 60}" y="154" text-anchor="middle" font-size="11.5" font-family="Arial,sans-serif" fill="#1b2028">FWD</text>
        <rect x="${ox + 43}" y="196" width="34" height="378" fill="${cAC}" stroke="#353e49" stroke-width="1.2"/>
        <text x="${ox + 60}" y="214" text-anchor="middle" font-size="11.5" font-family="Arial,sans-serif" fill="#1b2028">AFT</text>
        <rect x="${ox + 41}" y="582" width="38" height="14" fill="${cAE}" stroke="#353e49" stroke-width="1.2"/>
      `;
    } else if (mode === 'doors') {
      overlay = DOOR_DEFS.map((d) => {
        const dState = state.doors[d.id] || 'armed';
        const { fill, stroke } = doorColors(dState);
        const transform = d.tilt ? ` transform="rotate(${d.tilt} ${ox + d.x + 3.25} ${d.y + d.h / 2})"` : '';
        let labelHtml = '';
        if (showDoorLabels) {
          if (d.overwing) {
            const lx = d.side === 'L' ? ox + 12 : ox + 108;
            const anchor = d.side === 'L' ? 'end' : 'start';
            labelHtml = `<text x="${lx}" y="${d.y + d.h / 2 + 4.5}" text-anchor="${anchor}" font-size="12.5" font-weight="600" fill="#ffffff">${d.label}</text>`;
          } else {
            const lx = d.side === 'L' ? ox + 4 : ox + 116;
            const anchor = d.side === 'L' ? 'end' : 'start';
            labelHtml = `<text x="${lx}" y="${d.y + d.h / 2 + 4.5}" text-anchor="${anchor}" font-size="13.5" font-weight="600" fill="#ffffff">${d.label}</text>`;
            if (dState === 'disarmed') {
              const disX = d.side === 'L' ? ox - 32 : ox + 146;
              labelHtml += `<text x="${disX}" y="${d.y + d.h / 2 + 4.5}" text-anchor="${anchor}" font-size="12" font-weight="600" fill="#e8d019">SLIDE DISARMED</text>`;
            }
          }
        }
        let doorSvg = `<rect x="${ox + d.x}" y="${d.y}" width="6.5" height="${d.h}" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="1.2"${transform}/>`;
        if (dState === 'open') {
          const openX = d.side === 'L' ? ox + d.x - 6.5 : ox + d.x + 6.5;
          const openY = d.y - d.h + 2;
          doorSvg = `
            <rect x="${ox + d.x}" y="${d.y}" width="6.5" height="${d.h}" rx="1" fill="#ffffff" stroke="#3a4654" stroke-width="1.2"${transform}/>
            <rect x="${openX}" y="${openY}" width="6.5" height="${d.h - 2}" rx="1" fill="#ff2317" stroke="#6b0000" stroke-width="1.2"/>
          `;
        }
        return `
          <g>
            ${doorSvg}
            ${labelHtml}
          </g>
        `;
      }).join('');

      if (showDoorLabels) {
        overlay += `
          <text x="${ox + 12}" y="294" text-anchor="end" font-size="12.5" font-weight="600" fill="#ffffff">EMER EXIT</text>
          <text x="${ox + 108}" y="294" text-anchor="start" font-size="12.5" font-weight="600" fill="#ffffff">EMER EXIT</text>
        `;
      }
    } else if (mode === 'temp') {
      const blocks = [
        { id: 'FWD', y: 108, h: 196, cy: 206 },
        { id: 'AFT', y: 320, h: 266, cy: 452 },
      ];
      overlay = blocks.map((b) => {
        const val = formatHalfTemp(state.actualTemps[b.id]);
        const selected = state.page === 'temp' && state.selectedTempZone === b.id;
        return `
          <rect x="${ox + 41}" y="${b.y}" width="38" height="${b.h}" fill="#54e0ff" stroke="${selected ? '#79ee00' : '#3a8ea6'}" stroke-width="${selected ? '2.4' : '1'}"/>
          <text data-fuselage-temp="${b.id}" x="${ox + 60}" y="${b.cy}" text-anchor="middle" font-size="13.5" font-weight="500" fill="#132b3a">${val}</text>
        `;
      }).join('') + `
        <text x="${ox + 60}" y="638" text-anchor="middle" font-size="13.5" fill="#2c3744">°C</text>
      `;
    } else if (mode === 'water' || mode === 'smoke') {
      const lavs = [
        [39, 108],
        [39, 576], [70, 576],
      ];
      overlay = lavs.map(([lx, ly]) =>
        `<rect x="${ox + lx}" y="${ly}" width="11" height="11" fill="#ebe9de" stroke="#5c6570" stroke-width="1"/>`
      ).join('');
      if (mode === 'smoke' && state.faults.smoke) {
        overlay += `
          <rect x="${ox + 30}" y="562" width="60" height="36" rx="4" fill="#ff2418" stroke="#fff3cd" stroke-width="2">
            <animate attributeName="opacity" values="1;0.4;1" dur="0.7s" repeatCount="indefinite"/>
          </rect>
          <text x="${ox + 60}" y="585" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">SMOKE</text>
        `;
      }
    } else if (mode === 'audio') {
      const barX = ox + 45;
      const barY = 240;
      const barW = 30;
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
        <rect x="${ox + 40}" y="174" width="40" height="34" fill="#dceee6" stroke="#3c5060" stroke-width="1.3"/>
        <text x="${ox + 60}" y="196" text-anchor="middle" font-size="13.5" font-weight="700" font-family="Arial,sans-serif" fill="#14222c">${chanText}</text>
        <text x="${ox + 60}" y="228" text-anchor="middle" font-size="11.5" font-family="Arial,sans-serif" fill="#ffffff">CHAN.</text>
        <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" fill="#e8ece6" stroke="#3c5060" stroke-width="1.3"/>
        ${fillH > 0 ? `<rect x="${barX + inset}" y="${fillY.toFixed(2)}" width="${barW - inset * 2}" height="${fillH.toFixed(2)}" fill="#2350e0"/>` : ''}
        ${dividers}
        <text x="${ox + 60}" y="346" text-anchor="middle" font-size="11.5" font-family="Arial,sans-serif" fill="#ffffff">VOL.</text>
      `;
    } else if (mode === 'prog') {
      overlay = `
        <rect x="${ox + 41}" y="114" width="38" height="476" fill="#cdeaf8" stroke="#45657a" stroke-width="1.2"/>
        <line x1="${ox + 41}" y1="158" x2="${ox + 79}" y2="158" stroke="#45657a" stroke-width="1"/>
        <line x1="${ox + 41}" y1="194" x2="${ox + 79}" y2="194" stroke="#45657a" stroke-width="1"/>
        <line x1="${ox + 41}" y1="226" x2="${ox + 79}" y2="226" stroke="#45657a" stroke-width="1"/>
        <text x="${ox + 60}" y="142" text-anchor="middle" font-size="11.5" font-weight="600" fill="#182a38">SR 6</text>
        <text x="${ox + 60}" y="179" text-anchor="middle" font-size="11.5" font-weight="600" fill="#182a38">SR 7</text>
        <text x="${ox + 60}" y="213" text-anchor="middle" font-size="11.5" font-weight="600" fill="#182a38">SR 31</text>
        <text x="${ox + 60}" y="574" text-anchor="middle" font-size="11.5" font-weight="600" fill="#182a38">SR 56</text>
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
        <!-- 翼上紧急出口微凸翼缘 -->
        <rect x="${ox + 29}" y="316" width="6" height="20" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        <rect x="${ox + 85}" y="316" width="6" height="20" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        <rect x="${ox + 29}" y="350" width="6" height="20" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        <rect x="${ox + 85}" y="350" width="6" height="20" fill="#9ea8b6" stroke="#2c3540" stroke-width="1"/>
        ` : ''}

        <!-- A320 窄体主机身轮廓 -->
        <path d="M ${ox + 60} 10
                 C ${ox + 71} 22, ${ox + 82} 72, ${ox + 86} 145
                 L ${ox + 86} 535
                 C ${ox + 85} 592, ${ox + 80} 638, ${ox + 75} 666
                 L ${ox + 45} 666
                 C ${ox + 40} 638, ${ox + 35} 592, ${ox + 34} 535
                 L ${ox + 34} 145
                 C ${ox + 38} 72, ${ox + 49} 22, ${ox + 60} 10 Z"
              fill="url(#fuseGrad-${mode})" stroke="#2a333e" stroke-width="1.8"/>

        <!-- 驾驶舱 4 扇青色风挡 -->
        <path d="M ${ox + 59} 30 L ${ox + 59} 44 L ${ox + 49} 47 L ${ox + 52} 34 Z" fill="#8eedff" stroke="#293440" stroke-width="1.2"/>
        <path d="M ${ox + 61} 30 L ${ox + 68} 34 L ${ox + 71} 47 L ${ox + 61} 44 Z" fill="#8eedff" stroke="#293440" stroke-width="1.2"/>
        <path d="M ${ox + 50} 36 L ${ox + 47} 50 L ${ox + 42} 56 L ${ox + 45} 42 Z" fill="#77d8ee" stroke="#293440" stroke-width="1.2"/>
        <path d="M ${ox + 70} 36 L ${ox + 75} 42 L ${ox + 78} 56 L ${ox + 73} 50 Z" fill="#77d8ee" stroke="#293440" stroke-width="1.2"/>
        <line x1="${ox + 40}" y1="74" x2="${ox + 80}" y2="74" stroke="#2d3641" stroke-width="1.5"/>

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
      const stepPerTick = 0.025;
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

        <rect x="115" y="${tempToY(27.0)}" width="14" height="${tempToY(21.0) - tempToY(27.0)}" fill="#cdeef8" stroke="#5b788a" stroke-width="1"/>
        <line x1="115" y1="${cockpitY}" x2="129" y2="${cockpitY}" stroke="#20303d" stroke-width="2"/>

        <polygon points="122,${selectedY} 135,${selectedY - 9} 135,${selectedY + 9}" fill="#77e800" stroke="#224a00" stroke-width="1.2"/>

        <rect x="90" y="26" width="18" height="282" rx="9" fill="url(#glassTube)" stroke="#4c5664" stroke-width="1.4"/>
        <rect id="thermo-blue-col" x="92" y="${actualTop.toFixed(2)}" width="14" height="${(310 - actualTop).toFixed(2)}" fill="url(#blueCol)"/>
        <circle cx="99" cy="334" r="32" fill="url(#blueBulb)" stroke="#9fb4d4" stroke-width="2"/>
        <text id="thermo-bulb-val" x="99" y="339" text-anchor="middle" font-size="15.5" font-weight="700" fill="#ffffff">${formatHalfTemp(actualVal)}°C</text>
      </svg>
    `;
  }

  function buildWaterTanksSvg() {
    const wPct = state.water.potablePct;
    const wastePct = state.water.wastePct;
    const waterTopY = 232 - (wPct / 100) * 182;
    const wasteTopY = 232 - (wastePct / 100) * 182;
    const ticks = [100, 75, 50, 25, 0];

    const drawLeftRuler = (rx) => ticks.map((val) => {
      const y = 232 - (val / 100) * 182;
      return `
        <line x1="${rx - 8}" y1="${y}" x2="${rx}" y2="${y}" stroke="#ffffff" stroke-width="1.6"/>
        <text x="${rx - 13}" y="${y + 4.5}" text-anchor="end" font-size="13" font-weight="600" fill="#ffffff">${val}</text>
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

        <!-- Waste Quantity (1 Tank on A320) -->
        <text x="148" y="20" text-anchor="middle" font-size="14" font-weight="600" fill="#ffffff">WASTE QUANTITY</text>
        <text x="58" y="40" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">%</text>
        ${drawLeftRuler(72)}

        <rect x="82" y="50" width="132" height="182" fill="url(#cylGlass)" stroke="#a8b4c4" stroke-width="1.4"/>
        <ellipse cx="148" cy="50" rx="66" ry="8" fill="#dbe3ec" stroke="#b2becd"/>
        <rect x="82" y="${wasteTopY}" width="132" height="${232 - wasteTopY}" fill="rgba(118,130,145,0.52)"/>
        <ellipse cx="148" cy="232" rx="66" ry="8" fill="#8f9aa8" stroke="#c8d2de"/>

        <!-- Water Quantity (1 Tank on A320) -->
        <text x="392" y="20" text-anchor="middle" font-size="14" font-weight="600" fill="#ffffff">WATER QUANTITY</text>
        <text x="302" y="40" text-anchor="middle" font-size="13" font-weight="600" fill="#ffffff">%</text>
        ${drawLeftRuler(316)}

        <rect x="326" y="50" width="132" height="182" fill="url(#cylGlass)" stroke="#a8b4c4" stroke-width="1.4"/>
        <ellipse cx="392" cy="50" rx="66" ry="8" fill="#dbe3ec" stroke="#b2becd"/>
        <rect x="326" y="${waterTopY}" width="132" height="${232 - waterTopY}" fill="url(#waterFillGrad)"/>
        <ellipse cx="392" cy="${waterTopY}" rx="66" ry="7" fill="#4b7cff" stroke="#b5ceff" stroke-width="1"/>
        <ellipse cx="392" cy="232" rx="66" ry="8" fill="#1832b5" stroke="#c5d6f0" stroke-width="1.4"/>
      </svg>
    `;
  }

  // ==================== 共享密码键盘生成器 ====================
  const KEYPAD_MAX_LEN = 3;

  function buildKeypadCard({ pageKey, titleLines, footerText = '', cardStyle }) {
    const kp = state.keypad[pageKey];
    const len = kp.code.length;
    const digitsDisabled = len >= KEYPAD_MAX_LEN;
    const enterDisabled = len < KEYPAD_MAX_LEN;
    const displayText = '*'.repeat(len);
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const headerHtml = kp.error
      ? `<div class="keypad-header is-error"><div class="keypad-err-red">ACCESS CODE INCORRECT</div><div class="keypad-err-white">ENTER ACCESS CODE AGAIN</div></div>`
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
      const isLit = state.lights.mainOn && state.lights[group] === key;
      return `<button class="fap-btn ${isLit ? 'active-green' : ''}" data-light-group="${group}" data-light-val="${key}" type="button">${label}</button>`;
    };
    return `
      <div class="lights-top-bar">
        <button class="fap-btn lights-top-btn ${state.lights.mainOn ? 'active-green' : ''}" style="left:41.2%" data-light-toggle="mainOn" type="button"><span>Main</span><span>On/Off</span></button>
        <button class="fap-btn lights-top-btn ${state.lights.mainOn && state.lights.aisle ? 'active-green' : ''}" style="left:52.5%" data-light-toggle="aisle" type="button">AISLE</button>
        <button class="fap-btn lights-top-btn ${state.lights.mainOn && state.lights.wdo ? 'active-green' : ''}" style="left:58.8%" data-light-toggle="wdo" type="button">WDO</button>
        <button class="fap-btn lights-top-btn ${state.lights.handRail ? 'active-green' : ''}" style="left:69.5%" data-light-toggle="handRail" type="button"><span>Hand</span><span>Rail</span></button>
        <button class="fap-btn lights-top-btn ${state.lights.rlOn ? 'active-green' : ''}" style="left:81.5%" data-light-rl="set" type="button"><span>R/L</span><span>Set</span></button>
        <button class="fap-btn lights-top-btn ${state.momentary.rlReset ? 'active-green' : ''}" style="left:87.8%" data-light-rl="reset" data-momentary="rlReset" type="button"><span>R/L</span><span>Reset</span></button>
      </div>

      <div class="lights-fuselage-wrap">${buildFuselageSvg({ mode: 'lights' })}</div>

      <div class="fap-card lights-card" style="left:10.0%; top:32.5%; width:18.2%; height:12.2%;">
        <div class="fap-card-header">FWD ENTRY</div>
        <div class="lights-btn-row cols-3">
          ${mkBtn('fwdEntry', 'BRT')}${mkBtn('fwdEntry', 'DIM 1')}${mkBtn('fwdEntry', 'DIM 2')}
        </div>
      </div>

      <div class="fap-card lights-card" style="left:10.0%; top:66.5%; width:18.2%; height:12.2%;">
        <div class="fap-card-header">AFT ENTRY</div>
        <div class="lights-btn-row cols-3">
          ${mkBtn('aftEntry', 'BRT')}${mkBtn('aftEntry', 'DIM 1')}${mkBtn('aftEntry', 'DIM 2')}
        </div>
      </div>

      <div class="fap-card lights-card" style="left:40.4%; top:28.5%; width:23.6%; height:12.2%;">
        <div class="fap-card-header">FWD CABIN</div>
        <div class="lights-btn-row cols-4">
          ${mkBtn('fwdCabin', 'BRT')}${mkBtn('fwdCabin', 'DIM 1')}${mkBtn('fwdCabin', 'DIM 2')}<span></span>
        </div>
      </div>

      <div class="fap-card lights-card" style="left:40.4%; top:57.0%; width:23.6%; height:12.2%;">
        <div class="fap-card-header">AFT CABIN</div>
        <div class="lights-btn-row cols-4">
          ${mkBtn('aftCabin', 'BRT')}${mkBtn('aftCabin', 'DIM 1')}${mkBtn('aftCabin', 'DIM 2')}<span></span>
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
    const selectedVal = sel ? state.temps[sel] : 22.0;
    const actualVal = sel ? state.actualTemps[sel] : 22.0;

    return `
      <div class="temp-area-title">AREA SELECT</div>
      <div class="temp-fuselage-wrap">${buildFuselageSvg({ mode: 'temp' })}</div>

      ${TEMP_ZONES.map((z) => {
        const left = z.side === 'left' ? '59.8%' : '77.6%';
        const active = sel === z.id ? 'active-green' : '';
        return `
          <button class="fap-btn temp-zone-btn ${active}" style="left:${left}; top:${z.top}%;" data-temp-zone="${z.id}" type="button">
            <span>${z.btnLabel[0]}</span>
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
        <button class="fap-btn temp-reset-btn" id="btn-temp-reset" type="button">Reset</button>
        <div class="temp-reset-caption">
          RESET TO COCKPIT<br/>SELECTED TEMPERATURE<br/>(ALL AREAS)
        </div>
      </div>
    `;
  }

  function renderWaterPage() {
    return `
      <div class="water-tanks-area">${buildWaterTanksSvg()}</div>
      <button class="fap-btn water-resetwarn-btn ${state.momentary.waterResetWarn ? 'active-green' : ''}" id="btn-water-resetwarn" data-momentary="waterResetWarn" type="button">
        <span>Reset</span><span>Warn.</span>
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

  function renderSysInfoPage() {
    const activeFaultLines = [];
    if (state.faults.smoke) activeFaultLines.push('WARN: AFT LAVATORY SMOKE DETECTOR ACTIVE');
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

  // ==================== Dock 第 2 页：6 个工程与系统配置页面 ====================
  function renderProgPage() {
    const unlocked = state.keypad.prog.unlocked;
    const disCls = unlocked ? '' : 'disabled-key';
    return `
      ${buildKeypadCard({
        pageKey: 'prog',
        titleLines: ['ENTER ACCESS CODE', 'FOR CABIN PROGRAMMING'],
        footerText: 'ACTIVE LAYOUT: 1 MODIFIED',
        cardStyle: 'left:33.5%; top:24.0%; width:23.8%; height:46.5%;',
      })}

      <div class="prog-er-tag">ER</div>
      <div class="prog-fuselage-wrap">${buildFuselageSvg({ mode: 'prog' })}</div>

      <button class="fap-btn prog-zones-btn ${disCls}" data-prog-action="Cabin Zones" type="button">
        <span>Cabin</span><span>Zones</span>
      </button>

      <div class="fap-card prog-smoke-card" style="top:14.2%;">
        <div class="fap-card-header">FWD CABIN</div>
        <button class="fap-btn prog-smoke-btn ${disCls}" data-prog-action="FWD Smoke Prog." type="button"><span>Smoke</span><span>Prog.</span></button>
      </div>

      <div class="fap-card prog-smoke-card" style="top:28.8%;">
        <div class="fap-card-header">AFT CABIN</div>
        <button class="fap-btn prog-smoke-btn ${disCls}" data-prog-action="AFT Smoke Prog." type="button"><span>Smoke</span><span>Prog.</span></button>
      </div>

      <button class="fap-btn prog-save-btn ${disCls}" data-prog-action="Save" type="button">Save</button>
    `;
  }

  function renderLayoutPage() {
    const unlocked = state.keypad.layout.unlocked;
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
            <div class="layout-row">
              <div>
                <strong>LAYOUT 1</strong><br/>
                CHINA EASTERN<br/>
                TestCAM Z054H604537A<br/>
                A320NEO
              </div>
              <div class="layout-row-meta">
                <span>09.10.2025</span>
              </div>
            </div>
            <div class="layout-row">
              <div>
                <strong>LAYOUT 1 MODIFIED</strong><br/>
                AUDIO LEVEL MODIFIED
              </div>
              <div class="layout-row-meta">
                <span>11.12.2025</span>
                <span class="layout-active-tag">ACTIVE</span>
              </div>
            </div>
          </div>

          <div class="layout-side-col">
            <div class="layout-side-group">
              <button class="fap-btn ${unlocked ? '' : 'disabled-key'}" type="button">▲</button>
              <button class="fap-btn ${unlocked ? '' : 'disabled-key'}" type="button">▼</button>
              <div class="layout-view-lbl">View<br/>Selection:</div>
              <button class="fap-btn ${state.layoutView === 'CIDS' ? 'active-green' : ''} ${unlocked ? '' : 'disabled-key'}" data-layout-view="CIDS" type="button">CIDS</button>
              <button class="fap-btn ${state.layoutView === 'SDF' ? 'active-green' : ''} ${unlocked ? '' : 'disabled-key'}" data-layout-view="SDF" type="button">SDF</button>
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

      <div class="fap-card level-card" style="top:13.8%;">
        <div class="fap-card-header">CABIN ZONES</div>
        <button class="fap-btn level-adjust-btn ${disCls}" data-level-action="CABIN ZONES" type="button">Adjust</button>
      </div>
      <div class="fap-card level-card" style="top:28.4%;">
        <div class="fap-card-header">ATTENDANT AREAS</div>
        <button class="fap-btn level-adjust-btn ${disCls}" data-level-action="ATTENDANT AREAS" type="button">Adjust</button>
      </div>
      <div class="fap-card level-card" style="top:43.0%;">
        <div class="fap-card-header">LAVATORIES</div>
        <button class="fap-btn level-adjust-btn ${disCls}" data-level-action="LAVATORIES" type="button">Adjust</button>
      </div>
    `;
  }

  function renderMcduPage() {
    const unlocked = state.keypad.mcdu.unlocked;
    return `
      <div class="fap-card mcdu-chassis">
        <div class="mcdu-header-lbl">MCDU</div>
        <div class="mcdu-main-row">
          <div class="mcdu-lsk-col">
            ${Array.from({ length: 6 }, () => `<button class="fap-btn mcdu-lsk-btn ${unlocked ? '' : 'disabled-key'}" type="button"></button>`).join('')}
          </div>
          <div class="mcdu-crt">
            <div>&lt;CIDS</div>
            <div>${unlocked ? 'MCDU INTERFACE READY<br/>SYSTEM NORMAL' : ''}</div>
            <div style="font-size:1.2cqw;color:#8aa2bc;">${unlocked ? '&lt;RETURN' : ''}</div>
          </div>
          <div class="mcdu-lsk-col">
            ${Array.from({ length: 6 }, () => `<button class="fap-btn mcdu-lsk-btn ${unlocked ? '' : 'disabled-key'}" type="button"></button>`).join('')}
          </div>
        </div>
      </div>

      ${buildKeypadCard({
        pageKey: 'mcdu',
        titleLines: ['ENTER ACCESS CODE', 'FOR MCDU'],
        cardStyle: 'left:37.5%; top:21.5%; width:24.2%; height:44.5%;',
      })}

      <div class="fap-card mcdu-page-box">
        <button class="fap-btn disabled-key" type="button"><span>Prev.</span><span>Page</span></button>
        <button class="fap-btn disabled-key" type="button"><span>Next</span><span>Page</span></button>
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
            <div class="swload-progress-fill" style="width:${state.swLoading.progress}%;"></div>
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

  function renderSetupPage() {
    const s = state.setup;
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
                <button class="fap-btn setup-step-btn" data-setup-step="brightness:10" type="button">+</button>
                <button class="fap-btn setup-step-btn" data-setup-step="brightness:-10" type="button">-</button>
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
                  <button class="fap-btn setup-step-btn" data-setup-step="loudspeaker:10" type="button">+</button>
                  <button class="fap-btn setup-step-btn" data-setup-step="loudspeaker:-10" type="button">-</button>
                </div>
              </div>
            </div>

            <div class="setup-ctrl-unit">
              <div class="setup-sub-lbl">HEADPHONE</div>
              <div class="setup-readout">${s.headphone} %</div>
              <div class="setup-slider-pair">
                <div class="setup-vtrack"><div class="setup-vfill" style="height:${s.headphone}%;"></div></div>
                <div class="setup-step-col">
                  <button class="fap-btn setup-step-btn" data-setup-step="headphone:10" type="button">+</button>
                  <button class="fap-btn setup-step-btn" data-setup-step="headphone:-10" type="button">-</button>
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
        <button class="fap-btn setup-remove-btn ${state.momentary.camRemove ? 'active-green' : ''}" data-slot-remove="camRemove" type="button">Remove</button>
      </div>

      <div class="fap-card setup-slot-card" style="left:62.8%;">
        <div class="setup-sub-lbl">IN SLOT</div>
        <div class="setup-slot-id">${s.obrmInSlot}</div>
        <div class="setup-slot-badge">OBRM</div>
        <button class="fap-btn setup-remove-btn ${state.momentary.obrmRemove ? 'active-green' : ''}" data-slot-remove="obrmRemove" type="button">Remove</button>
      </div>
    `;
  }

  // ==================== 事件绑定 ====================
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
        const turningOff = state.lights.mainOn && state.lights[group] === val;
        state.lights.mainOn = true;
        state.lights[group] = turningOff ? null : val;
        playTouchBeep();
        logAction(`调节灯光 ${group} → ${turningOff ? 'OFF' : val}`);
        render();
      });
    });

    el.lcdContent.querySelectorAll('[data-light-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.lightToggle;
        state.lights[k] = !state.lights[k];
        playTouchBeep();
        logAction(`切换 ${k} → ${state.lights[k] ? 'ON' : 'OFF'}`);
        render();
      });
    });

    el.lcdContent.querySelectorAll('[data-light-rl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.lightRl;
        if (val === 'set') {
          clearMomentaryFlash('rlReset');
          state.lights.rlOn = true;
        } else {
          state.lights.rlOn = false;
          triggerMomentaryFlash('rlReset');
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

    // Water / Waste Reset Warn.
    const waterResetWarn = document.getElementById('btn-water-resetwarn');
    if (waterResetWarn) {
      waterResetWarn.addEventListener('click', () => {
        triggerMomentaryFlash('waterResetWarn');
        playTouchBeep();
        logAction('按下 Water/Waste Reset Warn.');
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
          if (p === 'layout') state.layoutView = 'CIDS';
          playTouchBeep();
          logAction(`${PAGE_LABELS[p]} 已重新锁定`);
          render();
        }
      });
    });

    // Layout Selection view toggle
    el.lcdContent.querySelectorAll('[data-layout-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.keypad.layout.unlocked) return;
        state.layoutView = btn.dataset.layoutView;
        playTouchBeep();
        logAction(`Layout Selection View → ${state.layoutView}`);
        render();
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
        state.setup.brightness = 0;
        state.setup.loudspeaker = 30;
        state.setup.headphone = 30;
        state.setup.touchClick = true;
        applyLcdBrightness();
        triggerMomentaryFlash('setupDefault');
        playTouchBeep();
        logAction('FAP Set-up 恢复出厂默认 (0% / 30% / 30% / ON)');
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
        const label = isPrev ? 'Previous Dock Page' : 'Next Dock Page';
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
    const sub = PAGE_SUBTITLES[state.page] || '';
    el.lcdSubtitle.textContent = sub;
    el.lcdSubtitle.classList.toggle('hidden', !sub);

    el.btnCaut.classList.toggle('active-amber', hasAnyFault());
    el.btnCabinReady.classList.toggle('hidden', state.page !== 'status');
    el.btnCabinReady.classList.toggle('active-green', state.cabinReady);
    el.btnCabinStatus.classList.toggle('active-green', state.page === 'status');

    renderDockButtons();
    el.dockProgressFill.style.transform = state.dockPage === 2 ? 'translateX(92%)' : 'translateX(0%)';

    if (state.faults.evac) {
      el.lcdAlertBanner.textContent = 'EVACUATION COMMAND ACTIVE';
      el.lcdAlertBanner.classList.remove('hidden');
    } else if (state.faults.smoke && state.page === 'smoke') {
      el.lcdAlertBanner.textContent = 'AFT LAVATORY SMOKE DETECTED';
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

    if (el.faultDoor1l && el.badgeDoor1l) {
      const open1l = state.doors['1L'] === 'open';
      el.faultDoor1l.classList.toggle('fault-active', open1l);
      el.badgeDoor1l.textContent = open1l ? '开启' : '正常';
    }

    if (el.faultDisarmed && el.badgeDisarmed) {
      const disarmed = hasAnySlideDisarmed();
      el.faultDisarmed.classList.toggle('fault-active', disarmed);
      el.badgeDisarmed.textContent = disarmed ? '已解除' : '正常';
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
      case 'mcdu': html = renderMcduPage(); break;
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
    state.swLoading.progress = 18;
    render();
    swLoadTimer = setInterval(() => {
      state.swLoading.progress += 14;
      if (state.swLoading.progress >= 100) {
        clearSwLoadTimer();
        state.swLoading.progress = 100;
        state.swLoading.stage = 'ready';
        render();
        return;
      }
      const fill = el.lcdContent.querySelector('.swload-progress-fill');
      if (fill) fill.style.width = `${state.swLoading.progress}%`;
    }, 180);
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
    logAction('按下 SCREEN 30sec. LOCK（锁定触摸屏 30 秒）');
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
        goToPage('smoke');
        showToast('WARN: AFT LAVATORY SMOKE DETECTED');
      } else if (hasAnyDoorOpen()) {
        goToPage('doors');
        showToast('CAUT: DOOR NOT CLOSED');
      } else if (state.faults.evac) {
        showToast('EVACUATION COMMAND ACTIVE');
      } else {
        showToast('CAUT: NO ACTIVE WARNING');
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

    if (el.faultDoor1l) {
      el.faultDoor1l.addEventListener('click', () => {
        const opening = state.doors['1L'] !== 'open';
        state.doors['1L'] = opening ? 'open' : 'armed';
        if (opening) playCabinChime();
        logAction(opening ? '教员注入特情：1L 舱门开启 (1L OPEN)' : '教员恢复 1L 舱门关闭预位');
        render();
      });
    }

    if (el.faultDisarmed) {
      el.faultDisarmed.addEventListener('click', () => {
        const disarming = !hasAnySlideDisarmed();
        ['1R', '4L', '4R'].forEach((d) => {
          state.doors[d] = disarming ? 'disarmed' : 'armed';
        });
        logAction(disarming ? '教员注入特情：1R/4L/4R 滑梯解除预位 (SLIDE DISARMED)' : '教员恢复 1R/4L/4R 滑梯预位');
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
        Object.keys(state.doors).forEach((k) => (state.doors[k] = 'armed'));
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
  logAction('A320neo FAP 1:1 数字仿真系统已就绪');
  render();
})();
