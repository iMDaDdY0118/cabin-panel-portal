/* 自动生成：仅保存加盐 SHA-256 摘要与一次性页面跳转票据，不包含任何明文密码 */
(() => {
  'use strict';

  const EXPECTED_HASH = 'dcac1d814b36e6e2c3fb81818d2da1b2b7358053e7f9fbff531cfa043190d968';
  const AUTH_SALT = 'cabin-sim-auth-v1:';
  const HANDOFF_KEY = 'cabin_portal_handoff_v1';
  const HANDOFF_TTL_MS = 20000;
  let pageAuthorized = false;

  function sha256(asciiInput) {
    const str = unescape(encodeURIComponent(asciiInput));
    const words = [];
    for (let i = 0; i < str.length; i++) {
      words[i >> 2] |= (str.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
    }
    const bitLen = str.length * 8;
    words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
    words[((bitLen + 64 >> 9) << 4) + 15] = bitLen;

    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];

    const rotr = (n, x) => (x >>> n) | (x << (32 - n));
    const w = new Array(64);

    for (let i = 0; i < words.length; i += 16) {
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        if (t < 16) {
          w[t] = words[i + t] | 0;
        } else {
          const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
          const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
          w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
        }
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) | 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0;
      H[1] = (H[1] + b) | 0;
      H[2] = (H[2] + c) | 0;
      H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0;
      H[5] = (H[5] + f) | 0;
      H[6] = (H[6] + g) | 0;
      H[7] = (H[7] + h) | 0;
    }

    return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function normalizeSlug(rawPath) {
    const clean = String(rawPath || '')
      .split('?')[0]
      .split('#')[0]
      .replace(/\\/g, '/')
      .replace(/\/index\.html?$/i, '');
    const parts = clean.split('/').filter(Boolean);
    const last = parts.length ? parts[parts.length - 1] : '';
    return last === '.' || last === '..' ? '' : last;
  }

  function verifyPassword(input, targetPath) {
    const clean = String(input || '').trim();
    if (!clean) return false;
    const digest = sha256(AUTH_SALT + clean);
    if (digest !== EXPECTED_HASH) return false;

    pageAuthorized = true;
    const slug = normalizeSlug(targetPath);
    if (slug) {
      try {
        window.sessionStorage.setItem(
          HANDOFF_KEY,
          JSON.stringify({ target: slug, token: EXPECTED_HASH, ts: Date.now() })
        );
      } catch {}
    }
    return true;
  }

  function authorizeHandoff(targetPath) {
    if (!pageAuthorized) return false;
    const slug = normalizeSlug(targetPath);
    if (!slug) return false;
    try {
      window.sessionStorage.setItem(
        HANDOFF_KEY,
        JSON.stringify({ target: slug, token: EXPECTED_HASH, ts: Date.now() })
      );
      return true;
    } catch {
      return false;
    }
  }

  function consumeHandoffTicket(expectedSlug) {
    let raw = null;
    try {
      raw = window.sessionStorage.getItem(HANDOFF_KEY);
      window.sessionStorage.removeItem(HANDOFF_KEY);
    } catch {
      return false;
    }
    if (!raw || !expectedSlug) return false;
    try {
      const ticket = JSON.parse(raw);
      if (!ticket || ticket.token !== EXPECTED_HASH) return false;
      if (ticket.target !== expectedSlug) return false;
      if (typeof ticket.ts !== 'number') return false;
      const age = Date.now() - ticket.ts;
      return age >= 0 && age <= HANDOFF_TTL_MS;
    } catch {
      return false;
    }
  }

  function clearHandoff() {
    try {
      window.sessionStorage.removeItem(HANDOFF_KEY);
    } catch {}
  }

  function enforceSubpage(pageSlug) {
    const slug = normalizeSlug(pageSlug) || normalizeSlug(window.location && window.location.pathname);
    if (consumeHandoffTicket(slug)) {
      pageAuthorized = true;
      return;
    }
    if (document.getElementById('subpage-auth-gate')) return;

    // 在面板 DOM 渲染前立即隐藏底层内容，防止直接打开子链接时闪现页面
    if (!document.getElementById('subpage-auth-shield')) {
      const shield = document.createElement('style');
      shield.id = 'subpage-auth-shield';
      shield.textContent = 'body > *:not(#subpage-auth-gate) { visibility: hidden !important; pointer-events: none !important; }';
      (document.head || document.documentElement).appendChild(shield);
    }

    function mountGate() {
      if (document.getElementById('subpage-auth-gate') || !document.body) return;

      const gate = document.createElement('div');
      gate.id = 'subpage-auth-gate';
      gate.setAttribute('role', 'dialog');
      gate.setAttribute('aria-modal', 'true');
      gate.setAttribute('aria-label', '访问密码验证');
      gate.style.cssText = [
        'position:fixed',
        'inset:0',
        'z-index:99999',
        'visibility:visible',
        'pointer-events:auto',
        'background:radial-gradient(circle at 50% 20%, #162235 0%, #070b11 72%)',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        'padding:20px',
        'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif',
        'color:#eef4fb',
        'touch-action:manipulation',
        'user-select:none'
      ].join(';');

      const card = document.createElement('div');
      card.style.cssText = [
        'width:100%',
        'max-width:400px',
        'background:linear-gradient(165deg, #162030, #0d1420)',
        'border:1px solid rgba(56,189,248,0.35)',
        'border-radius:18px',
        'padding:24px',
        'box-shadow:0 24px 60px rgba(0,0,0,0.68)',
        'display:flex',
        'flex-direction:column',
        'gap:14px'
      ].join(';');

      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="width:42px;height:42px;border-radius:12px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2"></rect>
              <path d="M8 11V7a4 4 0 0 1 8 0v4"></path>
            </svg>
          </div>
          <div>
            <div style="font-size:18px;font-weight:700;color:#f8fafc;">访问密码验证</div>
            <div style="font-size:12.5px;color:#94a3b8;margin-top:2px;">请输入授权密码以进入模拟操作面板</div>
          </div>
        </div>
        <form id="subpage-auth-form" style="display:flex;flex-direction:column;gap:12px;margin:0;">
          <div style="position:relative;display:flex;align-items:center;">
            <input id="subpage-auth-input" type="password" inputmode="text" autocomplete="current-password" placeholder="请输入访问密码"
              style="width:100%;padding:11px 64px 11px 14px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:#090e17;color:#f8fafc;font-size:15px;outline:none;user-select:text;-webkit-user-select:text;" />
            <button id="subpage-auth-toggle" type="button"
              style="position:absolute;right:8px;padding:5px 9px;border-radius:7px;border:1px solid rgba(148,163,184,0.25);background:rgba(255,255,255,0.06);color:#cbd5e1;font-size:12px;cursor:pointer;">显示</button>
          </div>
          <div id="subpage-auth-err" style="min-height:18px;font-size:12.5px;color:#f87171;"></div>
          <div style="display:flex;gap:10px;">
            <a href="../" style="flex:1;display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:#e2e8f0;font-size:13.5px;font-weight:600;text-decoration:none;">← 返回封面</a>
            <button type="submit" style="flex:1.4;padding:10px 14px;border-radius:10px;border:1px solid #3b82f6;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;font-size:13.5px;font-weight:600;cursor:pointer;">确认进入 →</button>
          </div>
        </form>
      `;

      gate.appendChild(card);
      document.body.appendChild(gate);

      const input = document.getElementById('subpage-auth-input');
      const toggle = document.getElementById('subpage-auth-toggle');
      const errEl = document.getElementById('subpage-auth-err');
      const form = document.getElementById('subpage-auth-form');

      toggle.addEventListener('click', () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        toggle.textContent = show ? '隐藏' : '显示';
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (verifyPassword(input.value)) {
          const shield = document.getElementById('subpage-auth-shield');
          if (shield) shield.remove();
          gate.remove();
        } else {
          errEl.textContent = '密码错误，请重新输入';
          input.focus();
          input.select();
        }
      });

      setTimeout(() => {
        if (input) input.focus();
      }, 30);
    }

    if (document.body) {
      mountGate();
    } else if (document.addEventListener) {
      document.addEventListener('DOMContentLoaded', mountGate);
    }
  }

  window.CabinPortalAuth = {
    verifyPassword,
    authorizeHandoff,
    consumeHandoffTicket,
    clearHandoff,
    enforceSubpage,
  };
})();
