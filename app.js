(() => {
  'use strict';

  const VIEWS = {
    home: document.getElementById('view-home'),
    fap: document.getElementById('view-fap'),
    ife: document.getElementById('view-ife'),
  };

  const TITLES = {
    home: '客舱操作面板数字仿真平台',
    fap: '乘务员面板机型选择 · 客舱操作面板数字仿真平台',
    ife: '娱乐系统面板选择 · 客舱操作面板数字仿真平台',
  };

  const toastEl = document.getElementById('portal-toast');
  let toastTimer = null;

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2400);
  }

  function getRouteFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    if (raw === 'fap') return 'fap';
    if (raw === 'ife') return 'ife';
    return 'home';
  }

  function setView(route, pushHash = true) {
    const targetRoute = VIEWS[route] ? route : 'home';

    Object.entries(VIEWS).forEach(([key, section]) => {
      if (!section) return;
      const isCurrent = key === targetRoute;
      section.classList.toggle('hidden', !isCurrent);
      section.classList.toggle('is-active', isCurrent);
      section.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
    });

    document.title = TITLES[targetRoute] || TITLES.home;

    if (pushHash) {
      const nextHash = targetRoute === 'home' ? '#home' : `#${targetRoute}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // 导航触发器（板块大卡片 + 返回封面 + 板块切换）
  document.querySelectorAll('[data-nav-target]').forEach((el) => {
    const target = el.getAttribute('data-nav-target');
    if (!target) return;

    el.addEventListener('click', () => {
      setView(target, true);
    });

    if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setView(target, true);
        }
      });
    }
  });

  // 筹备中面板点击提示
  document.querySelectorAll('[data-upcoming-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-upcoming-name') || '该面板';
      showToast(`「${name}」正在筹备开发中，敬请期待`);
    });
  });

  // 密码验证弹窗逻辑
  const authModal = document.getElementById('auth-modal');
  const authDialog = document.getElementById('auth-dialog');
  const authForm = document.getElementById('auth-form');
  const authInput = document.getElementById('auth-password-input');
  const authToggleVis = document.getElementById('auth-toggle-vis');
  const authError = document.getElementById('auth-error');
  const authTargetLabel = document.getElementById('auth-target-label');
  const authCancel = document.getElementById('auth-cancel');
  let pendingUrl = '';

  function openAuthModal(targetName, href) {
    if (!authModal) return;
    pendingUrl = href || '';
    if (authTargetLabel) {
      authTargetLabel.textContent = `即将进入：${targetName || '模拟操作面板'}`;
    }
    if (authError) authError.textContent = '';
    if (authInput) {
      authInput.type = 'password';
      authInput.value = '';
    }
    if (authToggleVis) authToggleVis.textContent = '显示';
    authModal.classList.remove('hidden');
    setTimeout(() => {
      if (authInput) authInput.focus();
    }, 30);
  }

  function closeAuthModal() {
    if (!authModal) return;
    authModal.classList.add('hidden');
    pendingUrl = '';
  }

  function triggerAuthShake() {
    if (!authDialog) return;
    authDialog.classList.remove('shake');
    void authDialog.offsetWidth;
    authDialog.classList.add('shake');
  }

  document.querySelectorAll('[data-sim-entry]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetName = link.getAttribute('data-sim-entry');
      const href = link.getAttribute('href');
      openAuthModal(targetName, href);
    });
  });

  if (authToggleVis && authInput) {
    authToggleVis.addEventListener('click', () => {
      const show = authInput.type === 'password';
      authInput.type = show ? 'text' : 'password';
      authToggleVis.textContent = show ? '隐藏' : '显示';
    });
  }

  if (authCancel) {
    authCancel.addEventListener('click', closeAuthModal);
  }

  if (authModal) {
    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) closeAuthModal();
    });
  }

  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = authInput ? authInput.value : '';
      const ok = window.CabinPortalAuth && window.CabinPortalAuth.verifyPassword(val, pendingUrl);
      if (ok && pendingUrl) {
        const dest = pendingUrl;
        closeAuthModal();
        window.location.href = dest;
        return;
      }
      if (authError) {
        authError.textContent = '密码错误，请重新输入';
      }
      triggerAuthShake();
      if (authInput) {
        authInput.focus();
        authInput.select();
      }
    });
  }

  // 浏览器前进 / 后退响应
  window.addEventListener('hashchange', () => {
    setView(getRouteFromHash(), false);
  });

  // Escape：优先关闭弹窗，否则从二级页面返回封面
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (authModal && !authModal.classList.contains('hidden')) {
      closeAuthModal();
      return;
    }
    if (getRouteFromHash() !== 'home') {
      setView('home', true);
    }
  });

  // 初始化视图
  setView(getRouteFromHash(), false);
})();
