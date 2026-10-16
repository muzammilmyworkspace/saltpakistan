/* SALT Pakistan — motion and interactions */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const ease = 'expo.out';
  if (!window.gsap || !window.ScrollTrigger) { window.__rescue && window.__rescue(); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- headings into masked lines ---------- */
  $$('.h2').forEach((el) => { el.classList.add('split'); el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map((p) => `<span class="l"><span>${p.trim()}</span></span>`).join(''); });

  /* ---------- smooth scroll, nav ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) { lenis = new Lenis({ duration: 1.15, smoothWheel: true }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const go = (t) => (lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t === 0 ? scrollTo({ top: 0, behavior: 'smooth' }) : t.scrollIntoView({ behavior: 'smooth' }));
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const id = a.getAttribute('href'), t = id === '#top' ? 0 : $(id); if (t === null) return; e.preventDefault(); root.classList.remove('menu-open'); lenis && lenis.start(); go(t); }));
  $('.nav-menu').addEventListener('click', () => { root.classList.toggle('menu-open'); lenis && (root.classList.contains('menu-open') ? lenis.stop() : lenis.start()); });
  const nav = $('.nav');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => nav.classList.toggle('solid', s.scroll() > 30) });
  $$('.nav-links a').forEach((a) => { const t = $(a.getAttribute('href')); if (t) ScrollTrigger.create({ trigger: t, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => a.classList.toggle('on', s.isActive) }); });
  $('.to-top').addEventListener('click', () => go(0));

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduced) $$('.magnetic').forEach((m) => {
    m.addEventListener('mousemove', (e) => { const r = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.6, ease: 'power3' }); });
    m.addEventListener('mouseleave', () => gsap.to(m, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.4)' }));
  });

  /* ---------- salt grains: one physics helper used by loader, clicks and the story pile ---------- */
  function grains(canvas, opts = {}) {
    const cx = canvas.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0, P = [], running = false;
    const heights = []; const COLS = 240;
    const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); heights.length = 0; for (let i = 0; i < COLS; i++) heights.push(0); };
    size(); addEventListener('resize', size);
    const pile = opts.pile;
    const tick = () => {
      cx.clearRect(0, 0, W, H);
      if (pile) {
        cx.fillStyle = '#e8e2d6'; cx.strokeStyle = '#0d0d0d'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, H);
        for (let i = 0; i < COLS; i++) cx.lineTo((i / (COLS - 1)) * W, H - heights[i]);
        cx.lineTo(W, H); cx.closePath(); cx.fill(); cx.stroke();
      }
      P = P.filter((p) => {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
        if (pile) {
          const ci = Math.max(0, Math.min(COLS - 1, Math.round((p.x / W) * (COLS - 1))));
          if (p.y >= H - heights[ci]) {
            heights[ci] += 0.5;
            for (let pass = 0; pass < 2; pass++) for (let k = Math.max(1, ci - 30); k < Math.min(COLS, ci + 30); k++) { const d = heights[k] - heights[k - 1]; if (Math.abs(d) > 1.1) { const m = d * 0.25; heights[k] -= m; heights[k - 1] += m; } }
            return false;
          }
        } else if (p.y > H + 20 || p.life <= 0) return false;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.strokeStyle = '#0d0d0d'; cx.lineWidth = 1;
        cx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); cx.strokeRect(-p.s / 2, -p.s / 2, p.s, p.s); cx.restore();
        return true;
      });
      if (!P.length && !pile) { running = false; gsap.ticker.remove(tick); cx.clearRect(0, 0, W, H); }
    };
    const start = () => { if (!running) { running = true; gsap.ticker.add(tick); } };
    return {
      burst(x, y, n = 40, spread = 6, up = 4) {
        for (let i = 0; i < n; i++) P.push({ x, y, vx: (Math.random() - 0.5) * spread, vy: -Math.random() * up, s: 2.5 + Math.random() * 3.5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 260, c: Math.random() < 0.15 ? '#ff5e13' : '#ffffff' });
        start();
      },
      pour(x, y, n = 3) { for (let i = 0; i < n; i++) P.push({ x: x + (Math.random() - 0.5) * 50, y, vx: (Math.random() - 0.5) * 1.6, vy: Math.random() * 2, s: 2.5 + Math.random() * 3, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 600, c: '#ffffff' }); start(); },
      fill(frac) { const target = frac * H * 0.42, cx0 = opts.center || 0.25; for (let i = 0; i < COLS; i++) { const d = (i / (COLS - 1) - cx0) * 2.4, shape = Math.exp(-d * d * 2.2); heights[i] = Math.max(0, target * shape); } start(); },
      reset() { for (let i = 0; i < COLS; i++) heights[i] = 0; P = []; },
      get count() { return heights.reduce((a, b) => a + b, 0); },
    };
  }

  /* ---------- click anywhere: a pinch of salt ---------- */
  const sprinkle = grains($('.sprinkle'));
  let clicks = 0;
  addEventListener('pointerdown', (e) => {
    if (reduced || e.target.closest('a, button, input, textarea')) return;
    sprinkle.burst(e.clientX, e.clientY, 34, 7, 6);
    if (++clicks === 1) gsap.to('.bubble', { scale: 0, duration: 0.3 });
  });

  /* ---------- hero: wave + surfing mascot ---------- */
  const W1 = $('.wv1'), W2 = $('.wv2'), W3 = $('.wv3');
  const wave = (t, amp, len, off, y) => { let d = `M0 ${y}`; for (let x = 0; x <= 1600; x += 20) d += ` L${x} ${(y + Math.sin(x / len + t + off) * amp + Math.sin(x / (len * 0.47) + t * 1.6) * amp * 0.35).toFixed(1)}`; return d; };
  const rider = $('.rider'), mascot = $('.mascot');
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (fine) addEventListener('mousemove', (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });
  let heroVisible = true;
  new IntersectionObserver(([en]) => (heroVisible = en.isIntersecting)).observe($('.hero'));
  gsap.ticker.add((time) => {
    if (!heroVisible || reduced) return;
    const t = time * 1.6;
    W1.setAttribute('d', wave(t, 22, 140, 0, 200)); W2.setAttribute('d', wave(t * 0.8, 16, 110, 1.4, 228)); W3.setAttribute('d', wave(t * 1.2, 10, 90, 2.2, 252));
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    const bob = Math.sin(t) * 10, tilt = Math.sin(t * 0.9) * 5 + mx * 14;
    rider.style.transform = `translateX(calc(-50% + ${mx * 90}px)) translateY(${bob + my * 20}px)`;
    mascot.style.transform = `rotate(${tilt}deg)`;
  });

  /* ---------- menu data (truck board) ---------- */
  const I = {
    burger: '<svg viewBox="0 0 64 64"><path d="M10 28c0-11 10-18 22-18s22 7 22 18z"/><path class="o" d="M8 34h48"/><path d="M10 40h44M12 46c0 5 9 8 20 8s20-3 20-8z"/><path class="o" d="M22 18h1M32 15h1M41 19h1"/></svg>',
    stack: '<svg viewBox="0 0 64 64"><path d="M12 22c0-8 9-13 20-13s20 5 20 13z"/><path class="o" d="M10 28h44M10 40h44"/><path d="M12 34h40M12 46c0 4 9 7 20 7s20-3 20-7z"/></svg>',
    chicken: '<svg viewBox="0 0 64 64"><path d="M20 44c-8-6-8-20 2-26 10-6 24-2 26 10 2 10-6 18-16 18"/><path class="o" d="M30 46l-8 10M26 52l-6-2"/><path d="M26 26l2 2M34 22l2 2M38 30l2 2"/></svg>',
    slider: '<svg viewBox="0 0 64 64"><path d="M6 32c0-7 6-11 12-11s12 4 12 11z"/><path class="o" d="M5 36h26"/><path d="M6 40c0 4 5 6 12 6s12-2 12-6z"/><path d="M34 32c0-7 6-11 12-11s12 4 12 11z"/><path class="o" d="M33 36h26"/><path d="M34 40c0 4 5 6 12 6s12-2 12-6z"/></svg>',
    shake: '<svg viewBox="0 0 64 64"><path d="M20 22h24l-4 34H24z"/><path d="M18 22c0-6 6-10 14-10s14 4 14 10"/><path class="o" d="M36 12l6-8"/><path class="o" d="M24 34h16"/></svg>',
    cup: '<svg viewBox="0 0 64 64"><path d="M14 24h32v14c0 9-7 16-16 16s-16-7-16-16z"/><path d="M46 28h4c4 0 6 3 6 6s-2 6-6 6h-5"/><path class="o" d="M24 8c-2 4 2 6 0 10M32 8c-2 4 2 6 0 10"/></svg>',
  };
  const MENU = {
    beef: [['Original', 'Our classic beef burger, the one that started it all.', 'burger'], ['Signature', 'The SALT signature: the house favourite.', 'stack'], ['Hook', 'A beef burger built to hook you in.', 'burger'], ['Brisket', 'Slow-cooked brisket, stacked high.', 'stack']],
    chicken: [['Chicken Cheetos', 'Crunchy-coated fried chicken. Yes, that crunch.', 'chicken'], ['Pine Chicken', 'One of our signature chicken burgers.', 'chicken'], ['Crispy Chicken', 'Golden, crunchy and simply done right.', 'chicken']],
    sliders: [['Wagyu Sliders', 'Mini burgers of grilled premium Wagyu beef.', 'slider'], ['Chicken Sliders', 'Little deep-fried chicken burgers.', 'slider']],
    shakes: [['Lotus Shake', 'The cult favourite, blended with Lotus biscuits.', 'shake'], ['Shakes & more', 'Thick, cold and very SALT. See the full list online.', 'shake']],
    coffee: [['Hot coffee', 'Italian-roasted beans, made on proper machines.', 'cup'], ['Iced coffee', 'Any coffee, any time, cold.', 'cup'], ['Coffee card', 'From PKR 2,500 for 5 coffees. Scroll down.', 'cup']],
  };
  const items = $('.items');
  const showTab = (k) => {
    $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === k));
    items.innerHTML = MENU[k].map(([n, d, ic]) => `<div class="it">${I[ic]}<div><h4>${n}</h4><p>${d}</p></div></div>`).join('');
    if (!reduced) gsap.from($$('.it', items), { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.06, ease });
  };
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.t)));
  showTab('beef');

  /* ---------- coffee card punch holes ---------- */
  $$('.cc').forEach((c) => {
    const n = +c.dataset.holes, box = $('.holes', c);
    box.innerHTML = Array.from({ length: n }, () => '<i></i>').join('');
    const holes = $$('i', box);
    let timer;
    c.addEventListener('mouseenter', () => { let k = 0; clearInterval(timer); timer = setInterval(() => { if (k >= holes.length) return clearInterval(timer); holes[k++].classList.add('p'); }, 600 / n + 20); });
    c.addEventListener('mouseleave', () => { clearInterval(timer); holes.forEach((h) => h.classList.remove('p')); });
  });

  /* ---------- scroll choreography ---------- */
  function motion() {
    if (reduced) return;
    $$('.h2').forEach((h) => gsap.from($$('.l > span', h), { yPercent: 110, duration: 1.3, ease, stagger: 0.1, scrollTrigger: { trigger: h, start: 'top 86%' } }));
    $$('.kick').forEach((k) => gsap.from(k, { y: 16, autoAlpha: 0, duration: 1, ease, scrollTrigger: { trigger: k, start: 'top 90%' } }));
    [['.val', '.values'], ['.cc', '.cards'], ['.fm', '.fam'], ['.spot', '.spots']].forEach(([a, t]) => gsap.from(a, { y: 80, rotate: (i) => (i % 2 ? 3 : -3), autoAlpha: 0, duration: 1.2, ease, stagger: 0.1, scrollTrigger: { trigger: t, start: 'top 82%' } }));
    gsap.to('.hero-h', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // the truck window opens and the menu board slides out
    ScrollTrigger.matchMedia({ '(min-width: 901px)': () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.truck', start: 'top 70%', toggleActions: 'play none none reverse' } })
        .from('.truck-art', { x: -120, autoAlpha: 0, duration: 1.2, ease })
        .to('.shutter', { scaleY: 0, duration: 0.8, ease: 'power3.inOut' }, '+=0.1')
        .to('.board', { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.4)' }, '-=0.2');
      return () => tl.scrollTrigger && tl.scrollTrigger.kill();
    } });

    // the story: the shaker pours, the pile grows, lines light up
    const pile = grains($('.pile'), { pile: true });
    const lines = $$('.pln'), count = $('.pc-n'), shaker = $('.pinch-shaker');
    ScrollTrigger.matchMedia({ '(min-width: 901px)': () => {
      let last = 0;
      const st = ScrollTrigger.create({ trigger: '.pinch', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => {
        const p = s.progress;
        lines.forEach((l, i) => l.classList.toggle('on', p > 0.12 + i * 0.25));
        gsap.set(shaker, { rotate: Math.sin(p * 40) * 14, y: Math.sin(p * 80) * 6 });
        pile.fill(p);
        if (s.direction > 0 && p > last) { const r = shaker.getBoundingClientRect(); pile.pour(r.left + r.width * 0.32, r.bottom - 40, 10); }
        last = p;
        count.textContent = Math.round(p * 2005 * 100).toLocaleString('en-US');
      } });
      return () => st.kill();
    } });

    // the event truck drives in
    gsap.fromTo('.drive', { xPercent: -130 }, { xPercent: 20, ease: 'none', scrollTrigger: { trigger: '.events', start: 'top 85%', end: 'center 45%', scrub: 0.8 } });
    gsap.to('.drive', { y: -3, duration: 0.18, repeat: -1, yoyo: true, ease: 'sine.inOut' });

    // footer mascot waves
    gsap.fromTo('.foot-mascot img', { rotate: -10 }, { rotate: 10, duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.from('.foot-cta h2', { yPercent: 40, autoAlpha: 0, duration: 1.4, ease, scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
    buddy();
  }


  /* ---------- buddy: the mascot follows you down the page ---------- */
  function buddy() {
    const el = $('.buddy'), inner = $('.buddy-in'), say = $('.buddy-say');
    const mob = () => innerWidth < 900;
    // where the buddy sits in each section (fractions of the viewport) and what it says
    const SPOTS = [
      { sel: '.menu', x: .1, y: .62, r: -10, line: 'Window’s open. Pick your pinch!', big: true },
      { sel: '.values', x: .9, y: .32, r: 12, line: 'Little things. Big flavour.' },
      { sel: '.coffee', x: .08, y: .3, r: -8, line: 'Coffee? Any time.', big: true },
      { sel: '.family', x: .9, y: .72, r: 10, line: 'Welcome to the family!' },
      { sel: '.events', x: .5, y: .26, r: 0, line: 'Party? We bring the truck!', big: true },
      { sel: '.visit', x: .1, y: .7, r: -12, line: 'Three spots in Lahore.' },
      { sel: '.foot', x: .82, y: .2, r: 8, line: 'Hungry yet? Order now!', big: true },
    ];
    let cur = { x: innerWidth * .86, y: innerHeight * .7 }, home = { ...cur }, busy = false, shown = false, sayTimer, pending = null;
    const W = () => el.offsetWidth, H = () => el.offsetHeight;
    gsap.set(el, { x: cur.x - 65, y: cur.y - 62 });
    const talk = (text, ms = 2600) => {
      say.textContent = text; clearTimeout(sayTimer);
      const bx = gsap.getProperty(el, 'x'); el.classList.toggle('say-l', bx < 140); el.classList.toggle('say-r', bx > innerWidth - 270);
      gsap.to(say, { scale: 1, duration: .5, ease: 'back.out(2.2)' });
      sayTimer = setTimeout(() => gsap.to(say, { scale: 0, duration: .3 }), ms);
    };
    const capPoint = () => { const r = inner.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .15]; };
    // hop along an arc to a new spot
    const hopTo = (x, y, r) => {
      const fx = x - W() / 2, fy = y - H() / 2, sx = gsap.getProperty(el, 'x'), sy = gsap.getProperty(el, 'y');
      const peak = Math.min(sy, fy) - 120, o = { t: 0 };
      home = { x, y };
      return gsap.to(o, { t: 1, duration: .9, ease: 'power1.inOut', onUpdate: () => {
        const t = o.t, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
        gsap.set(el, { x: a * sx + b * (sx + fx) / 2 + c * fx, y: a * sy + b * peak + c * fy });
      }, onStart: () => gsap.fromTo(inner, { rotate: 0 }, { rotate: (x < innerWidth / 2 ? -1 : 1) * 360 + r, duration: .9, ease: 'power2.inOut' }) });
    };
    // the big moment: grow, flip upside down and sprinkle salt
    const sprinkleShow = (line) => {
      busy = true; el.classList.add('big');
      const tl = gsap.timeline({ onComplete: () => { busy = false; el.classList.remove('big'); if (pending) { const p = pending; pending = null; go(p); } } });
      tl.to(inner, { scale: mob() ? 1.5 : 1.9, rotate: 0, duration: .5, ease: 'back.out(2)' })
        .add(() => talk(line, 2600))
        .to(inner, { rotate: 165, duration: .45, ease: 'power2.inOut' }, '+=.5')
        .to(inner, { rotate: 178, x: 6, duration: .08, repeat: 9, yoyo: true, ease: 'none', onRepeat: () => { const [px, py] = capPoint(); sprinkle.burst(px, py + 10, 22, 5, -1); } })
        .to(inner, { rotate: 0, x: 0, duration: .5, ease: 'back.out(2)' })
        .to(inner, { scale: 1, duration: .5, ease: 'power2.inOut' }, '+=.6');
    };
    const go = (s) => {
      if (busy) { pending = s; return; }
      const x = innerWidth * (mob() ? (s.x < .5 ? .14 : .86) : s.x), y = innerHeight * (mob() ? .78 : s.y);
      hopTo(x, y, s.r).then(() => { if (s.big) sprinkleShow(s.line); else talk(s.line); });
    };
    // visible only between the hero and the story's own shaker, and after the story
    const setShown = (v) => { if (v === shown) return; shown = v; gsap.to(el, { autoAlpha: v ? 1 : 0, scale: v ? 1 : .4, duration: .45, ease: v ? 'back.out(2)' : 'power2.in' }); };
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom 60%', end: 'max', onToggle: (st) => setShown(st.isActive) });
    ScrollTrigger.create({ trigger: '.pinch', start: 'top 60%', end: 'bottom 40%', onToggle: (st) => setShown(!st.isActive && scrollY > innerHeight * .4) });
    SPOTS.forEach((s, i) => { const t = $(s.sel); if (t) ScrollTrigger.create({ trigger: t, start: 'top 55%', onEnter: () => go(s), onEnterBack: () => go(s) }); });
    // sway with scroll speed, idle bob
    let vel = 0;
    if (lenis) lenis.on('scroll', (e) => (vel = e.velocity || 0));
    gsap.ticker.add((time) => {
      if (busy || !shown) return;
      const lean = Math.max(-25, Math.min(25, vel * 1.4));
      gsap.set(inner, { rotate: lean + Math.sin(time * 2.2) * 4, y: Math.sin(time * 3) * 5 });
      vel *= .9;
    });
    // click / tap: a pinch on demand
    const LINES = ['A little pinch!', 'Enjoy the little things!', 'Wagyu, anyone?', 'Lotus shake o’clock.', 'Salt makes it better.'];
    let li = 0;
    inner.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (busy) return; const [px, py] = capPoint(); sprinkle.burst(px, py, 40, 8, 5); gsap.fromTo(inner, { scale: .85 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' }); talk(LINES[li++ % LINES.length], 1800); });
    addEventListener('resize', () => gsap.set(el, { x: home.x - W() / 2, y: home.y - H() / 2 }));
  }

  /* ---------- loader: shake, sprinkle, SALT ---------- */
  const heroIn = () => {
    root.style.overflow = ''; lenis && lenis.start();
    if (reduced) return;
    gsap.timeline({ defaults: { ease } })
      .from('.hl > span', { yPercent: 115, duration: 1.4, stagger: 0.12 }, 0)
      .from('.hero-h em', { scale: 0, rotate: -40, duration: 1, ease: 'back.out(3)' }, 0.6)
      .from('.rider', { y: 200, autoAlpha: 0, duration: 1.4, ease: 'back.out(1.4)' }, 0.3)
      .from('.wave', { autoAlpha: 0, duration: 1 }, 0.3)
      .from('.hero-row > *, .hero-stamp', { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.1 }, 0.6)
      .from('.nav', { y: -30, autoAlpha: 0, duration: 1, clearProps: 'transform,opacity,visibility' }, 0.2)
      .to('.bubble', { scale: 1, duration: 0.6, ease: 'back.out(2)' }, 1.8)
      .to('.bubble', { scale: 0, duration: 0.4 }, 7);
  };
  const ready = Promise.race([Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]), new Promise((r) => setTimeout(r, 4000))]);
  const loader = $('.loader');
  const dropLoader = () => { if (loader && loader.isConnected) loader.remove(); };
  root.style.overflow = 'hidden'; lenis && lenis.stop();
  if (reduced) { ready.then(() => { dropLoader(); motion(); heroIn(); }); return; }
  const ldGrains = grains($('.ld-grains'));
  const lm = $('.ld-mascot');
  gsap.timeline()
    .from(lm, { y: -300, rotate: -30, duration: 0.9, ease: 'back.out(1.6)' })
    .to(lm, { rotate: 160, duration: 0.5, ease: 'power2.inOut' })
    .to(lm, { rotate: 175, x: 10, duration: 0.09, repeat: 7, yoyo: true, ease: 'none', onRepeat: () => { const r = lm.getBoundingClientRect(); ldGrains.burst(r.left + r.width * 0.5, r.top + r.height * 0.85, 26, 4, -2); } })
    .to(lm, { rotate: 0, duration: 0.6, ease: 'back.out(2)' })
    .to('.ld-word span', { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: 'back.out(2)' }, '-=0.5')
    .to('.ld-sub', { opacity: 1, duration: 0.4 }, '-=0.3');
  Promise.all([ready, new Promise((r) => setTimeout(r, 2900))]).then(() => {
    motion();
    gsap.timeline()
      .to('.ld-word span, .ld-sub', { y: -30, opacity: 0, duration: 0.4, stagger: 0.03, ease: 'power2.in' })
      .to(lm, { scale: 0.4, y: -200, opacity: 0, duration: 0.5, ease: 'power3.in' }, 0)
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 0.3)
      .add(heroIn, 0.6)
      .add(() => { dropLoader(); ScrollTrigger.refresh(); });
  });
  gsap.set(loader, { clipPath: 'inset(0 0 0% 0)' });
  addEventListener('load', () => setTimeout(() => ScrollTrigger.refresh(), 300));
})();
