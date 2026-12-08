(() => {
  'use strict';

  /* ==================== 实机 50 条 ANNC 预录广播（逐字对照实拍 515–525） ==================== */
  const ANNC_ITEMS = [
    { idx: 1, code: '01', name: 'Boarding', duration: 38 },
    { idx: 2, code: '02', name: 'Cabin Closing(Safety Instruction)', duration: 45 },
    { idx: 3, code: '03', name: 'Safety Demonstration', duration: 255 },
    { idx: 4, code: '04', name: 'Safety Check', duration: 32 },
    { idx: 5, code: '05', name: 'Cabin Safety', duration: 69 },
    { idx: 6, code: '06', name: 'Exercises', duration: 55 },
    { idx: 7, code: '07', name: 'Duty Free Sale', duration: 42 },
    { idx: 8, code: '08', name: 'Upgrade', duration: 35 },
    { idx: 9, code: '09', name: 'Sky Mall Sale', duration: 40 },
    { idx: 10, code: '10', name: 'Descending', duration: 44 },
    { idx: 11, code: '11', name: 'After Landing', duration: 36 },
    { idx: 12, code: '12', name: 'Taxiing after landing', duration: 30 },
    { idx: 13, code: '13', name: 'De-aircraft After Waiting', duration: 34 },
    { idx: 14, code: '14', name: 'Transit in Australia', duration: 42 },
    { idx: 15, code: '15', name: 'Reminders In some Airport', duration: 38 },
    { idx: 16, code: '16', name: 'Spray', duration: 30 },
    { idx: 17, code: '17', name: 'America Quarantine', duration: 48 },
    { idx: 18, code: '18', name: 'Australia Quarantine', duration: 48 },
    { idx: 19, code: '19', name: 'Japan Quarantine', duration: 44 },
    { idx: 20, code: '20', name: 'Korea Quarantine', duration: 44 },
    { idx: 21, code: '21', name: 'Turbulence', duration: 25 },
    { idx: 22, code: '22', name: 'Turbulence', duration: 43 },
    { idx: 23, code: '23', name: 'Waiting for passengers', duration: 32 },
    { idx: 24, code: '24', name: 'Waiting for Landing Documents', duration: 34 },
    { idx: 25, code: '25', name: 'Pax Count', duration: 25 },
    { idx: 26, code: '26', name: 'Refuelling (With Pax Onboard)', duration: 46 },
    { idx: 27, code: '27', name: 'Passports Checking', duration: 30 },
    { idx: 28, code: '28', name: 'Medical Assistance', duration: 36 },
    { idx: 29, code: '29', name: 'Taxiing Waiting', duration: 30 },
    { idx: 30, code: '30', name: 'Cabin Fire', duration: 35 },
    { idx: 31, code: '31', name: 'Cruising after Fire', duration: 32 },
    { idx: 32, code: '32', name: 'Smoke In Cabin', duration: 34 },
    { idx: 33, code: '33', name: 'Cabin Depressurization', duration: 42 },
    { idx: 34, code: '34', name: 'After Depressurization', duration: 36 },
    { idx: 35, code: '35', name: 'Emergency Descent', duration: 40 },
    { idx: 36, code: '36', name: 'Emergency Landing ANN by Cabin Crew', duration: 50 },
    { idx: 37, code: '37', name: 'Evacuation', duration: 30 },
    { idx: 38, code: '41', name: 'Boarding', duration: 38 },
    { idx: 39, code: '42', name: 'Cabin Closing(Safety Instruction)', duration: 45 },
    { idx: 40, code: '43', name: 'Safety Demonstration', duration: 120 },
    { idx: 41, code: '44', name: 'Safety Check', duration: 32 },
    { idx: 42, code: '46', name: 'Exercises', duration: 55 },
    { idx: 43, code: '47', name: 'Duty Free Sale', duration: 42 },
    { idx: 44, code: '48', name: 'Upgrade', duration: 35 },
    { idx: 45, code: '49', name: 'Sky Mall Sale', duration: 40 },
    { idx: 46, code: '50', name: 'Descending', duration: 44 },
    { idx: 47, code: '51', name: 'After Landing', duration: 36 },
    { idx: 48, code: '52', name: 'Taxiing after landing', duration: 30 },
    { idx: 49, code: '53', name: 'De-aircraft After Waiting', duration: 34 },
    { idx: 50, code: '55', name: 'Reminders In some Airport', duration: 38 },
  ];

  const MUSIC_ITEMS = [
    { idx: 1, name: 'Boarding Music', duration: 920 },
    { idx: 2, name: 'Delay Music', duration: 780 },
    { idx: 3, name: 'Landing Music', duration: 1501 },
  ];

  const DEMO_FLIGHTS = [
    { idx: 1, name: 'MU9001  SHA → PEK  (C909)', duration: 40 },
    { idx: 2, name: 'MU9002  PEK → SHA  (C909)', duration: 40 },
    { idx: 3, name: 'MU9015  PVG → CKG  (C909)', duration: 40 },
  ];

  const ROTARY_LABELS = ['OFF', 'DIM 1', 'DIM 2', 'BRT'];
  const ROTARY_ANGLES = [8, 48, 86, 128]; // 精确指向 OFF / DIM 1 / DIM 2 / BRT 四个实机角度
  const PAGE_SIZE = 5;

  /* ==================== 全局状态 ==================== */
  function createInitialState() {
    return {
      soundOn: true,
      view: 'all', // 'all' | 'pram' | 'fap'
      pram: {
        page: 'home', // 'home' | 'annc' | 'music' | 'flight' | 'settings' | 'system'
        homeFocus: 0, // 0:annc, 1:music, 2:flight, 3:settings, 4:system
        settingsFocus: 0, // 0:volume, 1:brightness, 2:touchBeep
        volume: 60,
        brightness: 0, // -20 .. +20
        touchBeep: true,
        anncSelected: 4, // 0-based index (默认第 5 项，与照片 515 一致)
        anncOffset: 0,
        musicSelected: 0, // 0 = 播放全部, 1..3 = 曲目
        flightSelected: 0,
        flightDemoEnabled: false,
        numBuffer: '',
        playing: null, // { type: 'annc'|'music'|'flight', label: string, remaining: number, total: number, playAll?: boolean, trackIdx?: number }
      },
      fap: {
        ceilingPos: 3, // 0:OFF, 1:DIM 1, 2:DIM 2, 3:BRT
        sidewallPos: 3,
        entrance: 'OFF', // 'DIM' | 'OFF' | 'BRT'
        galley: 'OFF',
        emerGuardOpen: false,
        emerPos: 'NORMAL', // 'ON' | 'NORMAL'
        aircomMode: 'SENSOR', // 'GSE' | 'SENSOR' | 'MANUAL'
        nouse1: false,
        nouse2: false,
        attLts: false,
        passPwr: true,
        readingTestActive: false,
        waterPct: 100,
        wasteFullFault: false,
        wasteTestState: 'idle', // 'idle' | 'ok' | 'fault'
      },
      logs: [],
    };
  }

  let state = createInitialState();
  let playTimer = null;
  let toastTimer = null;
  let numClearTimer = null;
  let wasteTestTimer = null;

  /* ==================== DOM 引用（教员节点允许为空） ==================== */
  const el = {
    stage: document.getElementById('stage'),
    pramLcd: document.getElementById('pram-lcd'),
    pramPlayingPill: document.getElementById('pram-playing-pill'),
    hwModeAnnc: document.getElementById('hw-mode-annc'),
    hwModeMusic: document.getElementById('hw-mode-music'),
    hwModeFlight: document.getElementById('hw-mode-flight'),
    hwVolUp: document.getElementById('hw-vol-up'),
    hwVolDown: document.getElementById('hw-vol-down'),
    hwDpadUp: document.getElementById('hw-dpad-up'),
    hwDpadDown: document.getElementById('hw-dpad-down'),
    hwDpadLeft: document.getElementById('hw-dpad-left'),
    hwDpadRight: document.getElementById('hw-dpad-right'),
    hwStart: document.getElementById('hw-start'),
    hwStop: document.getElementById('hw-stop'),

    rotaryCeiling: document.getElementById('rotary-ceiling'),
    rotarySidewall: document.getElementById('rotary-sidewall'),
    knobCeiling: document.getElementById('knob-ceiling'),
    knobSidewall: document.getElementById('knob-sidewall'),
    rockerEntrance: document.getElementById('rocker-entrance'),
    rockerGalley: document.getElementById('rocker-galley'),
    emerHousing: document.getElementById('emer-housing'),
    emerRedGuard: document.getElementById('emer-red-guard'),
    btnAircomToggle: document.getElementById('btn-aircom-toggle'),
    btnWasteTest: document.getElementById('btn-waste-test'),
    wasteBtnLamp: document.getElementById('waste-btn-lamp'),
    waterLedBar: document.getElementById('water-led-bar'),

    pbNouse1: document.getElementById('pb-nouse1'),
    pbNouse2: document.getElementById('pb-nouse2'),
    pbAttLts: document.getElementById('pb-attlts'),
    pbPassPwr: document.getElementById('pb-passpwr'),
    pbReadingTest: document.getElementById('pb-readingtest'),

    panelToast: document.getElementById('panel-toast'),
    btnSound: document.getElementById('btn-sound'),
    btnInstructor: document.getElementById('btn-instructor'),
    instructorDrawer: document.getElementById('instructor-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    instructorStatusGrid: document.getElementById('instructor-status-grid'),
    inputWaterPct: document.getElementById('input-water-pct'),
    valWaterPct: document.getElementById('val-water-pct'),
    faultWasteFull: document.getElementById('fault-waste-full'),
    optFlightDemo: document.getElementById('opt-flight-demo'),
    btnResetAll: document.getElementById('btn-reset-all'),
    actionLog: document.getElementById('action-log'),
  };

  /* ==================== Web Audio 合成引擎 ==================== */
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.06, delay = 0) {
    if (!state.soundOn) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function playTouchBeep() {
    if (!state.pram.touchBeep) return;
    const scale = Math.max(0.25, state.pram.volume / 60);
    playTone(980, 0.045, 'sine', 0.05 * scale);
  }

  function playHardkeyClick() {
    playTone(230, 0.04, 'triangle', 0.11);
    playTone(120, 0.035, 'sine', 0.08, 0.014);
  }

  function playRotaryDetent() {
    playTone(320, 0.03, 'triangle', 0.12);
    playTone(170, 0.03, 'square', 0.05, 0.012);
  }

  function playRockerClick() {
    playTone(280, 0.035, 'triangle', 0.11);
    playTone(150, 0.035, 'sine', 0.08, 0.015);
  }

  function playGuardFlip() {
    playTone(360, 0.055, 'triangle', 0.1);
    playTone(540, 0.06, 'sine', 0.07, 0.03);
  }

  function playPaChime() {
    const scale = Math.max(0.25, state.pram.volume / 60);
    playTone(880, 0.22, 'sine', 0.07 * scale, 0);
    playTone(659.25, 0.34, 'sine', 0.065 * scale, 0.2);
  }

  /* ==================== 日志与提示 ==================== */
  function addLog(msg) {
    const time = new Date().toTimeString().slice(0, 8);
    state.logs.unshift({ time, msg });
    if (state.logs.length > 60) state.logs.pop();
    renderInstructor();
  }

  function showToast(msg, ms = 2000) {
    if (!el.panelToast) return;
    el.panelToast.textContent = msg;
    el.panelToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.panelToast.classList.add('hidden');
    }, ms);
  }

  function formatHHMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const r = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${r}`;
  }

  /* ==================== PRAM 播放引擎 ==================== */
  function stopPlayback(silent = false) {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    const prevTrack = state.pram.playing;
    if (prevTrack) {
      const prev = prevTrack.label;
      const returnPage = prevTrack.sourcePage || prevTrack.type || 'home';
      state.pram.playing = null;
      if (state.pram.page === 'player') {
        state.pram.page = returnPage;
      }
      if (!silent) {
        addLog(`PRAM 停止播放: ${prev}`);
        showToast('PRAM 已停止播放');
      }
    } else if (state.pram.page === 'player') {
      state.pram.page = 'home';
    }
    renderPram();
    renderInstructor();
  }

  function startPlayback() {
    const p = state.pram;
    if (p.page === 'player' && p.playing) {
      if (p.playing.paused) {
        p.playing.paused = false;
        addLog(`PRAM 继续播放: ${p.playing.label}`);
        renderPram();
      }
      return;
    }
    if (p.page === 'annc') {
      const item = ANNC_ITEMS[p.anncSelected] || ANNC_ITEMS[0];
      const label = `${item.code} ${item.name}`;
      beginTrack({ type: 'annc', sourcePage: 'annc', label, elapsed: 0, total: item.duration, paused: false });
      return;
    }
    if (p.page === 'music') {
      if (p.musicSelected === 0) {
        const first = MUSIC_ITEMS[0];
        beginTrack({
          type: 'music',
          sourcePage: 'music',
          label: first.name,
          elapsed: 0,
          total: first.duration,
          paused: false,
          playAll: true,
          trackIdx: 0,
        });
      } else {
        const item = MUSIC_ITEMS[p.musicSelected - 1] || MUSIC_ITEMS[0];
        beginTrack({
          type: 'music',
          sourcePage: 'music',
          label: item.name,
          elapsed: 0,
          total: item.duration,
          paused: false,
          playAll: false,
          trackIdx: p.musicSelected - 1,
        });
      }
      return;
    }
    if (p.page === 'flight') {
      if (!p.flightDemoEnabled) {
        showToast('Flight 列表为空');
        return;
      }
      const item = DEMO_FLIGHTS[p.flightSelected] || DEMO_FLIGHTS[0];
      beginTrack({ type: 'flight', sourcePage: 'flight', label: item.name, elapsed: 0, total: item.duration, paused: false });
      return;
    }
    showToast('请先进入 ANNC / Music 选择播报内容');
  }

  function stepPlayerTrack(delta) {
    const pl = state.pram.playing;
    if (!pl) return;
    if (pl.type === 'annc') {
      moveAnncSelection(delta);
      const item = ANNC_ITEMS[state.pram.anncSelected] || ANNC_ITEMS[0];
      beginTrack({ type: 'annc', sourcePage: 'annc', label: `${item.code} ${item.name}`, elapsed: 0, total: item.duration, paused: false });
    } else if (pl.type === 'music') {
      const nextIdx = (typeof pl.trackIdx === 'number' ? pl.trackIdx + delta + MUSIC_ITEMS.length : 0) % MUSIC_ITEMS.length;
      state.pram.musicSelected = pl.playAll ? 0 : nextIdx + 1;
      const next = MUSIC_ITEMS[nextIdx];
      beginTrack({
        type: 'music',
        sourcePage: 'music',
        label: next.name,
        elapsed: 0,
        total: next.duration,
        paused: false,
        playAll: pl.playAll,
        trackIdx: nextIdx,
      });
    } else if (pl.type === 'flight' && state.pram.flightDemoEnabled) {
      const nextIdx = (state.pram.flightSelected + delta + DEMO_FLIGHTS.length) % DEMO_FLIGHTS.length;
      state.pram.flightSelected = nextIdx;
      const next = DEMO_FLIGHTS[nextIdx];
      beginTrack({ type: 'flight', sourcePage: 'flight', label: next.name, elapsed: 0, total: next.duration, paused: false });
    }
  }

  function beginTrack(track) {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    state.pram.playing = track;
    state.pram.page = 'player';
    playPaChime();
    addLog(`PRAM 开始播放 [${track.type.toUpperCase()}]: ${track.label}`);
    renderPram();
    renderInstructor();

    playTimer = setInterval(() => {
      const pl = state.pram.playing;
      if (!pl) {
        clearInterval(playTimer);
        playTimer = null;
        return;
      }
      if (pl.paused) return;

      pl.elapsed += 1;
      if (pl.elapsed >= pl.total) {
        if (pl.playAll) {
          const nextIdx = (pl.trackIdx + 1) % MUSIC_ITEMS.length;
          const next = MUSIC_ITEMS[nextIdx];
          state.pram.playing = {
            type: 'music',
            sourcePage: 'music',
            label: next.name,
            elapsed: 0,
            total: next.duration,
            paused: false,
            playAll: true,
            trackIdx: nextIdx,
          };
          addLog(`PRAM 顺序切换音乐: ${next.name}`);
          renderPram();
        } else {
          const finished = pl.label;
          const returnPage = pl.sourcePage || pl.type || 'home';
          state.pram.playing = null;
          if (state.pram.page === 'player') {
            state.pram.page = returnPage;
          }
          clearInterval(playTimer);
          playTimer = null;
          addLog(`PRAM 播放完成: ${finished}`);
          renderPram();
        }
        renderInstructor();
        return;
      }

      updatePlayerProgressDom();
      renderPramPlayingPill();
    }, 1000);
  }

  function updatePlayerProgressDom() {
    const pl = state.pram.playing;
    if (!pl || state.pram.page !== 'player') return;
    const elapsedEl = document.getElementById('pram-player-elapsed');
    const barEl = document.getElementById('pram-player-progress');
    const thumbEl = document.getElementById('pram-player-thumb');
    const pct = pl.total > 0 ? Math.min(100, (pl.elapsed / pl.total) * 100) : 0;
    if (elapsedEl) elapsedEl.textContent = formatHHMMSS(pl.elapsed);
    if (barEl) barEl.style.width = `${pct.toFixed(2)}%`;
    if (thumbEl) thumbEl.style.left = `${pct.toFixed(2)}%`;
  }

  /* ==================== PRAM 页面渲染 ==================== */
  function renderPram() {
    const p = state.pram;
    document.documentElement.style.setProperty('--lcd-brightness', String(1 + (p.brightness / 100) * 0.6));

    if (p.page === 'home') {
      el.pramLcd.innerHTML = renderPramHomeHtml();
    } else if (p.page === 'annc') {
      el.pramLcd.innerHTML = renderPramAnncHtml();
    } else if (p.page === 'music') {
      el.pramLcd.innerHTML = renderPramMusicHtml();
    } else if (p.page === 'flight') {
      el.pramLcd.innerHTML = renderPramFlightHtml();
    } else if (p.page === 'player') {
      el.pramLcd.innerHTML = renderPramPlayerHtml();
    } else if (p.page === 'settings') {
      el.pramLcd.innerHTML = renderPramSettingsHtml();
    } else if (p.page === 'system') {
      el.pramLcd.innerHTML = renderPramSystemHtml();
    }

    renderPramPlayingPill();
    renderPramHardwareLeds();
  }

  function renderPramHomeHtml() {
    const hf = state.pram.homeFocus || 0;
    return `
      <div class="pram-home">
        <div class="pram-home-card">
          <button type="button" class="pram-home-icon-btn ${hf === 0 ? 'focused' : ''}" data-pram-nav="annc">
            <svg viewBox="0 0 48 48" fill="none">
              <rect x="6" y="10" width="36" height="28" rx="6" fill="rgba(255,255,255,0.22)" stroke="#1b345e" stroke-width="2.2"/>
              <path d="M13 21h5l7-5v16l-7-5h-5v-6z" fill="#1b345e"/>
              <path d="M29 19c2 1.8 2 8.2 0 10M33 16c3.2 3.2 3.2 12.8 0 16" stroke="#1b345e" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
            <span>ANNC</span>
          </button>
          <button type="button" class="pram-home-icon-btn ${hf === 1 ? 'focused' : ''}" data-pram-nav="music">
            <svg viewBox="0 0 48 48" fill="none">
              <path d="M20 32V14l16-3v18" stroke="#1b345e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="16" cy="33" r="4.2" fill="#1b345e"/>
              <circle cx="32" cy="30" r="4.2" fill="#1b345e"/>
            </svg>
            <span>Music</span>
          </button>
          <button type="button" class="pram-home-icon-btn ${hf === 2 ? 'focused' : ''}" data-pram-nav="flight">
            <svg viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="16" fill="#1b345e"/>
              <path d="M14 27l9-4 5-10 3 1-3 9 7 2-1 3-7-1-3 7-3-1 2-7-8 3-1-2z" fill="#d8e7ff"/>
            </svg>
            <span>Flight</span>
          </button>
        </div>
        <div class="pram-home-bottom-row">
          <button type="button" class="pram-home-sub-btn ${hf === 3 ? 'focused' : ''}" data-pram-nav="settings">
            <div class="sub-tile sub-tile-green">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3.4" stroke="#eef8ee" stroke-width="2.2"/>
                <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" stroke="#eef8ee" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
            <span>设定</span>
          </button>
          <button type="button" class="pram-home-sub-btn ${hf === 4 ? 'focused' : ''}" data-pram-nav="system">
            <div class="sub-tile sub-tile-blue">
              <svg viewBox="0 0 24 24" fill="none">
                <rect x="4" y="5" width="16" height="11" rx="1.8" stroke="#eef5ff" stroke-width="2"/>
                <path d="M9 19h6M12 16v3" stroke="#eef5ff" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
            <span>系统</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderNumBarHtml() {
    const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    return `
      <div class="pram-numbar">
        ${digits.map((d) => `<button type="button" class="pram-num-key" data-pram-num="${d}">${d}</button>`).join('')}
        <button type="button" class="pram-num-key" data-pram-num="clear">清除</button>
      </div>
    `;
  }

  function renderPramAnncHtml() {
    const p = state.pram;
    const maxOffset = Math.max(0, ANNC_ITEMS.length - PAGE_SIZE);
    const offset = Math.min(Math.max(0, p.anncOffset), maxOffset);
    p.anncOffset = offset;
    const slice = ANNC_ITEMS.slice(offset, offset + PAGE_SIZE);
    const thumbH = Math.max(12, (PAGE_SIZE / ANNC_ITEMS.length) * 100);
    const thumbTop = maxOffset > 0 ? (offset / maxOffset) * (100 - thumbH) : 0;
    const isPlaying = state.pram.playing && state.pram.playing.type === 'annc';

    return `
      <div class="pram-topbar">
        <button type="button" class="pram-top-btn" data-pram-nav="home">返回</button>
        <div class="pram-top-title">ANNC${p.numBuffer ? ` [${p.numBuffer}]` : ''}</div>
        <button type="button" class="pram-top-btn ${isPlaying ? 'playing-active' : ''}" data-pram-action="${isPlaying ? 'stop' : 'play'}">${isPlaying ? '停止' : '播放'}</button>
      </div>
      <div class="pram-list-area">
        <div class="pram-list-rows">
          ${slice
            .map((item, i) => {
              const absIdx = offset + i;
              const selected = absIdx === p.anncSelected ? 'selected' : '';
              return `
                <div class="pram-row ${selected}" data-annc-idx="${absIdx}">
                  <span class="pram-row-text">${item.idx} ${item.code} ${item.name}</span>
                  <span class="pram-row-badge">1</span>
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="pram-scrollbar">
          <button type="button" class="pram-scroll-btn" data-pram-scroll="up">▲</button>
          <div class="pram-scroll-track">
            <div class="pram-scroll-thumb" style="top:${thumbTop.toFixed(1)}%;height:${thumbH.toFixed(1)}%;"></div>
          </div>
          <button type="button" class="pram-scroll-btn" data-pram-scroll="down">▼</button>
        </div>
      </div>
      ${renderNumBarHtml()}
    `;
  }

  function renderPramMusicHtml() {
    const p = state.pram;
    const isPlaying = state.pram.playing && state.pram.playing.type === 'music';
    return `
      <div class="pram-topbar">
        <button type="button" class="pram-top-btn" data-pram-nav="home">返回</button>
        <div class="pram-top-title">Music</div>
        <button type="button" class="pram-top-btn ${isPlaying ? 'playing-active' : ''}" data-pram-action="${isPlaying ? 'stop' : 'play'}">${isPlaying ? '停止' : '播放'}</button>
      </div>
      <div class="pram-list-area">
        <div class="pram-list-rows">
          <div class="pram-row play-all-row ${p.musicSelected === 0 ? 'selected' : ''}" data-music-idx="0">
            <span class="pram-row-text">播放全部</span>
          </div>
          ${MUSIC_ITEMS.map(
            (item) => `
              <div class="pram-row ${p.musicSelected === item.idx ? 'selected' : ''}" data-music-idx="${item.idx}">
                <span class="pram-row-text">${item.idx} ${item.name}</span>
                <span class="pram-row-badge">1</span>
              </div>
            `
          ).join('')}
          <div class="pram-row" style="pointer-events:none;opacity:0.35;"></div>
        </div>
        <div class="pram-scrollbar">
          <button type="button" class="pram-scroll-btn" disabled>▲</button>
          <div class="pram-scroll-track">
            <div class="pram-scroll-thumb" style="top:0%;height:100%;"></div>
          </div>
          <button type="button" class="pram-scroll-btn" disabled>▼</button>
        </div>
      </div>
      ${renderNumBarHtml()}
    `;
  }

  function renderPramFlightHtml() {
    const p = state.pram;
    const isPlaying = state.pram.playing && state.pram.playing.type === 'flight';
    if (!p.flightDemoEnabled) {
      return `
        <div class="pram-topbar">
          <button type="button" class="pram-top-btn" data-pram-nav="home">返回</button>
          <div class="pram-top-title">Flight</div>
          <button type="button" class="pram-top-btn" data-pram-action="play">播放</button>
        </div>
        <div class="pram-empty-body"></div>
      `;
    }
    return `
      <div class="pram-topbar">
        <button type="button" class="pram-top-btn" data-pram-nav="home">返回</button>
        <div class="pram-top-title">Flight</div>
        <button type="button" class="pram-top-btn ${isPlaying ? 'playing-active' : ''}" data-pram-action="${isPlaying ? 'stop' : 'play'}">${isPlaying ? '停止' : '播放'}</button>
      </div>
      <div class="pram-list-area">
        <div class="pram-list-rows">
          ${DEMO_FLIGHTS.map(
            (f, i) => `
              <div class="pram-row ${p.flightSelected === i ? 'selected' : ''}" data-flight-idx="${i}">
                <span class="pram-row-text">${f.idx} ${f.name}</span>
                <span class="pram-row-badge">1</span>
              </div>
            `
          ).join('')}
          <div class="pram-row" style="pointer-events:none;opacity:0.3;"></div>
          <div class="pram-row" style="pointer-events:none;opacity:0.3;"></div>
        </div>
      </div>
    `;
  }

  function renderPramSettingsHtml() {
    const p = state.pram;
    const sf = p.settingsFocus || 0;
    return `
      <div class="pram-topbar">
        <button type="button" class="pram-top-btn" data-pram-nav="home">返回</button>
        <div class="pram-top-title">设定</div>
        <button type="button" class="pram-top-btn" data-pram-action="settings-reset">默认</button>
      </div>
      <div class="pram-subpage-body">
        <div class="pram-setting-row ${sf === 0 ? 'focused' : ''}">
          <span>广播音量 (VOL)</span>
          <div class="pram-bar-wrap">
            <button type="button" class="pram-mini-btn" data-setting="vol-down">−</button>
            <strong>${p.volume}%</strong>
            <button type="button" class="pram-mini-btn" data-setting="vol-up">+</button>
          </div>
        </div>
        <div class="pram-setting-row ${sf === 1 ? 'focused' : ''}">
          <span>屏幕亮度</span>
          <div class="pram-bar-wrap">
            <button type="button" class="pram-mini-btn" data-setting="bri-down">−</button>
            <strong>${p.brightness >= 0 ? '+' : ''}${p.brightness}%</strong>
            <button type="button" class="pram-mini-btn" data-setting="bri-up">+</button>
          </div>
        </div>
        <div class="pram-setting-row ${sf === 2 ? 'focused' : ''}">
          <span>按键提示音</span>
          <div class="pram-bar-wrap">
            <button type="button" class="pram-mini-btn ${p.touchBeep ? 'active' : ''}" data-setting="beep-on">开</button>
            <button type="button" class="pram-mini-btn ${!p.touchBeep ? 'active' : ''}" data-setting="beep-off">关</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPramSystemHtml() {
    return `
      <div class="pram-topbar">
        <button type="button" class="pram-top-btn" data-pram-nav="home">返回</button>
        <div class="pram-top-title">系统</div>
        <button type="button" class="pram-top-btn" data-pram-action="sys-test">自检</button>
      </div>
      <div class="pram-subpage-body">
        <div class="pram-sys-kv"><span>AIRCRAFT / REG</span><strong>ARJ21-700 (C909) · B-655J</strong></div>
        <div class="pram-sys-kv"><span>PRAM UNIT</span><strong>PA / BGM CONTROLLER</strong></div>
        <div class="pram-sys-kv"><span>ANNC DATABASE</span><strong>50 TRACKS LOADED</strong></div>
        <div class="pram-sys-kv"><span>MUSIC LIBRARY</span><strong>3 TRACKS LOADED</strong></div>
        <div class="pram-sys-kv"><span>SYSTEM STATUS</span><strong>NORMAL</strong></div>
      </div>
    `;
  }

  function renderPramPlayerHtml() {
    const p = state.pram;
    const pl = p.playing;
    if (!pl) {
      return renderPramHomeHtml();
    }
    const returnTarget = pl.sourcePage || pl.type || 'home';
    const pct = pl.total > 0 ? Math.min(100, (pl.elapsed / pl.total) * 100) : 0;
    const isMusic = pl.type === 'music';
    const isFlight = pl.type === 'flight';
    const badgeLabel = isMusic ? 'Music' : isFlight ? 'Flight' : 'ANNC';
    const badgeSvg = isMusic
      ? `<svg viewBox="0 0 48 48" fill="none">
           <path d="M20 33V13l17-3v19" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="15.5" cy="34" r="4.8" fill="#ffffff"/>
           <circle cx="32.5" cy="30.5" r="4.8" fill="#ffffff"/>
         </svg>`
      : isFlight
      ? `<svg viewBox="0 0 48 48" fill="none">
           <circle cx="24" cy="24" r="17" stroke="#ffffff" stroke-width="2.6"/>
           <path d="M14 27l9-4 5-10 3 1-3 9 7 2-1 3-7-1-3 7-3-1 2-7-8 3-1-2z" fill="#ffffff"/>
         </svg>`
      : `<svg viewBox="0 0 48 48" fill="none">
           <path d="M10 19h7l10-7v24l-10-7h-7v-10z" fill="#ffffff"/>
           <path d="M31 18c3 2.6 3 9.4 0 12M36 14c4.5 4.2 4.5 15.8 0 20" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
         </svg>`;

    return `
      <div class="pram-topbar">
        <button type="button" class="pram-top-btn" data-pram-nav="${returnTarget}">返回</button>
        <div class="pram-top-title">播放器</div>
        <div class="pram-top-spacer"></div>
      </div>
      <div class="pram-player-body">
        <div class="pram-player-main">
          <div class="pram-player-badge">
            ${badgeSvg}
            <span>${badgeLabel}</span>
          </div>
          <div class="pram-player-info">
            <div class="pram-player-title">${pl.label}</div>
          </div>
        </div>
        <div class="pram-player-controls">
          <button type="button" class="pram-ctl-btn" data-player-ctl="prev" aria-label="Previous">
            <svg viewBox="0 0 28 22" fill="none"><path d="M4 3v16M15 4L6 11l9 7V4zM25 4l-9 7 9 7V4z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/></svg>
          </button>
          <button type="button" class="pram-ctl-btn is-primary" data-player-ctl="toggle" aria-label="Play or Pause">
            ${pl.paused
              ? `<svg viewBox="0 0 24 24" fill="none"><path d="M6 4l14 8-14 8V4z" fill="currentColor"/></svg>`
              : `<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="4" width="5" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1" fill="currentColor"/></svg>`}
          </button>
          <button type="button" class="pram-ctl-btn" data-player-ctl="next" aria-label="Next">
            <svg viewBox="0 0 28 22" fill="none"><path d="M24 3v16M13 4l9 7-9 7V4zM3 4l9 7-9 7V4z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/></svg>
          </button>
        </div>
        <div class="pram-player-status">
          <div class="pram-progress-col">
            <div class="pram-bar-track pram-thin-track">
              <div id="pram-player-progress" class="pram-bar-fill" style="width:${pct.toFixed(2)}%;"></div>
              <div id="pram-player-thumb" class="pram-bar-thumb" style="left:${pct.toFixed(2)}%;"></div>
            </div>
            <div class="pram-time-row">
              <span id="pram-player-elapsed" class="pram-time-lbl">${formatHHMMSS(pl.elapsed)}</span>
              <span class="pram-time-lbl">${formatHHMMSS(pl.total)}</span>
            </div>
          </div>
          <div class="pram-vol-col">
            <span class="pram-vol-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
                <path d="M4 9h4l5-4v14l-5-4H4V9z" fill="currentColor"/>
                <path d="M16 8.5c1.8 1.5 1.8 5.5 0 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </span>
            <div class="pram-bar-track pram-thin-track pram-vol-track" id="pram-player-vol-track" data-player-vol="1">
              <div id="pram-player-vol-fill" class="pram-bar-fill pram-vol-fill" style="width:${p.volume}%;"></div>
              <div id="pram-player-vol-thumb" class="pram-bar-thumb" style="left:${p.volume}%;"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPramPlayingPill() {
    if (!el.pramPlayingPill) return;
    const pl = state.pram.playing;
    if (!pl || state.pram.page === 'player') {
      el.pramPlayingPill.classList.add('hidden');
      return;
    }
    el.pramPlayingPill.classList.remove('hidden');
    el.pramPlayingPill.innerHTML = `<span>${pl.paused ? '❚❚' : '▶'} ${pl.label}</span><span>${formatHHMMSS(pl.elapsed)} / ${formatHHMMSS(pl.total)}</span>`;
  }

  function renderPramHardwareLeds() {
    const p = state.pram;
    el.hwModeAnnc.classList.toggle('active-mode', p.page === 'annc' || (p.playing && p.playing.type === 'annc'));
    el.hwModeMusic.classList.toggle('active-mode', p.page === 'music' || (p.playing && p.playing.type === 'music'));
    el.hwModeFlight.classList.toggle('active-mode', p.page === 'flight' || (p.playing && p.playing.type === 'flight'));
    el.hwStart.classList.toggle('playing-lit', Boolean(p.playing));
  }

  /* ==================== PRAM 列表滚动与数字快速跳转 ==================== */
  function moveAnncSelection(delta) {
    const p = state.pram;
    const next = Math.min(ANNC_ITEMS.length - 1, Math.max(0, p.anncSelected + delta));
    p.anncSelected = next;
    if (next < p.anncOffset) {
      p.anncOffset = next;
    } else if (next >= p.anncOffset + PAGE_SIZE) {
      p.anncOffset = next - PAGE_SIZE + 1;
    }
    renderPram();
  }

  function handlePramNumericInput(val) {
    const p = state.pram;
    if (val === 'clear') {
      p.numBuffer = '';
      clearTimeout(numClearTimer);
      renderPram();
      return;
    }
    p.numBuffer = (p.numBuffer + val).slice(-2);
    clearTimeout(numClearTimer);
    numClearTimer = setTimeout(() => {
      state.pram.numBuffer = '';
      if (state.pram.page === 'annc') renderPram();
    }, 3500);

    const num = parseInt(p.numBuffer, 10);
    if (p.page === 'annc' && num >= 1 && num <= ANNC_ITEMS.length) {
      p.anncSelected = num - 1;
      p.anncOffset = Math.min(ANNC_ITEMS.length - PAGE_SIZE, Math.max(0, p.anncSelected - 2));
      addLog(`PRAM 数字键定位 ANNC #${num}`);
    } else if (p.page === 'music' && num >= 1 && num <= MUSIC_ITEMS.length) {
      p.musicSelected = num;
      addLog(`PRAM 数字键定位 Music #${num}`);
    }
    renderPram();
  }

  /* ==================== 下方 FAP 面板渲染 ==================== */
  function renderFap() {
    const f = state.fap;

    // 1. 旋钮角度与刻度高亮
    el.knobCeiling.style.transform = `rotate(${ROTARY_ANGLES[f.ceilingPos]}deg)`;
    el.knobSidewall.style.transform = `rotate(${ROTARY_ANGLES[f.sidewallPos]}deg)`;
    el.rotaryCeiling.querySelectorAll('.rotary-tick').forEach((btn) => {
      btn.classList.toggle('active-tick', Number(btn.dataset.pos) === f.ceilingPos);
    });
    el.rotarySidewall.querySelectorAll('.rotary-tick').forEach((btn) => {
      btn.classList.toggle('active-tick', Number(btn.dataset.pos) === f.sidewallPos);
    });

    // 2. 白色翘板开关
    el.rockerEntrance.dataset.state = f.entrance;
    el.rockerGalley.dataset.state = f.galley;
    document.querySelectorAll('[data-rocker-target="entrance"].rocker-lbl').forEach((b) => {
      b.classList.toggle('active-tick', b.dataset.pos === f.entrance);
    });
    document.querySelectorAll('[data-rocker-target="galley"].rocker-lbl').forEach((b) => {
      b.classList.toggle('active-tick', b.dataset.pos === f.galley);
    });

    // 3. EMER 红色掀盖开关
    el.emerHousing.classList.toggle('guard-open', f.emerGuardOpen);
    el.emerHousing.dataset.emer = f.emerPos;

    // 4. AIR COM. CON. 三位垂直拨动开关（GSE/SENSOR/MANUAL 为静态印刷丝印字，不随档位变色）
    el.btnAircomToggle.classList.toggle('is-gse', f.aircomMode === 'GSE');
    el.btnAircomToggle.classList.toggle('is-sensor', f.aircomMode === 'SENSOR');
    el.btnAircomToggle.classList.toggle('is-manual', f.aircomMode === 'MANUAL');

    // 5. WATER / WASTE STATUS LED 柱与测试键
    const litCount = f.waterPct === 0 ? 0 : Math.min(8, Math.max(1, Math.round((f.waterPct / 100) * 8)));
    el.waterLedBar.querySelectorAll('.w-seg').forEach((seg) => {
      const idx = Number(seg.dataset.seg);
      seg.classList.toggle('lit', idx <= litCount);
    });
    el.btnWasteTest.classList.toggle('test-inop', f.wasteTestState === 'inop');
    el.btnWasteTest.classList.toggle('test-fault', f.wasteTestState === 'fault');
    if (f.wasteTestState === 'inop') {
      el.wasteBtnLamp.textContent = 'WASTE INOP';
    } else if (f.wasteTestState === 'fault') {
      el.wasteBtnLamp.textContent = 'FULL';
    } else {
      el.wasteBtnLamp.textContent = '';
    }

    // 6. 5 颗黑色方键（按压打开回弹至约 50% 高度，再按回弹至原位）
    el.pbNouse1.classList.toggle('is-pressed', f.nouse1);
    el.pbNouse2.classList.toggle('is-pressed', f.nouse2);
    el.pbAttLts.classList.toggle('is-pressed', f.attLts);
    el.pbAttLts.classList.toggle('lit-green', f.attLts);
    el.pbPassPwr.classList.toggle('is-pressed', f.passPwr);
    el.pbPassPwr.classList.toggle('lit-green', f.passPwr);
    el.pbReadingTest.classList.toggle('is-pressed', f.readingTestActive);
  }

  /* ==================== 教员控制台渲染（空值安全） ==================== */
  function renderInstructor() {
    if (el.instructorStatusGrid) {
      const f = state.fap;
      const p = state.pram;
      const chips = [
        { k: 'CEILING LTS', v: ROTARY_LABELS[f.ceilingPos], cls: f.ceilingPos > 0 ? 'is-on' : '' },
        { k: 'SIDEWALL LTS', v: ROTARY_LABELS[f.sidewallPos], cls: f.sidewallPos > 0 ? 'is-on' : '' },
        { k: 'ENTRANCE / GALLEY', v: `${f.entrance} / ${f.galley}`, cls: f.entrance !== 'OFF' || f.galley !== 'OFF' ? 'is-on' : '' },
        { k: 'EMER LIGHTS', v: f.emerPos, cls: f.emerPos === 'ON' ? 'is-alert' : 'is-on' },
        { k: 'ATT LTS / PASS PWR', v: `${f.attLts ? 'ON' : 'OFF'} / ${f.passPwr ? 'ON' : 'OFF'}`, cls: f.passPwr || f.attLts ? 'is-on' : '' },
        { k: 'WATER / WASTE', v: `${f.waterPct}% · ${f.wasteFullFault ? 'FULL' : 'NORM'}`, cls: f.wasteFullFault ? 'is-warn' : 'is-on' },
        { k: 'AIR COM. CON.', v: f.aircomMode, cls: '' },
        { k: 'PRAM 状态', v: p.playing ? `播放中 (${p.playing.type.toUpperCase()})` : `待机 · VOL ${p.volume}%`, cls: p.playing ? 'is-on' : '' },
      ];
      el.instructorStatusGrid.innerHTML = chips
        .map(
          (c) => `
            <div class="status-chip">
              <span class="status-chip-k">${c.k}</span>
              <span class="status-chip-v ${c.cls}">${c.v}</span>
            </div>
          `
        )
        .join('');
    }

    if (el.inputWaterPct) el.inputWaterPct.value = String(state.fap.waterPct);
    if (el.valWaterPct) el.valWaterPct.textContent = String(state.fap.waterPct);
    if (el.faultWasteFull) el.faultWasteFull.checked = state.fap.wasteFullFault;
    if (el.optFlightDemo) el.optFlightDemo.checked = state.pram.flightDemoEnabled;

    if (el.actionLog) {
      el.actionLog.innerHTML = state.logs
        .map((item) => `<li><span class="log-time">${item.time}</span><span>${item.msg}</span></li>`)
        .join('');
    }
  }

  /* ==================== 事件绑定 ==================== */
  function bindEvents() {
    // 顶部视角切换
    document.querySelectorAll('[data-view]').forEach((btn) => {
      if (!btn.classList.contains('pill-view')) return;
      btn.addEventListener('click', () => {
        playTouchBeep();
        state.view = btn.dataset.view;
        el.stage.dataset.view = state.view;
        document.querySelectorAll('.pill-view').forEach((b) => {
          b.classList.toggle('active', b.dataset.view === state.view);
        });
      });
    });

    // 音效总开关
    if (el.btnSound) {
      el.btnSound.addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        const dot = el.btnSound.querySelector('.pill-dot');
        if (dot) dot.classList.toggle('active', state.soundOn);
        el.btnSound.lastChild.textContent = state.soundOn ? ' 音效: 开' : ' 音效: 关';
        if (state.soundOn) playTouchBeep();
      });
    }

    // 教员抽屉开关
    if (el.btnInstructor && el.instructorDrawer) {
      el.btnInstructor.addEventListener('click', () => {
        el.instructorDrawer.classList.toggle('hidden');
      });
    }
    if (el.btnCloseDrawer && el.instructorDrawer) {
      el.btnCloseDrawer.addEventListener('click', () => {
        el.instructorDrawer.classList.add('hidden');
      });
    }

    // PRAM LCD 为纯显示非触摸屏，所有交互由下方物理按键驱动

    // PRAM 物理模式键 (ANNC / MUSIC / FLIGHT)
    [el.hwModeAnnc, el.hwModeMusic, el.hwModeFlight].forEach((btn) => {
      btn.addEventListener('click', () => {
        playHardkeyClick();
        const mode = btn.dataset.hwMode;
        state.pram.page = mode;
        state.pram.numBuffer = '';
        addLog(`PRAM 硬键切换: ${mode.toUpperCase()}`);
        renderPram();
        renderInstructor();
      });
    });

    // PRAM VOL +/-
    function adjustPramVolume(delta) {
      playHardkeyClick();
      state.pram.volume = Math.min(100, Math.max(0, state.pram.volume + delta));
      const fill = document.getElementById('pram-player-vol-fill');
      const thumb = document.getElementById('pram-player-vol-thumb');
      if (fill) fill.style.width = `${state.pram.volume}%`;
      if (thumb) thumb.style.left = `${state.pram.volume}%`;
      if (state.pram.page === 'settings') renderPram();
      addLog(`PRAM 音量调整至 ${state.pram.volume}%`);
      showToast(`PRAM VOLUME: ${state.pram.volume}%`, 1200);
      renderInstructor();
    }
    el.hwVolUp.addEventListener('click', () => adjustPramVolume(10));
    el.hwVolDown.addEventListener('click', () => adjustPramVolume(-10));

    // PRAM 十字方向键（▲/▼ 支持单击与长按连续快速滚动）
    function stepListFocus(delta) {
      const p = state.pram;
      if (p.page === 'home') {
        if (p.homeFocus <= 2 && delta > 0) {
          p.homeFocus = p.homeFocus === 2 ? 4 : 3;
        } else if (p.homeFocus >= 3 && delta < 0) {
          p.homeFocus = p.homeFocus === 4 ? 2 : 0;
        }
        renderPram();
      } else if (p.page === 'annc') {
        moveAnncSelection(delta);
      } else if (p.page === 'music') {
        p.musicSelected = Math.min(MUSIC_ITEMS.length, Math.max(0, p.musicSelected + delta));
        renderPram();
      } else if (p.page === 'flight' && p.flightDemoEnabled) {
        p.flightSelected = Math.min(DEMO_FLIGHTS.length - 1, Math.max(0, p.flightSelected + delta));
        renderPram();
      } else if (p.page === 'player') {
        stepPlayerTrack(delta);
      } else if (p.page === 'settings') {
        p.settingsFocus = (p.settingsFocus + delta + 3) % 3;
        renderPram();
      }
    }

    function bindRepeatableDpad(btn, delta) {
      let holdTimer = null;
      let repeatTimer = null;
      const clearTimers = () => {
        if (holdTimer) clearTimeout(holdTimer);
        if (repeatTimer) clearInterval(repeatTimer);
        holdTimer = null;
        repeatTimer = null;
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        clearTimers();
        playHardkeyClick();
        stepListFocus(delta);
        holdTimer = setTimeout(() => {
          repeatTimer = setInterval(() => {
            stepListFocus(delta);
          }, 105);
        }, 320);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((evt) => {
        btn.addEventListener(evt, clearTimers);
      });
    }

    bindRepeatableDpad(el.hwDpadUp, -1);
    bindRepeatableDpad(el.hwDpadDown, 1);

    el.hwDpadLeft.addEventListener('click', () => {
      playHardkeyClick();
      const p = state.pram;
      if (p.page === 'home') {
        if (p.homeFocus <= 2) {
          p.homeFocus = (p.homeFocus + 2) % 3;
        } else {
          p.homeFocus = p.homeFocus === 3 ? 4 : 3;
        }
        renderPram();
      } else if (p.page === 'settings') {
        if (p.settingsFocus === 0) p.volume = Math.max(0, p.volume - 10);
        else if (p.settingsFocus === 1) p.brightness = Math.max(-20, p.brightness - 5);
        else if (p.settingsFocus === 2) p.touchBeep = false;
        renderPram();
        renderInstructor();
      } else if (p.page === 'player' && p.playing) {
        p.page = p.playing.sourcePage || 'home';
        renderPram();
      } else if (p.page !== 'home') {
        p.page = 'home';
        renderPram();
      }
    });

    el.hwDpadRight.addEventListener('click', () => {
      playHardkeyClick();
      const p = state.pram;
      if (p.page === 'home') {
        if (p.homeFocus <= 2) {
          p.homeFocus = (p.homeFocus + 1) % 3;
        } else {
          p.homeFocus = p.homeFocus === 3 ? 4 : 3;
        }
        renderPram();
      } else if (p.page === 'settings') {
        if (p.settingsFocus === 0) p.volume = Math.min(100, p.volume + 10);
        else if (p.settingsFocus === 1) p.brightness = Math.min(20, p.brightness + 5);
        else if (p.settingsFocus === 2) p.touchBeep = true;
        renderPram();
        renderInstructor();
      } else if (p.page === 'annc') {
        moveAnncSelection(PAGE_SIZE);
      } else if (p.page === 'music' || p.page === 'flight') {
        startPlayback();
      }
    });

    // PRAM START / STOP
    const HOME_NAV_PAGES = ['annc', 'music', 'flight', 'settings', 'system'];
    el.hwStart.addEventListener('click', () => {
      playHardkeyClick();
      const p = state.pram;
      if (p.page === 'home') {
        p.page = HOME_NAV_PAGES[p.homeFocus] || 'annc';
        p.numBuffer = '';
        addLog(`PRAM 进入页面: ${p.page.toUpperCase()}`);
        renderPram();
        renderInstructor();
      } else if (p.page === 'player' && p.playing) {
        p.playing.paused = !p.playing.paused;
        addLog(`PRAM ${p.playing.paused ? '暂停' : '继续'}播放: ${p.playing.label}`);
        renderPram();
      } else if (p.page === 'settings') {
        p.volume = 60;
        p.brightness = 0;
        p.touchBeep = true;
        addLog('PRAM 设定恢复默认值');
        showToast('PRAM SETTINGS RESET', 1400);
        renderPram();
        renderInstructor();
      } else if (p.page === 'system') {
        playPaChime();
        addLog('PRAM 系统自检通过: SYSTEM NORMAL');
        showToast('PRAM SELF TEST: SYSTEM NORMAL');
      } else {
        startPlayback();
      }
    });

    el.hwStop.addEventListener('click', () => {
      playHardkeyClick();
      if (state.pram.playing) {
        stopPlayback();
      } else if (state.pram.page !== 'home') {
        state.pram.page = 'home';
        renderPram();
      }
    });

    // ==================== 下方 FAP 旋钮 ====================
    function setupRotary(wrapEl, key, labelName) {
      wrapEl.addEventListener('click', (e) => {
        const tick = e.target.closest('[data-rotary-target]');
        playRotaryDetent();
        if (tick) {
          state.fap[key] = Number(tick.dataset.pos);
        } else {
          state.fap[key] = (state.fap[key] + 1) % ROTARY_LABELS.length;
        }
        const posLabel = ROTARY_LABELS[state.fap[key]];
        addLog(`${labelName} 旋钮切至 ${posLabel}`);
        showToast(`${labelName}: ${posLabel}`, 1300);
        renderFap();
        renderInstructor();
      });
    }
    setupRotary(el.rotaryCeiling, 'ceilingPos', 'CEILING LTS');
    setupRotary(el.rotarySidewall, 'sidewallPos', 'SIDEWALL LTS');

    // ==================== 下方 FAP 翘板开关 ====================
    document.querySelectorAll('[data-rocker-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.rockerTarget;
        const pos = btn.dataset.pos;
        if (state.fap[target] === pos) return;
        playRockerClick();
        state.fap[target] = pos;
        const label = target === 'entrance' ? 'ENTRANCE LTS' : 'GALLEY LTS';
        addLog(`${label} 切至 ${pos}`);
        showToast(`${label}: ${pos}`, 1300);
        renderFap();
        renderInstructor();
      });
    });

    // ==================== EMER 红色防误触掀盖开关 ====================
    el.emerRedGuard.addEventListener('click', () => {
      playGuardFlip();
      state.fap.emerGuardOpen = !state.fap.emerGuardOpen;
      if (!state.fap.emerGuardOpen && state.fap.emerPos === 'ON') {
        // 实机保护盖合上时会将 ON 拨杆机械压回 NORMAL 位
        state.fap.emerPos = 'NORMAL';
        addLog('EMER 红色保护盖合上（自动复位至 NORMAL）');
        showToast('EMER GUARD CLOSED · AUTO NORMAL', 1600);
      } else {
        addLog(`EMER 红色保护盖${state.fap.emerGuardOpen ? '掀开' : '合上'}`);
      }
      renderFap();
      renderInstructor();
    });

    const setEmerPos = (pos) => {
      if (!state.fap.emerGuardOpen) {
        showToast('请先掀开 EMER 红色防误触保护盖', 1600);
        return;
      }
      if ((pos !== 'ON' && pos !== 'NORMAL') || state.fap.emerPos === pos) return;
      playRockerClick();
      state.fap.emerPos = pos;
      if (pos === 'ON') playPaChime();
      addLog(`EMER 应急照明开关切至 ${pos}`);
      showToast(`EMER LIGHTS: ${pos}`, 1600);
      renderFap();
      renderInstructor();
    };

    const emerSwitchWell = el.emerHousing.querySelector('.emer-switch-well');
    if (emerSwitchWell) {
      let emerPointerActive = false;
      let emerStartY = 0;
      let emerDragged = false;
      let suppressClickUntil = 0;

      emerSwitchWell.addEventListener('pointerdown', (e) => {
        emerPointerActive = true;
        emerStartY = e.clientY;
        emerDragged = false;
        if (state.fap.emerGuardOpen) {
          emerSwitchWell.setPointerCapture?.(e.pointerId);
        }
      });

      emerSwitchWell.addEventListener('pointermove', (e) => {
        if (!emerPointerActive || !state.fap.emerGuardOpen) return;
        const dy = e.clientY - emerStartY;
        if (dy <= -8) {
          emerDragged = true;
          emerStartY = e.clientY;
          setEmerPos('ON');
        } else if (dy >= 8) {
          emerDragged = true;
          emerStartY = e.clientY;
          setEmerPos('NORMAL');
        }
      });

      const endEmerPointer = () => {
        if (emerDragged) {
          suppressClickUntil = Date.now() + 250;
        }
        emerPointerActive = false;
        emerDragged = false;
      };

      emerSwitchWell.addEventListener('pointerup', endEmerPointer);
      emerSwitchWell.addEventListener('pointercancel', endEmerPointer);

      emerSwitchWell.addEventListener('click', () => {
        if (Date.now() < suppressClickUntil) return;
        if (!state.fap.emerGuardOpen) {
          showToast('请先掀开 EMER 红色防误触保护盖', 1600);
          return;
        }
        setEmerPos(state.fap.emerPos === 'ON' ? 'NORMAL' : 'ON');
      });
    }

    // ==================== AIR COM. CON. 三位垂直拨动开关 ====================
    const AIRCOM_ORDER = ['GSE', 'SENSOR', 'MANUAL'];
    const setAircomMode = (mode) => {
      if (!AIRCOM_ORDER.includes(mode) || state.fap.aircomMode === mode) return;
      playRockerClick();
      state.fap.aircomMode = mode;
      addLog(`AIR COM. CON. 切至 ${state.fap.aircomMode}`);
      showToast(`AIR COM. CON.: ${state.fap.aircomMode}`, 1300);
      renderFap();
      renderInstructor();
    };
    el.btnAircomToggle.addEventListener('click', () => {
      const idx = AIRCOM_ORDER.indexOf(state.fap.aircomMode);
      const next = AIRCOM_ORDER[(idx < 0 ? 1 : idx + 1) % AIRCOM_ORDER.length];
      setAircomMode(next);
    });
    document.querySelectorAll('[data-aircom-mode]').forEach((lbl) => {
      lbl.addEventListener('click', () => setAircomMode(lbl.dataset.aircomMode));
    });

    // ==================== WATER / WASTE TEST ====================
    el.btnWasteTest.addEventListener('click', () => {
      playHardkeyClick();
      clearTimeout(wasteTestTimer);
      state.fap.wasteTestState = 'inop';
      addLog('按下 WASTE TEST：显示 WASTE INOP（2 秒后自动熄灭）');
      showToast('WASTE INOP', 2000);
      renderFap();
      wasteTestTimer = setTimeout(() => {
        state.fap.wasteTestState = 'idle';
        renderFap();
      }, 2000);
    });

    // ==================== 5 颗黑色方键（按一下凹陷、再按一下凸起） ====================
    [
      { btn: el.pbNouse1, key: 'nouse1', idx: 1 },
      { btn: el.pbNouse2, key: 'nouse2', idx: 2 },
    ].forEach(({ btn, key, idx }) => {
      btn.addEventListener('click', () => {
        playHardkeyClick();
        state.fap[key] = !state.fap[key];
        addLog(`备用空白键 NO USE #${idx} ${state.fap[key] ? '按下（凹陷）' : '弹起（凸起）'}`);
        renderFap();
      });
    });

    el.pbAttLts.addEventListener('click', () => {
      playHardkeyClick();
      state.fap.attLts = !state.fap.attLts;
      addLog(`ATT LTS 乘务员工作灯 ${state.fap.attLts ? 'ON' : 'OFF'}`);
      showToast(`ATT LTS: ${state.fap.attLts ? 'ON' : 'OFF'}`, 1300);
      renderFap();
      renderInstructor();
    });

    el.pbPassPwr.addEventListener('click', () => {
      playHardkeyClick();
      state.fap.passPwr = !state.fap.passPwr;
      addLog(`PASS PWR 旅客电源 ${state.fap.passPwr ? 'ON' : 'OFF'}`);
      showToast(`PASS PWR: ${state.fap.passPwr ? 'ON' : 'OFF'}`, 1300);
      renderFap();
      renderInstructor();
    });

    el.pbReadingTest.addEventListener('click', () => {
      playHardkeyClick();
      state.fap.readingTestActive = !state.fap.readingTestActive;
      addLog(`READING LT TEST ${state.fap.readingTestActive ? '按下（测试开启）' : '弹起（测试关闭）'}`);
      showToast(`READING LIGHT TEST: ${state.fap.readingTestActive ? 'ON' : 'OFF'}`, 1300);
      renderFap();
      renderInstructor();
    });

    // ==================== 教员控制台事件 ====================
    if (el.inputWaterPct) {
      el.inputWaterPct.addEventListener('input', () => {
        state.fap.waterPct = Number(el.inputWaterPct.value);
        renderFap();
        renderInstructor();
      });
      el.inputWaterPct.addEventListener('change', () => {
        addLog(`教员设置清水箱水量为 ${state.fap.waterPct}%`);
      });
    }

    if (el.faultWasteFull) {
      el.faultWasteFull.addEventListener('change', () => {
        state.fap.wasteFullFault = el.faultWasteFull.checked;
        addLog(`教员${state.fap.wasteFullFault ? '注入' : '清除'}污水箱满/故障告警`);
        renderInstructor();
      });
    }

    if (el.optFlightDemo) {
      el.optFlightDemo.addEventListener('change', () => {
        state.pram.flightDemoEnabled = el.optFlightDemo.checked;
        addLog(`教员${state.pram.flightDemoEnabled ? '注入' : '清空'} PRAM Flight 模拟航段`);
        renderPram();
        renderInstructor();
      });
    }

    if (el.btnResetAll) {
      el.btnResetAll.addEventListener('click', () => {
        playHardkeyClick();
        stopPlayback(true);
        const keepSound = state.soundOn;
        const keepView = state.view;
        state = createInitialState();
        state.soundOn = keepSound;
        state.view = keepView;
        addLog('教员执行一键恢复全部初始状态');
        showToast('已恢复全部初始状态');
        renderPram();
        renderFap();
        renderInstructor();
      });
    }

    // 学员操作说明弹窗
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
  }

  /* ==================== 初始化 ==================== */
  function init() {
    bindEvents();
    addLog('ARJ21 (C909) 乘务员综合操作面板已就绪');
    renderPram();
    renderFap();
    renderInstructor();
  }

  init();
})();
