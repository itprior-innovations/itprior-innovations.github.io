/* RAMYUN by Just Thai — scroll choreography (original code)
   Everything cinematic is scrubbed by scroll and reversible. */
(() => {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1); // progress within window
  const isMobile = matchMedia('(max-width: 900px)').matches;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* stable pinned heights: px from innerHeight so the mobile URL bar never resizes a pinned stage */
  (function pinPx() {
    const pins = $$('.stage-pin, .stats-row, .craft-stage');
    let lastW = 0;
    function setH(force) {
      if (!force && Math.abs(innerWidth - lastW) < 60) return; // URL-bar toggles change height only
      lastW = innerWidth;
      const h = innerHeight + 'px';
      pins.forEach(el => { el.style.height = h; });
    }
    addEventListener('resize', () => setH(false));
    addEventListener('orientationchange', () => setTimeout(() => setH(true), 350));
    setH(true);
  })();

  /* ---------- progress bar + header hide ---------- */
  const bar = $('#progressBar'), head = $('#siteHead');
  let lastY = 0;
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (scrollY / max * 100) + '%';
    const y = scrollY;
    head.classList.toggle('is-hidden', y > 140 && y > lastY && !head.classList.contains('nav-open'));
    document.documentElement.style.setProperty('--chips-top', head.classList.contains('is-hidden') ? '0px' : 'calc(var(--head-h) - 1px)');
    lastY = y;
  }, { passive: true });

  const toggle = $('#navToggle');
  toggle.addEventListener('click', () => {
    const open = head.classList.toggle('nav-open');
    toggle.textContent = open ? 'CLOSE' : 'MENU';
    toggle.setAttribute('aria-expanded', open);
  });
  $$('.site-nav a').forEach(a => a.addEventListener('click', () => head.classList.remove('nav-open')));

  function prog(el) {
    const r = el.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total <= 0 ? 0 : clamp(-r.top / total, 0, 1);
  }

  /* ---------- frame-sequence scrub engine ---------- */
  function makeScrub(canvasId, base, mobBase, count, reverse, onProgress) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    const loadingEl = document.getElementById(canvasId + 'Loading');
    const images = new Array(count + 1);
    let current = 1, target = 1;
    const FV = '?v=56';
    const path = i => (base.indexOf('hero/') > -1 && i >= 191 && i <= 270 ? 'assets/frames/hero-hq/' : (isMobile ? mobBase : base)) + 'frame_' + String(i).padStart(4, '0') + '.webp' + FV;
    let loadedCount = 0;
    function load(i) {
      if (i < 1 || i > count || images[i]) return;
      const im = new Image();
      im.src = path(i);
      im.onload = () => { loadedCount++; if (onProgress) onProgress(loadedCount / count); if (Math.round(current) === i) draw(); };
      im.onerror = () => { loadedCount++; if (onProgress) onProgress(loadedCount / count); };
      images[i] = im;
    }
    function draw() {
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      const i = clamp(Math.round(current), 1, count);
      let im = images[i];
      let exact = im && im.complete && im.naturalWidth;
      if (!exact) {
        // keep the nearest loaded frame on screen - never a blank canvas
        im = null;
        for (let d = 1; d < count && !im; d++) {
          const a = images[i - d], b = images[i + d];
          if (a && a.complete && a.naturalWidth) im = a;
          else if (b && b.complete && b.naturalWidth) im = b;
        }
      }
      if (loadingEl) loadingEl.classList.toggle('show', !exact);
      if (!im) return;
      const cw = canvas.width, ch = canvas.height;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, cw, ch);
      const imgA = im.naturalWidth / im.naturalHeight, cA = cw / ch;
      const steamBlack = i >= 96 && i <= 190;
      if (i >= 270 && cA < 1) {
        // portrait splash: scale to the dish (not the whole 16:9 frame) so it fills the phone width
        const k = im.naturalWidth / 1280;
        // fit the splash's full extent (measured x 304-983 of 1280 over all splash frames) at 94% width: medium, never cut
        const s = (cw * 0.94) / (679 * k);
        ctx.filter = 'contrast(1.4) brightness(.96)';
        ctx.drawImage(im, cw / 2 - 643 * k * s, ch * 0.48 - 356 * k * s, im.naturalWidth * s, im.naturalHeight * s);
        ctx.filter = 'none';
      } else if (i >= 270 && cA >= 1) {
        // landscape splash: scale the dish up so it fills the screen and the frame covers the canvas (no visible box)
        const k = im.naturalWidth / 1280;
        const s = Math.max(Math.min((cw * 0.62) / (679 * k), (ch * 1.0) / (460 * k)), Math.max(cw / im.naturalWidth, ch / im.naturalHeight));
        ctx.filter = 'contrast(1.4) brightness(.96)';
        ctx.drawImage(im, cw / 2 - 643 * k * s, ch * 0.5 - 356 * k * s, im.naturalWidth * s, im.naturalHeight * s);
        ctx.filter = 'none';
      } else if (i >= 270 || (steamBlack && cA < 1.4)) {
        // splash frames (baked on black) always fit; the pure-black steam clip fits on portrait
        const s = Math.min(cw / im.naturalWidth, ch / im.naturalHeight);
        const w = im.naturalWidth * s, h = im.naturalHeight * s;
        const x0 = (cw - w) / 2, y0 = (ch - h) / 2;
        ctx.drawImage(im, x0, y0, w, h);
        if (steamBlack) {
          // feather the frame edges into the page black so no box edge is ever visible
          const f = Math.max(32, h * 0.38);
          let g = ctx.createLinearGradient(0, y0, 0, y0 + f); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(x0, y0, w, f);
          g = ctx.createLinearGradient(0, y0 + h, 0, y0 + h - f); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(x0, y0 + h - f, w, f);
          const fx = Math.max(28, w * 0.2);
          g = ctx.createLinearGradient(x0, 0, x0 + fx, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(x0, y0, fx, h);
          g = ctx.createLinearGradient(x0 + w, 0, x0 + w - fx, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(x0 + w - fx, y0, fx, h);
        }
      } else {
        // video-native phases: full-bleed cover; bias the crop so the top of the frame (bowl, hands) stays visible
        const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
        const w = im.naturalWidth * s, h = im.naturalHeight * s;
        ctx.drawImage(im, (cw - w) / 2, (ch - h) * 0.22, w, h);
      }
    }
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.parentElement.clientWidth * dpr;
      canvas.height = canvas.parentElement.clientHeight * dpr;
      draw();
    }
    addEventListener('resize', size);
    size();
    for (let i = 1; i <= 20; i++) load(i);
    return {
      setProgress(p) {
        const f = reverse ? 1 + (1 - p) * (count - 1) : 1 + p * (count - 1);
        target = f;
        const c = Math.round(f);
        for (let i = c - 12; i <= c + 12; i++) load(i);
      },
      step() {
        if (REDUCED) { current = target; draw(); return; }
        current += (target - current) * 0.15;
        if (Math.abs(target - current) < 0.05) current = target;
        draw();
      },
      frame() { return clamp(Math.round(current), 1, count); },
      loadAll() {
        const first = Math.min(count, 108);
        for (let i = 1; i <= first; i++) load(i);
        let n = first + 1;
        const pump = () => { for (let k = 0; k < 6 && n <= count; k++) load(n++); if (n <= count) setTimeout(pump, 140); };
        setTimeout(pump, 2500);
      }
    };
  }

  /* ---------- WhatsApp float: demo-only, no number. When the client confirms theirs, set WHATSAPP_NUMBER and it opens wa.me ---------- */
  const WHATSAPP_NUMBER = ''; // empty = demo mode, nothing opens
  const waFloat = document.getElementById('waFloat');
  if (waFloat) {
    const note = document.createElement('div');
    note.className = 'wa-demo mono';
    note.setAttribute('role', 'status');
    note.textContent = 'DEMO ONLY \u2014 WHATSAPP ORDERING GOES LIVE WITH THE CLIENT\u2019S NUMBER';
    document.body.appendChild(note);
    let tm;
    waFloat.removeAttribute('target');
    waFloat.addEventListener('click', e => {
      if (WHATSAPP_NUMBER) { waFloat.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent('Hi Ramyun! I would like to place an order.'); return; }
      e.preventDefault();
      note.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => note.classList.remove('on'), 3200);
    });
  }

  /* ---------- stale anchors (#explode / #steam from older builds): strip, never bypass the loader ---------- */
  if (location.hash && !document.querySelector(location.hash)) {
    history.replaceState(null, '', location.pathname + location.search);
    scrollTo(0, 0);
  }

  /* ---------- preloader: load the whole hero sequence behind the loader ---------- */
  const preloader = $('#preloader'), loaderBar = $('#loaderBar'), loaderPct = $('#loaderPct');
  document.body.classList.add('is-loading');
  let revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    preloader.classList.add('done');
    document.body.classList.remove('is-loading');
  }
  const heroFramePct = $('#heroFramePct');
  function onHeroProgress(r) {
    loaderBar.style.width = (r * 100).toFixed(0) + '%';
    loaderPct.textContent = Math.round(r * 100) + '%';
    if (heroFramePct) heroFramePct.textContent = Math.round(r * 100) + '%';
    if (r >= 0.3) setTimeout(reveal, 350); // chef segment in, rest streams behind
    // slow connections: enter once half the sequence is in; the rest streams behind the fallback frames
    if (r >= 0.5) setTimeout(() => { if (lastRatio >= 0.5) reveal(); }, 20000);
    lastRatio = r;
  }
  let lastRatio = 0;
  setTimeout(reveal, 45000); // safety: never trap the visitor

  const HERO_FRAMES = 347; // chef 95 + steam 95 + chopsticks lift 79 + explode 78
  const hero = makeScrub('heroCanvas', 'assets/frames/hero/', 'assets/frames/hero-mobile/', HERO_FRAMES, false, onHeroProgress);
  hero.loadAll();
  /* ---------- THE SPLASH: Veo explode clip, scrubbed by scroll ---------- */
  /* ---------- element handles ---------- */
  const heroStage = $('#hero');
  const heroVidWrap = $('#heroVidWrap'), lChop = $('#lChop');
  const lTitle = $('#lTitle'), lColL = $('#lColL'), lColR = $('#lColR'),
        lFoot = $('#lFoot'), lTicker = $('#lTicker'),
        lSpec = $('#lSpec'), lWorlds = $('#lWorlds'), lFlags = $('#lFlags'),
        worldsWords = $$('.worlds-head .w'), worldsSub = $('.worlds-sub'),
        tempEl = $('#tempCount'), specRows = $$('#specTable tr'),
        lSteam = $('#lSteam');
  const exHud = $('#lExplode');

  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function slide(el, t, fromX, fromY) {
    const e = easeOut(t);
    el.style.opacity = e;
    el.style.transform = `translate(${fromX * (1 - e)}vw, ${fromY * (1 - e)}vh)` + (el.id === 'lSpec' || el.id === 'lWorlds' || el.id === 'lTare' ? ' translateY(-50%)' : '');
  }

  /* ---------- simmer ---------- */
  const simmerStage = $('#simmer'), lTare = $('#lTare'), simmerVert = $('#simmerVert');
  const simmerMedia = $('#simmerMedia');
  /* the simmer is a frame sequence now: the scroll drives the broth, nothing autoplays and
     nothing seeks an MP4 (which is what stalls on phones). Portrait set loads on phones. */
  const simCanvas = $('#simCanvas');
  const simSeq = (simCanvas && window.ScrollCam) ? ScrollCam.seq(simCanvas, 'frames/simmer/manifest.json', { zoom: 1.02 }) : null;

  /* ---------- stats counters ---------- */
  const statsSec = $('#stats'), statNums = $$('.stat-num');

  /* ---------- main loop ---------- */
  function frame() {
    // HERO: one continuous scrub - chef -> steam -> chopsticks lift -> explode
    // frames: chef 1-95 (p 0-.273) | steam 96-190 (.273-.546) | chop 191-270 (.546-.776) | explode 271-348 (.776-1)
    let r = heroStage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(heroStage);
      hero.setProgress(p);

      const tTitle = seg(p, 0.005, 0.044);
      lTitle.style.opacity = 1 - easeOut(tTitle);
      lTitle.style.transform = `translateX(${-14 * easeOut(tTitle)}vw)`;
      const tCols = seg(p, 0.0, 0.033);
      lColL.style.opacity = lColR.style.opacity = 1 - tCols;
      lFoot.style.opacity = 1 - seg(p, 0.0, 0.027);

      slide(lSpec, seg(p, 0.049, 0.098), -34, 0);
      tempEl.textContent = Math.round(52 + 40 * easeOut(seg(p, 0.06, 0.131))) + '°C';
      specRows.forEach((tr, i) => {
        const t = seg(p, 0.082 + i * 0.0076, 0.104 + i * 0.0076);
        tr.style.opacity = t;
        tr.style.transform = `translateX(${-16 * (1 - easeOut(t))}px)`;
      });

      worldsWords.forEach((w, i) => {
        slide(w, seg(p, 0.109 + i * 0.015, 0.142 + i * 0.015), 4, 0);
      });
      slide(lFlags, seg(p, 0.169, 0.202), 3, 0);
      lFlags.style.display = 'flex';
      slide(worldsSub, seg(p, 0.186, 0.224), 3, 0);

      // steam + chopsticks labels ride their footage segments (steam hands off to chop)
      slide(lSteam, seg(p, 0.30, 0.36), 0, 26);
      slide(lChop, seg(p, 0.60, 0.66), 0, 26);

      // the blow shrinks into view: wrapper scales down as the explode approaches
      const shrink = isMobile ? 1 : 1 - 0.2 * seg(p, 0.80, 0.92);
      // exit: blur-dissolve into the menu section
      const tx = seg(p, 0.94, 0.995);
      heroVidWrap.style.filter = tx > 0 ? `blur(${26 * tx}px)` : '';
      heroVidWrap.style.opacity = 1 - tx;
      heroVidWrap.style.transform = `scale(${shrink * (1 + 0.12 * tx)})`;

      // HUDs + persistent overlays fade with the dissolve
      const hudOut = 1 - seg(p, 0.93, 0.97);
      exHud.style.opacity = seg(p, 0.78, 0.82) * hudOut;
      lSteam.style.opacity *= (1 - seg(p, 0.55, 0.60));
      lChop.style.opacity *= (1 - seg(p, 0.72, 0.78));
      const persistOut = 1 - seg(p, 0.94, 0.99);
      lSpec.style.opacity *= clamp((isMobile ? 1 - seg(p, 0.098, 0.108) : 1 - seg(p, 0.28, 0.34) + seg(p, 0.74, 0.80)), 0, 1) * persistOut;
      lWorlds.style.opacity = (1 - seg(p, isMobile ? 0.235 : 0.245, isMobile ? 0.275 : 0.285)) * persistOut;
      lTicker.style.opacity = persistOut;
    }
    hero.step();

    // SIMMER stage
    r = simmerStage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(simmerStage);
      /* no horizontal slide on phones: -30 px pushed the heading off the left edge while it animated in */
      slide(lTare, seg(p, 0.04, 0.3), isMobile ? 0 : -30, 0);
      simmerMedia.style.setProperty('--sp', p.toFixed(3));
      if (simSeq) simSeq.setProgress(p);
      simmerVert.textContent = Math.round(easeOut(p) * 98);
      simmerVert.style.opacity = 0.35 + 0.65 * p;
    }

    // STATS band
    r = statsSec.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = prog(statsSec);
      statNums.forEach((n, i) => {
        const t = easeOut(seg(p, i * 0.1, 0.55 + i * 0.1));
        n.textContent = Math.round(+n.dataset.to * t) + n.dataset.suffix;
        n.style.opacity = 0.15 + 0.85 * t;
      });
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- menu cards reveal ---------- */
  const cardsIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      const kids = $$('.menu-card', e.target);
      kids.forEach((c, i) => setTimeout(() => {
        c.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1), opacity .8s';
        c.style.transform = 'none'; c.style.opacity = 1;
      }, i * 140));
      cardsIO.unobserve(e.target);
    }
  }), { threshold: 0.2 });
  const menuCards = $('#menuCards');
  if (menuCards) {
    $$('.menu-card').forEach(c => { c.style.opacity = 0; c.style.transform = 'translateY(60px)'; });
    cardsIO.observe(menuCards);
  }

  /* ---------- ingredients grid reveal ---------- */
  const ingIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      $$('figure', e.target).forEach((f, i) => setTimeout(() => {
        f.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), opacity .7s';
        f.style.transform = 'none'; f.style.opacity = 1;
      }, i * 90));
      ingIO.unobserve(e.target);
    }
  }), { threshold: 0.15 });
  const ingGrid = $('#ingGrid');
  $$('figure', ingGrid).forEach(f => { f.style.opacity = 0; f.style.transform = 'translateY(40px) scale(.94)'; });
  ingIO.observe(ingGrid);

  /* ---------- craft horizontal scrub ---------- */
  const craft = $('#craft'), track = $('#craftTrack');
  function craftShift() {
    if (isMobile) return;
    const r = craft.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = prog(craft);
    const max = track.scrollWidth - innerWidth;
    track.style.transform = 'translateX(' + (-p * Math.max(0, max)) + 'px)';
  }
  addEventListener('scroll', craftShift, { passive: true });
  addEventListener('resize', craftShift);

  /* ---------- story strip drift ---------- */
  const story = $('#story'), strip = $('#storyStrip');
  addEventListener('scroll', () => {
    const r = story.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const t = 1 - clamp(r.top / innerHeight, 0, 1);
    
  }, { passive: true });

  /* ---------- title reveals (menu / story / order) ---------- */
  const titleIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.style.transition = 'transform .9s cubic-bezier(.2,.8,.2,1), opacity .9s';
    el.style.transform = 'none'; el.style.opacity = 1;
    titleIO.unobserve(el);
  }), { threshold: 0.4 });
  $$('.scrub-title, .scrub-title-jp').forEach(el => {
    el.style.opacity = 0; el.style.transform = 'translateY(50px)';
    titleIO.observe(el);
  });

  /* ---------- menu add buttons ---------- */
  $$('.btn-ghost[data-bowl]').forEach(b => {
    b.addEventListener('click', () => {
      const bowl = b.dataset.bowl.toUpperCase();
      $$('.bowl-opt').forEach(o => {
        const on = o.querySelector('span').textContent === bowl;
        o.classList.toggle('is-on', on);
        o.setAttribute('aria-checked', on);
      });
      updateTotal();
      b.classList.add('added');
      b.textContent = 'ADDED ✓';
      setTimeout(() => { b.classList.remove('added'); b.textContent = 'ADD TO ORDER'; }, 1600);
      document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- order configurator ---------- */
  const dates = $('#dateOpts');
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const now = new Date();
  for (let d = 1; d <= 7; d++) {
    const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    const btn = document.createElement('button');
    btn.className = 'date-opt' + (d === 1 ? ' is-on' : '');
    btn.innerHTML = '<small>' + dayNames[t.getDay()] + '</small>' + t.getDate();
    btn.addEventListener('click', () => {
      $$('.date-opt').forEach(o => o.classList.remove('is-on'));
      btn.classList.add('is-on');
    });
    dates.appendChild(btn);
  }

  let guests = 2;
  const gCount = $('#guestCount');
  $('#guestMinus').addEventListener('click', () => { guests = Math.max(1, guests - 1); renderGuests(); });
  $('#guestPlus').addEventListener('click', () => { guests = Math.min(8, guests + 1); renderGuests(); });
  function renderGuests() {
    gCount.textContent = guests + (guests === 1 ? ' GUEST' : ' GUESTS');
    updateTotal();
  }

  $$('.bowl-opt').forEach(o => {
    o.addEventListener('click', () => {
      $$('.bowl-opt').forEach(x => {
        x.classList.toggle('is-on', x === o);
        x.setAttribute('aria-checked', x === o);
      });
      updateTotal();
    });
  });

  function updateTotal() {
    const price = +($('.bowl-opt.is-on').dataset.price || 0);
    $('#orderTotal').textContent = '₹ ' + (price * guests).toLocaleString('en-IN');
  }
  updateTotal();

  $('#placeOrder').addEventListener('click', () => {
    const done = $('#orderDone');
    done.hidden = false;
  });
})();

// ===== MENU GRID/LIST VIEW =====
(() => {
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => [...(c || document).querySelectorAll(s)];
  const grid = $('#menuGrid'), full = $('#menuFull'), viewBar = $('#menuView'), chips = $('.menu-chips');
  if (!grid || !full) return;
  const PHOTOS = {
    'Oreo Shake': 'assets/img/gen/oreo_shake.webp?v=56',
    'Spicy Miso Ramen': 'assets/img/gen/spicy_miso_ramen.webp?v=56',
    'Miso Ramen': 'assets/img/gen/miso_ramen.webp?v=56',
    'Chili Garlic Ramen': 'assets/img/gen/chili_garlic_ramen.webp?v=56',
    'Butter Shoyu Tare Ramen': 'assets/img/gen/butter_shoyu_tare_ramen.webp?v=56',
    'Korean Spicy Ramen': 'assets/img/gen/korean_spicy_ramen.webp?v=56',
    'Cheese Miso Ramen': 'assets/img/gen/cheese_miso_ramen.webp',
    'Drunken Korean Spicy Ramen': 'assets/img/gen/drunken_korean_spicy_ramen.webp',
    'Kimchi Ramen': 'assets/img/gen/kimchi_ramen.webp',
    'Korean Street Style Maggie': 'assets/img/gen/korean_street_style_maggie.webp',
    'Makhani Ramen': 'assets/img/gen/makhani_ramen.webp',
    'Red Curry Ramen': 'assets/img/gen/red_curry_ramen.webp',
    'Seoul Cheese Pull Maggie': 'assets/img/gen/seoul_cheese_pull_maggie.webp',
    'Sichuan Ramen': 'assets/img/gen/sichuan_ramen.webp',
    'Thai Ramen': 'assets/img/gen/thai_ramen.webp',
    'Blueberry Matcha Latte': 'assets/img/gen/blueberry_matcha_latte.webp',
    'Ginger Matcha Fizz': 'assets/img/gen/ginger_matcha_fizz.webp',
    'Mango Matcha Latte': 'assets/img/gen/mango_matcha_latte.webp',
    'Raspberry Matcha Latte': 'assets/img/gen/raspberry_matcha_latte.webp',
    'Strawberry Matcha Latte': 'assets/img/gen/strawberry_matcha_latte.webp',
    'Coconut Strawberry Matcha Cloud': 'assets/img/gen/coconut_strawberry_matcha_cloud.webp',
    'Matcha Cranberry Tonic': 'assets/img/gen/matcha_cranberry_tonic.webp',
    'Coconut Mango Matcha Cloud': 'assets/img/gen/coconut_mango_matcha_cloud.webp',
    'Coconut Matcha': 'assets/img/gen/coconut_matcha.webp',
    'Caramel Cold Coffee': 'assets/img/gen/caramel_cold_coffee.webp',
    'Hazelnut Cold Coffee': 'assets/img/gen/hazelnut_cold_coffee.webp',
    '2 Dumplings': 'assets/img/gen/2_dumplings.webp',
    '4 Dumplings': 'assets/img/gen/4_dumplings.webp',
    'Blueberry Shake': 'assets/img/gen/blueberry_shake.webp',
    'Brownie Overloaded': 'assets/img/gen/brownie_overloaded.webp',
    'Chilli Garlic Momo': 'assets/img/gen/chilli_garlic_momo.webp',
    'Chocolate Shake': 'assets/img/gen/chocolate_shake.webp',
    'Classic Cold Coffee': 'assets/img/gen/classic_cold_coffee.webp',
    'Kurkure Momo': 'assets/img/gen/kurkure_momo.webp',
    'Nutella Shake': 'assets/img/gen/nutella_shake.webp',
    'Schezwan Momo': 'assets/img/gen/schezwan_momo.webp',
    'Strawberry Shake': 'assets/img/gen/strawberry_shake.webp',
    'Thai Green Curry Combo': 'assets/img/gen/thai_green_curry_combo.webp',
    'Thai Red Curry Combo': 'assets/img/gen/thai_red_curry_combo.webp',
    'Thai Yellow Curry Combo': 'assets/img/gen/thai_yellow_curry_combo.webp',
    'Chilli Garlic Maggie': 'assets/img/gen/chilli_garlic_maggie.webp',
    'Makhani Cheese Maggie': 'assets/img/gen/makhani_cheese_maggie.webp',
    'Cheesy Chicken Bao': 'assets/img/gen/cheesy_chicken_bao.webp',
    'Cheesy Tofu Bao': 'assets/img/gen/cheesy_tofu_bao.webp',
    'Dumplings Soup': 'assets/img/gen/dumplings_soup.webp',
    'Mozzarella Korean Corndog': 'assets/img/gen/mozzarella_korean_corndog.webp',
    'Spicy Chicken Bao': 'assets/img/gen/spicy_chicken_bao.webp',
    'Spicy Prawns Bao': 'assets/img/gen/spicy_prawns_bao.webp',
    'Basil Bomb Ramen': 'assets/img/gen/basil_bomb_ramen.webp',
    'Butter Garlic Maggie': 'assets/img/gen/butter_garlic_maggie.webp',
    'Cheesy Veg Bao': 'assets/img/gen/cheesy_veg_bao.webp',
    'Classic Maggie': 'assets/img/gen/classic_maggie.webp',
    'Schezwan Maggie': 'assets/img/gen/schezwan_maggie.webp',
    'Spicy Veg Bao': 'assets/img/gen/spicy_veg_bao.webp',
    'Butter Korean Spicy Ramen': 'assets/img/gen/butter_korean_spicy_ramen.webp',
    'Cheese Korean Spicy Ramen': 'assets/img/gen/cheese_korean_spicy_ramen.webp',
    'Cheese Kimchi Ramen': 'assets/img/gen/cheese_kimchi_ramen.webp',
    'Butter Miso Ramen': 'assets/img/gen/butter_miso_ramen.webp',
    'Cheddar Makhani Ramen': 'assets/img/gen/cheddar_makhani_ramen.webp',
    'Soya Garlic Ramen': 'assets/img/gen/soya_garlic_ramen.webp',
    'Chili Bean Ramen': 'assets/img/gen/chili_bean_ramen.webp',
    'Spicy Thai Ramen': 'assets/img/gen/spicy_thai_ramen.webp',
  };
  const GLYPHS = { 'm-korean': '韓', 'm-japanese': '日', 'm-indo': '印', 'm-chinese': '中', 'm-thai': '泰', 'm-maggie': '麺', 'm-bao': '包', 'm-curries': '飯', 'm-corndog': '棒', 'm-soup': '汁', 'm-momo': '餃', 'm-dumpling': '点', 'm-shakes': '乳', 'm-coffee': '珈', 'm-matcha': '茶', 'm-extras': '＋' };
  const CATS = { 'm-korean': 'KOREAN', 'm-japanese': 'JAPANESE', 'm-indo': 'INDO', 'm-chinese': 'CHINESE', 'm-thai': 'THAI', 'm-maggie': 'MAGGIE', 'm-bao': 'OPEN BAO', 'm-curries': 'THAI CURRIES', 'm-corndog': 'CORNDOG', 'm-soup': 'SOUP', 'm-momo': 'MOMO', 'm-dumpling': 'DUMPLINGS', 'm-shakes': 'SHAKES', 'm-coffee': 'COLD COFFEE', 'm-matcha': 'MATCHA', 'm-extras': 'EXTRAS' };
  const BLURB = { 'm-korean': 'Korean fire: gochujang heat, slow broth, springy noodles.', 'm-japanese': 'Japanese craft: shoyu, miso and butter over a deep, long-simmered broth.', 'm-indo': 'Indo comfort: makhani richness and masala spice in a ramen bowl.', 'm-chinese': 'Chinese wok: Sichuan heat and soya garlic, tossed hot.', 'm-thai': 'Thai soul: basil, red curry and chilli, bright and fragrant.', 'm-maggie': 'Street-style Maggie, loaded and cooked to order.', 'm-bao': 'Soft open bao with a hot, generous filling.', 'm-curries': 'Thai curry combo with rice, made fresh.', 'm-corndog': 'Korean corndog, crisp outside, cheese pull inside.', 'm-soup': 'A hot, comforting bowl of soup.', 'm-momo': 'Momos made to order, steamed or fried.', 'm-dumpling': 'Dumplings, served hot with dip.' };
  const dlg = document.createElement('div'); dlg.className = 'dish-pop'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
  dlg.innerHTML = '<div class="dish-card"><button class="dish-x" aria-label="Close">&times;</button><div class="dish-media"></div><div class="dish-body"><p class="mono dish-cat"></p><h3 class="dish-name"></h3><p class="dish-desc"></p><div class="dish-row"><span class="mono dish-price"></span><button class="dish-wish mono" type="button" aria-pressed="false"><span class="h">♡</span> WISH</button></div></div></div>';
  document.body.appendChild(dlg);
  const closeDish = () => { dlg.hidden = true; document.body.classList.remove('dish-open'); };
  function openDish(name, price, id, flag) {
    const dm = dlg.querySelector('.dish-media'); dm.innerHTML = PHOTOS[name] ? `<img src="${PHOTOS[name]}" alt="${name}">` : ''; dlg.querySelector('.dish-card').classList.toggle('nophoto', !PHOTOS[name]);
    dlg.querySelector('.dish-cat').textContent = (CATS[id] || '') + (flag ? ' ' + flag : '');
    dlg.querySelector('.dish-name').textContent = name;
    dlg.querySelector('.dish-desc').textContent = BLURB[id] || '';
    dlg.querySelector('.dish-price').textContent = price;
    curDish = name; paintWish();
    dlg.hidden = false; document.body.classList.add('dish-open');
    dlg.querySelector('.dish-x').focus();
  }
  const WK = 'ramyunWish'; const wl = () => { try { return JSON.parse(localStorage.getItem(WK) || '[]'); } catch (e) { return []; } };
  let curDish = '';
  const paintWish = () => { const on = wl().includes(curDish), b = dlg.querySelector('.dish-wish'); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); b.querySelector('.h').textContent = on ? '♥' : '♡'; };
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('.dish-x')) closeDish();
    if (e.target.closest('.dish-wish')) { let l = wl(); l = l.includes(curDish) ? l.filter(x => x !== curDish) : l.concat(curDish); try { localStorage.setItem(WK, JSON.stringify(l)); } catch (er) {} paintWish(); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeDish(); });
  const frag = document.createDocumentFragment();
  full.querySelectorAll('.mcat').forEach(cat => {
    const id = cat.id;
    cat.querySelectorAll('.mlist li').forEach(li => {
      const name = li.querySelector('.mname')?.textContent.trim();
      if (!name) return;
      const price = li.querySelector('.mprice')?.textContent.trim() || '';
      const t = document.createElement('button');
      t.className = 'mtile' + (PHOTOS[name] ? '' : ' noimg');
      t.dataset.cat = id;
      const flag = li.classList.contains('star') ? '★' : (li.classList.contains('hot') ? '🔥' : '');
      t.innerHTML = (PHOTOS[name]
        ? `<span class="mtile-img"><img src="${PHOTOS[name]}" alt="${name}" loading="lazy"></span>`
        : '')
        + `<span class="mtile-cat mono">${CATS[id] || ''}</span>`
        + (price ? `<span class="mtile-price mono">${price}</span>` : '')
        + `<span class="mtile-name">${name}</span>`
        + (flag ? `<span class="mtile-flag">${flag}</span>` : '');
      t.addEventListener('click', () => openDish(name, price, id, flag));
      li.style.cursor = 'pointer';
      li.addEventListener('click', () => openDish(name, price, id, flag));
      frag.appendChild(t);
    });
  });
  grid.appendChild(frag);
  const tiles = $$('.mtile', grid);
  tiles.forEach(t => { t.style.opacity = 0; t.style.transform = 'translateY(24px)'; });
  const tileIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      $$('.mtile', e.target).forEach((t, i) => setTimeout(() => {
        t.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1), opacity .6s';
        t.style.transform = 'none'; t.style.opacity = 1;
      }, Math.min(i, 24) * 40));
      tileIO.unobserve(e.target);
    }
  }), { threshold: 0.08 });
  tileIO.observe(grid);
  let curCat = 'all';
  function selectCat(id) {
    curCat = id;
    chips.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.cat === id));
    // grid: filter tiles
    $$('.mtile', grid).forEach(t => t.classList.toggle('filtered-out', id !== 'all' && t.dataset.cat !== id));
    // list: show only the chosen category
    full.querySelectorAll('.mcat').forEach(c => c.classList.toggle('on', c.id === id));
  }
  function setView(v) {
    const isGrid = v === 'grid';
    grid.hidden = !isGrid;
    full.hidden = isGrid;
    viewBar.querySelectorAll('.mv-btn').forEach(b => {
      const on = b.dataset.view === v;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
    });
    if (!isGrid && (curCat === 'all')) selectCat('m-korean');
  }
  viewBar.querySelectorAll('.mv-btn').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  chips.querySelectorAll('a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.dataset.cat;
    if (id === 'all') { setView('grid'); selectCat('all'); return; }
    if (grid.hidden) { selectCat(id); }
    else { selectCat(id); }
  }));
  selectCat('all');
  setView('grid');
})();

/* no background sound: force every media element silent */
document.querySelectorAll('video').forEach(m => { m.muted = true; m.volume = 0; });

/* background music: in-house ramen lofi loop (composed programmatically for this brand, no attribution required). On by default: tries audible autoplay, falls back to muted autoplay, unmutes on the first touch/scroll/click/keypress anywhere. Shared sessionStorage key keeps the choice across site and menu. */
(function () {
  const KEY = 'ramyun-sound';
  const a = document.createElement('audio');
  a.innerHTML = '<source src="assets/audio/senbazuru-loop.m4a?v=3" type="audio/mp4"><source src="assets/audio/senbazuru-loop.mp3?v=3" type="audio/mpeg">';
  window.__bgm = a;
  a.loop = true; a.volume = 0.5; a.preload = 'auto';
  const btn = document.createElement('button');
  btn.className = 'snd-toggle'; btn.type = 'button';
  btn.innerHTML = '<span class="snd-ico"></span><span class="snd-txt mono"></span>';
  document.body.appendChild(btn);
  let want = sessionStorage.getItem(KEY) !== 'off';
  const paint = on => {
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    btn.querySelector('.snd-txt').textContent = on ? 'SOUND ON' : 'SOUND OFF';
  };
  a.addEventListener('play', () => paint(!a.muted));
  a.addEventListener('playing', () => paint(!a.muted));
  a.addEventListener('pause', () => paint(false));
  a.addEventListener('error', () => paint(false));
  const tryPlay = () => { const r = a.play(); return (r && r.catch) ? r : Promise.resolve(); };
  paint(false);
  if (want) {
    a.muted = false;
    tryPlay().catch(() => { a.muted = true; tryPlay().catch(() => {}); paint(false); });
  }
  const evs = ['pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll', 'click'];
  const unmute = ev => {
    if (ev && ev.target && ev.target.closest && ev.target.closest('.snd-toggle')) return;
    if (!want) return;
    if (!a.muted && !a.paused) return;
    a.muted = false;
    if (a.paused) tryPlay().catch(() => {}); else paint(true);
  };
  evs.forEach(e => addEventListener(e, unmute, { capture: true, passive: true }));
  btn.addEventListener('click', ev => {
    ev.stopPropagation(); ev.preventDefault();
    if (want) { want = false; sessionStorage.setItem(KEY, 'off'); a.pause(); paint(false); }
    else { want = true; sessionStorage.setItem(KEY, 'on'); a.muted = false; tryPlay().catch(() => paint(false)); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); else if (want) tryPlay().catch(() => {}); });
})();

/* signature bowls: scroll picks the still, each one slowly pushes in */
(function () {
  const sec = document.getElementById('signature'); if (!sec) return;
  const slides = [...sec.querySelectorAll('.sg-slide')], bar = document.getElementById('sgBar');
  let cur = -1, tick = false;
  const imgs = [...sec.querySelectorAll('img')];
  const warm = () => imgs.forEach(im => { im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); });
  addEventListener('load', () => setTimeout(warm, 600)); if (document.readyState === 'complete') setTimeout(warm, 600);
  new IntersectionObserver(es => { if (es[0].isIntersecting) warm(); }, { rootMargin: '1500px 0px' }).observe(sec);
  function upd() {
    const r = sec.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const n = slides.length, f = Math.min(n - 0.001, p * n), i = Math.floor(f), local = f - i;
    if (i !== cur) { slides.forEach((s, k) => { s.classList.remove('prev'); if (k === cur) s.classList.add('prev'); s.classList.toggle('on', k === i); }); if (cur >= 0) { const pv = slides[cur]; setTimeout(() => { if (cur !== +pv.dataset.i) pv.classList.remove('prev'); }, 260); } cur = i; }
    slides[i].querySelector('img').style.setProperty('--z', (1 + local * 0.14).toFixed(4));
    bar.style.width = (p * 100).toFixed(1) + '%';
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { upd(); tick = false; }); } }, { passive: true });
  addEventListener('resize', upd); upd();
})();

/* auto-scroll: slow steady scroll, tap or any touch/wheel/key stops it */
(function () {
  const b = document.createElement('button');
  b.id = 'ascr'; b.type = 'button';
  b.setAttribute('aria-label', 'Auto scroll'); b.setAttribute('aria-pressed', 'false');
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  b.innerHTML = PLAY;
  document.body.appendChild(b);
  let on = false, raf = 0, last = 0;
  const spd = () => Math.max(60, (document.body.scrollHeight - innerHeight) / 85);
  function tick(now) {
    if (!on) return;
    const dt = Math.min(.06, (now - last) / 1000 || .016); last = now;
    const max = document.body.scrollHeight - innerHeight;
    const y = scrollY + spd() * dt;
    if (y >= max - 1) { window.scrollTo(0, max); stop(); return; }
    window.scrollTo(0, y);
    raf = requestAnimationFrame(tick);
  }
  function start() { if (on) return; on = true; b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Stop auto scroll'); b.innerHTML = PAUSE; last = performance.now(); raf = requestAnimationFrame(tick); }
  function stop() { if (!on) return; on = false; b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Auto scroll'); b.innerHTML = PLAY; cancelAnimationFrame(raf); }
  b.addEventListener('click', e => { e.stopPropagation(); on ? stop() : start(); });
  addEventListener('wheel', stop, { passive: true });
  addEventListener('keydown', e => { if ([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) stop(); });
  addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#ascr')) stop(); }, true);
})();
