'use strict';

(() => {
  const NAV_PAGES = [
    [
      { id: 'status', labelZh: '客舱状态', labelEn: 'Cabin Status', icon: 'status' },
      { id: 'lighting', labelZh: '客舱照明', labelEn: 'Lighting', icon: 'lighting' },
      { id: 'doors', labelZh: '舱门状态', labelEn: 'Doors', icon: 'doors' },
      { id: 'temp', labelZh: '客舱温度', labelEn: 'Temperature', icon: 'temp' },
      { id: 'pax', labelZh: '乘客服务', labelEn: 'Pax Service', icon: 'pax' },
      { id: 'ife', labelZh: '客舱娱乐', labelEn: 'IFE', icon: 'ife' },
    ],
    [
      { id: 'water', labelZh: '水系统', labelEn: 'Potable Water', icon: 'water' },
      { id: 'waste', labelZh: '废水系统', labelEn: 'Waste System', icon: 'waste' },
      { id: 'heat', labelZh: '区域加热', labelEn: 'Zone Heating', icon: 'heat' },
      { id: 'paxcomm', labelZh: '旅客通信', labelEn: 'Pax Comm', icon: 'paxcomm' },
      { id: 'maint', labelZh: '综合维护', labelEn: 'Maintenance', icon: 'maint' },
      { id: 'config', labelZh: '配置管理', labelEn: 'Configuration', icon: 'setup' },
    ],
    [
      { id: 'config', labelZh: '配置管理', labelEn: 'Configuration', icon: 'setup' },
      { id: 'smoke', labelZh: '烟雾告警', labelEn: 'Smoke Alert', icon: 'smoke' },
    ],
  ];

  const ALL_QUICK_PAGES = [
    { id: 'status', label: '客舱状态' },
    { id: 'lighting', label: '客舱照明' },
    { id: 'doors', label: '舱门状态' },
    { id: 'temp', label: '客舱温度' },
    { id: 'pax', label: '乘客服务' },
    { id: 'ife', label: '客舱娱乐' },
    { id: 'water', label: '水系统' },
    { id: 'waste', label: '废水系统' },
    { id: 'heat', label: '区域加热' },
    { id: 'config', label: '配置管理' },
    { id: 'smoke', label: '烟雾告警' },
  ];

  const LIGHTING_MODES = [
    { id: 'boarding', label: '登机/离机', color: '#fff3a1', textColor: '#374151', icon: 'bag' },
    { id: 'takeoff', label: '起飞/着陆', color: '#e3f0ff', textColor: '#1e293b', icon: 'plane' },
    { id: 'cruise', label: '巡航', color: '#d8e8f8', textColor: '#1e293b', icon: 'cruise' },
    { id: 'sleep', label: '睡眠', color: '#4d617a', textColor: '#e2e8f0', icon: 'sleep' },
    { id: 'video', label: '娱乐/视频', color: '#70849c', textColor: '#f1f5f9', icon: 'video' },
    { id: 'dining', label: '就餐', color: '#fde68a', textColor: '#374151', icon: 'dining' },
    { id: 'sunrise', label: '日出/日落', color: '#fbbf24', textColor: '#374151', icon: 'sunrise' },
    { id: 'dutyfree', label: '免税', color: '#e0f2fe', textColor: '#1e293b', icon: 'dutyfree' },
    { id: 'off', label: '关闭', color: '#5b6774', textColor: '#e2e8f0', icon: 'off' },
    { id: 'demo', label: '展示', color: '#f7f14b', textColor: '#2d3748', icon: 'bulb' },
  ];

  const LIGHTING_DURATIONS = [0, 5, 20, 30];

  const DOOR_META = [
    { id: '1L', label: '前登机舱门', x: 32.5, y: 24, tilt: 16 },
    { id: '1R', label: '前服务舱门', x: 118.5, y: 24, tilt: -16 },
    { id: '2L', label: '左前翼上应急门', x: 22, y: 118, tilt: 0 },
    { id: '2R', label: '右前翼上应急门', x: 129, y: 118, tilt: 0 },
    { id: '3L', label: '左后翼上应急门', x: 22, y: 156, tilt: 0 },
    { id: '3R', label: '右后翼上应急门', x: 129, y: 156, tilt: 0 },
    { id: '4L', label: '后登机舱门', x: 34.5, y: 246, tilt: -10 },
    { id: '4R', label: '后服务舱门', x: 116.5, y: 246, tilt: 10 },
  ];

  const BGM_CATALOG = [
    { id: 'bgm1', title: '01 胡歌（第一个播放）_00:41', sec: 41 },
    { id: 'bgm2', title: '02 马丽（第二个播放）_00:38', sec: 39 },
    { id: 'bgm3', title: '03 张艺兴（第三个播放）_00:36', sec: 36 },
    { id: 'bgm4', title: '04 周深中文（第四个播放）_00:32', sec: 32 },
    { id: 'bgm5', title: '05 周深英文（第五个播放）_00:29', sec: 29 },
    { id: 'bgm6', title: 'CEA_BGM_Boarding_30:02', sec: 1802 },
    { id: 'bgm7', title: 'CEA_BGM_Delay_30:02', sec: 1802 },
    { id: 'bgm8', title: 'CEA_BGM_Landing_30:02', sec: 1802 },
  ];

  const PA_CATALOG = [
    { id: 'pa1', title: '001登机广播_中英_00:59', sec: 59 },
    { id: 'pa2', title: '002关闭舱门前广播（放映“安全须知”录', sec: 72 },
    { id: 'pa3', title: '003客舱安全设备示范_中英_03:37', sec: 217 },
    { id: 'pa4', title: '004安全检查_中英_01:05', sec: 65 },
    { id: 'pa5', title: '005.Cabin Safety 0423_01:06', sec: 66 },
    { id: 'pa6', title: '006机上健身操_中英_00:17', sec: 17 },
    { id: 'pa7', title: '007免税品销售_中英_00:22', sec: 22 },
    { id: 'pa8', title: '008机上升舱_中英_00:27', sec: 27 },
    { id: 'pa9', title: '005安全广播_中英_01:53', sec: 113 },
  ];

  const SAFETY_VIDEO_CATALOG = [
    { id: 'vid1', title: '东航 韩国入境 中韩英_01:10', sec: 70 },
    { id: 'vid2', title: '东航919中文+英语_06:59', sec: 419 },
    { id: 'vid3', title: '上航宣传片_02:29', sec: 149 },
    { id: 'vid4', title: '东航 台湾入境检疫 中英_ZHO_P', sec: 95 },
    { id: 'vid5', title: '东航 生物信息采集 英字_ENG_P', sec: 88 },
    { id: 'vid6', title: 'BWT北外滩宣传视频_01:43', sec: 103 },
  ];

  const IFE_TILES = [
    { id: 'bgm', label: '登机音乐', icon: 'disc' },
    { id: 'pa', label: '预录广播', icon: 'megaphone' },
    { id: 'safety', label: '安全须知', icon: 'safety' },
    { id: 'avod', label: '影音节目', icon: 'film' },
    { id: 'map', label: '飞行地图', icon: 'globe' },
    { id: 'sysctrl', label: '系统控制', icon: 'gear' },
    { id: 'flightinfo', label: '飞行信息', icon: 'plane' },
    { id: 'camera', label: '摄像头', icon: 'cam' },
    { id: 'maint', label: '维护模式', icon: 'wrench' },
  ];

  const PAX_ZONES = {
    fwd_l: {
      label: '前左区',
      hasLavTop: 'FL\nLAV',
      rows: [
        { num: '06', cols: ['A', null, 'C'] },
        { num: '07', cols: ['A', null, 'C'] },
        { num: '31', cols: ['A', 'B', 'C'] },
        { num: '32', cols: ['A', 'B', 'C'] },
        { num: '33', cols: ['A', 'B', 'C'] },
        { num: '34', cols: ['A', 'B', 'C'] },
        { num: '35', cols: ['A', 'B', 'C'] },
        { num: '36', cols: ['A', 'B', 'C'] },
        { num: '37', cols: ['A', 'B', 'C'] },
      ],
    },
    fwd_r: {
      label: '前右区',
      rows: [
        { num: '06', cols: ['J', null, 'L'] },
        { num: '07', cols: ['J', null, 'L'] },
        { num: '31', cols: ['J', 'K', 'L'] },
        { num: '32', cols: ['J', 'K', 'L'] },
        { num: '33', cols: ['J', 'K', 'L'] },
        { num: '34', cols: ['J', 'K', 'L'] },
        { num: '35', cols: ['J', 'K', 'L'] },
        { num: '36', cols: ['J', 'K', 'L'] },
        { num: '37', cols: ['J', 'K', 'L'] },
      ],
    },
    mid_l: {
      label: '中左区',
      rows: Array.from({ length: 10 }, (_, idx) => ({ num: String(38 + idx), cols: ['A', 'B', 'C'] })),
    },
    mid_r: {
      label: '中右区',
      rows: Array.from({ length: 10 }, (_, idx) => ({ num: String(38 + idx), cols: ['J', 'K', 'L'] })),
    },
    aft_l: {
      label: '后左区',
      hasLavBottom: 'AL\nLAV',
      rows: Array.from({ length: 9 }, (_, idx) => ({ num: String(48 + idx), cols: ['A', 'B', 'C'] })),
    },
    aft_r: {
      label: '后右区',
      hasLavBottom: 'AR\nLAV',
      rows: Array.from({ length: 9 }, (_, idx) => ({ num: String(48 + idx), cols: ['J', 'K', 'L'] })),
    },
  };

  function createInitialState() {
    return {
      page: 'status',
      history: [],
      sidebarPage: 0,
      soundOn: true,
      locked: false,
      destination: 'VHHH',
      brightness: 100,
      airborne: false,
      flightLock: 'locked', // locked | unlocked | unknown
      cockpitCallMsg: '',
      fcp: {
        emerGuardOpen: false,
        emerLight: false,
        work1: false,
        work2: false,
        galley: false,
        evacGuardOpen: false,
        hornShutOff: false,
      },
      lighting: {
        currentMode: 'demo',
        selectedMode: 'demo',
        presetMode: 'demo',
        selectedDuration: 0,
        countdownSec: 0,
        paused: false,
      },
      bottle: { left:'ready', right:'ready' },
      doors: {
        '1L': 'open',
        '1R': 'disarmed',
        '2L': 'armed',
        '2R': 'armed',
        '3L': 'armed',
        '3R': 'armed',
        '4L': 'disarmed',
        '4R': 'disarmed',
      },
      temp: {
        selectedZone: 'fwd',
        cockpitSet: 24,
        fwdSet: 24,
        aftSet: 24,
        fwdActual: 23,
        aftActual: 23,
      },
      pax: {
        selectedZone: 'fwd_l',
        selectedSeat: null,
        readingAll: false,
        readingSeats: {},
        inhibitedSeats: {},
        signAll: null,
        sceneEnable: null,
        calls: [],
        selectedCallId: null,
        callScroll: 0,
      },
      water: {
        pct: 52,
        presetPct: 100,
        service: 'normal', // normal | maint
        fault: 'none', // none | partial | unusable
      },
      waste: {
        level: 'lt75', // lt75 | gt75 | full100
        service: 'normal',
        fault: 'none',
        lavFaults: { fwd: false, aftL: false, aftR: false },
      },
      heat: {
        recircOn: true,
        fwdHeaterOn: true,
        aftHeaterOn: true,
        fwdDemand: true, aftDemand: true,
        fwdFault: false,
        aftFault: false,
      },
      config: {
        lang: 'zh',
        tzOffset: 8,
        tzLabel: 'UTC +8',
        paVolumes: { bc: 0, ec: 0, lav: 0 },
      },
      smoke: {
        fwd: false,
        aftL: false,
        aftR: false,
        resetAck: false,
      },
      ife: {
        subPage: 'home',
        bgm: {
          available: BGM_CATALOG.filter((t) => t.id !== 'bgm6').map((t) => t.id),
          playlist: ['bgm6'],
          selectedAvail: null,
          selectedPlay: null,
          playingId: null,
          paused: false,
          elapsed: 0,
          volume: 10,
        },
        pa: {
          available: PA_CATALOG.filter((t) => t.id !== 'pa9').map((t) => t.id),
          playlist: ['pa9'],
          selectedAvail: null,
          selectedPlay: null,
          playingId: null,
          paused: false,
          elapsed: 0,
          volume: 35,
        },
        safety: {
          available: SAFETY_VIDEO_CATALOG.map((t) => t.id),
          playlist: [],
          selectedAvail: null,
          selectedPlay: null,
          playingId: null,
          paused: false,
          elapsed: 0,
          brightness: 8,
          volume: 25,
          previewing: false,
        },
        avodOn: true,
        passengerPower: true,
        overhead: 'off',
        readyAt: 0, failed: false, visitedOther: false,
      },
      paxcomm: {
        subPage: 'home',
        lang: 'zh',
        lanSwitch: true,
        paxInternetSwitch: true,
        satSwitch: true,
        cockpitSwitch: true,
        decompression: false,
        groundInhibit: false,
        blockageZone: false,
        antennaLocked: true,
        antennaInstalled: true,
        satNetwork: true,
        groundNetwork: true,
        wap: { wap01: 'normal', wap02: 'normal', wap03: 'normal' },
        crewDevices: 0,
        paxDevices: 0,
        paxAuthed: 0,
        restartingLan: false,
        modal: null,
      },
      faults: {
        evac: false,
      },
      logs: [],
    };
  }

  let state = createInitialState();

  let audioCtx = null;
  let evacRawBytes = null;
  let evacAudioBuffer = null;
  let evacSourceNode = null;
  let evacHasCustomAudio = false;
  let evacLoadToken = 0;
  let evacStarting = false;
  let evacPulseInterval = null;
  let rebootTimer, chordTimer, toastTimer;
  const heldKeys = new Set();
  let chordUsed = false;
  let pendingSeat = null;
  const confirmBox = document.getElementById('block-confirm');
  let lightingTimer = null;
  const tempTimers = { fwd: null, aft: null };
  let mediaTimer = null;
  let ifeHoldTimer = null;
  let ifeHoldInterval = null;
  let ifePointer = null;
  let paxcommTimer = null;

  const el = {
    sidebarNav: document.getElementById('sidebar-nav'),
    btnCaution: document.getElementById('btn-caution'),
    btnSidebarPrev: document.getElementById('btn-sidebar-prev'),
    btnSidebarMore: document.getElementById('btn-sidebar-more'),
    lcdCanvas: document.getElementById('lcd-canvas'),
    lcdBrightnessLayer: document.getElementById('lcd-brightness-layer'),
    topbarAlertPill: document.getElementById('topbar-alert-pill'),
    topbarPaxCallIcon: document.getElementById('topbar-pax-call-icon'),
    topbarEcsIcon: document.getElementById('topbar-ecs-icon'),
    clockTz: document.getElementById('clock-tz'),
    clockDate: document.getElementById('clock-date'),
    clockTime: document.getElementById('clock-time'),
    clockDestLabel: document.getElementById('clock-dest-label'),
    clockDest: document.getElementById('clock-dest'),
    cautionModal: document.getElementById('caution-modal'),
    cautionModalTitle: document.getElementById('caution-modal-title'),
    cautionModalBody: document.getElementById('caution-modal-body'),
    btnCloseCaution: document.getElementById('btn-close-caution'),
    ifeResetToast: document.getElementById('ife-reset-toast'),
    cmtRebootOverlay: document.getElementById('cmt-reboot-overlay'),

    lockOverlay: document.getElementById('lcd-lock-overlay'),
    hwPower: document.getElementById('hw-power'),
    hwHome: document.getElementById('hw-home'),
    hwMenu: document.getElementById('hw-menu'),
    hwBack: document.getElementById('hw-back'),
    hwLock: document.getElementById('hw-lock'),
    hwRefresh: document.getElementById('hw-refresh'),
    // 前客舱控制板
    fcpEmerLight: document.getElementById('fcp-emer-light'),
    fcpEmerLed: document.getElementById('fcp-emer-led'),
    fcpEmerGuard: document.getElementById('fcp-emer-guard'),
    fcpWork1: document.getElementById('fcp-work1'),
    fcpWork1Led: document.getElementById('fcp-work1-led'),
    fcpWork2: document.getElementById('fcp-work2'),
    fcpWork2Led: document.getElementById('fcp-work2-led'),
    fcpGalley: document.getElementById('fcp-galley'),
    fcpGalleyLed: document.getElementById('fcp-galley-led'),
    fcpEvacInd: document.getElementById('fcp-evac-ind'),
    fcpHornShutoff: document.getElementById('fcp-horn-shutoff'),
    fcpHornLed: document.getElementById('fcp-horn-led'),
    fcpEvacCmd: document.getElementById('fcp-evac-cmd'),
    fcpEvacCmdLed: document.getElementById('fcp-evac-cmd-led'),
    fcpEvacGuard: document.getElementById('fcp-evac-guard'),
    // 顶部控制条 & 教员
    btnSound: document.getElementById('btn-sound'),
    btnGuide: document.getElementById('btn-guide'),
    guideModal: document.getElementById('guide-modal'),
    btnCloseGuide: document.getElementById('btn-close-guide'),
    btnInstructor: document.getElementById('btn-instructor'),
    drawerBackdrop: document.getElementById('drawer-backdrop'),
    instructorDrawer: document.getElementById('instructor-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    quickNavGrid: document.getElementById('quick-nav-grid'),
    inputDest: document.getElementById('input-dest'),
    btnApplyDest: document.getElementById('btn-apply-dest'),
    btnToggleAirborne: document.getElementById('btn-toggle-airborne'),
    btnToggleFlightlock: document.getElementById('btn-toggle-flightlock'),
    btnDoor1lToggle: document.getElementById('btn-door-1l-toggle'),
    btnDoor1rUnknown: document.getElementById('btn-door-1r-unknown'),
    btnDoorsAllArmed: document.getElementById('btn-doors-all-armed'),
    btnDoorsDefault: document.getElementById('btn-doors-default'),
    btnCockpitCallFwd: document.getElementById('btn-cockpit-call-fwd'),
    btnCockpitCallClear: document.getElementById('btn-cockpit-call-clear'),
    btnSmokeFwd: document.getElementById('btn-smoke-fwd'),
    btnSmokeAftl: document.getElementById('btn-smoke-aftl'),
    btnSmokeAftr: document.getElementById('btn-smoke-aftr'),
    btnFaultEvac: document.getElementById('btn-fault-evac'),
    btnWaterLow: document.getElementById('btn-water-low'),
    btnWaste100: document.getElementById('btn-waste-100'),
    btnToggleRecirc: document.getElementById('btn-toggle-recirc'),
    btnToggleAftHeatFault: document.getElementById('btn-toggle-aft-heat-fault'),
    btnInject2lCall: document.getElementById('btn-inject-2l-call'),
    btnInjectPaxCall: document.getElementById('btn-inject-pax-call'),
    btnInjectLavCall: document.getElementById('btn-inject-lav-call'),
    btnClearFaults: document.getElementById('btn-clear-faults'),
    btnResetAll: document.getElementById('btn-reset-all'),
    actionLog: document.getElementById('action-log'),
  };

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function formatHms(sec) {
    const s = Math.max(0, Math.floor(sec));
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    return `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;
  }

  function formatMs(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }

  function addLog(msg) {
    const timeStr = new Date().toTimeString().slice(0, 8);
    state.logs.unshift(`[${timeStr}] ${msg}`);
    if (state.logs.length > 60) state.logs.length = 60;
    if (el.actionLog) {
      el.actionLog.innerHTML = state.logs.map((line) => `<div>${escapeHtml(line)}</div>`).join('');
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== 音频系统 ====================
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

  function playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
    if (!state.soundOn) return;
    const ctx = ensureAudioCtx();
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

  function playTouchBeep() {
    playTone(960, 0.045, 'sine', 0.06);
  }

  function playHardkeyClick() {
    playTone(210, 0.055, 'triangle', 0.12);
    playTone(110, 0.045, 'sine', 0.09, 0.015);
  }

  function playCoverFlip() {
    playTone(340, 0.05, 'triangle', 0.08);
    playTone(520, 0.04, 'sine', 0.05, 0.03);
  }

  function playEvacPulse() {
    if (!state.soundOn) return;
    const ctx = ensureAudioCtx();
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

  function stopAlarmLoop() {
    evacStarting = false;
    if (evacSourceNode) {
      try {
        evacSourceNode.stop();
        evacSourceNode.disconnect();
      } catch {}
      evacSourceNode = null;
    }
    if (evacPulseInterval) {
      clearInterval(evacPulseInterval);
      evacPulseInterval = null;
    }
  }

  async function startEvacAudio() {
    const shouldPlay = state.faults.evac && !state.fcp.hornShutOff && state.soundOn && !document.hidden;
    if (!evacHasCustomAudio || !shouldPlay || evacSourceNode || evacStarting) return;
    const ctx = ensureAudioCtx();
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
        } catch {
          return;
        }
      }
      const stillPlay = state.faults.evac && !state.fcp.hornShutOff && state.soundOn && !document.hidden;
      if (token !== evacLoadToken || !evacAudioBuffer || !stillPlay || evacSourceNode) return;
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

  function probeDefaultEvacAudio() {
    const tryLoadUrl = (url) =>
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => {
          if (buf && !evacHasCustomAudio) {
            stopAlarmLoop();
            evacLoadToken += 1;
            evacRawBytes = buf;
            evacAudioBuffer = null;
            evacHasCustomAudio = true;
            syncAlarmLoop();
            return true;
          }
          return false;
        })
        .catch(() => false);

    tryLoadUrl('./assets/evac.wav?v=48937144').then((loaded) => {
      if (loaded || evacHasCustomAudio) return;
      fetch('/api/has-evac-audio')
        .then((res) => (res.ok ? res.json() : null))
        .then((info) => {
          const url = info && (info.url || (info.available ? './assets/evac.wav' : null));
          if (url && !evacHasCustomAudio) return tryLoadUrl(url);
          return false;
        })
        .catch(() => {});
    });
  }

  // Short synthesized two-tone cue for training only. EVAC keeps its own WAV loop.
  let smokeTimer = null;
  const smokeVoices = new Set();
  const lavatories = { fwd: '前盥洗室', aftL: '后左盥洗室', aftR: '后右盥洗室' };
  function smokeCue() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    [880, 660].forEach((hz, i) => {
      const voice = ctx.createOscillator(), gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.23;
      voice.frequency.value = hz;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      voice.connect(gain).connect(ctx.destination);
      smokeVoices.add(voice);
      voice.onended = () => smokeVoices.delete(voice);
      voice.start(t);
      voice.stop(t + 0.36);
    });
  }
  function syncAlarmLoop() {
    if (!state.soundOn || state.faults.evac || document.hidden || (!state.smoke.resetAck && Object.keys(lavatories).some(k=>state.smoke[k]))) stopPreview();
    const cue = Object.keys(lavatories).some(k => state.smoke[k]) && !state.smoke.resetAck
      && state.soundOn && !document.hidden && !state.faults.evac;
    if (!cue) {
      clearInterval(smokeTimer);
      smokeTimer = null;
      for (const voice of smokeVoices) voice.stop();
      smokeVoices.clear();
    } else if (!smokeTimer) {
      smokeCue();
      smokeTimer = setInterval(smokeCue, 2100);
    }
    const shouldPlay = state.faults.evac && !state.fcp.hornShutOff && state.soundOn && !document.hidden;
    if (!shouldPlay) {
      stopAlarmLoop();
      return;
    }
    if (evacHasCustomAudio) {
      if (evacPulseInterval) {
        clearInterval(evacPulseInterval);
        evacPulseInterval = null;
      }
      if (!evacSourceNode && !evacStarting) startEvacAudio();
    } else if (!evacPulseInterval) {
      playEvacPulse();
      evacPulseInterval = setInterval(playEvacPulse, 600);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelHolds();
    syncAlarmLoop();
  });

  // ==================== 告警汇总与「注意」弹窗 ====================
  function collectCautionItems() {
    const items = [];
    if (state.waste.level === 'full100') {
      items.push({ text: '废水箱水位100%', page: 'waste', level: 'red' });
    }
    if (state.smoke.fwd) {
      items.push({ text: '前盥洗室烟雾告警', page: 'smoke', level: 'red' });
    }
    if (state.smoke.aftL) {
      items.push({ text: '后左盥洗室烟雾告警', page: 'smoke', level: 'red' });
    }
    if (state.smoke.aftR) {
      items.push({ text: '后右盥洗室烟雾告警', page: 'smoke', level: 'red' });
    }
    if (state.water.pct < 10) {
      items.push({ text: `清水箱剩余水量过低 (${state.water.pct}%)`, page: 'water', level: 'amber' });
    }
    if (state.water.service === 'maint') {
      items.push({ text: '水系统正在维护', page: 'water', level: 'amber' });
    }
    if (state.water.fault !== 'none') {
      items.push({ text: state.water.fault === 'partial' ? '水系统部分可用' : '水系统不可使用', page: 'water', level: state.water.fault === 'partial' ? 'amber' : 'red' });
    }
    if (state.waste.service === 'maint') items.push({text:'废水系统正在维护',page:'waste',level:'amber'});
    if (state.waste.fault !== 'none') items.push({ text: state.waste.fault === 'partial' ? '废水系统部分功能可用' : '废水系统功能不可用',page:'waste',level:state.waste.fault === 'partial' ? 'amber':'red' });
    for (const [id,label] of Object.entries(lavatories)) {
      if (state.waste.lavFaults[id]) items.push({text:label+'故障',page:'waste',level:'red'});
    }
    if (state.heat.fwdFault) items.push({ text: '前服务区加热器故障', page: 'heat', level: 'red' });
    if (state.heat.aftFault) items.push({ text: '后服务区加热器故障', page: 'heat', level: 'red' });
    if (getPaxCommStatus().ecsAttention) items.push({ text: '空地互联系统注意 (ECS ATTENTION)', page: 'paxcomm', level: 'amber' });
    if (state.faults.evac) items.push({ text: '应急撤离指令激活 (EVACUATION)', page: 'status', level: 'red' });
    return items;
  }

  function openCautionModal() {
    dismissBlock();
    const items = collectCautionItems();
    if (el.cautionModalTitle) {
      el.cautionModalTitle.textContent = state.config.lang === 'en' ? 'CAUTION' : '注意';
    }
    if (el.cautionModalBody) {
      el.cautionModalBody.innerHTML = items.length > 0
        ? items.map((it) => `
          <button class="caution-item" data-caution-nav="${it.page}" type="button">
            <span class="caution-dot ${it.level === 'amber' ? 'amber' : ''}"></span>
            <span>${escapeHtml(it.text)}</span>
          </button>
        `).join('')
        : '<div class="caution-item" style="justify-content:center;cursor:default;">当前无注意告警信息</div>';
    }
    if (el.cautionModalBody) translate(el.cautionModalBody);
    if (el.cautionModal) el.cautionModal.classList.remove('hidden');
  }

  function closeCautionModal() {
    if (el.cautionModal) el.cautionModal.classList.add('hidden');
  }

  // ==================== 图标 SVG 工厂 ====================
  function getNavIconSvg(icon) {
    switch (icon) {
      case 'status':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1" fill="currentColor"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1" fill="currentColor"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1" fill="currentColor"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" fill="currentColor"/></svg>';
      case 'lighting':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1.1 1.3 1.2 2.1h4.6c.1-.8.5-1.6 1.2-2.1A6 6 0 0 0 12 3z" fill="currentColor"/></svg>';
      case 'doors':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M5.5 4.5h9v15h-9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10.5 5l5.5 1.5v11l-5.5 1.5z" fill="currentColor"/><circle cx="14.2" cy="12" r="0.9" fill="#202d40"/></svg>';
      case 'temp':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M14 14.3V5.5a2 2 0 1 0-4 0v8.8a3.8 3.8 0 1 0 4 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 10v6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.9" fill="currentColor"/></svg>';
      case 'pax':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><circle cx="13.5" cy="8.2" r="3" fill="currentColor"/><path d="M8 19.5c0-3.1 2.4-5 5.5-5s5.5 1.9 5.5 5z" fill="currentColor"/><circle cx="5.8" cy="14.5" r="1.6" fill="currentColor"/><path d="M4.5 19.5c0-1.6 1.1-2.6 2.5-2.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
      case 'ife':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="currentColor"/><path d="M10 9l5 3-5 3z" fill="#3e4a5b"/></svg>';
      case 'water':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M12 3.5C12 3.5 6.5 10.5 6.5 14.5a5.5 5.5 0 0 0 11 0c0-4-5.5-11-5.5-11z" fill="currentColor"/><path d="M9.3 14.2a2.7 2.7 0 0 0 2.1 2.6" fill="none" stroke="#202d40" stroke-width="1.4" stroke-linecap="round"/></svg>';
      case 'waste':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M12 4.5C12 4.5 9.2 8.2 9.2 10.2a2.8 2.8 0 0 0 5.6 0C14.8 8.2 12 4.5 12 4.5z" fill="currentColor"/><path d="M7.6 12.2C7.6 12.2 5 15.6 5 17.5a2.6 2.6 0 0 0 5.2 0c0-1.9-2.6-5.3-2.6-5.3z" fill="currentColor"/><path d="M16.4 12.2C16.4 12.2 13.8 15.6 13.8 17.5a2.6 2.6 0 0 0 5.2 0c0-1.9-2.6-5.3-2.6-5.3z" fill="currentColor"/></svg>';
      case 'heat':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3L18 18M18 6l-1.7 1.7M7.7 16.3L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      case 'paxcomm':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M3.2 9.8a12.4 12.4 0 0 1 17.6 0M6.2 12.8a8.2 8.2 0 0 1 11.6 0M9.1 15.7a4.2 4.2 0 0 1 5.8 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="18.6" r="1.5" fill="currentColor"/></svg>';
      case 'maint':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M15.8 5.2a3.8 3.8 0 0 0-5 4.8L5.6 15.2a1.4 1.4 0 0 0 2 2l5.2-5.2a3.8 3.8 0 0 0 4.8-5l-2.1 2.1-1.7-.4-.4-1.7z" fill="currentColor"/><path d="M6.8 6l11 11a1.2 1.2 0 0 1-1.7 1.7L5.1 7.7 4.7 5.6z" fill="currentColor" opacity="0.9"/></svg>';
      case 'smoke':
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><path d="M7 18h10M9 14c-1-1.5 1-3 0-4.5M12 14c-1-1.5 1-3 0-4.5M15 14c-1-1.5 1-3 0-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      default:
        return '<svg viewBox="0 0 24 24" class="nav-icon-svg" aria-hidden="true"><circle cx="12" cy="12" r="4.8" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
    }
  }

  function getLightingModeIconSvg(icon, className = 'mode-row-icon') {
    const paths = {
      bag: '<rect x="6" y="8" width="12" height="11" rx="1.8" fill="currentColor"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
      plane: '<path d="M3 14l18-6-7 10-2.5-4-4.5 1.5z" fill="currentColor"/>',
      cruise: '<path d="M3 13h11l5-3-2 5H5z" fill="currentColor"/>',
      sleep: '<path d="M4 12c2.5-2.5 5.5-2.5 8 0s5.5 2.5 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.5" fill="currentColor"/>',
      video: '<rect x="4" y="6" width="16" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 9.5h6M9 12.5h6M9 15.5h4" stroke="currentColor" stroke-width="1.5"/>',
      dining: '<path d="M4 16h16M6 16a6 6 0 0 1 12 0M12 8v2" fill="currentColor" stroke="currentColor" stroke-width="1.5"/>',
      sunrise: '<path d="M4 16h16M7 16a5 5 0 0 1 10 0M12 5v3M6.5 8.5l2 2M17.5 8.5l-2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      dutyfree: '<path d="M7 9h10l1 10H6z" fill="currentColor"/><path d="M9.5 9V7a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
      off: '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 7v5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
      bulb: '<path d="M12 4a5 5 0 0 0-3 9c.5.5.8 1.2.8 2h4.4c0-.8.3-1.5.8-2a5 5 0 0 0-3-9zM10 18h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    };
    return `<svg viewBox="0 0 24 24" class="${className}" aria-hidden="true">${paths[icon] || paths.bulb}</svg>`;
  }

  function getIfeTileIconSvg(icon) {
    switch (icon) {
      case 'disc':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><circle cx="17" cy="18" r="10.5" fill="currentColor"/><circle cx="17" cy="18" r="3" fill="#434c57"/><path d="M24 8v12a2.5 2.5 0 1 1-2-2.4V10l6-1.5V17a2.5 2.5 0 1 1-2-2.4V9" fill="#ffffff" stroke="#434c57" stroke-width="0.8"/></svg>';
      case 'megaphone':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><path d="M4 14h5l17-6v19L9 21H4zM8 14v7M29 9v17M10 22l2 6h4l-2-5" stroke="currentColor" fill="none" stroke-width="2" stroke-linejoin="round"/></svg>';
      case 'safety':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><rect x="6" y="8" width="22" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M14 13l7 3.5-7 3.5z" fill="currentColor"/><circle cx="27" cy="11" r="4" fill="#ffffff"/><path d="M25.5 11l1 1 2-2" fill="none" stroke="#434c57" stroke-width="1.4"/></svg>';
      case 'film':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><path d="M4 10h28M6 11v17h24V11M14 30h8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9" y="13" width="18" height="12" fill="currentColor"/></svg>';
      case 'globe':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><circle cx="18" cy="18" r="10.5" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="18" cy="18" rx="5" ry="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 15h20M8 21h20M18 7.5v21" stroke="currentColor" stroke-width="1.4"/></svg>';
      case 'gear':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><circle cx="18" cy="18" r="4.5" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="18" cy="18" r="7" fill="none" stroke="currentColor" stroke-width="6"/><path d="M18 5v4M18 27v4M5 18h4M27 18h4M9 9l3 3M24 24l3 3M27 9l-3 3M12 24l-3 3" stroke="currentColor" stroke-width="5"/></svg>';
      case 'plane':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><path d="M29 5Q33 3 31 8L22 17 25 29 22 32 16 21 10 26 10 30 8 31 5 26 2 23 4 21 9 22 14 16 3 10 6 7 19 11Z" fill="currentColor"/></svg>';
      case 'cam':
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><circle cx="18" cy="15" r="11" fill="currentColor"/><circle cx="18" cy="15" r="6" fill="#24394a"/><circle cx="18" cy="15" r="4.4" stroke="currentColor" fill="none"/><circle cx="16" cy="13" r="1.5" fill="currentColor"/><path d="M10 30Q10 25 18 25Q26 25 26 30Z" fill="currentColor"/></svg>';
      default:
        return '<svg viewBox="0 0 36 36" class="ife-tile-icon"><path d="M6 5l4 2 2 4 10 10 3-1 7 8-4 4-8-7 1-3-10-10-4-2zM31 7l-6 6-3-3 6-6Q17 2 18 14L5 26Q2 31 9 31L22 18Q33 19 31 7Z" fill="currentColor"/></svg>';
    }
  }

  // ==================== 纯矢量 C919 机身轮廓 ====================
  const FUSELAGE_OUTLINE_PATH = 'M 43 12 H 117 Q 121 12 122 17 L 135 56 Q 138 65 138 75 V 203 Q 138 211 136 220 L 126 282 Q 125 288 120 288 H 40 Q 35 288 34 282 L 24 220 Q 22 211 22 203 V 75 Q 22 65 25 56 L 38 17 Q 39 12 43 12 Z';

  function buildLightingFuselageSvg(modeId, svgClass = 'status-fuselage-svg') {
    const mode = LIGHTING_MODES.find((m) => m.id === modeId) || LIGHTING_MODES[9];
    const uid = `bulb-${modeId}-${svgClass.replace(/[^a-z0-9]/gi, '')}`;
    return `
      <svg viewBox="0 0 160 300" class="${svgClass}" aria-hidden="true">
        <defs>
          <filter id="${uid}-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1.4" stdDeviation="1.4" flood-color="#5a5200" flood-opacity="0.48" />
          </filter>
          <radialGradient id="${uid}-glass" cx="42%" cy="35%" r="62%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="68%" stop-color="#f7fbff" />
            <stop offset="100%" stop-color="#cbd5e1" />
          </radialGradient>
        </defs>
        <path d="${FUSELAGE_OUTLINE_PATH}" fill="#e6f1d4" stroke="#b9c6aa" stroke-width="1.5" />
        <rect x="48" y="30" width="64" height="240" rx="2" fill="${mode.color}" />
        <g transform="translate(62, 121)" filter="url(#${uid}-shadow)">
          <svg viewBox="0 0 24 24" width="36" height="36">
            <path d="M12 4.2a5.1 5.1 0 0 0-3.1 9.1c.5.5.8 1.2.8 2h4.6c0-.8.3-1.5.8-2a5.1 5.1 0 0 0-3.1-9.1z" fill="url(#${uid}-glass)" stroke="#94a3b8" stroke-width="0.65"/>
            <path d="M10.2 8.2a2.6 2.6 0 0 1 2.2-1.8" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/>
            <rect x="9.6" y="15.8" width="4.8" height="2" rx="0.6" fill="#cbd5e1" stroke="#64748b" stroke-width="0.5"/>
            <rect x="10.2" y="18.2" width="3.6" height="1.6" rx="0.6" fill="#94a3b8" stroke="#475569" stroke-width="0.45"/>
            <path d="M12 0.8v2M5.2 4.2l1.4 1.4M18.8 4.2l-1.4 1.4M2.8 10h2.2M19 10h2.2" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/>
          </svg>
        </g>
        <text x="80" y="166" text-anchor="middle" fill="${mode.textColor}" font-size="11.5" font-weight="500">${escapeHtml(mode.label)}</text>
      </svg>
    `;
  }

  function doorState(id) {
    const status = state.doors[id];
    if (status === 'open' || status === 'unknown') return status;
    if (status === 'slideUnknown') return 'unknown';
    if (/^[23]/.test(id) && state.bottle[id.endsWith('L') ? 'left' : 'right'] !== 'ready') return 'unknown';
    return status;
  }

  function buildDoorsFuselageSvg(svgClass = 'status-fuselage-svg') {
    const doorsMarkup = DOOR_META.map((d) => {
      const st = doorState(d.id);
      const w = 9;
      const h = 23;
      const cx = d.x + w / 2;
      const cy = d.y + h / 2;
      let fill = '#6fd826';
      let inner = '';
      if (st === 'disarmed') {
        fill = '#f29c24';
      } else if (st === 'open') {
        fill = '#f29c24';
        inner = `<rect x="${d.x + 2.4}" y="${d.y + 4.2}" width="4.2" height="14.6" fill="#ffffff" />`;
      } else if (st === 'unknown') {
        fill = '#ef4444';
      }
      const isLeft = d.id.endsWith('L');
      const labelX = isLeft ? d.x + 15 : d.x - 6;
      const anchor = isLeft ? 'start' : 'end';
      return `
        <g transform="rotate(${d.tilt} ${cx} ${cy})">
          <rect x="${d.x}" y="${d.y}" width="${w}" height="${h}" fill="${fill}" />
          ${inner}
        </g>
        <text x="${labelX}" y="${d.y + 16}" text-anchor="${anchor}" fill="#374151" font-size="11.5" font-weight="500">${d.id}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 160 300" class="${svgClass}" aria-hidden="true">
        <path d="${FUSELAGE_OUTLINE_PATH}" fill="#e6f1d4" stroke="#b9c6aa" stroke-width="1.5" />
        ${doorsMarkup}
      </svg>
    `;
  }

  function buildStatusTempFuselageSvg() {
    return `
      <svg viewBox="0 0 160 300" class="status-fuselage-svg" aria-hidden="true">
        <path d="${FUSELAGE_OUTLINE_PATH}" fill="#e6f1d4" stroke="#b9c6aa" stroke-width="1.5" />
        <text x="80" y="76" text-anchor="middle" fill="#374151" font-size="15.5" font-weight="500">${state.temp.fwdActual}℃</text>
        <text x="80" y="136" text-anchor="middle" fill="#374151" font-size="10">驾驶舱设定 :${state.temp.cockpitSet}℃</text>
        <text x="80" y="198" text-anchor="middle" fill="#374151" font-size="15.5" font-weight="500">${state.temp.aftActual}℃</text>
        <text x="80" y="256" text-anchor="middle" fill="#374151" font-size="10">驾驶舱设定 :${state.temp.cockpitSet}℃</text>
      </svg>
    `;
  }

  function buildTempZoneFuselageSvg() {
    const fwdActive = state.temp.selectedZone === 'fwd';
    const aftActive = state.temp.selectedZone === 'aft';
    return `
      <svg viewBox="0 0 160 300" class="single-fuselage-svg" aria-label="客舱温区选择">
        <path d="${FUSELAGE_OUTLINE_PATH}" fill="#e6f1d4" stroke="#b9c6aa" stroke-width="1.5" />
        <g data-temp-zone="fwd" style="cursor:pointer;">
          <rect x="40" y="26" width="80" height="92" fill="${fwdActive ? '#b5e4ea' : '#e6f1d4'}" stroke="${fwdActive ? '#63a8e8' : '#a7b49b'}" stroke-width="1.3" stroke-dasharray="3.5 2.5" />
          <text x="80" y="79" text-anchor="middle" fill="#374151" font-size="15" font-weight="500">${state.temp.fwdActual}℃</text>
        </g>
        <text x="80" y="140" text-anchor="middle" fill="#374151" font-size="10">设定温度 :${state.temp.fwdSet} ℃</text>
        <g data-temp-zone="aft" style="cursor:pointer;">
          <rect x="40" y="152" width="80" height="92" fill="${aftActive ? '#b5e4ea' : '#e6f1d4'}" stroke="${aftActive ? '#63a8e8' : '#a7b49b'}" stroke-width="1.3" stroke-dasharray="3.5 2.5" />
          <text x="80" y="209" text-anchor="middle" fill="#374151" font-size="15" font-weight="500">${state.temp.aftActual}℃</text>
        </g>
        <text x="80" y="270" text-anchor="middle" fill="#374151" font-size="10">设定温度 :${state.temp.aftSet} ℃</text>
      </svg>
    `;
  }

  function buildThermometerSvg(setTemp) {
    const clamped = Math.max(15, Math.min(31.5, setTemp));
    const topY = 230 - ((clamped - 15) / 15) * (230 - 74);
    const height = 248 - topY;
    return `
      <svg viewBox="16 0 124 290" class="thermo-svg" aria-hidden="true">
        <text x="48" y="34" text-anchor="middle" fill="#f8fafc" font-size="14">°F</text>
        <text x="108" y="34" text-anchor="middle" fill="#f8fafc" font-size="14">°C</text>
        <text x="44" y="64" text-anchor="end" fill="#f8fafc" font-size="12.5">90°</text>
        <line x1="50" y1="60" x2="62" y2="60" stroke="#ffffff" stroke-width="2" />
        <text x="44" y="114" text-anchor="end" fill="#f8fafc" font-size="12.5">80°</text>
        <line x1="50" y1="110" x2="62" y2="110" stroke="#ffffff" stroke-width="2" />
        <text x="44" y="170" text-anchor="end" fill="#f8fafc" font-size="12.5">70°</text>
        <line x1="50" y1="166" x2="62" y2="166" stroke="#ffffff" stroke-width="2" />
        <text x="44" y="226" text-anchor="end" fill="#f8fafc" font-size="12.5">60°</text>
        <line x1="50" y1="222" x2="62" y2="222" stroke="#ffffff" stroke-width="2" />
        <line x1="94" y1="74" x2="104" y2="74" stroke="#ffffff" stroke-width="2" />
        <text x="110" y="78" fill="#f8fafc" font-size="12.5">30°</text>
        <line x1="94" y1="126" x2="104" y2="126" stroke="#ffffff" stroke-width="2" />
        <text x="110" y="130" fill="#f8fafc" font-size="12.5">25°</text>
        <line x1="94" y1="178" x2="104" y2="178" stroke="#ffffff" stroke-width="2" />
        <text x="110" y="182" fill="#f8fafc" font-size="12.5">20°</text>
        <line x1="94" y1="230" x2="104" y2="230" stroke="#ffffff" stroke-width="2" />
        <text x="110" y="234" fill="#f8fafc" font-size="12.5">15°</text>
        <rect x="70" y="42" width="16" height="212" rx="8" fill="#ffffff" />
        <rect x="70" y="${topY.toFixed(1)}" width="16" height="${height.toFixed(1)}" fill="#4ab7f7" />
        <circle cx="78" cy="256" r="14.5" fill="#4ab7f7" />
      </svg>
    `;
  }

  function buildPaxZoneMapSvg() {
    const zones = [
      { id: 'fwd_l', x: 44, y: 20, w: 34, h: 82, topLav: true, rows: 9, startY: 32, step: 7.2 },
      { id: 'fwd_r', x: 82, y: 20, w: 34, h: 82, topLav: false, rows: 9, startY: 32, step: 7.2 },
      { id: 'mid_l', x: 44, y: 104, w: 34, h: 86, rows: 10, startY: 109, step: 7.6 },
      { id: 'mid_r', x: 82, y: 104, w: 34, h: 86, rows: 10, startY: 109, step: 7.6 },
      { id: 'aft_l', x: 44, y: 192, w: 34, h: 86, botLav: true, rows: 9, startY: 197, step: 7.2 },
      { id: 'aft_r', x: 82, y: 192, w: 34, h: 86, botLav: true, rows: 9, startY: 197, step: 7.2 },
    ];
    const rects = zones.map((z) => {
      const active = state.pax.selectedZone === z.id;
      const hasCallInZone = state.pax.calls.some((c) => c.zone === z.id);
      let fill = 'transparent';
      if (hasCallInZone) fill = '#f5a623';
      else if (active) fill = '#b5e4ea';

      const rows = Array.from({ length: z.rows }, (_, i) => {
        const ry = z.startY + i * z.step;
        return `<rect x="${z.x + 4}" y="${ry.toFixed(1)}" width="${z.w - 8}" height="4.2" fill="none" stroke="#9eab95" stroke-width="0.7" />`;
      }).join('');
      const topLav = z.topLav
        ? `<rect x="${z.x + z.w / 2 - 2.5}" y="${z.y + 4}" width="5" height="5" fill="none" stroke="#9eab95" stroke-width="0.75" />`
        : '';
      const botLav = z.botLav
        ? `<rect x="${z.x + z.w / 2 - 2.5}" y="${z.y + z.h - 9}" width="5" height="5" fill="none" stroke="#9eab95" stroke-width="0.75" />`
        : '';

      return `
        <g data-pax-zone="${z.id}" style="cursor:pointer;">
          <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="${fill}" stroke="${active ? '#5ea4e5' : '#9eab95'}" stroke-width="1" stroke-dasharray="2.5 2" />
          ${topLav}
          ${rows}
          ${botLav}
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 160 300" class="pax-zone-svg" aria-label="乘客服务区域选择">
        <path d="${FUSELAGE_OUTLINE_PATH}" fill="#e6f1d4" stroke="#b9c6aa" stroke-width="1.5" />
        ${rects}
      </svg>
    `;
  }

  // ==================== 前客舱控制板 & 侧栏渲染 ====================
  function renderFcpStrip() {
    if (el.fcpEmerGuard) el.fcpEmerGuard.classList.toggle('open', state.fcp.emerGuardOpen);
    if (el.fcpEmerLed) el.fcpEmerLed.className = `fcp-sw-led ${state.fcp.emerLight ? 'on-green' : ''}`;
    if (el.fcpWork1Led) el.fcpWork1Led.className = `fcp-sw-led ${state.fcp.work1 ? 'on-green' : ''}`;
    if (el.fcpWork2Led) el.fcpWork2Led.className = `fcp-sw-led ${state.fcp.work2 ? 'on-green' : ''}`;
    if (el.fcpGalleyLed) el.fcpGalleyLed.className = `fcp-sw-led ${state.fcp.galley ? 'on-green' : ''}`;
    if (el.fcpEvacInd) el.fcpEvacInd.classList.toggle('active', state.faults.evac);
    if (el.fcpHornLed) el.fcpHornLed.className = `fcp-sw-led ${state.fcp.hornShutOff ? 'on-amber' : ''}`;
    if (el.fcpEvacGuard) el.fcpEvacGuard.classList.toggle('open', state.fcp.evacGuardOpen);
    if (el.fcpEvacCmdLed) el.fcpEvacCmdLed.className = `fcp-sw-led ${state.faults.evac ? 'on-red' : ''}`;
  }

  const trainingInputs = document.querySelectorAll('[data-training]');
  const doorSelect = document.getElementById('training-door');
  const doorValue = document.getElementById('training-door-state');
  function addOptions(select, options) {
    for (const [value,label] of Object.entries(options)) select.add(new Option(label,value));
  }
  if (doorSelect && doorValue) {
    addOptions(doorSelect,Object.fromEntries(DOOR_META.map(d=>[d.id,d.id])));
    addOptions(doorValue,{armed:'预位',disarmed:'解除预位',open:'打开',unknown:'关闭状态未知',slideUnknown:'预位状态未知'});
    doorSelect.onchange = () => { doorValue.value = state.doors[doorSelect.value]; };
    doorValue.onchange = () => { state.doors[doorSelect.value] = doorValue.value; render(); };
  }
  const cylinderOptions = {ready:'就绪', unavailable:'未就绪', unknown:'未知'};
  const wapOptions = { normal: '正常', fault: '故障', off: '关闭/未知' };
  const trainingOptions = {
    service:{normal:'正常',maint:'维护'}, fault:{none:'无',partial:'部分可用',unusable:'不可用'},
    level:{lt75:'<75%',gt75:'>75%',full100:'100%'}, left:cylinderOptions, right:cylinderOptions,
    wap01: wapOptions, wap02: wapOptions, wap03: wapOptions,
  };
  function trainingGroup(group) {
    if (group === 'lavFaults') return state.waste.lavFaults;
    if (group === 'wap') return state.paxcomm.wap;
    return state[group];
  }
  trainingInputs.forEach(input => {
    const [group,key] = input.dataset.training.split('.');
    if (input.tagName === 'SELECT') addOptions(input, trainingOptions[key]);
    input.onchange = () => {
      trainingGroup(group)[key] = input.type === 'checkbox' ? input.checked : input.value;
      render();
      if (key === 'level' && input.value === 'full100') openCautionModal();
    };
  });
  const failIfe = document.getElementById('ife-failure'), skipIfe = document.getElementById('ife-skip');
  if (failIfe) failIfe.onclick = () => { resetIfe(true); goToPage('ife'); };
  if (skipIfe) skipIfe.onclick = () => {
    if (state.ife.failed || !state.ife.readyAt) return;
    state.ife.readyAt = Date.now();
    el.ifeResetToast.classList.add('hidden');
    render();
  };
  function renderSidebar() {
    if (doorSelect && doorValue) doorValue.value = state.doors[doorSelect.value];
    if (skipIfe) skipIfe.disabled = !state.ife.readyAt || state.ife.failed || Date.now() >= state.ife.readyAt;
    trainingInputs.forEach(input => {
      const [group,key] = input.dataset.training.split('.');
      input[input.type === 'checkbox' ? 'checked':'value'] = trainingGroup(group)[key];
    });
    if (el.btnToggleRecirc) el.btnToggleRecirc.textContent = 'RECIRC 风扇：' + (state.heat.recircOn ? '开':'关');
    if (el.btnToggleAirborne) el.btnToggleAirborne.textContent = '飞行阶段：' + (state.airborne ? '空中':'地面');
    if (el.btnToggleFlightlock) el.btnToggleFlightlock.textContent = '飞行锁：' + ({locked:'锁定',unlocked:'未锁定',unknown:'未知'})[state.flightLock];
    const items = NAV_PAGES[state.sidebarPage] || NAV_PAGES[0];
    const isEn = state.config.lang === 'en';
    el.sidebarNav.parentElement.lang = isEn ? 'en' : 'zh-CN';
    el.sidebarNav.innerHTML = items.map((item) => `
      <button class="nav-item ${state.page === item.id ? 'active' : ''}" data-nav="${item.id}" type="button">
        ${getNavIconSvg(item.icon)}
        <span>${isEn ? item.labelEn : item.labelZh}</span>
      </button>
    `).join('');

    if (el.btnSidebarPrev) {
      el.btnSidebarPrev.classList.toggle('hidden', state.sidebarPage === 0);
    }
    if (el.btnSidebarMore) {
      el.btnSidebarMore.classList.toggle('hidden', state.sidebarPage >= NAV_PAGES.length - 1);
    }

    const cautionItems = collectCautionItems();
    const hasAlert = cautionItems.length > 0;
    if (!el.cautionModal.classList.contains('hidden')) openCautionModal();
    el.btnCaution.textContent = isEn ? 'CAUTION' : '注意';
    el.btnCaution.classList.toggle('has-alert', hasAlert);

    if (el.topbarPaxCallIcon) {
      el.topbarPaxCallIcon.classList.toggle('hidden', state.pax.calls.length === 0);
    }
    if (el.topbarEcsIcon) {
      el.topbarEcsIcon.classList.toggle('hidden', !getPaxCommStatus().ecsAttention);
    }

    if (el.topbarAlertPill) {
      if (state.faults.evac) {
        el.topbarAlertPill.textContent = '⚠ EVACUATION COMMAND ACTIVE';
        el.topbarAlertPill.classList.remove('hidden');
      } else if (state.smoke.fwd || state.smoke.aftL || state.smoke.aftR) {
        el.topbarAlertPill.textContent = '⚠ ' + (isEn ? 'LAV SMOKE' : '盥洗室烟雾告警');
        for (const [id, label] of Object.entries(lavatories)) {
          if (!state.smoke[id]) continue;
          const lamp = document.createElement('span');
          lamp.className = 'call-lamp' + (state.smoke.resetAck ? '' : ' flashing');
          lamp.textContent = { fwd:'FWD', aftL:'AFT L', aftR:'AFT R' }[id];
          lamp.title = isEn ? lamp.textContent : label;
          el.topbarAlertPill.append(lamp);
        }
        el.topbarAlertPill.classList.remove('hidden');
      } else {
        el.topbarAlertPill.classList.add('hidden');
      }
    }

    if (el.lcdBrightnessLayer) {
      const b = 0.7 + (state.brightness / 100) * 0.35;
      el.lcdBrightnessLayer.style.setProperty('--lcd-brightness', b.toFixed(2));
    }

    if (el.clockTz) el.clockTz.textContent = state.config.tzLabel;
    if (el.clockDestLabel) el.clockDestLabel.textContent = isEn ? 'DEST: ' : '目的地：';
    if (el.clockDest) el.clockDest.textContent = state.destination;

    renderFcpStrip();
  }

  // ==================== 各功能页渲染 ====================
  function renderStatusPage() {
    const alerts = [];
    if (state.cockpitCallMsg) alerts.push(`● ${state.cockpitCallMsg}`);
    if (state.faults.evac) alerts.push('应急撤离指令激活');
    if (state.smoke.fwd) alerts.push('前盥洗室烟雾告警');
    if (state.smoke.aftL) alerts.push('后左盥洗室烟雾告警');
    if (state.smoke.aftR) alerts.push('后右盥洗室烟雾告警');
    if (state.waste.level === 'full100') alerts.push('废水箱水位100%');
    if (state.pax.calls.length > 0) alerts.push(`待应答呼叫 ${state.pax.calls.length} 条`);

    el.lcdCanvas.innerHTML = `
      <div class="page-status">
        <div class="status-info-bar">
          <span>客舱状态信息：</span>
          <span class="status-info-text">${escapeHtml(alerts.join(' · '))}</span>
        </div>
        <div class="status-tri-grid">
          <div class="status-col">
            ${buildLightingFuselageSvg(state.lighting.currentMode)}
            <div class="status-col-label">客舱照明</div>
          </div>
          <div class="status-col">
            ${buildDoorsFuselageSvg()}
            <div class="status-col-label">舱门状态</div>
          </div>
          <div class="status-col">
            ${buildStatusTempFuselageSvg()}
            <div class="status-col-label">客舱温度</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderLightingPage() {
    const curMode = LIGHTING_MODES.find((m) => m.id === state.lighting.currentMode) || LIGHTING_MODES[9];
    const presetMode = LIGHTING_MODES.find((m) => m.id === state.lighting.presetMode) || curMode;

    const modesHtml = LIGHTING_MODES.map((m) => `
      <button class="lighting-mode-row ${state.lighting.selectedMode === m.id ? 'selected' : ''}" data-light-mode="${m.id}" type="button">
        ${getLightingModeIconSvg(m.icon)}
        <span>${m.label}</span>
      </button>
    `).join('');

    const durHtml = LIGHTING_DURATIONS.map((d) => `
      <button class="duration-row ${state.lighting.selectedDuration === d ? 'selected' : ''}" data-light-dur="${d}" type="button">
        ${d} 分钟
      </button>
    `).join('');

    el.lcdCanvas.innerHTML = `
      <div class="page-lighting">
        <div class="lighting-preview-box">
          ${buildLightingFuselageSvg(state.lighting.currentMode, 'single-fuselage-svg')}
        </div>
        <div class="c919-card lighting-card">
          <div class="c919-card-header">模式选择</div>
          <div class="lighting-card-body">
            <div class="lighting-col">
              <div class="lighting-meta-line">当前模式：${curMode.label}</div>
              <div class="lighting-mode-list">${modesHtml}</div>
            </div>
            <div class="lighting-col lighting-right-col">
              <div>
                <div class="lighting-meta-line">预置模式：${presetMode.label}</div>
                <div class="lighting-countdown-line" id="lighting-countdown">倒计时 :${formatHms(state.lighting.countdownSec)}</div>
                <div class="duration-list">${durHtml}</div>
              </div>
              <div class="lighting-actions">
                <button class="c919-btn lighting-action-btn " id="btn-light-run" type="button">运行</button>
                <button class="c919-btn lighting-action-btn ${state.lighting.paused ? 'active-blue' : ''}" id="btn-light-pause" type="button">暂停</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDoorsPage() {
    const warnings = [];
    for (const side of ['left','right']) {
      const bottle = state.bottle[side];
      if (bottle !== 'ready') warnings.push({text: (side === 'left' ? '左' : '右') + '侧滑梯充气瓶' +
        (bottle === 'unknown' ? '状态未知' : '未就绪'), cls:'door-warn-line', color:'#f87171'});
    }
    DOOR_META.forEach((d) => {
      const st = state.doors[d.id];
      if (st === 'disarmed' || st === 'open') {
        warnings.push({ text: `${d.label}滑梯解除预位`, cls: 'door-warn-line' });
      } else if (st === 'slideUnknown') {
        warnings.push({text:d.label + '滑梯预位状态未知', cls:'door-warn-line', color:'#f87171'});
      } else if (st === 'unknown') {
        warnings.push({ text: `${d.label}关闭状态未知`, cls: 'door-warn-line', color: '#f87171' });
      }
    });
    DOOR_META.forEach((d) => {
      if (state.doors[d.id] === 'open') {
        warnings.push({ text: `${d.label}打开`, cls: 'door-warn-line' });
      }
    });
    if (state.airborne && state.flightLock !== 'locked') {
      warnings.push({
        text: state.flightLock === 'unlocked' ? '客舱门/应急出口飞行锁未锁定' : '客舱门/应急出口飞行锁锁定状态未知',
        cls: 'door-warn-line',
      });
    }

    const listHtml = warnings.length > 0
      ? warnings.map((w) => `<div class="${w.cls}" ${w.color ? `style="color:${w.color}"` : ''}>${escapeHtml(w.text)}</div>`).join('')
      : '<div class="door-ok-line">全部舱门已关闭且滑梯预位</div>';

    el.lcdCanvas.innerHTML = `
      <div class="page-doors">
        <div class="lighting-preview-box">
          ${buildDoorsFuselageSvg('single-fuselage-svg')}
        </div>
        <div class="c919-card doors-card">
          <div class="c919-card-header">舱门状态</div>
          <div class="doors-list-body">${listHtml}</div>
        </div>
      </div>
    `;
  }

  function renderTempPage() {
    const isFwd = state.temp.selectedZone === 'fwd';
    const setVal = isFwd ? state.temp.fwdSet : state.temp.aftSet;
    const minT = state.temp.cockpitSet - 2;
    const maxT = state.temp.cockpitSet + 2;

    el.lcdCanvas.innerHTML = `
      <div class="page-temp">
        <div class="temp-zone-col">
          <div class="zone-col-title">区域选择</div>
          ${buildTempZoneFuselageSvg()}
        </div>
        <div class="c919-card temp-card">
          <div class="c919-card-header">${isFwd ? '前舱温度调节' : '后舱温度调节'}</div>
          <div class="temp-card-body">
            <div class="temp-cockpit-line">驾驶舱设定： ${state.temp.cockpitSet}℃ </div>
            <div class="temp-control-grid">
              <div class="thermo-frame">${buildThermometerSvg(setVal)}</div>
              <div class="temp-stepper-col">
                <div class="temp-stepper-stack">
                  <button class="temp-step-btn" id="btn-temp-up" ${setVal >= maxT ? 'disabled style="opacity:0.45;"' : ''} type="button">+</button>
                  <div class="temp-set-readout" id="temp-set-readout">${setVal}℃</div>
                  <button class="temp-step-btn" id="btn-temp-down" ${setVal <= minT ? 'disabled style="opacity:0.45;"' : ''} type="button">−</button>
                </div>
                <button class="c919-btn temp-reset-btn" id="btn-temp-reset" type="button">复位</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  const seatIds = Object.values(PAX_ZONES).flatMap(zone =>
    zone.rows.flatMap(row => row.cols.filter(Boolean).map(col => row.num + col)));
  function lit(id) {
    return state.pax.readingSeats[id] ?? state.pax.readingAll;
  }
  function dismissBlock() {
    pendingSeat = null;
    confirmBox.classList.add('hidden');
  }
  document.getElementById('block-no').onclick = dismissBlock;
  document.getElementById('block-yes').onclick = () => {
    if (!pendingSeat) return;
    playTouchBeep();
    state.pax.inhibitedSeats[pendingSeat] = true;
    state.pax.calls = state.pax.calls.filter(c => c.seatId !== pendingSeat);
    dismissBlock();
    render();
  };

  function renderPaxPage() {
    state.pax.callScroll = Math.max(0, Math.min(state.pax.callScroll, state.pax.calls.length - 3));
    if (!state.pax.calls.some(c => c.id === state.pax.selectedCallId)) state.pax.selectedCallId = null;
    const zone = PAX_ZONES[state.pax.selectedZone] || PAX_ZONES.fwd_l;
    const bulbSvg = '<svg viewBox="0 0 16 16" class="seat-bulb-svg" aria-hidden="true"><path d="M8 2a4 4 0 0 0-2.4 7.2c.4.3.6.8.7 1.3h3.4c.1-.5.3-1 .7-1.3A4 4 0 0 0 8 2zM6.5 12.2h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
    const inhibitSvg = '<svg viewBox="0 0 16 16" class="seat-inhibit-svg" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.8 12.2L12.2 3.8" stroke="currentColor" stroke-width="1.6"/></svg>';

    let topLavRow = '';
    if (zone.hasLavTop) {
      topLavRow = `
        <div class="seat-row">
          <div class="seat-row-label">FL<br/>LAV</div>
          <div class="seat-cell" style="cursor:default;"></div>
          <div class="seat-cell-empty"></div>
          <div class="seat-cell-empty"></div>
        </div>
      `;
    }

    const rowsHtml = zone.rows.map((r) => {
      const cells = r.cols.map((col) => {
        if (!col) return '<div class="seat-cell-empty"></div>';
        const seatId = `${r.num}${col}`;
        const isSel = state.pax.selectedSeat === seatId;
        const isLit = lit(seatId);
        const isInhibited = !!state.pax.inhibitedSeats[seatId];
        const hasCall = state.pax.calls.some((c) => c.seatId === seatId);
        return `
          <button class="seat-cell ${isSel ? 'selected' : ''} ${hasCall ? 'has-call' : ''} ${isInhibited ? 'is-inhibited' : ''}" data-seat-id="${seatId}" type="button" title="${seatId}">
            ${isInhibited ? inhibitSvg : ''}
            ${isLit ? bulbSvg : ''}
          </button>
        `;
      }).join('');
      return `<div class="seat-row"><div class="seat-row-label">${r.num}</div>${cells}</div>`;
    }).join('');

    let bottomLavRow = '';
    if (zone.hasLavBottom) {
      bottomLavRow = `
        <div class="seat-row">
          <div class="seat-row-label">${zone.hasLavBottom.replace('\n', '<br/>')}</div>
          <div class="seat-cell" style="cursor:default;"></div>
          <div class="seat-cell-empty"></div>
          <div class="seat-cell-empty"></div>
        </div>
      `;
    }

    const visibleCalls = state.pax.calls.slice(state.pax.callScroll, state.pax.callScroll + 3);
    const callRowsHtml = [0, 1, 2].map((i) => {
      const item = visibleCalls[i];
      if (!item) return `<div class="pax-call-row ${i % 2 === 1 ? 'alt' : ''}"></div>`;
      const isSelectedCall = state.pax.selectedCallId === item.id;
      return `
        <div class="pax-call-row ${i % 2 === 1 ? 'alt' : ''} is-active ${isSelectedCall ? 'selected-call' : ''}" data-select-call="${item.id}" title="选中后点击右上角垃圾桶删除">
          <span>${escapeHtml(item.label)}</span>
        </div>
      `;
    }).join('');

    const hasSeat = !!state.pax.selectedSeat;
    const seatLit = hasSeat && lit(state.pax.selectedSeat);
    const seatInhibited = hasSeat && !!state.pax.inhibitedSeats[state.pax.selectedSeat];

    el.lcdCanvas.innerHTML = `
      <div class="page-pax">
        <div class="pax-zone-col">
          <div class="zone-col-title">区域选择</div>
          ${buildPaxZoneMapSvg()}
        </div>
        <div class="pax-seat-grid-box">
          ${topLavRow}
          ${rowsHtml}
          ${bottomLavRow}
        </div>
        <div class="pax-right-col">
          <div class="c919-card pax-call-card">
            <div class="c919-card-header pax-call-header-row">
              <span>呼叫信息</span>
              <button class="pax-call-del-btn ${state.pax.calls.length ? '' : 'hidden'}" id="btn-call-delete" type="button" title="删除选中的呼叫信息">🗑</button>
            </div>
            <div class="pax-call-body">
              <div class="pax-call-list">${callRowsHtml}</div>
              <div class="pax-scroll-col">
                <button class="pax-scroll-btn" id="btn-call-up" type="button">▲</button>
                <button class="pax-scroll-btn" id="btn-call-down" type="button">▼</button>
              </div>
            </div>
          </div>
          <div class="c919-card pax-ctrl-card">
            <div class="c919-card-header">乘客服务与功能控制</div>
            <div class="pax-ctrl-body">
              <div class="pax-ctrl-row">
                <div class="pax-ctrl-label">阅读灯:</div>
                <button class="c919-btn pax-ctrl-btn ${hasSeat && seatLit ? 'active-blue' : ''}" id="btn-seat-rl-on" ${hasSeat ? '' : 'disabled'} type="button">打开</button>
                <button class="c919-btn pax-ctrl-btn" id="btn-seat-rl-off" ${hasSeat ? '' : 'disabled'} type="button">关闭</button>
              </div>
              <div class="pax-ctrl-row">
                <div class="pax-ctrl-label">阅读灯控制:</div>
                <button class="c919-btn pax-ctrl-btn ${seatIds.every(lit) ? 'active-blue' : ''}" id="btn-rl-all-on" type="button">全开</button>
                <button class="c919-btn pax-ctrl-btn" id="btn-rl-all-off" type="button">全关</button>
              </div>
              <div class="pax-ctrl-row">
                <div class="pax-ctrl-label">指示灯控制:</div>
                <button class="c919-btn pax-ctrl-btn ${state.pax.signAll === true ? 'active-blue' : ''}" id="btn-sign-all-on" type="button">全开</button>
                <button class="c919-btn pax-ctrl-btn ${state.pax.signAll === false ? 'active-blue' : ''}" id="btn-sign-all-off" type="button">全关</button>
              </div>
              <div class="pax-ctrl-row">
                <div class="pax-ctrl-label">呼叫屏蔽:</div>
                <button class="c919-btn pax-ctrl-btn ${seatInhibited ? 'active-blue' : ''}" id="btn-call-inhibit" ${hasSeat ? '' : 'disabled'} type="button">屏蔽</button>
                <button class="c919-btn pax-ctrl-btn" id="btn-call-uninhibit" ${hasSeat ? '' : 'disabled'} type="button">取消</button>
              </div>
              <div class="pax-ctrl-row">
                <div class="pax-ctrl-label">情景灯:</div>
                <button class="c919-btn pax-ctrl-btn ${state.pax.sceneEnable === true ? 'active-blue' : ''}" id="btn-scene-on" ${seatIds.every(lit) ? 'disabled' : ''} type="button">使能</button>
                <button class="c919-btn pax-ctrl-btn ${state.pax.sceneEnable === false ? 'active-blue' : ''}" id="btn-scene-off" type="button">不使能</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  const catalogs = {bgm:BGM_CATALOG, pa:PA_CATALOG, safety:SAFETY_VIDEO_CATALOG};
  function sortCatalog(media, kind) {
    const order = catalogs[kind].map(t => t.id);
    media.available.sort((a,b) => order.indexOf(a) - order.indexOf(b));
  }
  let preview = null;
  function stopPreview() {
    if (!preview) return;
    clearInterval(preview.timer);
    if (preview.voice) preview.voice.stop();
    state.ife[preview.kind].previewing = false;
    preview = null;
  }
  function togglePreview(kind) {
    const m = state.ife[kind];
    const id = m.selectedAvail || m.selectedPlay || m.playlist[0];
    const same = preview && preview.id === id;
    stopPreview();
    if (same || !id) return render();
    const track = catalogs[kind].find(t => t.id === id);
    preview = {kind,id,elapsed:0};
    m.previewing = true;
    // Short training cue only; no airline recording is shipped.
    if (state.soundOn && kind !== 'safety' && !state.faults.evac && !smokeTimer) {
      const ctx = ensureAudioCtx();
      if (ctx) {
        const voice = ctx.createOscillator(), g = ctx.createGain();
        const t = ctx.currentTime;
        [392,494,587,494].forEach((hz,i) => {
          const start = t+i*0.32;
          voice.frequency.setValueAtTime(hz, start);
          g.gain.setValueAtTime(0, start);
          g.gain.linearRampToValueAtTime(m.volume*0.0008, start+0.02);
          g.gain.linearRampToValueAtTime(0, start+0.3);
        });
        voice.connect(g).connect(ctx.destination);
        voice.start(); voice.stop(t+1.3);
        preview.voice = voice;
        voice.onended = () => { if (preview?.voice === voice) preview.voice = null; };
      }
    }
    preview.timer = setInterval(() => {
      if (++preview.elapsed >= track.sec) stopPreview();
      render();
    },1000);
    render();
  }

  function renderIfeAudioSplitPage(kind, titleLeft, catalog) {
    const media = state.ife[kind];
    const activeTrackId = preview?.id || media.playingId || media.playlist[0];
    const activeTrack = catalog.find((t) => t.id === activeTrackId);
    const totalSec = activeTrack ? activeTrack.sec : 0;
    const elapsedSec = preview ? preview.elapsed : media.playingId ? media.elapsed : 0;
    const pct = totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0;

    const availHtml = media.available.map((id) => {
      const t = catalog.find((x) => x.id === id);
      if (!t) return '';
      return `
        <button class="media-list-item ${media.selectedAvail === id ? 'selected' : ''}" data-media-avail="${id}" data-media-kind="${kind}" type="button">
          <span class="media-list-item-text">${escapeHtml(t.title)}</span>
        </button>
      `;
    }).join('');

    const playHtml = media.playlist.map((id) => {
      const t = catalog.find((x) => x.id === id);
      if (!t) return '';
      const isPlaying = media.playingId === id;
      const isSel = media.selectedPlay === id || isPlaying;
      return `
        <button class="media-list-item ${isSel ? 'selected' : ''}" data-media-play="${id}" data-media-kind="${kind}" type="button">
          <span class="media-list-item-text">${escapeHtml(t.title)}</span>
          ${isPlaying ? '<span class="media-playing-tag">播放中</span>' : ''}
        </button>
      `;
    }).join('');

    el.lcdCanvas.innerHTML = `
      <div class="page-ife-sub">
        <div class="ife-back-row">
          <button class="ife-back-btn" id="btn-ife-back" type="button">‹ 返回</button>
        </div>
        <div class="media-split-layout">
          <div class="media-lists-row">
            <div class="c919-card media-list-card">
              <div class="c919-card-header">${titleLeft}</div>
              <div class="media-list-scroll">${availHtml}</div>
            </div>
            <div class="media-mid-col">
              <div class="media-arrow-stack">
                <button class="c919-btn media-arrow-btn" id="btn-media-add" data-media-kind="${kind}" type="button">➡</button>
                <button class="c919-btn media-arrow-btn" id="btn-media-remove" data-media-kind="${kind}" type="button">⬅</button>
              </div>
              <div class="media-play-pair">
                <button class="c919-btn media-small-btn ${media.playingId ? 'active-blue' : ''}" id="btn-media-start" data-media-kind="${kind}" type="button">播放</button>
                <button class="c919-btn media-small-btn ${media.previewing ? 'active-blue' : ''}" id="btn-media-preview" data-media-kind="${kind}" type="button">试听</button>
              </div>
            </div>
            <div class="c919-card media-list-card">
              <div class="c919-card-header">播放列表</div>
              <div class="media-list-scroll">
                ${playHtml}
                <div class="media-clear-wrap">
                  <button class="c919-btn media-clear-btn" id="btn-media-clear" data-media-kind="${kind}" type="button">清空</button>
                </div>
              </div>
            </div>
          </div>

          <div class="media-player-bar">
            <div class="player-progress-row">
              <span>${formatMs(elapsedSec)}</span>
              <div class="player-track">
                <div class="player-fill" style="width:${pct.toFixed(1)}%"></div>
                <div class="player-thumb" style="left:${pct.toFixed(1)}%"></div>
              </div>
              <span>${formatMs(preview || media.playingId ? totalSec : 0)}</span>
            </div>
            <div class="player-controls-row">
              <div class="transport-group">
                <button class="transport-icon-btn" id="btn-tr-prev" data-media-kind="${kind}" type="button">⏮</button>
                <button class="transport-icon-btn ${media.playingId && !media.paused ? 'active' : ''}" id="btn-tr-pause" data-media-kind="${kind}" type="button">⏸</button>
                <button class="transport-icon-btn" id="btn-tr-stop" data-media-kind="${kind}" type="button">⏹</button>
                <button class="transport-icon-btn" id="btn-tr-next" data-media-kind="${kind}" type="button">⏭</button>
              </div>
              <div class="volume-inline">
                <span>音量${media.volume}%</span>
                <button class="c919-btn vol-step-btn" id="btn-vol-down" data-media-kind="${kind}" type="button">−</button>
                <button class="c919-btn vol-step-btn" id="btn-vol-up" data-media-kind="${kind}" type="button">+</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSafetyVideoPage() {
    const media = state.ife.safety;
    const activeTrack = SAFETY_VIDEO_CATALOG.find((t) => t.id === (preview?.id || media.playingId || media.playlist[0]));
    const totalSec = activeTrack ? activeTrack.sec : 0;
    const elapsedSec = preview ? preview.elapsed : media.playingId ? media.elapsed : 0;
    const pct = totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0;

    const availHtml = media.available.map((id) => {
      const t = SAFETY_VIDEO_CATALOG.find((x) => x.id === id);
      if (!t) return '';
      return `
        <button class="media-list-item ${media.selectedAvail === id ? 'selected' : ''}" data-media-avail="${id}" data-media-kind="safety" type="button">
          <span class="media-list-item-text">${escapeHtml(t.title)}</span>
        </button>
      `;
    }).join('');

    const playHtml = media.playlist.map((id) => {
      const t = SAFETY_VIDEO_CATALOG.find((x) => x.id === id);
      if (!t) return '';
      const isPlaying = media.playingId === id;
      return `
        <button class="media-list-item ${media.selectedPlay === id || isPlaying ? 'selected' : ''}" data-media-play="${id}" data-media-kind="safety" type="button">
          <span class="media-list-item-text">${escapeHtml(t.title)}</span>
          ${isPlaying ? '<span class="media-playing-tag">播放中</span>' : ''}
        </button>
      `;
    }).join('');

    el.lcdCanvas.innerHTML = `
      <div class="page-ife-sub">
        <div class="ife-back-row">
          <button class="ife-back-btn" id="btn-ife-back" type="button">‹ 返回</button>
        </div>
        <div class="video-safety-layout">
          <div class="video-left-col">
            <div class="video-lists-pair">
              <div class="c919-card media-list-card">
                <div class="c919-card-header">安全须知列表</div>
                <div class="media-list-scroll">${availHtml}</div>
              </div>
              <div class="media-mid-col" style="justify-content:center;">
                <div class="media-arrow-stack">
                  <button class="c919-btn media-arrow-btn" style="width:7.2cqw;" id="btn-media-add" data-media-kind="safety" type="button">➡</button>
                  <button class="c919-btn media-arrow-btn" style="width:7.2cqw;" id="btn-media-remove" data-media-kind="safety" type="button">⬅</button>
                </div>
              </div>
              <div class="c919-card media-list-card">
                <div class="c919-card-header">播放列表</div>
                <div class="media-list-scroll">
                  ${playHtml}
                  <div class="media-clear-wrap">
                    <button class="c919-btn media-clear-btn" style="width:7.4cqw;" id="btn-media-clear" data-media-kind="safety" type="button">清空</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="c919-card overhead-ctrl-card">
              <div class="c919-card-header" style="justify-content:center;">头顶显示器亮度和音量调节</div>
              <div class="overhead-ctrl-body">
                <div class="volume-inline">
                  <span>亮度${media.brightness}</span>
                  <button class="c919-btn vol-step-btn" id="btn-ovh-brt-down" type="button">−</button>
                  <button class="c919-btn vol-step-btn" id="btn-ovh-brt-up" type="button">+</button>
                </div>
                <div class="volume-inline">
                  <span>音量${media.volume}%</span>
                  <button class="c919-btn vol-step-btn" id="btn-vol-down" data-media-kind="safety" type="button">−</button>
                  <button class="c919-btn vol-step-btn" id="btn-vol-up" data-media-kind="safety" type="button">+</button>
                </div>
              </div>
            </div>
          </div>

          <div class="video-right-preview">
            <div class="video-screen-box">
              ${(media.playingId || media.previewing) ? `
                <div class="video-playing-overlay">
                  <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" fill="rgba(56,189,248,0.2)" stroke="#68b2f5" stroke-width="2" />
                    <path d="M19 16l13 8-13 8z" fill="#68b2f5" />
                  </svg>
                  <div>${escapeHtml(activeTrack ? activeTrack.title : '安全须知视频预览')}</div>
                </div>
              ` : ''}
              <div class="player-progress-row">
                <span>${formatMs(elapsedSec)}</span>
                <div class="player-track">
                  <div class="player-fill" style="width:${pct.toFixed(1)}%"></div>
                  <div class="player-thumb" style="left:${pct.toFixed(1)}%"></div>
                </div>
                <span>${formatMs(preview || media.playingId ? totalSec : 0)}</span>
              </div>
            </div>

            <div class="transport-group" style="justify-content:center; margin-right:0;">
              <button class="transport-icon-btn" id="btn-tr-prev" data-media-kind="safety" type="button">⏮</button>
              <button class="transport-icon-btn ${media.playingId && !media.paused ? 'active' : ''}" id="btn-tr-pause" data-media-kind="safety" type="button">⏸</button>
              <button class="transport-icon-btn" id="btn-tr-stop" data-media-kind="safety" type="button">⏹</button>
              <button class="transport-icon-btn" id="btn-tr-next" data-media-kind="safety" type="button">⏭</button>
            </div>

            <div class="video-preview-actions">
              <button class="c919-btn video-action-btn ${media.playingId ? 'active-blue' : ''}" id="btn-media-start" data-media-kind="safety" type="button">播放</button>
              <button class="c919-btn video-action-btn ${media.previewing ? 'active-blue' : ''}" id="btn-safety-preview" type="button">预览</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderIfePage() {
    if (state.ife.readyAt) {
      const msg = state.ife.failed ? '404 Not Found · HOLD IFE RESET > 5 s'
        : Date.now() < state.ife.readyAt ? 'IFE RESET · ' + formatMs(Math.ceil((state.ife.readyAt - Date.now()) / 1000))
        : state.config.lang === 'en' ? 'Select another system, then return to IFE' : '请选择其他系统，再返回客舱娱乐';
      el.lcdCanvas.innerHTML = '<div class="ife-wait">' + escapeHtml(msg) + '</div>';
      return;
    }
    if (state.ife.subPage === 'home') {
      const tilesHtml = IFE_TILES.map((t) => `
        <button class="ife-tile" data-ife-tile="${t.id}" type="button">
          ${getIfeTileIconSvg(t.icon)}
          <span class="ife-tile-label">${t.label}</span>
        </button>
      `).join('');
      el.lcdCanvas.innerHTML = `<div class="page-ife-home"><div class="ife-grid">${tilesHtml}</div></div>`;
      return;
    }
    if (state.ife.subPage === 'bgm') return renderIfeAudioSplitPage('bgm', '登机音乐列表', BGM_CATALOG);
    if (state.ife.subPage === 'pa') return renderIfeAudioSplitPage('pa', '预录广播列表', PA_CATALOG);
    if (state.ife.subPage === 'safety') return renderSafetyVideoPage();

    // 04-70 is not in the supplied manual. Keep these exercises visibly separate.
    const f = state.ife;
    const title = IFE_TILES.find(t => t.id === f.subPage).label;
    const tr = (zh,en) => state.config.lang === 'en' ? en : zh;
    const destination = escapeHtml(state.destination || '—');
    const onOff = on => on ? 'ON' : 'OFF';
    const power = (key,label) => '<button class="c919-btn ' + (f[key] ? 'active-blue' : '') +
      '" data-power="' + key + '">' + label + ' · ' + onOff(f[key]) + '</button>';
    const source = (id,label) => '<button class="c919-btn ' + (f.overhead === id ? 'active-blue' : '') +
      '" data-overhead="' + id + '">' + label + '</button>';
    const controls = {
      avod: [power('avodOn', 'AVOD'), tr('未载入影音节目','No programs loaded')],
      map: [tr('目的地','Destination') + ' · ' + destination, tr('未接入航迹数据','No route data')],
      flightinfo: [tr('目的地','Destination') + ' · ' + destination, state.config.tzLabel,
        state.airborne ? tr('空中','Airborne') : tr('地面','Ground')],
      camera: [tr('未接入摄像头信号','No camera feed')],
      sysctrl: [power('avodOn','AVOD'), power('passengerPower',tr('乘客电源','Passenger power')),
        tr('头顶显示器亮度','Overhead brightness') + ' · ' + f.safety.brightness + ' / 10'],
      maint: [tr('未接入 USB 设备','No USB device'), tr('未载入更新包','No update package')]
    };
    const sources = [source('off','OFF'),source('map',tr('飞行地图','Map')),
      source('flightinfo',tr('飞行信息','Flight info')),source('camera',tr('摄像头','Camera'))];
    const output = f.overhead === 'off' ? 'OFF' : controls[f.overhead].join('<br>');
    const overhead = ['camera','map','flightinfo','sysctrl'].includes(f.subPage);
    el.lcdCanvas.innerHTML = `
      <div class="page-ife-sub">
        <div class="ife-back-row">
          <button class="ife-back-btn" id="btn-ife-back" type="button">‹ 返回</button>
          <span class="ife-sub-title">${title} · ${tr('教学模拟','Training')}</span>
        </div>
        <div class="simple-subpage-grid">
          <div class="c919-card"><div class="c919-card-header">${title}</div>
            <div class="ife-training">${controls[f.subPage].map(v=>'<div>'+v+'</div>').join('')}</div>
          </div>
          <div class="c919-card"><div class="c919-card-header">${tr('头顶显示器','Overhead display')}</div>
            <div class="ife-training">${overhead ? sources.join('') : ''}<div>${output}</div></div>
          </div>
        </div>
      </div>`;
  }

  function renderWaterPage() {
    const pct = state.water.pct;
    const remainL = Math.round((pct / 100) * 171);
    const isLow = pct < 10;
    const svcText = state.water.service === 'normal' ? '<span style="color:#6fd826;">正常状态</span>' : '<span style="color:#f5a623;">正在维护</span>';
    const fltText = state.water.fault === 'none'
      ? ''
      : state.water.fault === 'partial'
        ? '<span style="color:#f5a623;">部分可用</span>'
        : '<span style="color:#ef4444;">不可使用</span>';

    el.lcdCanvas.innerHTML = `
      <div class="page-sys-split">
        <div class="tank-visual-col">
          <div class="tank-box-outer">
            <div class="tank-box-fill ${isLow ? 'amber' : ''}" style="height:${pct}%"></div>
            <span class="tank-pct-text">${pct}%</span>
          </div>
          <div class="tank-meta-text">
            <div>水箱总量 :</div>
            <div>171 L / 45.2 US GAL</div>
            <div>剩余水量 : ${remainL}L</div>
          </div>
        </div>
        <div class="sys-right-stack">
          <div class="c919-card sys-status-card">
            <div class="c919-card-header">水系统状态</div>
            <div class="sys-status-body">
              <div>水系统服务： ${svcText}</div>
              <div>水系统故障： ${fltText}</div>
            </div>
          </div>
          <div class="c919-card">
            <div class="c919-card-header">水箱水量预设</div>
            <div class="water-preset-grid">
              ${[100, 75, 50, 25].map((v) => `
                <button class="c919-btn preset-btn ${state.water.presetPct === v ? 'active-blue' : ''}" data-water-preset="${v}" type="button">${v}%</button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderWastePage() {
    const lv = state.waste.level;
    const fillPct = lv === 'full100' ? 100 : lv === 'gt75' ? 82 : 45;
    const fillCls = lv === 'full100' ? 'red' : lv === 'gt75' ? 'amber' : 'gray';
    const lvLabel = lv === 'full100' ? '100%' : lv === 'gt75' ? '>75%' : '<75%';

    el.lcdCanvas.innerHTML = `
      <div class="page-sys-split">
        <div class="tank-visual-col">
          <div class="tank-box-outer">
            <div class="tank-box-fill ${fillCls}" style="height:${fillPct}%"></div>
            <span class="tank-pct-text">${lvLabel}</span>
          </div>
          <div class="tank-meta-text">
            <div>废水箱总量 :</div>
            <div>225L / 59.5 US GAL</div>
          </div>
        </div>
        <div class="sys-right-stack">
          <div class="c919-card sys-status-card">
            <div class="c919-card-header">废水系统状态</div>
            <div class="sys-status-body">
              <div>废水系统服务： ${state.waste.service === 'maint' ? '<span class="warn">正在维护</span>' : '<span style="color:#6fd826">正常状态</span>'}</div>
              <div>废水系统故障： <span class="${state.waste.fault === 'partial' ? 'warn':'failure'}">${{none:'',partial:'废水系统部分功能可用',unusable:'废水系统功能不可用'}[state.waste.fault]}</span></div>
              <div>盥洗室故障： <span class="failure">${Object.keys(lavatories).filter(k=>state.waste.lavFaults[k]).map(k=>lavatories[k]+'故障').join(' · ')}</span></div>
            </div>
          </div>
          <div class="c919-card" style="flex:0.9;">
            <div class="lav-status-row">
              <div class="lav-ind-item">
                <div class="lav-ind-sq ${state.waste.lavFaults.fwd ? 'fault' : ''}"></div>
                <span>前盥洗室</span>
              </div>
              <div class="lav-ind-item">
                <div class="lav-ind-sq ${state.waste.lavFaults.aftL ? 'fault' : ''}"></div>
                <span>后左盥洗室</span>
              </div>
              <div class="lav-ind-item">
                <div class="lav-ind-sq ${state.waste.lavFaults.aftR ? 'fault' : ''}"></div>
                <span>后右盥洗室</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderHeatPage() {
    const canFwd = state.heat.recircOn && state.heat.fwdDemand && !state.heat.fwdFault;
    const canAft = state.heat.recircOn && state.heat.aftDemand && !state.heat.aftFault;
    const fwdColor = state.heat.fwdFault ? '#ef4444' : '#6fd826';
    const aftColor = state.heat.aftFault ? '#ef4444' : '#6fd826';
    el.lcdCanvas.innerHTML = `
      <div class="page-sys-split">
        <div class="lighting-preview-box">
          <svg viewBox="0 0 160 300" class="single-fuselage-svg" aria-hidden="true">
            <path d="${FUSELAGE_OUTLINE_PATH}" fill="#e6f1d4" stroke="#b9c6aa" stroke-width="1.5" />
            <rect x="44" y="54" width="16" height="16" fill="${fwdColor}" />
            <text x="66" y="66" fill="#374151" font-size="11.5">前服务区</text>
            <rect x="44" y="188" width="16" height="16" fill="${aftColor}" />
            <text x="66" y="200" fill="#374151" font-size="11.5">后服务区</text>
          </svg>
        </div>
        <div class="sys-right-stack">
          <div class="c919-card" style="flex:1;">
            <div class="c919-card-header">前服务区加热器控制</div>
            <div class="config-lang-row">
              <button class="c919-btn preset-btn ${state.heat.fwdHeaterOn && canFwd ? 'active-blue' : ''}" id="btn-heat-fwd-on" ${canFwd ? '' : 'disabled'} style="width:9cqw;" type="button">打开</button>
              <button class="c919-btn preset-btn ${!state.heat.fwdHeaterOn || !canFwd ? 'active-blue' : ''}" id="btn-heat-fwd-off" ${canFwd ? '' : 'disabled'} style="width:9cqw;" type="button">关闭</button>
            </div>
          </div>
          <div class="c919-card" style="flex:1;">
            <div class="c919-card-header">后服务区加热器控制</div>
            <div class="config-lang-row">
              <button class="c919-btn preset-btn ${state.heat.aftHeaterOn && canAft ? 'active-blue' : ''}" id="btn-heat-aft-on" ${canAft ? '' : 'disabled'} style="width:9cqw;" type="button">打开</button>
              <button class="c919-btn preset-btn ${!state.heat.aftHeaterOn || !canAft ? 'active-blue' : ''}" id="btn-heat-aft-off" ${canAft ? '' : 'disabled'} style="width:9cqw;" type="button">关闭</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderConfigPage() {
    const tzs = [
      { off: 8, label: 'UTC +8' },
      { off: 9, label: 'UTC +9' },
      { off: 0, label: 'UTC +0' },
      { off: -5, label: 'UTC -5' },
    ];
    el.lcdCanvas.innerHTML = `
      <div class="config-grid">
        <div class="config-left-stack">
          <div class="c919-card" style="flex:1;">
            <div class="c919-card-header">语言切换</div>
            <div class="config-lang-row">
              <button class="c919-btn preset-btn ${state.config.lang === 'zh' ? 'active-blue' : ''}" id="btn-lang-zh" style="width:9cqw;" type="button">中文</button>
              <button class="c919-btn preset-btn ${state.config.lang === 'en' ? 'active-blue' : ''}" id="btn-lang-en" style="width:9cqw;" type="button">英文</button>
            </div>
          </div>
          <div class="c919-card" style="flex:1;">
            <div class="c919-card-header">时区选择</div>
            <div class="config-tz-row">
              <select class="config-tz-select" id="select-tz">
                ${tzs.map((z) => `<option value="${z.off}" ${state.config.tzOffset === z.off ? 'selected' : ''}>${z.label}</option>`).join('')}
              </select>
              <button class="c919-btn preset-btn" id="btn-tz-save" style="width:8cqw;" type="button">保存</button>
            </div>
          </div>
        </div>
        <div class="c919-card">
          <div class="c919-card-header">广播分区音量配置</div>
          <div class="pa-zone-vol-list">
            ${[
              { k: 'bc', label: '商务舱' },
              { k: 'ec', label: '经济舱' },
              { k: 'lav', label: '盥洗室' },
            ].map((z) => {
              const v = state.config.paVolumes[z.k];
              return `
                <div class="pa-zone-vol-row">
                  <span>${z.label}: ${v}db</span>
                  <div class="pa-vol-controls">
                    <button class="c919-btn vol-step-btn" data-pavol-down="${z.k}" type="button">−</button>
                    <span class="pa-vol-val">${v}db</span>
                    <button class="c919-btn vol-step-btn" data-pavol-up="${z.k}" type="button">+</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderSmokePage() {
    const activeList = [];
    if (state.smoke.fwd) activeList.push('前盥洗室烟雾告警');
    if (state.smoke.aftL) activeList.push('后左盥洗室烟雾告警');
    if (state.smoke.aftR) activeList.push('后右盥洗室烟雾告警');
    const hasSmoke = activeList.length > 0;

    el.lcdCanvas.innerHTML = `
      <div class="page-sys-split">
        <div class="lighting-preview-box">
          <svg viewBox="0 0 160 300" class="single-fuselage-svg" aria-hidden="true">
            <path d="${FUSELAGE_OUTLINE_PATH}" fill="#e6f1d4" stroke="#b9c6aa" stroke-width="1.5" />
            <rect x="44" y="34" width="16" height="16" fill="${state.smoke.fwd ? '#ef4444' : '#6fd826'}" />
            <text x="40" y="66" fill="#374151" font-size="10.5">前盥洗室</text>
            <rect x="40" y="236" width="16" height="16" fill="${state.smoke.aftL ? '#ef4444' : '#6fd826'}" />
            <text x="48" y="266" text-anchor="middle" fill="#374151" font-size="10">后左盥洗室</text>
            <rect x="104" y="236" width="16" height="16" fill="${state.smoke.aftR ? '#ef4444' : '#6fd826'}" />
            <text x="112" y="266" text-anchor="middle" fill="#374151" font-size="10">后右盥洗室</text>
          </svg>
        </div>
        <div class="sys-right-stack">
          <div class="c919-card sys-status-card">
            <div class="c919-card-header">烟雾告警状态</div>
            <div class="sys-status-body">
              ${hasSmoke
                ? activeList.map((t) => `<div style="color:#ef4444;font-weight:600;">${escapeHtml(t)}</div>`).join('')
                : '<div style="color:#9ae66e;">无烟雾告警</div>'}
            </div>
          </div>
          <div class="c919-card" style="flex:0.8;">
            <div class="c919-card-header">烟雾告警复位</div>
            <div class="config-lang-row">
              <button class="c919-btn preset-btn ${hasSmoke && !state.smoke.resetAck ? 'active-blue' : ''}" id="btn-smoke-reset" style="width:10cqw;" type="button">复位</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function getPaxCommStatus() {
    const p = state.paxcomm;
    const lanEffective = p.restartingLan
      ? 'unknown'
      : (p.lanSwitch && p.cockpitSwitch && !p.decompression ? 'on' : 'off');
    const wapStatus = (id) => {
      if (p.restartingLan) return 'unknown';
      if (p.wap[id] === 'fault') return 'fault';
      if (p.wap[id] === 'off') return 'off';
      return 'normal';
    };
    const waps = {
      wap01: wapStatus('wap01'),
      wap02: wapStatus('wap02'),
      wap03: wapStatus('wap03'),
    };
    const portalEffective = p.restartingLan ? 'unknown' : (lanEffective === 'on' ? 'online' : 'offline');
    const antennaTxAllowed = p.satSwitch && p.cockpitSwitch && !p.decompression
      && !p.groundInhibit && !p.blockageZone && p.antennaLocked && p.antennaInstalled;
    const antennaTxEffective = p.restartingLan ? 'unknown' : (antennaTxAllowed ? 'on' : 'off');
    const satEffective = p.restartingLan
      ? 'unknown'
      : (antennaTxEffective === 'on' && p.satNetwork ? 'connected' : 'disconnected');
    const connectedDevices = lanEffective === 'on' ? (p.crewDevices + p.paxDevices) : 0;
    const internetCount = (satEffective === 'connected' && p.groundNetwork)
      ? (p.paxInternetSwitch ? p.crewDevices + p.paxAuthed : p.crewDevices)
      : null;
    const hasWapFault = Object.values(p.wap).includes('fault');
    const ecsAttention = lanEffective !== 'on'
      || antennaTxEffective !== 'on'
      || hasWapFault
      || satEffective !== 'connected'
      || !p.groundNetwork;
    return {
      lanEffective,
      waps,
      portalEffective,
      antennaTxEffective,
      satEffective,
      connectedDevices,
      internetCount,
      ecsAttention,
    };
  }

  function showPaxCommBusy(text, ms = 900, afterFn = null) {
    clearTimeout(paxcommTimer);
    state.paxcomm.modal = { type: 'busy', text };
    render();
    paxcommTimer = setTimeout(() => {
      state.paxcomm.modal = null;
      if (afterFn) afterFn();
      render();
    }, ms);
  }

  function renderPaxCommPage() {
    const p = state.paxcomm;
    const isEn = p.lang === 'en';
    const st = getPaxCommStatus();
    const T = isEn
      ? {
          sysMon: 'System Monitoring',
          maint: 'Maintenance',
          back: 'Back',
          devices: 'Connected Devices',
          unitDev: '',
          lan: 'LAN',
          portal: 'Portal Connection',
          antTx: 'Antenna TX',
          satConn: 'Satellite Link',
          netAccess: 'Internet Access',
          paxNet: 'Pax Internet',
          on: 'Enabled',
          off: 'Disabled',
          online: 'Online',
          offline: 'Offline',
          unknown: 'Unknown',
          connected: 'Connected',
          disconnected: 'Disconnected',
          cockpit: 'Cockpit Switch:',
          openState: 'ON',
          closeState: 'OFF',
          sysCtrl: 'System Control',
          lanLbl: 'LAN:',
          paxNetLbl: 'Pax Internet:',
          satLbl: 'Satcom:',
          btnOn: 'ON',
          btnOff: 'OFF',
          btnRestart: 'Restart',
          notice: 'Notice',
          cancel: 'Cancel',
          confirm: 'Confirm',
          busyExec: 'Executing, please wait...',
          confirmLanRestart: 'Confirm LAN restart?',
          lanRestarting: 'LAN is restarting, please wait...',
          lanRestartDone: 'LAN restart completed',
          confirmSatOff: 'Confirm turning off Satcom?',
          confirmSatOn: 'Confirm turning on Satcom?',
          lruTitle: 'Ka Airborne Connectivity LRUs',
          txCondTitle: 'Antenna TX Interlock Conditions (9 Items)',
          ok: 'Allowed',
          inhibit: 'Inhibited',
        }
      : {
          sysMon: '系统监控',
          maint: '综合维护',
          back: '返回',
          devices: '接入设备',
          unitDev: '个',
          lan: '局域网',
          portal: '门户连接',
          antTx: '天线发射',
          satConn: '卫星连接',
          netAccess: '互联网访问',
          paxNet: '旅客上网',
          on: '已开启',
          off: '已关闭',
          online: '在线',
          offline: '离线',
          unknown: '未知',
          connected: '已连接',
          disconnected: '未连接',
          cockpit: '驾驶舱开关：',
          openState: '打开',
          closeState: '关闭',
          sysCtrl: '系统控制',
          lanLbl: '局域网:',
          paxNetLbl: '旅客上网:',
          satLbl: '卫星通信:',
          btnOn: '打开',
          btnOff: '关闭',
          btnRestart: '重启',
          notice: '提示',
          cancel: '取消',
          confirm: '确认',
          busyExec: '正在执行，请稍等...',
          confirmLanRestart: '确认重启局域网',
          lanRestarting: '局域网正在重启中，请稍等...',
          lanRestartDone: '局域网重启已完成',
          confirmSatOff: '确认关闭卫星通信?',
          confirmSatOn: '确认打开卫星通信?',
          lruTitle: 'Ka 空地互联主要设备状态',
          txCondTitle: '天线射频发射条件自检（9项）',
          ok: '允许',
          inhibit: '禁止',
        };

    if (p.subPage === 'home') {
      el.lcdCanvas.innerHTML = `
        <div class="page-paxcomm-home">
          <div class="paxcomm-lang-bar">
            <button class="paxcomm-lang-btn ${p.lang === 'zh' ? 'active' : ''}" data-pc-lang="zh" type="button">中文</button>
            <button class="paxcomm-lang-btn ${p.lang === 'en' ? 'active' : ''}" data-pc-lang="en" type="button">English</button>
          </div>
          <div class="paxcomm-home-grid">
            <button class="paxcomm-home-tile" data-pc-nav="monitor" type="button">
              <svg viewBox="0 0 36 36" class="paxcomm-home-tile-svg" aria-hidden="true">
                <rect x="6" y="7" width="24" height="5.5" rx="1.6" fill="currentColor" />
                <circle cx="9.5" cy="9.8" r="1.1" fill="#181e26" />
                <rect x="6" y="15.2" width="24" height="5.5" rx="1.6" fill="currentColor" />
                <circle cx="9.5" cy="18" r="1.1" fill="#181e26" />
                <rect x="6" y="23.5" width="24" height="5.5" rx="1.6" fill="currentColor" />
                <circle cx="9.5" cy="26.2" r="1.1" fill="#181e26" />
              </svg>
              <span>${T.sysMon}</span>
            </button>
            <button class="paxcomm-home-tile" data-pc-nav="maint" type="button">
              <svg viewBox="0 0 36 36" class="paxcomm-home-tile-svg" aria-hidden="true">
                <path d="M22.8 7.5a5.8 5.8 0 0 0-7.6 7.4L8.3 21.8a2 2 0 1 0 2.8 2.8l6.9-6.9a5.8 5.8 0 0 0 7.4-7.6l-3.1 3.1-2.6-.6-.6-2.6 3.7-2.5z" fill="currentColor" />
                <path d="M10.5 8.5l16.5 16.5a1.8 1.8 0 0 1-2.5 2.5L8 11l-.5-3z" fill="currentColor" opacity="0.85" />
              </svg>
              <span>${T.maint}</span>
            </button>
          </div>
        </div>
      `;
    } else if (p.subPage === 'maint') {
      const conds = [
        [isEn ? '1. WEB Satcom Switch' : '1. WEB 界面卫星通信', p.satSwitch],
        [isEn ? '2. Not Ground Inhibit' : '2. 非地面禁发模式', !p.groundInhibit],
        [isEn ? '3. Cockpit Switch' : '3. 驾驶舱物理开关', p.cockpitSwitch],
        [isEn ? '4. Satcom Power Control' : '4. 卫星通信控制打开', p.satSwitch],
        [isEn ? '5. Cabin Not Decompressed' : '5. 客舱未释压', !p.decompression],
        [isEn ? '6. Non-Blockage Zone' : '6. 处于非阻塞区', !p.blockageZone],
        [isEn ? '7. Antenna Freq Locked' : '7. 天线频综已锁定', p.antennaLocked],
        [isEn ? '8. Regulatory Allowed' : '8. 处于法规允许区域', !p.blockageZone],
        [isEn ? '9. Antenna Installed' : '9. 天线在位', p.antennaInstalled],
      ];
      const wapLabel = (v) => v === 'normal' ? (isEn ? 'Normal' : '正常') : (v === 'fault' ? (isEn ? 'Fault' : '故障') : (isEn ? 'Off/Unknown' : '关闭/未知'));
      el.lcdCanvas.innerHTML = `
        <div class="page-paxcomm-maint">
          <div class="paxcomm-top-row">
            <button class="paxcomm-back-btn" data-pc-nav="home" type="button">
              <svg viewBox="0 0 16 16" class="paxcomm-back-svg" aria-hidden="true">
                <path d="M10.5 2.5L5 8l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>${T.back}</span>
            </button>
          </div>
          <div class="paxcomm-maint-grid">
            <div class="paxcomm-maint-card">
              <div class="paxcomm-maint-title">${T.lruTitle}</div>
              <div class="paxcomm-maint-list">
                <div class="paxcomm-maint-row"><span>MODMAN-2004</span><span class="ok">${isEn ? 'Normal' : '正常'}</span></div>
                <div class="paxcomm-maint-row"><span>iIU-2000</span><span class="${p.restartingLan ? 'bad' : 'ok'}">${p.restartingLan ? (isEn ? 'Restarting' : '重启中') : (isEn ? 'Normal' : '正常')}</span></div>
                <div class="paxcomm-maint-row"><span>ADIU-2001</span><span class="ok">${isEn ? 'Normal' : '正常'}</span></div>
                <div class="paxcomm-maint-row"><span>ANT-2003</span><span class="${p.antennaInstalled ? 'ok' : 'bad'}">${p.antennaInstalled ? (isEn ? 'Installed' : '在位') : (isEn ? 'Removed' : '不在位')}</span></div>
                <div class="paxcomm-maint-row"><span>KPSU-2003</span><span class="ok">${isEn ? 'Normal' : '正常'}</span></div>
                <div class="paxcomm-maint-row"><span>WAP-01 (WAP-1002)</span><span class="${st.waps.wap01 === 'normal' ? 'ok' : 'bad'}">${wapLabel(st.waps.wap01)}</span></div>
                <div class="paxcomm-maint-row"><span>WAP-02 (WAP-1002)</span><span class="${st.waps.wap02 === 'normal' ? 'ok' : 'bad'}">${wapLabel(st.waps.wap02)}</span></div>
                <div class="paxcomm-maint-row"><span>WAP-03 (WAP-1002)</span><span class="${st.waps.wap03 === 'normal' ? 'ok' : 'bad'}">${wapLabel(st.waps.wap03)}</span></div>
              </div>
            </div>
            <div class="paxcomm-maint-card">
              <div class="paxcomm-maint-title">${T.txCondTitle}</div>
              <div class="paxcomm-maint-list">
                ${conds.map(([label, ok]) => `
                  <div class="paxcomm-maint-row">
                    <span>${label}</span>
                    <span class="${ok ? 'ok' : 'bad'}">${ok ? T.ok : T.inhibit}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      const clsOf = (v) => (v === 'on' || v === 'online' || v === 'connected' || v === 'normal') ? 'st-green' : ((v === 'unknown' || v === 'off') ? 'st-gray' : 'st-red');
      const lanTxt = st.lanEffective === 'on' ? T.on : (st.lanEffective === 'unknown' ? T.unknown : T.off);
      const portalTxt = st.portalEffective === 'online' ? T.online : (st.portalEffective === 'unknown' ? T.unknown : T.offline);
      const antTxt = st.antennaTxEffective === 'on' ? T.on : (st.antennaTxEffective === 'unknown' ? T.unknown : T.off);
      const satTxt = st.satEffective === 'connected' ? T.connected : (st.satEffective === 'unknown' ? T.unknown : T.disconnected);
      const paxNetTxt = p.paxInternetSwitch ? T.on : T.off;
      const netAccessTxt = st.internetCount === null ? '--' : `${st.internetCount}${T.unitDev}`;
      const arrowSvg = (active) => `
        <div class="paxcomm-link-arrow ${active ? '' : 'inactive'}">
          <svg viewBox="0 0 24 14" class="paxcomm-link-svg" aria-hidden="true">
            <path d="M5 7h14M5 7l3.5-3.5M5 7l3.5 3.5M19 7l-3.5-3.5M19 7l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
      `;
      const modalHtml = p.modal ? `
        <div class="paxcomm-modal-overlay">
          <div class="paxcomm-modal-box">
            <div class="paxcomm-modal-head">${T.notice}</div>
            <div class="paxcomm-modal-body">${escapeHtml(p.modal.text)}</div>
            <div class="paxcomm-modal-foot">
              ${(p.modal.type === 'confirmLanRestart' || p.modal.type === 'confirmSatOn' || p.modal.type === 'confirmSatOff')
                ? `<button class="paxcomm-modal-btn" data-pc-modal="cancel" type="button">${T.cancel}</button>
                   <button class="paxcomm-modal-btn primary" data-pc-modal="confirm" type="button">${T.confirm}</button>`
                : (p.modal.type === 'lanRestartDone'
                    ? `<button class="paxcomm-modal-btn primary" data-pc-modal="done" type="button">${T.confirm}</button>`
                    : '')}
            </div>
          </div>
        </div>
      ` : '';

      el.lcdCanvas.innerHTML = `
        <div class="page-paxcomm-monitor">
          <div class="paxcomm-top-row">
            <button class="paxcomm-back-btn" data-pc-nav="home" type="button">
              <svg viewBox="0 0 16 16" class="paxcomm-back-svg" aria-hidden="true">
                <path d="M10.5 2.5L5 8l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>${T.back}</span>
            </button>
          </div>

          <div class="paxcomm-chain-panel">
            <div class="paxcomm-node-card">
              <svg viewBox="0 0 48 48" class="paxcomm-node-icon" aria-hidden="true">
                <rect x="8" y="6" width="21" height="33" rx="2.2" fill="none" stroke="currentColor" stroke-width="2.4" />
                <circle cx="18.5" cy="34.5" r="1.4" fill="currentColor" />
                <rect x="26" y="18" width="14" height="24" rx="2" fill="#2f3f4f" stroke="currentColor" stroke-width="2.2" />
                <circle cx="33" cy="38.5" r="1.2" fill="currentColor" />
              </svg>
              <div class="paxcomm-node-title">${T.devices}</div>
              <div class="paxcomm-node-sub st-white">${st.connectedDevices}${T.unitDev}</div>
            </div>

            ${arrowSvg(st.lanEffective === 'on')}

            <div class="paxcomm-node-card">
              <svg viewBox="0 0 48 48" class="paxcomm-node-icon" aria-hidden="true">
                <path d="M8 21L24 8l16 13v16a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" />
                <path d="M16 25a11.5 11.5 0 0 1 16 0M19.5 29.5a6.5 6.5 0 0 1 9 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                <circle cx="24" cy="34" r="1.8" fill="currentColor" />
              </svg>
              <div class="paxcomm-node-title">${T.lan}</div>
              <div class="paxcomm-node-sub ${clsOf(st.lanEffective)}">${lanTxt}</div>
              <div class="paxcomm-node-sub ${clsOf(st.waps.wap01)}">WAP-01</div>
              <div class="paxcomm-node-sub ${clsOf(st.waps.wap02)}">WAP-02</div>
              <div class="paxcomm-node-sub ${clsOf(st.waps.wap03)}">WAP-03</div>
            </div>

            ${arrowSvg(st.portalEffective === 'online')}

            <div class="paxcomm-node-card">
              <svg viewBox="0 0 48 48" class="paxcomm-node-icon" aria-hidden="true">
                <path d="M8 21L24 8l16 13v18H8z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />
                <path d="M19 39V25h10v14" fill="none" stroke="currentColor" stroke-width="2.4" />
              </svg>
              <div class="paxcomm-node-title">${T.portal}</div>
              <div class="paxcomm-node-sub ${clsOf(st.portalEffective)}">${portalTxt}</div>
            </div>

            ${arrowSvg(st.antennaTxEffective === 'on')}

            <div class="paxcomm-node-card">
              <svg viewBox="0 0 48 48" class="paxcomm-node-icon" aria-hidden="true">
                <path d="M10 14V9h5M38 14V9h-5M10 34v5h5M38 34v5h-5" fill="none" stroke="currentColor" stroke-width="2" />
                <rect x="20" y="13" width="6" height="10" transform="rotate(-40 23 18)" fill="currentColor" />
                <path d="M14 14l5 5M27 21l5 5" stroke="currentColor" stroke-width="2.5" />
                <path d="M25 27a9 9 0 0 0 11 11z" fill="currentColor" />
                <path d="M32 25l3-3M29 22a6 6 0 0 1 8 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
              </svg>
              <div class="paxcomm-node-title">${T.antTx}</div>
              <div class="paxcomm-node-sub ${clsOf(st.antennaTxEffective)}">${antTxt}</div>
              <div class="paxcomm-node-title">${T.satConn}</div>
              <div class="paxcomm-node-sub ${clsOf(st.satEffective)}">${satTxt}</div>
            </div>

            ${arrowSvg(st.satEffective === 'connected' && p.groundNetwork)}

            <div class="paxcomm-node-card">
              <svg viewBox="0 0 48 48" class="paxcomm-node-icon" aria-hidden="true">
                <circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="2.2" />
                <ellipse cx="24" cy="24" rx="7.5" ry="15" fill="none" stroke="currentColor" stroke-width="1.8" />
                <path d="M9.5 19h29M9.5 29h29M24 9v30" stroke="currentColor" stroke-width="1.6" />
                <path d="M27 25l12 6-5 2-2 5z" fill="currentColor" stroke="#2b3948" stroke-width="1" />
              </svg>
              <div class="paxcomm-node-title">${T.netAccess}</div>
              <div class="paxcomm-node-sub st-white">${netAccessTxt}</div>
              <div class="paxcomm-node-title">${T.paxNet}</div>
              <div class="paxcomm-node-sub ${p.paxInternetSwitch ? 'st-green' : 'st-red'}">${paxNetTxt}</div>
            </div>
          </div>

          <div class="paxcomm-cockpit-bar">
            ${T.cockpit}${p.cockpitSwitch ? T.openState : T.closeState}
          </div>

          <div class="paxcomm-ctrl-panel">
            <div class="paxcomm-ctrl-header">${T.sysCtrl}</div>
            <div class="paxcomm-ctrl-body">
              <div class="paxcomm-ctrl-group">
                <div class="paxcomm-ctrl-label">${T.lanLbl}</div>
                <div class="paxcomm-ctrl-btns">
                  <button class="paxcomm-btn ${p.lanSwitch ? 'active' : ''}" data-pc-act="lanOn" type="button">${T.btnOn}</button>
                  <button class="paxcomm-btn ${!p.lanSwitch ? 'active' : ''}" data-pc-act="lanOff" type="button">${T.btnOff}</button>
                  <button class="paxcomm-btn" data-pc-act="lanRestart" type="button">${T.btnRestart}</button>
                </div>
              </div>
              <div class="paxcomm-ctrl-group">
                <div class="paxcomm-ctrl-label">${T.paxNetLbl}</div>
                <div class="paxcomm-ctrl-btns">
                  <button class="paxcomm-btn ${p.paxInternetSwitch ? 'active' : ''}" data-pc-act="paxOn" type="button">${T.btnOn}</button>
                  <button class="paxcomm-btn ${!p.paxInternetSwitch ? 'active' : ''}" data-pc-act="paxOff" type="button">${T.btnOff}</button>
                </div>
              </div>
              <div class="paxcomm-ctrl-group">
                <div class="paxcomm-ctrl-label">${T.satLbl}</div>
                <div class="paxcomm-ctrl-btns">
                  <button class="paxcomm-btn ${p.satSwitch ? 'active' : ''}" data-pc-act="satOn" type="button">${T.btnOn}</button>
                  <button class="paxcomm-btn ${!p.satSwitch ? 'active' : ''}" data-pc-act="satOff" type="button">${T.btnOff}</button>
                </div>
              </div>
            </div>
          </div>

          ${modalHtml}
        </div>
      `;
    }

    el.lcdCanvas.querySelectorAll('[data-pc-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTouchBeep();
        state.paxcomm.lang = btn.getAttribute('data-pc-lang');
        render();
      });
    });
    el.lcdCanvas.querySelectorAll('[data-pc-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTouchBeep();
        state.paxcomm.modal = null;
        state.paxcomm.subPage = btn.getAttribute('data-pc-nav');
        render();
      });
    });
    el.lcdCanvas.querySelectorAll('[data-pc-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTouchBeep();
        const act = btn.getAttribute('data-pc-act');
        if (act === 'lanOn') {
          showPaxCommBusy(T.busyExec, 800, () => {
            state.paxcomm.lanSwitch = true;
            addLog('空地互联：打开局域网');
          });
        } else if (act === 'lanOff') {
          showPaxCommBusy(T.busyExec, 800, () => {
            state.paxcomm.lanSwitch = false;
            addLog('空地互联：关闭局域网');
          });
        } else if (act === 'lanRestart') {
          state.paxcomm.modal = { type: 'confirmLanRestart', text: T.confirmLanRestart };
          render();
        } else if (act === 'paxOn') {
          state.paxcomm.paxInternetSwitch = true;
          addLog('空地互联：打开旅客上网');
          render();
        } else if (act === 'paxOff') {
          state.paxcomm.paxInternetSwitch = false;
          addLog('空地互联：关闭旅客上网');
          render();
        } else if (act === 'satOn') {
          state.paxcomm.modal = { type: 'confirmSatOn', text: T.confirmSatOn };
          render();
        } else if (act === 'satOff') {
          state.paxcomm.modal = { type: 'confirmSatOff', text: T.confirmSatOff };
          render();
        }
      });
    });
    el.lcdCanvas.querySelectorAll('[data-pc-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTouchBeep();
        const action = btn.getAttribute('data-pc-modal');
        const mtype = state.paxcomm.modal && state.paxcomm.modal.type;
        if (action === 'cancel' || action === 'done') {
          state.paxcomm.modal = null;
          render();
        } else if (action === 'confirm') {
          if (mtype === 'confirmLanRestart') {
            clearTimeout(paxcommTimer);
            state.paxcomm.restartingLan = true;
            state.paxcomm.modal = { type: 'lanRestarting', text: T.lanRestarting };
            render();
            paxcommTimer = setTimeout(() => {
              state.paxcomm.restartingLan = false;
              state.paxcomm.modal = { type: 'lanRestartDone', text: T.lanRestartDone };
              addLog('空地互联：局域网重启完成');
              render();
            }, 1600);
          } else if (mtype === 'confirmSatOff') {
            state.paxcomm.satSwitch = false;
            state.paxcomm.modal = null;
            addLog('空地互联：关闭卫星通信');
            render();
          } else if (mtype === 'confirmSatOn') {
            state.paxcomm.satSwitch = true;
            state.paxcomm.modal = null;
            addLog('空地互联：打开卫星通信');
            render();
          }
        }
      });
    });
  }

  function renderSimpleSystemPage(title, lines) {
    el.lcdCanvas.innerHTML = `
      <div class="page-ife-sub">
        <div class="simple-subpage-grid">
          <div class="c919-card">
            <div class="c919-card-header">${title} · 系统状态</div>
            <div class="doors-list-body">
              ${lines.map((l) => `<div class="door-ok-line">${escapeHtml(l)}</div>`).join('')}
            </div>
          </div>
          <div class="c919-card">
            <div class="c919-card-header">CIDS / FAP 信息</div>
            <div class="doors-list-body">
              <div class="door-ok-line">机型：COMAC C919-100</div>
              <div class="door-ok-line">软件版本：C919-FAP-SW V3.2.1</div>
              <div class="door-ok-line">目的地：${escapeHtml(state.destination)}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Rendered controls are regenerated from Chinese source strings. Keep catalog titles intact.
  const english = {
    机型:'Aircraft',软件版本:'Software',客舱状态信息:'Cabin status',客舱照明:'Lighting',舱门状态:'Doors',客舱温度:'Temperature',
    模式选择:'Mode selection',当前模式:'Current',预置模式:'Preset',倒计时:'Timer',分钟:'min',
    '登机/离机':'Boarding', '起飞/着陆':'Takeoff / landing',巡航:'Cruise',睡眠:'Sleep','娱乐/视频':'Video',
    就餐:'Dining','日出/日落':'Sunrise / sunset',免税:'Duty free',关闭:'Off',展示:'Demo',运行:'Run',暂停:'Pause',
    前登机舱门:'FWD entry ',前服务舱门:'FWD service ',后登机舱门:'AFT entry ',后服务舱门:'AFT service ',
    左前翼上应急门:'2L ',右前翼上应急门:'2R ',左后翼上应急门:'3L ',右后翼上应急门:'3R ',
    左侧滑梯充气瓶:'L cylinder ',右侧滑梯充气瓶:'R cylinder ',未就绪:'not ready',状态未知:'unknown',
    滑梯解除预位:'slide disarmed',滑梯预位状态未知:'slide status unknown',关闭状态未知:'position unknown',
    全部舱门已关闭且滑梯预位:'All doors closed and armed','客舱门/应急出口飞行锁':'Door / exit lock ',
    未锁定:'unlocked',锁定状态未知:'unknown',打开:'Open',区域选择:'Zone',驾驶舱设定:'Cockpit',设定温度:'Set',
    前舱温度调节:'FWD temperature',后舱温度调节:'AFT temperature',复位:'Reset',
    乘客服务与功能控制:'Passenger controls',阅读灯控制:'All lights',阅读灯:'Light',指示灯控制:'Call lights',
    呼叫屏蔽:'Calls',屏蔽:'Block',取消:'Cancel',情景灯:'Scene',使能:'Enable',不使能:'Disable',全开:'All on',全关:'All off',
    呼叫信息:'Calls',乘客呼叫:'Call',旅客呼唤:'Call',待应答呼叫:'Pending calls',条:'',
    驾驶舱紧急呼叫后舱开始:'Cockpit emergency call to AFT',驾驶舱紧急呼叫前舱开始:'Cockpit emergency call to FWD',应急撤离指令激活:'Evacuation active',
    烟雾告警状态:'Smoke status',烟雾告警复位:'Smoke reset',无烟雾告警:'No smoke alert',烟雾告警:' smoke alert',
    前盥洗室:'FWD LAV',后左盥洗室:'AFT L',后右盥洗室:'AFT R',盥洗室:'Lavatory',
    语言切换:'Language',时区选择:'Time zone',中文:'Chinese',英文:'English',保存:'Save',广播分区音量配置:'PA volume by zone',商务舱:'Business',经济舱:'Economy',
    正常状态:'Normal',水箱水量预设:'Fill preset',废水箱水位:'Waste level ',水箱总量:'Capacity',废水箱总量:'Capacity',
    剩余水量:'Remaining',清水箱剩余水量过低:'Low potable water',废水系统:'Waste',水系统:'Potable water',
    状态:' status',服务:' service',故障:' fault',正在维护:' Maintenance',部分可用:' Partially available',部分功能可用:' Partially available',
    功能不可用:' Unavailable',不可使用:' Unavailable',前服务区:'FWD',后服务区:'AFT',加热器控制:' heater control',加热器:' heater',
    当前无注意告警信息:'No cautions',登机音乐:'Boarding music',预录广播:'Recorded PA',安全须知:'Safety video',影音节目:'AVOD',
    飞行地图:'Map',系统控制:'System',飞行信息:'Flight info',摄像头:'Camera',维护模式:'Maintenance',
    返回客舱娱乐菜单:'Back to IFE',返回:'Back',播放列表:'Playlist',列表:' list',播放中:'Playing',播放:'Play',清空:'Clear',
    试听:'Listen',预览:'Preview',头顶显示器亮度和音量调节:'Overhead display controls',亮度:'Brightness ',音量:'Volume ',
    旅客通信:'Pax communications',综合维护:'Maintenance',系统状态:'System status',信息:'Info',目的地:'Destination',
    客舱:'Cabin',链路:' link',卫星通信:'Satellite',正常:'Normal',待机:'Standby',硬件自检:' self-test',通过:'Passed',
    再循环风扇:'Recirc fan',状态概览:'Overview',系统通信链路:'System link',当前航段目的地:'Destination',头顶显示器亮度:'Screen brightness',
    娱乐系统供电:'power',已接通:'On',已关闭:'Off',快捷操作:'Controls',旅客娱乐供电:'AVOD power',关:'Off',开:'On',
    选中后点击右上角垃圾桶删除:'Select to delete',删除选中的呼叫信息:'Delete selected call'
  };
  const phrases = new RegExp(Object.keys(english).sort((a,b)=>b.length-a.length).join('|'),'g');
  function translate(root) {
    if (state.config.lang !== 'en') return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!/[\u3400-\u9fff]/.test(node.data) || node.parentElement.closest('.media-list-item-text,.video-playing-overlay')) continue;
      node.data = node.data.replace(phrases, key => english[key]).replaceAll('：', ': ');
    }
    root.querySelectorAll('[title]').forEach(e => { if (english[e.title]) e.title = english[e.title]; });
  }
  function localize() {
    const en = state.config.lang === 'en';
    el.lcdCanvas.lang = en ? 'en' : 'zh-CN';
    document.getElementById('block-no').textContent = en ? 'Cancel' : '取消';
    document.getElementById('block-yes').textContent = en ? 'Confirm' : '确认';
    el.lockOverlay.querySelector('.lock-card-title').textContent = en ? 'Locked · Press lock to unlock' : '触摸屏已锁定 · 再按锁键解锁';
    el.cmtRebootOverlay.querySelector('.reboot-text').textContent = en ? 'Restarting CMT…' : 'CMT 正在重新启动…';
    if (state.page !== 'paxcomm') translate(el.lcdCanvas);
    if (en) el.lcdCanvas.querySelectorAll('#btn-seat-rl-on,#btn-heat-fwd-on,#btn-heat-aft-on').forEach(btn => {btn.textContent='On';});
  }

  function render() {
    if (preview && (state.page !== 'ife' || state.ife.subPage !== preview.kind)) stopPreview();
    renderSidebar();
    renderPage();
    localize();
  }
  function renderPage() {
    switch (state.page) {
      case 'status': return renderStatusPage();
      case 'lighting': return renderLightingPage();
      case 'doors': return renderDoorsPage();
      case 'temp': return renderTempPage();
      case 'pax': return renderPaxPage();
      case 'ife': return renderIfePage();
      case 'water': return renderWaterPage();
      case 'waste': return renderWastePage();
      case 'heat': return renderHeatPage();
      case 'config': return renderConfigPage();
      case 'smoke': return renderSmokePage();
      case 'paxcomm': return renderPaxCommPage();
      case 'maint': return renderSimpleSystemPage('综合维护', ['CMT 硬件自检：通过', `再循环风扇 (RECIRC)：${state.heat.recircOn ? '运行' : '关闭'}`]);
      default: return renderStatusPage();
    }
  }

  // ==================== 业务控制与定时器 ====================
  function goToPage(pageId, pushHistory = true) {
    dismissBlock();
    if (pushHistory && state.page !== pageId) {
      state.history.push({ page: state.page, subPage: state.ife.subPage });
      if (state.history.length > 20) state.history.shift();
    }
    state.page = pageId;
    const idx = NAV_PAGES.findIndex((p) => p.some((it) => it.id === pageId));
    if (idx >= 0) state.sidebarPage = idx;
    render();
  }

  function scheduleTempRamp() {
    const zone = state.temp.selectedZone;
    const actual = zone + 'Actual', set = zone + 'Set';
    clearTimeout(tempTimers[zone]);
    function step() {
      const delta = state.temp[set] - state.temp[actual];
      if (!delta) return;
      state.temp[actual] += Math.sign(delta);
      if (state.page === 'temp' || state.page === 'status') render();
      if (Math.abs(delta) > 1) tempTimers[zone] = setTimeout(step, 900);
    }
    tempTimers[zone] = setTimeout(step, 2900);
  }

  function startLightingCountdown() {
    clearInterval(lightingTimer);
    lightingTimer = setInterval(() => {
      if (state.lighting.paused) return;
      if (state.lighting.countdownSec <= 1) {
        clearInterval(lightingTimer);
        state.lighting.countdownSec = 0;
        state.lighting.currentMode = state.lighting.presetMode;
        addLog(`客舱照明定时切换完成：${state.lighting.currentMode}`);
        render();
        return;
      }
      state.lighting.countdownSec -= 1;
      const cdEl = document.getElementById('lighting-countdown');
      if (cdEl) cdEl.textContent = `${state.config.lang === "en" ? "Timer" : "倒计时"} :${formatHms(state.lighting.countdownSec)}`;
    }, 1000);
  }

  function ensureMediaTimer() {
    if (mediaTimer) return;
    mediaTimer = setInterval(() => {
      let needRender = false;
      [['bgm', BGM_CATALOG], ['pa', PA_CATALOG], ['safety', SAFETY_VIDEO_CATALOG]].forEach(([kind, cat]) => {
        const m = state.ife[kind];
        if (m.playingId && !m.paused) {
          const track = cat.find((t) => t.id === m.playingId);
          m.elapsed += 1;
          if (m.elapsed >= (track ? track.sec : 60)) {
            const idx = m.playlist.indexOf(m.playingId);
            if (idx >= 0 && idx + 1 < m.playlist.length) {
              m.playingId = m.playlist[idx + 1];
              m.elapsed = 0;
            } else {
              m.playingId = null;
              m.elapsed = 0;
            }
          }
          if (state.page === 'ife' && state.ife.subPage === kind) needRender = true;
        }
      });
      if (needRender) render();
      if (!Object.keys(catalogs).some(k=>state.ife[k].playingId)) {
        clearInterval(mediaTimer);
        mediaTimer = null;
      }
    }, 1000);
  }

  function setLocked(locked) {
    state.locked = locked;
    el.lockOverlay.classList.toggle('hidden', !locked);
    el.lcdBrightnessLayer.inert = locked;
    confirmBox.inert = locked;
    el.cautionModal.inert = locked;
  }

  el.sidebarNav.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nav]');
    if (!btn) return;
    playTouchBeep();
    const target = btn.getAttribute('data-nav');
    if (target === 'ife') {
      state.ife.subPage = 'home';
      if (!state.ife.failed && state.ife.visitedOther && Date.now() >= state.ife.readyAt) state.ife.readyAt = 0;
    } else if (state.ife.readyAt && Date.now() >= state.ife.readyAt) state.ife.visitedOther = true;
    goToPage(target);
  });

  if (el.btnSidebarPrev) {
    el.btnSidebarPrev.addEventListener('click', () => {
      playTouchBeep();
      state.sidebarPage = Math.max(0, state.sidebarPage - 1);
      renderSidebar();
    });
  }

  if (el.btnSidebarMore) {
    el.btnSidebarMore.addEventListener('click', () => {
      playTouchBeep();
      state.sidebarPage = Math.min(NAV_PAGES.length - 1, state.sidebarPage + 1);
      renderSidebar();
    });
  }

  el.btnCaution.addEventListener('click', () => {
    playTouchBeep();
    openCautionModal();
  });

  if (el.btnCloseCaution) {
    el.btnCloseCaution.addEventListener('click', () => {
      playTouchBeep();
      closeCautionModal();
    });
  }

  if (el.cautionModalBody) {
    el.cautionModalBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-caution-nav]');
      if (!btn) return;
      playTouchBeep();
      closeCautionModal();
      goToPage(btn.getAttribute('data-caution-nav'));
    });
  }

  // Local acknowledgement cue for confirmed system controls.
  el.lcdCanvas.addEventListener('click', e => {
    const control = e.target.closest('[data-water-preset], [id^="btn-heat-"], #btn-rl-all-on, #btn-scene-on');
    if (!control) return;
    const selector = control.id ? '#' + control.id : '[data-water-preset="' + control.dataset.waterPreset + '"]';
    queueMicrotask(() => {
      const active = el.lcdCanvas.querySelector(selector);
      if (!active?.classList.contains('active-blue')) return;
      active.classList.add('pending-confirm');
      setTimeout(() => active.classList.remove('pending-confirm'), 480);
    });
  });
  el.lcdCanvas.addEventListener('click', (e) => {
    const target = e.target;

    // 客舱照明
    const modeBtn = target.closest('[data-light-mode]');
    if (modeBtn) { playTouchBeep(); state.lighting.selectedMode = modeBtn.getAttribute('data-light-mode'); render(); return; }
    const durBtn = target.closest('[data-light-dur]');
    if (durBtn) { playTouchBeep(); state.lighting.selectedDuration = Number(durBtn.getAttribute('data-light-dur')); render(); return; }
    if (target.closest('#btn-light-run')) {
      playTouchBeep();
      state.lighting.presetMode = state.lighting.selectedMode;
      state.lighting.paused = false;
      if (state.lighting.selectedDuration === 0) {
        clearInterval(lightingTimer);
        state.lighting.countdownSec = 0;
        state.lighting.currentMode = state.lighting.selectedMode;
        addLog(`切换客舱照明模式：${state.lighting.currentMode}`);
      } else {
        state.lighting.countdownSec = state.lighting.selectedDuration * 60;
        startLightingCountdown();
        addLog(`启动照明倒计时 (${state.lighting.selectedDuration} 分钟) -> ${state.lighting.presetMode}`);
      }
      render();
      return;
    }
    if (target.closest('#btn-light-pause')) {
      playTouchBeep();
      if (state.lighting.countdownSec > 0) { state.lighting.paused = !state.lighting.paused; render(); }
      return;
    }

    // 客舱温度 (±2℃ 限幅)
    const zoneEl = target.closest('[data-temp-zone]');
    if (zoneEl) { playTouchBeep(); state.temp.selectedZone = zoneEl.getAttribute('data-temp-zone'); render(); return; }
    if (target.closest('#btn-temp-up') || target.closest('#btn-temp-down')) {
      playTouchBeep();
      const delta = target.closest('#btn-temp-up') ? 1 : -1;
      const key = state.temp.selectedZone === 'fwd' ? 'fwdSet' : 'aftSet';
      const minT = state.temp.cockpitSet - 2;
      const maxT = state.temp.cockpitSet + 2;
      state.temp[key] = Math.max(minT, Math.min(maxT, state.temp[key] + delta));
      scheduleTempRamp();
      render();
      return;
    }
    if (target.closest('#btn-temp-reset')) {
      playTouchBeep();
      const key = state.temp.selectedZone === 'fwd' ? 'fwdSet' : 'aftSet';
      state.temp[key] = state.temp.cockpitSet;
      scheduleTempRamp();
      render();
      return;
    }

    // 乘客服务
    const paxZoneEl = target.closest('[data-pax-zone]');
    if (paxZoneEl) {
      playTouchBeep();
      state.pax.selectedZone = paxZoneEl.getAttribute('data-pax-zone');
      state.pax.selectedSeat = null;
      render();
      return;
    }
    const seatBtn = target.closest('[data-seat-id]');
    if (seatBtn) {
      playTouchBeep();
      const sid = seatBtn.getAttribute('data-seat-id');
      state.pax.selectedSeat = state.pax.selectedSeat === sid ? null : sid;
      render();
      return;
    }
    if (target.closest('#btn-seat-rl-on') && state.pax.selectedSeat) {
      playTouchBeep();
      state.pax.readingSeats[state.pax.selectedSeat] = true;
      if (seatIds.every(lit)) state.pax.sceneEnable = false;
      render();
      return;
    }
    if (target.closest('#btn-seat-rl-off') && state.pax.selectedSeat) {
      playTouchBeep();
      state.pax.readingSeats[state.pax.selectedSeat] = false;
      render();
      return;
    }
    if (target.closest('#btn-rl-all-on')) {
      playTouchBeep();
      state.pax.readingAll = true;
      state.pax.readingSeats = {};
      if (state.pax.sceneEnable === true) state.pax.sceneEnable = false; // 手册互锁逻辑
      render();
      return;
    }
    if (target.closest('#btn-rl-all-off')) {
      playTouchBeep();
      state.pax.readingAll = false;
      state.pax.readingSeats = {};
      render();
      return;
    }
    if (target.closest('#btn-sign-all-on')) { playTouchBeep(); state.pax.signAll = true; render(); return; }
    if (target.closest('#btn-sign-all-off')) {
      playTouchBeep();
      state.pax.signAll = false;
      state.pax.calls = []; // 手册：指示灯控制全关清除全部呼叫
      state.pax.selectedCallId = null;
      render();
      return;
    }
    if (target.closest('#btn-call-inhibit') && state.pax.selectedSeat) {
      playTouchBeep();
      pendingSeat = state.pax.selectedSeat;
      document.getElementById('block-title').textContent = state.config.lang === 'en'
        ? 'Inhibit calls from ' + pendingSeat + '?' : '确认屏蔽 ' + pendingSeat + ' 的呼叫？';
      confirmBox.classList.remove('hidden');
      document.getElementById('block-no').focus();
      return;
    }
    if (target.closest('#btn-call-uninhibit') && state.pax.selectedSeat) {
      playTouchBeep();
      delete state.pax.inhibitedSeats[state.pax.selectedSeat];
      render();
      return;
    }
    if (target.closest('#btn-scene-on')) {
      if (seatIds.every(lit)) return; // 阅读灯全开时无法全开情景灯
      playTouchBeep();
      state.pax.sceneEnable = true;
      render();
      return;
    }
    if (target.closest('#btn-scene-off')) { playTouchBeep(); state.pax.sceneEnable = false; render(); return; }

    const selCallEl = target.closest('[data-select-call]');
    if (selCallEl) {
      playTouchBeep();
      const cid = selCallEl.getAttribute('data-select-call');
      state.pax.selectedCallId = state.pax.selectedCallId === cid ? null : cid;
      render();
      return;
    }
    if (target.closest('#btn-call-delete')) {
      playTouchBeep();
      if (state.pax.selectedCallId) {
        state.pax.calls = state.pax.calls.filter((c) => c.id !== state.pax.selectedCallId);
        state.pax.selectedCallId = null;
        render();
      }
      return;
    }
    if (target.closest('#btn-call-up')) { playTouchBeep(); state.pax.callScroll = Math.max(0, state.pax.callScroll - 1); render(); return; }
    if (target.closest('#btn-call-down')) {
      playTouchBeep();
      if (state.pax.callScroll + 3 < state.pax.calls.length) { state.pax.callScroll += 1; render(); }
      return;
    }

    // 客舱娱乐
    const tileBtn = target.closest('[data-ife-tile]');
    if (tileBtn) {
      playTouchBeep();

      state.ife.subPage = tileBtn.getAttribute('data-ife-tile');
      render();
      return;
    }
    if (target.closest('#btn-ife-back') || target.closest('#btn-ife-back-2')) { playTouchBeep(); state.ife.subPage = 'home'; render(); return; }

    if (target.closest('[data-media-avail],[data-media-play],#btn-media-clear,#btn-media-add,#btn-media-remove,#btn-media-start,#btn-tr-stop,#btn-tr-next,#btn-tr-prev')) stopPreview();
    const availBtn = target.closest('[data-media-avail]');
    if (availBtn) { playTouchBeep(); state.ife[availBtn.getAttribute('data-media-kind')].selectedAvail = availBtn.getAttribute('data-media-avail'); render(); return; }
    const playItemBtn = target.closest('[data-media-play]');
    if (playItemBtn) { playTouchBeep(); state.ife[playItemBtn.getAttribute('data-media-kind')].selectedPlay = playItemBtn.getAttribute('data-media-play'); render(); return; }

    if (target.closest('#btn-media-add')) {
      playTouchBeep();
      const kind = target.closest('#btn-media-add').getAttribute('data-media-kind');
      const m = state.ife[kind];
      if (m.selectedAvail && m.available.includes(m.selectedAvail)) {
        m.available = m.available.filter((x) => x !== m.selectedAvail);
        m.playlist.push(m.selectedAvail);
        m.selectedPlay = null;
        m.selectedAvail = null;
        render();
      }
      return;
    }
    if (target.closest('#btn-media-remove')) {
      playTouchBeep();
      const kind = target.closest('#btn-media-remove').getAttribute('data-media-kind');
      const m = state.ife[kind];
      const remId = m.selectedPlay || m.playlist[m.playlist.length - 1];
      if (remId && m.playlist.includes(remId)) {
        m.playlist = m.playlist.filter((x) => x !== remId);
        m.available.push(remId);
        sortCatalog(m, kind);
        if (m.playingId === remId) { m.playingId = null; m.elapsed = 0; }
        m.selectedPlay = m.playlist[0] || null;
        render();
      }
      return;
    }
    if (target.closest('#btn-media-clear')) {
      playTouchBeep();
      const kind = target.closest('#btn-media-clear').getAttribute('data-media-kind');
      const m = state.ife[kind];
      m.available = m.available.concat(m.playlist);
      sortCatalog(m, kind);
      m.playlist = []; m.selectedPlay = null; m.playingId = null; m.elapsed = 0;
      render();
      return;
    }
    if (target.closest('#btn-media-start')) {
      playTouchBeep();
      const kind = target.closest('#btn-media-start').getAttribute('data-media-kind');
      const m = state.ife[kind];
      const targetId = m.selectedPlay || m.playlist[0];
      if (targetId) { m.playingId = targetId; m.paused = false; m.elapsed = 0; ensureMediaTimer(); render(); }
      return;
    }
    const listen = target.closest('#btn-media-preview, #btn-safety-preview');
    if (listen) {
      playTouchBeep();
      togglePreview(listen.dataset.mediaKind || 'safety');
      return;
    }
    if (target.closest('#btn-tr-pause')) {
      playTouchBeep();
      const m = state.ife[target.closest('#btn-tr-pause').getAttribute('data-media-kind')];
      if (m.playingId) { m.paused = !m.paused; render(); }
      return;
    }
    if (target.closest('#btn-tr-stop')) {
      playTouchBeep();
      const kind = target.closest('#btn-tr-stop').getAttribute('data-media-kind');
      const m = state.ife[kind];
      m.playingId = null; m.paused = false; m.elapsed = 0;
      if (kind === 'safety') m.previewing = false;
      render();
      return;
    }
    if (target.closest('#btn-tr-prev') || target.closest('#btn-tr-next')) {
      playTouchBeep();
      const btn = target.closest('#btn-tr-prev') || target.closest('#btn-tr-next');
      const m = state.ife[btn.getAttribute('data-media-kind')];
      if (m.playlist.length > 0) {
        const curIdx = Math.max(0, m.playlist.indexOf(m.playingId));
        const nextIdx = target.closest('#btn-tr-next') ? (curIdx + 1) % m.playlist.length : (curIdx - 1 + m.playlist.length) % m.playlist.length;
        m.playingId = m.playlist[nextIdx]; m.elapsed = 0; m.paused = false; ensureMediaTimer(); render();
      }
      return;
    }
    if (target.closest('#btn-vol-up') || target.closest('#btn-vol-down')) {
      playTouchBeep();
      const btn = target.closest('#btn-vol-up') || target.closest('#btn-vol-down');
      const m = state.ife[btn.getAttribute('data-media-kind')];
      m.volume = Math.max(0, Math.min(100, m.volume + (target.closest('#btn-vol-up') ? 5 : -5)));
      render();
      return;
    }
    if (target.closest('#btn-ovh-brt-up') || target.closest('#btn-ovh-brt-down')) {
      playTouchBeep();
      state.ife.safety.brightness = Math.max(1, Math.min(10, state.ife.safety.brightness + (target.closest('#btn-ovh-brt-up') ? 1 : -1)));
      render();
      return;
    }
    const power = target.closest('[data-power]');
    const source = target.closest('[data-overhead]');
    if (power || source) {
      playTouchBeep();
      if (power) {
        const key = power.dataset.power;
        state.ife[key] = !state.ife[key];
      } else state.ife.overhead = source.dataset.overhead;
      render();
      return;
    }

    // 水系统预设
    const waterBtn = target.closest('[data-water-preset]');
    if (waterBtn) {
      playTouchBeep();
      state.water.presetPct = Number(waterBtn.getAttribute('data-water-preset'));
      addLog(`水箱加水量预设：${state.water.presetPct}%`);
      render();
      return;
    }

    // 区域加热控制
    if (target.closest('#btn-heat-fwd-on')) { playTouchBeep(); state.heat.fwdHeaterOn = true; render(); return; }
    if (target.closest('#btn-heat-fwd-off')) { playTouchBeep(); state.heat.fwdHeaterOn = false; render(); return; }
    if (target.closest('#btn-heat-aft-on')) { playTouchBeep(); state.heat.aftHeaterOn = true; render(); return; }
    if (target.closest('#btn-heat-aft-off')) { playTouchBeep(); state.heat.aftHeaterOn = false; render(); return; }

    // 配置管理
    if (target.closest('#btn-lang-zh')) { playTouchBeep(); state.config.lang = 'zh'; render(); return; }
    if (target.closest('#btn-lang-en')) { playTouchBeep(); state.config.lang = 'en'; render(); return; }
    if (target.closest('#btn-tz-save')) {
      playTouchBeep();
      const sel = document.getElementById('select-tz');
      if (sel) {
        const off = Number(sel.value);
        state.config.tzOffset = off;
        state.config.tzLabel = `UTC ${off >= 0 ? `+${off}` : off}`;
        updateClock();
        renderSidebar();
      }
      return;
    }
    const paUp = target.closest('[data-pavol-up]');
    const paDown = target.closest('[data-pavol-down]');
    if (paUp || paDown) {
      playTouchBeep();
      const k = (paUp || paDown).getAttribute(paUp ? 'data-pavol-up' : 'data-pavol-down');
      const cur = state.config.paVolumes[k];
      state.config.paVolumes[k] = Math.max(-4, Math.min(6, cur + (paUp ? 2 : -2)));
      render();
      return;
    }

    // 烟雾告警复位
    if (target.closest('#btn-smoke-reset')) {
      playTouchBeep();
      if (state.smoke.fwd || state.smoke.aftL || state.smoke.aftR) {
        state.smoke.resetAck = true;
        syncAlarmLoop();
        addLog('烟雾告警复位：取消客舱扬声器谐音');
        render();
      }
    }
  });

  // ==================== 底部 7 格硬件触控栏 ====================
  // The manual specifies a simultaneous hold, without prescribing its duration.
  function updateChord(key, down) {
    if (down) heldKeys.add(key);
    else heldKeys.delete(key);
    if (!heldKeys.size) chordUsed = false;
    if (heldKeys.size !== 2) {
      clearTimeout(chordTimer);
      return;
    }
    if (chordUsed) return;
    chordUsed = true;
    chordTimer = setTimeout(() => {
      cancelIfeHold();
      setLocked(false);
      closeCautionModal();
      dismissBlock();
      el.cmtRebootOverlay.classList.remove('hidden');
      clearTimeout(rebootTimer);
      rebootTimer = setTimeout(() => {
        el.cmtRebootOverlay.classList.add('hidden');
        state.history = [];
        state.ife.subPage = 'home';
        goToPage('status', false);
      }, 1500);
    }, 2000);
  }

  for (const [key, button] of [['p', el.hwPower], ['h', el.hwHome]]) {
    button.addEventListener('pointerdown', e => {
      button.setPointerCapture(e.pointerId);
      updateChord(key, true);
    });
    button.addEventListener('lostpointercapture', () => updateChord(key, false));
    button.addEventListener('contextmenu', e => e.preventDefault());
  }
  window.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input,select,textarea,[contenteditable]')) return;
    if (/^[ph]$/i.test(e.key)) updateChord(e.key.toLowerCase(), true);
  });
  window.addEventListener('keyup', e => {
    if (/^[ph]$/i.test(e.key)) updateChord(e.key.toLowerCase(), false);
  });
  function cancelHolds() {
    heldKeys.clear();
    chordUsed = false;
    clearTimeout(chordTimer);
    cancelIfeHold();
  }
  window.addEventListener('blur', cancelHolds);
  el.hwHome.addEventListener('click', () => {
    if (state.locked || !el.cmtRebootOverlay.classList.contains('hidden')) return;
    playTouchBeep();
    dismissBlock();
    closeCautionModal();
    goToPage('status');
  });

  el.hwMenu.addEventListener('click', () => {
    playTouchBeep();
    if (state.locked || !el.cmtRebootOverlay.classList.contains('hidden')) return;
    if (el.cautionModal && !el.cautionModal.classList.contains('hidden')) {
      closeCautionModal();
    } else {
      openCautionModal();
    }
  });

  el.hwBack.addEventListener('click', () => {
    playTouchBeep();
    if (state.locked || !el.cmtRebootOverlay.classList.contains('hidden')) return;
    if (state.page === 'ife' && state.ife.subPage !== 'home') {
      state.ife.subPage = 'home';
      render();
      return;
    }
    if (state.page === 'paxcomm') {
      if (state.paxcomm.modal) {
        state.paxcomm.modal = null;
        render();
        return;
      }
      if (state.paxcomm.subPage !== 'home') {
        state.paxcomm.subPage = 'home';
        render();
        return;
      }
    }
    if (pendingSeat) return dismissBlock();
    if (!el.cautionModal.classList.contains('hidden')) return closeCautionModal();
    const prev = state.history.pop();
    if (prev) {
      state.page = prev.page;
      state.sidebarPage = NAV_PAGES.findIndex(group => group.some(item => item.id === prev.page));
      if (prev.subPage && !state.ife.readyAt) state.ife.subPage = prev.subPage;
      render();
    }
  });

  el.hwLock.addEventListener('click', () => {
    if (!el.cmtRebootOverlay.classList.contains('hidden')) return;
    playTouchBeep();
    setLocked(!state.locked);
  });

  function showIfeToast(msg, duration = 2200) {
    if (!el.ifeResetToast) return;
    clearTimeout(toastTimer);
    el.ifeResetToast.textContent = msg;
    el.ifeResetToast.classList.remove('hidden');
    if (duration > 0) {
      toastTimer = setTimeout(() => el.ifeResetToast.classList.add('hidden'), duration);
    }
  }

  function resetIfe(failed = false) {
    stopPreview();
    for (const kind of ['bgm','pa','safety']) {
      Object.assign(state.ife[kind], { playingId: null, elapsed: 0, paused: false });
    }
    state.ife.subPage = 'home';
    state.history.forEach(item => { item.subPage = 'home'; });
    state.ife.overhead = 'off';
    state.ife.failed = failed;
    state.ife.readyAt = Date.now() + 300000;
    state.ife.visitedOther = false;
    clearTimeout(paxcommTimer);
    state.paxcomm.restartingLan = true;
    paxcommTimer = setTimeout(() => {
      state.paxcomm.restartingLan = false;
      render();
    }, 3000);
    addLog('远程复位按钮：IFE / 空地互联 iIU 复位');
    if (state.page === 'ife' || failed) el.ifeResetToast.classList.add('hidden');
    else showIfeToast('IFE RESET · 05:00');
    render();
  }

  function cancelIfeHold() {
    clearTimeout(ifeHoldTimer);
    clearInterval(ifeHoldInterval);
    if (ifePointer !== null) el.ifeResetToast.classList.add('hidden');
    ifePointer = null;
  }
  el.hwRefresh.addEventListener('contextmenu', e => e.preventDefault());
  el.hwRefresh.addEventListener('pointerdown', e => {
    if (state.locked || ifePointer !== null || !el.cmtRebootOverlay.classList.contains('hidden')) return;
    ifePointer = e.pointerId;
    el.hwRefresh.setPointerCapture(e.pointerId);
    let sec = 0;
    showIfeToast('IFE RESET · 0 / 5 s', 0);
    ifeHoldInterval = setInterval(() => showIfeToast('IFE RESET · ' + (++sec) + ' / 5 s', 0), 1000);
    ifeHoldTimer = setTimeout(() => {
      cancelIfeHold();
      resetIfe();
    }, 5001);
  });
  el.hwRefresh.addEventListener('lostpointercapture', e => {
    if (ifePointer === e.pointerId) cancelIfeHold();
  });

  // ==================== 前客舱控制板事件 ====================
  if (el.fcpEmerGuard) {
    el.fcpEmerGuard.addEventListener('click', () => {
      playCoverFlip();
      state.fcp.emerGuardOpen = !state.fcp.emerGuardOpen;
      renderFcpStrip();
    });
  }
  if (el.fcpEmerLight) {
    el.fcpEmerLight.addEventListener('click', () => {
      if (!state.fcp.emerGuardOpen) return;
      playHardkeyClick();
      state.fcp.emerLight = !state.fcp.emerLight;
      addLog(`前客舱控制板 EMER LIGHT -> ${state.fcp.emerLight ? 'ON' : 'OFF'}`);
      renderFcpStrip();
    });
  }
  if (el.fcpWork1) {
    el.fcpWork1.addEventListener('click', () => {
      playHardkeyClick();
      state.fcp.work1 = !state.fcp.work1;
      renderFcpStrip();
    });
  }
  if (el.fcpWork2) {
    el.fcpWork2.addEventListener('click', () => {
      playHardkeyClick();
      state.fcp.work2 = !state.fcp.work2;
      renderFcpStrip();
    });
  }
  if (el.fcpGalley) {
    el.fcpGalley.addEventListener('click', () => {
      playHardkeyClick();
      state.fcp.galley = !state.fcp.galley;
      renderFcpStrip();
    });
  }
  if (el.fcpHornShutoff) {
    el.fcpHornShutoff.addEventListener('click', () => {
      playHardkeyClick();
      state.fcp.hornShutOff = !state.fcp.hornShutOff;
      syncAlarmLoop();
      addLog(`HORN SHUT OFF -> ${state.fcp.hornShutOff ? '已静音' : '恢复'}`);
      renderFcpStrip();
    });
  }
  if (el.fcpEvacGuard) {
    el.fcpEvacGuard.addEventListener('click', () => {
      playCoverFlip();
      state.fcp.evacGuardOpen = !state.fcp.evacGuardOpen;
      renderFcpStrip();
    });
  }
  if (el.fcpEvacCmd) {
    el.fcpEvacCmd.addEventListener('click', () => {
      if (!state.fcp.evacGuardOpen) return;
      playHardkeyClick();
      state.faults.evac = !state.faults.evac;
      if (state.faults.evac) state.fcp.hornShutOff = false;
      syncAlarmLoop();
      addLog(`EVAC COMMAND -> ${state.faults.evac ? '激活' : '解除'}`);
      render();
    });
  }

  // ==================== 顶部控制条 & 教员控制台 ====================
  function updateSoundPill() {
    if (!el.btnSound) return;
    el.btnSound.innerHTML = `<span class="pill-dot ${state.soundOn ? 'active' : ''}"></span> 音效: ${state.soundOn ? '开' : '关'}`;
  }

  if (el.btnSound) {
    el.btnSound.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      updateSoundPill();
      syncAlarmLoop();
      if (state.soundOn) playTouchBeep();
    });
  }

  if (el.btnGuide && el.guideModal) el.btnGuide.addEventListener('click', () => el.guideModal.classList.remove('hidden'));
  if (el.btnCloseGuide && el.guideModal) el.btnCloseGuide.addEventListener('click', () => el.guideModal.classList.add('hidden'));
  if (el.guideModal) el.guideModal.addEventListener('click', (e) => { if (e.target === el.guideModal) el.guideModal.classList.add('hidden'); });

  function closeDrawer() {
    if (el.instructorDrawer) {
      el.instructorDrawer.classList.add('hidden');
      el.instructorDrawer.setAttribute('aria-hidden', 'true');
    }
    if (el.drawerBackdrop) el.drawerBackdrop.classList.add('hidden');
  }

  if (el.btnInstructor && el.instructorDrawer) {
    el.btnInstructor.addEventListener('click', () => {
      el.instructorDrawer.classList.remove('hidden');
      el.instructorDrawer.setAttribute('aria-hidden', 'false');
      if (el.drawerBackdrop) el.drawerBackdrop.classList.remove('hidden');
    });
  }
  if (el.btnCloseDrawer) el.btnCloseDrawer.addEventListener('click', closeDrawer);
  if (el.drawerBackdrop) el.drawerBackdrop.addEventListener('click', closeDrawer);

  if (el.quickNavGrid) {
    el.quickNavGrid.innerHTML = ALL_QUICK_PAGES.map((p) => (
      `<button class="mini-action-btn" data-quick-page="${p.id}" type="button">${p.label}</button>`
    )).join('');
    el.quickNavGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-page]');
      if (!btn) return;
      const pid = btn.getAttribute('data-quick-page');
      if (pid === 'ife') state.ife.subPage = 'home';
      goToPage(pid);
    });
  }

  if (el.btnApplyDest && el.inputDest) {
    el.btnApplyDest.addEventListener('click', () => {
      state.destination = (el.inputDest.value || '').trim().toUpperCase() || '----';
      addLog(`更新目的地：${state.destination}`);
      render();
    });
  }
  if (el.btnToggleAirborne) {
    el.btnToggleAirborne.addEventListener('click', () => {
      state.airborne = !state.airborne;
      el.btnToggleAirborne.textContent = `飞行阶段：${state.airborne ? '空中' : '地面'}`;
      render();
    });
  }
  if (el.btnToggleFlightlock) {
    el.btnToggleFlightlock.addEventListener('click', () => {
      const seq = ['locked', 'unlocked', 'unknown'];
      state.flightLock = seq[(seq.indexOf(state.flightLock) + 1) % seq.length];
      const map = { locked: '锁定', unlocked: '未锁定', unknown: '未知' };
      el.btnToggleFlightlock.textContent = `飞行锁：${map[state.flightLock]}`;
      render();
    });
  }
  if (el.btnDoor1lToggle) {
    el.btnDoor1lToggle.addEventListener('click', () => {
      state.doors['1L'] = state.doors['1L'] === 'open' ? 'armed' : 'open';
      render();
    });
  }
  if (el.btnDoor1rUnknown) {
    el.btnDoor1rUnknown.addEventListener('click', () => {
      state.doors['1R'] = state.doors['1R'] === 'unknown' ? 'disarmed' : 'unknown';
      render();
    });
  }
  if (el.btnDoorsAllArmed) {
    el.btnDoorsAllArmed.addEventListener('click', () => {
      state.bottle = { left:'ready', right:'ready' };
      DOOR_META.forEach((d) => { state.doors[d.id] = 'armed'; });
      render();
    });
  }
  if (el.btnDoorsDefault) {
    el.btnDoorsDefault.addEventListener('click', () => {
      state.bottle = { left:'ready', right:'ready' };
      state.doors = { '1L': 'open', '1R': 'disarmed', '2L': 'armed', '2R': 'armed', '3L': 'armed', '3R': 'armed', '4L': 'disarmed', '4R': 'disarmed' };
      render();
    });
  }
  const cockpitAft = document.getElementById('btn-cockpit-call-aft');
  if (cockpitAft) cockpitAft.onclick = () => {
    state.cockpitCallMsg = '驾驶舱紧急呼叫后舱开始';
    render();
  };
  if (el.btnCockpitCallFwd) {
    el.btnCockpitCallFwd.addEventListener('click', () => {
      state.cockpitCallMsg = '驾驶舱紧急呼叫前舱开始';
      render();
    });
  }
  if (el.btnCockpitCallClear) {
    el.btnCockpitCallClear.addEventListener('click', () => {
      state.cockpitCallMsg = '';
      render();
    });
  }

  function toggleSmoke(key, label) {
    state.smoke[key] = !state.smoke[key];
    if (state.smoke[key]) state.smoke.resetAck = false;
    syncAlarmLoop();
    if (state.smoke[key]) {
      addLog(`注入告警：${label}`);
      render();
      openCautionModal();
    } else {
      render();
    }
  }
  if (el.btnSmokeFwd) el.btnSmokeFwd.addEventListener('click', () => toggleSmoke('fwd', '前盥洗室烟雾告警'));
  if (el.btnSmokeAftl) el.btnSmokeAftl.addEventListener('click', () => toggleSmoke('aftL', '后左盥洗室烟雾告警'));
  if (el.btnSmokeAftr) el.btnSmokeAftr.addEventListener('click', () => toggleSmoke('aftR', '后右盥洗室烟雾告警'));

  if (el.btnFaultEvac) {
    el.btnFaultEvac.addEventListener('click', () => {
      state.faults.evac = !state.faults.evac;
      if (state.faults.evac) state.fcp.hornShutOff = false;
      syncAlarmLoop();
      render();
    });
  }
  if (el.btnWaterLow) {
    el.btnWaterLow.addEventListener('click', () => {
      state.water.pct = state.water.pct < 10 ? 52 : 8;
      render();
    });
  }
  if (el.btnWaste100) {
    el.btnWaste100.addEventListener('click', () => {
      state.waste.level = state.waste.level === 'full100' ? 'lt75' : 'full100';
      render();
      if (state.waste.level === 'full100') openCautionModal();
    });
  }
  if (el.btnToggleRecirc) {
    el.btnToggleRecirc.addEventListener('click', () => {
      state.heat.recircOn = !state.heat.recircOn;
      el.btnToggleRecirc.textContent = `RECIRC 风扇：${state.heat.recircOn ? '开' : '关'}`;
      render();
    });
  }
  if (el.btnToggleAftHeatFault) {
    el.btnToggleAftHeatFault.addEventListener('click', () => {
      state.heat.aftFault = !state.heat.aftFault;
      render();
    });
  }

  function injectCall(label, seatId, zone) {
    if (seatId && state.pax.inhibitedSeats[seatId]) return;
    const match = state.pax.calls.find(c => c.seatId === seatId);
    if (match) state.pax.calls = state.pax.calls.filter(c => c !== match);
    else state.pax.calls.unshift({ id: 'call-' + (seatId || 'lav'), label, seatId, zone });
    state.pax.callScroll = 0;
    render();
  }
  if (el.btnInject2lCall) el.btnInject2lCall.addEventListener('click', () => injectCall('31A 乘客呼叫', '31A', 'fwd_l'));
  if (el.btnInjectPaxCall) el.btnInjectPaxCall.addEventListener('click', () => injectCall('32A 旅客呼唤', '32A', 'fwd_l'));
  if (el.btnInjectLavCall) el.btnInjectLavCall.addEventListener('click', () => injectCall('LAV1 乘客呼叫', null, 'fwd_l'));

  if (el.btnClearFaults) {
    el.btnClearFaults.addEventListener('click', () => {
      state.faults.evac = false;
      state.smoke = { fwd: false, aftL: false, aftR: false, resetAck: false };
      const defaults = createInitialState();
      state.waste = defaults.waste;
      Object.assign(state.water,{service:'normal',fault:'none'});
      if (state.water.pct < 10) state.water.pct = defaults.water.pct;
      state.bottle = defaults.bottle;
      state.heat.fwdFault = state.heat.aftFault = false;
      state.flightLock = 'locked';
      for (const d of DOOR_META) state.doors[d.id] = 'armed';
      if (state.ife.failed) { state.ife.failed = false; state.ife.readyAt = 0; }
      state.cockpitCallMsg = '';
      state.pax.calls = [];
      state.pax.selectedCallId = null;
      closeCautionModal();
      syncAlarmLoop();
      render();
    });
  }

  const btnPaxcommSimDevices = document.getElementById('btn-paxcomm-sim-devices');
  if (btnPaxcommSimDevices) {
    btnPaxcommSimDevices.addEventListener('click', () => {
      const hasDev = state.paxcomm.crewDevices + state.paxcomm.paxDevices > 0;
      if (hasDev) {
        state.paxcomm.crewDevices = 0;
        state.paxcomm.paxDevices = 0;
        state.paxcomm.paxAuthed = 0;
        btnPaxcommSimDevices.textContent = '模拟终端接入：0台';
      } else {
        state.paxcomm.crewDevices = 2;
        state.paxcomm.paxDevices = 10;
        state.paxcomm.paxAuthed = 8;
        btnPaxcommSimDevices.textContent = '模拟终端接入：12台';
      }
      render();
    });
  }

  if (el.btnResetAll) {
    el.btnResetAll.addEventListener('click', () => {
      clearInterval(lightingTimer);
      clearInterval(mediaTimer);
      mediaTimer = null;
      clearTimeout(paxcommTimer);
      cancelHolds();
      clearTimeout(rebootTimer);
      stopPreview();
      dismissBlock();
      el.cmtRebootOverlay.classList.add('hidden');
      el.ifeResetToast.classList.add('hidden');
      Object.values(tempTimers).forEach(clearTimeout);
      state = createInitialState();
      if (btnPaxcommSimDevices) btnPaxcommSimDevices.textContent = '模拟终端接入：0台';
      setLocked(false);
      closeCautionModal();
      if (el.inputDest) el.inputDest.value = state.destination;
      updateSoundPill();
      syncAlarmLoop();
      render();
    });
  }

  // ==================== 实时时钟 ====================
  function updateClock() {
    if (state.page === 'ife' && state.ife.readyAt) renderIfePage();
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const local = new Date(utcMs + state.config.tzOffset * 3600000);
    if (el.clockDate) el.clockDate.textContent = `${local.getFullYear()}/${pad2(local.getMonth() + 1)}/${pad2(local.getDate())}`;
    if (el.clockTime) el.clockTime.textContent = `${pad2(local.getHours())}:${pad2(local.getMinutes())}:${pad2(local.getSeconds())}`;
  }

  const panelView = document.getElementById('btn-panel-view');
  if (panelView) panelView.onclick = () => {
    const full = document.getElementById('c919-unit').classList.toggle('with-switches');
    panelView.setAttribute('aria-pressed', String(full));
    panelView.textContent = full ? '仅看 CMT' : '显示开关板';
  };

  updateClock();
  setInterval(updateClock, 1000);
  probeDefaultEvacAudio();
  render();
})();
