(() => {
  'use strict';

  // ==================== 静态数据定义（100% 对照实景照片原文） ====================
  const PRESET_ROUTES = [
    { flight: 'AAABBB', origin: 'AAA', dest: 'BBB', depTime: '08:00', arrTime: '09:00', alt: '3ft', rem: '-00:00', paxPeds: 5 },
    { flight: '5103', origin: 'SHA', dest: 'PEK', depTime: '10:30', arrTime: '12:45', alt: '3ft', rem: '-00:00', paxPeds: 12 },
    { flight: '5105', origin: 'SHA', dest: 'PEK', depTime: '14:15', arrTime: '16:30', alt: '3ft', rem: '-00:00', paxPeds: 18 },
    { flight: 'MU515', origin: 'PVG', dest: 'KIX', depTime: '09:12', arrTime: '10:12', alt: '3ft', rem: '-00:00', paxPeds: 5 },
    { flight: 'MU516', origin: 'KIX', dest: 'PVG', depTime: '15:31', arrTime: '14:31', alt: '40001ft', rem: '-01:11', paxPeds: 134 },
  ];

  const BGM_LIST = ['Boarding Music', 'Delay Music', 'Landing Music'];

  const AUDIO_PA_LIST = [
    { id: '01', title: '01 Boarding', sec: 42 },
    { id: '02', title: '02 Cabin Closing(Safety Instruction)', sec: 58 },
    { id: '03', title: '03 Safety Demonstration', sec: 185 },
    { id: '04', title: '04 Safety Check', sec: 35 },
    { id: '05', title: '05 Cabin Safety', sec: 48 },
    { id: '06', title: '06 Exercises', sec: 120 },
    { id: '07', title: '07 Duty Free Sale', sec: 52 },
    { id: '08', title: '08 Upgrade', sec: 40 },
    { id: '09', title: '09 Sky Mall Sale', sec: 46 },
    { id: '10', title: '10 Descending', sec: 64 },
    { id: '11', title: '11 After Landing', sec: 50 },
    { id: '12', title: '12 Taxiing after landing', sec: 38 },
    { id: '13', title: '13 De-aircraft After Waiting', sec: 34 },
    { id: '14', title: '14 Transit in Australia', sec: 62 },
    { id: '15', title: '15 Reminders In some Airport', sec: 45 },
    { id: '16', title: '16 Spray', sec: 44 },
    { id: '17', title: '17 America Quarantine', sec: 55 },
    { id: '18', title: '18 Australia Quarantine', sec: 55 },
    { id: '19', title: '19 Japan Quarantine', sec: 54 },
    { id: '20', title: '20 Korea Quarantine', sec: 54 },
    { id: '21', title: '21 Turbulence', sec: 28 },
    { id: '22', title: '22 Turbulence', sec: 32 },
    { id: '23', title: '23 Waiting for passengers', sec: 30 },
    { id: '24', title: '24 Waiting for Loading Documents', sec: 30 },
  ];

  const LANGUAGES = [
    { name: 'Arabic', code: 'ARA' },
    { name: 'Hindi', code: 'HIN' },
    { name: 'Japanese', code: 'JPN' },
    { name: 'Korean', code: 'KOR' },
    { name: 'Mandarin', code: 'CMN' },
    { name: 'Uyghur', code: 'UIG' },
    { name: 'Cantonese', code: 'YUE' },
    { name: 'Russian', code: 'RUS' },
    { name: 'French', code: 'FRA' },
    { name: 'German', code: 'DEU' },
    { name: 'Italian', code: 'ITA' },
    { name: 'Spanish', code: 'SPA' },
    { name: 'Tibetan', code: 'BOD' },
    { name: 'Chinese - Simplified', code: 'ZHS' },
    { name: 'English', code: 'ENG' },
    { name: 'Hungarian', code: 'HUN' },
  ];

  const VIDEO_PA_LIST = [
    'MU_A330_VA_English',
    'MU_A330_VA_French',
    'MU_A330_VA_German',
    'MU_A330_VA_Japanese',
    'MU_A330_VA_Russian',
    'MU_A330_VA_Spanish',
    'MU_A330_VA_Uygur',
    'MU_A330_VA_Zho&Eng',
    'New Zealand Entry Guidelines',
    'Taiwan Entry Guidelines',
    'Video Guide for Foreign Visitors on Fingerprint Scanning',
    '东航MU_A330_VA_Korean',
  ];

  const OVERHEAD_VIDEO_LIST = [
    { title: '1.0 Map', meta: 'EC : 00:30:00' },
    { title: 'A02_Variety Show 1', meta: 'EC : 00:45:00' },
    { title: 'A03_Specials 1', meta: 'EC : 00:25:00' },
    { title: 'A04_Variety Show 2', meta: 'EC : 00:42:00' },
    { title: 'A05_Specials 2', meta: 'EC : 00:28:00' },
    { title: 'A06_film1_Boonie Bears: The Hidden Protector', meta: 'EC : 01:36:00' },
    { title: 'A07_film2_Kangxi and Louis XIV', meta: 'EC : 01:48:00' },
    { title: 'A08_film3_The Botanist', meta: 'EC : 01:32:00' },
    { title: 'A09_film4_I Not Stupid 3', meta: 'EC : 02:10:00' },
    { title: 'A10_film5_Palma 2', meta: 'EC : 01:55:00' },
    { title: 'A11_film6_Kaptein Sabeltann og Grevinnen av Gral', meta: 'EC : 01:28:00' },
    { title: 'A12_Tai Chi Exercise', meta: 'EC : 00:15:00' },
    { title: 'A14_Dummy File 01', meta: 'EC : 00:10:00' },
    { title: 'A15_Dummy File 02', meta: 'EC : 00:10:00' },
    { title: 'A16_Dummy File 03', meta: 'EC : 00:10:00' },
    { title: 'Bottom Camera', meta: 'EC : LIVE' },
    { title: 'Front Camera', meta: 'EC : LIVE' },
    { title: 'Tail Camera', meta: 'EC : LIVE' },
  ];

  const PASSENGER_MESSAGES = [
    { title: '<<Custom Message>>', custom: true, body: '' },
    { title: 'WELCOME', body: 'Welcome aboard China Eastern Airlines. Please fasten your seatbelt and enjoy your flight.' },
    { title: 'FASTEN SEAT BELT', body: 'Please keep your seatbelt fastened.' },
    { title: 'CLOSE PEDS BEFORE TAKE OFF', body: 'Please power off or switch your portable electronic devices to airplane mode before takeoff.' },
    { title: 'FASTEN SEAT BELT (TURBULENCE)', body: 'We are experiencing turbulence. Please return to your seat and fasten your seatbelt immediately.' },
    { title: 'MEAL SERVED', body: 'Meal and beverage service will begin shortly. Please raise your seatback and lower your tray table.' },
    { title: 'MEAL SERVICE ON DEMAND', body: 'On-demand dining service is available in Business Class. Please contact a cabin attendant when ready.' },
    { title: 'IN-FLIGHT SALES', body: 'Our duty-free in-flight sales service is now open.' },
    { title: 'CHINA EASTERN SKY MALL', body: 'Explore exclusive gifts in the China Eastern Sky Mall catalog in your seat pocket.' },
    { title: 'INFLIGHT SALES CLOSE', body: 'In-flight duty-free sales will close shortly. Thank you for shopping with China Eastern.' },
    { title: 'UPGRADE TO F/C', body: 'Paid upgrade opportunities to First Class are available on this flight. Please ask our crew for details.' },
    { title: 'UPGRADE TO B/C', body: 'Paid upgrade opportunities to Business Class are available on this flight. Please ask our crew for details.' },
    { title: 'SWITCH OFF ELECTRONIC DEVICES (BEFORE TAKEOFF)', body: 'Please turn off all large portable electronic devices and stow them securely for takeoff.' },
    { title: 'PORTABLE LITHIUM BATTERY', body: 'Power banks and spare lithium batteries may not be used to charge devices during takeoff and landing.' },
    { title: 'SWITCH OFF ELECTRONIC DEVICES (LANDING)', body: 'We are preparing for landing. Please switch off and stow all portable electronic devices.' },
    { title: 'CABIN GYMNASTIC EXERCISES', body: 'Light stretching exercises are recommended during long flights for your comfort and circulation.' },
    { title: 'TURN OFF THE PHONE (BEFORE TAKEOFF)', body: 'Please ensure mobile phones are switched off or placed in airplane mode prior to takeoff.' },
    { title: 'TURN OFF THE PHONE (AFTER TAKEOFF)', body: 'Mobile phone voice calls are not permitted in flight. Please keep devices in airplane mode.' },
    { title: 'TURN OFF THE PHONE (AFTER LANDING)', body: 'Please keep seatbelts fastened and devices stowed until the aircraft reaches the parking stand.' },
    { title: 'DO NOT USE THE TOILET (TURBULENCE)', body: 'Due to turbulence, please remain seated and do not use the lavatories until the seatbelt sign is off.' },
    { title: 'DO NOT USE THE TOILET (PREPARE FOR LANDING)', body: 'Lavatories are now closed as we prepare for landing. Please return to your seat.' },
    { title: 'COLLECTING HEADSETS', body: 'Cabin crew will shortly collect airline headsets prior to arrival.' },
    { title: 'NOT REACHING THE CRUISING LEVEL', body: 'Please remain seated with your seatbelt fastened while the aircraft climbs to cruising altitude.' },
    { title: 'BEFORE DEPLANE', body: 'Thank you for flying China Eastern. Please check your seat area for personal belongings before deplaning.' },
    { title: 'SPRAY', body: 'In accordance with destination health regulations, cabin disinsection will be performed shortly.' },
    { title: 'NEED FOR MEDICAL STAFF', body: 'If there is a doctor or qualified medical professional on board, please press your call button.' },
    { title: 'CIQ', body: 'Please complete your customs, immigration, and quarantine arrival forms prior to landing.' },
  ];

  const RATINGS_LIST = ['Unknown', 'NC-17', 'R', 'PG13', 'PG', 'G', 'Not Rated'];

  const MEDIA_CATALOG = [
    { title: 'A Bright World', kind: 'video' },
    { title: 'A Romantic Songbook', kind: 'audio' },
    { title: 'About Time', kind: 'video' },
    { title: 'Accompany By Love', kind: 'audio' },
    { title: 'Boonie Bears: The Hidden Protector', kind: 'video' },
    { title: 'Kangxi and Louis XIV', kind: 'video' },
    { title: 'The Botanist', kind: 'video' },
    { title: 'I Not Stupid 3', kind: 'video' },
    { title: 'China Eastern Classical Hits', kind: 'audio' },
    { title: 'Tai Chi Exercise', kind: 'video' },
  ];

  const FLIGHT_TASK_LIST = [
    { title: 'Boarding Music', action: 'bgm', target: 'Boarding Music' },
    { title: 'Japan Quarantine PA (CMN/ENG)', action: 'pa', target: '19 Japan Quarantine' },
    { title: 'Boarding PA (CMN/ENG)', action: 'pa', target: '01 Boarding' },
    { title: 'Safety Demonstration PA (CMN/ENG)', action: 'pa', target: '03 Safety Demonstration' },
    { title: 'Open IFE Entertainment', action: 'ife', val: true },
    { title: 'Japan Quarantine PA (JPN)', action: 'pa', target: '19 Japan Quarantine' },
    { title: 'Korea Quarantine PA (CMN/ENG)', action: 'pa', target: '20 Korea Quarantine' },
    { title: 'Korea Quarantine PA (KOR)', action: 'pa', target: '20 Korea Quarantine' },
    { title: 'Stretch Exercises PA (CMN/ENG)', action: 'pa', target: '06 Exercises' },
    { title: 'Transit Information', action: 'pa', target: '14 Transit in Australia' },
    { title: 'Close IFE Entertainment', action: 'ife', val: false },
    { title: 'Descending PA (CMN/ENG)', action: 'pa', target: '10 Descending' },
    { title: 'Farewell Music', action: 'bgm', target: 'Landing Music' },
  ];

  const SYSTEM_DEVICES = [
    { id: 'printer1', name: 'Printer 1' },
    { id: 'bbc', name: 'Broadband Controller' },
    { id: 'cs1', name: 'Content Server 1' },
    { id: 'cs2', name: 'Content Server 2' },
    { id: 'fs', name: 'File Server' },
    { id: 'lib1', name: 'LIB UNIT 1' },
    { id: 'lib2', name: 'LIB UNIT 2' },
    { id: 'nc1', name: 'Network Controller 1' },
    { id: 'nc2', name: 'Network Controller 2' },
  ];

  const SERVICE_ITEMS = [
    { id: 'cashier', name: 'Air Cashier' },
    { id: 'aod', name: 'AOD' },
    { id: 'games', name: 'Games' },
    { id: 'maps', name: 'Moving Maps' },
    { id: 'vod', name: 'VOD' },
  ];

  const HELP_CONTENT = {
    wifi: {
      title: 'WI-FI',
      paragraphs: [
        'Use this screen to control wireless content and internet access for passengers.',
        'The <strong>PEDs</strong> box on the left indicates the number of devices that are currently connected to the system.',
        'The <strong>Wi-Fi</strong> switch will enable/disable the wireless access points. When switched off, no wireless devices operated by crew or passengers will be able to connect.',
        'The <strong>PAX Access</strong> switch will enable/disable only passenger ability to connect to the system without affecting crew-operated devices. These devices will remain connected as long as the Wi-Fi switch is on.',
        'The <strong>Internet Access</strong> switch turn ground access to the internet on or off. When switched off, only on-board content will be accessible to passengers.',
        '<strong>Time to service recovery</strong> indicates the estimated time remaining until a satellite signal will again be available and connectivity to the ground restored. <strong>Time to service loss</strong> indicates the estimated time remaining until a break in internet service will be experienced. This may be caused by a variety of factors and will usually be temporary.',
        '<strong>Connectivity time remaining</strong> indicates the total estimated time of ground connectivity left for this flight. This accounts for temporary breaks in satellite coverage.',
      ],
    },
    pa: {
      title: 'PASSENGER ANNOUNCEMENTS',
      paragraphs: [
        'Use the <strong>BOARDING MUSIC</strong> tab to select and play cabin background music and adjust cabin BGM volume.',
        'Use the <strong>AUDIO PA</strong> tab to select announcement languages via <strong>LANGUAGE(S)</strong>, queue tracks into the playback list, and start playback with <strong>PLAY NEXT</strong> or <strong>PLAY ALL</strong>.',
        'Use <strong>VIDEO PA</strong> and <strong>OVERHEAD VIDEO</strong> to control pre-recorded cabin safety videos and overhead monitor media.',
      ],
    },
    system: {
      title: 'SYSTEM MANAGEMENT',
      paragraphs: [
        'Use <strong>MONITOR CONTROL</strong> to turn overhead cabin monitors on or off individually or across the cabin.',
        'Use <strong>SERVICE CONTROL</strong> to manage Air Cashier, AOD, Games, Moving Maps, VOD, and IFE AVOD availability.',
        'Use <strong>SYSTEM STATUS</strong> to inspect LRU health and capture diagnostic logs. Red badges indicate active component faults.',
        'Use <strong>PED POWER</strong> to monitor and enable/disable in-seat power per passenger seat.',
      ],
    },
    messages: {
      title: 'PASSENGER & CREW MESSAGES',
      paragraphs: [
        'Use <strong>PASSENGER MESSAGES</strong> to broadcast text notices to cabin zones (Business / Economy) or specific seat numbers.',
        'Select a preset template or choose <strong>&lt;&lt;Custom Message&gt;&gt;</strong> and tap <strong>EDIT</strong> to compose a custom notice.',
        'Use <strong>CREW LOG</strong> to record operational flight notes.',
      ],
    },
    seats: {
      title: 'SEAT MANAGEMENT',
      paragraphs: [
        'Use <strong>SEAT RESET</strong> to perform a Quick or Full reset of individual seat-back units or zones.',
        'Use <strong>PSS</strong> to view and dismiss active passenger attendant calls.',
        'Use <strong>PARENTAL BLOCK</strong> to restrict media ratings or specific titles for selected seats or zones.',
        'Use <strong>SEAT CONTROLS</strong> to toggle reading lights, backlights, PED power, headset volume, brightness, or swap seats.',
      ],
    },
    preflight: {
      title: 'PRE-FLIGHT SETUP',
      paragraphs: [
        'Enter <strong>FLIGHT NUMBER</strong>, <strong>ORIGIN</strong>, and <strong>DESTINATION</strong> or select a preset route from the list below.',
        'Tap <strong>OPEN FLIGHT</strong> to initialize cabin entertainment services for the selected flight leg.',
      ],
    },
  };

  // 构建完整的 A330 客舱座位数据（严格对照 IMG_6136 / 6151 / 6165）
  function buildCabinRows() {
    const rows = [];
    // 公务舱 6-12, 15-16 (1-2-1 布局：A, D, H, L)
    [6, 7, 8, 9, 10, 11, 12, 15, 16].forEach((r) => {
      rows.push({
        row: r,
        cabin: 'BC',
        groups: [
          [`${r}A`],
          [`${r}D`, `${r}H`],
          [`${r}L`],
        ],
      });
    });
    // 经济舱前段 25-43 (2-4-2)
    for (let r = 25; r <= 43; r += 1) {
      rows.push({
        row: r,
        cabin: 'EC',
        groups: [
          [`${r}A`, `${r}C`],
          [`${r}D`, `${r}F`, `${r}G`, `${r}H`],
          [`${r}J`, `${r}L`],
        ],
      });
    }
    // 经济舱后段 61-76 (73起中心缺 G，77-78仅中间 D F _ H)
    for (let r = 61; r <= 76; r += 1) {
      rows.push({
        row: r,
        cabin: 'EC',
        groups: [
          [`${r}A`, `${r}C`],
          r >= 73 ? [`${r}D`, `${r}F`, null, `${r}H`] : [`${r}D`, `${r}F`, `${r}G`, `${r}H`],
          [`${r}J`, `${r}L`],
        ],
      });
    }
    [77, 78].forEach((r) => {
      rows.push({
        row: r,
        cabin: 'EC',
        groups: [
          [null, null],
          [`${r}D`, `${r}F`, null, `${r}H`],
          [null, null],
        ],
      });
    });
    return rows;
  }

  const CABIN_ROWS = buildCabinRows();
  const ALL_SEAT_IDS = CABIN_ROWS.flatMap((r) => r.groups.flat().filter(Boolean));

  // ==================== 全局应用状态 ====================
  const state = {
    soundEnabled: true,
    mode: 'login', // 'login' | 'preflight' | 'main' | 'dashboard'
    mainTab: 'pa', // 'pa' | 'system' | 'messages' | 'seats' | 'connectivity'
    subTab: {
      pa: 'boarding', // 'boarding' | 'audio' | 'video' | 'overhead'
      system: 'monitor', // 'monitor' | 'service' | 'status' | 'ped' | 'map'
      messages: 'passenger', // 'passenger' | 'crew'
      seats: 'reset', // 'reset' | 'pss' | 'sendMedia' | 'parental' | 'controls'
      connectivity: 'wifi',
    },
    flight: {
      number: 'MU515',
      origin: 'PVG',
      dest: 'KIX',
      depTime: '09:12',
      arrTime: '10:12',
      alt: '3ft',
      rem: '-00:00',
      progressPct: 98,
    },
    // 登录 & 开航状态
    login: {
      password: '',
      error: '',
    },
    preflight: {
      tab: 'open', // 'open' | 'upload'
      flightNo: '-------',
      origin: '',
      dest: '',
      activeField: 'flightNo', // 'flightNo' | 'origin' | 'dest'
      selectedRouteIdx: null,
      capsLock: true,
      openingTimer: null,
      openingSeconds: 0,
    },
    // PA 状态
    pa: {
      bgmSelected: null,
      bgmPlaying: null,
      bgmVol: 30,
      audioSelected: null,
      audioLanguages: ['CMN'],
      audioQueue: [],
      audioQueueSelected: null,
      audioPlaying: null, // { id, title, langName, remainingSec }
      audioVol: 60,
      videoSelected: null,
      videoPlaying: null,
      videoSpeakerOn: true,
      videoSpeakerExpanded: false,
      videoVol: 40,
      overheadSelected: null,
      overheadPlaying: '1.0 Map',
      ctVol: 50,
    },
    // SYSTEM 状态
    system: {
      monitorsMaster: true,
      monitorsExpanded: false,
      monitorsScrollPage: 0, // 0: forward, 1: aft
      monitors: ['on', 'on', 'on', 'on', 'on', 'disabled'],
      brokenMonitors: [false, false, false, false, false, true],
      disabledMonitors: [false, false, false, false, false, true],
      monitorSelectedIdx: null,
      servicesSelected: 'cashier',
      services: {
        cashier: { on: true, zones: ['BC', 'EC'] },
        aod: { on: true, zones: ['BC', 'EC'] },
        games: { on: true, zones: ['BC', 'EC'] },
        maps: { on: true, zones: ['BC', 'EC'] },
        vod: { on: true, zones: ['BC', 'EC'] },
      },
      blockedServiceSeats: [],
      ifeAvodOn: false,
      ifeAvodExpanded: false,
      printerFault: true,
      seatWarnings: [],
      seatWarningSelected: null,
      pedScrollIdx: 0,
      pedSelectedSeat: null,
      pedStates: {}, // seatId -> 'inuse' | 'enabled' | 'disabled' | 'failure'
    },
    // MESSAGES 状态
    messages: {
      targetMode: 'zone', // 'zone' | 'seat'
      zones: { BC: true, EC: true },
      seatInput: '',
      innerTab: 'messages', // 'messages' | 'history'
      selectedIdx: null,
      historySelectedIdx: null,
      customBody: '',
      history: [],
      crewLogs: [],
    },
    // SEATS 状态
    seats: {
      resetInput: '',
      resetList: [], // { seat, timeStr, type, remainingSec, totalSec }
      pssCalls: [], // { seat, timeStr }
      sendMediaMode: 'seat',
      sendMediaZones: { BC: true, EC: true },
      sendMediaSeat: '',
      sendMediaTitle: '',
      sentMedia: [],
      parentalMode: 'seat',
      parentalZones: { BC: true, EC: true },
      parentalSeat: '',
      parentalType: 'rating', // 'rating' | 'title'
      parentalRating: '',
      parentalTitle: '',
      parentalDropdownOpen: false,
      blockedMedia: [],
      controlsMode: 'zone',
      controlsZones: { BC: true, EC: true },
      controlsSeat: '',
      controlsSelected: null, // 'reading' | 'backlight' | 'ped' | 'volume' | 'brightness'
      controlsAckAct: null,
      controlsValues: {
        readingOn: false,
        backlightOn: true,
        pedOn: true,
        volume: 50,
        brightness: 60,
      },
    },
    // CONNECTIVITY 状态
    connectivity: {
      wifiOn: true,
      paxAccessOn: true,
      comLinkConnected: true,
      internetOn: true,
      crewPeds: 0,
      paxPeds: 5,
    },
    // DASHBOARD 快捷面板
    dashboard: {
      selectedTaskIdx: null,
      skippedTasks: [],
      seatInput: '',
      avodExpanded: false,
      wifiExpanded: false,
    },
    // 全局弹窗状态
    modal: null,
    // modal 类型:
    // null
    // { type: 'languages', tempCodes: [] }
    // { type: 'maint' }
    // { type: 'maintDetail', appName }
    // { type: 'help', topic }
    // { type: 'seatPicker', targetKey, selected: [] }
    // { type: 'confirmReset', seat, resetType, dropdownOpen }
    // { type: 'alert', title, message }
    // { type: 'editCustomMsg', text }
    // { type: 'newCrewLog', text }
    // { type: 'openFlightProgress' }
    // { type: 'closeFlightConfirm' }
    // 教员记录
    logs: [],
  };

  // ==================== DOM 引用 ====================
  const el = {
    lcdScreen: document.getElementById('lcd-screen'),
    bezelBlueLed: document.getElementById('bezel-blue-led'),
    btnSound: document.getElementById('btn-sound'),
    btnInstructor: document.getElementById('btn-instructor'),
    drawer: document.getElementById('instructor-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    quickNavGrid: document.getElementById('quick-nav-grid'),
    btnPreset515: document.getElementById('btn-preset-mu515'),
    btnPreset516: document.getElementById('btn-preset-mu516'),
    faultPrinter: document.getElementById('fault-printer'),
    badgeFaultPrinter: document.getElementById('badge-fault-printer'),
    faultComlink: document.getElementById('fault-comlink'),
    badgeFaultComlink: document.getElementById('badge-fault-comlink'),
    faultPaxcall: document.getElementById('fault-paxcall'),
    badgeFaultPaxcall: document.getElementById('badge-fault-paxcall'),
    faultResetAll: document.getElementById('fault-reset-all'),
    btnClearLog: document.getElementById('btn-clear-log'),
    actionLog: document.getElementById('action-log'),
  };

  // ==================== 统一 Web Audio 触摸按键音 ====================
  let audioCtx = null;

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

  function playTouchBeep() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.044);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  function addLog(msg) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    state.logs.unshift({ time: `${hh}:${mm}:${ss}`, msg });
    if (state.logs.length > 60) state.logs.pop();
    renderDrawer();
  }

  function formatMMSS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function formatMSS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, '0');
    return `${m}:${ss}`;
  }

  function formatHHMMSS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const hh = String(Math.floor(s / 3600)).padStart(2, '0');
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function getVideoPaMeta(title) {
    const hasPreviewImg = title.includes('MU_A330_VA');
    const totalSec = hasPreviewImg ? 395 : 180;
    const langMap = [
      ['French', 'French'],
      ['German', 'German'],
      ['Japanese', 'Japanese'],
      ['Russian', 'Russian'],
      ['Spanish', 'Spanish'],
      ['Uygur', 'Uyghur'],
      ['Zho&Eng', 'English'],
      ['Korean', 'Korean'],
      ['English', 'English'],
    ];
    const matched = langMap.find(([key]) => title.includes(key));
    return {
      hasPreviewImg,
      totalSec,
      lang: matched ? matched[1] : 'English',
    };
  }

  function isBusinessClassSeat(seatStr) {
    const tokens = String(seatStr || '').toUpperCase().split(/[\s,;]+/).filter(Boolean);
    if (!tokens.length) return false;
    return tokens.every((tok) => {
      const m = tok.match(/^(\d+)[A-Z]+$/);
      if (!m) return false;
      const row = Number(m[1]);
      return row >= 6 && row <= 24;
    });
  }

  function nowHHMM() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== 纯 SVG 矢量图标库 ====================
  function svgBrandLogo(large = false) {
    const cls = large ? 'brand-svg-large' : 'brand-svg-top';
    const w = large ? '34cqw' : '15.8cqw';
    const h = large ? '11cqh' : '5.2cqh';
    const blueSwallow = large ? '#24417a' : '#2f5aa0';
    const skyColor = large ? '#2b477c' : '#c2cee4';
    return `
      <svg class="${cls}" viewBox="0 0 320 68" style="width:${w};height:${h};display:block;flex-shrink:0;" aria-hidden="true">
        <!-- 东航官方飞燕图形（严格对照实景原图 1:1 描摹） -->
        <g transform="translate(-4,1) scale(0.84)">
          <path d="M 84,6.4 L 46,5.6 C 41.8,5.6 39.8,7.2 38.4,10.2 L 22.5,30.8 C 21.2,32.1 20.0,32.3 18.2,32.3 L 12.0,32.3 C 16.0,45.8 22.8,57.8 33.8,63.4 C 40.2,65.6 49.0,65.8 58.2,65.8 C 44.2,58.2 35.0,49.8 34.4,42.8 C 34.2,33.2 44.2,21.0 61.0,13.5 C 70.0,9.5 78.0,7.4 84,6.4 Z" fill="#d1372c"/>
          <path d="M 87.2,28.1 C 70.0,28.1 51.2,30.4 41.0,35.2 C 35.8,37.6 34.4,40.4 34.5,42.6 C 34.6,47.0 40.2,51.4 51.0,53.9 C 58.0,55.4 63.5,55.8 68.6,55.9 C 59.2,51.6 49.2,47.6 48.5,43.5 C 48.2,38.6 58.0,33.6 76.2,30.8 L 84.2,30.3 Z" fill="${blueSwallow}"/>
        </g>
        <!-- 中國東方航空 -->
        <text x="76" y="30" fill="#d1372c" font-size="21" font-weight="700" font-family="Microsoft YaHei, PingFang SC, sans-serif" letter-spacing="1.5">中國東方航空</text>
        <!-- CHINA EASTERN -->
        <text x="76" y="52" fill="${large ? '#24417a' : '#3a6bb5'}" font-size="17" font-weight="700" font-family="Segoe UI, Arial, sans-serif" letter-spacing="0.8">CHINA EASTERN</text>
        <!-- SkyTeam 天合联盟官方高清矢量徽标 -->
        <g transform="translate(254,10) scale(0.048)" fill="${skyColor}">
          <path d="M845 216.4l-.4.4c172.5 173.6 171.6 454.1-1.9 626.6-159.1 158.1-411.3 172.4-587.2 33.2l-.5.4c179 166.8 459.3 156.9 626.1-22.1 166.4-178.6 157-458.2-21.2-625.2-4.8-4.5-9.8-9-14.9-13.3z" stroke="${skyColor}" stroke-width="10"/>
          <path d="M59.7 720c-14 7.9-17.4 19.7-10 38 6.6 16.5 17.3 23.9 28.5 19.4 9-3.7 10.5-11.4 6.7-31.3l-1.6-7.7c-3.4-11.9-4.1-24.4-2-36.6 1.8-8.7 7.9-15.8 16.2-19 20-8 38.9 4.2 50.2 32.4 12.3 30.3 5.7 53.6-18.1 63.4l-6-14.9c16.4-7.2 20.6-22.7 12-44.7-7.3-18.2-18.8-26.1-30.8-21.3-9.8 3.9-12.2 13-8.5 33.4l1.4 8.6 1.2 7.5c2.3 8.9 2.8 18.1 1.4 27.2-1.8 8.1-7.7 14.6-15.5 17.4-18.7 7.3-37-3.6-47.2-28.9-11-27.7-5.2-48 16-57.4z"/>
          <path d="M47 560.2l67.3-56.7.5 21-57.2 47.1 18.7 20.3 40-.9.4 16.5-114.4 2.4-.5-16.3 45-1h12.1l-4-4-3.7-4.1L.6 529.8 0 508.1z"/>
          <path d="M97.9 383.3l43.9 15.1-5.4 15.7-43.9-15.7-79.1 24 6.5-19L69.1 390l6.1-1.8c2.7-.8 5.5-1.4 8.3-1.9-3.1-3.6-6-7.3-8.7-11.2l-30.5-41.2 6.3-17.7z"/>
          <path d="M175.1 173.4L151 202.9l72.2 58.9-17.2 21.4-72.1-59-24.1 29.1-16.3-13.1 65.6-80.1z"/>
          <path d="M329.1 65.1l-57.7 33.6 12.4 21.1 52.9-30.9 10.1 16.8-53.1 31L308 161l58.9-34.3 10.7 18.3-82.5 48.1-57.6-98.7 81.1-47.6z"/>
          <path d="M550.3 109.4l-29.5 1.9L506 86.8l-46.3 7.3-6.4 28.1-28.6 7.3 30-124.8L483 .1zm-64.9-58.9c-4.9-7.4-9.1-15.2-12.5-23.3-1.1 8.8-2.7 17.6-4.9 26.2l-4.8 21.7 33.6-5.4z"/>
          <path d="M734.1 146.2l-24-9.4 9.1-33.9c.9-4 2.4-9.3 4.3-16.2 1.8-6.9 3.6-12.7 5-17 1.4-4.5 2.9-9.3 4.3-14.3l2.9-8.1c-6.8 11.5-9.4 15.7-15.7 25.1-2.6 4.1-5 7.6-7 10.4L680.6 128l-20.9-5.4-6.5-54.7c-.5-2.9-.8-6.7-1.2-12.2-.3-7.1-.7-12.6-.8-16.2-.2-3.3-.2-7.7-.2-13.9l-2.9 13.7c-3.2 15.1-4.8 21.7-9.3 39.8l-9.6 36.7-25.6-3.9L632.6 0l38.6 7.5 5.4 52.7c1.3 12.5 1.6 25 1 37.5 3.2-6.5 6.8-12.7 10.8-18.8 3.3-5.2 6.1-9.7 8.9-13.7l30-43.2 36.6 12.4z"/>
          <path d="M515.9 366.2c-13.9 12.1-41.5 38.3-68.1 63.9l-30 28.8c-24.3-4.4-49-6.6-73.7-6.6-55.9 0-106.6 15.3-129.7 39-8.3 7.5-13 18.2-12.9 29.4.5 26.7 31.3 40.4 40.7 44 44.6 19 96 12.3 134.3-17.4 26.6-20.1 51.9-42 75.5-65.6 17.6 3.9 37.6 9.3 59.2 15.6l19.9 5.7c-25.7 25.2-52.3 51.6-76.8 73.3l-1.8 1.6c-34 30-58.4 51.6-93.8 59.4-16.1 4.6-33.3 3.4-48.6-3.2-.7.1-1.4 1.1-1.4 1.1 19.9 18.2 46.8 26.8 73.6 23.5 31.9-2.7 68.7-22.6 106.6-57.7l50.5-50 35.2-35.3c0 .1 72 21.1 72 21.1.5.1 1 .2 1.4.4-.9 0-44.9 43.3-44.9 43.3l-38.1 38c-25.6 26.8-53.4 51.5-83 73.9-38.2 26.9-70.3 41-98.9 42.7-18.7 1.8-37.4-1.9-54.1-10.5-.8-.1-1.7.9-1.7.9 22 22.6 52.3 35.3 83.9 35.1 46.2-1.2 87.1-23.4 150.2-81.8 29-26.9 58-56.3 83.5-82.7l47.2-47.9c29.5 6.8 59.7 9.8 89.9 9.1 44.8-.8 82.5-22.3 83-46.8-1.1-14.5-9.9-27.4-23-33.6-16.5-10.3-35.5-15.8-55-15.7-38.8 2-75.6 17.6-104.1 44l-23.8 20.9c.3-.2-8.7-2.4-8.7-2.4l-65.8-18.3c19.4-18.2 35.9-33.9 50.9-46.9 27.3-25.5 61.9-41.9 99-46.7 16.9-1.1 46.8.4 58.9 9.1.5-.2 1.3-1.4 1.3-1.4-22.7-21-52.8-32.2-83.7-31.2-22.8 0-59.2 7.2-104.1 41.8-23.4 19.6-45.5 40.5-66.3 62.8 0-.3-33.2-10.3-33.2-10.3l-8.1-2.5-35.1-10.6c.8 0 20.2-18.8 20.2-18.8 23.4-23 45.8-45 62.9-59.5 62.7-53 102.8-60 130.3-60.3 25.1-1.4 50.1 5.1 71.3 18.6.5 0 1.4-1.1 1.4-1.1-27.2-28.7-65.4-44.2-104.9-42.6-38.8-.7-84.8 20.8-129.5 60.4zm-248.4 189c-20-1.4-30-9.7-30-25.4 0-2.1 1.4-52.2 115.7-57.9 16.7-1 33.4-.5 50 1.4-1 .2-13 11.2-13 11.2l-7 6.6c-27.8 25.1-74.3 66.7-115.7 64.1zm463.9-40.6c33.2-22.2 60.5-34.1 77.5-33.5 10.1.4 22.2 3.5 22.2 16s-12.2 23.5-36 32c-28.8 8-58.9 9.8-88.4 5.3 7.9-7 16.1-13.7 24.7-19.8z"/>
        </g>
      </svg>
    `;
  }

  function svgTopIcon(name) {
    const common = 'width:58%;height:58%;display:block;';
    if (name === 'wrench') {
      return `<svg viewBox="0 0 24 24" style="${common}" fill="currentColor"><g transform="rotate(45 12 12)"><path d="M9.6 3.5A4.6 4.6 0 0 0 10.1 11.7V18.8A1.9 1.9 0 0 0 13.9 18.8V11.7A4.6 4.6 0 0 0 14.4 3.5V7.4L12 8.7L9.6 7.4Z"/></g></svg>`;
    }
    if (name === 'lock') {
      return `<svg viewBox="0 0 24 24" style="${common}" fill="currentColor"><path d="M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zm-7-3a2 2 0 1 1 4 0v3h-4V7zm3 8.7V17h-2v-1.3a1.5 1.5 0 1 1 2 0z"/></svg>`;
    }
    if (name === 'help') {
      return `<span style="font-size:2.1cqw;font-weight:700;line-height:1;">?</span>`;
    }
    if (name === 'gauge') {
      return `<svg viewBox="0 0 24 24" style="${common}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5.5 16.5a8 8 0 1 1 13 0"/><path d="M12 13l4-4"/><circle cx="12" cy="14" r="1.5" fill="currentColor"/></svg>`;
    }
    return '';
  }

  function svgNavIcon(name) {
    const s = 'width:2.55cqw;height:2.55cqw;display:block;';
    if (name === 'pa') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="currentColor"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.6 1.4 4.9 3.6 6.5L4.5 21l3.9-1.5c1.1.3 2.3.5 3.6.5 5.5 0 10-3.8 10-8.5S17.5 3 12 3zm1 12h-2v-2h2v2zm0-4h-2V6h2v5z"/></svg>`;
    }
    if (name === 'system') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="currentColor"><path d="M9.5 3l.8 1.9c.5.1.9.3 1.3.6l1.8-.8 1.4 1.4-.8 1.8c.3.4.5.8.6 1.3l1.9.8v2l-1.9.8c-.1.5-.3.9-.6 1.3l.8 1.8-1.4 1.4-1.8-.8c-.4.3-.8.5-1.3.6L9.5 19h-2l-.8-1.9c-.5-.1-.9-.3-1.3-.6l-1.8.8-1.4-1.4.8-1.8c-.3-.4-.5-.8-.6-1.3L.5 12v-2l1.9-.8c.1-.5.3-.9.6-1.3l-.8-1.8L3.6 4.7l1.8.8c.4-.3.8-.5 1.3-.6L7.5 3h2zm-1 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/><path d="M18.2 12.2l.5 1.1c.3.1.6.2.8.4l1.1-.5.9.9-.5 1.1c.2.3.3.5.4.8l1.1.5v1.3l-1.1.5c-.1.3-.2.6-.4.8l.5 1.1-.9.9-1.1-.5c-.3.2-.5.3-.8.4l-.5 1.1h-1.3l-.5-1.1c-.3-.1-.6-.2-.8-.4l-1.1.5-.9-.9.5-1.1c-.2-.3-.3-.5-.4-.8l-1.1-.5v-1.3l1.1-.5c.1-.3.2-.6.4-.8l-.5-1.1.9-.9 1.1.5c.3-.2.5-.3.8-.4l.5-1.1h1.3zm-.6 2.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z"/></svg>`;
    }
    if (name === 'messages') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="currentColor"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.8L20 7.5V6l-8 5.2L4 6v1.5l8 5.3z"/></svg>`;
    }
    if (name === 'seats') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="currentColor"><path d="M7 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm1.4 5l2.1 6h6.2a1.5 1.5 0 0 1 1.4 1l1.4 4h-2.1l-1.1-3H9.4a2 2 0 0 1-1.9-1.4L5.6 9.8A1.5 1.5 0 0 1 7 8h.2c.6 0 1 .4 1.2 1zM5 14l1.2 4.5H13V20H5.5L3.6 14.3 5 14z"/></svg>`;
    }
    if (name === 'connectivity') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="currentColor"><path d="M6.2 13.8a7 7 0 0 0 9.9 0l-9.9-9.9a7 7 0 0 0 0 9.9z"/><path d="M12.5 9.5l5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 19h8l-2.5-3.5h-3L5 19z"/><path d="M14 5a6 6 0 0 1 5 5M14 8a3 3 0 0 1 2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    }
    return '';
  }

  function svgSpeaker(high = false) {
    return `<svg viewBox="0 0 24 24" style="width:1.65cqw;height:1.65cqw;display:block;" fill="currentColor">
      <path d="M4 9v6h4l5 4V5L8 9H4z"/>
      ${high ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' : ''}
    </svg>`;
  }

  function svgFuselage() {
    return `<svg viewBox="0 0 88 30" style="width:4.4cqw;height:2.4cqh;display:block;" aria-hidden="true">
      <rect x="3" y="4" width="82" height="22" rx="11" fill="#ffffff" stroke="#3c3f45" stroke-width="1"/>
      <g fill="#5b5f66">
        <rect x="14" y="8" width="4" height="3" rx="0.6"/><rect x="20" y="8" width="4" height="3" rx="0.6"/><rect x="26" y="8" width="4" height="3" rx="0.6"/>
        <rect x="36" y="8" width="3" height="2.5" rx="0.5"/><rect x="41" y="8" width="3" height="2.5" rx="0.5"/><rect x="46" y="8" width="3" height="2.5" rx="0.5"/><rect x="51" y="8" width="3" height="2.5" rx="0.5"/>
        <rect x="60" y="8" width="3" height="2.5" rx="0.5"/><rect x="65" y="8" width="3" height="2.5" rx="0.5"/><rect x="70" y="8" width="3" height="2.5" rx="0.5"/>
        <rect x="14" y="13.5" width="4" height="3" rx="0.6"/><rect x="20" y="13.5" width="4" height="3" rx="0.6"/><rect x="26" y="13.5" width="4" height="3" rx="0.6"/>
        <rect x="36" y="13.5" width="3" height="3" rx="0.5"/><rect x="41" y="13.5" width="3" height="3" rx="0.5"/><rect x="46" y="13.5" width="3" height="3" rx="0.5"/><rect x="51" y="13.5" width="3" height="3" rx="0.5"/>
        <rect x="60" y="13.5" width="3" height="3" rx="0.5"/><rect x="65" y="13.5" width="3" height="3" rx="0.5"/><rect x="70" y="13.5" width="3" height="3" rx="0.5"/>
        <rect x="14" y="19" width="4" height="3" rx="0.6"/><rect x="20" y="19" width="4" height="3" rx="0.6"/><rect x="26" y="19" width="4" height="3" rx="0.6"/>
        <rect x="36" y="19.5" width="3" height="2.5" rx="0.5"/><rect x="41" y="19.5" width="3" height="2.5" rx="0.5"/><rect x="46" y="19.5" width="3" height="2.5" rx="0.5"/><rect x="51" y="19.5" width="3" height="2.5" rx="0.5"/>
        <rect x="60" y="19.5" width="3" height="2.5" rx="0.5"/><rect x="65" y="19.5" width="3" height="2.5" rx="0.5"/><rect x="70" y="19.5" width="3" height="2.5" rx="0.5"/>
      </g>
    </svg>`;
  }

  function svgSeatControlIcon(kind) {
    const s = 'width:2.3cqw;height:2.3cqw;display:block;flex-shrink:0;';
    if (kind === 'reading') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="#6e7178"><path d="M12 6a4 4 0 0 0-2 7.5V16h4v-2.5A4 4 0 0 0 12 6zm-1.5 11.5h3V19h-3v-1.5zM12 2v2M5.6 4.6l1.4 1.4M18.4 4.6L17 6M3 11h2M19 11h2" stroke="#6e7178" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    }
    if (kind === 'backlight') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="none" stroke="#6e7178" stroke-width="2" stroke-linecap="round"><path d="M12 3v8M7.8 5.8a7 7 0 1 0 8.4 0"/></svg>`;
    }
    if (kind === 'ped') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="#6e7178"><path d="M13 2L5 13h6l-1 9 9-12h-6l0-8z"/></svg>`;
    }
    if (kind === 'volume') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="#6e7178"><path d="M4 13a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-1.5v-6H19v-1a7 7 0 0 0-14 0v1h2.5v6H6a2 2 0 0 1-2-2v-5z"/></svg>`;
    }
    if (kind === 'brightness') {
      return `<svg viewBox="0 0 24 24" style="${s}" fill="#6e7178" stroke="#6e7178" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5"/></svg>`;
    }
    return '';
  }

  function svgMonitorState(mode) {
    const grad = mode === 'on'
      ? '<linearGradient id="monOn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#87c2ff"/><stop offset="100%" stop-color="#2876db"/></linearGradient>'
      : '';
    const fill = mode === 'on' ? 'url(#monOn)' : (mode === 'off' ? '#2c2f34' : '#e6e8ec');
    const stroke = mode === 'disabled' ? '#9ea2a8' : '#4a4e54';
    return `<svg viewBox="0 0 40 28" style="width:100%;height:100%;display:block;">
      <defs>${grad}</defs>
      <rect x="2" y="2" width="36" height="24" rx="2" fill="#d9dce0" stroke="${stroke}" stroke-width="1.5"/>
      <rect x="5" y="5" width="30" height="18" rx="1" fill="${fill}"/>
      ${mode === 'disabled' ? '<path d="M11,6 L29,22 M29,6 L11,22" stroke="#c8352b" stroke-width="2.6" stroke-linecap="round"/>' : ''}
    </svg>`;
  }

  function svgTopoIcon(kind, size = '4.2cqw') {
    const s = `width:${size};height:${size};display:block;color:#62666e;flex-shrink:0;`;
    if (kind === 'peds') {
      return `<svg viewBox="0 0 36 36" style="${s}" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="7" width="16" height="21" rx="2"/><rect x="19" y="13" width="10" height="16" rx="1.6" fill="#f5f6f7"/></svg>`;
    }
    if (kind === 'wifi') {
      return `<svg viewBox="0 0 36 36" style="${s}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 13.5a18 18 0 0 1 26 0"/><path d="M9.5 18.5a12 12 0 0 1 17 0"/><path d="M14 23.5a6 6 0 0 1 8 0"/><circle cx="18" cy="27.5" r="1.8" fill="currentColor"/></svg>`;
    }
    if (kind === 'portal') {
      return `<svg viewBox="0 0 36 36" style="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 17L18 7l12 10"/><path d="M10 15v13h16V15"/><path d="M15 28v-7h6v7"/></svg>`;
    }
    if (kind === 'comlink') {
      return `<svg viewBox="0 0 36 36" style="${s}" fill="currentColor"><path d="M9 21a10 10 0 0 0 14 0L9 7a10 10 0 0 0 0 14z"/><path d="M18 14l7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 29h12l-3.5-5h-5L8 29z"/><path d="M20 7a9 9 0 0 1 8 8M20 11a5 5 0 0 1 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    }
    if (kind === 'internet') {
      return `<svg viewBox="0 0 36 36" style="${s}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M15 21l6-6"/><path d="M12 16l-3 3a4.5 4.5 0 0 0 6.4 6.4l3-3"/><path d="M24 20l3-3a4.5 4.5 0 0 0-6.4-6.4l-3 3"/></svg>`;
    }
    return '';
  }

  function svgScrollbarArrows(dir) {
    const d = dir === 'up' ? 'M5 14 L12 7 L19 14'
      : dir === 'down' ? 'M5 10 L12 17 L19 10'
      : dir === 'top' ? 'M6 7 H18 M6 16 L12 10 L18 16'
      : 'M6 17 H18 M6 8 L12 14 L18 8';
    return `<svg viewBox="0 0 24 24" style="width:1.45cqw;height:1.45cqw;display:block;" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  }

  // ==================== 公共外壳组件渲染 ====================
  function renderTopBar() {
    const f = state.flight;
    const isPlayingMedia = Boolean(state.pa.bgmPlaying || state.pa.audioPlaying || state.pa.videoPlaying);
    const activeTitle = state.pa.bgmPlaying
      || (state.pa.audioPlaying && state.pa.audioPlaying.title)
      || (state.pa.videoPlaying && state.pa.videoPlaying.title)
      || '';
    const mediaIcon = state.pa.videoPlaying
      ? '<svg viewBox="0 0 24 24" style="width:1.45cqw;height:1.45cqw;display:block;flex-shrink:0;" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/></svg>'
      : '<span>♫</span>';

    const leftPart = isPlayingMedia
      ? `
        <div class="mini-player">
          <div class="mini-player-title">${mediaIcon}<span>${escHtml(activeTitle)}</span></div>
          <div class="mini-player-controls">
            <div class="mini-vol-pair">
              <button class="mini-btn mini-vol-btn" type="button" data-action="mini-vol-down" aria-label="Volume down">${svgSpeaker(false)}</button>
              <button class="mini-btn mini-vol-btn" type="button" data-action="mini-vol-up" aria-label="Volume up">${svgSpeaker(true)}</button>
            </div>
            <button class="mini-btn mini-stop-btn" type="button" data-action="mini-stop">STOP</button>
          </div>
        </div>
      `
      : svgBrandLogo(false);

    const flightHtml = state.mode === 'preflight'
      ? '<div class="flight-progress-bar"></div>'
      : `
        <div class="flight-progress-bar">
          <span class="flight-no">${escHtml(f.number)}</span>
          <div class="airport-col">
            <span class="airport-code">${escHtml(f.origin)}</span>
            <span class="airport-time">${escHtml(f.depTime)}</span>
          </div>
          <div class="flight-track-wrap">
            <div class="flight-track-line"></div>
            <div class="flight-plane-marker" style="left:${f.progressPct}%;">
              <div class="plane-meta">
                <span class="plane-alt">${escHtml(f.alt)}</span>
                <span class="plane-rem">${escHtml(f.rem)}</span>
              </div>
              <svg viewBox="0 0 28 24" style="width:2.35cqw;height:2.35cqw;display:block;" fill="#ffffff">
                <path d="M2 13.5l8-1.5 6.5-8h2.5l-3 8h6.5l2.5-3h1.8l-1.2 4.5 1.2 4.5H25l-2.5-3H16l3 8h-2.5L10 15l-8-1.5z"/>
              </svg>
            </div>
          </div>
          <div class="airport-col">
            <span class="airport-code">${escHtml(f.dest)}</span>
            <span class="airport-time">${escHtml(f.arrTime)}</span>
          </div>
        </div>
      `;

    const isDash = state.mode === 'dashboard';
    const isPre = state.mode === 'preflight';

    return `
      <header class="ex-topbar">
        <div class="topbar-left">${leftPart}</div>
        ${flightHtml}
        <div class="topbar-actions">
          <button class="top-circle-btn" type="button" data-action="open-maint" title="Maintenance">${svgTopIcon('wrench')}</button>
          <button class="top-circle-btn" type="button" data-action="lock-screen" title="Lock Screen">${svgTopIcon('lock')}</button>
          <button class="top-circle-btn ${isDash ? 'disabled' : ''}" type="button" data-action="open-help" title="Help">${svgTopIcon('help')}</button>
          ${isPre ? '' : `<button class="top-circle-btn ${isDash ? 'active' : ''}" type="button" data-action="toggle-dashboard" title="Quick Dashboard">${svgTopIcon('gauge')}</button>`}
        </div>
      </header>
    `;
  }

  function getBadges() {
    const sysFaults = state.system.printerFault ? 1 : 0;
    const pssCount = state.seats.pssCalls.length;
    const resetCount = state.seats.resetList.filter((r) => r.status === 'next' || r.status === 'prompt').length;
    return {
      system: sysFaults,
      seatReset: resetCount,
      pss: pssCount,
      seats: pssCount + resetCount,
    };
  }

  function renderSubTabs() {
    if (state.mode === 'dashboard') return '';
    const badges = getBadges();
    const defs = {
      pa: [
        { id: 'boarding', label: 'BOARDING MUSIC' },
        { id: 'audio', label: 'AUDIO PA' },
        { id: 'video', label: 'VIDEO PA' },
        { id: 'overhead', label: 'OVERHEAD VIDEO' },
      ],
      system: [
        { id: 'monitor', label: 'MONITOR CONTROL' },
        { id: 'service', label: 'SERVICE CONTROL' },
        { id: 'status', label: 'SYSTEM STATUS', badge: badges.system },
        { id: 'ped', label: 'PED POWER' },
        { id: 'map', label: 'MAP PREVIEW' },
      ],
      messages: [
        { id: 'passenger', label: 'PASSENGER<br/>MESSAGES' },
        { id: 'crew', label: 'CREW LOG' },
      ],
      seats: [
        { id: 'reset', label: 'SEAT RESET', badge: badges.seatReset },
        { id: 'pss', label: 'PSS', badge: badges.pss },
        { id: 'sendMedia', label: 'SEND MEDIA' },
        { id: 'parental', label: 'PARENTAL BLOCK' },
        { id: 'controls', label: 'SEAT CONTROLS' },
      ],
      connectivity: [
        { id: 'wifi', label: 'WI-FI' },
      ],
    };
    const items = defs[state.mainTab] || [];
    const cur = state.subTab[state.mainTab];
    return `
      <nav class="ex-subtabs" aria-label="Sub navigation">
        ${items.map((t) => `
          <button class="ex-subtab ${cur === t.id ? 'active' : ''}" type="button" data-subtab="${t.id}">
            <span>${t.label}</span>
            ${t.badge ? `<span class="red-badge">${t.badge}</span>` : ''}
          </button>
        `).join('')}
      </nav>
    `;
  }

  function renderBottomNav() {
    if (state.mode !== 'main') return '';
    const badges = getBadges();
    const tabs = [
      { id: 'pa', label: 'PA', badge: 0 },
      { id: 'system', label: 'SYSTEM', badge: badges.system },
      { id: 'messages', label: 'MESSAGES', badge: 0 },
      { id: 'seats', label: 'SEATS', badge: badges.seats },
      { id: 'connectivity', label: 'CONNECTIVITY', badge: 0 },
    ];
    return `
      <nav class="ex-bottom-nav" aria-label="Main navigation">
        ${tabs.map((t) => `
          <button class="ex-nav-btn ${state.mainTab === t.id ? 'active' : ''}" type="button" data-maintab="${t.id}">
            ${svgNavIcon(t.id)}
            <span class="ex-nav-label">${t.label}</span>
            ${t.badge ? `<span class="red-badge">${t.badge}</span>` : ''}
          </button>
        `).join('')}
      </nav>
    `;
  }

  function renderScrollBox(scrollId, bodyHtml, extraClass = '') {
    return `
      <div class="ex-list-wrap ${extraClass}">
        <div class="ex-scroll-body" data-scroll-id="${scrollId}">${bodyHtml}</div>
        <div class="ex-scrollbar" data-sb-for="${scrollId}">
          <button class="sb-arrow sb-up disabled" type="button" data-scroll-dir="up" data-scroll-target="${scrollId}">${svgScrollbarArrows('up')}</button>
          <button class="sb-arrow sb-down disabled" type="button" data-scroll-dir="down" data-scroll-target="${scrollId}">${svgScrollbarArrows('down')}</button>
        </div>
      </div>
    `;
  }

  function renderVolumeBar(kind, pct, labelText, usePlusMinus = false) {
    const leftInner = usePlusMinus ? '−' : svgSpeaker(false);
    const rightInner = usePlusMinus ? '+' : svgSpeaker(true);
    return `
      <div class="vol-control">
        <button class="vol-step-btn" type="button" data-vol-step="-10" data-vol-kind="${kind}">${leftInner}</button>
        <div class="vol-track" data-vol-track="${kind}">
          <div class="vol-fill" style="width:${pct}%;"></div>
          <span class="vol-label">${escHtml(labelText)}</span>
        </div>
        <button class="vol-step-btn" type="button" data-vol-step="10" data-vol-kind="${kind}">${rightInner}</button>
      </div>
    `;
  }

  // ==================== 虚拟键盘（登录/开航/日志通用） ====================
  function renderKeyboard(uppercase = true, showGlobe = false, showEnter = true) {
    const rows = [
      ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
      ['ALT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.'],
    ];
    const fmt = (ch) => (ch.length === 1 && /[a-z]/.test(ch) && uppercase ? ch.toUpperCase() : ch);

    return `
      <div class="keyboard-dock">
        <div class="kb-qwerty">
          <div class="kb-row">
            ${rows[0].map((k) => `<button class="kb-key" type="button" data-kb-key="${fmt(k)}">${fmt(k)}</button>`).join('')}
          </div>
          <div class="kb-row" style="padding-left:1.5cqw;">
            ${rows[1].map((k) => `<button class="kb-key" type="button" data-kb-key="${fmt(k)}">${fmt(k)}</button>`).join('')}
          </div>
          <div class="kb-row">
            ${rows[2].map((k) => {
              const cls = k === 'ALT' ? 'kb-key wide' : 'kb-key';
              const val = k === 'ALT' ? 'ALT' : fmt(k);
              return `<button class="${cls}" type="button" data-kb-key="${val}">${val}</button>`;
            }).join('')}
            ${showEnter ? '<button class="kb-key wide" type="button" data-kb-key="ENTER">↵</button>' : ''}
          </div>
          <div class="kb-row">
            ${showGlobe ? '<button class="kb-key globe" type="button" data-kb-key="GLOBE">🌐 ENG</button>' : ''}
            <button class="kb-key wide ${uppercase ? 'shift-dot' : ''}" type="button" data-kb-key="SHIFT">↑</button>
            <button class="kb-key space" type="button" data-kb-key=" "></button>
            <button class="kb-key" type="button" data-kb-key=":">:</button>
            <button class="kb-key" type="button" data-kb-key="!">!</button>
            <button class="kb-key" type="button" data-kb-key="?">?</button>
            <button class="kb-key wide" type="button" data-kb-key="BACKSPACE">⌫</button>
          </div>
        </div>
        <div class="kb-numpad">
          <div class="kb-row">
            <button class="kb-key" type="button" data-kb-key="1">1</button>
            <button class="kb-key" type="button" data-kb-key="2">2</button>
            <button class="kb-key" type="button" data-kb-key="3">3</button>
          </div>
          <div class="kb-row">
            <button class="kb-key" type="button" data-kb-key="4">4</button>
            <button class="kb-key" type="button" data-kb-key="5">5</button>
            <button class="kb-key" type="button" data-kb-key="6">6</button>
          </div>
          <div class="kb-row">
            <button class="kb-key" type="button" data-kb-key="7">7</button>
            <button class="kb-key" type="button" data-kb-key="8">8</button>
            <button class="kb-key" type="button" data-kb-key="9">9</button>
          </div>
          <div class="kb-row">
            <button class="kb-key" type="button" data-kb-key="0">0</button>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 1. 登录与开航界面 ====================
  function renderLoginScreen() {
    const pwd = state.login.password;
    const masked = pwd.replace(/./g, '•');
    return `
      <div class="eX-screen-root">
        <div class="login-backdrop">
          <div class="login-brand-bg">${svgBrandLogo(true)}</div>
          ${renderKeyboard(false, false, true)}

          <div class="ex-modal-overlay with-keyboard" style="background:rgba(0,0,0,0.08);">
            <div class="ex-modal" style="width:27.5cqw;">
              <div class="ex-modal-header">ENTER PASSWORD</div>
              <div class="ex-modal-body" style="padding:2.2cqh 2.6cqw;gap:1.4cqh;">
                <div style="display:flex;align-items:stretch;height:5.4cqh;border:1px solid #aeb1b7;background:#ffffff;">
                  <div style="flex:1;display:flex;align-items:center;padding:0 0.9cqw;font-size:1.7cqw;color:#333;">
                    <span>${escHtml(masked)}</span><span style="display:inline-block;width:1.5px;height:2.4cqh;background:#444;margin-left:1px;"></span>
                  </div>
                  <button class="btn-grey ${pwd ? '' : 'disabled'}" style="width:3.2cqw;height:100%;border-radius:0;border:0;border-left:1px solid #c5c8cd;" type="button" data-action="login-clear">✕</button>
                </div>
                <div data-login-error style="min-height:1.8cqh;text-align:center;font-size:1.15cqw;font-weight:600;letter-spacing:0.04em;color:#d63329;">${escHtml(state.login.error || '')}</div>
                <div style="display:flex;justify-content:center;gap:1.4cqw;">
                  <button class="ex-btn btn-grey" type="button" data-action="login-cancel">CANCEL</button>
                  <button class="ex-btn btn-blue ${pwd ? '' : 'disabled'}" type="button" data-action="login-submit">LOGIN</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPreflightScreen() {
    const pf = state.preflight;
    const isOpeningFlight = Boolean(state.modal && state.modal.type === 'openFlightProgress');
    const isOpenTab = pf.tab === 'open';
    const fVal = pf.flightNo === '-------' ? '' : pf.flightNo.trim();
    const oVal = pf.origin.trim();
    const dVal = pf.dest.trim();
    const canOpen = fVal.length >= 2 && oVal.length >= 3 && dVal.length >= 3;

    const filteredRoutes = PRESET_ROUTES.map((r, i) => ({ r, i })).filter(({ r }) => (
      (!fVal || r.flight.toUpperCase().includes(fVal.toUpperCase())) &&
      (!oVal || r.origin.toUpperCase().includes(oVal.toUpperCase())) &&
      (!dVal || r.dest.toUpperCase().includes(dVal.toUpperCase()))
    ));
    const routeRowsHtml = filteredRoutes.length
      ? filteredRoutes.map(({ r, i }) => {
          const isSel = pf.selectedRouteIdx === i;
          return `
            <div class="ex-row ${isSel ? 'selected' : ''}" data-preset-route="${i}">
              <span class="ex-row-title"><strong>${escHtml(r.flight)}</strong> <span style="color:#8b8e95;">from</span> <strong>${escHtml(r.origin)}</strong> <span style="color:#8b8e95;">to</span> <strong>${escHtml(r.dest)}</strong></span>
              ${isSel ? `<button class="ex-btn btn-blue" style="height:4.1cqh;" type="button" data-action="pf-select-route">SELECT</button>` : ''}
            </div>
          `;
        }).join('')
      : `<div class="ex-row disabled-row"><span class="ex-row-title">Custom Route Selection</span></div>`;

    return `
      <div class="eX-screen-root">
        ${renderTopBar()}
        <nav class="ex-subtabs">
          <button class="ex-subtab ${isOpenTab ? 'active' : ''}" type="button" data-pf-tab="open">OPEN FLIGHT</button>
          <button class="ex-subtab ${!isOpenTab ? 'active' : ''}" type="button" data-pf-tab="upload">FILE UPLOAD</button>
        </nav>
        <div class="ex-main" style="padding:1.4cqh 1.8cqw 0;">
          ${isOpenTab ? `
            <div style="display:flex;gap:1.4cqw;flex:1;min-height:0;padding-bottom:1.2cqh;">
              <div style="flex:1;display:flex;flex-direction:column;gap:1.1cqh;min-height:0;border:1px solid #c3c5c9;background:#eff0f2;padding:1.2cqh 1.4cqw;">
                <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:1.2cqw;">
                  <div style="display:flex;gap:1.6cqw;flex:1;">
                    <div style="width:12cqw;display:flex;flex-direction:column;gap:0.45cqh;">
                      <span class="field-caption">FLIGHT NUMBER</span>
                      <div class="ex-input ${pf.activeField === 'flightNo' ? 'focused' : ''}" style="height:4.4cqh;" role="textbox" aria-readonly="true" data-pf-field="flightNo">${escHtml(pf.flightNo)}</div>
                    </div>
                    <div style="width:6.6cqw;display:flex;flex-direction:column;gap:0.45cqh;">
                      <span class="field-caption">ORIGIN</span>
                      <div class="ex-input ${pf.activeField === 'origin' ? 'focused' : ''}" style="height:4.4cqh;" role="textbox" aria-readonly="true" data-pf-field="origin">${escHtml(pf.origin)}</div>
                    </div>
                    <div style="width:6.6cqw;display:flex;flex-direction:column;gap:0.45cqh;">
                      <span class="field-caption">DESTINATION</span>
                      <div class="ex-input ${pf.activeField === 'dest' ? 'focused' : ''}" style="height:4.4cqh;" role="textbox" aria-readonly="true" data-pf-field="dest">${escHtml(pf.dest)}</div>
                    </div>
                  </div>
                  <button class="ex-btn btn-grey" style="height:4.4cqh;" type="button" data-action="pf-clear">CLEAR</button>
                </div>
                ${renderScrollBox('pf-routes', routeRowsHtml)}
              </div>
              <div style="width:13.2cqw;display:flex;flex-direction:column;">
                <button class="ex-btn btn-blue ${canOpen ? '' : 'disabled'}" style="width:100%;height:5.1cqh;justify-content:center;gap:0.6cqw;" type="button" data-action="pf-open">
                  <span>OPEN FLIGHT</span>
                  ${isOpeningFlight ? '<span class="ex-spinner"></span>' : ''}
                </button>
              </div>
            </div>
          ` : `
            <div style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1.2cqh;background:#f7f7f8;border:1px solid #c3c5c9;margin-bottom:1.2cqh;">
              <div style="font-size:1.55cqw;color:#55585f;">NO MEDIA UPLOAD PACKAGE DETECTED</div>
              <div style="font-size:1.25cqw;color:#8a8d94;">Insert USB / PCMCIA loader in maintenance slot to upload content updates.</div>
            </div>
          `}
        </div>
        ${renderKeyboard(pf.capsLock, false, false)}
      </div>
    `;
  }

  // ==================== 2. PA 广播板块 ====================
  function renderPA() {
    const sub = state.subTab.pa;
    if (sub === 'boarding') {
      const rows = BGM_LIST.map((name) => {
        const isSel = state.pa.bgmSelected === name;
        const isPlay = state.pa.bgmPlaying === name;
        const rightHtml = isPlay
          ? `<span class="btn-green-badge"><svg viewBox="0 0 24 24" style="width:1.9cqw;height:1.9cqw;" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></span>`
          : (isSel ? `<button class="ex-btn btn-blue" style="height:4.2cqh;" type="button" data-action="bgm-play">PLAY</button>` : '');
        return `
          <div class="ex-row ${isSel || isPlay ? 'selected' : ''}" data-bgm-select="${escHtml(name)}">
            <span class="ex-row-title">${escHtml(name)}</span>
            ${rightHtml}
          </div>
        `;
      }).join('');

      const nowHtml = state.pa.bgmPlaying
        ? `<div class="ex-row selected">
             <span class="ex-row-title">${escHtml(state.pa.bgmPlaying)}</span>
             <button class="ex-btn btn-grey" style="height:4.2cqh;" type="button" data-action="bgm-stop">STOP</button>
           </div>`
        : '';

      return `
        <div class="split-layout">
          <div class="col-50">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>BGM LIBRARY</span></div>
              ${renderScrollBox('bgm-lib', rows)}
            </div>
          </div>
          <div class="col-50">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>NOW PLAYING</span></div>
              <div class="ex-scroll-body" style="background:#fafafa;">${nowHtml}</div>
            </div>
            ${renderVolumeBar('bgm', state.pa.bgmVol, `CABIN VOLUME (${state.pa.bgmVol}%)`)}
          </div>
        </div>
      `;
    }

    if (sub === 'audio') {
      const queuedIds = new Set(state.pa.audioQueue.map((q) => q.id));
      const libRows = AUDIO_PA_LIST.map((item) => {
        const isSel = state.pa.audioSelected === item.id;
        const isQueued = queuedIds.has(item.id);
        const rightHtml = isSel
          ? `<button class="ex-btn btn-blue" style="height:4.2cqh;" type="button" data-action="audio-add-queue">+ QUEUE</button>`
          : (isQueued
            ? `<span class="btn-green-badge"><svg viewBox="0 0 24 24" style="width:1.9cqw;height:1.9cqw;" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></span>`
            : '');
        return `
          <div class="ex-row ${isSel ? 'selected' : ''}" data-audio-select="${item.id}">
            <span class="ex-row-title">${escHtml(item.title)}</span>
            ${rightHtml}
          </div>
        `;
      }).join('');

      const langDisplay = state.pa.audioLanguages.join(',');
      const totalSec = state.pa.audioQueue.reduce((acc, q) => acc + q.sec, 0);
      const qRows = state.pa.audioQueue.map((q, idx) => {
        const isSel = state.pa.audioQueueSelected === idx;
        return `
          <div class="ex-row ${isSel ? 'selected' : ''}" style="min-height:6.6cqh;" data-queue-select="${idx}">
            <div style="display:flex;flex-direction:column;min-width:0;flex:1;">
              <span class="ex-row-title">${escHtml(q.title)}</span>
              <span class="ex-row-sub">${escHtml(q.langName)}</span>
            </div>
            ${isSel ? `
              <div style="display:flex;gap:0.45cqw;">
                <button class="btn-sq-icon" type="button" data-action="queue-down" data-idx="${idx}" title="Move Down">${svgScrollbarArrows('down')}</button>
                <button class="btn-sq-icon" type="button" data-action="queue-remove" data-idx="${idx}" title="Remove">✕</button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      const np = state.pa.audioPlaying;
      const npHtml = np
        ? `<div class="ex-row selected" style="min-height:7.6cqh;">
             <div style="display:flex;flex-direction:column;min-width:0;flex:1;">
               <span class="ex-row-title">${escHtml(np.title)}</span>
               <span class="ex-row-sub">${escHtml(np.langName)} · ${formatMMSS(np.remainingSec)}</span>
             </div>
             <button class="ex-btn btn-grey" style="height:4.2cqh;" type="button" data-action="audio-stop">STOP</button>
           </div>`
        : '';

      const hasQueue = state.pa.audioQueue.length > 0;

      return `
        <div class="split-layout">
          <div class="col-55">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>AUDIO LIBRARY</span></div>
              ${renderScrollBox('audio-lib', libRows)}
            </div>
            <div class="strip-bar" style="cursor:default;justify-content:flex-start;">
              <button class="ex-btn btn-grey" style="height:4.1cqh;" type="button" data-action="open-lang-modal">LANGUAGE(S)</button>
              <span style="font-size:1.38cqw;color:#46494f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(langDisplay)}</span>
            </div>
          </div>
          <div class="col-45">
            <div class="ex-card" style="height:12.6cqh;flex-shrink:0;">
              <div class="ex-card-header"><span>NOW PLAYING</span></div>
              <div style="flex:1;background:#fafafa;">${npHtml}</div>
            </div>
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header">
                <span>QUEUE</span>
                <span>TOTAL TIME: ${formatMMSS(totalSec)}</span>
              </div>
              ${renderScrollBox('audio-queue', qRows)}
            </div>
            <div style="display:flex;align-items:center;gap:0.7cqw;height:4.9cqh;flex-shrink:0;">
              <button class="ex-btn btn-blue ${hasQueue ? '' : 'disabled'}" style="padding:0 1.05cqw;height:100%;" type="button" data-action="audio-play-next">PLAY NEXT</button>
              <button class="ex-btn btn-blue ${hasQueue ? '' : 'disabled'}" style="padding:0 1.05cqw;height:100%;" type="button" data-action="audio-play-all">PLAY ALL</button>
              <div style="flex:1;min-width:0;">
                ${renderVolumeBar('audio', state.pa.audioVol, `CABIN (${state.pa.audioVol}%)`)}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (sub === 'video') {
      const vp = state.pa.videoPlaying;
      const libRows = VIDEO_PA_LIST.map((title) => {
        const isSel = state.pa.videoSelected === title;
        const isPlay = Boolean(vp && vp.title === title);
        return `
          <div class="ex-row ${isSel || isPlay ? 'selected' : ''}" data-videopa-select="${escHtml(title)}">
            <span class="ex-row-title">${escHtml(title)}</span>
            ${isPlay
              ? `<span class="btn-green-badge"><svg viewBox="0 0 24 24" style="width:1.9cqw;height:1.9cqw;" fill="none" stroke="#fff" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg></span>`
              : (isSel ? `
                <div style="display:flex;gap:0.6cqw;">
                  <button class="ex-btn btn-grey" style="height:4.2cqh;" type="button" data-action="videopa-preview">PREVIEW</button>
                  <button class="ex-btn btn-blue" style="height:4.2cqh;" type="button" data-action="videopa-assign">ASSIGN</button>
                </div>` : '')}
          </div>
        `;
      }).join('');

      const vpPct = vp && vp.totalSec > 0
        ? Math.min(100, Math.round(((vp.totalSec - vp.remainingSec) / vp.totalSec) * 100))
        : 0;
      const npHtml = vp
        ? `<div class="ex-row selected video-np-row">
             <div style="display:flex;flex-direction:column;min-width:0;flex:1;">
               <span class="ex-row-title">${escHtml(vp.title)}</span>
               <span class="ex-row-sub">${escHtml(vp.zones || 'BC, EC')} : ${escHtml(vp.lang)} : ${formatHHMMSS(vp.totalSec)}</span>
             </div>
             <div class="video-np-actions">
               <div class="video-countdown-box">
                 <div class="video-countdown-fill" style="width:${vpPct}%;"></div>
                 <span class="video-countdown-text">${formatMSS(vp.remainingSec)}</span>
               </div>
               <button class="ex-btn btn-grey" style="height:4.3cqh;" type="button" data-action="videopa-stop">STOP</button>
             </div>
           </div>`
        : '';

      const previewHtml = vp
        ? `<div class="video-preview-frame">
             ${vp.hasPreviewImg
               ? '<img class="video-preview-img" src="./assets/video-pa-preview.jpg?v=20261222a" alt="Video PA Preview" draggable="false" />'
               : '<div class="video-preview-black" aria-label="Black Screen Preview"></div>'}
           </div>`
        : '';

      const spkOn = state.pa.videoSpeakerOn;
      const spkBar = state.pa.videoSpeakerExpanded
        ? `
          <div class="strip-bar highlighted" data-action="toggle-speaker-expand">
            <span style="color:#4b4e54;">Cabin Speaker is:</span>
            <div class="power-toggle">
              <button class="power-opt ${!spkOn ? 'off-active' : ''}" type="button" data-speaker-set="off">OFF</button>
              <button class="power-opt ${spkOn ? 'on-active' : ''}" type="button" data-speaker-set="on">ON</button>
            </div>
          </div>
        `
        : `
          <div class="strip-bar" data-action="toggle-speaker-expand">
            <span style="color:${spkOn ? 'var(--green-text)' : '#707379'};">Cabin Speaker is:</span>
            <span style="display:inline-flex;align-items:center;gap:0.7cqw;color:${spkOn ? 'var(--green-text)' : '#707379'};font-weight:600;">
              ${spkOn ? 'ON' : 'OFF'} <span style="color:#55585f;font-size:1.5cqw;">›</span>
            </span>
          </div>
        `;

      return `
        <div class="split-layout">
          <div class="col-55">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>VIDEO LIBRARY</span></div>
              ${renderScrollBox('video-lib', libRows)}
            </div>
            ${spkBar}
          </div>
          <div class="col-45">
            <div class="ex-card" style="height:14.2cqh;flex-shrink:0;">
              <div class="ex-card-header"><span>NOW PLAYING</span></div>
              <div style="flex:1;min-height:0;background:#fafafa;display:flex;flex-direction:column;">${npHtml}</div>
            </div>
            <div class="ex-card video-preview-card">${previewHtml}</div>
            ${renderVolumeBar('video', state.pa.videoVol, `CABIN VOLUME (${state.pa.videoVol}%)`)}
          </div>
        </div>
      `;
    }

    // OVERHEAD VIDEO
    const ovRows = OVERHEAD_VIDEO_LIST.map((item) => {
      const isSel = state.pa.overheadSelected === item.title;
      const isPlay = state.pa.overheadPlaying === item.title;
      return `
        <div class="ex-row ${isSel ? 'selected' : ''}" data-overhead-select="${escHtml(item.title)}">
          <span class="ex-row-title">${escHtml(item.title)}</span>
          ${isSel ? `
            <div style="display:flex;gap:0.6cqw;">
              <button class="ex-btn btn-grey" style="height:4.2cqh;" type="button" data-action="overhead-preview">PREVIEW</button>
              <button class="ex-btn btn-blue" style="height:4.2cqh;" type="button" data-action="overhead-assign">ASSIGN</button>
            </div>` : ''}
        </div>
      `;
    }).join('');

    const activeOv = OVERHEAD_VIDEO_LIST.find((x) => x.title === state.pa.overheadPlaying);
    const ovNpHtml = activeOv
      ? `<div class="ex-row selected" style="min-height:7.6cqh;">
           <div style="display:flex;flex-direction:column;min-width:0;flex:1;">
             <span class="ex-row-title">${escHtml(activeOv.title)}</span>
             <span class="ex-row-sub">Economy</span>
           </div>
           <button class="ex-btn btn-grey" style="height:4.2cqh;" type="button" data-action="overhead-stop">STOP</button>
         </div>`
      : '';

    return `
      <div class="split-layout">
        <div class="col-55">
          <div class="ex-card" style="flex:1;">
            <div class="ex-card-header"><span>VIDEO LIBRARY</span></div>
            ${renderScrollBox('overhead-lib', ovRows)}
          </div>
        </div>
        <div class="col-45">
          <div class="ex-card" style="height:21.5cqh;flex-shrink:0;">
            <div class="ex-card-header"><span>NOW PLAYING</span></div>
            <div style="flex:1;background:#fafafa;">${ovNpHtml}</div>
          </div>
          <div class="ex-card" style="flex:1;background:#f5f5f6;"></div>
        </div>
      </div>
    `;
  }

  // ==================== 3. SYSTEM 系统板块 ====================
  function renderSystem() {
    const sub = state.subTab.system;
    if (sub === 'monitor') {
      const sys = state.system;
      const masterBar = sys.monitorsExpanded
        ? `
          <div class="strip-bar highlighted" data-action="toggle-monitors-expand">
            <span style="color:#46494f;">Overhead Monitors:</span>
            <div class="power-toggle">
              <button class="power-opt ${!sys.monitorsMaster ? 'off-active' : ''}" type="button" data-monitors-master="off">OFF</button>
              <button class="power-opt ${sys.monitorsMaster ? 'on-active' : ''}" type="button" data-monitors-master="on">ON</button>
            </div>
          </div>
        `
        : `
          <div class="strip-bar" data-action="toggle-monitors-expand">
            <span style="color:${sys.monitorsMaster ? 'var(--green-text)' : '#6e7178'};">Overhead Monitors:</span>
            <span style="display:inline-flex;align-items:center;gap:0.7cqw;color:${sys.monitorsMaster ? 'var(--green-text)' : '#6e7178'};font-weight:600;">
              ${sys.monitorsMaster ? 'ON' : 'OFF'} <span style="color:#55585f;font-size:1.5cqw;">›</span>
            </span>
          </div>
        `;

      const page = sys.monitorsScrollPage;
      const renderMonitorTile = (idx) => {
        const st = sys.monitors[idx];
        const isSel = sys.monitorSelectedIdx === idx;
        const isDis = Boolean(sys.disabledMonitors && sys.disabledMonitors[idx]) || st === 'disabled';
        const alignLeft = (idx % 3) === 2;
        const popHtml = isSel ? `
          <div class="ped-popover monitor-popover ${alignLeft ? 'align-left' : ''}">
            <div class="monitor-pop-actions">
              ${isDis
                ? `<button class="ex-btn btn-blue" style="height:3.9cqh;padding:0 1.05cqw;font-size:1.15cqw;" type="button" data-monitor-set="${idx}:enable">ENABLE</button>`
                : st === 'on'
                  ? `<button class="ex-btn btn-blue" style="height:3.9cqh;padding:0 1.05cqw;font-size:1.15cqw;" type="button" data-monitor-set="${idx}:disable">DISABLE</button>
                     <button class="ex-btn btn-blue" style="height:3.9cqh;padding:0 1.05cqw;font-size:1.15cqw;" type="button" data-monitor-set="${idx}:off">OFF</button>`
                  : `<button class="ex-btn btn-blue" style="height:3.9cqh;padding:0 1.05cqw;font-size:1.15cqw;" type="button" data-monitor-set="${idx}:disable">DISABLE</button>
                     <button class="ex-btn btn-blue" style="height:3.9cqh;padding:0 1.05cqw;font-size:1.15cqw;" type="button" data-monitor-set="${idx}:on">ON</button>`}
            </div>
            <button class="btn-sq-icon" style="width:2.9cqw;height:3.9cqh;" type="button" data-action="monitor-close-pop">✕</button>
          </div>
        ` : '';
        return `
          <div class="seat-tile-wrap">
            <button class="monitor-btn-tile ${isSel ? 'selected' : ''}" type="button" data-monitor-idx="${idx}" title="Monitor ${idx + 1} (${st.toUpperCase()})">
              ${svgMonitorState(st)}
            </button>
            ${popHtml}
          </div>
        `;
      };
      const forwardSvg = `
        <div class="monitor-diagram-box">
          <div style="display:grid;grid-template-columns:3.2cqw 1fr 3.2cqw;height:100%;align-items:stretch;">
            <div style="display:flex;flex-direction:column;justify-content:space-between;padding:1.2cqh 0;">
              <span class="cabin-row-num">10</span>
              <span class="cabin-row-num">15</span>
              <span class="cabin-row-num">25</span>
              <span class="cabin-row-num">35</span>
              <span class="cabin-row-num">40</span>
            </div>
            <div style="position:relative;display:flex;flex-direction:column;justify-content:space-between;padding:0.5cqh 4cqw;">
              <!-- 前舱公务舱与 6 块头顶显示器 -->
              <div style="position:relative;height:38%;display:grid;grid-template-columns:1fr 1fr 1fr 1fr;justify-items:center;align-items:start;">
                ${[0, 1, 2, 3].map(() => `
                  <div style="display:flex;flex-direction:column;gap:0.45cqh;">
                    ${Array.from({ length: 6 }).map(() => '<span style="width:1.15cqw;height:1.8cqh;border:1px solid #c3c6cb;background:#f0f1f3;display:block;"></span>').join('')}
                  </div>
                `).join('')}
                <!-- 2排×3列可点击头顶屏幕 -->
                <div style="position:absolute;left:18%;right:18%;top:10%;display:flex;justify-content:space-between;">
                  ${[0, 1, 2].map(renderMonitorTile).join('')}
                </div>
                <div style="position:absolute;left:18%;right:18%;bottom:2%;display:flex;justify-content:space-between;">
                  ${[3, 4, 5].map(renderMonitorTile).join('')}
                </div>
              </div>
              <!-- 中舱经济舱 2-4-2 -->
              <div style="height:56%;display:grid;grid-template-columns:2fr 0.6fr 4fr 0.6fr 2fr;gap:0.35cqw;padding:0 5cqw;align-items:stretch;">
                ${[2, 0, 4, 0, 2].map((cols, gIdx) => cols === 0 ? '<div></div>' : `
                  <div style="display:flex;justify-content:center;gap:0.55cqw;">
                    ${Array.from({ length: cols }).map((_, cIdx) => `
                      <div style="display:flex;flex-direction:column;gap:0.32cqh;">
                        ${Array.from({ length: (gIdx === 2 && cIdx === 2) ? 10 : 12 }).map(() => '<span style="width:1.1cqw;height:1.5cqh;border:1px solid #c3c6cb;background:#f0f1f3;display:block;"></span>').join('')}
                      </div>
                    `).join('')}
                  </div>
                `).join('')}
              </div>
            </div>
            <div style="display:flex;flex-direction:column;justify-content:space-between;padding:1.2cqh 0;">
              <span class="cabin-row-num">10</span>
              <span class="cabin-row-num">15</span>
              <span class="cabin-row-num">25</span>
              <span class="cabin-row-num">35</span>
              <span class="cabin-row-num">40</span>
            </div>
          </div>
        </div>
      `;

      const aftSvg = `
        <div class="monitor-diagram-box">
          <div style="display:grid;grid-template-columns:3.2cqw 1fr 3.2cqw;height:100%;align-items:stretch;">
            <div style="display:flex;flex-direction:column;justify-content:space-between;padding:1.2cqh 0;">
              <span class="cabin-row-num">40</span>
              <span class="cabin-row-num">65</span>
              <span class="cabin-row-num">70</span>
              <span class="cabin-row-num">75</span>
            </div>
            <div style="display:flex;flex-direction:column;justify-content:space-between;padding:0.5cqh 9cqw;">
              <div style="height:18%;display:grid;grid-template-columns:2fr 0.6fr 4fr 0.6fr 2fr;gap:0.35cqw;">
                ${[2, 0, 4, 0, 2].map((cols) => cols === 0 ? '<div></div>' : `
                  <div style="display:flex;justify-content:center;gap:0.55cqw;">
                    ${Array.from({ length: cols }).map(() => `
                      <div style="display:flex;flex-direction:column;gap:0.3cqh;">
                        ${Array.from({ length: 4 }).map(() => '<span style="width:1.1cqw;height:1.45cqh;border:1px solid #c3c6cb;background:#f0f1f3;display:block;"></span>').join('')}
                      </div>
                    `).join('')}
                  </div>
                `).join('')}
              </div>
              <div style="height:68%;display:grid;grid-template-columns:2fr 0.6fr 4fr 0.6fr 2fr;gap:0.35cqw;">
                ${[2, 0, 4, 0, 2].map((cols, gIdx) => cols === 0 ? '<div></div>' : `
                  <div style="display:flex;justify-content:center;gap:0.55cqw;">
                    ${Array.from({ length: cols }).map((_, cIdx) => `
                      <div style="display:flex;flex-direction:column;gap:0.3cqh;">
                        ${Array.from({ length: (gIdx === 2 && cIdx === 2) ? 12 : 16 }).map(() => '<span style="width:1.1cqw;height:1.45cqh;border:1px solid #c3c6cb;background:#f0f1f3;display:block;"></span>').join('')}
                      </div>
                    `).join('')}
                  </div>
                `).join('')}
              </div>
            </div>
            <div style="display:flex;flex-direction:column;justify-content:space-between;padding:1.2cqh 0;">
              <span class="cabin-row-num">40</span>
              <span class="cabin-row-num">65</span>
              <span class="cabin-row-num">70</span>
              <span class="cabin-row-num">75</span>
            </div>
          </div>
        </div>
      `;

      return `
        <div class="split-layout">
          <div class="col-28">
            ${masterBar}
            <div class="ex-card" style="flex:1;padding:1.6cqh 1.4cqw;justify-content:space-between;background:#f5f5f6;">
              <div style="font-size:1.38cqw;color:#4e5158;line-height:1.45;">
                Select a monitor to enable or disable it.
              </div>
              <div style="display:flex;flex-direction:column;gap:1.1cqh;">
                <div style="font-size:1.22cqw;font-weight:500;color:#7a7d84;">LEGEND</div>
                <div class="legend-item"><div style="width:3.2cqw;height:2.4cqh;">${svgMonitorState('on')}</div><span>ON</span></div>
                <div class="legend-item"><div style="width:3.2cqw;height:2.4cqh;">${svgMonitorState('off')}</div><span>OFF</span></div>
                <div class="legend-item"><div style="width:3.2cqw;height:2.4cqh;">${svgMonitorState('disabled')}</div><span>DISABLED</span></div>
              </div>
            </div>
          </div>
          <div class="col-72">
            <div class="cabin-scroll-toolbar">
              <button class="quad-scroll-btn ${page === 0 ? 'disabled' : ''}" type="button" data-mon-page="0">${svgScrollbarArrows('top')}</button>
              <button class="quad-scroll-btn ${page === 0 ? 'disabled' : ''}" type="button" data-mon-page="0">${svgScrollbarArrows('up')}</button>
              <button class="quad-scroll-btn ${page === 1 ? 'disabled' : ''}" type="button" data-mon-page="1">${svgScrollbarArrows('down')}</button>
              <button class="quad-scroll-btn ${page === 1 ? 'disabled' : ''}" type="button" data-mon-page="1">${svgScrollbarArrows('bottom')}</button>
            </div>
            ${page === 0 ? forwardSvg : aftSvg}
          </div>
        </div>
      `;
    }

    if (sub === 'service') {
      const rows = SERVICE_ITEMS.map((svc) => {
        const st = state.system.services[svc.id];
        const isSel = state.system.servicesSelected === svc.id;
        const zoneStr = st.zones.length ? st.zones.join(', ') : 'NONE';
        return `
          <div class="ex-row ${isSel ? 'selected' : ''}" style="min-height:8.2cqh;" data-service-select="${svc.id}">
            <div style="display:flex;flex-direction:column;gap:0.25cqh;">
              <span style="font-size:1.52cqw;color:${st.on ? 'var(--green-text)' : '#7b7e84'};font-weight:500;">${escHtml(svc.name)}</span>
              <span style="font-size:1.2cqw;color:#787b82;">${st.on ? 'ON' : 'OFF'}: ${escHtml(zoneStr)}</span>
            </div>
            ${isSel ? `
              <div style="display:flex;align-items:center;gap:0.85cqw;">
                <div class="power-toggle">
                  <button class="power-opt ${!st.on ? 'off-active' : ''}" type="button" data-service-power="${svc.id}:off">OFF</button>
                  <button class="power-opt ${st.on ? 'on-active' : ''}" type="button" data-service-power="${svc.id}:on">ON</button>
                </div>
                <button class="ex-btn btn-blue" style="height:4.6cqh;" type="button" data-service-assign="${svc.id}">ASSIGN</button>
                <button class="ex-btn btn-blue" style="height:4.6cqh;" type="button" data-service-block="${svc.id}">BLOCK</button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      const blockedHtml = state.system.blockedServiceSeats.length
        ? state.system.blockedServiceSeats.map((b, i) => `
            <div class="ex-row">
              <span class="ex-row-title">${escHtml(b.seat)} · ${escHtml(b.service)}</span>
              <button class="btn-sq-icon" type="button" data-unblock-svc="${i}">✕</button>
            </div>
          `).join('')
        : '<div class="empty-placeholder">NO ITEMS</div>';

      const avodOn = state.system.ifeAvodOn;
      const avodBar = state.system.ifeAvodExpanded
        ? `
          <div class="strip-bar highlighted" data-action="toggle-avod-expand">
            <span style="color:#4b4e54;">IFE AVOD</span>
            <div class="power-toggle">
              <button class="power-opt ${!avodOn ? 'off-active' : ''}" type="button" data-avod-set="off">OFF</button>
              <button class="power-opt ${avodOn ? 'on-active' : ''}" type="button" data-avod-set="on">ON</button>
            </div>
          </div>
        `
        : `
          <div class="strip-bar" data-action="toggle-avod-expand">
            <span style="color:${avodOn ? 'var(--green-text)' : '#6e7178'};">IFE AVOD</span>
            <span style="display:inline-flex;align-items:center;gap:0.7cqw;color:${avodOn ? 'var(--green-text)' : '#6e7178'};font-weight:600;">
              ${avodOn ? 'ON' : 'OFF'} <span style="color:#55585f;font-size:1.5cqw;">›</span>
            </span>
          </div>
        `;

      return `
        <div class="split-layout">
          <div class="col-72">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>SERVICES</span></div>
              ${renderScrollBox('service-list', rows)}
            </div>
          </div>
          <div class="col-28">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>BLOCKED SEATS</span></div>
              ${renderScrollBox('service-blocked', blockedHtml)}
            </div>
            ${avodBar}
          </div>
        </div>
      `;
    }

    if (sub === 'status') {
      const rows = SYSTEM_DEVICES.map((d) => {
        const isFault = d.id === 'printer1' && state.system.printerFault;
        return `
          <div class="ex-row" style="cursor:default;">
            <div style="display:flex;align-items:center;gap:1.1cqw;">
              <span style="font-size:1.75cqw;font-weight:700;color:${isFault ? '#b53127' : 'var(--green-text)'};">${isFault ? '✕' : '✓'}</span>
              <span style="color:${isFault ? '#b53127' : 'var(--green-text)'};font-weight:500;">${escHtml(d.name)}</span>
            </div>
          </div>
        `;
      }).join('');

      const warnHtml = state.system.seatWarnings.length
        ? state.system.seatWarnings.map((w, idx) => {
            const isSel = state.system.seatWarningSelected === idx;
            return `
              <div class="ex-row ${isSel ? 'selected' : ''}" data-warn-select="${idx}">
                <span class="ex-row-title">${escHtml(w)}</span>
                ${isSel ? `
                  <div style="display:flex;gap:0.45cqw;">
                    <button class="ex-btn btn-blue" style="height:3.8cqh;padding:0 0.9cqw;font-size:1.15cqw;" type="button" data-warn-reset="${idx}">RESET</button>
                    <button class="ex-btn btn-grey" style="height:3.8cqh;padding:0 0.9cqw;font-size:1.15cqw;" type="button" data-warn-details="${idx}">DETAILS</button>
                  </div>` : ''}
              </div>
            `;
          }).join('')
        : '<div class="empty-placeholder">NO ITEMS</div>';

      return `
        <div class="split-layout">
          <div class="col-70">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>SYSTEM STATUS</span></div>
              ${renderScrollBox('sys-status', rows)}
            </div>
          </div>
          <div class="col-30">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>SEAT WARNINGS</span></div>
              ${renderScrollBox('sys-warnings', warnHtml)}
            </div>
            <button class="ex-btn btn-grey" style="width:100%;height:5.1cqh;" type="button" data-action="capture-log">CAPTURE LOG</button>
          </div>
        </div>
      `;
    }

    if (sub === 'ped') {
      const pageSize = 6;
      const maxIdx = Math.max(0, CABIN_ROWS.length - pageSize);
      const start = Math.min(state.system.pedScrollIdx, maxIdx);
      const slice = CABIN_ROWS.slice(start, start + pageSize);

      const gridHtml = slice.map((r) => {
        const isCompact = r.cabin === 'EC';
        return `
          <div class="seat-grid-row">
            ${r.groups.map((grp, gIdx) => `
              ${gIdx > 0 ? `<div class="${isCompact ? 'aisle-gap-mid' : 'aisle-gap-wide'}"></div>` : ''}
              ${grp.map((seatId) => {
                if (!seatId) return `<div class="seat-spacer ${isCompact ? '' : 'biz'}"></div>`;
                const st = state.system.pedStates[seatId] || 'enabled';
                const isSel = state.system.pedSelectedSeat === seatId;
                const cls = st === 'disabled' ? 'disabled-seat' : st === 'inuse' ? 'in-use' : st === 'failure' ? 'failure-seat' : '';
                const popHtml = isSel ? `
                  <div class="ped-popover ${gIdx === 2 ? 'align-left' : ''}">
                    <button class="ex-btn btn-blue" style="height:4.2cqh;padding:0 1.2cqw;" type="button" data-ped-toggle="${seatId}">
                      ${st === 'disabled' ? 'ENABLE' : 'DISABLE'}
                    </button>
                    <button class="btn-sq-icon" style="height:4.2cqh;" type="button" data-action="ped-close-pop">✕</button>
                  </div>
                ` : '';
                return `
                  <div class="seat-tile-wrap">
                    <button class="seat-tile ${isCompact ? 'compact' : ''} ${cls} ${isSel ? 'selected' : ''}" type="button" data-ped-seat="${seatId}">${seatId}</button>
                    ${popHtml}
                  </div>
                `;
              }).join('')}
            `).join('')}
          </div>
        `;
      }).join('');

      return `
        <div class="split-layout">
          <div class="col-30" style="justify-content:space-between;padding-top:0.4cqh;">
            <div style="font-size:1.42cqw;color:#46494f;">Select a seat to enable or disable.</div>
            <div class="legend-list">
              <div class="legend-item"><span class="legend-swatch swatch-inuse"></span><span>IN USE</span></div>
              <div class="legend-item"><span class="legend-swatch swatch-enabled"></span><span>ENABLED</span></div>
              <div class="legend-item"><span class="legend-swatch swatch-disabled"></span><span>DISABLED</span></div>
              <div class="legend-item"><span class="legend-swatch swatch-failure"></span><span>FAILURE</span></div>
            </div>
            <button class="ex-btn btn-grey" style="width:100%;height:5.1cqh;" type="button" data-action="ped-refresh">REFRESH</button>
          </div>
          <div class="col-70">
            <div class="cabin-scroll-toolbar">
              <button class="quad-scroll-btn ${start === 0 ? 'disabled' : ''}" type="button" data-ped-scroll="top">${svgScrollbarArrows('top')}</button>
              <button class="quad-scroll-btn ${start === 0 ? 'disabled' : ''}" type="button" data-ped-scroll="up">${svgScrollbarArrows('up')}</button>
              <button class="quad-scroll-btn ${start >= maxIdx ? 'disabled' : ''}" type="button" data-ped-scroll="down">${svgScrollbarArrows('down')}</button>
              <button class="quad-scroll-btn ${start >= maxIdx ? 'disabled' : ''}" type="button" data-ped-scroll="bottom">${svgScrollbarArrows('bottom')}</button>
            </div>
            <div class="ped-grid-box">${gridHtml}</div>
          </div>
        </div>
      `;
    }

    // MAP PREVIEW（实景原图透视矫正版）
    return `
      <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:0.5cqh 0;">
        <img class="map-preview-img" src="./assets/map-preview.jpg" alt="Moving Map Preview" draggable="false" />
      </div>
    `;
  }

  // ==================== 4. MESSAGES 客舱消息板块 ====================
  function renderMessages() {
    const sub = state.subTab.messages;
    if (sub === 'passenger') {
      const m = state.messages;
      const isZone = m.targetMode === 'zone';
      const targetPanel = isZone
        ? renderScrollBox('msg-zones', `
            <div class="ex-row" data-msg-zone="BC">
              <span class="ex-row-title">Business</span>
              <span class="ex-checkbox ${m.zones.BC ? 'checked' : ''}">${m.zones.BC ? '✓' : ''}</span>
            </div>
            <div class="ex-row" data-msg-zone="EC">
              <span class="ex-row-title">Economy</span>
              <span class="ex-checkbox ${m.zones.EC ? 'checked' : ''}">${m.zones.EC ? '✓' : ''}</span>
            </div>
          `)
        : `
          <div style="display:flex;flex-direction:column;gap:0.75cqh;padding-top:0.4cqh;">
            <span class="field-caption">ENTER SEAT NUMBER(S):</span>
            <div class="seat-input-row">
              <div class="ex-input" role="textbox" aria-readonly="true" data-seat-text="messages" data-open-kbd="seat:messages">${escHtml(m.seatInput)}</div>
              <button class="fuselage-btn" type="button" data-open-seat-picker="messages" title="Select Seats">${svgFuselage()}</button>
            </div>
          </div>
        `;

      const hasTarget = isZone ? (m.zones.BC || m.zones.EC) : Boolean(m.seatInput.trim());
      const isMsgTab = m.innerTab === 'messages';
      const selTpl = isMsgTab && m.selectedIdx !== null ? PASSENGER_MESSAGES[m.selectedIdx] : null;
      const selHist = !isMsgTab && m.historySelectedIdx !== null ? m.history[m.historySelectedIdx] : null;
      const bodyText = selTpl ? (selTpl.custom ? m.customBody : selTpl.body) : (selHist ? selHist.body : '');
      const canEdit = Boolean(selTpl && selTpl.custom);
      const canSend = Boolean(hasTarget && selTpl && bodyText.trim());

      const listBody = isMsgTab
        ? PASSENGER_MESSAGES.map((tpl, idx) => `
            <div class="ex-row ${m.selectedIdx === idx ? 'selected' : ''}" data-msg-select="${idx}">
              <span class="ex-row-title">${escHtml(tpl.title)}</span>
            </div>
          `).join('')
        : (m.history.length
          ? m.history.map((h, idx) => `
              <div class="ex-row ${m.historySelectedIdx === idx ? 'selected' : ''}" data-msg-hist-select="${idx}">
                <div style="display:flex;flex-direction:column;min-width:0;flex:1;">
                  <span class="ex-row-title">${escHtml(h.title)} → ${escHtml(h.target)}</span>
                  <span class="ex-row-sub">${escHtml(h.time)} · ${escHtml(h.body)}</span>
                </div>
              </div>
            `).join('')
          : '<div class="empty-placeholder">NO ITEMS</div>');

      return `
        <div class="split-layout">
          <div class="col-28">
            <div class="seg-toggle">
              <button class="seg-btn ${isZone ? 'active' : ''}" type="button" data-msg-mode="zone">ZONE</button>
              <button class="seg-btn ${!isZone ? 'active' : ''}" type="button" data-msg-mode="seat">SEAT</button>
            </div>
            ${isZone ? `<div class="ex-card" style="flex:1;">${targetPanel}</div>` : targetPanel}
          </div>
          <div class="col-72" style="gap:0;">
            <div class="nested-tabs-bar">
              <button class="nested-tab ${m.innerTab === 'messages' ? 'active' : ''}" type="button" data-msg-innertab="messages">MESSAGES</button>
              <button class="nested-tab ${m.innerTab === 'history' ? 'active' : ''}" type="button" data-msg-innertab="history">HISTORY(${m.history.length})</button>
            </div>
            <div class="ex-card" style="flex:1;border-top-left-radius:0;">
              ${renderScrollBox('msg-list', listBody)}
            </div>
            <div class="ex-card" style="height:18.5cqh;margin-top:1.1cqh;flex-shrink:0;">
              <div class="ex-card-header"><span>MESSAGE BODY</span></div>
              ${renderScrollBox('msg-body', `<div style="padding:1.2cqh 1.2cqw;font-size:1.4cqw;color:#46494f;line-height:1.45;">${escHtml(bodyText)}</div>`)}
            </div>
            <div style="display:flex;justify-content:flex-end;gap:1.0cqw;margin-top:1.1cqh;flex-shrink:0;">
              <button class="ex-btn btn-grey ${canEdit ? '' : 'disabled'}" type="button" data-action="msg-edit">EDIT</button>
              <button class="ex-btn btn-blue ${canSend ? '' : 'disabled'}" type="button" data-action="msg-send">SEND</button>
            </div>
          </div>
        </div>
      `;
    }

    // CREW LOG
    const crewBody = state.messages.crewLogs.length
      ? state.messages.crewLogs.map((log, i) => `
          <div class="ex-row" style="cursor:default;">
            <div style="display:flex;flex-direction:column;flex:1;min-width:0;">
              <span class="ex-row-title">${escHtml(log.text)}</span>
              <span class="ex-row-sub">${escHtml(log.time)}</span>
            </div>
            <button class="btn-sq-icon" type="button" data-crew-del="${i}">✕</button>
          </div>
        `).join('')
      : '<div class="empty-placeholder">NO ITEMS</div>';

    return `
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;min-height:0;">
        <div style="width:76%;flex:1;display:flex;flex-direction:column;gap:1.1cqh;min-height:0;">
          <div>
            <button class="ex-btn btn-blue" type="button" data-action="crew-new">+ NEW</button>
          </div>
          <div class="ex-card" style="flex:1;">
            ${renderScrollBox('crew-log-list', crewBody)}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 5. SEATS 座椅控制板块 ====================
  function renderSeats() {
    const sub = state.subTab.seats;
    const s = state.seats;

    if (sub === 'reset') {
      const canReset = Boolean(s.resetInput.trim());
      const rowsHtml = s.resetList.map((r, idx) => {
        if (r.status === 'next') {
          return `
            <div class="reset-table-row reset-highlight-row" data-reset-idx="${idx}">
              <span>${escHtml(r.seat)}</span>
              <span>${escHtml(r.timeStr)}</span>
              <span>${escHtml(r.type)}</span>
              <div class="reset-status-cell">
                <button class="ex-btn btn-blue reset-next-btn" type="button" data-reset-next="${idx}">
                  <span>NEXT</span><span class="reset-next-arrow">›</span>
                </button>
              </div>
            </div>
          `;
        }
        if (r.status === 'prompt') {
          return `
            <div class="reset-table-row reset-prompt-row" data-reset-idx="${idx}">
              <span>${escHtml(r.seat)}</span>
              <span class="reset-prompt-msg">${escHtml(r.type)} reset complete. Issue resolved?</span>
              <div style="display:flex;gap:0.55cqw;justify-content:flex-end;">
                <button class="ex-btn btn-blue" style="height:3.9cqh;padding:0 1.1cqw;font-size:1.18cqw;" type="button" data-reset-resolve="${idx}:yes">YES</button>
                <button class="ex-btn btn-grey" style="height:3.9cqh;padding:0 1.1cqw;font-size:1.18cqw;" type="button" data-reset-resolve="${idx}:no">NO</button>
              </div>
            </div>
          `;
        }
        if (r.status === 'complete' || r.status === 'failed') {
          return `
            <div class="reset-table-row" data-reset-idx="${idx}">
              <span>${escHtml(r.seat)}</span>
              <span>${escHtml(r.timeStr)}</span>
              <span>${escHtml(r.type)}</span>
              <div class="reset-status-cell">
                <span>${r.status === 'complete' ? 'Complete' : 'Failed'}</span>
              </div>
            </div>
          `;
        }
        const pct = r.totalSec > 0 ? Math.min(100, Math.round(((r.totalSec - r.remainingSec) / r.totalSec) * 100)) : 0;
        return `
          <div class="reset-table-row" data-reset-idx="${idx}">
            <span>${escHtml(r.seat)}</span>
            <span>${escHtml(r.timeStr)}</span>
            <span>${escHtml(r.type)}</span>
            <div class="reset-progress-bar">
              <div class="reset-progress-fill" style="width:${pct}%;"></div>
              <span class="reset-progress-text">${formatMMSS(r.remainingSec)}</span>
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="split-layout">
          <div class="col-28" style="gap:0.85cqh;">
            <span class="field-caption">ENTER SEAT NUMBER(S):</span>
            <div class="seat-input-row">
              <div class="ex-input" role="textbox" aria-readonly="true" data-seat-text="reset" data-open-kbd="seat:reset">${escHtml(s.resetInput)}</div>
              <button class="fuselage-btn" type="button" data-open-seat-picker="reset">${svgFuselage()}</button>
            </div>
            <button class="ex-btn btn-blue ${canReset ? '' : 'disabled'}" style="width:100%;margin-top:0.4cqh;" type="button" data-action="seat-reset-trigger">RESET</button>
          </div>
          <div class="col-72">
            <div class="ex-card" style="flex:1;">
              <div class="reset-table-header">
                <span>SEAT</span><span>TIME</span><span>TYPE</span><span>STATUS</span>
              </div>
              ${renderScrollBox('seat-reset-table', rowsHtml)}
            </div>
          </div>
        </div>
      `;
    }

    if (sub === 'pss') {
      const hasCalls = s.pssCalls.length > 0;
      const callsHtml = hasCalls
        ? s.pssCalls.map((c, idx) => `
            <div class="ex-row">
              <span class="ex-row-title">Seat <strong>${escHtml(c.seat)}</strong> — Attendant Call (${escHtml(c.timeStr)})</span>
              <button class="ex-btn btn-blue" style="height:4.1cqh;" type="button" data-pss-dismiss="${idx}">DISMISS</button>
            </div>
          `).join('')
        : '<div class="empty-placeholder">NO ITEMS</div>';

      return `
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;min-height:0;">
          <div style="width:62%;flex:1;display:flex;flex-direction:column;gap:1.1cqh;min-height:0;">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>ACTIVE ATTENDANT CALLS</span></div>
              ${renderScrollBox('pss-calls', callsHtml)}
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="ex-btn btn-blue ${hasCalls ? '' : 'disabled'}" type="button" data-action="pss-dismiss-all">DISMISS ALL</button>
            </div>
          </div>
        </div>
      `;
    }

    if (sub === 'sendMedia') {
      const isZone = s.sendMediaMode === 'zone';
      const hasTarget = isZone ? (s.sendMediaZones.BC || s.sendMediaZones.EC) : Boolean(s.sendMediaSeat.trim());
      const hasTitle = Boolean(s.sendMediaTitle.trim());
      const targetHtml = isZone
        ? `<div class="ex-card" style="height:19cqh;">${renderScrollBox('sm-zones', `
            <div class="ex-row" data-sm-zone="BC"><span class="ex-row-title">Business</span><span class="ex-checkbox ${s.sendMediaZones.BC ? 'checked' : ''}">${s.sendMediaZones.BC ? '✓' : ''}</span></div>
            <div class="ex-row" data-sm-zone="EC"><span class="ex-row-title">Economy</span><span class="ex-checkbox ${s.sendMediaZones.EC ? 'checked' : ''}">${s.sendMediaZones.EC ? '✓' : ''}</span></div>
          `)}</div>`
        : `<span class="field-caption">ENTER SEAT NUMBER(S):</span>
           <div class="seat-input-row">
             <div class="ex-input" role="textbox" aria-readonly="true" data-seat-text="sendMedia" data-open-kbd="seat:sendMedia">${escHtml(s.sendMediaSeat)}</div>
             <button class="fuselage-btn" type="button" data-open-seat-picker="sendMedia">${svgFuselage()}</button>
           </div>`;

      const sentHtml = s.sentMedia.length
        ? s.sentMedia.map((item) => `
            <div class="ex-row" style="cursor:default;">
              <span class="ex-row-title">${escHtml(item.title)} → ${escHtml(item.target)}</span>
              <span class="ex-row-sub">${escHtml(item.time)}</span>
            </div>
          `).join('')
        : '<div class="empty-placeholder">NO ITEMS</div>';

      return `
        <div class="split-layout">
          <div class="col-28" style="justify-content:space-between;">
            <div style="display:flex;flex-direction:column;gap:0.85cqh;">
              <div class="seg-toggle">
                <button class="seg-btn ${isZone ? 'active' : ''}" type="button" data-sm-mode="zone">ZONE</button>
                <button class="seg-btn ${!isZone ? 'active' : ''}" type="button" data-sm-mode="seat">SEAT</button>
              </div>
              ${targetHtml}
            </div>
            <div style="display:flex;flex-direction:column;gap:0.85cqh;">
              <span class="field-caption">ENTER TITLE</span>
              <div style="display:flex;height:4.8cqh;border:1px solid #b5b8be;background:#fff;border-radius:0.2cqw;overflow:hidden;">
                <div class="ex-input" style="border:0;" role="textbox" aria-readonly="true" data-sm-title="1" data-open-kbd="smTitle">${escHtml(s.sendMediaTitle)}</div>
                <button class="btn-grey ${hasTitle ? '' : 'disabled'}" style="width:3.2cqw;border:0;border-left:1px solid #d0d2d7;" type="button" data-action="sm-clear-title">✕</button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75cqw;">
                <button class="ex-btn btn-grey ${hasTitle ? '' : 'disabled'}" style="padding:0;font-size:1.1cqw;" type="button" data-action="sm-preview">PREVIEW MEDIA</button>
                <button class="ex-btn btn-blue ${hasTarget && hasTitle ? '' : 'disabled'}" style="padding:0;font-size:1.1cqw;" type="button" data-action="sm-send">SEND MEDIA</button>
              </div>
            </div>
          </div>
          <div class="col-72">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>SENT MEDIA</span></div>
              ${renderScrollBox('sm-sent', sentHtml)}
            </div>
          </div>
        </div>
      `;
    }

    if (sub === 'parental') {
      const isZone = s.parentalMode === 'zone';
      const isRating = s.parentalType === 'rating';
      const hasTarget = isZone ? (s.parentalZones.BC || s.parentalZones.EC) : Boolean(s.parentalSeat.trim());
      const hasCriteria = isRating ? Boolean(s.parentalRating) : Boolean(s.parentalTitle.trim());
      const canBlock = hasTarget && hasCriteria;

      const targetHtml = isZone
        ? `<div class="ex-card" style="height:19cqh;">${renderScrollBox('pb-zones', `
            <div class="ex-row" data-pb-zone="BC"><span class="ex-row-title">Business</span><span class="ex-checkbox ${s.parentalZones.BC ? 'checked' : ''}">${s.parentalZones.BC ? '✓' : ''}</span></div>
            <div class="ex-row" data-pb-zone="EC"><span class="ex-row-title">Economy</span><span class="ex-checkbox ${s.parentalZones.EC ? 'checked' : ''}">${s.parentalZones.EC ? '✓' : ''}</span></div>
          `)}</div>`
        : `<span class="field-caption">ENTER SEAT NUMBER(S):</span>
           <div class="seat-input-row">
             <div class="ex-input" role="textbox" aria-readonly="true" data-seat-text="parental" data-open-kbd="seat:parental">${escHtml(s.parentalSeat)}</div>
             <button class="fuselage-btn" type="button" data-open-seat-picker="parental">${svgFuselage()}</button>
           </div>`;

      const blockedHtml = s.blockedMedia.length
        ? s.blockedMedia.map((b, idx) => `
            <div class="ex-row">
              <span class="ex-row-title">${escHtml(b.target)} · ${escHtml(b.rule)}</span>
              <button class="ex-btn btn-blue" style="height:4.0cqh;padding:0 1.1cqw;font-size:1.18cqw;" type="button" data-pb-remove="${idx}">UNBLOCK</button>
            </div>
          `).join('')
        : '<div class="empty-placeholder">NO ITEMS</div>';

      return `
        <div class="split-layout">
          <div class="col-28" style="justify-content:space-between;">
            <div style="display:flex;flex-direction:column;gap:0.85cqh;">
              <div class="seg-toggle">
                <button class="seg-btn ${isZone ? 'active' : ''}" type="button" data-pb-mode="zone">ZONE</button>
                <button class="seg-btn ${!isZone ? 'active' : ''}" type="button" data-pb-mode="seat">SEAT</button>
              </div>
              ${targetHtml}
            </div>
            <div style="display:flex;flex-direction:column;gap:0.85cqh;">
              <div class="seg-toggle">
                <button class="seg-btn ${isRating ? 'active' : ''}" type="button" data-pb-type="rating">RATING</button>
                <button class="seg-btn ${!isRating ? 'active' : ''}" type="button" data-pb-type="title">TITLE</button>
              </div>
              ${isRating ? `
                <span class="field-caption">SELECT MAXIMUM RATING</span>
                <div class="dropdown-wrap">
                  ${s.parentalDropdownOpen ? `
                    <div class="dropdown-menu upward">
                      ${RATINGS_LIST.map((r) => `<button class="dropdown-item" type="button" data-pb-rate="${escHtml(r)}">${escHtml(r)}</button>`).join('')}
                    </div>
                  ` : ''}
                  <button class="dropdown-trigger" type="button" data-action="pb-toggle-dropdown">
                    <span>${escHtml(s.parentalRating || 'PLEASE SELECT')}</span>
                    <span style="font-size:1.1cqw;line-height:0.85;">▲<br/>▼</span>
                  </button>
                </div>
              ` : `
                <span class="field-caption">ENTER TITLE</span>
                <div class="ex-input" style="height:4.8cqh;" role="textbox" aria-readonly="true" data-pb-title="1" data-open-kbd="pbTitle">${escHtml(s.parentalTitle)}</div>
              `}
              <button class="ex-btn btn-blue ${canBlock ? '' : 'disabled'}" style="width:100%;" type="button" data-action="pb-block">BLOCK MEDIA</button>
            </div>
          </div>
          <div class="col-72">
            <div class="ex-card" style="flex:1;">
              <div class="ex-card-header"><span>BLOCKED SEATS</span></div>
              ${renderScrollBox('pb-list', blockedHtml)}
            </div>
          </div>
        </div>
      `;
    }

    // SEAT CONTROLS
    const isZone = s.controlsMode === 'zone';
    const hasTarget = isZone ? (s.controlsZones.BC || s.controlsZones.EC) : Boolean(s.controlsSeat.trim());
    const targetPanel = isZone
      ? `<div class="ex-card" style="flex:1;">${renderScrollBox('sc-zones', `
          <div class="ex-row" data-sc-zone="BC"><span class="ex-row-title">Business</span><span class="ex-checkbox ${s.controlsZones.BC ? 'checked' : ''}">${s.controlsZones.BC ? '✓' : ''}</span></div>
          <div class="ex-row" data-sc-zone="EC"><span class="ex-row-title">Economy</span><span class="ex-checkbox ${s.controlsZones.EC ? 'checked' : ''}">${s.controlsZones.EC ? '✓' : ''}</span></div>
        `)}</div>`
      : `
        <div style="display:flex;flex-direction:column;gap:0.85cqh;">
          <span class="field-caption">ENTER SEAT NUMBER(S):</span>
          <div class="seat-input-row">
            <div class="ex-input" role="textbox" aria-readonly="true" data-seat-text="controls" data-open-kbd="seat:controls">${escHtml(s.controlsSeat)}</div>
            <button class="fuselage-btn" type="button" data-open-seat-picker="controls">${svgFuselage()}</button>
          </div>
          <button class="ex-btn btn-blue ${s.controlsSeat.trim() ? '' : 'disabled'}" style="width:100%;margin-top:0.4cqh;" type="button" data-action="seat-swap">SEAT SWAP</button>
        </div>
      `;

    const ctrlDefs = [
      { id: 'reading', label: 'Reading Light' },
      { id: 'backlight', label: 'Backlight' },
      { id: 'ped', label: 'PED Power' },
      { id: 'volume', label: 'Headset Volume' },
      { id: 'brightness', label: 'Brightness' },
    ];

    const renderCtrlBtn = (act, label, cls) => (
      s.controlsAckAct === act
        ? `<button class="ex-btn btn-green" style="height:4.4cqh;min-width:9cqw;" type="button" data-sc-act="${act}"><svg viewBox="0 0 24 24" style="width:2.0cqw;height:2.0cqw;" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></button>`
        : `<button class="ex-btn ${cls}" style="height:4.4cqh;min-width:9cqw;" type="button" data-sc-act="${act}">${label}</button>`
    );

    const ctrlRows = ctrlDefs.map((c) => {
      const isSel = hasTarget && s.controlsSelected === c.id;
      let inlineHtml = '';
      if (isSel) {
        if (c.id === 'reading') {
          inlineHtml = renderCtrlBtn('reading-toggle', 'TOGGLE', 'btn-blue');
        } else if (c.id === 'backlight') {
          inlineHtml = `
            <div style="display:flex;gap:0.7cqw;">
              ${renderCtrlBtn('backlight-off', 'TURN OFF', 'btn-grey')}
              ${renderCtrlBtn('backlight-on', 'TURN ON', 'btn-blue')}
            </div>
          `;
        } else if (c.id === 'ped') {
          inlineHtml = `
            <div style="display:flex;gap:0.7cqw;">
              ${renderCtrlBtn('ped-off', 'DISABLE', 'btn-grey')}
              ${renderCtrlBtn('ped-on', 'ENABLE', 'btn-blue')}
            </div>
          `;
        } else if (c.id === 'volume') {
          inlineHtml = `<div style="width:31cqw;">${renderVolumeBar('seatVol', s.controlsValues.volume, `${s.controlsValues.volume}%`, false)}</div>`;
        } else if (c.id === 'brightness') {
          inlineHtml = `<div style="width:31cqw;">${renderVolumeBar('seatBright', s.controlsValues.brightness, `${s.controlsValues.brightness}%`, true)}</div>`;
        }
      }

      return `
        <div class="ex-row ${!hasTarget ? 'disabled-row' : ''} ${isSel ? 'selected' : ''}" style="min-height:7.6cqh;" data-sc-row="${c.id}">
          <div style="display:flex;align-items:center;gap:1.1cqw;">
            ${svgSeatControlIcon(c.id)}
            <span>${c.label}</span>
          </div>
          ${inlineHtml}
        </div>
      `;
    }).join('');

    return `
      <div class="split-layout">
        <div class="col-28">
          <div class="seg-toggle">
            <button class="seg-btn ${isZone ? 'active' : ''}" type="button" data-sc-mode="zone">ZONE</button>
            <button class="seg-btn ${!isZone ? 'active' : ''}" type="button" data-sc-mode="seat">SEAT</button>
          </div>
          ${targetPanel}
        </div>
        <div class="col-72">
          <div class="ex-card" style="flex:1;">
            <div class="ex-card-header"><span>SEAT CONTROLS</span></div>
            ${renderScrollBox('sc-list', ctrlRows)}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 6. CONNECTIVITY / WI-FI 板块 ====================
  function renderConnectivity() {
    const c = state.connectivity;
    const activePax = c.wifiOn && c.paxAccessOn ? c.paxPeds : 0;
    const portalOn = c.wifiOn;
    const comLinkHardwareOk = c.comLinkConnected;
    const comOk = c.comLinkConnected && c.internetOn;

    return `
      <div class="wifi-topology-wrap">
        <!-- Card 1: PEDs -->
        <div class="topo-card tall">
          ${svgTopoIcon('peds')}
          <div style="display:flex;flex-direction:column;gap:0.45cqh;">
            <span class="topo-title">Crew PEDs</span>
            <span class="${c.wifiOn ? 'topo-status-green' : 'topo-status-grey'}">${c.wifiOn ? c.crewPeds : 0}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.45cqh;">
            <span class="topo-title">PAX PEDs</span>
            <span class="${activePax > 0 ? 'topo-status-green' : 'topo-status-grey'}">${activePax}</span>
          </div>
        </div>

        <div class="topo-connector"></div>

        <!-- Card 2: Wi-Fi & WAPs -->
        <div class="topo-card tall">
          ${svgTopoIcon('wifi')}
          <div class="wap-dots-row">
            ${[1, 2, 3, 4, 5, 6].map((n) => `<span class="wap-dot ${c.wifiOn ? '' : 'off'}">${n}</span>`).join('')}
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.55cqh;">
            <span class="topo-title">Wi-Fi</span>
            <div class="power-toggle">
              <button class="power-opt ${!c.wifiOn ? 'off-active' : ''}" type="button" data-wifi-set="off">OFF</button>
              <button class="power-opt ${c.wifiOn ? 'on-active' : ''}" type="button" data-wifi-set="on">ON</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.55cqh;">
            <span class="topo-title">PAX Access</span>
            <div class="power-toggle">
              <button class="power-opt ${!c.paxAccessOn ? 'off-active' : ''}" type="button" data-pax-set="off">OFF</button>
              <button class="power-opt ${c.paxAccessOn ? 'on-active' : ''}" type="button" data-pax-set="on">ON</button>
            </div>
          </div>
        </div>

        <div class="topo-connector"></div>

        <!-- Card 3: Portal -->
        <div class="topo-card short">
          ${svgTopoIcon('portal')}
          <span class="topo-title">Portal</span>
          <span class="${portalOn ? 'topo-status-green' : 'topo-status-grey'}">${portalOn ? 'ON' : 'OFF'}</span>
        </div>

        <div class="topo-connector"></div>

        <!-- Card 4: Com Link -->
        <div class="topo-card short ${comOk ? '' : 'alert-red'}">
          ${svgTopoIcon('comlink')}
          <span class="topo-title">Com Link</span>
          <span class="${comOk ? 'topo-status-green' : 'topo-status-red'}">${comOk ? 'CONNECTED' : 'DISCONNECTED'}</span>
        </div>

        <div class="topo-connector"></div>

        <!-- Card 5: Internet Access -->
        <div class="topo-card short ${comLinkHardwareOk ? '' : 'dimmed'}">
          ${svgTopoIcon('internet')}
          <span class="topo-title">Internet Access</span>
          ${comLinkHardwareOk ? `
            <div class="power-toggle">
              <button class="power-opt ${!c.internetOn ? 'off-active' : ''}" type="button" data-inet-set="off">OFF</button>
              <button class="power-opt ${c.internetOn ? 'on-active' : ''}" type="button" data-inet-set="on">ON</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  // ==================== 7. 快捷仪表盘 DASHBOARD ====================
  function renderDashboard() {
    const badges = getBadges();
    const d = state.dashboard;
    const hasSeat = Boolean(d.seatInput.trim());

    const tasksHtml = FLIGHT_TASK_LIST.map((t, idx) => {
      const isSel = d.selectedTaskIdx === idx;
      const isSkipped = d.skippedTasks.includes(idx);
      return `
        <div class="ex-row ${isSel ? 'selected' : ''}" data-dash-task="${idx}">
          <span class="ex-row-title" style="${isSkipped ? 'color:#9598a0;' : ''}">${escHtml(t.title)}</span>
          ${isSel ? `
            <div style="display:flex;gap:0.6cqw;">
              <button class="ex-btn btn-blue" style="height:4.1cqh;" type="button" data-action="dash-run-task">START</button>
              <button class="ex-btn btn-grey" style="height:4.1cqh;" type="button" data-action="dash-skip-task">SKIP</button>
            </div>` : (isSkipped ? '<span style="font-size:1.18cqw;color:#9598a0;">Skipped</span>' : '')}
        </div>
      `;
    }).join('');

    const tiles = [
      { id: 'reset', label: 'RESET', icon: '↺' },
      { id: 'power', label: 'POWER', icon: '⚡' },
      { id: 'reading', label: 'READING', icon: '💡' },
      { id: 'seat', label: 'SEAT', icon: '⇄' },
      { id: 'volume', label: 'VOLUME', icon: '🔊' },
      { id: 'brightness', label: 'BRIGHTNESS', icon: '☀' },
      { id: 'backlight', label: 'BACKLIGHT', icon: '⏻' },
    ];

    const warnRows = badges.system
      ? `<div class="ex-row" data-action="dash-go-status">
           <span class="ex-row-title" style="font-weight:500;">SYSTEM STATUS</span>
           <span style="display:inline-flex;align-items:center;gap:0.6cqw;">
             <span class="red-badge" style="position:static;">${badges.system}</span>
             <span style="color:#55585f;font-size:1.5cqw;">›</span>
           </span>
         </div>`
      : '';

    const avodOn = state.system.ifeAvodOn;
    const dashAvodBar = d.avodExpanded
      ? `
        <div class="strip-bar highlighted" data-action="dash-toggle-avod-expand">
          <span style="color:#4b4e54;">IFE AVOD</span>
          <div class="power-toggle">
            <button class="power-opt ${!avodOn ? 'off-active' : ''}" type="button" data-avod-set="off">OFF</button>
            <button class="power-opt ${avodOn ? 'on-active' : ''}" type="button" data-avod-set="on">ON</button>
          </div>
        </div>
      `
      : `
        <div class="strip-bar" data-action="dash-toggle-avod-expand">
          <span style="color:${avodOn ? 'var(--green-text)' : '#6e7178'};">IFE AVOD</span>
          <span style="display:inline-flex;align-items:center;gap:0.7cqw;color:${avodOn ? 'var(--green-text)' : '#6e7178'};font-weight:600;">
            ${avodOn ? 'ON' : 'OFF'} <span style="color:#55585f;font-size:1.5cqw;">›</span>
          </span>
        </div>
      `;

    const wifiOn = state.connectivity.wifiOn;
    const dashWifiLeft = `
      <div style="display:flex;align-items:center;gap:0.85cqw;min-width:0;">
        <div style="width:2.9cqw;height:2.9cqw;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${svgTopoIcon('wifi', '2.6cqw')}</div>
        <div style="display:flex;flex-direction:column;justify-content:center;gap:0.35cqh;">
          <span style="color:${d.wifiExpanded ? '#4b4e54' : (wifiOn ? 'var(--green-text)' : '#6e7178')};font-weight:600;line-height:1.1;">WI-FI</span>
          <div style="display:flex;gap:0.3cqw;">
            ${[1, 2, 3, 4, 5, 6].map(() => `<span style="width:0.58cqw;height:0.58cqw;border-radius:50%;background:${wifiOn ? '#4fa52d' : '#9fa2a8'};display:block;"></span>`).join('')}
          </div>
        </div>
      </div>
    `;
    const dashWifiBar = d.wifiExpanded
      ? `
        <div class="strip-bar highlighted" style="height:6.6cqh;" data-action="dash-toggle-wifi-expand">
          ${dashWifiLeft}
          <div class="power-toggle">
            <button class="power-opt ${!wifiOn ? 'off-active' : ''}" type="button" data-wifi-set="off">OFF</button>
            <button class="power-opt ${wifiOn ? 'on-active' : ''}" type="button" data-wifi-set="on">ON</button>
          </div>
        </div>
      `
      : `
        <div class="strip-bar" style="height:6.6cqh;" data-action="dash-toggle-wifi-expand">
          ${dashWifiLeft}
          <span style="display:inline-flex;align-items:center;gap:0.7cqw;color:${wifiOn ? 'var(--green-text)' : '#6e7178'};font-weight:600;">
            ${wifiOn ? 'ON' : 'OFF'} <span style="color:#55585f;font-size:1.5cqw;">›</span>
          </span>
        </div>
      `;

    return `
      <div class="split-layout">
        <div class="col-64">
          <div style="display:flex;flex-direction:column;flex:1;min-height:0;">
            <div class="dash-task-tab">FLIGHT TASK LIST</div>
            <div class="ex-card" style="flex:1;border-top-left-radius:0;">
              ${renderScrollBox('dash-tasks', tasksHtml)}
            </div>
          </div>
          <div class="dash-seat-panel">
            <span class="field-caption">SEAT CONTROLS</span>
            <div class="seat-input-row">
              <div class="ex-input" role="textbox" aria-readonly="true" data-seat-text="dashboard" data-open-kbd="seat:dashboard">${escHtml(d.seatInput)}</div>
              <button class="fuselage-btn" type="button" data-open-seat-picker="dashboard">${svgFuselage()}</button>
            </div>
            <div class="dash-tiles-row">
              ${tiles.map((t) => `
                <button class="dash-tile-btn ${hasSeat ? '' : 'disabled'}" type="button" data-dash-tile="${t.id}">
                  <span class="dash-tile-icon" style="font-size:1.9cqw;">${t.icon}</span>
                  <span class="dash-tile-label">${t.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="col-36">
          <div class="ex-card" style="flex:1;">
            <div class="ex-card-header"><span>NOTIFICATIONS</span></div>
            ${renderScrollBox('dash-notif', warnRows)}
          </div>
          ${dashAvodBar}
          ${dashWifiBar}
          <button class="ex-btn btn-blue" style="width:100%;height:5.3cqh;" type="button" data-action="dash-go-messages">
            <span>💬</span><span>CMI TO SEAT MESSAGES</span>
          </button>
          <button class="ex-btn btn-blue" style="width:100%;height:5.3cqh;" type="button" data-action="dash-close-flight">
            <span>✈</span><span>CLOSE FLIGHT</span>
          </button>
        </div>
      </div>
    `;
  }

  // ==================== 8. 全局模态弹窗渲染 ====================
  function renderModal() {
    const m = state.modal;
    if (!m) return '';

    if (m.type === 'languages') {
      const rows = LANGUAGES.map((l) => {
        const checked = m.tempCodes.includes(l.code);
        return `
          <div class="ex-row" data-lang-toggle="${l.code}">
            <span class="ex-row-title">${escHtml(l.name)}</span>
            <span class="ex-checkbox ${checked ? 'checked' : ''}">${checked ? '✓' : ''}</span>
          </div>
        `;
      }).join('');
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:27.5cqw;height:66cqh;">
            <div class="ex-modal-header">SELECT LANGUAGE(S)</div>
            <div class="ex-modal-body" style="padding:1.6cqh 1.8cqw;">
              <div class="ex-card" style="flex:1;">${renderScrollBox('modal-langs', rows)}</div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-blue" type="button" data-action="lang-modal-ok">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'maint') {
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:22.5cqw;">
            <div class="ex-modal-header">SELECT A MAINTENANCE APP</div>
            <div class="ex-modal-body" style="gap:1.3cqh;padding:2.0cqh 2.2cqw;">
              <button class="ex-btn btn-blue" style="width:100%;" type="button" data-maint-app="IFE MAINT">IFE MAINT</button>
              <button class="ex-btn btn-blue" style="width:100%;" type="button" data-maint-app="CONNECTIVITY MAINT">CONNECTIVITY MAINT</button>
              <button class="ex-btn btn-grey" style="width:100%;" type="button" data-action="modal-close">CLOSE</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'maintDetail') {
      const isIf = m.appName === 'IFE MAINT';
      const body = isIf
        ? `CMT SW Version: eX3-A330-MU-7.4.2<br/>Content Server 1 & 2: ONLINE<br/>LIB UNIT 1 & 2: READY<br/>Active Faults: ${state.system.printerFault ? 'Printer 1 Comm Timeout' : 'None'}`
        : `Modem Type: Ku-Band Satellite GCS<br/>Com Link: ${state.connectivity.comLinkConnected ? 'CONNECTED (-54 dBm)' : 'DISCONNECTED'}<br/>WAPs 1–6: ${state.connectivity.wifiOn ? 'OPERATIONAL' : 'DISABLED'}`;
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:36cqw;">
            <div class="ex-modal-header">${escHtml(m.appName)}</div>
            <div class="ex-modal-body" style="font-size:1.38cqw;color:#46494f;line-height:1.55;">
              <div>${body}</div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-blue" type="button" data-action="modal-close">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'help') {
      const doc = HELP_CONTENT[m.topic] || HELP_CONTENT.pa;
      const bodyHtml = `<div style="padding:1.4cqh 1.4cqw;display:flex;flex-direction:column;gap:1.2cqh;font-size:1.32cqw;color:#46494f;line-height:1.45;">
        ${doc.paragraphs.map((p) => `<p style="margin:0;">${p}</p>`).join('')}
      </div>`;
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:58cqw;height:70cqh;">
            <div class="ex-modal-header">${escHtml(doc.title)}</div>
            <div class="ex-modal-body" style="padding:1.6cqh 1.8cqw;">
              <div class="ex-card" style="flex:1;">${renderScrollBox('modal-help', bodyHtml)}</div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-blue" type="button" data-action="modal-close">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'seatPicker') {
      const selected = m.selected || [];
      const rowsHtml = CABIN_ROWS.map((r) => {
        const isCompact = r.cabin === 'EC';
        return `
          <div class="seat-grid-row">
            ${r.groups.map((grp, gIdx) => `
              ${gIdx > 0 ? `<div class="${isCompact ? 'aisle-gap-mid' : 'aisle-gap-wide'}"></div>` : ''}
              ${grp.map((seatId) => {
                if (!seatId) return `<div class="seat-spacer ${isCompact ? '' : 'biz'}"></div>`;
                const isSel = selected.includes(seatId);
                return `<button class="seat-tile ${isCompact ? 'compact' : ''} ${isSel ? 'selected' : ''}" type="button" data-picker-seat="${seatId}">${seatId}</button>`;
              }).join('')}
            `).join('')}
          </div>
        `;
      }).join('');

      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:94cqw;height:90cqh;padding:1.2cqh 1.6cqw;gap:1.0cqh;">
            <div class="cabin-scroll-toolbar" style="margin-bottom:0;">
              <button class="quad-scroll-btn" type="button" data-picker-scroll="top">${svgScrollbarArrows('top')}</button>
              <button class="quad-scroll-btn" type="button" data-picker-scroll="up">${svgScrollbarArrows('up')}</button>
              <button class="quad-scroll-btn" type="button" data-picker-scroll="down">${svgScrollbarArrows('down')}</button>
              <button class="quad-scroll-btn" type="button" data-picker-scroll="bottom">${svgScrollbarArrows('bottom')}</button>
            </div>
            <div class="ex-card" style="flex:1;">
              <div class="ex-scroll-body" data-scroll-id="seat-picker-grid" style="padding:1.4cqh 1.2cqw;display:flex;flex-direction:column;gap:1.1cqh;">
                ${rowsHtml}
              </div>
            </div>
            <div style="display:flex;align-items:center;height:4.8cqh;border:1px solid #aeb1b7;background:#eaebed;">
              <div style="flex:1;padding:0 1.0cqw;font-size:1.38cqw;color:#46494f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(selected.join(', '))}</div>
              <button class="btn-grey" style="width:3.8cqw;height:100%;border-radius:0;border:0;border-left:1px solid #9ea1a7;" type="button" data-action="picker-clear">✕</button>
            </div>
            <div style="display:flex;justify-content:center;gap:1.4cqw;">
              <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
              <button class="ex-btn btn-blue" type="button" data-action="picker-ok">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'confirmReset') {
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:45cqw;overflow:visible;">
            <div class="ex-modal-header">CONFIRM RESET</div>
            <div class="ex-modal-body" style="padding:1.8cqh 2.0cqw;overflow:visible;">
              <div class="ex-card" style="overflow:visible;">
                <div style="height:4.2cqh;background:#e4e6e9;border-bottom:1px solid #c6c8cc;display:grid;grid-template-columns:24% 36% 40%;align-items:center;padding:0 1.1cqw;font-size:1.15cqw;color:#6d7076;">
                  <span>SEAT</span><span>AFFECTED SEATS</span><span>RESET TYPE</span>
                </div>
                <div style="min-height:19cqh;background:#fafafa;overflow:visible;">
                  <div class="ex-row selected" style="min-height:6.6cqh;display:grid;grid-template-columns:24% 36% 40%;align-items:center;overflow:visible;">
                    <span>${escHtml(m.seat)}</span>
                    <span>${escHtml(m.seat)}</span>
                    <div class="dropdown-wrap">
                      <button class="dropdown-trigger" style="height:4.4cqh;" type="button" data-action="reset-toggle-type">
                        <span>${escHtml(m.resetType)}</span>
                        <span style="font-size:1.05cqw;line-height:0.85;">▲<br/>▼</span>
                      </button>
                      ${m.dropdownOpen ? `
                        <div class="dropdown-menu downward">
                          <button class="dropdown-item" type="button" data-reset-set-type="QUICK">QUICK</button>
                          <button class="dropdown-item" type="button" data-reset-set-type="FULL">FULL</button>
                          ${isBusinessClassSeat(m.seat) ? '<button class="dropdown-item" type="button" data-reset-set-type="HANDSET">HANDSET</button>' : ''}
                        </div>
                      ` : ''}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
              <button class="ex-btn btn-blue" type="button" data-action="reset-confirm-ok">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'alert') {
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:45cqw;">
            <div class="ex-modal-header">${escHtml(m.title)}</div>
            <div class="ex-modal-body" style="align-items:center;text-align:center;padding:3.0cqh 2.4cqw;font-size:1.45cqw;color:#3d4045;">
              ${escHtml(m.message)}
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-blue" type="button" data-action="modal-close">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'editCustomMsg' || m.type === 'newCrewLog') {
      const isCrew = m.type === 'newCrewLog';
      const title = isCrew ? 'NEW CREW LOG MESSAGE' : 'EDIT CUSTOM MESSAGE';
      const confirmLabel = isCrew ? 'DONE' : 'OK';
      const hasTxt = Boolean(m.text.trim());
      return `
        <div class="ex-modal-overlay" style="flex-direction:column;justify-content:space-between;padding-top:3.5cqh;">
          <div class="ex-modal" style="width:49cqw;">
            <div class="ex-modal-header">${title}</div>
            <div class="ex-modal-body" style="padding:1.6cqh 1.8cqw;gap:1.5cqh;">
              <div class="ex-card" style="height:23cqh;">
                <div style="flex:1;padding:1.0cqh 1.1cqw;background:#ffffff;font-size:1.45cqw;color:#3a3d42;white-space:pre-wrap;overflow-y:auto;">${escHtml(m.text)}<span style="display:inline-block;width:1.5px;height:2.1cqh;background:#444;vertical-align:middle;"></span></div>
              </div>
              <div style="display:flex;justify-content:center;gap:1.6cqw;">
                <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
                <button class="ex-btn btn-blue ${hasTxt ? '' : 'disabled'}" type="button" data-action="text-modal-done">${confirmLabel}</button>
              </div>
            </div>
          </div>
          ${renderKeyboard(state.preflight.capsLock, true, true)}
        </div>
      `;
    }

    if (m.type === 'kbdInput') {
      return `
        <div class="ex-modal-overlay" style="flex-direction:column;justify-content:space-between;padding-top:6cqh;">
          <div class="ex-modal" style="width:46cqw;">
            <div class="ex-modal-header">${escHtml(m.title)}</div>
            <div class="ex-modal-body" style="padding:2.0cqh 2.2cqw;gap:2.0cqh;">
              <div style="display:flex;align-items:stretch;height:5.4cqh;border:1px solid #aeb1b7;background:#ffffff;">
                <div style="flex:1;display:flex;align-items:center;padding:0 1.0cqw;font-size:1.55cqw;color:#333;overflow:hidden;white-space:nowrap;">
                  <span>${escHtml(m.text)}</span><span style="display:inline-block;width:1.5px;height:2.4cqh;background:#444;margin-left:1px;flex-shrink:0;"></span>
                </div>
                <button class="btn-grey ${m.text ? '' : 'disabled'}" style="width:3.4cqw;height:100%;border-radius:0;border:0;border-left:1px solid #c5c8cd;" type="button" data-action="kbd-clear">✕</button>
              </div>
              <div style="display:flex;justify-content:center;gap:1.6cqw;">
                <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
                <button class="ex-btn btn-blue" type="button" data-action="kbd-ok">OK</button>
              </div>
            </div>
          </div>
          ${renderKeyboard(m.uppercase, !m.isSeat, true)}
        </div>
      `;
    }

    if (m.type === 'openFlightProgress') {
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:39cqw;">
            <div class="ex-modal-header">OPEN FLIGHT</div>
            <div class="ex-modal-body" style="align-items:center;text-align:center;padding:3.2cqh 2.4cqw;gap:1.8cqh;">
              <div style="font-size:1.45cqw;color:#46494f;">Flight Open in progress... Please wait.</div>
              <div style="font-size:1.55cqw;font-weight:600;color:#3d4045;">${escHtml(m.flightNo)} ${escHtml(m.origin)} - ${escHtml(m.dest)}</div>
              <div style="font-size:2.7cqw;font-weight:500;color:#4a4d54;font-variant-numeric:tabular-nums;">0:0${state.preflight.openingSeconds}</div>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'previewMedia') {
      const innerPreview = m.hasPreviewImg
        ? `<img class="ex-preview-img" src="${m.imgSrc || './assets/video-pa-preview.jpg?v=20261222a'}" alt="${escHtml(m.title)}" draggable="false" />`
        : `<div class="ex-preview-placeholder"><span class="ex-preview-spin">⟳</span></div>`;
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:66cqw;">
            <div class="ex-modal-header">Preview</div>
            <div class="ex-modal-body" style="padding:1.4cqh 1.8cqw;gap:1.4cqh;align-items:center;">
              <div style="font-size:1.65cqw;font-weight:500;color:#3d4045;">${escHtml(m.title)}</div>
              <div class="ex-preview-stage">${innerPreview}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:1.4cqw;width:100%;">
                <div style="display:flex;align-items:center;gap:0.6cqw;">
                  <button class="ex-btn btn-grey" style="height:5.2cqh;min-width:4.4cqw;" type="button" data-action="preview-seek">◀◀</button>
                  <button class="ex-btn btn-grey" style="height:5.2cqh;min-width:7.4cqw;" type="button" data-action="preview-seek">▶</button>
                  <button class="ex-btn btn-grey" style="height:5.2cqh;min-width:4.4cqw;" type="button" data-action="preview-seek">▶▶</button>
                </div>
                <div style="width:48%;min-width:0;">${renderVolumeBar('ct', state.pa.ctVol, `CT VOLUME (${state.pa.ctVol}%)`)}</div>
              </div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-grey" style="height:4.8cqh;min-width:7.5cqw;" type="button" data-action="modal-close">CLOSE</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'selectZone') {
      const canOk = Boolean(m.zones && (m.zones.BC || m.zones.EC));
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:32cqw;">
            <div class="ex-modal-header">SELECT ZONE</div>
            <div class="ex-modal-body" style="padding:1.6cqh 2.0cqw;gap:1.2cqh;">
              <div style="text-align:center;font-size:1.45cqw;color:#3d4045;">${escHtml(m.title)}</div>
              <div class="ex-card">
                <div class="ex-row" data-modal-zone="BC">
                  <span class="ex-row-title">Business</span>
                  <span class="ex-checkbox ${m.zones.BC ? 'checked' : ''}">${m.zones.BC ? '✓' : ''}</span>
                </div>
                <div class="ex-row" data-modal-zone="EC">
                  <span class="ex-row-title">Economy</span>
                  <span class="ex-checkbox ${m.zones.EC ? 'checked' : ''}">${m.zones.EC ? '✓' : ''}</span>
                </div>
              </div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
              <button class="ex-btn btn-blue ${canOk ? '' : 'disabled'}" type="button" data-action="videopa-assign-ok">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'assignOverhead') {
      const canOk = Boolean(m.zones && m.zones.EC);
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:34cqw;">
            <div class="ex-modal-header">SELECT A ZONE</div>
            <div class="ex-modal-body" style="padding:1.4cqh 1.8cqw;gap:1.2cqh;">
              <div style="font-size:1.45cqw;font-weight:700;color:#3d4045;">${escHtml(m.title)}</div>
              <div class="ex-card" style="min-height:18cqh;background:#fff;">
                <div class="ex-row" data-modal-zone="EC">
                  <span class="ex-row-title">Economy</span>
                  <span class="ex-checkbox ${m.zones && m.zones.EC ? 'checked' : ''}">${m.zones && m.zones.EC ? '✓' : ''}</span>
                </div>
              </div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
              <button class="ex-btn btn-blue ${canOk ? '' : 'disabled'}" type="button" data-action="overhead-assign-ok">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'mediaSearch') {
      const q = (m.query || '').trim().toLowerCase();
      const filtered = MEDIA_CATALOG.filter((item) => !q || item.title.toLowerCase().includes(q));
      const rowsHtml = filtered.length
        ? filtered.map((item) => {
            const isSel = m.selectedTitle === item.title;
            const icon = item.kind === 'audio' ? '♪' : '▤';
            return `
              <div class="ex-row ${isSel ? 'selected' : ''}" data-search-pick="${escHtml(item.title)}">
                <span class="ex-row-title"><span style="color:#6d7076;margin-right:0.6cqw;">${icon}</span>${escHtml(item.title)}</span>
              </div>
            `;
          }).join('')
        : '<div class="empty-placeholder">NO MATCHING MEDIA</div>';
      const canDone = Boolean((m.selectedTitle || m.query || '').trim());
      return `
        <div class="ex-modal-overlay" style="flex-direction:column;justify-content:space-between;padding-top:2.8cqh;">
          <div class="ex-modal" style="width:49cqw;">
            <div class="ex-modal-header">SEARCH</div>
            <div class="ex-modal-body" style="padding:1.2cqh 1.6cqw;gap:1.0cqh;">
              <div style="display:flex;align-items:stretch;height:4.6cqh;border:1px solid #aeb1b7;background:#ffffff;">
                <div style="flex:1;display:flex;align-items:center;padding:0 0.9cqw;font-size:1.42cqw;color:#333;overflow:hidden;white-space:nowrap;">
                  <span>${escHtml(m.query)}</span><span style="display:inline-block;width:1.5px;height:2.1cqh;background:#444;margin-left:1px;flex-shrink:0;"></span>
                </div>
                <button class="btn-grey ${m.query ? '' : 'disabled'}" style="width:3.2cqw;height:100%;border-radius:0;border:0;border-left:1px solid #c5c8cd;" type="button" data-action="search-clear">✕</button>
              </div>
              <div class="ex-card ex-search-list">${renderScrollBox('modal-media-search', rowsHtml)}</div>
              <div style="display:flex;justify-content:center;gap:1.6cqw;">
                <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
                <button class="ex-btn btn-blue ${canDone ? '' : 'disabled'}" type="button" data-action="search-modal-done">DONE</button>
              </div>
            </div>
          </div>
          ${renderKeyboard(m.uppercase, true, true)}
        </div>
      `;
    }

    if (m.type === 'selectMediaLang') {
      const langNames = ['Mandarin', 'English', 'Cantonese', 'Japanese', 'Korean'];
      const rows = langNames.map((name) => {
        const isSel = m.selectedLang === name;
        return `
          <div class="ex-row ${isSel ? 'selected' : ''}" data-sm-lang="${escHtml(name)}">
            <span class="ex-row-title">${escHtml(name)}</span>
          </div>
        `;
      }).join('');
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:27.5cqw;height:52cqh;">
            <div class="ex-modal-header">SELECT A LANGUAGE</div>
            <div class="ex-modal-body" style="padding:1.4cqh 1.6cqw;">
              <div class="ex-card" style="flex:1;">${renderScrollBox('modal-sm-lang', rows)}</div>
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
              <button class="ex-btn btn-blue" type="button" data-action="sm-send-confirm">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'closeFlightConfirm') {
      return `
        <div class="ex-modal-overlay">
          <div class="ex-modal" style="width:42cqw;">
            <div class="ex-modal-header">CLOSE FLIGHT</div>
            <div class="ex-modal-body" style="align-items:center;text-align:center;padding:2.8cqh 2.4cqw;font-size:1.45cqw;color:#3d4045;">
              Are you sure you want to close flight ${escHtml(state.flight.number)} (${escHtml(state.flight.origin)} - ${escHtml(state.flight.dest)})?
            </div>
            <div class="ex-modal-footer">
              <button class="ex-btn btn-grey" type="button" data-action="modal-close">CANCEL</button>
              <button class="ex-btn btn-blue" type="button" data-action="confirm-close-flight">OK</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  // ==================== 屏幕主渲染与滚动条同步 ====================
  function syncScrollbarButtons() {
    document.querySelectorAll('.ex-scroll-body[data-scroll-id]').forEach((box) => {
      const id = box.getAttribute('data-scroll-id');
      const sb = document.querySelector(`.ex-scrollbar[data-sb-for="${id}"]`);
      if (!sb) return;
      const upBtn = sb.querySelector('.sb-up');
      const downBtn = sb.querySelector('.sb-down');
      const canUp = box.scrollTop > 2;
      const canDown = box.scrollTop + box.clientHeight < box.scrollHeight - 2;
      if (upBtn) upBtn.classList.toggle('disabled', !canUp);
      if (downBtn) downBtn.classList.toggle('disabled', !canDown);
    });
  }

  const savedScrollTops = {};

  function render() {
    // 保存当前滚动位置
    el.lcdScreen.querySelectorAll('.ex-scroll-body[data-scroll-id]').forEach((box) => {
      savedScrollTops[box.getAttribute('data-scroll-id')] = box.scrollTop;
    });

    let screenHtml = '';
    if (state.mode === 'login') {
      screenHtml = renderLoginScreen();
    } else if (state.mode === 'preflight') {
      screenHtml = `${renderPreflightScreen()}${renderModal()}`;
    } else {
      let mainHtml = '';
      if (state.mode === 'dashboard') {
        mainHtml = renderDashboard();
      } else if (state.mainTab === 'pa') {
        mainHtml = renderPA();
      } else if (state.mainTab === 'system') {
        mainHtml = renderSystem();
      } else if (state.mainTab === 'messages') {
        mainHtml = renderMessages();
      } else if (state.mainTab === 'seats') {
        mainHtml = renderSeats();
      } else if (state.mainTab === 'connectivity') {
        mainHtml = renderConnectivity();
      }

      screenHtml = `
        <div class="eX-screen-root">
          ${renderTopBar()}
          ${renderSubTabs()}
          <main class="ex-main">${mainHtml}</main>
          ${renderBottomNav()}
          ${renderModal()}
        </div>
      `;
    }

    el.lcdScreen.innerHTML = screenHtml;

    // 恢复滚动位置并绑定原生 scroll 事件同步箭头
    el.lcdScreen.querySelectorAll('.ex-scroll-body[data-scroll-id]').forEach((box) => {
      const id = box.getAttribute('data-scroll-id');
      if (savedScrollTops[id] !== undefined) {
        box.scrollTop = savedScrollTops[id];
      }
      box.addEventListener('scroll', syncScrollbarButtons);
    });
    syncScrollbarButtons();

    // 底部蓝色硬件指示灯同步（播放或故障/操作时亮起）
    if (el.bezelBlueLed) {
      const isLit = state.mode !== 'login';
      el.bezelBlueLed.classList.toggle('lit', isLit);
    }

    renderDrawer();
  }

  // ==================== 教员侧滑控制台抽屉渲染 ====================
  function renderSoundUI() {
    if (!el.btnSound) return;
    const dot = el.btnSound.querySelector('.pill-dot');
    if (dot) dot.classList.toggle('active', state.soundEnabled);
    if (el.btnSound.lastChild) {
      el.btnSound.lastChild.textContent = state.soundEnabled ? ' 音效: 开' : ' 音效: 关';
    }
  }

  function renderDrawer() {
    if (!el.drawer) return;

    if (el.quickNavGrid) {
      const navItems = [
        { label: '锁屏登录', key: 'login' },
        { label: '开航设置', key: 'preflight' },
        { label: '快捷仪表盘', key: 'dashboard' },
        { label: 'PA 广播', key: 'main:pa' },
        { label: 'SYSTEM 系统', key: 'main:system' },
        { label: 'MESSAGES 消息', key: 'main:messages' },
        { label: 'SEATS 座椅', key: 'main:seats' },
        { label: 'WI-FI 互联', key: 'main:connectivity' },
      ];
      el.quickNavGrid.innerHTML = navItems.map((item) => {
        const isAct = (item.key === state.mode) || (item.key === `main:${state.mainTab}` && state.mode === 'main');
        return `<button class="qnav-btn ${isAct ? 'active' : ''}" type="button" data-qnav="${item.key}">${item.label}</button>`;
      }).join('');
    }

    if (el.btnPreset515) el.btnPreset515.classList.toggle('active', state.flight.number === 'MU515');
    if (el.btnPreset516) el.btnPreset516.classList.toggle('active', state.flight.number === 'MU516');

    if (el.faultPrinter && el.badgeFaultPrinter) {
      el.faultPrinter.classList.toggle('fault-active', state.system.printerFault);
      el.badgeFaultPrinter.textContent = state.system.printerFault ? '故障' : '正常';
    }
    if (el.faultComlink && el.badgeFaultComlink) {
      const disconn = !state.connectivity.comLinkConnected;
      el.faultComlink.classList.toggle('fault-active', disconn);
      el.badgeFaultComlink.textContent = disconn ? '断开' : '正常';
    }
    if (el.faultPaxcall && el.badgeFaultPaxcall) {
      const hasCalls = state.seats.pssCalls.length > 0;
      el.faultPaxcall.classList.toggle('fault-active', hasCalls);
      el.badgeFaultPaxcall.textContent = hasCalls ? `${state.seats.pssCalls.length} 条` : '无';
    }

    if (el.actionLog) {
      el.actionLog.innerHTML = state.logs
        .map((l) => `<li><span class="log-time">${escHtml(l.time)}</span>${escHtml(l.msg)}</li>`)
        .join('');
    }
  }

  // ==================== 业务交互与动作分发 ====================
  function stopAllMedia() {
    state.pa.bgmPlaying = null;
    state.pa.audioPlaying = null;
    state.pa.videoPlaying = null;
  }

  function applyVolumeDelta(kind, delta, absPct = null) {
    const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
    if (kind === 'bgm') {
      state.pa.bgmVol = absPct !== null ? clamp(absPct) : clamp(state.pa.bgmVol + delta);
    } else if (kind === 'audio') {
      state.pa.audioVol = absPct !== null ? clamp(absPct) : clamp(state.pa.audioVol + delta);
    } else if (kind === 'video') {
      state.pa.videoVol = absPct !== null ? clamp(absPct) : clamp(state.pa.videoVol + delta);
    } else if (kind === 'seatVol') {
      state.seats.controlsValues.volume = absPct !== null ? clamp(absPct) : clamp(state.seats.controlsValues.volume + delta);
    } else if (kind === 'seatBright') {
      state.seats.controlsValues.brightness = absPct !== null ? clamp(absPct) : clamp(state.seats.controlsValues.brightness + delta);
    } else if (kind === 'ct') {
      state.pa.ctVol = absPct !== null ? clamp(absPct) : clamp(state.pa.ctVol + delta);
    }
  }

  function getActiveTextModalTarget() {
    if (state.modal && (state.modal.type === 'editCustomMsg' || state.modal.type === 'newCrewLog')) {
      return state.modal;
    }
    return null;
  }

  function commitKbdModal() {
    const m = state.modal;
    if (!m || m.type !== 'kbdInput') return;
    const val = m.text.trim();
    if (m.targetKey === 'smTitle') {
      state.seats.sendMediaTitle = val;
    } else if (m.targetKey === 'pbTitle') {
      state.seats.parentalTitle = val;
    } else if (m.targetKey.startsWith('seat:')) {
      setSeatTargetValue(m.targetKey.slice(5), val.toUpperCase());
    }
    state.modal = null;
  }

  function submitLoginPassword() {
    const ok = state.login.password.trim().toLowerCase() === 'cea330';
    state.login.password = '';
    if (ok) {
      state.login.error = '';
      state.mode = 'main';
      addLog('密码验证通过，进入主菜单');
      return;
    }
    state.login.error = 'INCORRECT PASSWORD';
  }

  function handleVirtualKey(key) {
    if (key === 'SHIFT') {
      if (state.modal && (state.modal.type === 'kbdInput' || state.modal.type === 'mediaSearch')) {
        state.modal.uppercase = !state.modal.uppercase;
      } else {
        state.preflight.capsLock = !state.preflight.capsLock;
      }
      render();
      return;
    }
    if (key === 'ALT' || key === 'GLOBE') {
      return;
    }

    // 0. 通用屏幕键盘输入弹窗（座位号 / 标题 / 媒体搜索）
    if (state.modal && state.modal.type === 'mediaSearch') {
      if (key === 'BACKSPACE') {
        state.modal.query = state.modal.query.slice(0, -1);
      } else if (key === 'ENTER') {
        const picked = (state.modal.selectedTitle || state.modal.query || '').trim();
        if (picked) {
          if (state.modal.targetKey === 'smTitle') state.seats.sendMediaTitle = picked;
          else if (state.modal.targetKey === 'pbTitle') state.seats.parentalTitle = picked;
          state.modal = null;
        }
      } else {
        state.modal.query += key;
      }
      render();
      return;
    }
    if (state.modal && state.modal.type === 'kbdInput') {
      if (key === 'BACKSPACE') {
        state.modal.text = state.modal.text.slice(0, -1);
      } else if (key === 'ENTER') {
        commitKbdModal();
      } else {
        state.modal.text += state.modal.isSeat ? key.toUpperCase() : key;
      }
      render();
      return;
    }

    // 1. 登录框输入（仅屏幕虚拟键盘，不接电脑物理键盘）
    if (state.mode === 'login') {
      if (key === 'ENTER') {
        if (state.login.password.length > 0) {
          submitLoginPassword();
          render();
        }
        return;
      }
      if (key === 'BACKSPACE') {
        state.login.password = state.login.password.slice(0, -1);
      } else {
        state.login.error = '';
        state.login.password += key;
      }
      render();
      return;
    }

    // 2. 自定义文本 / Crew Log 弹窗输入
    const txtModal = getActiveTextModalTarget();
    if (txtModal) {
      if (key === 'BACKSPACE') {
        txtModal.text = txtModal.text.slice(0, -1);
      } else if (key === 'ENTER') {
        txtModal.text += '\n';
      } else {
        txtModal.text += key;
      }
      render();
      return;
    }

    // 3. 开航设置输入
    if (state.mode === 'preflight' && state.preflight.tab === 'open') {
      const pf = state.preflight;
      const fld = pf.activeField;
      if (pf[fld] === '-------') pf[fld] = '';
      if (key === 'BACKSPACE') {
        pf[fld] = pf[fld].slice(0, -1);
      } else if (key !== 'ENTER' && key !== ' ') {
        const maxLen = fld === 'flightNo' ? 8 : 3;
        if (pf[fld].length < maxLen) {
          pf[fld] += key.toUpperCase();
        }
      }
      render();
    }
  }

  function startOpenFlight() {
    const pf = state.preflight;
    const fNo = pf.flightNo === '-------' ? '' : pf.flightNo.trim();
    const org = pf.origin.trim();
    const dst = pf.dest.trim();
    if (fNo.length < 2 || org.length < 3 || dst.length < 3) return;

    if (pf.openingTimer) clearInterval(pf.openingTimer);
    pf.openingSeconds = 0;
    state.modal = { type: 'openFlightProgress', flightNo: fNo, origin: org, dest: dst };
    addLog(`正在开航：${fNo} (${org} → ${dst})`);
    render();

    pf.openingTimer = setInterval(() => {
      pf.openingSeconds += 1;
      if (pf.openingSeconds >= 3) {
        clearInterval(pf.openingTimer);
        pf.openingTimer = null;
        const matched = PRESET_ROUTES.find((r) => r.flight === fNo && r.origin === org && r.dest === dst);
        state.flight = {
          number: fNo,
          origin: org,
          dest: dst,
          depTime: matched ? matched.depTime : nowHHMM(),
          arrTime: matched ? matched.arrTime : '11:30',
          alt: matched ? matched.alt : '3ft',
          rem: matched ? matched.rem : '-00:00',
          progressPct: matched && matched.alt !== '3ft' ? 58 : 98,
        };
        state.connectivity.paxPeds = matched ? matched.paxPeds : 5;
        state.modal = null;
        state.mode = 'main';
        state.mainTab = 'pa';
        state.subTab.pa = 'boarding';
        addLog(`开航完成：${fNo} ${org}-${dst}`);
      }
      render();
    }, 1000);
  }

  function setSeatTargetValue(targetKey, val) {
    if (targetKey === 'messages') state.messages.seatInput = val;
    else if (targetKey === 'reset') state.seats.resetInput = val;
    else if (targetKey === 'sendMedia') state.seats.sendMediaSeat = val;
    else if (targetKey === 'parental') state.seats.parentalSeat = val;
    else if (targetKey === 'controls') state.seats.controlsSeat = val;
    else if (targetKey === 'dashboard') state.dashboard.seatInput = val;
  }

  function getSeatTargetValue(targetKey) {
    if (targetKey === 'messages') return state.messages.seatInput;
    if (targetKey === 'reset') return state.seats.resetInput;
    if (targetKey === 'sendMedia') return state.seats.sendMediaSeat;
    if (targetKey === 'parental') return state.seats.parentalSeat;
    if (targetKey === 'controls') return state.seats.controlsSeat;
    if (targetKey === 'dashboard') return state.dashboard.seatInput;
    return '';
  }

  function clearTransientSelection() {
    let changed = false;
    const clr = (obj, key, emptyVal = null) => {
      if (obj[key] !== emptyVal) {
        obj[key] = emptyVal;
        changed = true;
      }
    };
    if (state.mode === 'dashboard') {
      clr(state.dashboard, 'selectedTaskIdx', null);
      clr(state.dashboard, 'avodExpanded', false);
      clr(state.dashboard, 'wifiExpanded', false);
    } else if (state.mode === 'main') {
      if (state.mainTab === 'pa') {
        const sub = state.subTab.pa;
        if (sub === 'boarding') clr(state.pa, 'bgmSelected', null);
        else if (sub === 'audio') {
          clr(state.pa, 'audioSelected', null);
          clr(state.pa, 'audioQueueSelected', null);
        } else if (sub === 'video') {
          clr(state.pa, 'videoSelected', null);
          clr(state.pa, 'videoSpeakerExpanded', false);
        } else if (sub === 'overhead') {
          clr(state.pa, 'overheadSelected', null);
        }
      } else if (state.mainTab === 'system') {
        const sub = state.subTab.system;
        if (sub === 'monitor') {
          clr(state.system, 'monitorsExpanded', false);
          clr(state.system, 'monitorSelectedIdx', null);
        }
        else if (sub === 'service') {
          clr(state.system, 'servicesSelected', null);
          clr(state.system, 'ifeAvodExpanded', false);
        } else if (sub === 'ped') {
          clr(state.system, 'pedSelectedSeat', null);
        }
      } else if (state.mainTab === 'messages') {
        if (state.subTab.messages === 'passenger') {
          clr(state.messages, 'selectedIdx', null);
          clr(state.messages, 'historySelectedIdx', null);
        }
      } else if (state.mainTab === 'seats') {
        const sub = state.subTab.seats;
        if (sub === 'parental') clr(state.seats, 'parentalDropdownOpen', false);
        else if (sub === 'controls') {
          clr(state.seats, 'controlsSelected', null);
          clearSeatControlAck();
        }
      }
    }
    return changed;
  }

  let seatControlAckTimer = null;
  function clearSeatControlAck() {
    if (seatControlAckTimer) {
      clearTimeout(seatControlAckTimer);
      seatControlAckTimer = null;
    }
    state.seats.controlsAckAct = null;
  }

  // 全局点击事件委托（屏幕内所有可交互按钮）
  el.lcdScreen.addEventListener('click', (e) => {
    const target = e.target;

    // 登录页只保留虚拟键盘与 LOGIN / CANCEL / 清除，避免顶栏、Help、Quick Dashboard 绕过口令
    if (state.mode === 'login') {
      const kb = target.closest('[data-kb-key]');
      const loginAct = target.closest('[data-action="login-clear"], [data-action="login-cancel"], [data-action="login-submit"]');
      if (!kb && !loginAct) return;
    }

    // 滚动箭头
    const scrollBtn = target.closest('[data-scroll-dir]');
    if (scrollBtn) {
      if (scrollBtn.classList.contains('disabled')) return;
      playTouchBeep();
      const box = el.lcdScreen.querySelector(`.ex-scroll-body[data-scroll-id="${scrollBtn.dataset.scrollTarget}"]`);
      if (box) {
        const delta = scrollBtn.dataset.scrollDir === 'up' ? -130 : 130;
        box.scrollBy({ top: delta, behavior: 'smooth' });
      }
      return;
    }

    // 选座弹窗 4 翻页键
    const pickerScroll = target.closest('[data-picker-scroll]');
    if (pickerScroll) {
      playTouchBeep();
      const box = el.lcdScreen.querySelector('.ex-scroll-body[data-scroll-id="seat-picker-grid"]');
      if (box) {
        const dir = pickerScroll.dataset.pickerScroll;
        if (dir === 'top') box.scrollTop = 0;
        else if (dir === 'bottom') box.scrollTop = box.scrollHeight;
        else box.scrollBy({ top: dir === 'up' ? -180 : 180, behavior: 'smooth' });
      }
      return;
    }

    // 音量滑条点击
    const track = target.closest('[data-vol-track]');
    if (track) {
      playTouchBeep();
      const rect = track.getBoundingClientRect();
      const pct = Math.round((((e.clientX - rect.left) / Math.max(1, rect.width)) * 100) / 10) * 10;
      applyVolumeDelta(track.dataset.volTrack, 0, pct);
      render();
      return;
    }

    const volStep = target.closest('[data-vol-step]');
    if (volStep) {
      playTouchBeep();
      applyVolumeDelta(volStep.dataset.volKind, Number(volStep.dataset.volStep));
      render();
      return;
    }

    // 虚拟键盘
    const kb = target.closest('[data-kb-key]');
    if (kb) {
      playTouchBeep();
      handleVirtualKey(kb.dataset.kbKey);
      return;
    }

    // 顶部主导航 / 子导航
    const mainTabBtn = target.closest('[data-maintab]');
    if (mainTabBtn) {
      playTouchBeep();
      state.mode = 'main';
      state.mainTab = mainTabBtn.dataset.maintab;
      render();
      return;
    }

    const subTabBtn = target.closest('[data-subtab]');
    if (subTabBtn) {
      playTouchBeep();
      state.subTab[state.mainTab] = subTabBtn.dataset.subtab;
      render();
      return;
    }

    // 开航页签与焦点
    const pfTab = target.closest('[data-pf-tab]');
    if (pfTab) {
      playTouchBeep();
      state.preflight.tab = pfTab.dataset.pfTab;
      render();
      return;
    }
    const pfField = target.closest('[data-pf-field]');
    if (pfField) {
      playTouchBeep();
      state.preflight.activeField = pfField.dataset.pfField;
      render();
      return;
    }
    const presetRow = target.closest('[data-preset-route]');
    if (presetRow && !target.closest('[data-action]')) {
      playTouchBeep();
      const idx = Number(presetRow.dataset.presetRoute);
      state.preflight.selectedRouteIdx = state.preflight.selectedRouteIdx === idx ? null : idx;
      render();
      return;
    }

    // BGM 交互
    const bgmSel = target.closest('[data-bgm-select]');
    if (bgmSel && !target.closest('[data-action]')) {
      playTouchBeep();
      state.pa.bgmSelected = bgmSel.dataset.bgmSelect;
      render();
      return;
    }

    // AUDIO PA 交互
    const audSel = target.closest('[data-audio-select]');
    if (audSel && !target.closest('[data-action]')) {
      playTouchBeep();
      state.pa.audioSelected = audSel.dataset.audioSelect;
      render();
      return;
    }
    const qSel = target.closest('[data-queue-select]');
    if (qSel && !target.closest('[data-action]')) {
      playTouchBeep();
      state.pa.audioQueueSelected = Number(qSel.dataset.queueSelect);
      render();
      return;
    }
    const langTog = target.closest('[data-lang-toggle]');
    if (langTog && state.modal && state.modal.type === 'languages') {
      playTouchBeep();
      const code = langTog.dataset.langToggle;
      const arr = state.modal.tempCodes;
      const i = arr.indexOf(code);
      if (i >= 0) arr.splice(i, 1);
      else arr.push(code);
      render();
      return;
    }

    // VIDEO PA & OVERHEAD VIDEO
    const vpSel = target.closest('[data-videopa-select]');
    if (vpSel && !target.closest('[data-action]')) {
      playTouchBeep();
      state.pa.videoSelected = vpSel.dataset.videopaSelect;
      render();
      return;
    }
    const ovSel = target.closest('[data-overhead-select]');
    if (ovSel && !target.closest('[data-action]')) {
      playTouchBeep();
      state.pa.overheadSelected = ovSel.dataset.overheadSelect;
      render();
      return;
    }
    const spkSet = target.closest('[data-speaker-set]');
    if (spkSet) {
      playTouchBeep();
      state.pa.videoSpeakerOn = spkSet.dataset.speakerSet === 'on';
      state.pa.videoSpeakerExpanded = false;
      render();
      return;
    }

    // SYSTEM -> MONITOR CONTROL
    const monMaster = target.closest('[data-monitors-master]');
    if (monMaster) {
      playTouchBeep();
      const on = monMaster.dataset.monitorsMaster === 'on';
      state.system.monitorsMaster = on;
      state.system.monitors = state.system.monitors.map((_, i) => {
        const isDis = Boolean(state.system.disabledMonitors && state.system.disabledMonitors[i]);
        const isBroken = Boolean(state.system.brokenMonitors && state.system.brokenMonitors[i]);
        return (isDis || isBroken) ? 'disabled' : (on ? 'on' : 'off');
      });
      state.system.monitorsExpanded = false;
      state.system.monitorSelectedIdx = null;
      addLog(`全舱头顶屏幕总开关设为 ${on ? 'ON' : 'OFF'}`);
      render();
      return;
    }
    const monSet = target.closest('[data-monitor-set]');
    if (monSet) {
      playTouchBeep();
      const [idxStr, val] = monSet.dataset.monitorSet.split(':');
      const idx = Number(idxStr);
      if (val === 'disable') {
        state.system.disabledMonitors[idx] = true;
        state.system.monitors[idx] = 'disabled';
        addLog(`头顶屏幕 #${idx + 1} 设为 DISABLED`);
      } else if (val === 'enable') {
        state.system.disabledMonitors[idx] = false;
        state.system.brokenMonitors[idx] = false;
        state.system.monitors[idx] = state.system.monitorsMaster ? 'on' : 'off';
        addLog(`头顶屏幕 #${idx + 1} 解除 DISABLED -> ${state.system.monitors[idx].toUpperCase()}`);
      } else if (val === 'on') {
        const isDis = Boolean(state.system.disabledMonitors && state.system.disabledMonitors[idx]);
        state.system.monitors[idx] = isDis ? 'disabled' : 'on';
        addLog(`头顶屏幕 #${idx + 1} 设为 ON${isDis ? ' (DISABLED)' : ''}`);
      } else {
        state.system.monitors[idx] = 'off';
        addLog(`头顶屏幕 #${idx + 1} 设为 OFF`);
      }
      state.system.monitorSelectedIdx = null;
      render();
      return;
    }
    const monTile = target.closest('[data-monitor-idx]');
    if (monTile) {
      const idx = Number(monTile.dataset.monitorIdx);
      playTouchBeep();
      state.system.monitorSelectedIdx = state.system.monitorSelectedIdx === idx ? null : idx;
      render();
      return;
    }
    const monPage = target.closest('[data-mon-page]');
    if (monPage) {
      playTouchBeep();
      state.system.monitorsScrollPage = Number(monPage.dataset.monPage);
      state.system.monitorSelectedIdx = null;
      render();
      return;
    }

    // SYSTEM -> SERVICE CONTROL（按钮优先于整行选中判定）
    const svcPow = target.closest('[data-service-power]');
    if (svcPow) {
      playTouchBeep();
      const [id, val] = svcPow.dataset.servicePower.split(':');
      state.system.services[id].on = val === 'on';
      addLog(`服务 ${id.toUpperCase()} 设为 ${val.toUpperCase()}`);
      render();
      return;
    }
    const svcAssign = target.closest('[data-service-assign]');
    if (svcAssign) {
      playTouchBeep();
      const st = state.system.services[svcAssign.dataset.serviceAssign];
      const combo = st.zones.join(',');
      st.zones = combo === 'BC,EC' ? ['BC'] : combo === 'BC' ? ['EC'] : ['BC', 'EC'];
      render();
      return;
    }
    const svcBlock = target.closest('[data-service-block]');
    if (svcBlock) {
      playTouchBeep();
      const svcId = svcBlock.dataset.serviceBlock;
      const svcObj = SERVICE_ITEMS.find((x) => x.id === svcId);
      const svcName = svcObj ? svcObj.name : svcId;
      const existingSeats = state.system.blockedServiceSeats
        .filter((b) => b.serviceId === svcId || b.service === svcName)
        .map((b) => b.seat);
      state.modal = { type: 'seatPicker', targetKey: `serviceBlock:${svcId}`, selected: [...existingSeats] };
      render();
      return;
    }
    const svcSel = target.closest('[data-service-select]');
    if (svcSel) {
      if (target.closest('.power-toggle')) return;
      playTouchBeep();
      state.system.servicesSelected = svcSel.dataset.serviceSelect;
      render();
      return;
    }
    const unbSvc = target.closest('[data-unblock-svc]');
    if (unbSvc) {
      playTouchBeep();
      state.system.blockedServiceSeats.splice(Number(unbSvc.dataset.unblockSvc), 1);
      render();
      return;
    }
    const avodSet = target.closest('[data-avod-set]');
    if (avodSet) {
      playTouchBeep();
      state.system.ifeAvodOn = avodSet.dataset.avodSet === 'on';
      state.system.ifeAvodExpanded = false;
      state.dashboard.avodExpanded = false;
      addLog(`IFE AVOD 设为 ${state.system.ifeAvodOn ? 'ON' : 'OFF'}`);
      render();
      return;
    }

    // SYSTEM -> PED POWER
    const pedSeat = target.closest('[data-ped-seat]');
    if (pedSeat) {
      playTouchBeep();
      state.system.pedSelectedSeat = pedSeat.dataset.pedSeat;
      render();
      return;
    }
    const pedToggle = target.closest('[data-ped-toggle]');
    if (pedToggle) {
      playTouchBeep();
      const seatId = pedToggle.dataset.pedToggle;
      const cur = state.system.pedStates[seatId] || 'enabled';
      const next = cur === 'disabled' ? 'enabled' : 'disabled';
      state.system.pedStates[seatId] = next;
      state.system.pedSelectedSeat = null;
      addLog(`PED Power ${seatId} -> ${next.toUpperCase()}`);
      render();
      return;
    }
    const pedScroll = target.closest('[data-ped-scroll]');
    if (pedScroll) {
      playTouchBeep();
      const dir = pedScroll.dataset.pedScroll;
      const maxIdx = Math.max(0, CABIN_ROWS.length - 6);
      if (dir === 'top') state.system.pedScrollIdx = 0;
      else if (dir === 'bottom') state.system.pedScrollIdx = maxIdx;
      else if (dir === 'up') state.system.pedScrollIdx = Math.max(0, state.system.pedScrollIdx - 4);
      else if (dir === 'down') state.system.pedScrollIdx = Math.min(maxIdx, state.system.pedScrollIdx + 4);
      state.system.pedSelectedSeat = null;
      render();
      return;
    }

    // MESSAGES
    const msgMode = target.closest('[data-msg-mode]');
    if (msgMode) {
      playTouchBeep();
      state.messages.targetMode = msgMode.dataset.msgMode;
      render();
      return;
    }
    const msgZone = target.closest('[data-msg-zone]');
    if (msgZone) {
      playTouchBeep();
      const z = msgZone.dataset.msgZone;
      state.messages.zones[z] = !state.messages.zones[z];
      render();
      return;
    }
    const msgInner = target.closest('[data-msg-innertab]');
    if (msgInner) {
      playTouchBeep();
      state.messages.innerTab = msgInner.dataset.msgInnertab;
      state.messages.selectedIdx = null;
      state.messages.historySelectedIdx = null;
      render();
      return;
    }
    const msgSel = target.closest('[data-msg-select]');
    if (msgSel) {
      playTouchBeep();
      state.messages.selectedIdx = Number(msgSel.dataset.msgSelect);
      render();
      return;
    }
    const msgHistSel = target.closest('[data-msg-hist-select]');
    if (msgHistSel) {
      playTouchBeep();
      state.messages.historySelectedIdx = Number(msgHistSel.dataset.msgHistSelect);
      render();
      return;
    }
    const crewDel = target.closest('[data-crew-del]');
    if (crewDel) {
      playTouchBeep();
      state.messages.crewLogs.splice(Number(crewDel.dataset.crewDel), 1);
      render();
      return;
    }

    // 通用选座与媒体检索弹窗触发
    const openKbd = target.closest('[data-open-kbd]');
    if (openKbd) {
      playTouchBeep();
      const targetKey = openKbd.dataset.openKbd;
      if (targetKey === 'smTitle') {
        state.modal = { type: 'mediaSearch', targetKey, query: '', selectedTitle: state.seats.sendMediaTitle, uppercase: false };
      } else if (targetKey === 'pbTitle') {
        state.modal = { type: 'mediaSearch', targetKey, query: '', selectedTitle: state.seats.parentalTitle, uppercase: false };
      } else if (targetKey.startsWith('seat:')) {
        const seatKey = targetKey.slice(5);
        state.modal = { type: 'kbdInput', title: 'ENTER SEAT NUMBER(S)', targetKey, text: getSeatTargetValue(seatKey), uppercase: true, isSeat: true };
      }
      render();
      return;
    }
    const searchPick = target.closest('[data-search-pick]');
    if (searchPick && state.modal && state.modal.type === 'mediaSearch') {
      playTouchBeep();
      state.modal.selectedTitle = searchPick.dataset.searchPick;
      render();
      return;
    }
    const modalZone = target.closest('[data-modal-zone]');
    if (modalZone && state.modal && (state.modal.type === 'selectZone' || state.modal.type === 'assignOverhead')) {
      playTouchBeep();
      const z = modalZone.dataset.modalZone;
      state.modal.zones[z] = !state.modal.zones[z];
      render();
      return;
    }
    const smLangPick = target.closest('[data-sm-lang]');
    if (smLangPick && state.modal && state.modal.type === 'selectMediaLang') {
      playTouchBeep();
      state.modal.selectedLang = smLangPick.dataset.smLang;
      render();
      return;
    }
    const warnResetBtn = target.closest('[data-warn-reset]');
    if (warnResetBtn) {
      playTouchBeep();
      const wIdx = Number(warnResetBtn.dataset.warnReset);
      const seatRaw = state.system.seatWarnings[wIdx] || '';
      const seatId = (seatRaw.split(/\s+/)[0] || seatRaw).toUpperCase();
      if (seatId) {
        const activeSeats = new Set();
        state.seats.resetList.forEach((r) => {
          if (r.status && r.status !== 'running') return;
          r.seat.toUpperCase().split(/[\s,;]+/).filter(Boolean).forEach((s) => activeSeats.add(s));
        });
        if (activeSeats.has(seatId)) {
          state.modal = { type: 'alert', title: 'ALERT', message: `Reset already in progress for seat(s): ${seatId}` };
        } else {
          state.modal = { type: 'confirmReset', seat: seatId, resetType: 'QUICK', dropdownOpen: false };
        }
        render();
      }
      return;
    }
    const warnDetBtn = target.closest('[data-warn-details]');
    if (warnDetBtn) {
      playTouchBeep();
      const wIdx = Number(warnDetBtn.dataset.warnDetails);
      const wText = state.system.seatWarnings[wIdx] || 'Seat Warning';
      state.modal = { type: 'alert', title: 'SEAT WARNING DETAILS', message: `${wText} — In-seat display unit communication timeout. Recommend QUICK or FULL reset.` };
      render();
      return;
    }
    const warnSel = target.closest('[data-warn-select]');
    if (warnSel) {
      playTouchBeep();
      const idx = Number(warnSel.dataset.warnSelect);
      state.system.seatWarningSelected = state.system.seatWarningSelected === idx ? null : idx;
      render();
      return;
    }
    const resetNextBtn = target.closest('[data-reset-next]');
    if (resetNextBtn) {
      playTouchBeep();
      const idx = Number(resetNextBtn.dataset.resetNext);
      const item = state.seats.resetList[idx];
      if (item) {
        item.status = 'prompt';
        render();
      }
      return;
    }
    const resetResolveBtn = target.closest('[data-reset-resolve]');
    if (resetResolveBtn) {
      playTouchBeep();
      const [idxStr, ans] = resetResolveBtn.dataset.resetResolve.split(':');
      const idx = Number(idxStr);
      const item = state.seats.resetList[idx];
      if (!item) return;
      if (ans === 'yes') {
        item.status = 'complete';
        addLog(`座椅重置完成 (Complete)：${item.seat} (${item.type})`);
      } else {
        item.status = 'failed';
        addLog(`座椅重置未解决 (Failed)：${item.seat} (${item.type})`);
      }
      render();
      return;
    }
    const openPicker = target.closest('[data-open-seat-picker]');
    if (openPicker) {
      playTouchBeep();
      const key = openPicker.dataset.openSeatPicker;
      const raw = getSeatTargetValue(key);
      const parsed = raw.split(',').map((x) => x.trim().toUpperCase()).filter((x) => ALL_SEAT_IDS.includes(x));
      state.modal = { type: 'seatPicker', targetKey: key, selected: parsed };
      render();
      return;
    }
    const pickerSeat = target.closest('[data-picker-seat]');
    if (pickerSeat && state.modal && state.modal.type === 'seatPicker') {
      playTouchBeep();
      const id = pickerSeat.dataset.pickerSeat;
      const arr = state.modal.selected;
      const i = arr.indexOf(id);
      if (i >= 0) arr.splice(i, 1);
      else arr.push(id);
      render();
      return;
    }

    // SEATS -> PSS / SEND MEDIA / PARENTAL BLOCK / SEAT CONTROLS
    const pssDismiss = target.closest('[data-pss-dismiss]');
    if (pssDismiss) {
      playTouchBeep();
      state.seats.pssCalls.splice(Number(pssDismiss.dataset.pssDismiss), 1);
      render();
      return;
    }
    const smMode = target.closest('[data-sm-mode]');
    if (smMode) {
      playTouchBeep();
      state.seats.sendMediaMode = smMode.dataset.smMode;
      render();
      return;
    }
    const smZone = target.closest('[data-sm-zone]');
    if (smZone) {
      playTouchBeep();
      const z = smZone.dataset.smZone;
      state.seats.sendMediaZones[z] = !state.seats.sendMediaZones[z];
      render();
      return;
    }
    const pbMode = target.closest('[data-pb-mode]');
    if (pbMode) {
      playTouchBeep();
      state.seats.parentalMode = pbMode.dataset.pbMode;
      render();
      return;
    }
    const pbZone = target.closest('[data-pb-zone]');
    if (pbZone) {
      playTouchBeep();
      const z = pbZone.dataset.pbZone;
      state.seats.parentalZones[z] = !state.seats.parentalZones[z];
      render();
      return;
    }
    const pbType = target.closest('[data-pb-type]');
    if (pbType) {
      playTouchBeep();
      state.seats.parentalType = pbType.dataset.pbType;
      state.seats.parentalDropdownOpen = false;
      render();
      return;
    }
    const pbRate = target.closest('[data-pb-rate]');
    if (pbRate) {
      playTouchBeep();
      state.seats.parentalRating = pbRate.dataset.pbRate;
      state.seats.parentalDropdownOpen = false;
      render();
      return;
    }
    const pbRemove = target.closest('[data-pb-remove]');
    if (pbRemove) {
      playTouchBeep();
      state.seats.blockedMedia.splice(Number(pbRemove.dataset.pbRemove), 1);
      render();
      return;
    }
    const scMode = target.closest('[data-sc-mode]');
    if (scMode) {
      playTouchBeep();
      state.seats.controlsMode = scMode.dataset.scMode;
      render();
      return;
    }
    const scZone = target.closest('[data-sc-zone]');
    if (scZone) {
      playTouchBeep();
      const z = scZone.dataset.scZone;
      state.seats.controlsZones[z] = !state.seats.controlsZones[z];
      render();
      return;
    }
    const scRow = target.closest('[data-sc-row]');
    if (scRow && !target.closest('[data-sc-act]')) {
      const hasT = state.seats.controlsMode === 'zone'
        ? (state.seats.controlsZones.BC || state.seats.controlsZones.EC)
        : Boolean(state.seats.controlsSeat.trim());
      if (!hasT) return;
      playTouchBeep();
      if (state.seats.controlsSelected !== scRow.dataset.scRow) {
        clearSeatControlAck();
      }
      state.seats.controlsSelected = scRow.dataset.scRow;
      render();
      return;
    }
    const scAct = target.closest('[data-sc-act]');
    if (scAct) {
      playTouchBeep();
      const act = scAct.dataset.scAct;
      if (['reading-toggle', 'backlight-off', 'backlight-on', 'ped-off', 'ped-on'].includes(act)) {
        clearSeatControlAck();
        state.seats.controlsAckAct = act;
        seatControlAckTimer = setTimeout(() => {
          state.seats.controlsAckAct = null;
          seatControlAckTimer = null;
          render();
        }, 1000);
      }
      addLog(`Seat Controls 执行：${act}`);
      render();
      return;
    }

    // RESET TYPE 弹窗下拉
    const resetTypeBtn = target.closest('[data-reset-set-type]');
    if (resetTypeBtn && state.modal && state.modal.type === 'confirmReset') {
      playTouchBeep();
      state.modal.resetType = resetTypeBtn.dataset.resetSetType;
      state.modal.dropdownOpen = false;
      render();
      return;
    }

    // WI-FI 开关
    const wifiSet = target.closest('[data-wifi-set]');
    if (wifiSet) {
      playTouchBeep();
      state.connectivity.wifiOn = wifiSet.dataset.wifiSet === 'on';
      state.dashboard.wifiExpanded = false;
      addLog(`Wi-Fi 开关 -> ${state.connectivity.wifiOn ? 'ON' : 'OFF'}`);
      render();
      return;
    }
    const paxSet = target.closest('[data-pax-set]');
    if (paxSet) {
      playTouchBeep();
      state.connectivity.paxAccessOn = paxSet.dataset.paxSet === 'on';
      addLog(`PAX Access 开关 -> ${state.connectivity.paxAccessOn ? 'ON' : 'OFF'}`);
      render();
      return;
    }
    const inetSet = target.closest('[data-inet-set]');
    if (inetSet) {
      playTouchBeep();
      state.connectivity.internetOn = inetSet.dataset.inetSet === 'on';
      addLog(`Internet Access 开关 -> ${state.connectivity.internetOn ? 'ON' : 'OFF'}`);
      render();
      return;
    }
    if (target.closest('.power-toggle')) return;

    // DASHBOARD 交互
    const dashTask = target.closest('[data-dash-task]');
    if (dashTask && !target.closest('[data-action]')) {
      playTouchBeep();
      state.dashboard.selectedTaskIdx = Number(dashTask.dataset.dashTask);
      render();
      return;
    }
    const dashTile = target.closest('[data-dash-tile]');
    if (dashTile) {
      if (!state.dashboard.seatInput.trim()) return;
      playTouchBeep();
      const id = dashTile.dataset.dashTile;
      if (id === 'reset') {
        state.seats.resetInput = state.dashboard.seatInput;
        state.mode = 'main';
        state.mainTab = 'seats';
        state.subTab.seats = 'reset';
      } else {
        state.seats.controlsMode = 'seat';
        state.seats.controlsSeat = state.dashboard.seatInput;
        state.seats.controlsSelected = id === 'power' ? 'ped' : id === 'seat' ? null : id;
        state.mode = 'main';
        state.mainTab = 'seats';
        state.subTab.seats = 'controls';
      }
      render();
      return;
    }

    // 维护应用详情
    const maintApp = target.closest('[data-maint-app]');
    if (maintApp) {
      playTouchBeep();
      state.modal = { type: 'maintDetail', appName: maintApp.dataset.maintApp };
      render();
      return;
    }

    // 具名 data-action 处理
    const actEl = target.closest('[data-action]');
    if (!actEl) {
      if (state.modal) {
        if (state.modal.type === 'confirmReset' && state.modal.dropdownOpen && !target.closest('.dropdown-wrap')) {
          state.modal.dropdownOpen = false;
          render();
        }
        return;
      }
      if (target.closest('input, textarea, button, a, label, .power-toggle, .vol-control')) return;
      if (clearTransientSelection()) {
        render();
      }
      return;
    }
    const act = actEl.dataset.action;
    if (actEl.classList.contains('disabled')) return;

    playTouchBeep();
    switch (act) {
      case 'open-maint':
        if (state.mode === 'login') break;
        state.modal = { type: 'maint' };
        break;
      case 'lock-screen':
        state.login.password = '';
        state.login.error = '';
        state.modal = null;
        state.mode = 'login';
        addLog('面板已锁定（ENTER PASSWORD）');
        break;
      case 'open-help': {
        if (state.mode === 'login') break;
        const topic = state.mode === 'preflight' ? 'preflight'
          : state.mainTab === 'connectivity' ? 'wifi'
          : state.mainTab;
        state.modal = { type: 'help', topic };
        break;
      }
      case 'toggle-dashboard':
        if (state.mode === 'login') break;
        state.mode = state.mode === 'dashboard' ? 'main' : 'dashboard';
        state.dashboard.avodExpanded = false;
        state.dashboard.wifiExpanded = false;
        break;
      case 'modal-close':
        state.modal = null;
        break;
      case 'login-clear':
        state.login.password = '';
        break;
      case 'login-cancel':
        state.login.password = '';
        state.login.error = '';
        break;
      case 'login-submit':
        submitLoginPassword();
        break;
      case 'pf-clear':
        state.preflight.flightNo = '';
        state.preflight.origin = '';
        state.preflight.dest = '';
        state.preflight.selectedRouteIdx = null;
        state.preflight.activeField = 'flightNo';
        break;
      case 'pf-select-route': {
        const r = PRESET_ROUTES[state.preflight.selectedRouteIdx];
        if (r) {
          state.preflight.flightNo = r.flight;
          state.preflight.origin = r.origin;
          state.preflight.dest = r.dest;
          state.preflight.selectedRouteIdx = null;
          addLog(`选择预设航线：${r.flight} (${r.origin}-${r.dest})`);
        }
        break;
      }
      case 'pf-open':
        startOpenFlight();
        return;
      case 'mini-vol-down':
        applyVolumeDelta(state.pa.bgmPlaying ? 'bgm' : state.pa.audioPlaying ? 'audio' : 'video', -10);
        break;
      case 'mini-vol-up':
        applyVolumeDelta(state.pa.bgmPlaying ? 'bgm' : state.pa.audioPlaying ? 'audio' : 'video', 10);
        break;
      case 'mini-stop':
        stopAllMedia();
        addLog('迷你播放器停止当前音频/广播');
        break;
      case 'bgm-play':
        stopAllMedia();
        state.pa.bgmPlaying = state.pa.bgmSelected;
        state.pa.bgmSelected = null;
        addLog(`开始播放 BGM：${state.pa.bgmPlaying}`);
        break;
      case 'bgm-stop':
        state.pa.bgmPlaying = null;
        addLog('停止 BGM 播放');
        break;
      case 'open-lang-modal':
        state.modal = { type: 'languages', tempCodes: [...state.pa.audioLanguages] };
        break;
      case 'lang-modal-ok':
        if (state.modal && state.modal.tempCodes.length) {
          state.pa.audioLanguages = [...state.modal.tempCodes];
        }
        state.modal = null;
        addLog(`PA 语种更新为：${state.pa.audioLanguages.join(',')}`);
        break;
      case 'audio-add-queue': {
        const item = AUDIO_PA_LIST.find((x) => x.id === state.pa.audioSelected);
        if (item) {
          state.pa.audioLanguages.forEach((code) => {
            const langObj = LANGUAGES.find((l) => l.code === code);
            state.pa.audioQueue.push({
              id: item.id,
              title: item.title,
              langCode: code,
              langName: langObj ? langObj.name : code,
              sec: item.sec,
            });
          });
          addLog(`加入广播队列：${item.title} (${state.pa.audioLanguages.join(',')})`);
        }
        break;
      }
      case 'queue-down': {
        const idx = Number(actEl.dataset.idx);
        const q = state.pa.audioQueue;
        if (idx < q.length - 1) {
          [q[idx], q[idx + 1]] = [q[idx + 1], q[idx]];
          state.pa.audioQueueSelected = idx + 1;
        }
        break;
      }
      case 'queue-remove': {
        const idx = Number(actEl.dataset.idx);
        state.pa.audioQueue.splice(idx, 1);
        state.pa.audioQueueSelected = null;
        break;
      }
      case 'audio-play-next':
      case 'audio-play-all': {
        if (state.pa.audioQueue.length) {
          const next = state.pa.audioQueue.shift();
          stopAllMedia();
          state.pa.audioPlaying = {
            ...next,
            remainingSec: next.sec,
            playAll: act === 'audio-play-all',
          };
          state.pa.audioQueueSelected = null;
          addLog(`开始播放 PA：${next.title} (${next.langName})`);
        }
        break;
      }
      case 'audio-stop':
        state.pa.audioPlaying = null;
        break;
      case 'toggle-speaker-expand':
        state.pa.videoSpeakerExpanded = !state.pa.videoSpeakerExpanded;
        break;
      case 'videopa-preview': {
        const title = state.pa.videoSelected;
        if (!title) break;
        const meta = getVideoPaMeta(title);
        state.modal = { type: 'previewMedia', title, hasPreviewImg: meta.hasPreviewImg, imgSrc: './assets/video-pa-preview.jpg?v=20261222a' };
        break;
      }
      case 'videopa-assign': {
        const title = state.pa.videoSelected;
        if (!title) break;
        state.modal = { type: 'selectZone', title, zones: { BC: true, EC: true } };
        break;
      }
      case 'videopa-assign-ok': {
        if (!state.modal || state.modal.type !== 'selectZone') break;
        const title = state.modal.title;
        const zoneList = [state.modal.zones.BC && 'BC', state.modal.zones.EC && 'EC'].filter(Boolean);
        if (!zoneList.length) break;
        const meta = getVideoPaMeta(title);
        stopAllMedia();
        state.pa.videoPlaying = {
          title,
          zones: zoneList.join(', '),
          lang: meta.lang,
          totalSec: meta.totalSec,
          remainingSec: meta.totalSec,
          hasPreviewImg: meta.hasPreviewImg,
        };
        state.pa.videoSelected = null;
        state.modal = null;
        addLog(`播放 Video PA：${title} (${zoneList.join(', ')})`);
        break;
      }
      case 'videopa-play': {
        const title = state.pa.videoSelected;
        if (!title) break;
        const meta = getVideoPaMeta(title);
        stopAllMedia();
        state.pa.videoPlaying = {
          title,
          zones: 'BC, EC',
          lang: meta.lang,
          totalSec: meta.totalSec,
          remainingSec: meta.totalSec,
          hasPreviewImg: meta.hasPreviewImg,
        };
        state.pa.videoSelected = null;
        addLog(`播放 Video PA：${title}`);
        break;
      }
      case 'videopa-stop':
        state.pa.videoPlaying = null;
        break;
      case 'overhead-preview': {
        const title = state.pa.overheadSelected;
        if (!title) break;
        state.modal = { type: 'previewMedia', title, hasPreviewImg: title === '1.0 Map', imgSrc: './assets/map-preview.jpg' };
        break;
      }
      case 'overhead-assign': {
        const title = state.pa.overheadSelected;
        if (!title) break;
        state.modal = { type: 'assignOverhead', title, zones: { EC: true } };
        break;
      }
      case 'overhead-assign-ok':
        if (state.modal && state.modal.type === 'assignOverhead' && state.modal.zones && state.modal.zones.EC) {
          state.pa.overheadPlaying = state.modal.title;
          state.pa.overheadSelected = state.modal.title;
          state.modal = null;
          addLog(`切换头顶视频：${state.pa.overheadPlaying} (Economy)`);
        }
        break;
      case 'overhead-play':
        state.pa.overheadPlaying = state.pa.overheadSelected;
        state.pa.overheadSelected = null;
        addLog(`切换头顶视频：${state.pa.overheadPlaying}`);
        break;
      case 'overhead-stop':
        state.pa.overheadPlaying = null;
        break;
      case 'toggle-monitors-expand':
        state.system.monitorsExpanded = !state.system.monitorsExpanded;
        break;
      case 'monitor-close-pop':
        state.system.monitorSelectedIdx = null;
        break;
      case 'toggle-avod-expand':
        state.system.ifeAvodExpanded = !state.system.ifeAvodExpanded;
        break;
      case 'capture-log':
        state.modal = { type: 'alert', title: 'CAPTURE LOG', message: 'Diagnostic log captured to internal maintenance storage.' };
        addLog('执行 CAPTURE LOG 系统日志采集');
        break;
      case 'ped-close-pop':
        state.system.pedSelectedSeat = null;
        break;
      case 'ped-refresh':
        addLog('刷新 PED POWER 客舱电源状态');
        break;
      case 'msg-edit':
        state.modal = { type: 'editCustomMsg', text: state.messages.customBody };
        break;
      case 'msg-send': {
        const tpl = state.messages.selectedIdx !== null ? PASSENGER_MESSAGES[state.messages.selectedIdx] : null;
        if (!tpl) break;
        const targetStr = state.messages.targetMode === 'zone'
          ? [state.messages.zones.BC && 'BC', state.messages.zones.EC && 'EC'].filter(Boolean).join(',')
          : state.messages.seatInput.trim();
        const body = tpl.custom ? state.messages.customBody : tpl.body;
        state.messages.history.unshift({
          title: tpl.title,
          target: targetStr,
          body,
          time: nowHHMM(),
        });
        state.messages.selectedIdx = null;
        if (tpl.custom) state.messages.customBody = '';
        addLog(`发送客舱消息 [${tpl.title}] -> ${targetStr}`);
        break;
      }
      case 'crew-new':
        state.modal = { type: 'newCrewLog', text: '' };
        break;
      case 'kbd-clear':
        if (state.modal && state.modal.type === 'kbdInput') state.modal.text = '';
        break;
      case 'search-clear':
        if (state.modal && state.modal.type === 'mediaSearch') state.modal.query = '';
        break;
      case 'search-modal-done':
        if (state.modal && state.modal.type === 'mediaSearch') {
          const picked = (state.modal.selectedTitle || state.modal.query || '').trim();
          if (picked) {
            if (state.modal.targetKey === 'smTitle') state.seats.sendMediaTitle = picked;
            else if (state.modal.targetKey === 'pbTitle') state.seats.parentalTitle = picked;
          }
          state.modal = null;
        }
        break;
      case 'kbd-ok':
        commitKbdModal();
        break;
      case 'text-modal-done':
        if (state.modal.type === 'editCustomMsg') {
          state.messages.customBody = state.modal.text.trim();
        } else if (state.modal.type === 'newCrewLog') {
          state.messages.crewLogs.unshift({ text: state.modal.text.trim(), time: nowHHMM() });
          addLog('新增一条 CREW LOG 记录');
        }
        state.modal = null;
        break;
      case 'picker-clear':
        if (state.modal && state.modal.type === 'seatPicker') state.modal.selected = [];
        break;
      case 'picker-ok':
        if (state.modal && state.modal.type === 'seatPicker') {
          const val = state.modal.selected.join(', ');
          if (state.modal.targetKey.startsWith('serviceBlock:')) {
            const svcId = state.modal.targetKey.split(':')[1];
            const svcObj = SERVICE_ITEMS.find((x) => x.id === svcId);
            const svcName = svcObj ? svcObj.name : svcId;
            state.system.blockedServiceSeats = state.system.blockedServiceSeats.filter(
              (b) => b.serviceId !== svcId && b.service !== svcName
            );
            state.modal.selected.forEach((seat) => {
              state.system.blockedServiceSeats.push({ seat, serviceId: svcId, service: svcName });
            });
            addLog(`服务 ${svcName} 屏蔽座位：${state.modal.selected.length ? state.modal.selected.join(', ') : '无'}`);
          } else {
            setSeatTargetValue(state.modal.targetKey, val);
          }
          state.modal = null;
        }
        break;
      case 'seat-reset-trigger': {
        const seatVal = state.seats.resetInput.trim().toUpperCase();
        const reqSeats = seatVal.split(/[\s,;]+/).filter(Boolean);
        const activeSeats = new Set();
        state.seats.resetList.forEach((r) => {
          if (r.status && r.status !== 'running') return;
          r.seat.toUpperCase().split(/[\s,;]+/).filter(Boolean).forEach((s) => activeSeats.add(s));
        });
        const dups = reqSeats.filter((s) => activeSeats.has(s));
        if (dups.length > 0) {
          state.modal = { type: 'alert', title: 'ALERT', message: `Reset already in progress for seat(s): ${dups.join(', ')}` };
        } else {
          state.modal = { type: 'confirmReset', seat: seatVal, resetType: 'QUICK', dropdownOpen: false };
        }
        break;
      }
      case 'reset-toggle-type':
        if (state.modal && state.modal.type === 'confirmReset') {
          state.modal.dropdownOpen = !state.modal.dropdownOpen;
        }
        break;
      case 'reset-confirm-ok':
        if (state.modal && state.modal.type === 'confirmReset') {
          const sec = state.modal.resetType === 'FULL' ? 300 : 60;
          const entry = {
            seat: state.modal.seat,
            timeStr: nowHHMM(),
            type: state.modal.resetType,
            remainingSec: sec,
            totalSec: sec,
            status: 'running',
          };
          if (typeof state.modal.replaceIdx === 'number' && state.seats.resetList[state.modal.replaceIdx]) {
            state.seats.resetList[state.modal.replaceIdx] = entry;
          } else {
            state.seats.resetList.unshift(entry);
          }
          addLog(`启动座椅重置：${state.modal.seat} (${state.modal.resetType})`);
          state.seats.resetInput = '';
          state.modal = null;
        }
        break;
      case 'pss-dismiss-all':
        state.seats.pssCalls = [];
        addLog('已清除全部 PSS 客舱呼唤');
        break;
      case 'sm-clear-title':
        state.seats.sendMediaTitle = '';
        break;
      case 'sm-preview':
        state.modal = { type: 'previewMedia', title: state.seats.sendMediaTitle, hasPreviewImg: false };
        break;
      case 'sm-send':
        state.modal = { type: 'selectMediaLang', selectedLang: 'Mandarin' };
        break;
      case 'sm-send-confirm': {
        if (!state.modal || state.modal.type !== 'selectMediaLang') break;
        const targetStr = state.seats.sendMediaMode === 'zone'
          ? [state.seats.sendMediaZones.BC && 'BC', state.seats.sendMediaZones.EC && 'EC'].filter(Boolean).join(',')
          : state.seats.sendMediaSeat.trim();
        const lang = state.modal.selectedLang || 'Mandarin';
        state.seats.sentMedia.unshift({
          title: `${state.seats.sendMediaTitle.trim()} (${lang})`,
          target: targetStr,
          time: nowHHMM(),
        });
        state.modal = null;
        addLog(`推送媒体 [${state.seats.sendMediaTitle.trim()} / ${lang}] -> ${targetStr}`);
        break;
      }
      case 'pb-toggle-dropdown':
        state.seats.parentalDropdownOpen = !state.seats.parentalDropdownOpen;
        break;
      case 'pb-block': {
        const targetStr = state.seats.parentalMode === 'zone'
          ? [state.seats.parentalZones.BC && 'BC', state.seats.parentalZones.EC && 'EC'].filter(Boolean).join(',')
          : state.seats.parentalSeat.trim();
        const rule = state.seats.parentalType === 'rating'
          ? `Max Rating: ${state.seats.parentalRating}`
          : `Blocked Title: ${state.seats.parentalTitle.trim()}`;
        state.seats.blockedMedia.unshift({ target: targetStr, rule });
        addLog(`家长锁定已生效：${targetStr} (${rule})`);
        break;
      }
      case 'seat-swap':
        state.modal = { type: 'alert', title: 'SEAT SWAP', message: `Seat swap prepared for seat(s): ${state.seats.controlsSeat.trim()}` };
        break;
      case 'dash-run-task': {
        const idx = state.dashboard.selectedTaskIdx;
        const t = FLIGHT_TASK_LIST[idx];
        if (t) {
          if (t.action === 'bgm') {
            stopAllMedia();
            state.pa.bgmPlaying = t.target;
          } else if (t.action === 'pa') {
            const item = AUDIO_PA_LIST.find((x) => x.title === t.target);
            if (item) {
              stopAllMedia();
              state.pa.audioPlaying = { id: item.id, title: item.title, langName: 'Mandarin', remainingSec: item.sec };
            }
          } else if (t.action === 'ife') {
            state.system.ifeAvodOn = t.val;
          }
          state.dashboard.skippedTasks = state.dashboard.skippedTasks.filter((i) => i !== idx);
          state.dashboard.selectedTaskIdx = null;
          addLog(`仪表盘执行任务：${t.title}`);
        }
        break;
      }
      case 'dash-skip-task': {
        const idx = state.dashboard.selectedTaskIdx;
        if (typeof idx === 'number' && !state.dashboard.skippedTasks.includes(idx)) {
          state.dashboard.skippedTasks.push(idx);
          addLog(`仪表盘跳过任务：${FLIGHT_TASK_LIST[idx]?.title || idx}`);
        }
        state.dashboard.selectedTaskIdx = null;
        break;
      }
      case 'dash-go-status':
        state.mode = 'main';
        state.mainTab = 'system';
        state.subTab.system = 'status';
        break;
      case 'dash-toggle-avod-expand':
        state.dashboard.avodExpanded = !state.dashboard.avodExpanded;
        if (state.dashboard.avodExpanded) state.dashboard.wifiExpanded = false;
        break;
      case 'dash-toggle-wifi-expand':
        state.dashboard.wifiExpanded = !state.dashboard.wifiExpanded;
        if (state.dashboard.wifiExpanded) state.dashboard.avodExpanded = false;
        break;
      case 'dash-go-messages':
        state.mode = 'main';
        state.mainTab = 'messages';
        state.subTab.messages = 'passenger';
        break;
      case 'dash-close-flight':
        state.modal = { type: 'closeFlightConfirm' };
        break;
      case 'confirm-close-flight':
        stopAllMedia();
        state.modal = null;
        state.mode = 'preflight';
        state.preflight.tab = 'open';
        state.preflight.flightNo = '-------';
        state.preflight.origin = '';
        state.preflight.dest = '';
        state.preflight.selectedRouteIdx = null;
        state.seats.blockedMedia = [];
        addLog(`关闭航班 ${state.flight.number}，返回开航准备（已重置家长锁定）`);
        break;
      default:
        break;
    }
    render();
  });

  // 1秒周期定时更新：Seat Reset 倒计时 + Audio PA 播放计时
  setInterval(() => {
    let changed = false;
    if (state.seats.resetList.length > 0) {
      for (let i = state.seats.resetList.length - 1; i >= 0; i -= 1) {
        const item = state.seats.resetList[i];
        if (item.status && item.status !== 'running') continue;
        item.remainingSec -= 1;
        if (item.remainingSec <= 0) {
          item.remainingSec = 0;
          item.status = 'next';
          addLog(`座椅重置倒计时完成，等待确认：${item.seat} (${item.type})`);
          changed = true;
        }
      }
      if (!changed && state.mode === 'main' && state.mainTab === 'seats' && state.subTab.seats === 'reset') {
        state.seats.resetList.forEach((r, idx) => {
          if (r.status && r.status !== 'running') return;
          const row = el.lcdScreen.querySelector(`.reset-table-row[data-reset-idx="${idx}"]`);
          if (row) {
            const pct = r.totalSec > 0 ? Math.min(100, Math.round(((r.totalSec - r.remainingSec) / r.totalSec) * 100)) : 0;
            const fill = row.querySelector('.reset-progress-fill');
            const txt = row.querySelector('.reset-progress-text');
            if (fill) fill.style.width = `${pct}%`;
            if (txt) txt.textContent = formatMMSS(r.remainingSec);
          }
        });
      }
    }

    if (state.pa.audioPlaying) {
      state.pa.audioPlaying.remainingSec -= 1;
      if (state.pa.audioPlaying.remainingSec <= 0) {
        if (state.pa.audioPlaying.playAll && state.pa.audioQueue.length > 0) {
          const next = state.pa.audioQueue.shift();
          state.pa.audioPlaying = { ...next, remainingSec: next.sec, playAll: true };
        } else {
          state.pa.audioPlaying = null;
        }
        changed = true;
      } else if (state.mode === 'main' && state.mainTab === 'pa' && state.subTab.pa === 'audio') {
        changed = true;
      }
    }

    if (state.pa.videoPlaying) {
      state.pa.videoPlaying.remainingSec -= 1;
      if (state.pa.videoPlaying.remainingSec <= 0) {
        state.pa.videoPlaying = null;
        changed = true;
      } else if (!changed && state.mode === 'main' && state.mainTab === 'pa' && state.subTab.pa === 'video') {
        const vp = state.pa.videoPlaying;
        const pct = vp.totalSec > 0 ? Math.min(100, Math.round(((vp.totalSec - vp.remainingSec) / vp.totalSec) * 100)) : 0;
        const fill = el.lcdScreen.querySelector('.video-countdown-fill');
        const txt = el.lcdScreen.querySelector('.video-countdown-text');
        if (fill) fill.style.width = `${pct}%`;
        if (txt) txt.textContent = formatMSS(vp.remainingSec);
      }
    }

    if (changed) render();
  }, 1000);

  // ==================== 顶部控件与教员抽屉事件（严格空值保护） ====================
  if (el.btnSound) {
    el.btnSound.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      if (state.soundEnabled) playTouchBeep();
      renderSoundUI();
    });
  }

  if (el.btnInstructor && el.drawer) {
    el.btnInstructor.addEventListener('click', () => {
      playTouchBeep();
      el.drawer.classList.toggle('hidden');
      el.drawer.setAttribute('aria-hidden', el.drawer.classList.contains('hidden') ? 'true' : 'false');
    });
  }

  if (el.btnCloseDrawer && el.drawer) {
    el.btnCloseDrawer.addEventListener('click', () => {
      playTouchBeep();
      el.drawer.classList.add('hidden');
      el.drawer.setAttribute('aria-hidden', 'true');
    });
  }

  if (el.quickNavGrid) {
    el.quickNavGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qnav]');
      if (!btn) return;
      playTouchBeep();
      const key = btn.dataset.qnav;
      if (state.mode === 'login' && key !== 'login') return;
      state.modal = null;
      if (key.startsWith('main:')) {
        state.mode = 'main';
        state.mainTab = key.split(':')[1];
      } else {
        state.mode = key;
      }
      render();
    });
  }

  if (el.btnPreset515) {
    el.btnPreset515.addEventListener('click', () => {
      playTouchBeep();
      const r = PRESET_ROUTES[3];
      state.flight = { number: r.flight, origin: r.origin, dest: r.dest, depTime: r.depTime, arrTime: r.arrTime, alt: r.alt, rem: r.rem, progressPct: 98 };
      state.connectivity.paxPeds = r.paxPeds;
      if (state.mode === 'preflight') state.mode = 'main';
      addLog('教员切换航段：MU515 (PVG → KIX 地面 3ft)');
      render();
    });
  }

  if (el.btnPreset516) {
    el.btnPreset516.addEventListener('click', () => {
      playTouchBeep();
      const r = PRESET_ROUTES[4];
      state.flight = { number: r.flight, origin: r.origin, dest: r.dest, depTime: r.depTime, arrTime: r.arrTime, alt: r.alt, rem: r.rem, progressPct: 58 };
      state.connectivity.paxPeds = r.paxPeds;
      if (state.mode === 'preflight') state.mode = 'main';
      addLog('教员切换航段：MU516 (KIX → PVG 巡航 40001ft)');
      render();
    });
  }

  if (el.faultPrinter) {
    el.faultPrinter.addEventListener('click', () => {
      playTouchBeep();
      state.system.printerFault = !state.system.printerFault;
      addLog(`教员注入：Printer 1 -> ${state.system.printerFault ? '故障 (红角标 1)' : '恢复正常'}`);
      render();
    });
  }

  if (el.faultComlink) {
    el.faultComlink.addEventListener('click', () => {
      playTouchBeep();
      state.connectivity.comLinkConnected = !state.connectivity.comLinkConnected;
      addLog(`教员注入：卫星链路 Com Link -> ${state.connectivity.comLinkConnected ? 'CONNECTED' : 'DISCONNECTED'}`);
      render();
    });
  }

  if (el.faultPaxcall) {
    el.faultPaxcall.addEventListener('click', () => {
      playTouchBeep();
      if (state.seats.pssCalls.length > 0) {
        state.seats.pssCalls = [];
      } else {
        const t = nowHHMM();
        state.seats.pssCalls = [{ seat: '11A', timeStr: t }, { seat: '73J', timeStr: t }];
      }
      addLog(`教员操作：客舱呼唤 (${state.seats.pssCalls.length} 条)`);
      render();
    });
  }

  if (el.faultResetAll) {
    el.faultResetAll.addEventListener('click', () => {
      playTouchBeep();
      stopAllMedia();
      state.pa.overheadPlaying = '1.0 Map';
      state.system.printerFault = true;
      state.system.blockedServiceSeats = [];
      state.system.pedSelectedSeat = null;
      state.system.monitorsMaster = true;
      state.system.monitors = ['on', 'on', 'on', 'on', 'on', 'disabled'];
      state.system.brokenMonitors = [false, false, false, false, false, true];
      state.system.disabledMonitors = [false, false, false, false, false, true];
      state.system.monitorSelectedIdx = null;
      state.system.seatWarningSelected = null;
      state.dashboard.skippedTasks = [];
      state.preflight.selectedRouteIdx = null;
      state.connectivity.comLinkConnected = true;
      state.connectivity.wifiOn = true;
      state.connectivity.paxAccessOn = true;
      state.connectivity.internetOn = true;
      state.seats.pssCalls = [];
      state.seats.resetList = [];
      clearSeatControlAck();
      state.modal = null;
      state.login.password = '';
      state.login.error = '';
      state.mode = 'login';
      state.mainTab = 'pa';
      state.subTab.pa = 'boarding';
      addLog('教员一键恢复初始教学状态');
      render();
    });
  }

  if (el.btnClearLog) {
    el.btnClearLog.addEventListener('click', () => {
      playTouchBeep();
      state.logs = [];
      renderDrawer();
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
  }
  if (el.lcdScreen) {
    el.lcdScreen.addEventListener('click', () => {
      if (document.activeElement && el.lcdScreen.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (guideOverlay && !guideOverlay.classList.contains('hidden')) {
      if (e.key === 'Escape') toggleGuideModal(false);
      return;
    }
    if (el.lcdScreen && el.lcdScreen.contains(document.activeElement)) {
      e.preventDefault();
      document.activeElement.blur();
    }
  });

  // ==================== 启动初始化 ====================
  renderSoundUI();
  addLog('系统初始化完成（Panasonic eX3 CMT · MU515）');
  render();
})();
