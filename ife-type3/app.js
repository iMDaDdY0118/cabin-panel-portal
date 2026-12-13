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

  /* ==================== 纯矢量 SVG 资源（零 <img>，官方东航矢量标志） ==================== */
  const CEA_OFFICIAL_LOGO_INNER = `<g fill-rule="evenodd"><path d="M14.4728 4.2279c-4.869.135-9.581 1.24-10.0188 2.8068-.04.1422-.05.2827-.05.4258 0 1.5432 3.2213 2.071 6.7087 2.5058.0598.007.0572-.0406.0377-.0749-.0137-.0243-.066-.1165-.1017-.18-.014-.0249-.029-.0412-.0778-.0552-1.9087-.4856-3.8464-1.1951-3.8464-1.8566 0-1.2513 3.2467-2.4908 6.9439-3.0574.122-.0235.1803-.0464.2622-.1115.1026-.0817.3282-.266.4236-.3422.0622-.0517.0401-.068.0166-.0675-.099.002-.1982.004-.298.007z" fill="#1b1d80"/><path d="M9.0867 11.782c-2.5292-.6339-5.0358-2.7566-4.6409-4.7232.577-2.8693 4.4358-5.6488 9.2514-6.955.1086-.032.1487-.1038.0095-.1038H7.1342c-1.138 0-1.3846.1471-1.8254.7435C5.074 1.0607 3.107 3.773 2.22 4.9955c-.1141.1455-.2755.3021-.6345.3021H0c0 .0005 0 .0008.0013.0016 1.879 5.3087 3.8973 6.5605 5.919 6.5605h3.1922c.045 0 .0902-.0485-.0258-.0778M39.3754 1.1047v.455h-1.9999a.3393.3393 0 00-.3398.3394.34.34 0 00.3398.339s.838-.008.9777-.01l-.002.8303c-.0474 1.3167-.662 2.115-.9252 2.4549l-.0712.0952a.3315.3315 0 00-.13.266c0 .1867.1529.3396.3395.3396.1036 0 .218-.0488.2789-.1179-.003.001.007-.004.007-.004.2407-.1906 1.0367-.9407 1.1899-2.6362h2.1565c0 .3461-.01.7524-.03 1.2455-.0351.8529-.625.8329-.9097.8213l-.0171-.0006c-.2486-.0264-.621-.117-.6237-.117l-.0915-.0111a.3391.3391 0 00-.339.339c0 .1564.1057.2919.2576.329 0 .004.3595.1277.6932.1327l.0667.001c.4255.006.9063.0132 1.2455-.3148.2865-.2787.4291-.753.4381-1.448.0153-.2874.0219-.7467.0219-1.0087 0-.0817 0-.1443-.002-.1759-.0145-.267-.217-.4675-.4679-.4675 0 0-2.1499-.003-2.3634-.003v-.5492c.0414 0 3.029.01 3.029.01a.34.34 0 00.3392-.339.3394.3394 0 00-.3392-.3393h-2.0186v-.4646c0-.1785-.1663-.329-.3598-.329-.1903 0-.3503.1552-.3503.3385M50.3943 3.938a.339.339 0 00-.3395.3393c0 .1874.1516.3398.3395.3398h1.683v.863h-2.004a.3408.3408 0 00-.3396.3393c0 .1867.1532.3396.3395.3396h4.6794c.186 0 .339-.153.339-.3396a.3405.3405 0 00-.339-.3393h-1.9778v-.863h1.6842c.1874 0 .34-.1524.34-.3398a.3397.3397 0 00-.34-.3393zm1.6797-2.822v.2278h-1.7457c-.2594.003-.47.2141-.47.4717l.0008.0119v.6805c0 .1874.1518.3393.3387.3393a.3385.3385 0 00.339-.3393v-.486h.791a.9573.9573 0 01-.0278.3702c-.098.3436-.4465.5827-1.0372.7109l-.0227.005c-.173.0185-.2997.1558-.2997.3277 0 .1832.1637.339.3577.339l.0374-.003c1.3161-.1212 1.666-.8073 1.73-1.3628a4.0746 4.0746 0 00.0192-.387v-.004c.038 0 .6252.004.6642.004v1.2333a.4674.4674 0 00.4576.4662h.9875c.5121 0 .7286-.357.7307-.3591.039-.057.059-.146.0627-.2107.01-.1632-.0622-.2067-.1387-.2552l-.0174-.0119c-.1212-.0762-.2533-.0519-.3964.0709-.1685.1445-.311.1223-.313.1223l-.578-.002s-.0535.001-.0875-.0327c-.0208-.0195-.0316-.0488-.0316-.087l.002-.934h.9131l-.0733.273a.3672.3672 0 00-.0108.08c0 .0588.0166.1168.049.169a.3367.3367 0 00.2117.1513c.183.0432.3964-.086.4391-.2658.006-.0148.1366-.3751.132-.5834-.005-.3312-.165-.4965-.4902-.5041-.0124 0-1.634.002-1.8351.002v-.2278c0-.184-.16-.3396-.3496-.3396a.3385.3385 0 00-.3382.3396m-24.7144.6404c-.0472.0527-.0654.1263-.0577.2157l.001.007c0 .004.006.0596.009.094-.0467 0-1.5615.004-1.5615.004-.14 0-.2973.111-.2973.2703 0 .1471.1291.2697.2828.2697l1.6485.004c.0988.6196.2302 1.1406.3994 1.5907-.2125.3322-.4112.5974-.4945.7023-.038.0398-.0701.1651-.0701.2597 0 .0382.004.072.0169.0923.0443.0765.1123.1253.1932.1356.0894.0113.1819-.0248.2594-.1029.075-.075.1188-.145.1847-.252 0 0 .1408-.2141.1724-.2624.1592.309.299.514.3008.516a.2849.2849 0 00.2399.1358.281.281 0 00.252-.1595l.0126-.0256c.0474-.0886.1713-.3261.2549-.8179v-.002c.008-.1062-.0158-.1932-.0691-.2538-.0424-.0501-.1026-.0773-.173-.0817-.1075-.004-.229.0577-.257.1882 0 0-.0456.204-.0699.309-.0366-.0809-.1328-.3013-.1405-.3164.2586-.4303.436-.8294.5438-1.2183.001-.003.009-.101.009-.101a.2779.2779 0 00-.0925-.1896.266.266 0 00-.1969-.0677.2731.2731 0 00-.2456.1949c-.001.003-.1413.4334-.2686.6955-.0775-.2581-.1466-.569-.2151-.9692h.9086c.1486 0 .2691-.1226.2691-.274 0-.1518-.1205-.2744-.2691-.2744h-.144c.0008-.0108.002-.0203.002-.0282a.287.287 0 00-.0676-.1883l-.033-.0396a.2778.2778 0 00-.1968-.1017.2882.2882 0 00-.213.0672.1585.1585 0 00-.0562.1213v.004c0 .0527.0295.1099.069.1584-.0634.0008-.3041.003-.3334.003-.004-.0279-.0187-.1168-.0187-.1168-.021-.1846-.1139-.2779-.2773-.2779-.0878 0-.1624.0293-.2114.0817" fill="#df0011"/><path d="M29.1865 5.427c-.001.0555-.0285.0835-.0846.0835l-1.5017-.003-2.1433-.004c-.0496 0-.074-.026-.074-.0815l.002-3.7012c0-.0264.006-.0456.019-.059.0128-.0124.0326-.0187.0603-.0187l3.6484.001c.0306 0 .0511.007.0662.0208.0111.0127.0174.0314.0174.0548zm.1872-4.4292l-.0008-.0005-4.1635.001c-.2578.004-.4671.216-.4671.4727v4.205c.002.2597.2106.4722.467.4772h4.1636c.2604-.002.472-.214.472-.4732.002 0 .002-4.2098.002-4.2098a.4735.4735 0 00-.4728-.4727z" fill="#df0011"/><path d="M26.0526 3.8227h.7895v-.5283h-.7895zm1.2705-.884c-.039-.0965-.1294-.159-.232-.159H25.803a.2516.2516 0 00-.1959.0947.2665.2665 0 00-.0572.1653V4.079l.0056.052a.2523.2523 0 00.2467.2064h1.289l.0743-.0114c.106-.0319.1792-.1334.1792-.2462V3.0397a.2528.2528 0 00-.0216-.101zm-.4332 1.5083c-.0066.0018-.6577.2106-1.1035.2054-.2106-.0024-.3157.1431-.3242.2776-.0042.0598.0214.1236.0715.1764.0659.0696.162.1152.2451.1162.7657.005 1.3433-.2515 1.348-.2552h.0016c.1445-.0667.2641-.2275.198-.3933-.0989-.2481-.4336-.1282-.4365-.1271m-4.0289-.4215c0 .016-.0026.0498-.0216.0712a.0764.0764 0 01-.0559.0208h-1.5004V2.2237h1.4888c.0306 0 .0535.0074.0675.0235.0153.0163.0171.0395.0171.0485v.006l.0045 1.7159zm-2.2585.0933l-1.5088-.0013c-.0063 0-.0683-.0032-.0722-.0846V2.3007c0-.0085.0008-.0364.0192-.0562.0132-.014.0335-.0208.0577-.0208l1.5041.0034zM23.096 1.544h-1.8094v-.4901a.343.343 0 00-.3424-.3425.342.342 0 00-.3416.3425v.49h-1.799c-.2591 0-.4695.2152-.4695.4739l.0005 2.3059a.474.474 0 00.469.4727s1.596.0032 1.799.0032V5.904a.342.342 0 10.684 0V4.8017l1.8078.0037c.262 0 .474-.2125.474-.4727v-2.317a.4723.4723 0 00-.4724-.4717zm10.8638 2.3098c0-.0362.001-.299.001-.3338h1.352c0 .0348-.0036.2976-.0041.3338zm.001-1.195h1.352c0 .0349-.0036.2985-.0041.3333h-1.3489c0-.0348.001-.2984.001-.3332zm-.6977.335H31.896c0-.0357.0005-.299.0008-.3347h1.3664zm0 .8631H31.896c0-.0358.0005-.2982.0008-.334h1.3664zm2.8732 1.563h-.0005c-.0092-.0035-.9197-.3844-1.7953-.9964h1.1255a.468.468 0 00.4679-.4667l-.0019-.0316v-.0364c0-.2151-.0039-1.2993-.0039-1.2993a.4647.4647 0 00-.4484-.4656l-1.5402-.0008v-.3177l2.0134-.0042c.1892 0 .3382-.1429.3382-.3259 0-.1835-.1548-.3327-.343-.3327h-2.0086v-.0643c0-.186-.1526-.3367-.3387-.3367a.3373.3373 0 00-.3377.3367v.0643h-2.0078c-.1847 0-.3387.1492-.3387.3327 0 .1822.154.3301.3387.3301h2.0078v.3177h-1.5449c-.2963.0108-.4666.1812-.4666.4701l-.002 1.3563c.0028.002.0028.0081.0028.0081a.468.468 0 00.4671.4672s1.0006-.0013 1.1169-.0013c-.6384.4746-1.8035.9679-1.8162.9732a.3398.3398 0 00-.1864.3037.338.338 0 00.3393.3383l.0867-.0124c.015 0 1.2526-.3728 1.9994-1.1854.001.0962 0 1.1252 0 1.1252 0 .1875.1552.3383.3416.3383.1861 0 .3353-.1508.3353-.3383 0 0 .001-.917 0-1.1524.5454.6117 1.8744 1.2126 1.8892 1.2194.0506.0309.1922.0506.2528.0506.1771 0 .3158-.1534.3158-.349 0-.1414-.1331-.2558-.2576-.3148zm10.6861-2.9696h-.043l-.0164.0031-.015.001c-.2362 0-.4246.1991-.437.4644V4.54c-.0296.6763-.3134 1.0725-.3714 1.1461a.168.168 0 00-.0122.015l-.0087.0127c-.0052.0092-.0582.1107-.0582.189 0 .1812.1481.3299.3292.3299a.3278.3278 0 00.2639-.1316c.001-.001.5678-.5906.5678-1.5179v-.009c.001-.1457-.0077-1.4368-.0077-1.4368h.5752c0 .1487.0008 1.0904.0008 1.7738 0 .3712 0 .6652-.0008.7119.0034.274.1737.5508.4934.5497l.4044-.0005c.0113.0016.3469.0298.5261-.579 0-.0027.0124-.0504.0124-.0504l.0208-.1257.0006-.0206c.0052-.0683.0147-.2117-.2244-.2847-.145-.0446-.264.0192-.3205.1705l-.0337.096c-.0282.0939-.0414.1271-.0918.131 0 0-.0875.0006-.1262.0011V2.9154c0-.0045-.0121-.4382-.4547-.4651h-.973m.0634-1.3663v.3969h-.617c-.197 0-.3572.149-.3572.3304 0 .1827.1602.3319.3571.3319h2.0985c.195 0 .355-.1492.355-.332 0-.1813-.16-.3303-.355-.3303h-.8177c-.001-.037 0-.3984 0-.3984a.333.333 0 00-.332-.3322c-.1838 0-.3317.15-.3317.3338m-1.7421 2.2164c-.0332 0-.2438.001-.306.001.045-.0527.0746-.1168.0746-.1903a.2778.2778 0 00-.0035-.052l-.0727-.4638a.2779.2779 0 00-.1141-.1924.2652.2652 0 00-.204-.0417c-.1371.0266-.2318.1503-.2318.2935 0 .0158.0008.0324.0032.0487l.0722.4643a.3259.3259 0 00.052.1337c-.0567 0-.2568 0-.2898.0003V2.1459l1.0199-.0024zm.707-.0035h-.0327V1.8c0-.1877-.1484-.3399-.33-.3399 0 0-.4961.0019-.5465.0019.0108-.0422.0586-.2315.0586-.2315l.019-.0511a.3422.3422 0 00.0105-.0805.3245.3245 0 00-.0472-.1684.3295.3295 0 00-.2024-.1516.3279.3279 0 00-.25.0377.3227.3227 0 00-.1491.203s-.1044.4158-.1126.4453c-.03 0-.4597.0026-.4597.0026-.004-.0026-.0137-.0026-.0137-.0026-.1827 0-.3308.1537-.3308.3404v1.4973c-.188.0015-.34.1473-.34.3266 0 .1785.1507.324.3384.3249-.0008.035-.0026.1898-.0026.1898.0008-.0016-.0021.0335-.0021.0335l.0002.0113a7.645 7.645 0 01-.0466.7193c0-.0019-.0035.0324-.0035.0324-.0761.6412-.2016.894-.2024.8964-.0132.0459-.0221.0915-.0221.1371 0 .1796.1478.327.329.327a.3313.3313 0 00.2986-.1907c.0145-.0269.1621-.3016.2499-1.0912l.0044-.0478c.0243-.241.0425-.5078.052-.7923 0-.0015.0044-.1666.0044-.224.0338 0 .2075-.0009.2412-.0009v.8155c0 .1777.111.3064.2647.3064.155 0 .2723-.1316.2723-.3064V3.951c.0335 0 .2238-.0013.2586-.0013v1.5782c0 .028-.0085.0488-.027.0646-.0692.0575-.2477.026-.315.0142l-.0363-.0052c-.1784.0073-.3.1357-.3.3171 0 .1443.0543.1907.1134.2389l.0153.0127c.0804.0688.213.0746.2304.0735.427.0166.66-.0345.8016-.1719.1225-.12.177-.3122.177-.619V3.9496h.0328c.1803 0 .3129-.1369.3129-.3264 0-.189-.1326-.3262-.313-.3262z" fill="#df0011"/><path d="M28.552 7.8367c-.0564.0682-.0844.1724-.0844.313v1.7965c-.073-.1237-1.0454-1.7626-1.0454-1.7626-.1769-.2992-.3593-.451-.5414-.451-.1576 0-.2705.0387-.333.1138-.0621.0754-.0917.2107-.0917.4137v2.4193c0 .1426.0264.2497.082.3156.0559.068.1455.1025.2655.1025.118 0 .2069-.035.2649-.1044.0585-.0677.0862-.1737.0862-.3137V8.888c.0738.1226 1.0915 1.8358 1.0915 1.8358.0973.1646.1798.266.2512.3085.0696.043.1671.0651.2879.0651.1397 0 .2398-.0403.2973-.1176.057-.0772.0846-.2093.0846-.403V8.1495c0-.1416-.0277-.2478-.0846-.315-.0561-.068-.1455-.102-.2636-.102-.1204 0-.2093.034-.267.104m-3.3699-.0102c-.059.0625-.0888.1572-.0888.2824v2.6134c0 .122.0319.2154.0901.2797.0594.0635.1487.0957.2639.0957.118 0 .2082-.0322.2676-.0957.0577-.0614.0877-.1556.0877-.2797V8.1087c0-.1231-.0305-.2186-.0888-.281-.0598-.0633-.1495-.095-.2665-.095-.117 0-.2053.0317-.2652.0936m-1.3613 0c-.0577.0625-.0883.1572-.0883.2824v.8756h-1.2948v-.8756c0-.1231-.0293-.2186-.0888-.281-.0593-.0633-.1492-.095-.2652-.095-.1181 0-.2072.0317-.2662.0936-.059.0625-.0873.1572-.0873.2824v2.6134c0 .122.0282.2154.0873.2797.059.0627.148.0957.2662.0957.117 0 .209-.0322.2665-.0957.059-.0614.0875-.1556.0875-.2797v-1.1h1.2948v1.1c0 .1228.0306.2167.0901.2797.0593.0635.1487.0957.2657.0957.1181 0 .2093-.0322.2689-.0952.0583-.062.0886-.156.0886-.2802V8.1087c0-.1231-.0309-.2186-.091-.281-.06-.0633-.1492-.095-.2665-.095-.1178 0-.2085.0317-.2675.0936m-5.0708.333c-.276.313-.416.753-.416 1.3098 0 .5175.1386.9302.4104 1.2297.2728.2976.6534.4492 1.1276.4492.2251 0 .4263-.0313.5968-.091.1714-.061.335-.1597.4856-.292a1.1398 1.1398 0 00.2235-.2756c.0559-.1023.0857-.1972.0857-.2813 0-.0902-.0338-.1666-.1005-.2288-.0672-.0633-.1473-.095-.2425-.095a.3453.3453 0 00-.1718.0449c-.0483.0277-.1028.0799-.16.1537l-.0517.0894-.0722.1125c-.059.0694-.1368.1237-.2315.1625-.0951.0366-.2037.0556-.324.0556-.2722 0-.485-.0944-.6312-.2816-.148-.1867-.2228-.4588-.2228-.8055 0-.3398.0746-.6085.2214-.8012.1463-.1898.3498-.2866.604-.2866.1212 0 .23.0203.3236.0598a.6425.6425 0 01.2428.178l.0635.0915c.0314.0512.058.087.085.1118.0495.0467.1017.083.152.1057a.4201.4201 0 00.1642.0353c.1026 0 .184-.0324.2454-.0943.0614-.0612.0918-.145.0918-.246 0-.0923-.0288-.1888-.088-.2882-.0589-.0978-.1395-.1856-.2413-.2613-.1463-.1139-.3028-.1983-.4665-.2512-.1632-.0546-.3446-.0813-.5396-.0813-.4948 0-.886.159-1.1638.4715M30.5678 9.803c.0164-.0504.3833-1.1788.4194-1.2885.0359.1086.405 1.2381.4215 1.2885zm1.8755.898a6.622 6.622 0 01-.0274-.0902l-.9112-2.5231c-.056-.15-.1155-.2431-.1838-.2866-.0685-.042-.1729-.0623-.3197-.0623-.1563 0-.2639.0214-.3316.0662-.067.0435-.1255.1403-.1793.2908l-.8946 2.5156c0-.0006-.0264.0896-.0264.0896l-.0076.0894c0 .0941.0322.1708.0957.227.0632.058.1455.0865.2462.0865.088 0 .1595-.0217.2177-.0633.0562-.0427.0973-.107.1263-.1922 0 0 .1212-.3794.1439-.4498h1.2247l.1489.4498c.028.0865.0696.1518.1255.194.0553.0404.1268.0615.2137.0615.1018 0 .1864-.0285.2486-.0865.0657-.0583.0986-.1353.0986-.227 0 0 .0019-.0567-.0082-.0894zm22.0333-2.8643c-.0562.0682-.086.1724-.086.313v1.7965a2124.233 2124.233 0 00-1.044-1.7626c-.1772-.2992-.3591-.451-.5415-.451-.1587 0-.27.0387-.3324.1138-.063.0754-.0933.2107-.0933.4137v2.4193c0 .1447.0277.2483.083.3156.0556.068.145.1025.2657.1025.1176 0 .2062-.035.2647-.1044.0572-.0688.0864-.1737.0864-.3137V8.888c.0728.1218 1.0903 1.8358 1.0903 1.8358.0975.1646.181.266.2528.308.069.0435.167.0656.2875.0656.1392 0 .2391-.0403.2958-.1176.0577-.0772.0857-.2093.0857-.403V8.1495c0-.1416-.029-.2478-.0839-.315-.0572-.068-.146-.102-.2662-.102-.118 0-.2077.034-.2646.104m-7.8564-.0609c-.1571 0-.27.0385-.3324.1147-.0617.0762-.0926.2117-.0926.4166v2.2215c0 .2041.0309.3396.0926.415.0624.0754.1753.1137.3324.1137h1.7112c.1231 0 .2175-.027.2823-.08.0654-.0548.1002-.1341.1002-.238 0-.1057-.0335-.187-.0967-.2389-.0654-.053-.1608-.0785-.2858-.0785h-1.4371v-.7955h1.212c.1223 0 .214-.0248.2786-.0749.0665-.0509.1-.1257.1-.2212 0-.1002-.0325-.1766-.0965-.2265-.0638-.0495-.1574-.074-.282-.074h-1.2121V8.381h1.351c.1233 0 .2182-.0256.2825-.0752.0662-.0509.1-.1242.1-.2225 0-.1012-.0338-.178-.1-.2296-.064-.0525-.1592-.078-.2826-.078zm-3.1891.007c-.112 0-.199.0269-.2575.0778-.059.0532-.0899.1297-.0899.232 0 .1007.0298.1777.0878.229.0561.05.1445.0747.2596.0747h.653v2.326c0 .122.0308.2159.0896.2797.0598.064.1492.0957.2673.0957.1162 0 .2053-.0316.2641-.0957.0577-.0614.0883-.1556.0883-.2797V8.396h.6543c.1128 0 .2-.0256.257-.077.0593-.0511.0883-.1276.0883-.2267 0-.1023-.029-.1788-.0883-.232-.057-.051-.1442-.0778-.257-.0778zm-8.7982-.007c-.1585 0-.2692.0385-.3335.1147-.0617.0762-.0933.2117-.0933.4166v2.2215c0 .2041.0316.3396.0933.415.0643.0754.174.1137.3335.1137h1.7094c.123 0 .2177-.027.2826-.08.0656-.0548.0985-.1341.0985-.238 0-.1057-.0316-.187-.098-.2384-.0628-.0535-.159-.079-.2831-.079h-1.4348v-.7955h1.2105c.1199 0 .2137-.0248.2773-.0749.0664-.0509.1001-.1257.1001-.2206 0-.1008-.033-.1772-.0975-.227-.0625-.0496-.1566-.0741-.28-.0741h-1.2104V8.381h1.3494c.1225 0 .2174-.0256.2812-.0752.0654-.0509.0989-.1242.0989-.2225 0-.1012-.0335-.178-.0989-.2296-.0638-.0517-.1587-.078-.2812-.078zm6.0188.1777c-.2199.1748-.3314.4203-.3314.733 0 .2755.0765.4896.227.6343.1497.1448.4389.2655.8606.362l.0456.0113c.5307.1216.8003.2753.8003.457 0 .1305-.0495.2275-.1494.2947-.102.0678-.2541.102-.4566.102-.127 0-.238-.019-.3308-.0561a.588.588 0 01-.2296-.1695l-.0901-.1298c-.1047-.1581-.2196-.239-.3435-.239-.0954 0-.1742.0334-.234.098-.058.0646-.0879.1495-.0879.25 0 .0964.0298.1956.0897.2968.058.1.1397.1864.2372.2576.1445.1028.2968.177.451.2228.1532.047.3382.0696.5486.0696.3959 0 .713-.0973.9428-.2866.231-.1896.347-.4522.347-.7794 0-.178-.0322-.3327-.099-.4553-.066-.1255-.1691-.2288-.3075-.3071a1.76 1.76 0 00-.2792-.1182c-.1073-.036-.2789-.0833-.5106-.141l-.2072-.0496c-.3571-.084-.5372-.2067-.5372-.3646 0-.119.0438-.208.134-.2748.0904-.0645.2227-.0975.39-.0975.1163 0 .2183.016.3035.0485a.5216.5216 0 01.208.1448l.0632.0825c.1115.1463.2307.2207.3527.2207.0944 0 .1721-.0293.2314-.0865.0575-.0575.0862-.1342.0862-.2286 0-.0846-.03-.1756-.0883-.2716a.8278.8278 0 00-.2304-.241 1.2893 1.2893 0 00-.4001-.189c-.1463-.0409-.3108-.0612-.4895-.0612-.3899 0-.6983.0878-.9165.2608m10.3444 1.1406c-.0748.0651-.1977.0983-.3619.0983h-.761v-.8157h.7924c.1463 0 .2578.0356.3326.1036.0733.0678.1102.1703.1102.3048 0 .1418-.0369.2447-.1123.309zm.7592 1.363c-.0071-.0352-.0126-.1006-.0158-.1958l-.013-.236c-.0134-.1505-.0534-.271-.1178-.362-.0569-.0801-.1407-.1363-.2427-.1798.1378-.053.2462-.1395.324-.2613.0843-.134.127-.3045.127-.5057 0-.316-.0883-.5555-.2623-.7087-.1727-.154-.4413-.232-.7987-.232h-1.1659c-.1576 0-.2691.0385-.3316.1147-.063.0762-.0936.2117-.0936.4166v2.4153c0 .122.0293.2152.0873.2795.06.064.1494.096.2665.096.1175 0 .2072-.032.2667-.096.0578-.0614.0878-.1558.0878-.2795v-.9246h.6851c.1634 0 .2789.029.34.0857.0633.0567.1036.2133.1202.4656.0225.337.0636.5402.1266.624.0624.0847.1687.1292.3144.1292.1055 0 .1912-.0297.2563-.087.0635-.0585.0972-.1379.0972-.237 0-.0298-.0092-.081-.0253-.1563zM38.1075 9.803c.0169-.0504.3835-1.1788.4196-1.2885.0367.1086.405 1.2381.4215 1.2885zm1.8757.898a8.4654 8.4654 0 01-.0269-.0902l-.9117-2.5231c-.0554-.15-.116-.2431-.1838-.2866-.0682-.042-.1729-.0623-.32-.0623-.156 0-.2636.0214-.3316.0662-.0667.0435-.1254.1403-.1787.2908l-.8952 2.5156c0-.0006-.0263.0896-.0263.0896l-.0077.0894c0 .0941.033.1708.0957.227.064.058.1458.0865.2465.0865.0878 0 .1597-.0217.2172-.0633.0564-.0427.098-.107.1273-.1922l.1431-.4498h1.225c.0095.0277.1486.4498.1486.4498.0282.0865.0704.1518.1258.194.055.0404.1265.0615.214.0615.1015 0 .1861-.0285.2486-.0865.065-.0583.0986-.1353.0986-.227 0 0 .001-.0567-.0085-.0894z" fill="#1b1d80"/></g>`;

  function renderCeaLogoSvg(compact = false) {
    if (compact) {
      return `<svg viewBox="-0.5 -0.4 56.2 12.6" style="height:3.8cqh;width:auto;display:block;" aria-hidden="true">${CEA_OFFICIAL_LOGO_INNER}</svg>`;
    }
    return `<svg viewBox="-0.5 -0.4 56.2 12.6" style="width:100%;height:auto;max-height:100%;display:block;" aria-hidden="true">${CEA_OFFICIAL_LOGO_INNER}</svg>`;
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
      <rect x="34" y="24" width="252" height="66" rx="8" fill="#ffffff" />
      <svg x="46" y="31" width="228" height="52" viewBox="-0.5 -0.4 56.2 12.6">${CEA_OFFICIAL_LOGO_INNER}</svg>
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
