(() => {
  'use strict';

  const STORAGE_KEY = 'cabin_donica_state_v1';
  const SAFETY_NAMES = [
    'MU_A330_VA_D',
    'MU_A330_VA_F',
    'MU_A330_VA_',
    'MU_A330_VA_H',
    'MU_A330_VA_I',
    'MU_A330_VA_J',
    'MU_A330_VA_K',
    'MU_A330_VA_R',
    'MU_A330_VA_S',
    'MU_A330_VA_U',
    'MU_A330_VA_Z',
  ];

  function avi(name, scene, size, date) {
    return { name, type: 'file', scene, size, date };
  }

  const SAFETY_FILES = SAFETY_NAMES.map((name) => avi(name, 'safety', '60MBytes', '2026/09/15'));

  const CF_ROOT = [
    { name: '固化节目卡', type: 'card', space: '1426MBytes', free: '12GBytes' },
    { name: 'A330安全须知28', type: 'folder', children: [{ name: '..', type: 'up' }, ...SAFETY_FILES] },
    { name: 'NOTES', type: 'notes', children: [{ name: '..', type: 'up' }] },
  ];

  const SD_ROOT = [
    { name: '移动节目卡', type: 'card', space: '2200MBytes', free: '1601MBytes' },
    {
      name: '2026-12综艺专题',
      type: 'folder',
      children: [
        { name: '..', type: 'up' },
        {
          name: '固定节目',
          type: 'folder',
          children: [
            { name: '..', type: 'up' },
            avi('Variety_01', 'vod5', '320MBytes', '2026/12/01'),
            avi('Variety_02', 'vod6', '280MBytes', '2026/12/01'),
            avi('Variety_03', 'vod7', '300MBytes', '2026/12/01'),
            avi('Variety_04', 'vod8', '260MBytes', '2026/12/01'),
          ],
        },
        {
          name: '回程',
          type: 'folder',
          children: [
            { name: '..', type: 'up' },
            {
              name: '专题回程',
              type: 'folder',
              children: [
                { name: '..', type: 'up' },
                avi('Return_Feature', 'vod4', '135MBytes', '2026/12/02'),
              ],
            },
            {
              name: '综艺回程',
              type: 'folder',
              children: [
                { name: '..', type: 'up' },
                avi('Return_Show', 'vod2', '210MBytes', '2026/12/02'),
              ],
            },
          ],
        },
        {
          name: '去程',
          type: 'folder',
          children: [
            { name: '..', type: 'up' },
            {
              name: '专题去程',
              type: 'folder',
              children: [
                { name: '..', type: 'up' },
                avi('Outbound_Promo', 'vod3', '120MBytes', '2026/11/20'),
              ],
            },
            {
              name: '综艺去程',
              type: 'folder',
              children: [
                { name: '..', type: 'up' },
                avi('Variety_Outbound', 'vod1', '280MBytes', '2026/12/01'),
              ],
            },
          ],
        },
      ],
    },
  ];

  function createInitialState() {
    return {
      soundOn: true,
      powerOn: true,
      media: 'CF',
      path: [],
      selected: 0,
      latchOpen: false,
      bayOpen: false,
      repeat: false,
      channel: 'L',
      lang: 'ZHS',
      volume: 40,
      screen: 'splash', // splash | browser | player | setup
      playing: null,
      lastFile: '',
      lastScene: 'safety',
      logs: [],
    };
  }

  let state = createInitialState();
  let toastTimer = null;
  let playTimer = null;
  let audioCtx = null;
  let lastLocalWrite = 0;
  let applyingRemote = false;

  const el = {
    lcd: document.getElementById('donica-lcd'),
    powerLed: document.getElementById('donica-power-led'),
    bay: document.getElementById('donica-bay'),
    unit: document.getElementById('donica-unit'),
    panelToast: document.getElementById('panel-toast'),
    btnSound: document.getElementById('btn-sound'),
    btnInstructor: document.getElementById('btn-instructor'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    instructorDrawer: document.getElementById('instructor-drawer'),
    actionLog: document.getElementById('action-log'),
    btnClearLog: document.getElementById('btn-clear-log'),
    btnResetAll: document.getElementById('btn-reset-all'),
    btnCardCf: document.getElementById('btn-card-cf'),
    btnCardSd: document.getElementById('btn-card-sd'),
    btnPlayTest: document.getElementById('btn-play-test'),
    floatingLeft: document.getElementById('floating-left'),
  };

  function pad3(n) { return String(n).padStart(3, '0'); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }

  function rootNodes() { return state.media === 'SD' ? SD_ROOT : CF_ROOT; }

  function currentNode() {
    let node = { children: rootNodes() };
    for (const idx of state.path) {
      node = (node.children || [])[idx];
      if (!node) break;
    }
    return node || { children: [] };
  }

  function folderName() {
    if (!state.path.length) return '';
    let node = { children: rootNodes() };
    for (const idx of state.path) {
      node = (node.children || [])[idx];
      if (!node) break;
    }
    return node && node.name ? node.name : '';
  }

  function dirLabel() {
    const name = folderName();
    if (!name) return 'ROOT';
    if (name.indexOf('A330安全') === 0) return 'A330安全.';
    if (name.indexOf('2026-12') === 0) return '2026-12综';
    return name;
  }

  function countable(items) { return items.filter((it) => it.type !== 'up'); }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playBeep() {
    if (!state.soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 880;
    g.gain.value = 0.05;
    o.connect(g);
    g.connect(ctx.destination);
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.start(t);
    o.stop(t + 0.05);
  }

  function addLog(msg) {
    const t = new Date().toTimeString().slice(0, 8);
    state.logs.unshift(`${t}  ${msg}`);
    if (state.logs.length > 60) state.logs.length = 60;
    renderInstructor();
  }

  function showToast(msg) {
    if (!el.panelToast) return;
    el.panelToast.textContent = msg;
    el.panelToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el.panelToast) el.panelToast.classList.add('hidden');
    }, 2200);
  }

  function statusOf() {
    if (!state.powerOn) return 'OFF';
    if (state.playing && !state.playing.paused && state.screen === 'player') return 'PLAYING';
    if (state.playing && state.playing.paused) return 'PAUSED';
    return 'STOPPED';
  }

  function snapshot() {
    const playing = state.playing;
    return {
      powerOn: state.powerOn,
      media: state.media,
      status: statusOf(),
      fileName: playing ? playing.name : (state.lastFile || ''),
      folderName: folderName(),
      scene: playing ? playing.scene : (state.lastScene || 'safety'),
      elapsed: playing ? playing.elapsed : 0,
      total: playing ? playing.total : 0,
      repeat: state.repeat,
      channel: state.channel,
      volume: state.volume,
      updatedAt: Date.now(),
    };
  }

  function persist() {
    if (applyingRemote) return;
    try {
      const data = snapshot();
      lastLocalWrite = data.updatedAt;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch { /* ignore quota / private mode */ }
  }

  function stopTimer() {
    clearInterval(playTimer);
    playTimer = null;
  }

  function ensureTimer() {
    if (playTimer) return;
    playTimer = setInterval(() => {
      if (!state.powerOn || !state.playing || state.playing.paused) return;
      state.playing.elapsed += 1;
      if (state.playing.elapsed >= state.playing.total) {
        if (state.repeat) state.playing.elapsed = 0;
        else {
          stopPlay(false);
          addLog('播放结束');
          return;
        }
      }
      persist();
      render();
    }, 1000);
  }

  function durationFor(scene) {
    if (scene === 'promo' || scene === 'vod3' || scene === 'vod4') return 150;
    if (scene === 'variety' || /^vod[1-8]$/.test(scene)) return 240;
    return 180;
  }

  function stopPlay(write) {
    stopTimer();
    if (state.playing) {
      state.lastFile = state.playing.name;
      state.lastScene = state.playing.scene;
    }
    state.playing = null;
    if (state.screen === 'player') state.screen = 'browser';
    if (write !== false) persist();
    render();
  }

  function startPlay(file) {
    if (!file || file.type !== 'file') return;
    stopTimer();
    state.playing = {
      name: file.name,
      scene: file.scene || 'safety',
      elapsed: 0,
      total: durationFor(file.scene || 'safety'),
      paused: false,
    };
    state.lastFile = file.name;
    state.lastScene = state.playing.scene;
    state.screen = 'player';
    addLog(`播放 ${file.name}`);
    persist();
    ensureTimer();
    render();
  }

  function clouds() {
    return `<svg class="d-clouds" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <ellipse cx="120" cy="70" rx="70" ry="22" fill="#fff" opacity="0.85"/>
      <ellipse cx="168" cy="64" rx="46" ry="18" fill="#fff" opacity="0.9"/>
      <ellipse cx="470" cy="88" rx="84" ry="24" fill="#fff" opacity="0.8"/>
      <ellipse cx="520" cy="80" rx="40" ry="16" fill="#fff" opacity="0.88"/>
    </svg>`;
  }

  function splashScene() {
    return `<div class="d-splash">
      <div class="d-splash-band">
        <div class="d-splash-logos">
          <img class="d-logo-ce" src="./assets/china-eastern-logo.svg" alt="China Eastern Airlines" />
          <img class="d-logo-st" src="./assets/skyteam-logo.svg" alt="SkyTeam" />
        </div>
      </div>
    </div>`;
  }

  const SCENE_IMAGES = {
    safety: { src: './assets/safety-video.jpg', alt: 'Safety Video' },
    vod1: { src: './assets/vod1.jpg', alt: 'VOD 1 Preview' },
    vod2: { src: './assets/vod2.jpg', alt: 'VOD 2 Preview' },
    vod3: { src: './assets/vod3.jpg', alt: 'VOD 3 Preview' },
    vod4: { src: './assets/vod4.jpg', alt: 'VOD 4 Preview' },
    vod5: { src: './assets/vod5.jpg', alt: 'VOD 5 Preview' },
    vod6: { src: './assets/vod6.jpg', alt: 'VOD 6 Preview' },
    vod7: { src: './assets/vod7.jpg', alt: 'VOD 7 Preview' },
    vod8: { src: './assets/vod8.jpg', alt: 'VOD 8 Preview' },
  };

  function imageScene(p, src, alt) {
    const pct = Math.min(100, (p.elapsed / p.total) * 100);
    return `<div class="d-scene">
      <img class="d-safety-img" src="${src}" alt="${esc(alt)}" />
      ${osd(p, pct)}
    </div>`;
  }

  function sceneryScene(p) {
    const pct = Math.min(100, (p.elapsed / p.total) * 100);
    const caption = p.scene === 'promo' ? '航线宣传' : '综艺专题';
    return `<div class="d-scene">
      <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#69b7ef"/>
            <stop offset="55%" stop-color="#b7e2fb"/>
            <stop offset="100%" stop-color="#d8f0c8"/>
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="url(#vsky)"/>
        <circle cx="520" cy="70" r="28" fill="#fff6c8"/>
        <path d="M0 250 L120 160 L210 230 L300 140 L420 240 L520 150 L640 230 L640 360 L0 360 Z" fill="#2f6ea8"/>
        <path d="M0 290 L140 210 L250 270 L360 190 L500 280 L640 210 L640 360 L0 360 Z" fill="#1d4e86"/>
        <text x="320" y="84" text-anchor="middle" fill="#08315f" font-size="26" font-family="Microsoft YaHei, PingFang SC, sans-serif">${esc(caption)}</text>
        <text x="320" y="112" text-anchor="middle" fill="#08315f" font-size="14" font-family="Consolas, monospace">${esc(p.name)}</text>
      </svg>
      ${osd(p, pct)}
    </div>`;
  }

  function osd(p, pct) {
    const mode = p.paused ? 'PAUSE' : 'PLAY';
    return `<div class="d-osd">
      <div class="d-osd-top"><span>${mode}</span><span>${fmtTime(p.elapsed)} / ${fmtTime(p.total)}</span><span>VOL ${state.volume} · ${state.repeat ? 'REPEAT' : 'ONCE'} · ${esc(state.channel)}</span></div>
      <div class="d-bar"><span style="width:${pct}%"></span></div>
    </div>`;
  }

  function metaHtml(item) {
    if (!item) return '';
    if (item.type === 'card') {
      return `<div class="d-meta-line">文件空间:: ${esc(item.space)}</div><div class="d-meta-line">可用空间:: ${esc(item.free)}</div>`;
    }
    if (item.type === 'folder') {
      const n = countable(item.children || []).length;
      return `<div class="d-meta-line">${n}个文件</div>`;
    }
    if (item.type === 'file') {
      return `<div class="d-meta-line">文件大小: ${esc(item.size || '60MBytes')}</div><div class="d-meta-line">日期: ${esc(item.date || '')}</div>`;
    }
    if (item.type === 'notes') {
      return '<div class="d-meta-line">系统说明文档</div>';
    }
    return '<div class="d-meta-line">返回上级</div>';
  }

  function counterLabel(items, sel) {
    const files = countable(items);
    if (!files.length) return '000/000';
    const cur = items[sel];
    if (!cur || cur.type === 'up') return `000/${pad3(files.length)}`;
    const idx = files.indexOf(cur);
    if (idx < 0) return `000/${pad3(files.length)}`;
    return `${pad3(idx + 1)}/${pad3(files.length)}`;
  }

  function itemIconSvg(type) {
    if (type === 'card') {
      return `<svg viewBox="0 0 20 16" aria-hidden="true"><rect x="1.5" y="2" width="17" height="12" rx="1.5" fill="#d8e6f8" stroke="#3b6cb7" stroke-width="1.2"/><path d="M10 11.5 V5 M6.5 8 L10 4.5 L13.5 8" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }
    if (type === 'notes') {
      return `<svg viewBox="0 0 20 16" aria-hidden="true"><circle cx="10" cy="8" r="6.5" fill="#93c5fd" stroke="#1e40af" stroke-width="1.1"/><text x="10" y="11" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1e3a8a">?</text></svg>`;
    }
    if (type === 'file') {
      return `<svg viewBox="0 0 22 16" aria-hidden="true"><rect x="1" y="1.5" width="20" height="13" rx="1.2" fill="#f1f5f9" stroke="#334155" stroke-width="1"/><rect x="2" y="2.2" width="18" height="2" fill="#334155" stroke-dasharray="1.5 1.5"/><rect x="2" y="11.8" width="18" height="2" fill="#334155" stroke-dasharray="1.5 1.5"/><text x="11" y="10.4" text-anchor="middle" font-size="6.4" font-family="Arial,sans-serif" font-weight="800" fill="#1d4ed8">AVI</text></svg>`;
    }
    return `<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1.5 3.5 C1.5 2.5 2.2 2 3.2 2 H7.5 L9 3.6 H16.5 C17.5 3.6 18.2 4.2 18.2 5.2 V12.5 C18.2 13.4 17.5 14 16.5 14 H3.2 C2.2 14 1.5 13.4 1.5 12.5 Z" fill="#f6c453" stroke="#85580a" stroke-width="1.1"/></svg>`;
  }

  function libraryScreen(list, sel, rows, footDir, media) {
    return `<div class="d-screen">
      ${clouds()}
      <div class="d-brand">DONICA</div>
      <div class="d-titlebar">媒体档案库</div>
      <div class="d-panel">
        <div class="d-list">${rows}</div>
        <div class="d-meta">${metaHtml(list[sel])}</div>
      </div>
      <div class="d-foot"><span>目录 : ${esc(footDir)}</span><span>${esc(media)}</span><span>${counterLabel(list, sel)}</span></div>
    </div>`;
  }

  function renderLibrary() {
    const node = currentNode();
    const items = node.children || rootNodes();
    const list = state.path.length ? items : rootNodes();
    const sel = Math.max(0, Math.min(state.selected, Math.max(0, list.length - 1)));
    state.selected = sel;
    const rows = list.map((it, i) => `<div class="d-item${i === sel ? ' selected' : ''}" data-d-idx="${i}"><span class="d-ico">${itemIconSvg(it.type)}</span><span>${esc(it.name)}</span></div>`).join('') || '<div class="d-item">（空目录）</div>';
    const footDir = dirLabel();
    el.lcd.innerHTML = libraryScreen(list, sel, rows, footDir, state.media);
    const row = el.lcd.querySelector('.d-item.selected');
    if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
  }

  function renderSetup() {
    el.lcd.innerHTML = `<div class="d-screen">
      ${clouds()}
      <div class="d-brand">DONICA</div>
      <div class="d-titlebar">SETUP</div>
      <div class="d-setup">
        <div>MEDIA ${esc(state.media)}</div>
        <div>CHANNEL ${esc(state.channel)}</div>
        <div>LANG ${esc(state.lang)}</div>
        <div>REPEAT ${state.repeat ? 'ON' : 'OFF'}</div>
        <div>VOL ${state.volume}</div>
        <div>SETUP AGAIN TO RETURN</div>
      </div>
    </div>`;
  }

  function render() {
    renderDeck(el.unit,state);
    el.unit.querySelectorAll('[data-d-fn]').forEach((btn) => {
      const fn = btn.dataset.dFn;
      const on = (fn === 'repeat' && state.repeat)
        || (fn === 'setup' && state.screen === 'setup')
        || (fn === 'cfsd' && state.media === 'SD');
      btn.classList.toggle('active', on);
    });
    if (!el.lcd) return;
    if (!state.powerOn) {
      el.lcd.classList.add('off');
      el.lcd.innerHTML = '';
      return;
    }
    el.lcd.classList.remove('off');
    if (state.screen === 'splash') {
      el.lcd.classList.add('off');
      el.lcd.innerHTML = '';
      return;
    }
    if (state.screen === 'player' && state.playing) {
      const imgMeta = SCENE_IMAGES[state.playing.scene];
      el.lcd.innerHTML = imgMeta
        ? imageScene(state.playing, imgMeta.src, imgMeta.alt)
        : sceneryScene(state.playing);
      return;
    }
    if (state.screen === 'setup') {
      renderSetup();
      return;
    }
    renderLibrary();
  }

  function listItems() {
    return state.path.length ? (currentNode().children || []) : rootNodes();
  }

  function activate(index) {
    const items = listItems();
    const cur = items[index];
    if (!cur) return;
    if (cur.type === 'up') {
      state.path.pop();
      state.selected = 0;
      render();
      return;
    }
    if (cur.type === 'folder') {
      state.path.push(index);
      state.selected = 0;
      addLog(`进入 ${cur.name}`);
      render();
      return;
    }
    if (cur.type === 'file') startPlay(cur);
  }

  function onListClick(index) {
    if (!state.powerOn || state.screen === 'player') return;
    if (state.screen === 'setup') state.screen = 'browser';
    playBeep();
    if (index === state.selected) activate(index);
    else {
      state.selected = index;
      render();
    }
  }

  function seek(delta) {
    if (!state.playing) return;
    state.playing.elapsed = Math.max(0, Math.min(state.playing.total, state.playing.elapsed + delta));
    persist();
    render();
  }

  function setMedia(media) {
    if (media !== 'CF' && media !== 'SD') return;
    stopTimer();
    state.playing = null;
    state.media = media;
    state.path = [];
    state.selected = 0;
    state.screen = 'browser';
    addLog(`介质 ${media}`);
    persist();
    render();
  }

  function togglePower() {
    state.powerOn = !state.powerOn;
    if (!state.powerOn) {
      stopTimer();
      if (state.playing) {
        state.lastFile = state.playing.name;
        state.lastScene = state.playing.scene;
      }
      state.playing = null;
      state.screen = 'browser';
    }
    addLog(`POWER ${state.powerOn ? 'ON' : 'OFF'}`);
    persist();
    render();
  }

  function handleHw(cmd) {
    playBeep();
    if (cmd === 'power') {
      togglePower();
      return;
    }
    if (!state.powerOn) return;
    if (state.screen === 'splash') {
      state.screen = 'browser';
      addLog('进入媒体档案库');
      render();
      return;
    }
    const items = listItems();
    if (cmd === 'up') {
      if (state.screen !== 'browser') return;
      state.selected = Math.max(0, state.selected - 1);
      render();
    } else if (cmd === 'down') {
      if (state.screen !== 'browser') return;
      state.selected = Math.min(Math.max(0, items.length - 1), state.selected + 1);
      render();
    } else if (cmd === 'left') {
      if (state.screen === 'player') seek(-10);
      else if (state.path.length) {
        state.path.pop();
        state.selected = 0;
        if (state.screen === 'setup') state.screen = 'browser';
        addLog('返回上级');
        render();
      }
    } else if (cmd === 'right') {
      if (state.screen === 'player') seek(10);
      else activate(state.selected);
    } else if (cmd === 'play') {
      if (state.playing) {
        state.playing.paused = false;
        state.screen = 'player';
        persist();
        ensureTimer();
        render();
      } else if (state.screen !== 'player') {
        const cur = items[state.selected];
        if (cur && cur.type === 'file') startPlay(cur);
        else if (cur && (cur.type === 'folder' || cur.type === 'up')) activate(state.selected);
      }
    } else if (cmd === 'pause') {
      if (!state.playing) return;
      state.playing.paused = !state.playing.paused;
      state.screen = 'player';
      addLog(state.playing.paused ? '暂停' : '继续');
      persist();
      render();
    } else if (cmd === 'stop') {
      stopPlay();
      addLog('STOP');
    } else if (cmd === 'vol+') {
      state.volume = Math.min(100, state.volume + 5);
      persist();
      render();
    } else if (cmd === 'vol-') {
      state.volume = Math.max(0, state.volume - 5);
      persist();
      render();
    }
  }

  function handleFn(fn) {
    playBeep();
    if (!state.powerOn) return;
    if (state.screen === 'splash' && fn !== 'cfsd' && fn !== 'setup') {
      state.screen = 'browser';
    }
    if (fn === 'cfsd') setMedia(state.media === 'CF' ? 'SD' : 'CF');
    else if (fn === 'copy') {
      showToast('COPY');
      addLog('COPY');
    } else if (fn === 'repeat') {
      state.repeat = !state.repeat;
      addLog(`REPEAT ${state.repeat ? 'ON' : 'OFF'}`);
      persist();
      render();
    } else if (fn === 'lr') {
      state.channel = state.channel === 'L' ? 'R' : state.channel === 'R' ? 'LR' : 'L';
      addLog(`L/R ${state.channel}`);
      persist();
      render();
    } else if (fn === 'lang') {
      state.lang = state.lang === 'ZHS' ? 'ENG' : 'ZHS';
      addLog(`LANG ${state.lang}`);
      render();
    } else if (fn === 'setup') {
      state.screen = state.screen === 'setup' ? 'browser' : 'setup';
      render();
    }
  }

  function applySnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    applyingRemote = true;
    state.powerOn = snap.status !== 'OFF' && snap.powerOn !== false;
    if (snap.media === 'CF' || snap.media === 'SD') {
      if (snap.media !== state.media) {
        state.media = snap.media;
        state.path = [];
        state.selected = 0;
      }
    }
    state.repeat = !!snap.repeat;
    if (snap.channel === 'L' || snap.channel === 'R' || snap.channel === 'LR') state.channel = snap.channel;
    if (typeof snap.volume === 'number') state.volume = Math.max(0, Math.min(100, snap.volume));
    stopTimer();
    if ((snap.status === 'PLAYING' || snap.status === 'PAUSED') && snap.fileName && state.powerOn) {
      state.playing = {
        name: snap.fileName,
        scene: snap.scene === 'variety' || snap.scene === 'promo' ? snap.scene : 'safety',
        elapsed: Number(snap.elapsed) || 0,
        total: Number(snap.total) || durationFor(snap.scene),
        paused: snap.status === 'PAUSED',
      };
      state.lastFile = snap.fileName;
      state.lastScene = state.playing.scene;
      state.screen = 'player';
      if (snap.status === 'PLAYING') ensureTimer();
    } else {
      state.playing = null;
      if (state.screen === 'player') state.screen = 'browser';
    }
    applyingRemote = false;
    render();
  }

  function loadStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        persist();
        return;
      }
      const snap = JSON.parse(raw);
      if (snap && typeof snap.updatedAt === 'number') applySnapshot(snap);
      else persist();
    } catch {
      persist();
    }
  }

  function renderInstructor() {
    if (el.actionLog) {
      el.actionLog.innerHTML = state.logs.map((l) => `<li>${esc(l)}</li>`).join('') || '<li>暂无操作</li>';
    }
  }

  function renderSound() {
    if (!el.btnSound) return;
    el.btnSound.innerHTML = `<span class="pill-dot${state.soundOn ? ' active' : ''}"></span> 音效: ${state.soundOn ? '开' : '关'}`;
  }

  function resetAll() {
    stopTimer();
    const sound = state.soundOn;
    state = createInitialState();
    Object.assign(lower,{awake:false,media:"CF",powerOn:true,latchOpen:false,bayOpen:false});
    renderDeck(second,lower);
    state.soundOn = sound;
    addLog('一键重置');
    persist();
    render();
    renderSound();
    showToast('已重置');
  }

  function playTest() {
    state.powerOn = true;
    state.media = 'CF';
    state.path = [1];
    state.selected = SAFETY_NAMES.indexOf('MU_A330_VA_R');
    if (state.selected < 0) state.selected = 0;
    const file = SAFETY_FILES[state.selected];
    startPlay(file);
    showToast('测试节目');
  }

  function mountBackLink() {
    if (!el.floatingLeft || document.getElementById('btn-back-panel')) return;
    const from = new URLSearchParams(window.location.search).get('from') || '';
    if (!/^(ife-type2|ife-type3|ife-type4)$/.test(from)) return;
    const a = document.createElement('a');
    a.id = 'btn-back-panel';
    a.className = 'pill-btn pill-back';
    a.href = `../${from}/`;
    a.textContent = '← 返回主面板';
    a.addEventListener('click', () => {
      if (window.CabinPortalAuth && typeof window.CabinPortalAuth.authorizeHandoff === 'function') {
        window.CabinPortalAuth.authorizeHandoff(from);
      }
    });
    el.floatingLeft.appendChild(a);
  }

  // The lower deck has no medium or playback feed.
  const lower = { awake:false, media:"CF", powerOn:true, latchOpen:false, bayOpen:false };
  const second = el.unit.cloneNode(true);
  second.id = 'donica-unit-2';
  second.querySelectorAll('[id]').forEach(node => { node.id += '-2'; });
  second.querySelector('[fill="url(#knob-metal)"]')?.setAttribute('fill','url(#knob-metal-2)');
  second.querySelector('.cassette').remove();
  second.querySelector('.donica-lcd').classList.add('off');
  el.unit.after(second);

  function renderDeck(unit, deck) {
    if (unit === second) {
      const lcd = unit.querySelector('.donica-lcd');
      const visible = deck.powerOn && deck.awake;
      lcd.classList.toggle('off', !visible);
      lcd.innerHTML = visible ? libraryScreen([], 0, '', 'ROOT', deck.media) : '';
      unit.querySelector('[data-d-fn="cfsd"]').classList.toggle('active', visible && deck.media === 'SD');
    }
    unit.querySelector('.donica-power-led').classList.toggle('lit',deck.powerOn);
    unit.classList.toggle('unpowered',!deck.powerOn);
    const bay=unit.querySelector('.donica-bay');
    bay.classList.toggle('latch-open',deck.latchOpen);
    bay.classList.toggle('open',deck.bayOpen);
    bay.querySelector('.donica-bay-latch').setAttribute('aria-pressed',String(deck.latchOpen));
    bay.querySelector('.donica-bay-inner').setAttribute('aria-hidden',String(!deck.bayOpen));
  }

  function bindDeck(unit, name) {
    const empty = unit === second;
    unit.setAttribute('aria-label',name+' DONICA');
    unit.querySelector('.bay-well').setAttribute('aria-label',empty?'Empty':'Tape loaded');
    unit.addEventListener('click', e => {
      const deck=empty?lower:state;
      if (e.target.closest('.donica-bay')) {
        if (e.target.closest('.donica-bay-latch') && !deck.bayOpen) {
          deck.latchOpen=!deck.latchOpen;
          addLog(name+' '+(deck.latchOpen?'OPEN':'CLOSE'));
        } else if (deck.latchOpen) {
          deck.bayOpen=!deck.bayOpen;
          addLog(name+(deck.bayOpen?(empty?' 打开空仓':' 打开已装带仓'):' 合上仓门'));
        } else return showToast('请先将旋钮旋转至 OPEN');
        playBeep();
        return renderDeck(unit,deck);
      }
      if (empty) {
        if (e.target.closest('[data-d-hw="power"]')) {
          lower.powerOn = !lower.awake || !lower.powerOn;
          lower.awake = lower.powerOn;
          addLog('VCP-2 POWER '+(lower.powerOn?'ON':'OFF'));
          playBeep();
          renderDeck(unit,lower);
        } else if (lower.powerOn && e.target.closest('.donica-lcd,[data-d-hw],[data-d-fn]')) {
          lower.awake = true;
          if (e.target.closest('[data-d-fn="cfsd"]')) lower.media = lower.media === 'CF' ? 'SD' : 'CF';
          playBeep();
          renderDeck(unit,lower);
        }
        return;
      }
      if (e.target.closest('.donica-lcd') && state.powerOn && state.screen==='splash') {
        return handleHw('right');
      }
      const hw = e.target.closest('[data-d-hw]');
      if (hw) {
        handleHw(hw.dataset.dHw);
        return;
      }
      const fn = e.target.closest('[data-d-fn]');
      if (fn) {
        handleFn(fn.dataset.dFn);
        return;
      }
    });
  }

  function bind() {
    bindDeck(el.unit,'VCP-1');
    bindDeck(second,'VCP-2');
    renderDeck(second,lower);
    if (el.btnSound) {
      el.btnSound.addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        renderSound();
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
    if (el.btnCardCf) el.btnCardCf.addEventListener('click', () => setMedia('CF'));
    if (el.btnCardSd) el.btnCardSd.addEventListener('click', () => setMedia('SD'));
    if (el.btnPlayTest) el.btnPlayTest.addEventListener('click', playTest);
    window.addEventListener('storage', (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const snap = JSON.parse(e.newValue);
        if (!snap || snap.updatedAt <= lastLocalWrite) return;
        applySnapshot(snap);
      } catch { /* ignore malformed remote state */ }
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
    mountBackLink();
    bind();
    loadStored();
    render();
    renderInstructor();
    renderSound();
    addLog('DONICA 复现机已就绪');
  }

  init();
})();
