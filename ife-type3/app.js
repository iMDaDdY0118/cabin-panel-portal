(() => {
  'use strict';

  const BOARDING_TRACKS = [
    'Boarding Music 1',
    'Boarding Music 2',
    'Boarding Music 3',
    'Boarding Music 4',
    'Boarding Music 5',
    'Boarding Music 6',
  ];

  const PRAM_TRACKS = [
    '01_Boarding',
    '02_ElecDevices',
    '03_SafetyVideo',
    '04_Demo',
    '05_SeatBeltCheck',
    '06_DutyFree',
    '07_NightFlight',
    '08_Exercises',
    '09_Turbulence',
    '10_Landing',
  ];

  const VA_SOURCES = [
    'Safety Video',
    'Arrival Video',
    'Welcome Video',
    'Duty Free Promo',
  ];

  const CONTROL_FUNCTIONS = [
    'Display/TPCU',
    'Reset Display',
    'Reset PCU',
    'Reset SEB',
    'Reset Seat',
  ];

  const ZONE_ROWS = {
    0: [
      { row: '91', seats: ['91A', '91B', null, '91C'] },
      { row: '6', seats: [null, null, '6E', '6F', null, null] },
      { row: '7', seats: ['7A', '7C', null, '7D', '7E', '7F', '7G', null, '7H', '7J'] },
      { row: '8', seats: ['8A', '8C', null, '8D', '8E', '8F', '8G', null, '8H', '8J'] },
      { row: '9', seats: ['9A', '9C', null, '9D', '9E', '9F', '9G', null, '9H', '9J'] },
      { row: '10', seats: ['10A', '10C', null, '10D', '10E', '10F', '10G', null, '10H', '10J'] },
      { row: '11', seats: ['11A', '11C', null, '11D', '11E', '11F', '11G', null, '11H', '11J'] },
    ],
    1: [
      { row: '25', seats: ['25A', '25C', null, '25D', '25E', '25F', '25G', null, '25H', '25L'] },
      { row: '26', seats: ['26A', '26C', null, '26D', '26E', '26F', '26G', null, '26H', '26L'] },
      { row: '27', seats: ['27A', '27C', null, '27D', '27E', '27F', '27G', null, '27H', '27L'] },
      { row: '28', seats: ['28A', '28C', null, '28D', '28E', '28F', '28G', null, '28H', '28L'] },
      { row: '29', seats: ['29A', '29C', null, '29D', '29E', '29F', '29G', null, '29H', '29L'] },
    ],
    2: [
      { row: '38', seats: ['38A', '38C', null, '38D', '38E', '38F', '38G', null, '38H', '38L'] },
      { row: '39', seats: ['39A', '39C', null, '39D', '39E', '39F', '39G', null, '39H', '39L'] },
      { row: '40', seats: ['40A', '40C', null, '40D', '40E', '40F', '40G', null, '40H', '40L'] },
      { row: '41', seats: ['41A', '41C', null, '41D', '41E', '41F', '41G', null, '41H', '41L'] },
    ],
    3: [
      { row: '61', seats: ['61A', '61C', null, '61D', '61E', '61F', '61G', null, '61H', '61L'] },
      { row: '62', seats: ['62A', '62C', null, '62D', '62E', '62F', '62G', null, '62H', '62L'] },
      { row: '63', seats: ['63A', '63C', null, '63D', '63E', '63F', '63G', null, '63H', '63L'] },
      { row: '64', seats: ['64A', '64C', null, '64D', '64E', '64F', '64G', null, '64H', '64L'] },
    ],
  };

  function createDefaultFaults() {
    return {
      '8D': 'disp',
      '9E': 'disp',
      '9F': 'disp',
      '10E': 'disp',
      '10C': 'pcu',
      '11G': 'seb',
      '26D': 'disp',
      '27F': 'pcu',
      '39E': 'seb',
      '62H': 'disp',
    };
  }

  function createInitialState() {
    return {
      soundOn: true,
      power: {
        vciMain: true,
        paxSys: true,
        pedPower: true,
      },
      page: 'welcome', // powerOff | booting | welcome | password | flightInfo | entServices | cabinServices | boardingMusic | pram | videoAnnounce | overheadVideo | mapControl | overheadControl | applications | system | seatControl | commStat
      modal: null, // null | 'help' | 'msg' | 'shutdown'
      password: '',
      passwordError: '',
      passwordTarget: 'cabinServices',
      flight: {
        number: 'MU515',
        origin: 'PVG',
        dest: 'KIX',
        acReg: 'B-5968',
        phase: 'ON GROUND',
      },
      boarding: {
        page: 0,
        selected: 'Boarding Music 1',
        status: 'STOP', // STOP | PLAYING | PAUSED
        volume: 4, // 0..8
      },
      pram: {
        page: 0,
        queue: ['01_Boarding'],
        playingIdx: 0,
        status: 'STOP', // STOP | PLAYING | PAUSED
        volume: 5,
      },
      va: {
        zone: 'all', // business | economy | all
        sourceIdx: 0,
        active: false,
        transport: 'STOP', // STOP | PLAYING | PAUSED
        volume: 4,
      },
      ent: {
        onDemand: false,
        map: false,
        resetting: false,
      },
      seat: {
        zoneIdx: 0,
        scrollOffset: 0,
        selectedSeat: '8D',
        controlFn: 'Display/TPCU',
        faults: createDefaultFaults(),
        applying: false,
      },
      logs: [],
    };
  }

  let state = createInitialState();
  let audioCtx = null;
  let toastTimer = null;
  let bootTimer = null;
  let pramTimer = null;

  const el = {
    lcd: document.getElementById('i5000-lcd'),
    bezelLed: document.getElementById('bezel-status-led'),
    pwrVci: document.getElementById('pwr-vci'),
    pwrPax: document.getElementById('pwr-pax'),
    pwrPed: document.getElementById('pwr-ped'),
    panelToast: document.getElementById('panel-toast'),
    btnSound: document.getElementById('btn-sound'),
    btnInstructor: document.getElementById('btn-instructor'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    instructorDrawer: document.getElementById('instructor-drawer'),
    quickNavGrid: document.getElementById('quick-nav-grid'),
    actionLog: document.getElementById('action-log'),
    btnClearLog: document.getElementById('btn-clear-log'),
    btnResetAll: document.getElementById('btn-reset-all'),
    faultInjectSeats: document.getElementById('fault-inject-seats'),
    faultPowerOff: document.getElementById('fault-power-off'),
  };

  /* ==================== 音频与工具 ==================== */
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

  function clearTimers() {
    if (bootTimer) { clearTimeout(bootTimer); bootTimer = null; }
    if (pramTimer) { clearInterval(pramTimer); pramTimer = null; }
  }

  /* ==================== 纯矢量 SVG 资源（零 <img>） ==================== */
  function renderCeaLogoSvg(compact = false) {
    if (compact) {
      return `<svg viewBox="0 0 180 42" style="height:4.4cqh;width:auto;" aria-hidden="true">
        <circle cx="21" cy="21" r="18" fill="#ffffff" />
        <path d="M8 22 C16 10, 29 11, 35 19 C28 17, 21 20, 14 27 Z" fill="#1d4ed8" />
        <path d="M10 25 C19 19, 28 21, 35 24 C27 28, 17 29, 10 25 Z" fill="#dc2626" />
        <text x="45" y="19" fill="#ffffff" font-size="11.5" font-weight="bold" font-family="Microsoft YaHei, sans-serif">中國東方航空</text>
        <text x="45" y="33" fill="#dbeafe" font-size="9" font-weight="bold" font-family="Arial, sans-serif">CHINA EASTERN</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 360 110" style="width:100%;height:100%;" aria-hidden="true">
      <g transform="translate(18, 14)">
        <circle cx="40" cy="40" r="36" fill="#eef4ff" stroke="#1e40af" stroke-width="2" />
        <path d="M12 42 C28 16, 56 18, 68 35 C54 31, 38 38, 24 53 Z" fill="#1d4ed8" />
        <path d="M16 49 C34 36, 54 40, 68 47 C52 56, 32 58, 16 49 Z" fill="#dc2626" />
      </g>
      <text x="110" y="52" fill="#1e3a8a" font-size="29" font-weight="800" font-family="Microsoft YaHei, sans-serif">中國東方航空</text>
      <text x="112" y="80" fill="#1e40af" font-size="21" font-weight="800" letter-spacing="1" font-family="Arial, sans-serif">CHINA EASTERN</text>
    </svg>`;
  }

  function renderSafetyVideoSvg(active, sourceName) {
    if (!active) {
      return `<svg viewBox="0 0 320 180" style="width:100%;height:100%;" aria-hidden="true">
        <rect width="320" height="180" fill="#070c14" />
        <text x="160" y="95" fill="#475569" font-size="14" font-family="Arial, sans-serif" text-anchor="middle">NO ACTIVE VIDEO SIGNAL</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 320 180" style="width:100%;height:100%;" aria-hidden="true">
      <defs>
        <linearGradient id="sv-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#143a78" />
          <stop offset="100%" stop-color="#0b1d3d" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#sv-bg)" />
      <circle cx="72" cy="64" r="24" fill="#ffffff" />
      <path d="M53 66 C63 48, 82 50, 91 61 C81 58, 70 63, 61 73 Z" fill="#1d4ed8" />
      <path d="M56 70 C68 62, 81 64, 91 69 C80 75, 67 76, 56 70 Z" fill="#dc2626" />
      <text x="110" y="60" fill="#ffffff" font-size="17" font-weight="bold" font-family="Microsoft YaHei, sans-serif">中國東方航空</text>
      <text x="110" y="80" fill="#bfdbfe" font-size="13" font-weight="bold" font-family="Arial, sans-serif">CHINA EASTERN</text>
      <rect x="44" y="106" width="232" height="36" rx="6" fill="rgba(220, 38, 38, 0.88)" stroke="#fca5a5" stroke-width="1.2" />
      <text x="160" y="129" fill="#ffffff" font-size="15" font-weight="bold" font-family="Arial, sans-serif" text-anchor="middle">${sourceName.toUpperCase()}</text>
    </svg>`;
  }

  function renderVolumeMeter(level, max = 8) {
    let html = '<div class="i5-vol-meter">';
    for (let i = 0; i < max; i += 1) {
      const hPct = 28 + (i / (max - 1)) * 72;
      html += `<span class="i5-vol-bar${i < level ? ' on' : ''}" style="height:${hPct}%;"></span>`;
    }
    return `${html}</div>`;
  }

  /* ==================== 各页面渲染 ==================== */
  function renderWelcome() {
    return `<div class="i5-welcome-page">
      <div class="i5-topbar">
        <div class="i5-topbar-left">
          <div class="i5-topbar-logo">${renderCeaLogoSvg(true)}</div>
          <div class="i5-topbar-title">Cabin Management Terminal</div>
        </div>
      </div>
      <div class="i5-welcome-body">
        <div class="i5-cea-hero">${renderCeaLogoSvg(false)}</div>
        <div class="i5-welcome-btns">
          <button type="button" class="i5-pill-action" data-act="openPassword" data-target="cabinServices">Entertainment</button>
          <button type="button" class="i5-pill-action" data-act="openPassword" data-target="system">Maintenance</button>
          <button type="button" class="i5-pill-action" data-act="openPassword" data-target="applications">Offload</button>
        </div>
        <button type="button" class="i5-shutdown-btn" data-act="askShutdown">System<br>Shutdown</button>
      </div>
    </div>`;
  }

  function renderPassword() {
    const keys = [
      ['1', ''], ['2', 'ABC'], ['3', 'DEF'],
      ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'],
      ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'],
      ['DEL', '', 'kp-del'], ['0', ''], ['OK', '', 'kp-ok'],
    ];
    const dots = '*'.repeat(state.password.length);
    return `<div class="i5-welcome-page">
      <div class="i5-topbar">
        <div class="i5-topbar-left">
          <div class="i5-topbar-logo">${renderCeaLogoSvg(true)}</div>
          <div class="i5-topbar-title">Entertainment Password</div>
        </div>
      </div>
      <div class="i5-pass-body">
        <div class="i5-pass-display">${dots || '&nbsp;'}</div>
        <div class="i5-pass-err">${state.passwordError}</div>
        <div class="i5-keypad-grid">
          ${keys.map(([num, alpha, cls]) => `
            <button type="button" class="i5-kp-btn ${cls || ''}" data-kp="${num}">
              <span class="i5-kp-num">${num}</span>
              ${alpha ? `<span class="i5-kp-alpha">${alpha}</span>` : ''}
            </button>
          `).join('')}
        </div>
        <button type="button" class="i5-cancel-corner" data-act="cancelPassword">Cancel</button>
      </div>
    </div>`;
  }

  function renderMainShell(activeNav, title, workspaceHtml, legendHtml = '', showPrint = false) {
    const navItems = [
      ['flightInfo', 'Flight Info'],
      ['entServices', 'ENT<br>Services'],
      ['cabinServices', 'Cabin<br>Services'],
      ['applications', 'Applications'],
      ['system', 'System'],
    ];
    return `<div class="i5-shell">
      <div class="i5-topbar">
        <div class="i5-topbar-left">
          <div class="i5-topbar-logo">${renderCeaLogoSvg(true)}</div>
          <div class="i5-topbar-title">${title}</div>
        </div>
        ${showPrint ? '<button type="button" class="i5-top-print" data-act="printReport">Print</button>' : ''}
      </div>
      <div class="i5-main-row">
        <aside class="i5-left-nav">
          <div class="i5-nav-list">
            ${navItems.map(([key, label]) => `
              <button type="button" class="i5-nav-btn${activeNav === key ? ' is-active' : ''}" data-nav="${key}">${label}</button>
            `).join('')}
          </div>
          <button type="button" class="i5-logout-btn" data-act="logout">Logout</button>
        </aside>
        <main class="i5-workspace">${workspaceHtml}</main>
      </div>
      <div class="i5-bottom-bar">
        <button type="button" class="i5-help-btn" data-act="openHelp">Help</button>
        <div class="i5-legend">${legendHtml}</div>
        <div class="i5-msg-group">
          <button type="button" class="i5-msg-btn" data-act="openMsg">0<br>MSG</button>
          <div class="i5-status-dots" aria-hidden="true">
            <span class="i5-dot"></span>
            <span class="i5-dot"></span>
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderAudioLegend() {
    return `
      <span class="legend-item"><span class="legend-box" style="background:#eef3f9;"></span>Not Selected</span>
      <span class="legend-item"><span class="legend-box" style="background:#f6e877;"></span>Selected</span>
      <span class="legend-item"><span class="legend-box" style="background:#45df45;"></span>Playing</span>
      <span class="legend-item"><span class="legend-box" style="background:#f3c456;"></span>Paused</span>
    `;
  }

  function renderCabinServices() {
    const btns = [
      ['pram', 'PRAM'],
      ['videoAnnounce', 'Video Announcement'],
      ['boardingMusic', 'Boarding Music'],
      ['overheadVideo', 'Overhead Video'],
      ['mapControl', 'Map control'],
      ['overheadControl', 'Overhead Control'],
    ];
    return renderMainShell(
      'cabinServices',
      'Cabin Services',
      `<div class="i5-menu-grid-2x3">
        ${btns.map(([p, label]) => `<button type="button" class="i5-menu-pill" data-nav="${p}">${label}</button>`).join('')}
      </div>`
    );
  }

  function renderBoardingMusic() {
    const b = state.boarding;
    const start = b.page * 4;
    const list = BOARDING_TRACKS.slice(start, start + 4);
    const body = `
      <div class="i5-section-label">Boarding Music On/Off Selection</div>
      <div class="i5-track-area">
        <div class="i5-track-grid">
          ${list.map((name) => {
            let cls = '';
            if (b.selected === name) {
              if (b.status === 'PLAYING') cls = 'is-playing';
              else if (b.status === 'PAUSED') cls = 'is-paused';
              else cls = 'is-selected';
            }
            return `<button type="button" class="i5-track-btn ${cls}" data-bm="${name}">${name}</button>`;
          }).join('')}
        </div>
        <div class="i5-pager-col">
          <button type="button" class="i5-arrow-btn" data-act="bmPrev">▲</button>
          <button type="button" class="i5-arrow-btn" data-act="bmNext">▼</button>
        </div>
      </div>
      <div class="i5-audio-footer">
        <div class="i5-ctrl-group">
          <div class="i5-ctrl-label">Audio Control</div>
          <div class="i5-ctrl-row">
            <button type="button" class="i5-sq-btn btn-play" data-act="bmPlay">▶</button>
            <button type="button" class="i5-sq-btn btn-pause${b.status === 'PAUSED' ? ' is-active' : ''}" data-act="bmPause">⏸</button>
            <button type="button" class="i5-sq-btn btn-stop${b.status === 'STOP' ? ' is-active' : ''}" data-act="bmStop">■</button>
          </div>
        </div>
        <div class="i5-ctrl-group">
          <div class="i5-ctrl-label">Cabin Volume</div>
          <div class="i5-ctrl-row">
            <button type="button" class="i5-sq-btn" data-act="bmVolDown">−</button>
            ${renderVolumeMeter(b.volume)}
            <button type="button" class="i5-sq-btn" data-act="bmVolUp">+</button>
          </div>
        </div>
      </div>
    `;
    return renderMainShell('cabinServices', 'Cabin Services - Boarding Music', body, renderAudioLegend());
  }

  function renderPram() {
    const p = state.pram;
    const start = p.page * 8;
    const list = PRAM_TRACKS.slice(start, start + 8);
    const activeName = p.queue[p.playingIdx];
    const body = `
      <div class="i5-section-label">PRAM On/Off Selection</div>
      <div class="i5-track-area">
        <div class="i5-track-grid">
          ${list.map((name) => {
            const inQ = p.queue.includes(name);
            let cls = '';
            if (inQ) {
              if (p.status === 'PLAYING' && activeName === name) cls = 'is-playing';
              else if (p.status === 'PAUSED' && activeName === name) cls = 'is-paused';
              else cls = 'is-selected';
            }
            return `<button type="button" class="i5-track-btn ${cls}" data-pram="${name}">${name}</button>`;
          }).join('')}
        </div>
        <div class="i5-pager-col">
          <button type="button" class="i5-arrow-btn" data-act="pramPrev">▲</button>
          <button type="button" class="i5-arrow-btn" data-act="pramNext">▼</button>
        </div>
      </div>
      <div class="i5-pram-details-wrap">
        <div class="i5-section-label">Details</div>
        <div class="i5-pram-details">
          ${p.queue.map((name, idx) => {
            let cls = '';
            if (idx === p.playingIdx && p.status === 'PLAYING') cls = 'is-playing';
            else if (idx === p.playingIdx && p.status === 'PAUSED') cls = 'is-paused';
            return `<div class="i5-detail-item ${cls}">${name}</div>`;
          }).join('') || '<div style="color:#64748b;font-size:1cqw;">No announcement selected</div>'}
        </div>
      </div>
      <div class="i5-audio-footer">
        <div class="i5-ctrl-group">
          <div class="i5-ctrl-label">Audio Control</div>
          <div class="i5-ctrl-row">
            <button type="button" class="i5-sq-btn btn-play" data-act="pramPlay">▶</button>
            <button type="button" class="i5-sq-btn btn-stop${p.status === 'STOP' ? ' is-active' : ''}" data-act="pramStop">■</button>
          </div>
        </div>
        <div class="i5-ctrl-group">
          <div class="i5-ctrl-label">Cabin Volume</div>
          <div class="i5-ctrl-row">
            <button type="button" class="i5-sq-btn" data-act="pramVolDown">−</button>
            ${renderVolumeMeter(p.volume)}
            <button type="button" class="i5-sq-btn" data-act="pramVolUp">+</button>
          </div>
        </div>
      </div>
    `;
    return renderMainShell('cabinServices', 'Cabin Services - PRAM', body, renderAudioLegend());
  }

  function renderVideoAnnounce() {
    const v = state.va;
    const srcName = VA_SOURCES[v.sourceIdx];
    const body = `
      <div class="i5-va-zones">
        <button type="button" class="i5-zone-card${v.zone === 'business' || v.zone === 'all' ? ' is-active' : ''}" data-va-zone="business">Business Class</button>
        <button type="button" class="i5-zone-card${v.zone === 'economy' || v.zone === 'all' ? ' is-active' : ''}" data-va-zone="economy">Economy Class</button>
        <button type="button" class="i5-zone-card${v.zone === 'all' ? ' is-active' : ''}" data-va-zone="all">All Classes</button>
      </div>
      <div class="i5-va-mid">
        <div style="display:flex;flex-direction:column;">
          <div class="i5-section-label">View Source</div>
          <div class="i5-preview-box">${renderSafetyVideoSvg(v.active, srcName)}</div>
        </div>
        <div style="display:flex;flex-direction:column;">
          <div class="i5-section-label">Source Select</div>
          <div class="i5-source-list">
            ${VA_SOURCES.map((s, idx) => {
              let cls = '';
              if (idx === v.sourceIdx) cls = v.active ? 'is-playing' : 'is-selected';
              return `<button type="button" class="i5-src-btn ${cls}" data-va-src="${idx}">${s}</button>`;
            }).join('')}
          </div>
        </div>
      </div>
      <div class="i5-va-bottom">
        <div class="i5-ctrl-group">
          <div class="i5-ctrl-label">Source Control</div>
          <div class="i5-ctrl-row">
            <button type="button" class="i5-sq-btn" data-act="vaRew">⏮</button>
            <button type="button" class="i5-sq-btn btn-play" data-act="vaPlay">▶</button>
            <button type="button" class="i5-sq-btn btn-pause${v.transport === 'PAUSED' ? ' is-active' : ''}" data-act="vaPause">⏸</button>
            <button type="button" class="i5-sq-btn" data-act="vaFwd">⏭</button>
            <button type="button" class="i5-va-toggle${v.active ? ' is-on' : ''}" data-act="vaToggle">${v.active ? 'VA Off' : 'VA On'}</button>
          </div>
        </div>
        <div class="i5-ctrl-group">
          <div class="i5-ctrl-label">Cabin Volume Control</div>
          <div class="i5-ctrl-row">
            <button type="button" class="i5-sq-btn" data-act="vaVolDown">−</button>
            ${renderVolumeMeter(v.volume)}
            <button type="button" class="i5-sq-btn" data-act="vaVolUp">+</button>
          </div>
        </div>
      </div>
    `;
    return renderMainShell('cabinServices', 'Cabin Services - Video Announcement', body, renderAudioLegend());
  }

  function renderEntServices() {
    const e = state.ent;
    const allOn = e.onDemand && e.map;
    const body = `
      <div class="i5-ent-wrap">
        <div class="i5-section-label" style="align-self:flex-start;">Turn Services On/Off to PAX:</div>
        <div class="i5-ent-cards">
          <button type="button" class="i5-ent-tile${e.onDemand ? ' is-on' : ''}" data-act="toggleOnDemand">
            <span>On-Demand</span>
            <span>${e.onDemand ? 'On' : 'Off'}</span>
          </button>
          <button type="button" class="i5-ent-tile${e.map ? ' is-on' : ''}" data-act="toggleMap">
            <span>Map</span>
            <span>${e.map ? 'On' : 'Off'}</span>
          </button>
        </div>
        <div class="i5-ent-actions">
          <button type="button" class="i5-pill-action" data-act="allServices">${allOn ? 'All Services Off' : 'All Services On'}</button>
          <button type="button" class="i5-pill-action${e.resetting ? ' is-active' : ''}" data-act="resetServices">${e.resetting ? 'Resetting...' : 'Reset All Services'}</button>
        </div>
      </div>
    `;
    const legend = `
      <span class="legend-item"><span class="legend-box" style="background:#6f88aa;"></span>Off to Passenger</span>
      <span class="legend-item"><span class="legend-box" style="background:#45df45;"></span>On to Passenger</span>
    `;
    return renderMainShell('entServices', 'ENT Services', body, legend);
  }

  function renderSystemMenu() {
    const body = `
      <div class="i5-menu-col-center">
        <button type="button" class="i5-menu-pill" data-nav="seatControl">Seat Control</button>
        <button type="button" class="i5-menu-pill" data-nav="commStat">Comm Stat - Head End</button>
      </div>
    `;
    return renderMainShell('system', 'System', body);
  }

  function renderSeatControl() {
    const s = state.seat;
    const rows = ZONE_ROWS[s.zoneIdx] || ZONE_ROWS[0];
    const counts = { disp: 0, pcu: 0, seb: 0 };
    Object.values(s.faults).forEach((type) => {
      if (counts[type] !== undefined) counts[type] += 1;
    });
    const zoneNames = ['Zone 1 (B/C)', 'Zone 2 (Y/C Fwd)', 'Zone 3 (Y/C Mid)', 'Zone 4 (Y/C Aft)'];
    const body = `
      <div class="i5-seat-top">
        <div class="i5-mini-lopa">
          ${zoneNames.map((zn, idx) => `
            <button type="button" class="i5-zone-seg${s.zoneIdx === idx ? ' is-active' : ''}" data-seat-zone="${idx}">${zn}</button>
          `).join('')}
        </div>
      </div>
      <div class="i5-seat-body">
        <div class="i5-fail-stats">
          <div class="i5-fail-title">Communication Failures</div>
          <div class="i5-fail-sub">A/C Totals</div>
          <div class="i5-fail-badges">
            <span class="i5-fail-badge badge-disp" title="Display">${counts.disp}</span>
            <span class="i5-fail-badge badge-pcu" title="PCU">${counts.pcu}</span>
            <span class="i5-fail-badge badge-seb" title="SEB">${counts.seb}</span>
          </div>
          <div style="font-size:0.95cqw;margin-top:1cqh;">Selected Seat:<br><strong>${s.selectedSeat || 'NONE'}</strong></div>
          <div style="font-size:0.9cqw;color:#e2e8f0;">Fault: <strong>${s.faults[s.selectedSeat] ? s.faults[s.selectedSeat].toUpperCase() : 'OK'}</strong></div>
        </div>
        <div class="i5-lopa-card">
          <div class="i5-lopa-dir">Forward ▲</div>
          <div class="i5-lopa-rows">
            ${rows.map((r) => `
              <div class="i5-lopa-row">
                ${r.seats.map((seatId) => {
                  if (!seatId) return '<span class="i5-lopa-aisle"></span>';
                  const f = s.faults[seatId];
                  const cls = [
                    'i5-seat-chip',
                    f === 'disp' ? 'fault-disp' : f === 'pcu' ? 'fault-pcu' : f === 'seb' ? 'fault-seb' : '',
                    s.selectedSeat === seatId ? 'is-selected' : '',
                  ].filter(Boolean).join(' ');
                  return `<button type="button" class="${cls}" data-seat-id="${seatId}">${seatId}</button>`;
                }).join('')}
              </div>
            `).join('')}
          </div>
        </div>
        <div class="i5-seat-right">
          <div class="i5-ctrl-group">
            <div class="i5-ctrl-label">Control Function</div>
            <select id="seat-fn-select" class="i5-select">
              ${CONTROL_FUNCTIONS.map((fn) => `<option value="${fn}"${s.controlFn === fn ? ' selected' : ''}>${fn}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;gap:0.8cqw;justify-content:center;">
            <button type="button" class="i5-arrow-btn" style="padding:0.8cqh 1.4cqw;" data-act="seatZonePrev">▲</button>
            <button type="button" class="i5-arrow-btn" style="padding:0.8cqh 1.4cqw;" data-act="seatZoneNext">▼</button>
          </div>
          <button type="button" class="i5-apply-btn" data-act="seatApply">${s.applying ? '...' : 'Apply'}</button>
        </div>
      </div>
    `;
    const legend = `
      <span class="legend-item"><span class="legend-box" style="background:#2e6fe8;"></span>Display</span>
      <span class="legend-item"><span class="legend-box" style="background:#2fb859;"></span>PCU</span>
      <span class="legend-item"><span class="legend-box" style="background:#e8562e;"></span>SEB</span>
    `;
    return renderMainShell('system', 'System - Seat Control', body, legend, true);
  }

  function renderSimpleInfoPage(nav, title, rows) {
    const body = `
      <div class="i5-info-card">
        ${rows.map(([k, v]) => `<div class="i5-info-row"><span>${k}</span><strong>${v}</strong></div>`).join('')}
      </div>
    `;
    return renderMainShell(nav, title, body);
  }

  function renderLcdModal() {
    if (!state.modal) return '';
    if (state.modal === 'help') {
      return `<div class="i5-lcd-modal-backdrop" data-act="closeLcdModal">
        <div class="i5-lcd-modal" onclick="event.stopPropagation()">
          <div class="i5-lcd-modal-head">Thales i5000 Quick Help</div>
          <div class="i5-lcd-modal-body">
            <div>• Passcode for Entertainment Menu: <strong>330</strong></div>
            <div>• <strong>Cabin Services</strong>: Boarding Music, PRAM &amp; Video Announcement.</div>
            <div>• <strong>ENT Services</strong>: Toggle On-Demand / Map or All Services for PAX.</div>
            <div>• <strong>System → Seat Control</strong>: Select faulted seat and click Apply to reset.</div>
          </div>
          <div class="i5-lcd-modal-foot">
            <button type="button" class="i5-pill-action" style="padding:0.7cqh 1.8cqw;font-size:1.1cqw;" data-act="closeLcdModal">OK</button>
          </div>
        </div>
      </div>`;
    }
    if (state.modal === 'msg') {
      return `<div class="i5-lcd-modal-backdrop" data-act="closeLcdModal">
        <div class="i5-lcd-modal" onclick="event.stopPropagation()">
          <div class="i5-lcd-modal-head">System Messages (0)</div>
          <div class="i5-lcd-modal-body">
            <div>No active cabin crew messages.</div>
          </div>
          <div class="i5-lcd-modal-foot">
            <button type="button" class="i5-pill-action" style="padding:0.7cqh 1.8cqw;font-size:1.1cqw;" data-act="closeLcdModal">Close</button>
          </div>
        </div>
      </div>`;
    }
    if (state.modal === 'shutdown') {
      return `<div class="i5-lcd-modal-backdrop" data-act="closeLcdModal">
        <div class="i5-lcd-modal" onclick="event.stopPropagation()">
          <div class="i5-lcd-modal-head">Confirm System Shutdown</div>
          <div class="i5-lcd-modal-body">
            <div>Shut down VCI Main Power and turn off Cabin Management Terminal?</div>
          </div>
          <div class="i5-lcd-modal-foot">
            <button type="button" class="i5-pill-action" style="padding:0.7cqh 1.8cqw;font-size:1.1cqw;" data-act="confirmShutdown">Yes</button>
            <button type="button" class="i5-pill-action" style="padding:0.7cqh 1.8cqw;font-size:1.1cqw;" data-act="closeLcdModal">No</button>
          </div>
        </div>
      </div>`;
    }
    return '';
  }

  function renderPowerButtons() {
    const syncBtn = (btn, on) => {
      if (!btn) return;
      btn.classList.toggle('is-on', on);
      const st = btn.querySelector('.pwr-state');
      if (st) st.textContent = on ? 'ON' : 'OFF';
    };
    syncBtn(el.pwrVci, state.power.vciMain);
    syncBtn(el.pwrPax, state.power.paxSys);
    syncBtn(el.pwrPed, state.power.pedPower);
    if (el.bezelLed) el.bezelLed.classList.toggle('lit', state.power.vciMain);
  }

  function render() {
    renderPowerButtons();
    if (!el.lcd) return;

    let html = '';
    if (!state.power.vciMain || state.page === 'powerOff') {
      html = '<div class="i5-off-screen">VCI MAIN POWER OFF</div>';
    } else if (state.page === 'booting') {
      html = `<div class="i5-boot-screen">
        <div class="i5-boot-title">THALES i5000</div>
        <div class="i5-boot-sub">INITIALIZING CABIN MANAGEMENT TERMINAL...</div>
      </div>`;
    } else if (state.page === 'welcome') {
      html = renderWelcome();
    } else if (state.page === 'password') {
      html = renderPassword();
    } else if (state.page === 'cabinServices') {
      html = renderCabinServices();
    } else if (state.page === 'boardingMusic') {
      html = renderBoardingMusic();
    } else if (state.page === 'pram') {
      html = renderPram();
    } else if (state.page === 'videoAnnounce') {
      html = renderVideoAnnounce();
    } else if (state.page === 'entServices') {
      html = renderEntServices();
    } else if (state.page === 'system') {
      html = renderSystemMenu();
    } else if (state.page === 'seatControl') {
      html = renderSeatControl();
    } else if (state.page === 'flightInfo') {
      html = renderSimpleInfoPage('flightInfo', 'Flight Info', [
        ['Flight Number', state.flight.number],
        ['Route', `${state.flight.origin} → ${state.flight.dest}`],
        ['Aircraft Registration', state.flight.acReg],
        ['Flight Phase', state.flight.phase],
        ['System Type', 'Thales i5000 (A33J)'],
      ]);
    } else if (state.page === 'commStat') {
      html = renderSimpleInfoPage('system', 'System - Comm Stat - Head End', [
        ['VCI Main Power', state.power.vciMain ? 'ON' : 'OFF'],
        ['PAX SYS Power', state.power.paxSys ? 'ON' : 'OFF'],
        ['PED Power', state.power.pedPower ? 'ON' : 'OFF'],
        ['Head-End Server Link', state.power.paxSys ? 'CONNECTED' : 'OFFLINE'],
      ]);
    } else if (state.page === 'overheadVideo') {
      html = renderSimpleInfoPage('cabinServices', 'Cabin Services - Overhead Video', [
        ['Overhead Video Source', VA_SOURCES[state.va.sourceIdx]],
        ['Video Announcement Status', state.va.active ? 'ON' : 'OFF'],
      ]);
    } else if (state.page === 'mapControl') {
      html = renderSimpleInfoPage('cabinServices', 'Cabin Services - Map Control', [
        ['Airshow Moving Map', state.ent.map ? 'ON TO PASSENGER' : 'OFF TO PASSENGER'],
        ['Route', `${state.flight.origin} → ${state.flight.dest}`],
      ]);
    } else if (state.page === 'overheadControl') {
      html = renderSimpleInfoPage('cabinServices', 'Cabin Services - Overhead Control', [
        ['Overhead Monitors', state.power.paxSys ? 'DEPLOYED / READY' : 'PAX SYS OFF'],
      ]);
    } else if (state.page === 'applications') {
      html = renderSimpleInfoPage('applications', 'Applications', [
        ['Media Offload Status', 'IDLE - NO USB PACKAGE'],
        ['Software Version', 'Thales i5000 R8.4 (A33J)'],
      ]);
    } else {
      html = renderCabinServices();
    }

    el.lcd.innerHTML = html + renderLcdModal();
  }

  /* ==================== 交互逻辑 ==================== */
  function startPramPlayback() {
    clearInterval(pramTimer);
    if (state.pram.queue.length === 0) {
      showToast('请先选择预录广播条目');
      return;
    }
    state.pram.status = 'PLAYING';
    state.pram.playingIdx = 0;
    addLog(`PRAM 开始播放：${state.pram.queue.join(', ')}`);
    render();
    pramTimer = setInterval(() => {
      if (state.pram.status !== 'PLAYING') return;
      if (state.pram.playingIdx + 1 < state.pram.queue.length) {
        state.pram.playingIdx += 1;
        render();
      } else {
        clearInterval(pramTimer);
        pramTimer = null;
        state.pram.status = 'STOP';
        state.pram.playingIdx = 0;
        addLog('PRAM 队列播放完成');
        render();
      }
    }, 3500);
  }

  function handleKeypad(key) {
    playBeep(960, 0.035, 0.05);
    if (key === 'DEL') {
      state.password = state.password.slice(0, -1);
      state.passwordError = '';
      render();
      return;
    }
    if (key === 'OK') {
      if (state.password === '330') {
        state.password = '';
        state.passwordError = '';
        state.page = state.passwordTarget || 'cabinServices';
        addLog('密码 330 验证通过，进入系统');
      } else {
        state.password = '';
        state.passwordError = 'INCORRECT PASSWORD';
        addLog('密码输入错误');
      }
      render();
      return;
    }
    if (state.password.length < 6) {
      state.password += key;
      state.passwordError = '';
      render();
    }
  }

  function handleAction(act, node) {
    playBeep();
    switch (act) {
      case 'openPassword':
        state.password = '';
        state.passwordError = '';
        state.passwordTarget = node.dataset.target || 'cabinServices';
        state.page = 'password';
        render();
        break;
      case 'cancelPassword':
        state.password = '';
        state.passwordError = '';
        state.page = 'welcome';
        render();
        break;
      case 'logout':
        clearTimers();
        state.modal = null;
        state.page = 'welcome';
        addLog('退出登录返回初始界面');
        render();
        break;
      case 'askShutdown':
        state.modal = 'shutdown';
        render();
        break;
      case 'confirmShutdown':
        state.modal = null;
        state.power.vciMain = false;
        state.page = 'powerOff';
        addLog('关闭 VCI MAIN POWER');
        render();
        break;
      case 'openHelp':
        state.modal = 'help';
        render();
        break;
      case 'openMsg':
        state.modal = 'msg';
        render();
        break;
      case 'closeLcdModal':
        state.modal = null;
        render();
        break;
      case 'printReport':
        addLog('打印当前座椅故障报告');
        showToast('PRINTING REPORT...');
        break;
      case 'bmPrev':
        state.boarding.page = 0;
        render();
        break;
      case 'bmNext':
        state.boarding.page = state.boarding.page === 0 ? 1 : 0;
        render();
        break;
      case 'bmPlay':
        if (!state.boarding.selected) state.boarding.selected = BOARDING_TRACKS[0];
        state.boarding.status = 'PLAYING';
        addLog(`登机音乐播放：${state.boarding.selected}`);
        render();
        break;
      case 'bmPause':
        if (state.boarding.status === 'PLAYING') {
          state.boarding.status = 'PAUSED';
          addLog('登机音乐暂停');
        } else if (state.boarding.status === 'PAUSED') {
          state.boarding.status = 'PLAYING';
        }
        render();
        break;
      case 'bmStop':
        state.boarding.status = 'STOP';
        addLog('登机音乐停止');
        render();
        break;
      case 'bmVolDown':
        state.boarding.volume = Math.max(0, state.boarding.volume - 1);
        render();
        break;
      case 'bmVolUp':
        state.boarding.volume = Math.min(8, state.boarding.volume + 1);
        render();
        break;
      case 'pramPrev':
        state.pram.page = 0;
        render();
        break;
      case 'pramNext':
        state.pram.page = state.pram.page === 0 ? 1 : 0;
        render();
        break;
      case 'pramPlay':
        startPramPlayback();
        break;
      case 'pramStop':
        clearInterval(pramTimer);
        pramTimer = null;
        state.pram.status = 'STOP';
        state.pram.playingIdx = 0;
        addLog('PRAM 停止播放');
        render();
        break;
      case 'pramVolDown':
        state.pram.volume = Math.max(0, state.pram.volume - 1);
        render();
        break;
      case 'pramVolUp':
        state.pram.volume = Math.min(8, state.pram.volume + 1);
        render();
        break;
      case 'vaToggle':
        state.va.active = !state.va.active;
        state.va.transport = state.va.active ? 'PLAYING' : 'STOP';
        addLog(`Video Announcement ${state.va.active ? 'ON' : 'OFF'} (${VA_SOURCES[state.va.sourceIdx]})`);
        render();
        break;
      case 'vaPlay':
        state.va.active = true;
        state.va.transport = 'PLAYING';
        addLog(`VA 播放：${VA_SOURCES[state.va.sourceIdx]}`);
        render();
        break;
      case 'vaPause':
        if (state.va.active) {
          state.va.transport = state.va.transport === 'PAUSED' ? 'PLAYING' : 'PAUSED';
          render();
        }
        break;
      case 'vaRew':
        state.va.sourceIdx = (state.va.sourceIdx + VA_SOURCES.length - 1) % VA_SOURCES.length;
        render();
        break;
      case 'vaFwd':
        state.va.sourceIdx = (state.va.sourceIdx + 1) % VA_SOURCES.length;
        render();
        break;
      case 'vaVolDown':
        state.va.volume = Math.max(0, state.va.volume - 1);
        render();
        break;
      case 'vaVolUp':
        state.va.volume = Math.min(8, state.va.volume + 1);
        render();
        break;
      case 'toggleOnDemand':
        if (!state.power.paxSys) { showToast('PAX SYS POWER IS OFF'); break; }
        state.ent.onDemand = !state.ent.onDemand;
        addLog(`On-Demand ${state.ent.onDemand ? 'ON' : 'OFF'}`);
        render();
        break;
      case 'toggleMap':
        if (!state.power.paxSys) { showToast('PAX SYS POWER IS OFF'); break; }
        state.ent.map = !state.ent.map;
        addLog(`Map ${state.ent.map ? 'ON' : 'OFF'}`);
        render();
        break;
      case 'allServices':
        if (!state.power.paxSys) { showToast('PAX SYS POWER IS OFF'); break; }
        {
          const next = !(state.ent.onDemand && state.ent.map);
          state.ent.onDemand = next;
          state.ent.map = next;
          addLog(`All Services ${next ? 'ON' : 'OFF'}`);
          render();
        }
        break;
      case 'resetServices':
        state.ent.resetting = true;
        addLog('Reset All Services');
        render();
        setTimeout(() => {
          state.ent.resetting = false;
          render();
          showToast('ALL SERVICES RESET');
        }, 700);
        break;
      case 'seatZonePrev':
        state.seat.zoneIdx = (state.seat.zoneIdx + 3) % 4;
        render();
        break;
      case 'seatZoneNext':
        state.seat.zoneIdx = (state.seat.zoneIdx + 1) % 4;
        render();
        break;
      case 'seatApply':
        if (!state.seat.selectedSeat) {
          showToast('PLEASE SELECT A SEAT');
          break;
        }
        state.seat.applying = true;
        render();
        setTimeout(() => {
          const seatId = state.seat.selectedSeat;
          delete state.seat.faults[seatId];
          state.seat.applying = false;
          addLog(`座椅重置成功：${seatId} (${state.seat.controlFn})`);
          showToast(`SEAT ${seatId} RESET APPLIED`);
          render();
        }, 500);
        break;
      default:
        break;
    }
  }

  /* ==================== 教员与音效 ==================== */
  function renderInstructor() {
    if (el.actionLog) {
      el.actionLog.innerHTML = state.logs.map((l) => `<li>${l}</li>`).join('') || '<li>暂无操作</li>';
    }
    if (el.quickNavGrid) {
      const items = [
        { label: '初始界面', run: () => { state.page = 'welcome'; render(); } },
        { label: 'Cabin Services', run: () => { state.page = 'cabinServices'; render(); } },
        { label: 'Boarding Music', run: () => { state.page = 'boardingMusic'; render(); } },
        { label: 'PRAM', run: () => { state.page = 'pram'; render(); } },
        { label: 'Video Announce', run: () => { state.page = 'videoAnnounce'; render(); } },
        { label: 'ENT Services', run: () => { state.page = 'entServices'; render(); } },
        { label: 'Seat Control', run: () => { state.page = 'seatControl'; render(); } },
        { label: 'Comm Stat', run: () => { state.page = 'commStat'; render(); } },
      ];
      el.quickNavGrid.innerHTML = items.map((it, i) => `<button type="button" class="qnav-btn" data-qnav="${i}">${it.label}</button>`).join('');
      el.quickNavGrid.querySelectorAll('[data-qnav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = items[Number(btn.dataset.qnav)];
          if (!state.power.vciMain) state.power.vciMain = true;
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
    clearTimers();
    const keepSound = state.soundOn;
    state = createInitialState();
    state.soundOn = keepSound;
    render();
    renderInstructor();
    renderSoundUI();
    addLog('一键恢复初始教学状态');
    showToast('已恢复初始状态');
  }

  function bindEvents() {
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
    if (el.btnClearLog) {
      el.btnClearLog.addEventListener('click', () => { state.logs = []; renderInstructor(); });
    }
    if (el.btnResetAll) {
      el.btnResetAll.addEventListener('click', resetAll);
    }
    if (el.faultInjectSeats) {
      el.faultInjectSeats.addEventListener('click', () => {
        state.seat.faults = createDefaultFaults();
        if (!state.power.vciMain) state.power.vciMain = true;
        state.page = 'seatControl';
        addLog('教员注入：A33J 座椅通信故障');
        render();
      });
    }
    if (el.faultPowerOff) {
      el.faultPowerOff.addEventListener('click', () => {
        state.power.vciMain = false;
        state.page = 'powerOff';
        addLog('教员模拟：关闭 VCI 主电源');
        render();
      });
    }

    document.getElementById('i5000-unit')?.addEventListener('click', (e) => {
      const pwrBtn = e.target.closest('[data-power]');
      if (pwrBtn) {
        playBeep(760, 0.05, 0.06);
        const key = pwrBtn.dataset.power;
        state.power[key] = !state.power[key];
        addLog(`电源开关 ${key}: ${state.power[key] ? 'ON' : 'OFF'}`);
        if (key === 'vciMain') {
          clearTimers();
          if (state.power.vciMain) {
            state.page = 'booting';
            render();
            bootTimer = setTimeout(() => {
              state.page = 'welcome';
              render();
            }, 650);
          } else {
            state.page = 'powerOff';
            render();
          }
          return;
        }
        if (key === 'paxSys' && !state.power.paxSys) {
          state.ent.onDemand = false;
          state.ent.map = false;
        }
        render();
        return;
      }

      const kp = e.target.closest('[data-kp]');
      if (kp) { handleKeypad(kp.dataset.kp); return; }

      const nav = e.target.closest('[data-nav]');
      if (nav) {
        playBeep();
        state.page = nav.dataset.nav;
        render();
        return;
      }

      const bm = e.target.closest('[data-bm]');
      if (bm) {
        playBeep();
        state.boarding.selected = bm.dataset.bm;
        render();
        return;
      }

      const pram = e.target.closest('[data-pram]');
      if (pram) {
        playBeep();
        const name = pram.dataset.pram;
        const idx = state.pram.queue.indexOf(name);
        if (idx >= 0) state.pram.queue.splice(idx, 1);
        else state.pram.queue.push(name);
        render();
        return;
      }

      const vaZone = e.target.closest('[data-va-zone]');
      if (vaZone) {
        playBeep();
        state.va.zone = vaZone.dataset.vaZone;
        render();
        return;
      }

      const vaSrc = e.target.closest('[data-va-src]');
      if (vaSrc) {
        playBeep();
        state.va.sourceIdx = Number(vaSrc.dataset.vaSrc) || 0;
        render();
        return;
      }

      const seatZone = e.target.closest('[data-seat-zone]');
      if (seatZone) {
        playBeep();
        state.seat.zoneIdx = Number(seatZone.dataset.seatZone) || 0;
        render();
        return;
      }

      const seatId = e.target.closest('[data-seat-id]');
      if (seatId) {
        playBeep();
        state.seat.selectedSeat = seatId.dataset.seatId;
        render();
        return;
      }

      const act = e.target.closest('[data-act]');
      if (act) {
        handleAction(act.dataset.act, act);
      }
    });

    el.lcd?.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'seat-fn-select') {
        state.seat.controlFn = e.target.value;
      }
    });

    const btnGuide = document.getElementById('btn-guide');
    const guideOverlay = document.getElementById('guide-modal-overlay');
    const btnCloseGuide = document.getElementById('btn-close-guide');
    const toggleGuideModal = (open) => {
      if (!guideOverlay) return;
      guideOverlay.classList.toggle('hidden', !open);
      guideOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    };
    if (btnGuide && guideOverlay) {
      btnGuide.addEventListener('click', () => { playBeep(); toggleGuideModal(true); });
    }
    if (btnCloseGuide) {
      btnCloseGuide.addEventListener('click', () => { playBeep(); toggleGuideModal(false); });
    }
    if (guideOverlay) {
      guideOverlay.addEventListener('click', (e) => {
        if (e.target === guideOverlay) toggleGuideModal(false);
      });
    }
  }

  function init() {
    bindEvents();
    render();
    renderInstructor();
    renderSoundUI();
    addLog('Thales i5000 (A33J) 主控制面板已就绪');
  }

  init();
})();
