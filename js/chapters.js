/* ============================================================
   VIG 官网 · 桌面端整页丝滑翻屏引擎 (js/chapters.js)
   ------------------------------------------------------------
   规则：
   1. 桌面端（>= 981×600 且未开启减弱动态）滚轮轻拨一下即平滑切换至
      上一/下一完整板块，绝不停留在两页之间的接缝处；
   2. 若某板块在矮屏下略高于视口，先自然滚到该板块边缘再翻页，不吞内容；
   3. 内置鼠标滚轮与触控板惯性防连跳锁，一次手势精准翻一页；
   4. 打开弹窗/二级页、横滑国际海报、拖拽滚动条或移动端触屏时自动让位。
============================================================ */
(() => {
  'use strict';

  const enabled = matchMedia('(min-width: 981px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
  const overlays = 'dialog[open], .major-subpage.open, .modal-mask.open';
  const getSections = () => Array.from(document.querySelectorAll('#s01, .main-sheet > section, .main-sheet > footer'));

  let animating = false;
  let animRaf = 0;
  let lockUntil = 0;
  let lastWheelTime = 0;
  let lastWheelDir = 0;
  let peakDelta = 0;
  let settleTimer = 0;
  let programmatic = false;

  function maxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function sectionTargetY(el) {
    const absTop = Math.round(el.getBoundingClientRect().top + window.scrollY);
    if (el.tagName === 'FOOTER') {
      return maxScrollY();
    }
    return Math.min(Math.max(0, absTop), maxScrollY());
  }

  function currentIndex(sections) {
    const y = window.scrollY;
    const vh = window.innerHeight;
    // 若已非常接近页底，直接判为最后一屏（页脚）
    if (maxScrollY() - y <= 12) return sections.length - 1;
    let best = 0;
    let bestDist = Infinity;
    sections.forEach((sec, i) => {
      const top = sectionTargetY(sec);
      const dist = Math.abs(top - y);
      // 优先选择视口中点所在板块
      const rect = sec.getBoundingClientRect();
      if (rect.top <= vh * 0.45 && rect.bottom >= vh * 0.45) {
        best = i;
        bestDist = -1;
      } else if (bestDist >= 0 && dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  function easeOutQuint(t) {
    return 1 - Math.pow(1 - t, 5);
  }

  function animateTo(targetY, duration = 700) {
    cancelAnimationFrame(animRaf);
    clearTimeout(settleTimer);
    const startY = window.scrollY;
    const destY = Math.min(Math.max(0, Math.round(targetY)), maxScrollY());
    const delta = destY - startY;
    if (Math.abs(delta) < 2) {
      window.scrollTo({ top: destY, behavior: 'instant' });
      animating = false;
      return;
    }

    animating = true;
    programmatic = true;
    const startTime = performance.now();

    function frame(now) {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);
      const curY = startY + delta * easeOutQuint(p);
      window.scrollTo({ top: curY, behavior: 'instant' });
      if (p < 1) {
        animRaf = requestAnimationFrame(frame);
      } else {
        window.scrollTo({ top: destY, behavior: 'instant' });
        animating = false;
        lockUntil = performance.now() + 220;
        setTimeout(() => { programmatic = false; }, 120);
      }
    }
    animRaf = requestAnimationFrame(frame);
  }

  function stepSection(dir) {
    const sections = getSections();
    if (!sections.length) return;
    const idx = currentIndex(sections);
    const cur = sections[idx];
    const rect = cur.getBoundingClientRect();
    const vh = window.innerHeight;

    // 若当前板块在矮屏下略高于视口，先滚完当前板块余量，再切下一板块
    if (cur.tagName !== 'FOOTER' && rect.height > vh + 48) {
      if (dir > 0 && rect.bottom > vh + 24) {
        const nextWithin = Math.min(window.scrollY + vh * 0.85, window.scrollY + (rect.bottom - vh));
        animateTo(nextWithin, 560);
        return;
      }
      if (dir < 0 && rect.top < -24) {
        const prevWithin = Math.max(sectionTargetY(cur), window.scrollY - vh * 0.85);
        animateTo(prevWithin, 560);
        return;
      }
    }

    const nextIdx = Math.min(sections.length - 1, Math.max(0, idx + dir));
    if (nextIdx === idx) {
      // 已在首屏或末屏，轻贴回精确边界，杜绝接缝残留
      const exactY = sectionTargetY(cur);
      if (Math.abs(window.scrollY - exactY) > 4) animateTo(exactY, 420);
      return;
    }
    animateTo(sectionTargetY(sections[nextIdx]), 700);
  }

  function onWheel(e) {
    if (!enabled.matches) return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (document.fullscreenElement || document.querySelector(overlays)) return;

    // 横向手势（如国际合作海报触控板横扫）直接放行
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 0.8) return;

    const absY = Math.abs(e.deltaY);
    if (absY < 4) return;

    // 拦截浏览器原生半截滚动，统一交由整页引擎控制
    if (e.cancelable) e.preventDefault();

    const now = performance.now();
    const dir = Math.sign(e.deltaY);
    const gap = now - lastWheelTime;
    const reversed = dir !== lastWheelDir;
    lastWheelTime = now;

    if (animating) {
      if (absY > peakDelta) peakDelta = absY;
      return;
    }

    // 防止 Mac / 精准触控板衰减惯性尾波触发连跳：
    // 只有在冷却结束、或手势反向、或暂停 > 140ms 后重新起滑时才翻下一页
    if (now < lockUntil && !reversed) {
      const isNewBurst = gap > 140 || absY > peakDelta * 1.15;
      if (!isNewBurst) {
        peakDelta = Math.max(peakDelta * 0.92, absY);
        return;
      }
    }

    lastWheelDir = dir;
    peakDelta = absY;
    stepSection(dir);
  }

  function onKeyDown(e) {
    if (!enabled.matches) return;
    if (document.fullscreenElement || document.querySelector(overlays)) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;

    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
      e.preventDefault();
      if (!animating) stepSection(1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      e.preventDefault();
      if (!animating) stepSection(-1);
    }
  }

  // 若用户手动拖动右侧滚动条停在两页接缝处，松手停稳后轻柔吸附至完整一页
  let pointerDown = false;
  window.addEventListener('pointerdown', () => { pointerDown = true; clearTimeout(settleTimer); }, { passive: true });
  window.addEventListener('pointerup', () => { pointerDown = false; }, { passive: true });
  window.addEventListener('scroll', () => {
    if (!enabled.matches || animating || programmatic || pointerDown) return;
    if (document.querySelector(overlays)) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (!enabled.matches || animating || pointerDown || document.querySelector(overlays)) return;
      const sections = getSections();
      const idx = currentIndex(sections);
      const sec = sections[idx];
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      // 若板块刚好略高且用户停在板块内部，不干扰
      if (rect.height > window.innerHeight + 48 && rect.top <= 0 && rect.bottom >= window.innerHeight) return;
      const exactY = sectionTargetY(sec);
      if (Math.abs(window.scrollY - exactY) > 10 && Math.abs(window.scrollY - exactY) < window.innerHeight * 0.48) {
        animateTo(exactY, 460);
      }
    }, 260);
  }, { passive: true });

  // 顶部导航锚点点击也走同一丝滑动画，精准落点不晃动
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || !enabled.matches) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    const sec = target.closest('#s01, .main-sheet > section, .main-sheet > footer') || target;
    e.preventDefault();
    if (hash === '#s09' || hash === '#s06') {
      history.replaceState(history.state, '', hash);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    animateTo(sectionTargetY(sec), 720);
  });

  function syncListeners() {
    cancelAnimationFrame(animRaf);
    animating = false;
    if (enabled.matches) {
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('keydown', onKeyDown);
    } else {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    }
  }
  enabled.addEventListener('change', syncListeners);
  syncListeners();
})();
