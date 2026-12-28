/* ============================================================
   VIG 官网 · 全局交互逻辑控制器 (js/main.js)
   ------------------------------------------------------------
   负责：导航变色、首页轮播、通用弹窗、专业路径二级页、
         产教融合 3 秒双缓冲平滑轮播、挑战赛实景切换、鼠标微视差、新闻筛选。
   所有可编辑图文数据统一读取自 js/data.js (window.VIG_DATA)。
============================================================ */

(function () {
  'use strict';

  const { heroData, tracksDB, vidNotes, aw5Data, evData } = window.VIG_DATA;

  /* 00 · 顶部导航（悬停二级菜单切白底 + 二级栏目一键跳转联动） */
  const tempNav = document.getElementById('temp-nav');
  const navLinksWrap = tempNav.querySelector('.temp-nav-links');
  if (navLinksWrap) {
    navLinksWrap.addEventListener('mouseenter', () => tempNav.classList.add('nav-hovering'));
    navLinksWrap.addEventListener('mouseleave', () => tempNav.classList.remove('nav-hovering'));
    navLinksWrap.addEventListener('focusin', () => tempNav.classList.add('nav-hovering'));
    navLinksWrap.addEventListener('focusout', e => {
      if (!navLinksWrap.contains(e.relatedTarget)) tempNav.classList.remove('nav-hovering');
    });
  }

  /* 01 · 五幅主题共用一组操作，切换时同步更新标题、链接和指示线。 */
  const hero = document.getElementById('s01');
  const layers = hero.querySelectorAll('.hero-slide-layer');
  const heroTitle = document.getElementById('hero-title');
  const heroLink = document.getElementById('hero-link');
  const prev = document.getElementById('hero-prev');
  const next = document.getElementById('hero-next');
  const toggle = document.getElementById('hero-toggle');
  const film = document.getElementById('intro-player');
  const video = film.querySelector('video');
  const filmClose = document.getElementById('intro-close');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = document.getElementById('hero-steps');
  hero.querySelector('.hero-total').textContent = String(heroData.length).padStart(2, '0');
  const stepButtons = heroData.map((_, i) => {
    const button = document.createElement('button');
    button.addEventListener('click', () => showHero(i));
    steps.append(button);
    return button;
  });
  let heroIdx = 0;
  let heroTimer;
  let paused = reduced.matches;
  let inView = false;

  function isHeroFilm() {
    return !film.hidden && film.parentElement === hero;
  }

  function syncToggle() {
    const showingFilm = isHeroFilm();
    const stopped = showingFilm ? video.paused : paused;
    const label = showingFilm ? (stopped ? '继续播放视频' : '暂停视频') : (stopped ? '播放轮播' : '暂停轮播');
    toggle.classList.toggle('paused', stopped);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  function scheduleHero() {
    clearTimeout(heroTimer);
    syncToggle();
    if (!paused && inView && film.hidden && !document.hidden && !heroLink.matches(':focus-visible, :hover')) {
      heroTimer = setTimeout(() => showHero(heroIdx + 1), 7500);
    }
  }

  function showHero(index) {
    if (isHeroFilm()) closeFilm(false);
    const previous = heroIdx;
    heroIdx = (index + heroData.length) % heroData.length;
    const item = heroData[heroIdx];
    layers.forEach((layer, i) => {
      layer.classList.toggle('active', i === heroIdx);
      layer.setAttribute('aria-hidden', i !== heroIdx);
      const title = heroData[i].t;
      stepButtons[i].setAttribute('aria-label', title.replace(/<\/?em>/g, ' ').trim());
      stepButtons[i].setAttribute('aria-current', i === heroIdx);
    });
    document.getElementById('hero-kicker').textContent = item.k;
    heroTitle.innerHTML = item.t;
    heroLink.href = item.href;
    heroLink.querySelector('span').textContent = item.cta;
    document.getElementById('hero-counter').textContent = String(heroIdx + 1).padStart(2, '0');
    if (previous !== heroIdx && !reduced.matches) {
      document.getElementById('hero-copy').animate(
        [{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}],
        {duration: 460, easing: 'ease-out'}
      );
    }
    scheduleHero();
  }

  prev.addEventListener('click', () => showHero(heroIdx - 1));
  next.addEventListener('click', () => showHero(heroIdx + 1));
  toggle.addEventListener('click', () => {
    if (isHeroFilm()) {
      if (video.paused) playFilm();
      else video.pause();
      return;
    }
    paused = !paused;
    scheduleHero();
  });
  hero.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      showHero(heroIdx + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  let touchStart;
  hero.addEventListener('touchstart', e => {
    touchStart = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive: true});
  hero.addEventListener('touchend', e => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) showHero(heroIdx + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, {passive: true});
  for (const event of ['mouseenter', 'mouseleave', 'focus', 'blur']) {
    heroLink.addEventListener(event, () => requestAnimationFrame(scheduleHero));
  }
  reduced.addEventListener('change', () => { paused = reduced.matches; scheduleHero(); });
  document.addEventListener('visibilitychange', scheduleHero);
  function syncHeroPosition() {
    const height = hero.offsetHeight;
    tempNav.classList.toggle('solid', window.scrollY > 48);
    const visible = window.scrollY < height * 0.65;
    if (inView !== visible) { inView = visible; scheduleHero(); }
  }
  window.addEventListener('scroll', syncHeroPosition, {passive: true});
  window.addEventListener('resize', syncHeroPosition);
  syncHeroPosition();
  showHero(0);

  /* 指针轻移背景，文字和控件保持静止。 */
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  function centerPhoto() {
    hero.style.removeProperty('--photo-x');
    hero.style.removeProperty('--photo-y');
  }
  hero.addEventListener('pointermove', e => {
    if (reduced.matches || !finePointer.matches || e.pointerType !== 'mouse' || !film.hidden || !inView) return;
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    hero.style.setProperty('--photo-x', (-8 * x).toFixed(2) + 'px');
    hero.style.setProperty('--photo-y', (-6 * y).toFixed(2) + 'px');
  }, {passive: true});
  hero.addEventListener('pointerleave', centerPhoto);
  reduced.addEventListener('change', centerPhoto);

  /* 两个入口复用同一个播放器，退出时恢复原来的主题和轮播偏好。 */
  const heroPlay = document.getElementById('hero-play-btn');
  const aboutPlay = document.getElementById('about-video-play');
  const cinema = document.getElementById('about-cinema');
  const fallback = document.getElementById('intro-fallback');
  const filmObserver = new IntersectionObserver(entries => {
    if (isHeroFilm() && !entries[entries.length - 1].isIntersecting) closeFilm(false);
  });

  // 等比缩放，逐步松开裁切边缘，避免拉伸封面。
  let cinemaMotion;
  function animateCinema(entering) {
    const style = getComputedStyle(film);
    const current = { transform: style.transform, clipPath: style.clipPath };
    cinemaMotion?.cancel();
    if (reduced.matches) return;
    const cover = aboutPlay.getBoundingClientRect();
    const target = film.getBoundingClientRect();
    if (!target.width || !target.height) return;
    const dx = cover.left + cover.width / 2 - target.left - target.width / 2;
    const dy = cover.top + cover.height / 2 - target.top - target.height / 2;
    const scale = Math.max(cover.width / target.width, cover.height / target.height);
    const cropX = (target.width - cover.width / scale) / 2;
    const cropY = (target.height - cover.height / scale) / 2;
    const small = {
      transform: `translate(${dx}px,${dy}px) scale(${scale})`,
      clipPath: `inset(${cropY}px ${cropX}px)`
    };
    const large = { transform: 'translate(0,0) scale(1)', clipPath: 'inset(0px 0px)' };
    const from = current.transform === 'none' ? large : current;
    cinemaMotion = film.animate(entering ? [small, large] : [from, small], {
      duration: entering ? 680 : 420,
      easing: entering ? 'cubic-bezier(.32,.02,.16,1)' : 'cubic-bezier(.42,0,.24,1)'
    });
    return cinemaMotion;
  }

  function openFilm(button) {
    if (cinema.open) return;
    if (!film.hidden) closeFilm(false);
    const host = button === heroPlay ? hero : cinema;
    if (film.parentElement !== host) host.append(film);
    video.controls = host !== hero;
    if (host === hero) {
      video.muted = true;
      heroPlay.setAttribute('aria-label', '结束播放');
      heroPlay.title = '结束播放';
    }
    host.classList.add('playing');
    film.hidden = false;
    centerPhoto();
    scheduleHero();
    if (host === cinema) {
      video.poster = aboutPlay.querySelector('img').src;
      cinema.style.setProperty('--cover', `url("${video.poster}")`);
      cinema.showModal();
      filmClose.focus({preventScroll: true});
      animateCinema(true);
    } else {
      filmObserver.observe(film);
    }
    // 素材为本地演示草稿，发布前换成审定成片。
    if (!video.src && ['localhost', '127.0.0.1', '::1', '[::1]', ''].includes(location.hostname)) {
      video.preload = 'auto';
      video.src = video.dataset.preview + (location.protocol === 'file:' ? '' : '?inline=2');
    }
    fallback.hidden = Boolean(video.src && !video.error);
    if (fallback.hidden) playFilm();
  }

  function playFilm() {
    video.play().catch(error => {
      if (!film.hidden && error.name !== 'AbortError') fallback.hidden = false;
    });
    syncToggle();
  }

  async function closeFilm(restoreFocus = true) {
    if (film.hidden || cinema.classList.contains('closing')) return;
    filmObserver.disconnect();
    video.pause();
    const host = film.parentElement;
    const returnFocus = restoreFocus && (host === cinema || film.contains(document.activeElement));
    if (host === cinema) {
      cinema.classList.add('closing');
      if (document.fullscreenElement === video) await document.exitFullscreen().catch(() => {});
      const exit = animateCinema(false);
      if (exit) await exit.finished.catch(() => {});
      cinema.close();
      cinema.classList.remove('closing');
      video.removeAttribute('poster');
    }
    video.currentTime = 0;
    film.hidden = true;
    host.classList.remove('playing');
    heroPlay.removeAttribute('aria-label');
    heroPlay.removeAttribute('title');
    if (returnFocus) (host === hero ? heroPlay : aboutPlay).focus({preventScroll: true});
    scheduleHero();
  }

  heroPlay.addEventListener('click', () => isHeroFilm() ? closeFilm() : openFilm(heroPlay));
  video.addEventListener('playing', () => {
    if (film.hidden) return;
    fallback.hidden = true;
    syncToggle();
  });
  video.addEventListener('pause', syncToggle);
  aboutPlay.addEventListener('click', () => openFilm(aboutPlay));
  filmClose.addEventListener('click', () => closeFilm());
  cinema.addEventListener('cancel', e => {
    e.preventDefault();
    closeFilm();
  });
  cinema.addEventListener('click', e => {
    if (e.target === cinema) closeFilm();
  });
  video.addEventListener('ended', () => closeFilm());
  video.addEventListener('error', () => { fallback.hidden = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isHeroFilm() && !document.fullscreenElement) closeFilm();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });

  /* 通用二级详情弹窗（彻底锁定背景双层滚动 + 支持 Esc 键关闭） */
  const modalMask = document.getElementById('modal-mask');
  const modalCard = modalMask.querySelector('.modal-card');
  function openModal(kicker, title, desc) {
    document.getElementById('md-kicker').textContent = kicker;
    document.getElementById('md-title').textContent = title;
    document.getElementById('md-desc').textContent = desc;
    modalMask.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  const closeModal = () => {
    modalMask.classList.remove('open');
    if (!majorSubpage.classList.contains('open')) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
  };
  document.getElementById('md-close').addEventListener('click', closeModal);
  modalMask.addEventListener('click', e => { if (e.target === modalMask) closeModal(); });
  modalMask.addEventListener('wheel', e => {
    const insideCard = e.target.closest('.modal-card');
    if (!insideCard || !modalCard || modalCard.scrollHeight <= modalCard.clientHeight) {
      e.preventDefault();
    }
  }, { passive: false });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalMask.classList.contains('open')) closeModal();
  });
  document.querySelectorAll('[data-modal-title]').forEach(el => {
    el.addEventListener('click', () => openModal('VIG 详情', el.dataset.modalTitle, el.dataset.modalDesc));
  });
  document.getElementById('about-all-btn').addEventListener('click', () => openModal('学院概况', '海口经济学院 · 唯基国际健康管理学院', '完整查阅学院办学理念、国际化双师团队、热带海岛校园环境与 2030 发展蓝图。'));
  document.getElementById('acad-apply-top').addEventListener('click', () => openModal('VIG ACADEMY', '唯基研修 · 报名咨询与开班排期', '提供各职业认证研修班最新开班信息、课程大纲与报名咨询方式。'));
  document.getElementById('ft-consult-btn').addEventListener('click', () => openModal('招生咨询', '2027 级官方招生咨询', '可查阅 2027 级 11 个本专科专业招生计划与报考政策，工作日 08:30–17:30 开放官方招生指导服务。'));

  /* 03 · 招生专业：路径选择与专业筛选页 */
  const pathGrid = document.getElementById('path-grid');
  const majorSubpage = document.getElementById('major-subpage');
  const snoViewport = document.getElementById('sno-viewport');
  const msChips = document.getElementById('ms-chips');
  let snoList = tracksDB.bk;
  let snoIdx = 0;

  function openTrackSubpage(trackKey, startIdx = 0, clickedCard = null) {
    if (majorSubpage.classList.contains('open')) return;
    clickedCard?.classList.add('picked');
    pathGrid.classList.toggle('entering', !!clickedCard);
    majorSubpage.classList.toggle('from-path', !!clickedCard);
    loadTrack(trackKey, startIdx);
    majorSubpage.scrollTop = 0;
    majorSubpage.classList.add('open');
    majorSubpage.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (clickedCard) document.getElementById('ms-back').focus({preventScroll: true});
  }
  function closeTrackSubpage() {
    const picked = pathGrid.querySelector('.picked');
    majorSubpage.classList.remove('open');
    document.body.style.overflow = '';
    pathGrid.classList.remove('entering');
    picked?.classList.remove('picked');
    picked?.focus({preventScroll: true});
    majorSubpage.setAttribute('aria-hidden', 'true');
  }
  function loadTrack(key, startIdx = 0) {
    snoList = tracksDB[key];
    snoIdx = startIdx;
    document.querySelectorAll('#ms-track-tabs .ms-tab').forEach(t => t.classList.toggle('active', t.dataset.mt === key));
    snoViewport.innerHTML = snoList.map((m, i) => `<div class="sno-card" data-si="${i}"><img src="${m.img}" alt="${m.name}" /></div>`).join('');
    msChips.innerHTML = snoList.map((m, i) => `<button class="ms-chip ${i === snoIdx ? 'active' : ''}" data-ci="${i}">${m.name.replace(/（.*?）/, '')}</button>`).join('');
    snoViewport.querySelectorAll('.sno-card').forEach(c => c.addEventListener('click', () => { snoIdx = Number(c.dataset.si); layoutSno(); }));
    msChips.querySelectorAll('.ms-chip').forEach(c => c.addEventListener('click', () => { snoIdx = Number(c.dataset.ci); layoutSno(); }));
    layoutSno();
  }
  function layoutSno() {
    const n = snoList.length;
    const cards = snoViewport.querySelectorAll('.sno-card');
    const W0 = 440, H0 = 312, W1 = 236, H1 = 188, W2 = 152, H2 = 122, GAP = 14;
    cards.forEach((card, i) => {
      let diff = i - snoIdx;
      if (n > 2) { if (diff > n / 2) diff -= n; if (diff < -n / 2) diff += n; }
      const prevDiff = card.dataset.diff !== undefined ? Number(card.dataset.diff) : diff;
      const wrapped = Math.abs(diff - prevDiff) > 2;
      card.dataset.diff = String(diff);
      if (wrapped) card.style.transition = 'none';
      const abs = Math.abs(diff);
      if (diff === 0) {
        card.style.width = `${W0}px`; card.style.height = `${H0}px`; card.style.transform = `translate3d(${-W0 / 2}px, 0, 0)`;
        card.style.opacity = '1'; card.style.zIndex = '15'; card.style.boxShadow = '0 22px 48px rgba(16, 33, 27, 0.16)';
      } else if (abs === 1) {
        const x = diff > 0 ? (W0 / 2 + GAP) : -(W0 / 2 + GAP + W1);
        card.style.width = `${W1}px`; card.style.height = `${H1}px`; card.style.transform = `translate3d(${x}px, 0, 0)`;
        card.style.opacity = '0.94'; card.style.zIndex = '12'; card.style.boxShadow = 'none';
      } else if (abs === 2) {
        const x = diff > 0 ? (W0 / 2 + GAP + W1 + GAP) : -(W0 / 2 + GAP + W1 + GAP + W2);
        card.style.width = `${W2}px`; card.style.height = `${H2}px`; card.style.transform = `translate3d(${x}px, 0, 0)`;
        card.style.opacity = '0.8'; card.style.zIndex = '9'; card.style.boxShadow = 'none';
      } else {
        const sign = diff > 0 ? 1 : -1;
        card.style.width = `${W2}px`; card.style.height = `${H2}px`; card.style.transform = `translate3d(${sign * (W0 / 2 + W1 + W2 + 120)}px, 0, 0)`;
        card.style.opacity = '0'; card.style.zIndex = '1';
      }
      if (wrapped) { void card.offsetWidth; card.style.transition = ''; }
    });
    const cur = snoList[snoIdx];
    document.getElementById('ms-title').textContent = cur.name;
    document.getElementById('ms-desc').textContent = cur.desc;
    msChips.querySelectorAll('.ms-chip').forEach((b, i) => b.classList.toggle('active', i === snoIdx));
  }
  pathGrid.querySelectorAll('.path-card').forEach(card => card.addEventListener('click', () => openTrackSubpage(card.dataset.track, 0, card)));
  document.getElementById('open-brochure-btn').addEventListener('click', () => openTrackSubpage('link', 3));
  document.getElementById('qb-brochure-tile').addEventListener('click', () => openTrackSubpage('bk', 0));
  document.getElementById('ft-guide-btn')?.addEventListener('click', () => openTrackSubpage('link', 3));
  document.getElementById('ms-back').addEventListener('click', closeTrackSubpage);
  document.querySelectorAll('#ms-track-tabs .ms-tab').forEach(t => t.addEventListener('click', () => loadTrack(t.dataset.mt, 0)));
  document.getElementById('sno-prev').addEventListener('click', () => { snoIdx = (snoIdx - 1 + snoList.length) % snoList.length; layoutSno(); });
  document.getElementById('sno-next').addEventListener('click', () => { snoIdx = (snoIdx + 1) % snoList.length; layoutSno(); });

  document.querySelectorAll('#ms-video-3 .mv-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      const i = Number(slot.dataset.vi);
      document.querySelectorAll('#ms-video-3 .mv-slot').forEach((s, j) => s.classList.toggle('playing', j === i));
      document.getElementById('ms-vid-label').textContent = vidNotes[i][0];
      document.getElementById('ms-vid-note').textContent = vidNotes[i][1];
    });
  });

  /* 05 · 产教融合：瑞士极简纵排强选中索引 + 2.6s 连续不间断轮播 + 高定居中播放镜片 */
  const indSec = document.getElementById('s05');
  const indList = document.getElementById('ind-index-list');
  let indIdx = 0, indBuf = 0, indTimer = null;
  const playLensSVG = `
    <div class="cinema-play" aria-label="播放短片">
      <svg class="cinema-play-ring" viewBox="0 0 82 82" fill="none" stroke="currentColor" stroke-width="1"><circle cx="41" cy="41" r="39" stroke-dasharray="10 6"/></svg>
      <span class="cinema-play-core"><svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor"><polygon points="3,1 15,9 3,17"/></svg></span>
    </div>`;

  function selectIndustry(i, restartAnim = true) {
    const n = aw5Data.length;
    indIdx = (i + n) % n;
    const cur = aw5Data[indIdx];
    const a = document.getElementById('ind-img-a');
    const b = document.getElementById('ind-img-b');
    const incoming = indBuf === 0 ? b : a;
    const outgoing = indBuf === 0 ? a : b;
    incoming.src = cur.img;
    incoming.alt = cur.title;
    incoming.classList.add('show');
    outgoing.classList.remove('show');
    indBuf = 1 - indBuf;

    document.getElementById('ind-count').textContent = `0${indIdx + 1} / 0${n}`;
    document.getElementById('ind-topic').textContent = cur.topic;
    document.getElementById('ind-stage-title').textContent = cur.title;
    document.getElementById('ind-stage-desc').textContent = cur.desc;
    document.getElementById('ind-play-overlay').innerHTML = cur.isVideo ? playLensSVG : '';
    indList.querySelectorAll('.ind-row').forEach((btn, idx) => {
      const active = idx === indIdx;
      btn.classList.remove('active');
      if (active) {
        if (restartAnim) void btn.offsetWidth;
        btn.classList.add('active');
      }
      btn.setAttribute('aria-selected', String(active));
    });
  }
  function resetIndTimer() {
    clearInterval(indTimer);
    if (reduced.matches) return;
    indTimer = setInterval(() => {
      if (modalMask.classList.contains('open') || document.hidden) return;
      const r = indSec.getBoundingClientRect();
      if (r.bottom <= 1 || r.top >= window.innerHeight) return;
      selectIndustry(indIdx + 1, true);
    }, 2600);
  }
  indList.querySelectorAll('.ind-row').forEach(btn => {
    btn.addEventListener('click', () => { selectIndustry(Number(btn.dataset.ind), true); resetIndTimer(); });
  });
  document.getElementById('ind-detail-btn').addEventListener('click', e => {
    e.stopPropagation();
    openModal('产教融合', aw5Data[indIdx].title, aw5Data[indIdx].desc);
  });
  document.getElementById('ind-photo-stage').addEventListener('click', () => {
    openModal('产教融合', aw5Data[indIdx].title, aw5Data[indIdx].desc);
  });
  selectIndustry(0, true);
  resetIndTimer();

  /* 06 · 国际合作 · 论坛双联画海报交互 + 一级合作星图双向联动 + 论坛弹窗 */
  const globalSec = document.getElementById('s06');
  const intlAlliance = document.getElementById('intl-alliance');
  const detail = document.getElementById('intl-detail');
  const forumDetail = document.getElementById('forum-detail');

  function goToAlliance() {
    intlAlliance?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function openForumDetail() {
    if (!forumDetail) return;
    forumDetail.showModal();
    forumDetail.scrollTop = 0;
  }
  document.getElementById('intl-more-btn')?.addEventListener('click', goToAlliance);
  document.getElementById('diptych-wing-intl')?.addEventListener('click', goToAlliance);
  document.getElementById('forum-more-btn')?.addEventListener('click', openForumDetail);
  document.getElementById('diptych-wing-forum')?.addEventListener('click', openForumDetail);
  globalSec?.querySelectorAll('[data-focus-wing]').forEach(el => {
    el.addEventListener('mouseenter', () => globalSec.setAttribute('data-focus', el.dataset.focusWing));
    el.addEventListener('focus', () => globalSec.setAttribute('data-focus', el.dataset.focusWing));
    el.addEventListener('mouseleave', () => globalSec.removeAttribute('data-focus'));
    el.addEventListener('blur', () => globalSec.removeAttribute('data-focus'));
  });
  forumDetail?.addEventListener('click', e => { if (e.target === forumDetail) forumDetail.close(); });
  function syncForumHash() {
    if (location.hash === '#s09' && globalSec) {
      globalSec.setAttribute('data-focus', 'forum');
      setTimeout(() => { if (!globalSec.matches(':hover')) globalSec.removeAttribute('data-focus'); }, 2200);
    }
  }
  window.addEventListener('hashchange', syncForumHash);
  syncForumHash();
  intlAlliance?.querySelectorAll('[data-intl-title]').forEach(el => {
    const openIntl = () => {
      detail.querySelector('h3').textContent = el.dataset.intlTitle;
      detail.querySelector('p').textContent = el.dataset.intlDesc;
      detail.showModal();
    };
    el.addEventListener('click', openIntl);
    if (el.tagName === 'g') {
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIntl(); }
      });
    }
  });
  detail?.addEventListener('click', e => {
    if (e.target === detail) detail.close();
  });

  // 06B 全球航线星图：大洲筛选 + 国家节点、真实国家轮廓与名录行三向联动点亮
  const atlasHubs = intlAlliance ? [...intlAlliance.querySelectorAll('.atlas-hub')] : [];
  const atlasArcs = intlAlliance ? [...intlAlliance.querySelectorAll('.atlas-arc, .atlas-arc-flow')] : [];
  const atlasPartners = intlAlliance ? [...intlAlliance.querySelectorAll('.atlas-partner[data-hub]')] : [];
  const atlasRows = intlAlliance ? [...intlAlliance.querySelectorAll('.sno-row[data-hub]')] : [];
  const atlasRegionBtns = intlAlliance ? [...intlAlliance.querySelectorAll('.intl-reg-btn')] : [];
  const hudKicker = document.getElementById('atlas-hud-kicker');
  const hudTitle = document.getElementById('atlas-hud-title');
  const hudSub = document.getElementById('atlas-hud-sub');
  const regionCopy = {
    all: ['HAINAN HUB · 19°58\'N 110°27\'E', '海南出发 · 辐射欧亚美大洋四大洲', '悬停或点击国家节点查看对应海外院校与合作项目'],
    eu:  ['EUROPE · 欧洲合作群', '英国 · 德国 · 瑞士 · 法国 · 乌克兰', '覆盖联合培养、德国护理定向、瑞士康养与欧洲研学'],
    au:  ['OCEANIA · 大洋洲通道', '澳大利亚高校本硕衔接', '面向大健康管理与现代服务的澳洲联合培养与升学路径'],
    na:  ['NORTH AMERICA · 北美交流', '紫荆士大学 RAI · 跨境康养', '聚焦 Redesign At iHome 居家适老化前沿跨国研究对接'],
    ap:  ['ASIA-PACIFIC · 亚太网络', '新加坡 · 日本与东亚东盟实践', '对接跨国康养名企实战、工作坊与海外职场赋能']
  };
  let activeRegion = 'all';

  function setHud(k, t, s) {
    if (hudKicker) hudKicker.textContent = k;
    if (hudTitle) hudTitle.textContent = t;
    if (hudSub) hudSub.textContent = s;
  }

  function applyAtlasRegion(region) {
    activeRegion = region;
    atlasRegionBtns.forEach(b => {
      const on = b.dataset.region === region;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    atlasHubs.forEach(h => {
      const match = region === 'all' || h.dataset.region === region;
      h.classList.remove('active');
      h.classList.toggle('dimmed', !match);
    });
    atlasArcs.forEach(a => {
      const match = region === 'all' || a.dataset.region === region;
      a.classList.remove('active');
      a.classList.toggle('dimmed', !match);
    });
    atlasPartners.forEach(p => {
      const match = region === 'all' || p.dataset.region === region;
      p.classList.remove('active');
      p.classList.toggle('dimmed', !match);
    });
    atlasRows.forEach(r => r.classList.remove('atlas-linked'));
    const info = regionCopy[region] || regionCopy.all;
    setHud(info[0], info[1], info[2]);
  }

  function highlightAtlasHub(hubId) {
    if (!hubId) { applyAtlasRegion(activeRegion); return; }
    let targetHub = null;
    atlasHubs.forEach(h => {
      const on = h.dataset.hub === hubId;
      h.classList.toggle('active', on);
      h.classList.toggle('dimmed', !on);
      if (on) targetHub = h;
    });
    atlasArcs.forEach(a => {
      const on = a.dataset.hub === hubId;
      a.classList.toggle('active', on);
      a.classList.toggle('dimmed', !on);
    });
    atlasPartners.forEach(p => {
      const on = p.dataset.hub === hubId;
      p.classList.toggle('active', on);
      p.classList.toggle('dimmed', !on);
    });
    atlasRows.forEach(r => r.classList.toggle('atlas-linked', r.dataset.hub === hubId));
    if (targetHub) {
      setHud(targetHub.dataset.coord || 'GLOBAL HUB', targetHub.dataset.intlTitle || '', targetHub.dataset.intlDesc || '');
    }
  }

  atlasRegionBtns.forEach(b => b.addEventListener('click', () => applyAtlasRegion(b.dataset.region)));
  atlasHubs.forEach(h => {
    h.addEventListener('mouseenter', () => highlightAtlasHub(h.dataset.hub));
    h.addEventListener('focus', () => highlightAtlasHub(h.dataset.hub));
    h.addEventListener('mouseleave', () => applyAtlasRegion(activeRegion));
    h.addEventListener('blur', () => applyAtlasRegion(activeRegion));
  });
  atlasRows.forEach(r => {
    r.addEventListener('mouseenter', () => highlightAtlasHub(r.dataset.hub));
    r.addEventListener('mouseleave', () => applyAtlasRegion(activeRegion));
  });

  /* 08 · 创新挑战赛：未来产业创新挑战赛四幕三屏海报画廊（3s 连续自动轮播，不被鼠标停留冻结） */
  const ev5Sec = document.getElementById('s08');
  const ev5Rail = document.getElementById('ev5-rail');
  let ev5Idx = 0, ev5Timer = null, ev5Buf = 0;

  function crossfadeEvSlot(prefix, nextSrc) {
    const a = document.getElementById(`${prefix}-a`);
    const b = document.getElementById(`${prefix}-b`);
    const incoming = ev5Buf === 0 ? b : a;
    const outgoing = ev5Buf === 0 ? a : b;
    incoming.src = nextSrc;
    incoming.classList.add('show');
    outgoing.classList.remove('show');
  }
  function openEv5Detail() {
    const cur = evData[ev5Idx];
    openModal('创新挑战赛', cur.title, cur.desc);
  }
  function resetEv5Timer() {
    clearInterval(ev5Timer);
    if (reduced.matches) return;
    ev5Timer = setInterval(() => {
      if (modalMask.classList.contains('open') || document.hidden) return;
      const r = ev5Sec.getBoundingClientRect();
      if (r.bottom <= 1 || r.top >= window.innerHeight) return;
      renderEv5(ev5Idx + 1, true);
    }, 3000);
  }
  function renderEv5(i, restartAnim = true) {
    const n = evData.length;
    ev5Idx = (i + n) % n;
    const cur = evData[ev5Idx];
    document.getElementById('ev5-topic').textContent = cur.topic;
    crossfadeEvSlot('ev5-img-l', evData[(ev5Idx - 1 + n) % n].img);
    crossfadeEvSlot('ev5-img-c', cur.img);
    crossfadeEvSlot('ev5-img-r', evData[(ev5Idx + 1) % n].img);
    ev5Buf = 1 - ev5Buf;
    document.getElementById('ev5-sum-title').textContent = cur.title;
    document.getElementById('ev5-sum-desc').textContent = cur.desc;
    const gn = document.getElementById('ev5-giant-num');
    if (gn) { gn.classList.add('shift'); setTimeout(() => { gn.textContent = `0${ev5Idx + 1}`; gn.classList.remove('shift'); }, 140); }
    ev5Rail.querySelectorAll('.ev5-rail-item').forEach((b, idx) => {
      b.classList.remove('active');
      if (idx === ev5Idx) { if (restartAnim) void b.offsetWidth; b.classList.add('active'); }
    });
  }
  document.getElementById('ev5-prev').addEventListener('click', () => { renderEv5(ev5Idx - 1); resetEv5Timer(); });
  document.getElementById('ev5-next').addEventListener('click', () => { renderEv5(ev5Idx + 1); resetEv5Timer(); });
  document.getElementById('ev5-left-box').addEventListener('click', () => { renderEv5(ev5Idx - 1); resetEv5Timer(); });
  document.getElementById('ev5-right-box').addEventListener('click', () => { renderEv5(ev5Idx + 1); resetEv5Timer(); });
  ev5Rail.querySelectorAll('.ev5-rail-item').forEach(b => b.addEventListener('click', () => { renderEv5(Number(b.dataset.ev)); resetEv5Timer(); }));
  document.getElementById('ev5-center-box').addEventListener('click', openEv5Detail);
  document.getElementById('ev5-detail-btn').addEventListener('click', openEv5Detail);
  renderEv5(0);
  resetEv5Timer();

  /* 顶部二级下拉栏目直达交互 */
  document.querySelectorAll('.nav-dd-link').forEach(btn => {
    btn.addEventListener('click', () => {
      tempNav.classList.remove('nav-hovering');
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      const targetSel = btn.dataset.jump;
      const action = btn.dataset.action || '';
      const targetEl = targetSel ? document.querySelector(targetSel) : null;
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (action === 'about-video') {
        setTimeout(() => openFilm(aboutPlay), 350);
      } else if (action === 'forum-detail') {
        setTimeout(openForumDetail, 350);
      } else if (action.startsWith('track:')) {
        const trackKey = action.slice(6);
        setTimeout(() => openTrackSubpage(trackKey, 0), 220);
      } else if (action.startsWith('aw:')) {
        selectIndustry(Number(action.slice(3)), true);
        resetIndTimer();
      } else if (action.startsWith('ev:')) {
        renderEv5(Number(action.slice(3)));
        resetEv5Timer();
      } else if (action.startsWith('modal:')) {
        const titleKey = action.slice(6);
        const match = Array.from(document.querySelectorAll('[data-modal-title]')).find(el => el.dataset.modalTitle === titleKey);
        if (match) setTimeout(() => openModal('VIG 详情', match.dataset.modalTitle, match.dataset.modalDesc), 360);
      }
    });
  });

  /* 11 · 新闻中心分类筛选 */
  document.querySelectorAll('#qb-tabs .news-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.qf;
      document.querySelectorAll('#qb-tabs .news-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('#qb-list [data-qc]').forEach(card => {
        card.classList.toggle('hide', f !== 'all' && card.dataset.qc !== f);
      });
    });
  });
})();
