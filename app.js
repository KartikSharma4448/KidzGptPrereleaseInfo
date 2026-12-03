(function () {
  'use strict';

  const html = document.documentElement;
  const header = document.getElementById('site-header');
  const themeBtn = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  function syncThemeUI() {
    const isDark = html.classList.contains('dark');
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(isDark));
    if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#070913' : '#FAFBFD');
  }

  /* Theme toggle (Light mode default) */
  try {
    const saved = localStorage.getItem('kidzgpt-color-mode');
    if (saved === 'dark') html.classList.add('dark');
    else html.classList.remove('dark');
  } catch (_) {}
  syncThemeUI();

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      html.classList.toggle('dark');
      try { localStorage.setItem('kidzgpt-color-mode', html.classList.contains('dark') ? 'dark' : 'light'); } catch (_) {}
      syncThemeUI();
      if (activeStage === '3d') draw3D(false);
      drawGrapher();
      redrawSB();
    });
  }

  /* Navbar scroll + mobile drawer + scrollspy */
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 16);
  }, { passive: true });

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.mobile-nav-link').forEach((l) => l.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }));
  }

  const navLinks = document.querySelectorAll('.nav-link');
  const sections = ['vision', 'experiences', 'ai', 'curriculum', 'classroom', 'faq'].map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      const top = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!top) return;
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + top.target.id));
    }, { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4] });
    sections.forEach((s) => spy.observe(s));
  }

  /* Hero Stage Tabs */
  let activeStage = 'eco';
  const stageTabs = document.querySelectorAll('.stage-tab');
  const stagePanels = {
    eco: document.getElementById('stage-eco'),
    '3d': document.getElementById('stage-3d'),
    grapher: document.getElementById('stage-grapher')
  };

  function setStageTab(name) {
    if (!stagePanels[name]) return;
    activeStage = name;
    stageTabs.forEach((b) => {
      const active = b.getAttribute('data-stage-tab') === name;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    Object.keys(stagePanels).forEach((k) => stagePanels[k].classList.toggle('is-active', k === name));
    if (name === '3d') { resize3D(); draw3D(false); start3D(); }
    if (name === 'grapher') { resizeGrapher(); drawGrapher(); }
  }
  stageTabs.forEach((b) => b.addEventListener('click', () => setStageTab(b.getAttribute('data-stage-tab'))));

  /* Hero Ecosystem Hotspots */
  const ecoMap = {
    journey: { title: '01 · 12-Step Chapter Journey', desc: 'Guided progression from chapter story to 3D lab, quiz, and AI doubt solving.', anchor: '#flow', tab: null },
    labs: { title: '02 · Interactive 3D Virtual Labs', desc: 'Simulated optics prisms and chemistry benches with live parameter readouts.', anchor: '#virtual-lab-spotlight', tab: null },
    cell: { title: '03 · 3D Spatial Models', desc: 'Rotate 3D atomic orbitals and biological structures 360° directly in the browser.', anchor: null, tab: '3d' },
    tutor: { title: '04 · Socratic AI Tutor', desc: 'Curriculum-grounded step-by-step explanations calibrated by class & board.', anchor: '#ai', tab: null }
  };
  let curEco = ecoMap.journey;
  document.querySelectorAll('[data-eco]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-eco');
      curEco = ecoMap[k];
      document.getElementById('eco-title').textContent = curEco.title;
      document.getElementById('eco-desc').textContent = curEco.desc;
      document.querySelectorAll('[data-eco]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-eco') === k));
    });
  });
  document.getElementById('eco-jump').addEventListener('click', () => {
    if (curEco.tab) setStageTab(curEco.tab);
    else if (curEco.anchor) document.querySelector(curEco.anchor).scrollIntoView({ behavior: 'smooth' });
  });

  /* 3D Atomic Explorer */
  const c3d = document.getElementById('canvas-3d-explorer');
  const ctx3d = c3d.getContext('2d');
  let yaw = 0.35, pitch = 0.38, t3d = 0, drag3d = false, lx = 0, ly = 0, spd = 1.0, rafId = null;
  document.getElementById('slider-speed').addEventListener('input', (e) => { spd = parseFloat(e.target.value); });
  ['toggle-nucleus', 'toggle-shells', 'toggle-electrons'].forEach((id) => document.getElementById(id).addEventListener('change', () => draw3D(false)));

  function resize3D() {
    const r = c3d.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    c3d.width = Math.max(1, Math.floor(r.width * dpr));
    c3d.height = Math.max(1, Math.floor(r.height * dpr));
    ctx3d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function proj(x, y, z, cx, cy, s) {
    const x1 = x * Math.cos(yaw) - z * Math.sin(yaw);
    const z1 = x * Math.sin(yaw) + z * Math.cos(yaw);
    const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
    const f = 420 / (420 + z2 + 120);
    return { x: cx + x1 * s * f, y: cy + y2 * s * f, z: z2, s: f };
  }
  function draw3D(step) {
    const r = c3d.parentElement.getBoundingClientRect();
    const w = r.width, h = r.height;
    if (!w || !h) return;
    const isDark = html.classList.contains('dark');
    ctx3d.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, bs = Math.min(w, h) * 0.31;
    if (step) { t3d += 0.015 * spd; if (!drag3d) yaw += 0.0025 * spd; }
    document.getElementById('readout-rotation').textContent = `Yaw: ${((Math.round(yaw * 180 / Math.PI) % 360) + 360) % 360}\u00B0`;
    const shells = [
      { r: 0.62, tx: 0.32, n: 2, sp: 1.5, col: isDark ? 'rgba(129,140,248,.6)' : 'rgba(79,70,229,.55)' },
      { r: 1.04, tx: -0.55, n: 4, sp: 0.9, col: isDark ? 'rgba(34,211,238,.6)' : 'rgba(8,145,178,.55)' }
    ];
    const q = [];
    shells.forEach((sh) => {
      if (document.getElementById('toggle-shells').checked) {
        ctx3d.beginPath(); ctx3d.strokeStyle = sh.col; ctx3d.lineWidth = 1.4;
        for (let i = 0; i <= 72; i++) {
          const a = i / 72 * Math.PI * 2;
          const p = proj(Math.cos(a) * sh.r, Math.sin(a) * sh.r * Math.sin(sh.tx), Math.sin(a) * sh.r * Math.cos(sh.tx), cx, cy, bs);
          if (i === 0) ctx3d.moveTo(p.x, p.y); else ctx3d.lineTo(p.x, p.y);
        }
        ctx3d.stroke();
      }
      if (document.getElementById('toggle-electrons').checked) {
        for (let e = 0; e < sh.n; e++) {
          const a = t3d * sh.sp + e * Math.PI * 2 / sh.n;
          const p = proj(Math.cos(a) * sh.r, Math.sin(a) * sh.r * Math.sin(sh.tx), Math.sin(a) * sh.r * Math.cos(sh.tx), cx, cy, bs);
          q.push({ t: 'e', p, z: p.z });
        }
      }
    });
    if (document.getElementById('toggle-nucleus').checked) {
      [[0.08,0.05,0.04,'#6366F1'],[-0.08,-0.04,0.06,'#F59E0B'],[0.04,-0.08,-0.05,'#6366F1'],[-0.05,0.08,-0.04,'#F59E0B']].forEach(([nx,ny,nz,col]) => {
        const p = proj(nx, ny, nz, cx, cy, bs);
        q.push({ t: 'n', p, col, z: p.z });
      });
    }
    q.sort((a, b) => b.z - a.z).forEach((it) => {
      ctx3d.beginPath();
      ctx3d.arc(it.p.x, it.p.y, (it.t === 'n' ? 8 : 5.5) * it.p.s, 0, Math.PI * 2);
      ctx3d.fillStyle = it.t === 'n' ? it.col : (isDark ? '#22D3EE' : '#0891B2');
      ctx3d.fill();
    });
  }
  function tick3D() { if (activeStage !== '3d') { rafId = null; return; } draw3D(true); rafId = requestAnimationFrame(tick3D); }
  function start3D() { if (!rafId) rafId = requestAnimationFrame(tick3D); }
  c3d.addEventListener('mousedown', (e) => { drag3d = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('mousemove', (e) => { if (!drag3d) return; yaw += (e.clientX - lx) * 0.01; pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.clientY - ly) * 0.01)); lx = e.clientX; ly = e.clientY; });
  window.addEventListener('mouseup', () => { drag3d = false; });

  /* Live Grapher */
  const cg = document.getElementById('canvas-grapher');
  const ctxg = cg.getContext('2d');
  let fn = 'sin';
  document.querySelectorAll('.fn-btn').forEach((b) => b.addEventListener('click', () => {
    fn = b.getAttribute('data-fn');
    document.querySelectorAll('.fn-btn').forEach((x) => x.classList.toggle('is-active', x === b));
    document.getElementById('wrap-b').style.display = fn === 'sin' ? 'inline-block' : 'none';
    drawGrapher();
  }));
  ['param-a', 'param-b', 'param-c'].forEach((id) => document.getElementById(id).addEventListener('input', drawGrapher));

  function resizeGrapher() {
    const r = cg.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    cg.width = Math.max(1, Math.floor(r.width * dpr));
    cg.height = Math.max(1, Math.floor(r.height * dpr));
    ctxg.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawGrapher() {
    const r = cg.parentElement.getBoundingClientRect();
    const w = r.width, h = r.height;
    if (!w || !h) return;
    const isDark = html.classList.contains('dark');
    const a = parseFloat(document.getElementById('param-a').value);
    const b = parseFloat(document.getElementById('param-b').value);
    const c = parseFloat(document.getElementById('param-c').value);
    const s = c >= 0 ? '+' : '-';
    document.getElementById('graph-eq').textContent = fn === 'sin' ? `y = ${a.toFixed(1)} \u00B7 sin(${b.toFixed(1)}x) ${s} ${Math.abs(c).toFixed(1)}` : fn === 'quad' ? `y = ${a.toFixed(1)}x\u00B2 ${s} ${Math.abs(c).toFixed(1)}` : `y = ${(a * 0.5).toFixed(1)}x\u00B3 - 2x ${s} ${Math.abs(c).toFixed(1)}`;
    ctxg.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, sx = w / 12, sy = h / 8;
    ctxg.strokeStyle = isDark ? 'rgba(148,163,184,.12)' : 'rgba(15,23,42,.08)';
    for (let gx = -6; gx <= 6; gx++) { ctxg.beginPath(); ctxg.moveTo(cx + gx * sx, 0); ctxg.lineTo(cx + gx * sx, h); ctxg.stroke(); }
    for (let gy = -4; gy <= 4; gy++) { ctxg.beginPath(); ctxg.moveTo(0, cy - gy * sy); ctxg.lineTo(w, cy - gy * sy); ctxg.stroke(); }
    ctxg.strokeStyle = isDark ? 'rgba(148,163,184,.45)' : 'rgba(15,23,42,.35)';
    ctxg.beginPath(); ctxg.moveTo(0, cy); ctxg.lineTo(w, cy); ctxg.moveTo(cx, 0); ctxg.lineTo(cx, h); ctxg.stroke();
    ctxg.strokeStyle = '#3B82F6'; ctxg.lineWidth = 2.5; ctxg.beginPath();
    let pen = false;
    for (let px = 0; px <= w; px += 2) {
      const x = (px - cx) / sx;
      const y = fn === 'sin' ? a * Math.sin(b * x) + c : fn === 'quad' ? a * x * x + c : (a * 0.5) * x * x * x - 2 * x + c;
      const py = cy - y * sy;
      if (py < -h || py > h * 2) { pen = false; continue; }
      if (!pen) { ctxg.moveTo(px, py); pen = true; } else ctxg.lineTo(px, py);
    }
    ctxg.stroke();
  }

  /* Water Cycle + pH + Virtual Lab Spotlight */
  const wcText = { evap: 'Solar heat converts surface water into rising vapor molecules.', cond: 'Cooling vapor forms droplets high in the atmosphere, creating clouds.', prec: 'Heavy water droplets fall back to Earth as rain.' };
  document.querySelectorAll('.wc-btn').forEach((b) => b.addEventListener('click', () => {
    document.getElementById('wc-desc').textContent = wcText[b.getAttribute('data-wc')];
    document.querySelectorAll('.wc-btn').forEach((x) => x.classList.toggle('is-active', x === b));
  }));
  document.getElementById('ph-slider').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    document.getElementById('ph-readout').textContent = `pH ${v.toFixed(1)} \u00B7 ${v < 6.5 ? 'Acidic' : v <= 7.5 ? 'Neutral' : 'Alkaline'}`;
  });
  const labData = {
    flask: { badge: 'Chemistry · Digital Titration', title: 'pH & Acid-Base Reaction Bench', desc: 'Vary molarity and indicator sensitivity in a safe simulated beaker.', readout: 'Observed Variable: pH 7.2 · Neutral Equilibrium' },
    prism: { badge: 'Ray Optics · Refraction Lab', title: 'Crystal Prism & Snell\'s Law', desc: 'Inspect how refractive index bends incident rays toward the normal.', readout: 'Observed Variable: Refractive Index n = 1.52' },
    spectrum: { badge: 'Wave Optics · Dispersion', title: 'Wavelength Spectrum Separation', desc: 'Observe angular dispersion across violet, cyan, and amber wavelengths.', readout: 'Observed Variable: Dispersion Range 420–590 nm' }
  };
  document.querySelectorAll('[data-lab]').forEach((b) => b.addEventListener('click', () => {
    const k = b.getAttribute('data-lab');
    const d = labData[k];
    document.getElementById('lab-badge').textContent = d.badge;
    document.getElementById('lab-title').textContent = d.title;
    document.getElementById('lab-desc').textContent = d.desc;
    document.getElementById('lab-readout').textContent = d.readout;
    document.querySelectorAll('[data-lab]').forEach((x) => x.classList.toggle('is-active', x.getAttribute('data-lab') === k));
  }));

  /* AI Tutor */
  const tutorData = {
    c4: { badge: 'CLASS 4 CBSE · FOUNDATIONAL VISUAL EXPLANATION', text: 'Light slows down when entering water from air—making a pencil look bent at the surface.', cue: 'Visual Cue: 2D Glass-of-Water Slider + Audio Narration' },
    c10: { badge: 'CLASS 10 IB · QUANTITATIVE RAY OPTICS', text: 'Refraction follows Snell\'s Law: n1·sin(θ1) = n2·sin(θ2), bending toward the normal in denser media.', cue: 'Visual Cue: 3D Virtual Optics Bench' },
    c12: { badge: 'CLASS 12 CBSE · WAVEFRONT & REFRACTIVE INDEX', text: 'By Huygens\' Wave Theory, secondary wavelets travel slower in denser media so sin(i)/sin(r) = v1/v2 = n21.', cue: 'Visual Cue: 3D Wavefront Propagation Model' }
  };
  function setTutor(lv) {
    const d = tutorData[lv];
    document.getElementById('tutor-badge').textContent = d.badge;
    document.getElementById('tutor-text').textContent = d.text;
    document.getElementById('tutor-cue').textContent = d.cue;
    document.querySelectorAll('.tutor-btn').forEach((x) => x.classList.toggle('is-active', x.getAttribute('data-tutor') === lv));
  }
  document.querySelectorAll('.tutor-btn').forEach((b) => b.addEventListener('click', () => setTutor(b.getAttribute('data-tutor'))));
  setTutor('c4');
  document.querySelectorAll('.quiz-opt').forEach((b) => b.addEventListener('click', () => {
    const fb = document.getElementById('tutor-feedback');
    const ok = b.getAttribute('data-choice') === 'ok';
    fb.classList.remove('hidden');
    fb.style.color = ok ? '#10B981' : '#F59E0B';
    fb.textContent = ok ? 'Correct! Light slows down in denser glass and bends toward the normal.' : 'Not quite—light bends toward the normal when entering a denser medium.';
  }));

  /* 5-Group Class Matrix */
  const bands = {
    '1': { col: '#F59E0B', v: 'Everyday words with audio narration.', s: 'Illustrated guided stories.', d: 'Clickable 2D/3D objects.', q: 'Visual matching checks.', ex: 'Water Cycle: Tap sun & clouds.' },
    '2': { col: '#F97316', v: 'Structured foundational terms.', s: 'Multi-scene animated chapters.', d: 'Labeled 3D zoom models.', q: 'Logic missions & quizzes.', ex: 'Water Cycle: Evaporation & rain.' },
    '3': { col: '#06B6D4', v: 'Middle-school academic terms.', s: 'Chapter visual journeys.', d: 'Layer 3D & virtual labs.', q: 'Adaptive gap detection.', ex: 'Optics: Measure reflection.' },
    '4': { col: '#4F46E5', v: 'Board-level laws & formulas.', s: 'Multi-step chapter breakdowns.', d: 'Parameterized 3D & lab data.', q: 'Board diagnostic tests.', ex: 'Verify Snell\'s Law curves.' },
    '5': { col: '#7C3AED', v: 'Pre-university derivations.', s: 'Abstract conceptual synthesis.', d: 'Precision wave & calculus sims.', q: 'Multi-step analytical sets.', ex: 'Simulate wave interference.' }
  };
  function setBand(id) {
    const d = bands[id];
    document.getElementById('m-vocab').textContent = d.v;
    document.getElementById('m-story').textContent = d.s;
    document.getElementById('m-3d').textContent = d.d;
    document.getElementById('m-quiz').textContent = d.q;
    document.getElementById('m-sample').textContent = d.ex;
    document.getElementById('matrix-accent').style.background = d.col;
    document.querySelectorAll('.matrix-tab').forEach((x) => x.classList.toggle('is-active', x.getAttribute('data-band') === id));
  }
  document.querySelectorAll('.matrix-tab').forEach((b) => b.addEventListener('click', () => setBand(b.getAttribute('data-band'))));
  setBand('1');

  /* Classroom Smart Board Studio */
  const sbCanvas = document.getElementById('canvas-smartboard');
  const sbCtx = sbCanvas.getContext('2d');
  const sbImg = document.getElementById('sb-img-view');
  const sbTools = document.getElementById('sb-tools');
  let sbDraw = false, sbInk = '#6366F1', sbGrid = false, strokes = [], cur = [], shapes = [];

  const sbSurface = sbCanvas.parentElement;
  document.querySelectorAll('.sb-tab').forEach((b) => b.addEventListener('click', () => {
    const m = b.getAttribute('data-sb');
    document.querySelectorAll('.sb-tab').forEach((x) => x.classList.toggle('is-active', x === b));
    sbImg.classList.toggle('hidden', m !== 'hardware');
    sbCanvas.classList.toggle('hidden', m !== 'canvas');
    sbTools.classList.toggle('hidden', m !== 'canvas');
    sbSurface.classList.toggle('is-canvas-mode', m === 'canvas');
    if (m === 'canvas') resizeSB();
  }));
  function resizeSB() {
    const r = sbCanvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    sbCanvas.width = Math.max(1, Math.floor(r.width * dpr));
    sbCanvas.height = Math.max(1, Math.floor(r.height * dpr));
    sbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redrawSB();
  }
  function redrawSB() {
    const r = sbCanvas.parentElement.getBoundingClientRect();
    const w = r.width, h = r.height;
    const isDark = html.classList.contains('dark');
    sbCtx.clearRect(0, 0, w, h);
    if (sbGrid) {
      sbCtx.strokeStyle = isDark ? 'rgba(56,189,248,.14)' : 'rgba(15,23,42,.10)'; sbCtx.lineWidth = 1;
      for (let x = 0; x < w; x += 30) { sbCtx.beginPath(); sbCtx.moveTo(x, 0); sbCtx.lineTo(x, h); sbCtx.stroke(); }
      for (let y = 0; y < h; y += 30) { sbCtx.beginPath(); sbCtx.moveTo(0, y); sbCtx.lineTo(w, y); sbCtx.stroke(); }
    }
    strokes.forEach((s) => {
      if (s.pts.length < 2) return;
      sbCtx.beginPath(); sbCtx.strokeStyle = s.col; sbCtx.lineWidth = 2.5; sbCtx.lineCap = 'round';
      sbCtx.moveTo(s.pts[0].x, s.pts[0].y);
      for (let i = 1; i < s.pts.length; i++) sbCtx.lineTo(s.pts[i].x, s.pts[i].y);
      sbCtx.stroke();
    });
    shapes.forEach((sh) => {
      sbCtx.strokeStyle = sh.col; sbCtx.fillStyle = 'rgba(56,189,248,.1)'; sbCtx.lineWidth = 2;
      sbCtx.beginPath();
      if (sh.t === 'circle') sbCtx.arc(sh.cx, sh.cy, sh.r, 0, Math.PI * 2);
      else sbCtx.rect(sh.x, sh.y, sh.w, sh.h);
      sbCtx.fill(); sbCtx.stroke();
    });
  }
  const pos = (e) => { const r = sbCanvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  sbCanvas.addEventListener('mousedown', (e) => { sbDraw = true; cur = [pos(e)]; strokes.push({ col: sbInk, pts: cur }); });
  sbCanvas.addEventListener('mousemove', (e) => { if (!sbDraw) return; cur.push(pos(e)); redrawSB(); });
  window.addEventListener('mouseup', () => { sbDraw = false; });
  document.querySelectorAll('.ink-dot').forEach((b) => b.addEventListener('click', () => { sbInk = b.getAttribute('data-ink'); }));
  document.getElementById('sb-snap').addEventListener('click', () => {
    if (!strokes.length) { const r = sbCanvas.parentElement.getBoundingClientRect(); shapes.push({ t: 'circle', cx: r.width / 2, cy: r.height / 2, r: 58, col: sbInk }); redrawSB(); return; }
    const last = strokes.pop();
    const xs = last.pts.map((p) => p.x), ys = last.pts.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const bw = Math.max(28, maxX - minX), bh = Math.max(28, maxY - minY);
    if (bw / bh > 0.78 && bw / bh < 1.28) shapes.push({ t: 'circle', cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, r: (bw + bh) / 4, col: last.col });
    else shapes.push({ t: 'rect', x: minX, y: minY, w: bw, h: bh, col: last.col });
    redrawSB();
  });
  document.getElementById('sb-grid').addEventListener('click', (e) => { sbGrid = !sbGrid; e.currentTarget.classList.toggle('is-active', sbGrid); redrawSB(); });
  document.getElementById('sb-clear').addEventListener('click', () => { strokes = []; shapes = []; redrawSB(); });

  /* 14 Systems Filter */
  document.querySelectorAll('.arch-btn').forEach((b) => b.addEventListener('click', () => {
    const cat = b.getAttribute('data-arch');
    document.querySelectorAll('.arch-btn').forEach((x) => x.classList.toggle('is-active', x === b));
    document.querySelectorAll('.arch-item').forEach((c) => c.classList.toggle('hidden', cat !== 'all' && c.getAttribute('data-cat') !== cat));
  }));

  /* Modal */
  const modal = document.getElementById('early-access-modal');
  const form = document.getElementById('ea-form');
  const okBox = document.getElementById('ea-success');
  document.querySelectorAll('[data-open-modal]').forEach((b) => b.addEventListener('click', () => {
    modal.classList.add('is-open'); form.classList.remove('hidden'); okBox.classList.add('hidden');
  }));
  const closeModal = () => modal.classList.remove('is-open');
  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('done-modal').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('ea-confirm').textContent = `Thank you, ${document.getElementById('ea-name').value.trim()}. Your ${document.getElementById('ea-role').value} waitlist request for ${document.getElementById('ea-board').value} has been recorded.`;
    form.classList.add('hidden'); okBox.classList.remove('hidden'); form.reset();
  });

  document.getElementById('year').textContent = String(new Date().getFullYear());
  window.addEventListener('resize', () => { if (activeStage === '3d') { resize3D(); draw3D(false); } if (activeStage === 'grapher') { resizeGrapher(); drawGrapher(); } });
})();
