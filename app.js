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

  // 复制子面板独立 URL
  document.querySelectorAll('[data-copy-path]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const relPath = btn.getAttribute('data-copy-path');
      if (!relPath) return;
      const cleanBase = new URL('./', window.location.href);
      const fullUrl = new URL(relPath, cleanBase).href;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fullUrl).then(
          () => showToast('已复制子链接：' + fullUrl),
          () => showToast('子链接：' + fullUrl)
        );
      } else {
        showToast('子链接：' + fullUrl);
      }
    });
  });

  // 浏览器前进 / 后退响应
  window.addEventListener('hashchange', () => {
    setView(getRouteFromHash(), false);
  });

  // 二级页面按 Escape 返回封面
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && getRouteFromHash() !== 'home') {
      setView('home', true);
    }
  });

  // 初始化视图
  setView(getRouteFromHash(), false);
})();
