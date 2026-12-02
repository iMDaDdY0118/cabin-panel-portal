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

  const PAGE_ORDER = ['lights', 'doors', 'temp', 'water', 'smoke', 'seat', 'sysinfo'];
  const PAGE_LABELS = {
    status: 'CABIN STATUS',
    lights: 'CABIN LIGHTING',
    doors: 'DOORS / SLIDES',
    temp: 'CABIN TEMPERATURE',
    water: 'WATER / WASTE',
    smoke: 'SMOKE DETECTION',
    seat: 'SEAT SETTINGS',
    sysinfo: 'SYSTEM INFO',
  };

  const state = {
    page: 'status',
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
      rl: null, // 'on' | 'off' | null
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
      potablePct: 100,
      wasteLPct: 8,
      wasteRPct: 8,
      preSelectPct: 100,
      preSelectActive: false,
    },
    seat: {
      paxCall: false,
      readingLight: false,
      chimeInhibit: false,
    },
    sysInfoTab: 'cids',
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
    lcdTitle: document.getElementById('lcd-title'),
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
  let evacRawBytes = null;
  let evacAudioBuffer = null;
  let evacSourceNode = null;
  let evacHasCustomAudio = false;
  let evacAudioLabel = '内置空客高频蜂鸣音';
  let evacLoadToken = 0;

  function updateEvacAudioUI() {
    if (el.evacAudioName) el.evacAudioName.textContent = evacAudioLabel;
    if (el.evacAudioReset) el.evacAudioReset.classList.toggle('hidden', !evacHasCustomAudio);
  }

  function stopCustomEvacAudio() {
    if (evacSourceNode) {
      try {
        evacSourceNode.stop();
        evacSourceNode.disconnect();
      } catch (_) {}
      evacSourceNode = null;
    }
  }

  async function startCustomEvacAudio() {
    if (!evacHasCustomAudio || !state.faults.evac || !state.soundEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const token = evacLoadToken;
    if (!evacAudioBuffer && evacRawBytes) {
      try {
        evacAudioBuffer = await ctx.decodeAudioData(evacRawBytes.slice(0));
      } catch (_) {
        return;
      }
    }
    if (token !== evacLoadToken || !evacAudioBuffer || !state.faults.evac || !state.soundEnabled) return;
    stopCustomEvacAudio();
    const src = ctx.createBufferSource();
    src.buffer = evacAudioBuffer;
    src.loop = true;
    src.connect(ctx.destination);
    src.start(0);
    evacSourceNode = src;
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

    tryLoadUrl('./assets/evac.wav').then((loaded) => {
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
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playTouchBeep() { playTone(960, 0.045, 'sine', 0.06); }
  function playHardkeyClick() {
    playTone(210, 0.055, 'triangle', 0.12);
    playTone(110, 0.045, 'sine', 0.09, 0.015);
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

  // ==================== SVG 矢量图形生成器（1:1 复刻 A330 机身/温度计/水箱） ====================
  function lightColor(level) {
    if (!state.lights.mainOn) return '#7c8694';
    switch (level) {
      case 'BRT': return '#f4ee00';
      case 'DIM 1': return '#e6de00';
      case 'DIM 2': return '#9ea022';
      case 'Night': return '#223b6b';
      default: return '#e6de00';
    }
  }

  function lightTextColor(level) {
    return state.lights.mainOn && level === 'Night' ? '#b8d0ff' : '#1b2028';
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
        const val = state.actualTemps[z.id].toFixed(1);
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
  const tempDelayTimers = {};
  const tempRampTimers = {};

  function syncLiveTempDom(zoneId) {
    const actual = state.actualTemps[zoneId];
    const actualTop = tempToY(actual);

    if (state.page === 'temp' && state.selectedTempZone === zoneId) {
      const blueCol = document.getElementById('thermo-blue-col');
      if (blueCol) {
        blueCol.setAttribute('y', actualTop.toFixed(2));
        blueCol.setAttribute('height', (310 - actualTop).toFixed(2));
      }
      const bulbVal = document.getElementById('thermo-bulb-val');
      if (bulbVal) {
        bulbVal.textContent = `${actual.toFixed(1)}°C`;
      }
    }

    el.lcdContent.querySelectorAll(`[data-fuselage-temp="${zoneId}"]`).forEach((node) => {
      node.textContent = actual.toFixed(1);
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
        <text id="thermo-bulb-val" x="99" y="339" text-anchor="middle" font-size="15.5" font-weight="700" fill="#ffffff">${actualVal.toFixed(1)}°C</text>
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
        <polygon points="292,${preY} 280,${preY - 7} 280,${preY + 7}" fill="#77e800" stroke="#1e4400" stroke-width="1.2"/>

        <rect x="298" y="50" width="136" height="182" fill="url(#cylGlass)" stroke="#a8b4c4" stroke-width="1.4"/>
        <ellipse cx="366" cy="50" rx="68" ry="8" fill="#dbe3ec" stroke="#b2becd"/>
        ${wPct < 100 ? `<rect x="298" y="${waterTopY}" width="136" height="${232 - waterTopY}" fill="rgba(22, 102, 232, 0.34)"/>` : ''}
        <ellipse cx="366" cy="232" rx="68" ry="8" fill="#1859d8" stroke="#d5e2f2" stroke-width="1.5"/>
      </svg>
    `;
  }

  // ==================== 页面渲染 ====================
  function renderStatusPage() {
    return `
      <div class="status-columns">
        <div class="status-col">
          <div class="status-col-title">LIGHTS</div>
          <div class="status-fuselage-wrap">${buildFuselageSvg({ mode: 'lights' })}</div>
        </div>
        <div class="status-col">
          <div class="status-col-title">DOORS / SLIDES</div>
          <div class="status-fuselage-wrap">${buildFuselageSvg({ mode: 'doors' })}</div>
        </div>
        <div class="status-col">
          <div class="status-col-title">TEMPERATURE</div>
          <div class="status-fuselage-wrap">${buildFuselageSvg({ mode: 'temp' })}</div>
        </div>
        <div class="status-col">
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
        <button class="fap-btn lights-top-btn ${state.lights.rl === 'on' ? 'active-green' : ''}" style="left:77.2%" data-light-rl="on" type="button"><span>R/L</span><span>On</span></button>
        <button class="fap-btn lights-top-btn ${state.lights.rl === 'off' ? 'active-green' : ''}" style="left:88.6%" data-light-rl="off" type="button"><span>R/L</span><span>Off</span></button>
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
      <button class="fap-btn water-preselect-btn ${state.water.preSelectActive ? 'active-green' : ''}" id="btn-water-preselect" type="button">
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
          <button class="fap-btn" id="btn-call-reset" type="button"><span>Call</span><span>Reset</span></button>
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

  function bindContentEvents() {
    // Cabin Lighting
    el.lcdContent.querySelectorAll('[data-light-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lights[btn.dataset.lightGroup] = btn.dataset.lightVal;
        playTouchBeep();
        logAction(`调节灯光 ${btn.dataset.lightGroup.toUpperCase()} → ${btn.dataset.lightVal}`);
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
        state.lights.rl = state.lights.rl === val ? null : val;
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
        const steps = [100, 75, 50, 25];
        if (!state.water.preSelectActive) {
          state.water.preSelectActive = true;
        } else {
          const idx = steps.indexOf(state.water.preSelectPct);
          state.water.preSelectPct = steps[(idx + 1) % steps.length];
        }
        playTouchBeep();
        logAction(`水箱 Pre-Select → ${state.water.preSelectPct}%`);
        showToast(`清水加注预选设定：${state.water.preSelectPct}%`);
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
        playTouchBeep();
        logAction('按下 Call Reset（清除全部旅客呼叫铃）');
        showToast('已复位所有旅客呼唤铃 (ALL CALLS RESET)');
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
  }

  function renderDockAndChrome() {
    el.lcdTitle.textContent = PAGE_LABELS[state.page];
    el.btnCaut.classList.toggle('active-amber', hasAnyFault());
    el.btnCabinReady.classList.toggle('hidden', state.page !== 'status');
    el.btnCabinReady.classList.toggle('active-green', state.cabinReady);
    el.btnCabinStatus.classList.toggle('active-green', state.page === 'status');

    // Dock 高亮与滚动条位置
    el.dockButtons.querySelectorAll('[data-page]').forEach((btn) => {
      btn.classList.toggle('active-green', btn.dataset.page === state.page);
    });
    el.dockProgressFill.style.transform = state.page === 'sysinfo' ? 'translateX(92%)' : 'translateX(0%)';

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
    if (locked) el.lockSeconds.textContent = String(state.lockSeconds);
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
      case 'lights': html = renderLightsPage(); break;
      case 'doors': html = renderDoorsPage(); break;
      case 'temp': html = renderTempPage(); break;
      case 'water': html = renderWaterPage(); break;
      case 'smoke': html = renderSmokePage(); break;
      case 'seat': html = renderSeatPage(); break;
      case 'sysinfo': html = renderSysInfoPage(); break;
    }
    el.lcdContent.innerHTML = html;
    bindContentEvents();
    renderDockAndChrome();
    renderHardkeys();
    renderMasks();
    renderInstructorUI();
  }

  // ==================== 导航与物理按键事件 ====================
  function goToPage(page) {
    state.page = page;
    playTouchBeep();
    logAction(`切换页面 → ${PAGE_LABELS[page]}`);
    render();
  }

  function stepPage(delta) {
    if (state.page === 'status') {
      goToPage(delta > 0 ? PAGE_ORDER[0] : PAGE_ORDER[PAGE_ORDER.length - 1]);
      return;
    }
    const idx = PAGE_ORDER.indexOf(state.page);
    const next = (idx + delta + PAGE_ORDER.length) % PAGE_ORDER.length;
    goToPage(PAGE_ORDER[next]);
  }

  function startScreenLock30s() {
    if (lockInterval) clearInterval(lockInterval);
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
    playHardkeyClick();
    switch (id) {
      case 'emer':
        state.hardkeys.emer = !state.hardkeys.emer;
        if (state.hardkeys.emer) playCabinChime();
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
      else if (btn.dataset.action === 'prev') stepPage(-1);
      else if (btn.dataset.action === 'next') stepPage(1);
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

    document.addEventListener('gesturestart', (e) => e.preventDefault());
  }

  initQuickNav();
  bindGlobalEvents();
  updateEvacAudioUI();
  probeDefaultEvacAudio();
  logAction('A330 FAP 1:1 数字仿真系统已就绪');
  render();
})();
