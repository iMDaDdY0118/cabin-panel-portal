(() => {
  'use strict';

  const DONICA_STORAGE_KEY = 'cabin_donica_state_v1';

  /* [内测标注] 后续交互维护完成后，将 SHOW_DEV_TODO_TAGS 改为 false 或删除 [内测标注] 区块即可一次性去除 */
  const SHOW_DEV_TODO_TAGS = true;
  function devTodoTag(text, pos = 'right') {
    if (!SHOW_DEV_TODO_TAGS) return '';
    return `<span class="mas-dev-todo mas-dev-todo-${pos}" aria-hidden="true">${text}</span>`;
  }
  /* [/内测标注] */
  const STATUS_GRID_SOURCES = ['VCP-1', 'VCP-2', 'VOD 1', 'VOD 2', 'VOD 3', 'VOD 4', 'VOD 5', 'VOD 6', 'VOD 7', 'VOD 8'];
  const VIDEO_SOURCES = ['VCP-1', 'VCP-2', 'VOD 1', 'VOD 2', 'VOD 3', 'VOD 4', 'VOD 5', 'VOD 6', 'VOD 7', 'VOD 8', 'AIRSHOW', 'P-VIEW-1'];
  const VOD_INSERT_LIST = ['AIRSHOW', 'VCP-1', 'VCP-2', 'VOD 1', 'VOD 2', 'VOD 3', 'VOD 4', 'VOD 5', 'VOD 6', 'VOD 7', 'VOD 8'];

  const VA_PROGRAMS = [
    { id: 'VCP-1', file: 'VCP-1 CABIN' },
    { id: 'VCP-2', file: 'VCP-2 CABIN' },
    { id: 'VODPA 1', file: 'MU_A330_VA_English' },
    { id: 'VODPA 2', file: 'MU_A330_VA_Zho&Eng' },
    { id: 'VODPA 3', file: 'MU_A330_VA_Japanese' },
    { id: 'VODPA 4', file: 'MU_A330_VA_Korean' },
    { id: 'VODPA 5', file: 'MU_A330_VA_Italian' },
    { id: 'VODPA 6', file: 'MU_A330_VA_French' },
    { id: 'VODPA 7', file: 'MU_A330_VA_German' },
    { id: 'VODPA 8', file: 'MU_A330_VA_Spanish' },
  ];

  const SEAT_LETTERS = ['A', 'C', 'D', 'F', 'G', 'H', 'J', 'L'];
  const SEAT_MODES = ['AUDIO', 'VIDEO', 'MAP', 'OFF'];
  const HELP_LINES = [
    'Use bezel keys aligned with on-screen labels.',
    'MAIN MENU opens top-level crew functions.',
    'VIDEO ANNOUNCEMENT plays safety / PA video.',
    'VIDEO CONTROL selects VCP/VOD cabin sources.',
    'MONITOR CONTROL deploys/stows overhead screens.',
    'DONICA SOURCE links to the external video reproducer.',
  ];

  function createDefaultMonitors() {
    return Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      deployed: false,
      disabled: false,
      faulty: i === 3,
    }));
  }

  function createInitialState() {
    return {
      soundOn: true,
      mas: {
        page: 'off', // off | wallpaper | main | ife | videoAnnounce | videoControl | monitor | crew | seat | help | audVid | flightInfo | donicaLink | vodBroadcast | maintenance
        unlockStep: 0, // 0 -> L:0 (step 1) -> R:0 (unlock to main)
        modal: null, // 'stopIfe' | 'placeMedia' | null
        flight: 'CES511',
        crewId: '012345',
        acReg: 'B-5968',
        codeshare: '',
        origin: 'SHA',
        dest: 'PEK',
        departTime: '13:33',
        arriveTime: '15:33',
        timeToDest: '02:00',
        flightDraft: null,
        flightEditing: false,
        seatStatusMsg: '',
        seatReadLit: false,
        vccPowerOn: true,
        paxSysOn: true,
        airshowOk: true,
        onGnd: true,
        gmt: '10:51',
        date: '05/12/26',
        version: 'v02.04.1',
        entertainmentOn: true,
        airshowOverheadOn: false,
        movieState: 'STOPPED', // PLAYING | STOPPED | REWINDING
        videoSourceIdx: 2, // VOD 1
        cabinOn: true,
        previewOn: false,
        transport: 'STOP', // PLAY | STOP | FWD | REW
        cmtAudio: 6, // 0-10
        language: 'A',
        vaIdx: 0,
        vaOn: false,
        paVolume: 0,
        vaTransport: 'STOP',
        monitorIdx: 3, // 0-based -> monitor 4
        monitors: createDefaultMonitors(),
        monitorVideoIdx: 2,
        monitorSelectedVideo: null,
        zoneMonitors: false,
        vodInsertIdx: 0,
        vodSelected: [],
        vodPlaying: '',
        seatRow: 7,
        seatLetterIdx: 0,
        seatModeIdx: 0,
        seatChannel: 1,
        seatVolume: 6,
        history: [],
      },
      logs: [],
    };
  }

  let state = createInitialState();
  let toastTimer = null;
  let maintTimer = null;
  let audioCtx = null;

  function clearMaintTimer() {
    if (maintTimer) {
      clearTimeout(maintTimer);
      maintTimer = null;
    }
  }

  const el = {
    masLcd: document.getElementById('mas-lcd'),
    masLeft: document.getElementById('mas-left-keys'),
    masRight: document.getElementById('mas-right-keys'),
    masBottom: document.getElementById('mas-bottom-keys'),
    panelToast: document.getElementById('panel-toast'),
    btnOpenDonica: document.getElementById('btn-open-donica'),
    btnSound: document.getElementById('btn-sound'),
    btnInstructor: document.getElementById('btn-instructor'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    instructorDrawer: document.getElementById('instructor-drawer'),
    quickNavGrid: document.getElementById('quick-nav-grid'),
    actionLog: document.getElementById('action-log'),
    btnClearLog: document.getElementById('btn-clear-log'),
    btnResetAll: document.getElementById('btn-reset-all'),
    faultStopIfe: document.getElementById('fault-stop-ife'),
    faultVaOn: document.getElementById('fault-va-on'),
    faultVccPower: document.getElementById('fault-vcc-power'),
    faultClearFlight: document.getElementById('fault-clear-flight'),
  };

  /* ==================== DONICA 跨页面状态读取 ==================== */
  function readDonicaState() {
    const fallback = {
      powerOn: true,
      media: 'CF',
      status: 'STOPPED',
      fileName: '',
      folderName: '',
      scene: '',
      subtitle: '',
      elapsed: 0,
      total: 0,
      volume: 40,
      channel: 'L',
      repeat: false,
    };
    try {
      const raw = window.localStorage.getItem(DONICA_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return { ...fallback, ...parsed };
    } catch {
      return fallback;
    }
  }

  function openDonicaPanel() {
    if (window.CabinPortalAuth && typeof window.CabinPortalAuth.authorizeHandoff === 'function') {
      window.CabinPortalAuth.authorizeHandoff('donica');
    }
    window.location.href = '../donica/?from=ife-type2';
  }

  /* ==================== 工具 ==================== */
  function pad2(n) { return String(n).padStart(2, '0'); }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }

  function nowClock() {
    const d = new Date();
    return {
      gmt: `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`,
      date: `${pad2(d.getUTCMonth() + 1)}/${pad2(d.getUTCDate())}/${String(d.getUTCFullYear()).slice(2)}`,
    };
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playBeep(freq = 980, dur = 0.04, gain = 0.05) {
    if (!state.soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g);
    g.connect(ctx.destination);
    const t = ctx.currentTime;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t);
    o.stop(t + dur + 0.01);
  }

  function addLog(msg) {
    const t = new Date().toTimeString().slice(0, 8);
    state.logs.unshift(`${t}  ${msg}`);
    if (state.logs.length > 60) state.logs.length = 60;
    renderInstructor();
  }

  function showToast(msg, ms = 2200) {
    if (!el.panelToast) return;
    el.panelToast.textContent = msg;
    el.panelToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.panelToast.classList.add('hidden'), ms);
  }

  function segBar(n, max = 8) {
    let html = '<span class="mas-segbar">';
    for (let i = 0; i < max; i += 1) {
      html += `<span class="mas-seg${i < n ? ' on' : ''}"></span>`;
    }
    return `${html}</span>`;
  }

  function segBarRight(n, max = 12) {
    let html = '<span class="mas-segbar">';
    for (let i = 0; i < max; i += 1) {
      const isOn = i >= max - n;
      html += `<span class="mas-seg${isOn ? ' on' : ''}"></span>`;
    }
    return `${html}</span>`;
  }

  function pushMasHistory(page) {
    if (state.mas.page !== page) {
      state.mas.history.push(state.mas.page);
      if (state.mas.history.length > 12) state.mas.history.shift();
    }
    state.mas.page = page;
  }

  function goMas(page) {
    clearMaintTimer();
    pushMasHistory(page);
    state.mas.modal = null;
    if (page === 'flightInfo') {
      const m = state.mas;
      m.flightDraft = {
        crewId: m.crewId,
        flight: m.flight,
        codeshare: m.codeshare,
        acReg: m.acReg,
        origin: m.origin,
        dest: m.dest,
        departTime: m.departTime,
        arriveTime: m.arriveTime,
        timeToDest: m.timeToDest,
      };
      m.flightEditing = false;
    }
    renderMas();
    if (page === 'maintenance') {
      maintTimer = setTimeout(() => {
        maintTimer = null;
        if (state.mas.page === 'maintenance') {
          state.mas.page = 'maintPasscode';
          renderMas();
          addLog('进入 MAINTENANCE PASSCODE');
        }
      }, 2000);
    }
  }

  function previousMas() {
    clearMaintTimer();
    const prev = state.mas.history.pop();
    state.mas.page = prev || 'main';
    state.mas.modal = null;
    renderMas();
  }

  /* ==================== MAS 软键布局（左右各 8、底 8） ==================== */
  function buildHardkeys() {
    const mk = (side, n) => {
      let html = '';
      for (let i = 0; i < n; i += 1) {
        html += `<button type="button" class="mas-hk" data-mas-hk="${side}:${i}" aria-label="${side} key ${i + 1}"></button>`;
      }
      return html;
    };
    if (el.masLeft) el.masLeft.innerHTML = mk('L', 8);
    if (el.masRight) el.masRight.innerHTML = mk('R', 8);
    if (el.masBottom) el.masBottom.innerHTML = mk('B', 8);
  }

  function isFlightActive() {
    const m = state.mas;
    return Boolean((m.crewId || '').trim() && (m.flight || '').trim() && (m.acReg || '').trim());
  }

  function statusLine() {
    const m = state.mas;
    const clock = nowClock();
    m.gmt = clock.gmt;
    m.date = clock.date;
    if (!isFlightActive()) return 'NO FLIGHT IN PROGRESS';
    return `FLT #${m.flight} FROM ${m.origin} TO ${m.dest}   AIRSHOW ${m.airshowOk ? 'OK' : 'FAIL'}   ${m.onGnd ? 'ON GND' : 'IN AIR'}   GMT ${m.gmt} DATE ${m.date}`;
  }

  const SOFTLABEL_HTML = {
    'PREVIOUS MENU': 'PREVIOUS<br>MENU',
    'IN-FLIGHT ENTERTAIN': 'IN-FLIGHT<br>ENTERTAIN',
    'AUD/VID STATUS': 'AUD/VID<br>STATUS',
    'VIDEO CONTROL': 'VIDEO<br>CONTROL',
    'MONITOR CONTROL': 'MONITOR<br>CONTROL',
    'CREW SERVICES': 'CREW<br>SERVICES',
    'MAIN MENU': 'MAIN<br>MENU',
    'DONICA SOURCE': 'DONICA<br>SOURCE',
    'PREVIOUS PAGE': 'PREVIOUS<br>PAGE',
    HELP: 'HELP',
  };

  function softLabels(labels) {
    const arr = labels.slice(0, 8);
    while (arr.length < 8) arr.push('');
    return `<div class="mas-softlabels">${arr.map((t, i) => {
      const empty = !t;
      const active = !!t && (
        (t === 'MAIN MENU' && state.mas.page === 'main') ||
        (t === 'VIDEO CONTROL' && state.mas.page === 'videoControl') ||
        (t === 'CREW SERVICES' && (state.mas.page === 'crew' || state.mas.page === 'seat' || state.mas.page === 'maintenance')) ||
        (t === 'IN-FLIGHT ENTERTAIN' && state.mas.page === 'ife') ||
        (t === 'MONITOR CONTROL' && state.mas.page === 'monitor') ||
        (t === 'DONICA SOURCE' && state.mas.page === 'donicaLink')
      );
      const disp = empty ? '' : (SOFTLABEL_HTML[t] || t);
      return `<div class="mas-softlabel${empty ? ' empty' : ''}${active ? ' active' : ''}" data-soft="${i}"${empty ? '' : ` data-mas-soft="${i}"`}>${disp}</div>`;
    }).join('')}</div>`;
  }

  function footerBlock(labels, extraLeft = '') {
    const topContent = extraLeft
      ? `<div class="mas-warn-red">${extraLeft}</div><div></div>`
      : `<div></div><div class="mas-ready">VOD SYSTEM READY</div>`;
    return `<div class="mas-footer">
      <div class="mas-footer-top">
        ${topContent}
      </div>
      ${softLabels(labels)}
    </div>`;
  }

  function topHeader(title, crumbText = '>') {
    return `<div class="mas-top-header">
      <div class="mas-status">${statusLine()}</div>
      <div class="mas-crumb">${crumbText}</div>
      ${titleRow(title)}
    </div>`;
  }

  function titleRow(title) {
    return `<div class="mas-title-row">*** ${title} ***<span class="mas-ver">${state.mas.version}</span></div>`;
  }

  function defaultBottomLabels(page) {
    if (page === 'main') {
      return ['', '', '', '', '', isFlightActive() ? 'CREW SERVICES' : '', 'HELP', ''];
    }
    if (page === 'flightInfo') {
      return ['PREVIOUS MENU', '', '', '', '', '', 'HELP', 'MAIN MENU'];
    }
    if (page === 'videoAnnounce') {
      return ['PREVIOUS MENU', '', '', 'VIDEO CONTROL', '', 'CREW SERVICES', 'HELP', 'MAIN MENU'];
    }
    if (page === 'ife') {
      return ['PREVIOUS MENU', '', 'AUD/VID STATUS', 'VIDEO CONTROL', 'MONITOR CONTROL', 'CREW SERVICES', 'HELP', 'MAIN MENU'];
    }
    if (page === 'monitor') {
      return ['PREVIOUS MENU', 'IN-FLIGHT ENTERTAIN', 'AUD/VID STATUS', 'VIDEO CONTROL', '', 'CREW SERVICES', 'HELP', 'MAIN MENU'];
    }
    if (page === 'crew' || page === 'maintenance') {
      return ['PREVIOUS MENU', '', '', '', '', '', 'HELP', 'MAIN MENU'];
    }
    if (page === 'maintPasscode') {
      return ['PREVIOUS PAGE', '', '', '', '', '', '', ''];
    }
    if (page === 'seat' || page === 'vodBroadcast') {
      return ['PREVIOUS MENU', '', '', '', '', 'CREW SERVICES', 'HELP', 'MAIN MENU'];
    }
    if (page === 'help' || page === 'donicaLink') {
      return ['PREVIOUS MENU', '', '', 'VIDEO CONTROL', 'MONITOR CONTROL', '', '', 'MAIN MENU'];
    }
    return ['PREVIOUS MENU', 'IN-FLIGHT ENTERTAIN', 'AUD/VID STATUS', '', 'MONITOR CONTROL', 'CREW SERVICES', 'HELP', 'MAIN MENU'];
  }

  /* ==================== 预览渲染（联动 DONICA，纯画面无叠加字） ==================== */
  const VOD_PREVIEW_MAP = {
    'VOD 1': './assets/vod1.jpg',
    'VOD 2': './assets/vod2.jpg',
    'VOD 3': './assets/vod3.jpg',
    'VOD 4': './assets/vod4.jpg',
    'VOD 5': './assets/vod5.jpg',
    'VOD 6': './assets/vod6.jpg',
    'VOD 7': './assets/vod7.jpg',
    'VOD 8': './assets/vod8.jpg',
  };

  function renderCeaLogoPreview() {
    return '<div class="mas-preview mas-preview-cea"><img src="./assets/china-eastern-logo.svg" alt="China Eastern Airlines" class="mas-preview-cea-logo" /></div>';
  }

  function renderMasSourcePreview(src) {
    if (src === 'VCP-1') {
      return '<div class="mas-preview"><img src="./assets/safety-video.jpg" alt="DONICA Safety Video" class="mas-preview-img" /></div>';
    }
    if (src === 'AIRSHOW') {
      return '<div class="mas-preview"><img src="./assets/map-preview.jpg" alt="Airshow Flight Map" class="mas-preview-img" /></div>';
    }
    if (VOD_PREVIEW_MAP[src]) {
      return `<div class="mas-preview"><img src="${VOD_PREVIEW_MAP[src]}" alt="${src} Preview" class="mas-preview-img" /></div>`;
    }
    return renderCeaLogoPreview();
  }

  function renderDonicaFeedPreview(isActive) {
    const d = readDonicaState();
    if (!isActive || !d.powerOn || (d.status !== 'PLAYING' && d.status !== 'PAUSED')) {
      return '<div class="mas-preview"></div>';
    }
    if (d.scene === 'safety') {
      return '<div class="mas-preview"><img src="./assets/safety-video.jpg" alt="Safety Video" class="mas-preview-img" /></div>';
    }
    if (/^vod[1-8]$/.test(d.scene)) {
      return `<div class="mas-preview"><img src="./assets/${d.scene}.jpg" alt="${d.scene.toUpperCase()} Preview" class="mas-preview-img" /></div>`;
    }
    return renderCeaLogoPreview();
  }

  function renderVideoControlPreview(src, previewOn) {
    if (!previewOn) {
      return '<div class="mas-preview"></div>';
    }
    return renderMasSourcePreview(src);
  }

  function renderVideoAnnouncePreview(isActive, progId) {
    if (!isActive) {
      return '<div class="mas-preview"></div>';
    }
    if (progId === 'VCP-2') {
      return renderCeaLogoPreview();
    }
    const d = readDonicaState();
    if (d.powerOn && (d.status === 'PLAYING' || d.status === 'PAUSED') && d.scene && d.scene !== 'safety') {
      return renderDonicaFeedPreview(true);
    }
    return '<div class="mas-preview"><img src="./assets/safety-video.jpg" alt="DONICA Safety Video" class="mas-preview-img" /></div>';
  }

  /* ==================== MAS 各页渲染 ==================== */
  function renderMasMain() {
    const dis = isFlightActive() ? '' : ' is-disabled';
    return `<div class="mas-page">
      ${topHeader('MAIN MENU', '&gt;')}
      <div class="mas-body">
        <div class="mas-main-grid">
          <div class="mas-btn3d" data-mas-side="L:0">FLIGHT INFO</div>
          <div class="mas-btn3d${dis}" data-mas-side="R:0">CREW SERVICES</div>
          <span class="span-empty"></span><span class="span-empty"></span>
          <span class="span-empty"></span><span class="span-empty"></span>
          <div class="mas-btn3d${dis}" data-mas-side="L:3">VIDEO ANNOUNCE</div>
          <div class="mas-btn3d${dis}" data-mas-side="R:3">CLOSE FLIGHT</div>
          <div class="mas-btn3d${dis}" data-mas-side="L:4">VOD BROADCAST</div>
          <span class="span-empty"></span>
          <span class="span-empty"></span><span class="span-empty"></span>
          <div class="mas-btn3d${dis}" data-mas-side="L:6">ENTERTAINMENT</div>
          <div class="mas-btn3d" data-mas-side="R:6">SCREEN OFF</div>
          <span class="span-empty"></span><span class="span-empty"></span>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('main'))}
    </div>`;
  }

  function renderMasIfe() {
    const m = state.mas;
    const grid = STATUS_GRID_SOURCES.map((s) => `<div class="vc-src"><span>${s}</span><span class="dot"></span></div>`).join('');
    return `<div class="mas-page">
      ${topHeader('IN-FLIGHT ENTERTAINMENT', '&gt;MAIN MENU-&gt;')}
      <div class="mas-body">
        <div class="mas-3col-8 ife-layout">
          <div class="mas-col8 ife-left">
            <div class="vc-row mas-row-wide ife-toggle-row" style="grid-row:1;"><span class="mas-btn3d ife-main-btn" data-mas-side="L:0">ENTERTAINMENT</span><span class="mas-status-box${m.entertainmentOn ? ' lit-green' : ''}">${m.entertainmentOn ? 'ON' : 'OFF'}</span></div>
            <div class="ife-box-frame"></div>
            <div class="ife-movies-title">IN-SEAT MOVIES</div>
            <div class="ife-slot" style="grid-row:3;"><span class="mas-field ife-movie-field" data-mas-side="L:2">${m.movieState === 'STOPPED' ? 'OFF' : m.movieState}</span></div>
            <div class="ife-slot" style="grid-row:4;"><div class="ife-cycle-label">MOVIE CYCLE<span>CONTROL</span></div></div>
            <div class="ife-slot" style="grid-row:5;"><span class="mas-mini-key ife-ctrl-key" data-mas-side="L:4">PLAY</span></div>
            <div class="ife-slot" style="grid-row:6;"><span class="mas-mini-key ife-ctrl-key" data-mas-side="L:5">STOP</span></div>
            <div class="ife-slot" style="grid-row:7;"><span class="mas-mini-key ife-ctrl-key" data-mas-side="L:6">REW</span></div>
            <div class="vc-row mas-row-wide ife-toggle-row" style="grid-row:8;"><span class="mas-btn3d ife-main-btn" data-mas-side="L:7">AIRSHOW-O/HEAD</span><span class="mas-status-box${m.airshowOverheadOn ? ' lit-green' : ''}">${m.airshowOverheadOn ? 'ON' : 'OFF'}</span></div>
          </div>
          <div class="mas-col-center ife-center-col">
            <div class="vc-source-grid ife-vod-grid">${grid}</div>
          </div>
          <div class="mas-col8 mas-col8-right"></div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('ife'))}
    </div>`;
  }

  function renderMasVideoAnnounce() {
    const m = state.mas;
    const prog = VA_PROGRAMS[m.vaIdx];
    return `<div class="mas-page">
      ${topHeader('VIDEO ANNOUNCEMENT', '&gt;MAIN MENU -&gt;')}
      <div class="mas-body">
        <div class="mas-3col-8 va-layout">
          <div class="mas-col8">
            <div class="mas-pair" style="grid-row:1/3;">
              <div class="mas-pair-top" data-mas-side="L:0"><span>▲ ANNOUNCEMENT</span></div>
              <div class="mas-pair-mid"><span class="mas-field" style="min-width:10cqw;margin-left:1.3cqw;">${prog.id}</span></div>
              <div class="mas-pair-bot" data-mas-side="L:1"><span>▼</span></div>
            </div>
            <div style="grid-row:3;"></div>
            <div style="grid-row:4;"></div>
            <div class="mas-pair" style="grid-row:5/7;">
              <div class="mas-pair-top" data-mas-side="L:4"><span>▲ PA VOLUME</span></div>
              <div class="mas-pair-mid">${segBar(m.paVolume, 8)}</div>
              <div class="mas-pair-bot" data-mas-side="L:5"><span>▼</span></div>
            </div>
            <div class="vc-row mas-row-wide" style="grid-row:7;"><span class="mas-btn3d" data-mas-side="L:6">VIDEO ANNOUNCEMENT</span><span class="mas-status-box${m.vaOn ? ' lit-green' : ''}">${m.vaOn ? 'ON' : 'OFF'}</span></div>
            <div style="grid-row:8;"></div>
          </div>
          <div class="mas-col-center" style="justify-content:flex-start;padding-top:0.5cqw;">
            <div class="va-preview-wrap">${renderVideoAnnouncePreview(m.vaOn, prog.id)}</div>
            <div class="mas-field" style="width:100%;font-size:1.22cqw;">${prog.file}</div>
            <div class="mas-mini-key mas-todo-anchor" data-mas-action="vaPreview" style="align-self:center;justify-content:center;">${m.vaOn ? 'CABIN' : 'PREVIEW'}${devTodoTag('待完善: 仅弹窗提示', 'right')}</div>
          </div>
          <div class="mas-col8 mas-col8-right">
            <div class="mas-pair right" style="grid-row:1/3;">
              <div class="mas-pair-top" data-mas-side="R:0"><span>CMT AUDIO ▲</span></div>
              <div class="mas-pair-mid">${segBar(m.cmtAudio, 8)}</div>
              <div class="mas-pair-bot" data-mas-side="R:1"><span>VOLUME ▼</span></div>
            </div>
            <div class="transport-row" style="grid-row:3;position:relative;"><span class="va-preview-cap">PREVIEW CONTROL</span><span class="mas-mini-key" data-mas-side="R:2">PLAY</span><span class="transport-ico" style="color:${m.vaTransport === 'PLAY' ? '#46ee2a' : '#1e2022'};">▶</span></div>
            <div class="transport-row" style="grid-row:4;"><span class="mas-mini-key" data-mas-side="R:3">STOP</span><span class="led-sq${m.vaTransport === 'STOP' ? ' on' : ''}"></span></div>
            <div class="transport-row" style="grid-row:5;"><span class="mas-mini-key mas-todo-anchor" data-mas-side="R:4">FWD${devTodoTag('待完善: 无反馈', 'left')}</span><span class="transport-ico">≫</span></div>
            <div class="transport-row" style="grid-row:6;"><span class="mas-mini-key mas-todo-anchor" data-mas-side="R:5">REW${devTodoTag('待完善: 无反馈', 'left')}</span><span class="transport-ico">≪</span></div>
            <div style="grid-row:7;"></div>
            <div class="mas-btn3d mas-row-wide mas-todo-anchor" style="grid-row:8;" data-mas-side="R:7">CHANGE PROGRAM${devTodoTag('待完善: 确认后无换片', 'left')}</div>
          </div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('videoAnnounce'), m.vaOn ? 'VIDEO ANNOUNCEMENT IS ON' : '')}
    </div>`;
  }

  function renderMasVideoControl() {
    const m = state.mas;
    const src = VIDEO_SOURCES[m.videoSourceIdx];
    const isAirshow = src === 'AIRSHOW';
    const isPView = src === 'P-VIEW-1';
    const grid = STATUS_GRID_SOURCES.map((s) => `<div class="vc-src"><span>${s}</span><span class="dot"></span></div>`).join('');
    const previewHtml = renderVideoControlPreview(src, !isPView && m.previewOn);
    const centerField = isPView ? 'VOD 1' : src;

    const leftRows34 = isPView
      ? `<div style="grid-row:3;"></div><div style="grid-row:4;"></div>`
      : `<div class="vc-row mas-row-wide" style="grid-row:3;"><span class="mas-btn3d" style="min-width:7.5cqw;" data-mas-side="L:2">CABIN</span><span class="mas-status-box${m.cabinOn ? ' lit-green' : ''}">${m.cabinOn ? 'ON' : 'OFF'}</span></div>
         <div class="vc-row mas-row-wide" style="grid-row:4;"><span class="mas-btn3d" style="min-width:7.5cqw;" data-mas-side="L:3">PREVIEW</span><span class="mas-status-box${m.previewOn ? ' lit-green' : ''}">${m.previewOn ? 'ON' : 'OFF'}</span></div>`;

    const leftRows58 = isAirshow
      ? `<div style="grid-row:5;"></div><div style="grid-row:6;"></div><div style="grid-row:7;"></div><div style="grid-row:8;"></div>`
      : `<div class="transport-row" style="grid-row:5;"><span class="transport-ico" style="color:${m.transport === 'PLAY' ? '#46ee2a' : '#1e2022'};">▶</span><span class="mas-mini-key" data-mas-side="L:4">PLAY</span></div>
         <div class="transport-row" style="grid-row:6;"><span class="led-sq${m.transport === 'STOP' ? ' on' : ''}"></span><span class="mas-mini-key" data-mas-side="L:5">STOP</span></div>
         <div class="transport-row" style="grid-row:7;"><span class="transport-ico">≫</span><span class="mas-mini-key mas-todo-anchor" data-mas-side="L:6">FWD${devTodoTag('待完善: 无反馈', 'right')}</span></div>
         <div class="transport-row" style="grid-row:8;"><span class="transport-ico">≪</span><span class="mas-mini-key mas-todo-anchor" data-mas-side="L:7">REW${devTodoTag('待完善: 无反馈', 'right')}</span></div>`;

    const rightRow3 = isAirshow
      ? `<div style="grid-row:3;"></div>`
      : `<div class="vc-row mas-row-wide" style="grid-row:3;"><span class="mas-field" style="min-width:3cqw;">${m.language}</span><span class="mas-btn3d" data-mas-side="R:2">LANGUAGE</span></div>`;

    const rightRows78 = isAirshow
      ? `<div style="grid-row:7;"></div><div style="grid-row:8;"></div>`
      : isPView
        ? `<div class="mas-pair right" style="grid-row:7/9;">
             <div class="mas-pair-top mas-todo-anchor" data-mas-side="R:6"><span>TITLES ▲</span>${devTodoTag('待完善: 仅弹窗提示', 'left')}</div>
             <div class="mas-pair-bot" data-mas-side="R:7"><span>▼</span></div>
           </div>`
        : `<div style="grid-row:7;"></div><div class="mas-btn3d mas-row-wide mas-todo-anchor" style="grid-row:8;" data-mas-side="R:7">CHANGE PROGRAM${devTodoTag('待完善: 确认后无换片', 'left')}</div>`;

    return `<div class="mas-page">
      ${topHeader('VIDEO CONTROL', '&gt;MAIN MENU-&gt;IN-FLIGHT ENTERTAINMENT-&gt;')}
      <div class="mas-body">
        <div class="mas-3col-8">
          <div class="mas-col8">
            <div class="mas-pair" style="grid-row:1/3;">
              <div class="mas-pair-top" data-mas-side="L:0"><span>▲ VIDEO</span></div>
              <div class="mas-pair-mid"><span class="mas-field" style="min-width:10cqw;margin-left:1.3cqw;">${src}</span></div>
              <div class="mas-pair-bot" data-mas-side="L:1"><span>▼</span></div>
            </div>
            ${leftRows34}
            ${leftRows58}
          </div>
          <div class="mas-col-center">
            <div class="vc-preview-wrap">${previewHtml}</div>
            <div class="mas-field" style="width:100%;">${centerField}</div>
            <div class="vc-source-grid">${grid}</div>
          </div>
          <div class="mas-col8 mas-col8-right">
            <div class="mas-pair right" style="grid-row:1/3;">
              <div class="mas-pair-top" data-mas-side="R:0"><span>CMT AUDIO ▲</span></div>
              <div class="mas-pair-mid">${segBar(m.cmtAudio, 8)}</div>
              <div class="mas-pair-bot" data-mas-side="R:1"><span>VOLUME ▼</span></div>
            </div>
            ${rightRow3}
            <div style="grid-row:4;"></div>
            <div class="mas-btn3d mas-todo-anchor" style="grid-row:5;" data-mas-side="R:4">AIRSHOW${devTodoTag('待完善: 仅弹窗提示', 'left')}</div>
            <div style="grid-row:6;"></div>
            ${rightRows78}
          </div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('videoControl'))}
    </div>`;
  }

  function renderMasMonitor() {
    const m = state.mas;
    const curMon = m.monitors[m.monitorIdx];
    const MON_POS = [
      [25, 62], [25, 44], [25, 26],
      [33, 44], [43, 44], [51, 44],
      [62, 62], [62, 44], [62, 26],
      [68, 44], [75, 44], [83, 44],
    ];
    const mons = MON_POS.map(([left, top], i) => {
      const mon = m.monitors[i];
      const cls = [
        'mc-mon',
        mon.faulty ? 'faulty' : '',
        mon.disabled ? 'disabled' : '',
        mon.deployed ? 'deployed' : '',
        i === m.monitorIdx ? 'selected' : '',
      ].filter(Boolean).join(' ');
      return `<div class="${cls}" style="left:${left}%;top:${top}%;"><span class="mc-mon-box"></span><span>${i + 1}</span></div>`;
    });
    const vsrc = VIDEO_SOURCES[m.monitorVideoIdx];
    const activeVideo = m.monitorSelectedVideo || vsrc;
    const monitorIsOn = curMon.deployed && !curMon.disabled;
    const isPlayingFeed = m.entertainmentOn && monitorIsOn && !curMon.faulty;
    const monitorPreviewHtml = m.monitorSelectedVideo
      ? renderMasSourcePreview(m.monitorSelectedVideo)
      : renderDonicaFeedPreview(isPlayingFeed);
    const monStatusCls = curMon.faulty
      ? (monitorIsOn ? ' lit-dark' : '')
      : (monitorIsOn ? ' lit-green' : ' lit-magenta');
    return `<div class="mas-page">
      ${topHeader('MONITOR CONTROL', '&gt;MAIN MENU-&gt;VIDEO ANNOUNCEMENT-&gt;VIDEO CONTROL-&gt;')}
      <div class="mas-body">
        <div class="mc-grid8">
          <div class="mc-map" style="grid-column:1/4;grid-row:1/3;height:100%;margin:0;">
            <div class="mc-ovhd-tag">OVHD1</div>
            <svg class="mc-fuse-svg" viewBox="0 0 600 110" preserveAspectRatio="none" aria-hidden="true">
              <path d="M18 14 Q90 4 190 4 H510 Q560 4 584 22 V88 Q560 106 510 106 H190 Q90 106 18 96 Z" fill="none" stroke="#303330" stroke-width="1.3"/>
              <line x1="125" y1="6" x2="125" y2="104" stroke="#303330" stroke-width="1"/>
            </svg>
            ${mons.join('')}
            <div class="mc-vod-tag">${activeVideo}</div>
          </div>
          <div class="mas-pair" style="grid-column:1;grid-row:5/7;">
            <div class="mas-pair-top" data-mas-side="L:4" style="align-items:flex-start;padding-top:0.4cqw;"><span>▲</span><span style="line-height:1.1;">INDIVIDUAL<br>MONITOR</span></div>
            <div class="mas-pair-bot" data-mas-side="L:5"><span>▼</span></div>
          </div>
          <div class="vc-row mas-row-wide" style="grid-column:1;grid-row:7;"><span class="mas-btn3d" data-mas-side="L:6" style="min-width:8.6cqw;">MONITOR</span><span class="mas-status-box${monStatusCls}">${monitorIsOn ? 'ON' : 'OFF'}</span></div>
          <div class="vc-row mas-row-wide" style="grid-column:1;grid-row:8;"><span class="mas-btn3d" data-mas-side="L:7" style="min-width:8.6cqw;">DISABLED</span><span class="mas-status-box${curMon.disabled ? ' lit-dark' : ''}">${curMon.disabled ? 'YES' : 'NO'}</span></div>
          <div class="mc-preview-col">
            ${monitorPreviewHtml}
            <div class="mas-field" style="width:100%;">${activeVideo}</div>
          </div>
          <div class="mas-pair right" style="grid-column:3;grid-row:5/7;">
            <div class="mas-pair-top" data-mas-side="R:4"><span>VIDEO ▲</span></div>
            <div class="mas-pair-mid"><span class="mas-field" style="min-width:8cqw;margin-right:1.3cqw;">${vsrc}</span></div>
            <div class="mas-pair-bot" data-mas-side="R:5"><span>▼</span></div>
          </div>
          <div class="mas-btn3d mas-row-wide" data-mas-side="R:6" style="grid-column:3;grid-row:7;justify-self:end;">VIDEO SELECT</div>
          <div class="vc-row mas-row-wide" style="grid-column:3;grid-row:8;justify-self:end;"><span class="mas-status-box${m.zoneMonitors ? ' lit-green' : ' lit-magenta'}">${m.zoneMonitors ? 'ON' : 'OFF'}</span><span class="mas-btn3d" data-mas-side="R:7">ZONE MONITORS</span></div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('monitor'), m.vaOn ? 'VIDEO ANNOUNCEMENT IS ON' : '')}
    </div>`;
  }

  function renderMasDonicaLink() {
    const d = readDonicaState();
    return `<div class="mas-page">
      ${topHeader('DONICA VIDEO SOURCE', '&gt;MAIN MENU-&gt;')}
      <div class="mas-body">
        <div class="mas-rows8" style="padding:0 2%;">
          <div style="color:#1e3a8a;">EXTERNAL VIDEO SOURCE: DONICA DIGITAL VIDEO REPRODUCER</div>
          <div class="mas-row-lr"><span>POWER: <strong>${d.powerOn ? 'ON' : 'OFF'}</strong></span><span>STATUS: <strong>${d.status}</strong></span></div>
          <div class="mas-row-lr"><span>MEDIA SLOT: <strong>${d.media}</strong></span><span>VOL/CH: <strong>${d.volume}% / ${d.channel}</strong></span></div>
          <div class="mas-row-lr"><span>FILE: <strong>${d.fileName || 'NONE'}</strong></span><span>TIME: <strong>${d.total ? `${formatSec(d.elapsed)}/${formatSec(d.total)}` : '--:--'}</strong></span></div>
          <div style="font-size:1.12cqw;">CABIN OVERHEAD MONITORS &amp; VIDEO CONTROL RECEIVE LIVE FEED FROM DONICA.</div>
          <div></div>
          <div class="mas-row-lr"><span class="mas-btn3d lit-blue" data-mas-side="L:6">OPEN DONICA SYSTEM →</span><span class="mas-btn3d" data-mas-side="R:6">MONITOR CONTROL</span></div>
          <div></div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('donicaLink'))}
    </div>`;
  }

  function renderMasCrew() {
    return `<div class="mas-page">
      ${topHeader('CREW SERVICES', '&gt;MAIN MENU-&gt;VIDEO ANNOUNCEMENT-&gt;VIDEO CONTROL-&gt;MONITOR CONTROL-&gt;')}
      <div class="mas-body">
        <div class="mas-crew-grid">
          <div class="mas-col8">
            <div style="grid-row:1;"><span class="mas-btn3d crew-btn mas-todo-anchor" data-mas-side="L:0">SYSTEM OFF${devTodoTag('待完善: 确认后无反馈', 'right')}</span></div>
            <div style="grid-row:2;"></div>
            <div style="grid-row:3;"><span class="mas-btn3d crew-btn" data-mas-side="L:2">SEAT CONTROLS</span></div>
            <div style="grid-row:4;"></div>
            <div style="grid-row:5;"></div>
            <div style="grid-row:6;"></div>
            <div style="grid-row:7;"><span class="mas-btn3d crew-btn mas-todo-anchor" data-mas-side="L:6">CAB COND LOG${devTodoTag('待完善: 暂无法交互', 'right')}</span></div>
            <div style="grid-row:8;"><span class="mas-btn3d crew-btn mas-todo-anchor" data-mas-side="L:7">CREW LOG${devTodoTag('待完善: 暂无法交互', 'right')}</span></div>
          </div>
          <div class="mas-col8 mas-col8-right">
            <div style="grid-row:1/3;width:100%;display:flex;justify-content:flex-end;align-items:flex-start;">
              <table class="mas-crew-table">
                <tbody>
                  <tr><td>HDDA 1</td><td class="crew-stat-ok">ON</td></tr>
                  <tr><td>HDDA 2</td><td class="crew-stat-ok">ON</td></tr>
                  <tr><td>QMU SERVER 1</td><td class="crew-stat-ok">UP</td></tr>
                </tbody>
              </table>
            </div>
            <div style="grid-row:3;"></div>
            <div style="grid-row:4;"></div>
            <div style="grid-row:5;"></div>
            <div style="grid-row:6;"></div>
            <div style="grid-row:7;"></div>
            <div style="grid-row:8;"><span class="mas-btn3d crew-btn" data-mas-side="R:7">MAINTENANCE</span></div>
          </div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('crew'))}
    </div>`;
  }

  function renderMasMaintenance() {
    return `<div class="mas-page">
      ${topHeader('CREW SERVICES', '&gt;MAIN MENU-&gt;VIDEO ANNOUNCEMENT-&gt;VIDEO CONTROL-&gt;MONITOR CONTROL-&gt;')}
      <div class="mas-body mas-maint-body">
        <div class="mas-maint-title">INITIALIZING MAINTENANCE</div>
        <div class="mas-maint-sub">PLEASE WAIT</div>
      </div>
      ${footerBlock(defaultBottomLabels('maintenance'))}
    </div>`;
  }

  function renderMasSeat() {
    const m = state.mas;
    return `<div class="mas-page">
      ${topHeader('SEAT CONTROLS', '&gt;MAIN MENU-&gt;VIDEO ANNOUNCEMENT-&gt;VIDEO CONTROL-&gt;MONITOR CONTROL-&gt;CREW SERVICES-&gt;')}
      <div class="mas-body" style="position:relative;">
        <div class="mas-seat-grid">
          <div class="mas-col8">
            <div class="mas-pair" style="grid-row:1/3;">
              <div class="mas-pair-top" data-mas-side="L:0"><span>▲ SELECT ROW</span></div>
              <div class="mas-pair-mid seat-mid-left"><span>ROW</span><span class="mas-field seat-field-num">${m.seatRow}</span></div>
              <div class="mas-pair-bot" data-mas-side="L:1"><span>▼</span></div>
            </div>
            <div class="mas-pair" style="grid-row:3/5;">
              <div class="mas-pair-top" data-mas-side="L:2"><span>▲ SELECT SEAT</span></div>
              <div class="mas-pair-mid seat-mid-left"><span>SEAT</span><span class="mas-field seat-field-let">${SEAT_LETTERS[m.seatLetterIdx]}</span></div>
              <div class="mas-pair-bot" data-mas-side="L:3"><span>▼</span></div>
            </div>
            <div style="grid-row:5;"><span class="mas-btn3d${m.seatReadLit ? ' lit-green' : ''}" data-mas-side="L:4">READ TOGGLE</span></div>
            <div style="grid-row:6;"></div>
            <div style="grid-row:7;"><span class="mas-btn3d" data-mas-side="L:6">RESET SEAT GROUP</span></div>
            <div style="grid-row:8;"><span class="mas-btn3d" data-mas-side="L:7">RESET SEAT(S)</span></div>
          </div>
          <div class="mas-col8 mas-col8-right">
            <div class="mas-pair right" style="grid-row:1/3;">
              <div class="mas-pair-top" data-mas-side="R:0"><span>SELECT MODE ▲</span></div>
              <div class="mas-pair-mid"><span class="mas-field" style="min-width:8.5cqw;margin-right:1.3cqw;">${SEAT_MODES[m.seatModeIdx]}</span></div>
              <div class="mas-pair-bot" data-mas-side="R:1"><span>▼</span></div>
            </div>
            <div class="mas-pair right" style="grid-row:3/5;">
              <div class="mas-pair-top" data-mas-side="R:2"><span>SELECT CHANNEL ▲</span></div>
              <div class="mas-pair-mid"><span class="mas-field" style="min-width:4.2cqw;margin-right:1.3cqw;">${m.seatChannel}</span></div>
              <div class="mas-pair-bot" data-mas-side="R:3"><span>▼</span></div>
            </div>
            <div class="mas-pair right" style="grid-row:5/7;">
              <div class="mas-pair-top" data-mas-side="R:4"><span>SELECT VOLUME ▲</span></div>
              <div class="mas-pair-mid">${segBarRight(m.seatVolume, 12)}</div>
              <div class="mas-pair-bot" data-mas-side="R:5"><span>▼</span></div>
            </div>
            <div style="grid-row:7;"></div>
            <div style="grid-row:8;"><span class="mas-btn3d" data-mas-side="R:7">SEND MODE/CHNL</span></div>
          </div>
        </div>
        ${m.seatStatusMsg ? `<div class="mas-seat-feedback">${m.seatStatusMsg}</div>` : ''}
      </div>
      ${footerBlock(defaultBottomLabels('seat'))}
    </div>`;
  }

  function renderMasVodBroadcast() {
    const m = state.mas;
    const insertVal = VOD_INSERT_LIST[m.vodInsertIdx];
    const selectedHtml = m.vodSelected.map((item) => `<div>${item}</div>`).join('');
    const rightVods = Array.from({ length: 8 }, (_, i) => (
      `<div style="grid-row:${i + 1};width:100%;display:flex;justify-content:flex-end;"><span class="mas-btn3d vod-btn-right" data-mas-side="R:${i}">VOD ${i + 1}</span></div>`
    )).join('');
    return `<div class="mas-page">
      ${topHeader('VOD BROADCAST', '&gt;MAIN MENU-&gt;')}
      <div class="mas-body">
        <div class="mas-vod-grid">
          <div class="mas-col8">
            <div style="grid-row:1;"><span class="mas-btn3d vod-btn-left" data-mas-side="L:0">PLAY</span></div>
            <div style="grid-row:2;"><span class="mas-btn3d vod-btn-left mas-todo-anchor" data-mas-side="L:1">PLAY ALL${devTodoTag('待完善: 与PLAY同逻辑', 'right')}</span></div>
            <div style="grid-row:3;"><span class="mas-btn3d vod-btn-left" data-mas-side="L:2">CANCEL</span></div>
            <div style="grid-row:4;"><span class="mas-btn3d vod-btn-left" data-mas-side="L:3">CLEAR ALL</span></div>
            <div style="grid-row:5;"></div>
            <div style="grid-row:6;"><span class="mas-btn3d vod-btn-left" data-mas-side="L:5">INSERT</span></div>
            <div class="mas-pair" style="grid-row:7/9;">
              <div class="mas-pair-top" data-mas-side="L:6"><span>▲ INSERT</span></div>
              <div class="mas-pair-mid"><span class="mas-field" style="min-width:9.5cqw;margin-left:1.3cqw;">${insertVal}</span></div>
              <div class="mas-pair-bot" data-mas-side="L:7"><span>▼</span></div>
            </div>
          </div>
          <div class="vod-center-col">
            <div class="vod-box-label">PLAYING</div>
            <div class="vod-box-playing">${m.vodPlaying || ''}</div>
            <div class="vod-box-label" style="margin-top:0.5cqw;">SELECTED</div>
            <div class="vod-box-selected">${selectedHtml}</div>
          </div>
          <div class="mas-col8 mas-col8-right">
            ${rightVods}
          </div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('vodBroadcast'))}
    </div>`;
  }

  function renderMasHelp() {
    return `<div class="mas-page">
      ${topHeader('HELP', '&gt;MAIN MENU-&gt;')}
      <div class="mas-body" style="padding:2% 4%;font-size:1.35cqw;line-height:1.55;">
        ${HELP_LINES.map((l) => `<div>• ${l}</div>`).join('')}
      </div>
      ${footerBlock(defaultBottomLabels('help'))}
    </div>`;
  }

  function renderMasAudVid() {
    const m = state.mas;
    const d = readDonicaState();
    const deployedCount = m.monitors.filter((mon) => mon.deployed && !mon.disabled).length;
    return `<div class="mas-page">
      ${topHeader('AUD/VID STATUS', '&gt;MAIN MENU-&gt;IN-FLIGHT ENTERTAINMENT-&gt;')}
      <div class="mas-body" style="padding:2% 4%;display:flex;flex-direction:column;gap:0.8cqw;font-size:1.38cqw;">
        <div>ENTERTAINMENT: <strong>${m.entertainmentOn ? 'ON' : 'OFF'}</strong></div>
        <div>CABIN VIDEO: <strong>${m.cabinOn ? 'ON' : 'OFF'}</strong> / ${VIDEO_SOURCES[m.videoSourceIdx]}</div>
        <div>OVERHEAD MONITORS DEPLOYED: <strong>${deployedCount} / 12</strong></div>
        <div>DONICA REPRODUCER: <strong>${d.powerOn ? d.status : 'POWER OFF'}</strong> ${d.fileName ? `(${d.fileName})` : ''}</div>
        <div>VIDEO ANNOUNCEMENT: <strong>${m.vaOn ? 'ON' : 'OFF'}</strong> / ${VA_PROGRAMS[m.vaIdx].id}</div>
        <div>CMT AUDIO LEVEL: ${m.cmtAudio}/8</div>
      </div>
      ${footerBlock(defaultBottomLabels('audVid'))}
    </div>`;
  }

  function renderMasFlightInfo() {
    const m = state.mas;
    const d = m.flightDraft || {
      crewId: m.crewId,
      flight: m.flight,
      codeshare: m.codeshare,
      acReg: m.acReg,
      origin: m.origin,
      dest: m.dest,
      departTime: m.departTime,
      arriveTime: m.arriveTime,
      timeToDest: m.timeToDest,
    };
    return `<div class="mas-page">
      ${topHeader('FLIGHT INFO', '&gt;MAIN MENU-&gt;')}
      <div class="mas-body">
        <div class="mas-fi-grid">
          <div class="mas-fi-row">
            <span class="mas-btn3d" data-mas-side="L:0">CREW ID</span>
            <div class="mas-fi-cell">
              <input class="mas-fi-input" data-fi-input="crewId" value="${d.crewId}" maxlength="10" />
              <span class="mas-fi-label" style="min-width:4.5cqw;margin-left:1cqw;">A/C330</span>
            </div>
            <span class="mas-btn3d" data-mas-side="R:0">AC REG.</span>
          </div>
          <div class="mas-fi-row">
            <span class="mas-btn3d" data-mas-side="L:1">FLIGHT NO.</span>
            <div class="mas-fi-cell" style="justify-content:space-between;">
              <input class="mas-fi-input" data-fi-input="flight" value="${d.flight}" maxlength="10" />
              <input class="mas-fi-input" data-fi-input="acReg" value="${d.acReg}" maxlength="10" />
            </div>
            <span></span>
          </div>
          <div class="mas-fi-row">
            <span class="mas-btn3d" data-mas-side="L:2">CODESHARE</span>
            <div class="mas-fi-cell">
              <input class="mas-fi-input" data-fi-input="codeshare" value="${d.codeshare}" maxlength="10" />
            </div>
            <span class="mas-btn3d" data-mas-side="R:2">SAVE</span>
          </div>
          <div class="mas-fi-row">
            <span></span><span></span>
            <span class="mas-btn3d" data-mas-side="R:3">CANCEL</span>
          </div>
          <div class="mas-fi-row">
            <span class="mas-fi-label">DATE</span>
            <div class="mas-fi-cell">
              <span class="mas-fi-box">${m.date}</span>
              <span class="mas-fi-label" style="margin-left:1.5cqw;">TIME (GMT)</span>
              <span class="mas-fi-box">${m.gmt}</span>
            </div>
            <span></span>
          </div>
          <div class="mas-fi-row">
            <span class="mas-fi-label">DEPART</span>
            <div class="mas-fi-cell">
              <input class="mas-fi-input mas-fi-input-sm" data-fi-input="origin" value="${d.origin}" maxlength="3" />
              <input class="mas-fi-input mas-fi-input-time" data-fi-input="departTime" value="${d.departTime}" maxlength="5" />
            </div>
            <span></span>
          </div>
          <div class="mas-fi-row">
            <span class="mas-fi-label">ARRIVE</span>
            <div class="mas-fi-cell">
              <input class="mas-fi-input mas-fi-input-sm" data-fi-input="dest" value="${d.dest}" maxlength="3" />
              <input class="mas-fi-input mas-fi-input-time" data-fi-input="arriveTime" value="${d.arriveTime}" maxlength="5" />
            </div>
            <span class="mas-btn3d${m.flightEditing ? ' lit-green' : ''}" data-mas-side="R:6">MODIFY</span>
          </div>
          <div class="mas-fi-row">
            <span class="mas-fi-label">TIME TO DEST</span>
            <div class="mas-fi-cell">
              <input class="mas-fi-input mas-fi-input-time" data-fi-input="timeToDest" value="${d.timeToDest}" maxlength="5" />
            </div>
            <span></span>
          </div>
        </div>
      </div>
      ${footerBlock(defaultBottomLabels('flightInfo'))}
    </div>`;
  }

  function renderMasWallpaper() {
    return `<div class="mas-page"><img src="./assets/mas-wallpaper.jpg" alt="MAS Standby" class="mas-wallpaper-img" /></div>`;
  }

  function renderMasOff() {
    return `<div class="mas-page mas-screen-off"></div>`;
  }

  function renderMasMaintPasscode() {
    return `<div class="mas-page">
      <div class="mas-passcode-header">*** PASSCODE ***</div>
      <div class="mas-passcode-body"><div>PLEASE ENTER MAINTENANCE PASSCODE</div>${devTodoTag('待完善: 暂无法输入密码', 'inline')}</div>
      <div class="mas-passcode-footer">${softLabels(defaultBottomLabels('maintPasscode'))}</div>
    </div>`;
  }

  function renderMasModal() {
    if (state.mas.modal === 'closeFlight') {
      return `<div class="mas-modal">
        <div class="mas-modal-text">
          <div class="mas-modal-line-wide">CLOSE CURRENT FLIGHT?</div>
          <div>ALL PASSENGER SERVICES WILL STOP</div>
          <div>AND FLIGHT INFO WILL BE CLEARED.</div>
          <div>PROCEED?</div>
        </div>
        <div class="mas-modal-actions">
          <button class="mas-btn3d mas-modal-btn" type="button" data-mas-action="modalYes">YES</button>
          <button class="mas-btn3d mas-modal-btn" type="button" data-mas-action="modalNo">NO</button>
        </div>
      </div>`;
    }
    if (state.mas.modal === 'stopIfe') {
      return `<div class="mas-modal">
        <div class="mas-modal-text">
          <div class="mas-modal-line-wide">WARNING - STOPPING IN-FLIGHT ENTERTAINMENT</div>
          <div>WILL REWIND</div>
          <div>ALL MEDIA AND WILL TURN OFF THE INSEAT</div>
          <div>VIDEO DISPLAYS.</div>
          <div>PROCEED?</div>
        </div>
        <div class="mas-modal-actions">
          <button class="mas-btn3d mas-modal-btn" type="button" data-mas-action="modalYes">YES</button>
          <button class="mas-btn3d mas-modal-btn" type="button" data-mas-action="modalNo">NO</button>
        </div>
      </div>`;
    }
    if (state.mas.modal === 'placeMedia' || state.mas.modal === 'vaConfirm') {
      const okAction = state.mas.modal === 'vaConfirm' ? 'modalVaOk' : 'modalOk';
      return `<div class="mas-modal">
        <div class="mas-modal-text">
          <div>PLACE THE VIDEO ANNOUNCEMENT MEDIA</div>
          <div>IN THE SELECTED VIDEO ANNOUNCEMENT SOURCE</div>
        </div>
        <div class="mas-modal-actions">
          <button class="mas-btn3d mas-modal-btn" type="button" data-mas-action="${okAction}">OK</button>
          <button class="mas-btn3d mas-modal-btn" type="button" data-mas-action="modalNo">CANCEL</button>
        </div>
      </div>`;
    }
    if (state.mas.modal === 'vaBlocksMonitorOff') {
      return `<div class="mas-alert-box" data-mas-action="modalOk">
        <div>A VIDEO ANNOUNCEMENT IS IN PROGRESS.</div>
        <div>THE MONITORS CAN NOT BE TURNED OFF.</div>
        <div>USE THE VIDEO ANNOUNCEMENT CONTROL</div>
        <div>TO TURN OFF THE MONITORS.</div>
      </div>`;
    }
    if (state.mas.modal === 'vaBlocksMonitorOn') {
      return `<div class="mas-alert-box" data-mas-action="modalOk">
        <div>A VIDEO ANNOUNCEMENT IS IN PROGRESS.</div>
        <div>THE MONITORS CAN NOT BE TURNED ON.</div>
        <div>USE THE VIDEO ANNOUNCEMENT CONTROL</div>
        <div>TO TURN OFF THE VIDEO ANNOUNCEMENT.</div>
      </div>`;
    }
    return '';
  }

  function renderMas() {
    if (!el.masLcd) return;
    const page = state.mas.page;
    let html = '';
    if (page === 'main') html = renderMasMain();
    else if (page === 'ife') html = renderMasIfe();
    else if (page === 'videoAnnounce') html = renderMasVideoAnnounce();
    else if (page === 'videoControl') html = renderMasVideoControl();
    else if (page === 'monitor') html = renderMasMonitor();
    else if (page === 'donicaLink') html = renderMasDonicaLink();
    else if (page === 'crew') html = renderMasCrew();
    else if (page === 'maintenance') html = renderMasMaintenance();
    else if (page === 'maintPasscode') html = renderMasMaintPasscode();
    else if (page === 'seat') html = renderMasSeat();
    else if (page === 'vodBroadcast') html = renderMasVodBroadcast();
    else if (page === 'help') html = renderMasHelp();
    else if (page === 'audVid') html = renderMasAudVid();
    else if (page === 'flightInfo') html = renderMasFlightInfo();
    else if (page === 'wallpaper') html = renderMasWallpaper();
    else if (page === 'off') html = renderMasOff();
    else html = renderMasMain();

    el.masLcd.innerHTML = html;
    if (state.mas.modal) {
      el.masLcd.querySelector('.mas-page')?.insertAdjacentHTML('beforeend', renderMasModal());
    }
  }

  /* ==================== 交互：MAS ==================== */
  function handleBottomSoft(i) {
    if (state.mas.page === 'wallpaper') {
      playBeep(880, 0.03, 0.04);
      state.mas.unlockStep = 0;
      return;
    }
    if (state.mas.page === 'off') {
      if (!state.mas.vccPowerOn) {
        showToast('VCC MAIN POWER IS OFF');
        return;
      }
      playBeep(880, 0.03, 0.04);
      state.mas.page = 'wallpaper';
      state.mas.unlockStep = 0;
      renderMas();
      addLog('物理底键点亮 MAS 屏幕');
      return;
    }
    if (state.mas.modal) {
      if (state.mas.modal === 'vaBlocksMonitorOff' || state.mas.modal === 'vaBlocksMonitorOn') {
        state.mas.modal = null;
        renderMas();
      }
      return;
    }
    const labels = defaultBottomLabels(state.mas.page);
    const lab = labels[i];
    if (!lab) return;
    playBeep(880, 0.03, 0.04);
    if (lab === 'MAIN MENU') goMas('main');
    else if (lab === 'PREVIOUS MENU') previousMas();
    else if (lab === 'PREVIOUS PAGE') goMas('crew');
    else if (lab === 'VIDEO CONTROL') goMas('videoControl');
    else if (lab === 'MONITOR CONTROL') goMas('monitor');
    else if (lab === 'CREW SERVICES') goMas('crew');
    else if (lab === 'HELP') goMas('help');
    else if (lab === 'IN-FLIGHT ENTERTAIN') goMas('ife');
    else if (lab === 'AUD/VID STATUS') goMas('audVid');
    else if (lab === 'DONICA SOURCE') goMas('donicaLink');
    addLog(`MAS 底键 → ${lab}`);
  }

  function handleSideKey(side, idx) {
    playBeep(920, 0.03, 0.04);
    const m = state.mas;
    const p = m.page;

    if (p === 'wallpaper') {
      if (side === 'L' && idx === 0) {
        m.unlockStep = 1;
        addLog('输入解锁序列：左 1');
      } else if (side === 'R' && idx === 0 && m.unlockStep === 1) {
        m.unlockStep = 0;
        goMas('main');
        addLog('密码验证通过（左1 → 右1），进入 MAIN MENU');
      } else {
        m.unlockStep = 0;
      }
      return;
    }

    if (p === 'off') {
      if (!m.vccPowerOn) {
        showToast('VCC MAIN POWER IS OFF');
        return;
      }
      m.page = 'wallpaper';
      m.unlockStep = 0;
      renderMas();
      addLog('物理按键点亮 MAS 屏幕');
      return;
    }

    if (m.modal) {
      if (m.modal === 'vaBlocksMonitorOff' || m.modal === 'vaBlocksMonitorOn') {
        m.modal = null;
        renderMas();
        return;
      }
      if (side === 'L' && idx === 4) {
        if (m.modal === 'stopIfe' || m.modal === 'closeFlight') {
          m.entertainmentOn = false;
          m.cabinOn = false;
          m.movieState = 'STOPPED';
          m.transport = 'STOP';
          m.zoneMonitors = false;
          m.monitors.forEach((mon) => { mon.deployed = false; });
          if (m.modal === 'closeFlight') {
            m.crewId = '';
            m.flight = '';
            m.acReg = '';
            m.codeshare = '';
            addLog('确认关闭航班（CLOSE FLIGHT），主菜单已锁定');
          } else {
            addLog('确认关闭娱乐系统（公屏已收起）');
          }
        } else if (m.modal === 'vaConfirm') {
          m.vaOn = true;
          m.vaTransport = 'PLAY';
          addLog('VIDEO ANNOUNCEMENT ON');
        }
        m.modal = null;
        renderMas();
      } else if (side === 'R' && idx === 4) {
        m.modal = null;
        renderMas();
      }
      return;
    }

    if (p === 'main') {
      if (side === 'L') {
        if (idx === 0) goMas('flightInfo');
        else if (!isFlightActive()) { showToast('ENTER FLIGHT INFO FIRST'); }
        else if (idx === 3) goMas('videoAnnounce');
        else if (idx === 4) goMas('vodBroadcast');
        else if (idx === 6) goMas('ife');
      } else if (side === 'R') {
        if (idx === 6) goMas('off');
        else if (!isFlightActive()) { showToast('ENTER FLIGHT INFO FIRST'); }
        else if (idx === 0) goMas('crew');
        else if (idx === 3) { m.modal = 'closeFlight'; renderMas(); }
      }
      return;
    }

    if (p === 'flightInfo') {
      const d = m.flightDraft || {
        crewId: m.crewId,
        flight: m.flight,
        codeshare: m.codeshare,
        acReg: m.acReg,
        origin: m.origin,
        dest: m.dest,
        departTime: m.departTime,
        arriveTime: m.arriveTime,
        timeToDest: m.timeToDest,
      };
      m.flightDraft = d;
      if (side === 'L' && idx === 0) {
        el.masLcd?.querySelector('[data-fi-input="crewId"]')?.focus();
      } else if (side === 'L' && idx === 1) {
        el.masLcd?.querySelector('[data-fi-input="flight"]')?.focus();
      } else if (side === 'L' && idx === 2) {
        el.masLcd?.querySelector('[data-fi-input="codeshare"]')?.focus();
      } else if (side === 'R' && idx === 0) {
        el.masLcd?.querySelector('[data-fi-input="acReg"]')?.focus();
      } else if (side === 'R' && idx === 2) {
        m.crewId = (d.crewId || '').trim();
        m.flight = (d.flight || '').trim().toUpperCase();
        m.codeshare = (d.codeshare || '').trim().toUpperCase();
        m.acReg = (d.acReg || '').trim().toUpperCase();
        m.origin = (d.origin || 'SHA').trim().toUpperCase();
        m.dest = (d.dest || 'PEK').trim().toUpperCase();
        m.departTime = (d.departTime || '13:33').trim();
        m.arriveTime = (d.arriveTime || '15:33').trim();
        m.timeToDest = (d.timeToDest || '02:00').trim();
        m.flightDraft = null;
        m.flightEditing = false;
        addLog(`保存 FLIGHT INFO：${m.flight || 'NO FLIGHT'} / ${m.acReg || '-'}`);
        goMas('main');
      } else if (side === 'R' && idx === 3) {
        m.flightDraft = null;
        m.flightEditing = false;
        goMas('main');
      } else if (side === 'R' && idx === 6) {
        m.flightEditing = !m.flightEditing;
        renderMas();
        if (m.flightEditing) {
          el.masLcd?.querySelector('[data-fi-input="crewId"]')?.focus();
        }
      }
      return;
    }

    if (p === 'ife') {
      if (side === 'L') {
        if (idx === 0) {
          if (m.entertainmentOn) { m.modal = 'stopIfe'; renderMas(); }
          else { m.entertainmentOn = true; addLog('ENTERTAINMENT ON'); renderMas(); }
        } else if (idx === 2) {
          if (m.movieState === 'PLAYING') { m.movieState = 'STOPPED'; addLog('MOVIE OFF'); }
          else { m.movieState = 'PLAYING'; addLog('MOVIE PLAY'); }
          renderMas();
        } else if (idx === 4) { m.movieState = 'PLAYING'; addLog('MOVIE PLAY'); renderMas(); }
        else if (idx === 5) { m.movieState = 'STOPPED'; renderMas(); }
        else if (idx === 6) {
          m.movieState = 'REWINDING';
          renderMas();
          setTimeout(() => { state.mas.movieState = 'STOPPED'; renderMas(); }, 800);
        } else if (idx === 7) { m.airshowOverheadOn = !m.airshowOverheadOn; renderMas(); }
      }
      return;
    }

    if (p === 'videoAnnounce') {
      if (side === 'L') {
        if (idx === 0) { m.vaIdx = (m.vaIdx + VA_PROGRAMS.length - 1) % VA_PROGRAMS.length; renderMas(); }
        else if (idx === 1) { m.vaIdx = (m.vaIdx + 1) % VA_PROGRAMS.length; renderMas(); }
        else if (idx === 4) { m.paVolume = Math.min(8, m.paVolume + 1); renderMas(); }
        else if (idx === 5) { m.paVolume = Math.max(0, m.paVolume - 1); renderMas(); }
        else if (idx === 6) {
          if (m.vaOn) {
            m.vaOn = false;
            m.vaTransport = 'STOP';
            addLog('VIDEO ANNOUNCEMENT OFF');
          } else {
            m.modal = 'vaConfirm';
          }
          renderMas();
        }
      } else if (side === 'R') {
        if (idx === 0) { m.cmtAudio = Math.min(8, m.cmtAudio + 1); renderMas(); }
        else if (idx === 1) { m.cmtAudio = Math.max(0, m.cmtAudio - 1); renderMas(); }
        else if (idx === 2) { m.vaTransport = 'PLAY'; m.vaOn = true; addLog('VA PLAY'); renderMas(); }
        else if (idx === 3) { m.vaTransport = 'STOP'; addLog('VA STOP'); renderMas(); }
        else if (idx === 4) { m.vaTransport = 'FWD'; renderMas(); }
        else if (idx === 5) { m.vaTransport = 'REW'; renderMas(); }
        else if (idx === 7) { m.modal = 'placeMedia'; renderMas(); }
      }
      return;
    }

    if (p === 'videoControl') {
      const src = VIDEO_SOURCES[m.videoSourceIdx];
      const isAirshow = src === 'AIRSHOW';
      const isPView = src === 'P-VIEW-1';
      if (side === 'L') {
        if (idx === 0) { m.videoSourceIdx = (m.videoSourceIdx + VIDEO_SOURCES.length - 1) % VIDEO_SOURCES.length; renderMas(); }
        else if (idx === 1) { m.videoSourceIdx = (m.videoSourceIdx + 1) % VIDEO_SOURCES.length; renderMas(); }
        else if (idx === 2 && !isPView) { m.cabinOn = !m.cabinOn; renderMas(); }
        else if (idx === 3 && !isPView) { m.previewOn = !m.previewOn; renderMas(); }
        else if (idx === 4 && !isAirshow) { m.transport = 'PLAY'; addLog(`VC PLAY ${VIDEO_SOURCES[m.videoSourceIdx]}`); renderMas(); }
        else if (idx === 5 && !isAirshow) { m.transport = 'STOP'; renderMas(); }
        else if (idx === 6 && !isAirshow) { m.transport = 'FWD'; renderMas(); }
        else if (idx === 7 && !isAirshow) { m.transport = 'REW'; renderMas(); }
      } else if (side === 'R') {
        if (idx === 0) { m.cmtAudio = Math.min(8, m.cmtAudio + 1); renderMas(); }
        else if (idx === 1) { m.cmtAudio = Math.max(0, m.cmtAudio - 1); renderMas(); }
        else if (idx === 2 && !isAirshow) { m.language = m.language === 'A' ? 'B' : 'A'; renderMas(); }
        else if (idx === 4) { showToast('AIRSHOW'); addLog('AIRSHOW'); }
        else if ((idx === 6 || idx === 7) && isPView) {
          addLog(`TITLES ${idx === 6 ? '▲' : '▼'}`);
          showToast(`TITLES ${idx === 6 ? '▲' : '▼'}`);
        } else if (idx === 7 && !isAirshow) { m.modal = 'placeMedia'; renderMas(); }
      }
      return;
    }

    if (p === 'monitor') {
      const curMon = m.monitors[m.monitorIdx];
      if (side === 'L') {
        if (idx === 4) { m.monitorIdx = (m.monitorIdx + 11) % 12; renderMas(); }
        else if (idx === 5) { m.monitorIdx = (m.monitorIdx + 1) % 12; renderMas(); }
        else if (idx === 6) {
          if (m.vaOn) {
            m.modal = curMon.deployed ? 'vaBlocksMonitorOff' : 'vaBlocksMonitorOn';
            addLog('请先关闭 VIDEO ANNOUNCEMENT 再操作客舱屏幕');
            renderMas();
            return;
          }
          if (curMon.disabled) {
            curMon.deployed = false;
            addLog(`公屏 #${curMon.id} 已 DISABLED，保持 OFF`);
            renderMas();
            return;
          }
          curMon.deployed = !curMon.deployed;
          addLog(`公屏 #${curMon.id} ${curMon.deployed ? '放下' : '收起'}`);
          renderMas();
        }
        else if (idx === 7) {
          curMon.disabled = !curMon.disabled;
          if (curMon.disabled) curMon.deployed = false;
          addLog(curMon.disabled ? `公屏 #${curMon.id} DISABLED，保持 OFF` : `公屏 #${curMon.id} 解除 DISABLED`);
          renderMas();
        }
      } else if (side === 'R') {
        if (idx === 4) { m.monitorVideoIdx = (m.monitorVideoIdx + VIDEO_SOURCES.length - 1) % VIDEO_SOURCES.length; renderMas(); }
        else if (idx === 5) { m.monitorVideoIdx = (m.monitorVideoIdx + 1) % VIDEO_SOURCES.length; renderMas(); }
        else if (idx === 6) {
          m.monitorSelectedVideo = VIDEO_SOURCES[m.monitorVideoIdx];
          addLog(`VIDEO SELECT → ${m.monitorSelectedVideo}`);
          renderMas();
        }
        else if (idx === 7) {
          if (m.vaOn) {
            m.modal = m.zoneMonitors ? 'vaBlocksMonitorOff' : 'vaBlocksMonitorOn';
            addLog('请先关闭 VIDEO ANNOUNCEMENT 再操作 ZONE MONITORS');
            renderMas();
            return;
          }
          m.zoneMonitors = !m.zoneMonitors;
          m.monitors.forEach((mon) => { mon.deployed = mon.disabled ? false : m.zoneMonitors; });
          addLog(m.zoneMonitors ? '全部客舱公屏放下' : '全部客舱公屏收起');
          renderMas();
        }
      }
      return;
    }

    if (p === 'donicaLink') {
      if (side === 'L' && idx === 6) {
        addLog('免密跳转至 DONICA 复现机');
        openDonicaPanel();
      } else if (side === 'R' && idx === 6) {
        goMas('monitor');
      }
      return;
    }

    if (p === 'crew') {
      if (side === 'L') {
        if (idx === 0) { m.modal = 'stopIfe'; renderMas(); }
        else if (idx === 2) goMas('seat');
        else if (idx === 6) { showToast('CAB COND LOG'); addLog('CAB COND LOG'); }
        else if (idx === 7) { showToast('CREW LOG'); addLog('CREW LOG'); }
      } else if (side === 'R' && idx === 7) {
        goMas('maintenance');
      }
      return;
    }

    if (p === 'seat') {
      const seatLabel = `${m.seatRow}${SEAT_LETTERS[m.seatLetterIdx]}`;
      if (side === 'L') {
        if (idx === 0) { m.seatRow = Math.min(78, m.seatRow + 1); renderMas(); }
        else if (idx === 1) { m.seatRow = Math.max(1, m.seatRow - 1); renderMas(); }
        else if (idx === 2) { m.seatLetterIdx = (m.seatLetterIdx + 1) % SEAT_LETTERS.length; renderMas(); }
        else if (idx === 3) { m.seatLetterIdx = (m.seatLetterIdx + SEAT_LETTERS.length - 1) % SEAT_LETTERS.length; renderMas(); }
        else if (idx === 4) {
          m.seatReadLit = !m.seatReadLit;
          m.seatStatusMsg = `READING LIGHT ${m.seatReadLit ? 'ON' : 'OFF'}: ${seatLabel}`;
          addLog(m.seatStatusMsg);
          renderMas();
        } else if (idx === 6) {
          m.seatStatusMsg = `RESETTING ROW ${m.seatRow} GROUP...`;
          renderMas();
          setTimeout(() => {
            state.mas.seatStatusMsg = `ROW ${m.seatRow} GROUP RESET COMPLETE`;
            addLog(state.mas.seatStatusMsg);
            renderMas();
          }, 500);
        } else if (idx === 7) {
          m.seatStatusMsg = `RESETTING SEAT ${seatLabel}...`;
          renderMas();
          setTimeout(() => {
            state.mas.seatStatusMsg = `SEAT ${seatLabel} RESET COMPLETE`;
            addLog(state.mas.seatStatusMsg);
            renderMas();
          }, 500);
        }
      } else if (side === 'R') {
        if (idx === 0) { m.seatModeIdx = (m.seatModeIdx + 1) % SEAT_MODES.length; renderMas(); }
        else if (idx === 1) { m.seatModeIdx = (m.seatModeIdx + SEAT_MODES.length - 1) % SEAT_MODES.length; renderMas(); }
        else if (idx === 2) { m.seatChannel = Math.min(24, m.seatChannel + 1); renderMas(); }
        else if (idx === 3) { m.seatChannel = Math.max(1, m.seatChannel - 1); renderMas(); }
        else if (idx === 4) { m.seatVolume = Math.min(12, m.seatVolume + 1); renderMas(); }
        else if (idx === 5) { m.seatVolume = Math.max(0, m.seatVolume - 1); renderMas(); }
        else if (idx === 7) {
          m.seatStatusMsg = `SENT ${SEAT_MODES[m.seatModeIdx]} CH${m.seatChannel} -> ${seatLabel}`;
          addLog(m.seatStatusMsg);
          renderMas();
        }
      }
      return;
    }

    if (p === 'vodBroadcast') {
      if (side === 'R') {
        const vodName = `VOD ${idx + 1}`;
        if (!m.vodSelected.includes(vodName)) m.vodSelected.push(vodName);
        renderMas();
      } else if (side === 'L') {
        if (idx === 0 || idx === 1) {
          if (m.vodSelected.length > 0) {
            m.vodPlaying = m.vodSelected[0];
            addLog(`VOD BROADCAST ${idx === 1 ? 'PLAY ALL' : 'PLAY'} → ${m.vodPlaying}`);
          } else {
            showToast('NO ITEM SELECTED');
          }
          renderMas();
        } else if (idx === 2) {
          m.vodPlaying = '';
          addLog('VOD BROADCAST CANCEL');
          renderMas();
        } else if (idx === 3) {
          m.vodSelected = [];
          m.vodPlaying = '';
          addLog('VOD BROADCAST CLEAR ALL');
          renderMas();
        } else if (idx === 5) {
          const item = VOD_INSERT_LIST[m.vodInsertIdx];
          if (!m.vodSelected.includes(item)) m.vodSelected.push(item);
          renderMas();
        } else if (idx === 6) {
          m.vodInsertIdx = (m.vodInsertIdx + VOD_INSERT_LIST.length - 1) % VOD_INSERT_LIST.length;
          renderMas();
        } else if (idx === 7) {
          m.vodInsertIdx = (m.vodInsertIdx + 1) % VOD_INSERT_LIST.length;
          renderMas();
        }
      }
    }
  }

  function handleMasAction(action, node) {
    playBeep();
    const m = state.mas;
    switch (action) {
      case 'flightInfo': goMas('flightInfo'); break;
      case 'crew': goMas('crew'); break;
      case 'videoAnnounce': goMas('videoAnnounce'); break;
      case 'ife': goMas('ife'); break;
      case 'donicaLink': goMas('donicaLink'); break;
      case 'goMonitor': goMas('monitor'); break;
      case 'openDonica':
        addLog('跳转至 DONICA 复现机');
        openDonicaPanel();
        break;
      case 'screenOff': goMas('off'); addLog('SCREEN OFF'); break;
      case 'closeFlight': m.modal = 'closeFlight'; renderMas(); break;
      case 'toggleEntertainment':
        if (m.entertainmentOn) { m.modal = 'stopIfe'; renderMas(); }
        else { m.entertainmentOn = true; addLog('ENTERTAINMENT ON'); renderMas(); }
        break;
      case 'toggleAirshowOh': m.airshowOverheadOn = !m.airshowOverheadOn; renderMas(); break;
      case 'moviePlay': m.movieState = 'PLAYING'; addLog('MOVIE PLAY'); renderMas(); break;
      case 'movieStop': m.movieState = 'STOPPED'; renderMas(); break;
      case 'movieRew': m.movieState = 'REWINDING'; setTimeout(() => { m.movieState = 'STOPPED'; renderMas(); }, 800); renderMas(); break;
      case 'pickSource': m.videoSourceIdx = Number(node.dataset.idx) || 0; renderMas(); break;
      case 'toggleVa': m.vaOn = !m.vaOn; if (m.vaOn) m.vaTransport = 'PLAY'; addLog(`VA ${m.vaOn ? 'ON' : 'OFF'}`); renderMas(); break;
      case 'vaPreview': showToast('PREVIEW'); break;
      case 'vaPlay': m.vaTransport = 'PLAY'; m.vaOn = true; renderMas(); break;
      case 'vaStop': m.vaTransport = 'STOP'; renderMas(); break;
      case 'vaFwd': m.vaTransport = 'FWD'; renderMas(); break;
      case 'vaRew': m.vaTransport = 'REW'; renderMas(); break;
      case 'changeProgram': m.modal = 'placeMedia'; renderMas(); break;
      case 'cabinOn': m.cabinOn = true; renderMas(); break;
      case 'cabinOff': m.cabinOn = false; renderMas(); break;
      case 'previewToggle': m.previewOn = !m.previewOn; renderMas(); break;
      case 'vcPlay': m.transport = 'PLAY'; addLog(`PLAY ${VIDEO_SOURCES[m.videoSourceIdx]}`); renderMas(); break;
      case 'vcStop': m.transport = 'STOP'; renderMas(); break;
      case 'vcFwd': m.transport = 'FWD'; renderMas(); break;
      case 'vcRew': m.transport = 'REW'; renderMas(); break;
      case 'language': m.language = m.language === 'A' ? 'B' : 'A'; renderMas(); break;
      case 'airshow': showToast('AIRSHOW'); addLog('AIRSHOW'); break;
      case 'pickMonitor': m.monitorIdx = Number(node.dataset.idx) || 0; renderMas(); break;
      case 'monToggle': {
        if (m.vaOn) {
          const cur = m.monitors[m.monitorIdx];
          m.modal = cur.deployed ? 'vaBlocksMonitorOff' : 'vaBlocksMonitorOn';
          addLog('请先关闭 VIDEO ANNOUNCEMENT 再操作客舱屏幕');
          renderMas();
          break;
        }
        const cur = m.monitors[m.monitorIdx];
        if (cur.disabled) {
          cur.deployed = false;
          addLog(`公屏 #${cur.id} 已 DISABLED，保持 OFF`);
          renderMas();
          break;
        }
        cur.deployed = !cur.deployed;
        addLog(`公屏 #${cur.id} ${cur.deployed ? '放下 (ON)' : '收起 (OFF)'}`);
        renderMas();
        break;
      }
      case 'monDisabled': {
        const cur = m.monitors[m.monitorIdx];
        cur.disabled = !cur.disabled;
        if (cur.disabled) cur.deployed = false;
        addLog(cur.disabled ? `公屏 #${cur.id} DISABLED，保持 OFF` : `公屏 #${cur.id} 解除 DISABLED`);
        renderMas();
        break;
      }
      case 'videoSelect': addLog('VIDEO SELECT'); showToast('VIDEO SELECT'); break;
      case 'zoneMonitors':
        if (m.vaOn) {
          m.modal = m.zoneMonitors ? 'vaBlocksMonitorOff' : 'vaBlocksMonitorOn';
          addLog('请先关闭 VIDEO ANNOUNCEMENT 再操作 ZONE MONITORS');
          renderMas();
          break;
        }
        m.zoneMonitors = !m.zoneMonitors;
        m.monitors.forEach((mon) => { mon.deployed = mon.disabled ? false : m.zoneMonitors; });
        addLog(m.zoneMonitors ? '全部客舱公屏放下' : '全部客舱公屏收起');
        showToast(m.zoneMonitors ? 'ALL MONITORS DEPLOYED' : 'ALL MONITORS STOWED');
        renderMas();
        break;
      case 'seat': goMas('seat'); break;
      case 'systemOff': m.modal = 'stopIfe'; renderMas(); break;
      case 'cabCond': showToast('CAB COND LOG'); addLog('CAB COND LOG'); break;
      case 'crewLog': showToast('CREW LOG'); addLog('CREW LOG'); break;
      case 'maint': showToast('MAINTENANCE'); addLog('MAINTENANCE'); break;
      case 'resetSeat': addLog(`RESET SEAT ${m.seatRow}${SEAT_LETTERS[m.seatLetterIdx]}`); showToast('SEAT RESET'); break;
      case 'sendSeat': addLog(`SEND ${m.seatRow}${SEAT_LETTERS[m.seatLetterIdx]} ${SEAT_MODES[m.seatModeIdx]} CH${m.seatChannel}`); showToast('SENT'); break;
      case 'modalYes':
        m.entertainmentOn = false;
        m.cabinOn = false;
        m.movieState = 'STOPPED';
        m.transport = 'STOP';
        m.zoneMonitors = false;
        m.monitors.forEach((mon) => { mon.deployed = false; });
        if (m.modal === 'closeFlight') {
          m.crewId = '';
          m.flight = '';
          m.acReg = '';
          m.codeshare = '';
          addLog('确认关闭航班（CLOSE FLIGHT），主菜单已锁定');
        } else {
          addLog('确认关闭娱乐系统（公屏已收起）');
        }
        m.modal = null;
        renderMas();
        break;
      case 'modalVaOk':
        m.vaOn = true;
        m.vaTransport = 'PLAY';
        m.modal = null;
        addLog('VIDEO ANNOUNCEMENT ON');
        renderMas();
        break;
      case 'modalNo':
      case 'modalOk':
        m.modal = null;
        renderMas();
        break;
      default: break;
    }
  }

  /* ==================== 教员 / 音效 ==================== */
  function renderInstructor() {
    if (el.actionLog) {
      el.actionLog.innerHTML = state.logs.map((l) => `<li>${l}</li>`).join('') || '<li>暂无操作</li>';
    }
    if (el.quickNavGrid) {
      const items = [
        { label: 'MAS 主菜单', run: () => goMas('main') },
        { label: 'VIDEO ANNOUNCE', run: () => goMas('videoAnnounce') },
        { label: 'VIDEO CONTROL', run: () => goMas('videoControl') },
        { label: 'MONITOR CONTROL', run: () => goMas('monitor') },
        { label: 'IFE / ENTERTAIN', run: () => goMas('ife') },
        { label: 'DONICA SOURCE', run: () => goMas('donicaLink') },
        { label: 'CREW / SEAT', run: () => goMas('seat') },
        { label: '打开 DONICA 页', run: () => openDonicaPanel() },
      ];
      el.quickNavGrid.innerHTML = items.map((it, i) => `<button type="button" class="qnav-btn" data-qnav="${i}">${it.label}</button>`).join('');
      el.quickNavGrid.querySelectorAll('[data-qnav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = items[Number(btn.dataset.qnav)];
          addLog(`教员跳转：${item.label}`);
          item.run();
        });
      });
    }
  }

  function renderSoundUI() {
    if (!el.btnSound) return;
    el.btnSound.innerHTML = `<span class="pill-dot${state.soundOn ? ' active' : ''}"></span> 音效: ${state.soundOn ? '开' : '关'}`;
  }

  function resetAll() {
    clearMaintTimer();
    const keepSound = state.soundOn;
    state = createInitialState();
    state.soundOn = keepSound;
    renderMas();
    renderInstructor();
    renderSoundUI();
    addLog('一键恢复初始教学状态');
    showToast('已恢复初始状态');
  }

  function bindEvents() {
    if (el.btnOpenDonica) {
      el.btnOpenDonica.addEventListener('click', () => {
        if (window.CabinPortalAuth && typeof window.CabinPortalAuth.authorizeHandoff === 'function') {
          window.CabinPortalAuth.authorizeHandoff('donica');
        }
      });
    }

    if (el.btnSound) {
      el.btnSound.addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        renderSoundUI();
      });
    }
    if (el.btnInstructor && el.instructorDrawer) {
      el.btnInstructor.addEventListener('click', () => {
        el.instructorDrawer.classList.toggle('hidden');
        el.instructorDrawer.setAttribute('aria-hidden', el.instructorDrawer.classList.contains('hidden') ? 'true' : 'false');
      });
    }
    if (el.btnCloseDrawer && el.instructorDrawer) {
      el.btnCloseDrawer.addEventListener('click', () => {
        el.instructorDrawer.classList.add('hidden');
        el.instructorDrawer.setAttribute('aria-hidden', 'true');
      });
    }
    if (el.btnClearLog) el.btnClearLog.addEventListener('click', () => { state.logs = []; renderInstructor(); });
    if (el.btnResetAll) el.btnResetAll.addEventListener('click', resetAll);
    if (el.faultStopIfe) el.faultStopIfe.addEventListener('click', () => { state.mas.modal = 'stopIfe'; renderMas(); });
    if (el.faultVaOn) el.faultVaOn.addEventListener('click', () => { state.mas.vaOn = true; state.mas.vaTransport = 'PLAY'; goMas('videoAnnounce'); });
    if (el.faultVccPower) {
      el.faultVccPower.addEventListener('click', () => {
        state.mas.vccPowerOn = !state.mas.vccPowerOn;
        if (!state.mas.vccPowerOn) state.mas.page = 'off';
        addLog(`VCC MAIN POWER: ${state.mas.vccPowerOn ? 'ON' : 'OFF'}`);
        showToast(`VCC MAIN POWER: ${state.mas.vccPowerOn ? 'ON' : 'OFF'}`);
        renderMas();
      });
    }
    if (el.faultClearFlight) {
      el.faultClearFlight.addEventListener('click', () => {
        state.mas.crewId = '';
        state.mas.flight = '';
        state.mas.acReg = '';
        state.mas.codeshare = '';
        goMas('main');
        addLog('教员注入：未开航状态 (NO FLIGHT)');
      });
    }

    el.masLcd?.addEventListener('input', (e) => {
      const inp = e.target.closest('[data-fi-input]');
      if (!inp || !state.mas.flightDraft) return;
      state.mas.flightDraft[inp.dataset.fiInput] = inp.value;
    });

    document.getElementById('mas-unit')?.addEventListener('click', (e) => {
      if (e.target.closest('[data-fi-input]')) return;
      const hk = e.target.closest('[data-mas-hk]');
      if (hk) {
        const [side, idx] = hk.dataset.masHk.split(':');
        if (side === 'B') handleBottomSoft(Number(idx));
        else handleSideKey(side, Number(idx));
        return;
      }
      const act = e.target.closest('[data-mas-action]');
      if (act) {
        handleMasAction(act.dataset.masAction, act);
        return;
      }
      const soft = e.target.closest('[data-mas-soft]');
      if (soft) {
        handleBottomSoft(Number(soft.dataset.masSoft));
        return;
      }
      const sideBtn = e.target.closest('[data-mas-side]');
      if (sideBtn) {
        const [side, idx] = sideBtn.dataset.masSide.split(':');
        handleSideKey(side, Number(idx));
      }
    });

    // 监听 DONICA 在另一标签页或返回时的实时状态更新
    window.addEventListener('storage', (e) => {
      if (e.key === DONICA_STORAGE_KEY) renderMas();
    });
    window.addEventListener('focus', renderMas);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) renderMas();
    });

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
        playBeep();
        toggleGuideModal(true);
      });
    }
    if (btnCloseGuide) {
      btnCloseGuide.addEventListener('click', () => {
        playBeep();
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

  function init() {
    buildHardkeys();
    bindEvents();
    renderMas();
    renderInstructor();
    renderSoundUI();
    addLog('MAS 主控制面板已就绪');
  }

  init();
})();
