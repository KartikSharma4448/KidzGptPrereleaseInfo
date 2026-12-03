(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. LIGHT / DARK MODE TOGGLE WITH PERSISTENCE */
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const iconSun = document.getElementById('icon-sun');
  const iconMoon = document.getElementById('icon-moon');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI() {
    const isDark = htmlEl.classList.contains('dark');
    if (iconSun) iconSun.classList.toggle('hidden', !isDark);
    if (iconMoon) iconMoon.classList.toggle('hidden', isDark);
    if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#070913' : '#FAFBFD');
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(isDark));
  }

  try {
    const savedTheme = localStorage.getItem('kidzgpt-theme');
    if (savedTheme === 'light') htmlEl.classList.remove('dark');
    else if (savedTheme === 'dark') htmlEl.classList.add('dark');
  } catch (_) {}
  syncThemeUI();

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      htmlEl.classList.toggle('dark');
      try {
        localStorage.setItem('kidzgpt-theme', htmlEl.classList.contains('dark') ? 'dark' : 'light');
      } catch (_) {}
      syncThemeUI();
      drawGrapher();
    });
  }

  /* 2. NAVBAR SCROLL ELEVATION & ACTIVE SECTION SCROLLSPY */
  const siteHeader = document.getElementById('site-header');
  const navLinks = document.querySelectorAll('.nav-pill-link');
  const spySections = ['platform', 'curricula', 'learning-modes', 'smart-board', 'architecture', 'faq']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateHeaderOnScroll() {
    if (!siteHeader) return;
    const scrolled = window.scrollY > 18;
    siteHeader.classList.toggle('shadow-lg', scrolled);
    siteHeader.classList.toggle('shadow-slate-950/10', scrolled);
    siteHeader.classList.toggle('dark:shadow-black/40', scrolled);
  }
  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const target = link.getAttribute('href').replace('#', '');
      const isActive = target === sectionId;
      link.classList.toggle('bg-indigo-600/10', isActive);
      link.classList.toggle('dark:bg-cyan-500/15', isActive);
      link.classList.toggle('text-indigo-700', isActive);
      link.classList.toggle('dark:text-cyan-300', isActive);
      link.classList.toggle('font-semibold', isActive);
      link.classList.toggle('text-slate-600', !isActive);
      link.classList.toggle('dark:text-slate-300', !isActive);
    });
  }

  if ('IntersectionObserver' in window && spySections.length) {
    const spyObs = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        setActiveNavLink(visible[0].target.id);
      }
    }, { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] });
    spySections.forEach((sec) => spyObs.observe(sec));
  }

  /* 3. MOBILE NAVIGATION */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  function closeMobileMenu() {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.add('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  /* 4. SCROLL REVEAL */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 5. HERO WORKSPACE TABS */
  const heroTabBtns = document.querySelectorAll('.hero-tab-btn');
  const heroPanels = {
    'ecosystem': document.getElementById('hero-panel-ecosystem'),
    '3d': document.getElementById('hero-panel-3d'),
    'grapher': document.getElementById('hero-panel-grapher'),
    'tutor': document.getElementById('hero-panel-tutor')
  };
  const tabActiveClasses = {
    'ecosystem': ['bg-gradient-to-r', 'from-indigo-600', 'via-violet-600', 'to-cyan-600', 'text-white', 'shadow-sm'],
    '3d': ['bg-gradient-to-r', 'from-cyan-600', 'to-emerald-600', 'text-white', 'shadow-sm'],
    'grapher': ['bg-gradient-to-r', 'from-blue-600', 'to-sky-500', 'text-white', 'shadow-sm'],
    'tutor': ['bg-gradient-to-r', 'from-indigo-600', 'to-violet-600', 'text-white', 'shadow-sm']
  };
  let activeHeroTab = 'ecosystem';

  function activateHeroTab(target) {
    if (!target || !heroPanels[target]) return;
    activeHeroTab = target;

    heroTabBtns.forEach((b) => {
      b.className = 'hero-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
      b.setAttribute('aria-selected', 'false');
    });

    const activeBtn = document.querySelector(`.hero-tab-btn[data-hero-tab="${target}"]`);
    if (activeBtn) {
      activeBtn.classList.remove('text-slate-600', 'dark:text-slate-400');
      activeBtn.classList.add(...tabActiveClasses[target]);
      activeBtn.setAttribute('aria-selected', 'true');
    }

    Object.keys(heroPanels).forEach((k) => {
      if (!heroPanels[k]) return;
      heroPanels[k].classList.toggle('hidden', k !== target);
      heroPanels[k].classList.toggle('grid', k === target);
    });

    if (target === '3d') {
      resize3DCanvas();
      draw3DFrame(false);
      start3DLoop();
    }
    if (target === 'grapher') {
      resizeGrapherCanvas();
      drawGrapher();
    }
  }

  heroTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => activateHeroTab(btn.getAttribute('data-hero-tab')));
  });

  /* 6. HERO INTERACTIVE IMAGE HOTSPOTS (ECOSYSTEM MAP) */
  const ecoHotspots = {
    journey: {
      eyebrow: '01 · Structured Progression',
      title: '12-Step Chapter Journey',
      desc: 'Every chapter guides learners step-by-step from introduction and animated stories through 3D exploration, virtual labs, quizzes, and AI doubt solving.',
      meta: 'CLASS 1–12 · GUIDED MASTERY',
      ctaLabel: 'View 12-Step Journey',
      actionTab: null,
      actionAnchor: '#chapter-journey'
    },
    labs: {
      eyebrow: '02 · Interactive 3D Virtual Labs',
      title: 'Simulated Science & Optics Labs',
      desc: 'Explore atomic orbitals, optical prisms, and virtual chemistry reactions digitally—with simulated results clearly distinguished from physical labs.',
      meta: 'PHYSICS & CHEMISTRY · CLASS 6–12',
      ctaLabel: 'Explore Virtual Lab Spotlight',
      actionTab: null,
      actionAnchor: '#virtual-lab-spotlight'
    },
    cell3d: {
      eyebrow: '03 · 3D Spatial Biology & Models',
      title: 'Interactive Organelle & Atomic Explorer',
      desc: 'Rotate 3D plant cell structures and atomic models 360 degrees, toggle individual layers, and inspect labeled structures.',
      meta: 'BIOLOGY & CHEMISTRY · CLASS 6–12',
      ctaLabel: 'Launch 3D Explorer',
      actionTab: '3d',
      actionAnchor: null
    },
    tutor: {
      eyebrow: '04 · Socratic AI Tutor',
      title: 'Curriculum-Grounded Doubt Solving',
      desc: 'Guided, age-calibrated Socratic questions across CBSE, ICSE, IB, and Cambridge syllabi—helping students reason instead of skipping to answers.',
      meta: 'ALL SUBJECTS · CLASS 1–12',
      ctaLabel: 'Try AI Tutor Switcher',
      actionTab: 'tutor',
      actionAnchor: null
    }
  };

  let currentEcoAction = ecoHotspots.journey;
  const ecoEyebrow = document.getElementById('eco-eyebrow');
  const ecoTitle = document.getElementById('eco-title');
  const ecoDesc = document.getElementById('eco-desc');
  const ecoMeta = document.getElementById('eco-meta');
  const ecoCta = document.getElementById('eco-cta');

  function selectEcoHotspot(key) {
    const data = ecoHotspots[key];
    if (!data) return;
    currentEcoAction = data;
    if (ecoEyebrow) ecoEyebrow.textContent = data.eyebrow;
    if (ecoTitle) ecoTitle.textContent = data.title;
    if (ecoDesc) ecoDesc.textContent = data.desc;
    if (ecoMeta) ecoMeta.textContent = data.meta;
    if (ecoCta) ecoCta.textContent = data.ctaLabel;

    document.querySelectorAll('.eco-hotspot').forEach((btn) => {
      const active = btn.getAttribute('data-eco') === key;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('ring-4', active);
      btn.classList.toggle('ring-cyan-400/50', active);
      btn.classList.toggle('scale-110', active);
    });
  }

  document.querySelectorAll('.eco-hotspot').forEach((btn) => {
    btn.addEventListener('click', () => selectEcoHotspot(btn.getAttribute('data-eco')));
  });
  if (ecoCta) {
    ecoCta.addEventListener('click', () => {
      if (currentEcoAction.actionTab) {
        activateHeroTab(currentEcoAction.actionTab);
      } else if (currentEcoAction.actionAnchor) {
        const targetEl = document.querySelector(currentEcoAction.actionAnchor);
        if (targetEl) targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  }
  selectEcoHotspot('journey');

  /* 7. INTERACTIVE VIRTUAL LAB IMAGE SPOTLIGHT */
  const labHotspots = {
    flask: {
      badge: 'Chemistry · Digital Titration',
      title: 'pH & Acid-Base Reaction Bench',
      desc: 'Vary molarity, reagent volume, and indicator sensitivity in a safe simulated beaker before entering physical lab sessions.',
      readout: 'Observed Variable: pH 7.2 · Neutral Equilibrium'
    },
    prism: {
      badge: 'Ray Optics · Refraction Lab',
      title: 'Crystal Prism & Snell\'s Law',
      desc: 'Inspect how refractive index (n) bends incident rays toward the normal and alters critical angle for total internal reflection.',
      readout: 'Observed Variable: Refractive Index n = 1.52'
    },
    spectrum: {
      badge: 'Wave Optics · Dispersion',
      title: 'Wavelength Spectrum Separation',
      desc: 'Observe angular dispersion across violet-indigo (420 nm), cyan (490 nm), and amber (590 nm) wavelengths in real time.',
      readout: 'Observed Variable: Dispersion Range 420–590 nm'
    }
  };

  function selectLabHotspot(key) {
    const d = labHotspots[key];
    if (!d) return;
    const badgeEl = document.getElementById('lab-spot-badge');
    const titleEl = document.getElementById('lab-spot-title');
    const descEl = document.getElementById('lab-spot-desc');
    const readoutEl = document.getElementById('lab-spot-readout');
    if (badgeEl) badgeEl.textContent = d.badge;
    if (titleEl) titleEl.textContent = d.title;
    if (descEl) descEl.textContent = d.desc;
    if (readoutEl) readoutEl.textContent = d.readout;

    document.querySelectorAll('.lab-hotspot').forEach((btn) => {
      const active = btn.getAttribute('data-lab-spot') === key;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('ring-4', active);
      btn.classList.toggle('ring-emerald-400/50', active);
      btn.classList.toggle('scale-110', active);
    });
  }
  document.querySelectorAll('.lab-hotspot').forEach((btn) => {
    btn.addEventListener('click', () => selectLabHotspot(btn.getAttribute('data-lab-spot')));
  });
  selectLabHotspot('prism');

  /* 8. INTERACTIVE 3D ATOMIC EXPLORER */
  const canvas3D = document.getElementById('canvas-3d-explorer');
  const ctx3D = canvas3D ? canvas3D.getContext('2d') : null;
  const toggleNucleus = document.getElementById('toggle-nucleus');
  const toggleShells = document.getElementById('toggle-shells');
  const toggleElectrons = document.getElementById('toggle-electrons');
  const sliderSpeed = document.getElementById('slider-speed');
  const speedLabel = document.getElementById('speed-label');
  const readoutRotation = document.getElementById('readout-rotation');

  let yaw = 0.35;
  let pitch = 0.38;
  let orbitTime = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let speedMult = 1.0;
  let raf3DId = null;

  if (sliderSpeed && speedLabel) {
    sliderSpeed.addEventListener('input', (e) => {
      speedMult = parseFloat(e.target.value);
      speedLabel.textContent = speedMult.toFixed(1) + 'x';
    });
  }

  [toggleNucleus, toggleShells, toggleElectrons].forEach((el) => {
    if (el) el.addEventListener('change', () => draw3DFrame(false));
  });

  function resize3DCanvas() {
    if (!canvas3D || !ctx3D) return;
    const rect = canvas3D.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas3D.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas3D.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx3D.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project3D(x, y, z, cx, cy, scale) {
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const cosX = Math.cos(pitch), sinX = Math.sin(pitch);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const fov = 420;
    const factor = fov / (fov + z2 + 120);
    return { x: cx + x1 * scale * factor, y: cy + y2 * scale * factor, z: z2, scale: factor };
  }

  function draw3DFrame(advanceTime) {
    if (!canvas3D || !ctx3D) return;
    const rect = canvas3D.parentElement.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (w === 0 || h === 0) return;

    ctx3D.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, baseScale = Math.min(w, h) * 0.30;

    const glow = ctx3D.createRadialGradient(cx, cy, 8, cx, cy, baseScale * 1.15);
    glow.addColorStop(0, 'rgba(99, 102, 241, 0.22)');
    glow.addColorStop(0.5, 'rgba(6, 182, 212, 0.08)');
    glow.addColorStop(1, 'rgba(6, 9, 19, 0)');
    ctx3D.fillStyle = glow;
    ctx3D.fillRect(0, 0, w, h);

    if (advanceTime && !prefersReducedMotion) {
      orbitTime += 0.015 * speedMult;
      if (!isDragging) yaw += 0.0025 * speedMult;
    }

    if (readoutRotation) {
      const yawDeg = ((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360;
      const pitchDeg = Math.round((pitch * 180) / Math.PI);
      readoutRotation.textContent = `Yaw: ${yawDeg}\u00B0 \u00B7 Pitch: ${pitchDeg}\u00B0`;
    }

    const shells = [
      { radius: 0.62, tiltX: 0.32, electrons: 2, speed: 1.5, color: 'rgba(129, 140, 248, 0.55)' },
      { radius: 1.06, tiltX: -0.55, electrons: 4, speed: 0.9, color: 'rgba(34, 211, 238, 0.55)' }
    ];

    const queue = [];

    shells.forEach((shell) => {
      if (toggleShells && toggleShells.checked) {
        ctx3D.beginPath();
        ctx3D.strokeStyle = shell.color;
        ctx3D.lineWidth = 1.4;
        for (let i = 0; i <= 72; i++) {
          const t = (i / 72) * Math.PI * 2;
          const p = project3D(
            Math.cos(t) * shell.radius,
            Math.sin(t) * shell.radius * Math.sin(shell.tiltX),
            Math.sin(t) * shell.radius * Math.cos(shell.tiltX),
            cx, cy, baseScale
          );
          if (i === 0) ctx3D.moveTo(p.x, p.y);
          else ctx3D.lineTo(p.x, p.y);
        }
        ctx3D.stroke();
      }
      if (toggleElectrons && toggleElectrons.checked) {
        for (let e = 0; e < shell.electrons; e++) {
          const a = orbitTime * shell.speed + (e * Math.PI * 2) / shell.electrons;
          const x = Math.cos(a) * shell.radius;
          const y = Math.sin(a) * shell.radius * Math.sin(shell.tiltX);
          const z = Math.sin(a) * shell.radius * Math.cos(shell.tiltX);
          const p = project3D(x, y, z, cx, cy, baseScale);
          const pVec = project3D(
            x - Math.sin(a) * 0.2,
            y + Math.cos(a) * 0.2 * Math.sin(shell.tiltX),
            z + Math.cos(a) * 0.2 * Math.cos(shell.tiltX),
            cx, cy, baseScale
          );
          queue.push({ type: 'electron', p, pVec, z: p.z });
        }
      }
    });

    if (toggleNucleus && toggleNucleus.checked) {
      [
        [0.08, 0.05, 0.04, '#6366F1'], [-0.08, -0.04, 0.06, '#F59E0B'],
        [0.04, -0.08, -0.05, '#6366F1'], [-0.05, 0.08, -0.04, '#F59E0B'],
        [0.0, 0.0, 0.09, '#818CF8'], [0.0, 0.0, -0.08, '#FBBF24']
      ].forEach(([nx, ny, nz, col]) => {
        const p = project3D(nx, ny, nz, cx, cy, baseScale);
        queue.push({ type: 'nucleon', p, color: col, z: p.z });
      });
    }

    queue.sort((a, b) => b.z - a.z);
    queue.forEach((item) => {
      if (item.type === 'nucleon') {
        ctx3D.beginPath();
        ctx3D.arc(item.p.x, item.p.y, 8.5 * item.p.scale, 0, Math.PI * 2);
        ctx3D.fillStyle = item.color;
        ctx3D.fill();
        ctx3D.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx3D.lineWidth = 1;
        ctx3D.stroke();
      } else {
        ctx3D.beginPath();
        ctx3D.moveTo(item.p.x, item.p.y);
        ctx3D.lineTo(item.pVec.x, item.pVec.y);
        ctx3D.strokeStyle = 'rgba(16, 185, 129, 0.9)';
        ctx3D.lineWidth = 1.6;
        ctx3D.stroke();

        ctx3D.beginPath();
        ctx3D.arc(item.p.x, item.p.y, 5.5 * item.p.scale, 0, Math.PI * 2);
        ctx3D.fillStyle = '#22D3EE';
        ctx3D.fill();
        ctx3D.strokeStyle = '#FFFFFF';
        ctx3D.lineWidth = 1.5;
        ctx3D.stroke();
      }
    });
  }

  function tick3D() {
    if (activeHeroTab !== '3d' || document.hidden || prefersReducedMotion) {
      raf3DId = null;
      return;
    }
    draw3DFrame(true);
    raf3DId = requestAnimationFrame(tick3D);
  }

  function start3DLoop() {
    if (prefersReducedMotion) {
      draw3DFrame(false);
      return;
    }
    if (!raf3DId && activeHeroTab === '3d' && !document.hidden) {
      raf3DId = requestAnimationFrame(tick3D);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && activeHeroTab === '3d') start3DLoop();
  });

  if (canvas3D) {
    canvas3D.addEventListener('mousedown', (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      yaw += (e.clientX - lastX) * 0.01;
      pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.clientY - lastY) * 0.01));
      lastX = e.clientX;
      lastY = e.clientY;
      if (prefersReducedMotion) draw3DFrame(false);
    });
    window.addEventListener('mouseup', () => { isDragging = false; });

    canvas3D.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      }
    }, { passive: true });
    canvas3D.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches.length === 1) {
        yaw += (e.touches[0].clientX - lastX) * 0.01;
        pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.touches[0].clientY - lastY) * 0.01));
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        if (prefersReducedMotion) draw3DFrame(false);
      }
    }, { passive: true });
    window.addEventListener('touchend', () => { isDragging = false; });
  }

  /* 9. SMART BOARD LIVE GRAPHER */
  const canvasGraph = document.getElementById('canvas-grapher');
  const ctxGraph = canvasGraph ? canvasGraph.getContext('2d') : null;
  const paramA = document.getElementById('param-a');
  const paramB = document.getElementById('param-b');
  const paramC = document.getElementById('param-c');
  const paramBWrap = document.getElementById('param-b-wrap');
  const valA = document.getElementById('val-a');
  const valB = document.getElementById('val-b');
  const valC = document.getElementById('val-c');
  const eqDisplay = document.getElementById('graph-equation-display');
  const readoutYint = document.getElementById('readout-yint');

  let activeFn = 'sin';
  let graphColor = '#3B82F6';

  document.querySelectorAll('.fn-select-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFn = btn.getAttribute('data-fn');
      document.querySelectorAll('.fn-select-btn').forEach((b) => {
        b.className = 'fn-select-btn py-1.5 px-2 rounded-lg text-[11px] font-mono font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400';
      });
      btn.className = 'fn-select-btn py-1.5 px-2 rounded-lg text-[11px] font-mono font-semibold border border-blue-500 bg-blue-500/15 text-blue-700 dark:text-sky-300';
      if (paramBWrap) paramBWrap.style.display = activeFn === 'sin' ? 'block' : 'none';
      drawGrapher();
    });
  });

  document.querySelectorAll('.graph-color-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      graphColor = btn.getAttribute('data-graph-color');
      document.querySelectorAll('.graph-color-btn').forEach((b) => b.classList.remove('ring-2', 'ring-offset-2', 'ring-blue-500', 'dark:ring-offset-[#0B0F1E]'));
      btn.classList.add('ring-2', 'ring-offset-2', 'ring-blue-500', 'dark:ring-offset-[#0B0F1E]');
      drawGrapher();
    });
  });

  [paramA, paramB, paramC].forEach((el) => {
    if (el) el.addEventListener('input', drawGrapher);
  });

  function resizeGrapherCanvas() {
    if (!canvasGraph || !ctxGraph) return;
    const rect = canvasGraph.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvasGraph.width = Math.max(1, Math.floor(rect.width * dpr));
    canvasGraph.height = Math.max(1, Math.floor(rect.height * dpr));
    ctxGraph.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawGrapher() {
    if (!canvasGraph || !ctxGraph) return;
    const rect = canvasGraph.parentElement.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (w === 0 || h === 0) return;

    const isDark = htmlEl.classList.contains('dark');
    const a = parseFloat(paramA.value);
    const b = parseFloat(paramB.value);
    const c = parseFloat(paramC.value);
    valA.textContent = a.toFixed(1);
    valB.textContent = b.toFixed(1);
    valC.textContent = c.toFixed(1);

    const signC = c >= 0 ? '+' : '-';
    if (activeFn === 'sin') {
      eqDisplay.textContent = `y = ${a.toFixed(1)} \u00B7 sin(${b.toFixed(1)}x) ${signC} ${Math.abs(c).toFixed(1)}`;
    } else if (activeFn === 'quad') {
      eqDisplay.textContent = `y = ${a.toFixed(1)}x\u00B2 ${signC} ${Math.abs(c).toFixed(1)}`;
    } else {
      const coeff = (a * 0.5).toFixed(1);
      eqDisplay.textContent = `y = ${coeff}x\u00B3 - 2x ${signC} ${Math.abs(c).toFixed(1)}`;
    }
    readoutYint.textContent = `(0, ${c.toFixed(2)})`;

    ctxGraph.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, sx = w / 12, sy = h / 8;

    ctxGraph.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.08)';
    ctxGraph.lineWidth = 1;
    for (let gx = -6; gx <= 6; gx++) {
      ctxGraph.beginPath();
      ctxGraph.moveTo(cx + gx * sx, 0);
      ctxGraph.lineTo(cx + gx * sx, h);
      ctxGraph.stroke();
    }
    for (let gy = -4; gy <= 4; gy++) {
      ctxGraph.beginPath();
      ctxGraph.moveTo(0, cy - gy * sy);
      ctxGraph.lineTo(w, cy - gy * sy);
      ctxGraph.stroke();
    }

    ctxGraph.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.45)' : 'rgba(15, 23, 42, 0.35)';
    ctxGraph.lineWidth = 1.5;
    ctxGraph.beginPath();
    ctxGraph.moveTo(0, cy); ctxGraph.lineTo(w, cy);
    ctxGraph.moveTo(cx, 0); ctxGraph.lineTo(cx, h);
    ctxGraph.stroke();

    ctxGraph.fillStyle = isDark ? 'rgba(148, 163, 184, 0.65)' : 'rgba(51, 65, 85, 0.65)';
    ctxGraph.font = '10px "JetBrains Mono", monospace';
    for (let gx = -5; gx <= 5; gx++) {
      if (gx === 0) continue;
      ctxGraph.fillText(String(gx), cx + gx * sx - 3, cy + 13);
    }
    for (let gy = -3; gy <= 3; gy++) {
      if (gy === 0) continue;
      ctxGraph.fillText(String(gy), cx + 6, cy - gy * sy + 3);
    }

    ctxGraph.save();
    ctxGraph.strokeStyle = graphColor;
    ctxGraph.shadowColor = graphColor;
    ctxGraph.shadowBlur = isDark ? 10 : 4;
    ctxGraph.lineWidth = 2.6;
    ctxGraph.beginPath();
    let penDown = false;
    for (let px = 0; px <= w; px += 2) {
      const x = (px - cx) / sx;
      let y = 0;
      if (activeFn === 'sin') y = a * Math.sin(b * x) + c;
      else if (activeFn === 'quad') y = a * x * x + c;
      else y = (a * 0.5) * x * x * x - 2 * x + c;

      const py = cy - y * sy;
      if (py < -h || py > h * 2) {
        penDown = false;
        continue;
      }
      if (!penDown) {
        ctxGraph.moveTo(px, py);
        penDown = true;
      } else {
        ctxGraph.lineTo(px, py);
      }
    }
    ctxGraph.stroke();
    ctxGraph.restore();

    ctxGraph.beginPath();
    ctxGraph.arc(cx, cy - c * sy, 5, 0, Math.PI * 2);
    ctxGraph.fillStyle = '#10B981';
    ctxGraph.fill();
  }

  /* 10. AI TUTOR MULTI-CURRICULUM SWITCHER */
  const tutorContent = {
    c4: {
      badge: 'Class 4 CBSE \u00B7 Foundational Visual Explanation',
      text: 'Light travels in straight lines through air. When it enters water, it slows down slightly\u2014just like a toy car rolling from a smooth floor onto a rug\u2014causing the straw or pencil to look bent at the surface.',
      cue: 'Visual Cue: Interactive 2D Glass-of-Water Slider + Audio Narration'
    },
    c10: {
      badge: 'Class 10 IB \u00B7 Quantitative Ray Optics',
      text: 'Refraction occurs because light changes phase velocity across media of different optical densities. The angle of refraction follows Snell\'s Law: n1\u00B7sin(\u03B81) = n2\u00B7sin(\u03B82), bending toward the normal when entering a higher refractive index.',
      cue: 'Visual Cue: 3D Virtual Optics Bench with Adjustable Incidence Angle'
    },
    c12: {
      badge: 'Class 12 CBSE \u00B7 Wavefront & Refractive Index',
      text: 'Using Huygens\' Wave Theory, as a plane wavefront crosses from medium 1 (velocity v1) into denser medium 2 (velocity v2 < v1), secondary wavelets travel shorter distances, tilting the wavefront so sin(i)/sin(r) = v1/v2 = n21.',
      cue: 'Visual Cue: 3D Wavefront Propagation Model + Derivation Check'
    }
  };

  function setTutorLevel(level) {
    const d = tutorContent[level];
    if (!d) return;
    document.getElementById('tutor-badge').textContent = d.badge;
    document.getElementById('tutor-explanation').textContent = d.text;
    document.getElementById('tutor-cue').textContent = d.cue;
    document.querySelectorAll('.tutor-level-btn').forEach((b) => {
      const active = b.getAttribute('data-tutor-level') === level;
      b.className = active
        ? 'tutor-level-btn px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-indigo-600 text-white'
        : 'tutor-level-btn px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400';
      b.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('.tutor-level-btn').forEach((b) => {
    b.addEventListener('click', () => setTutorLevel(b.getAttribute('data-tutor-level')));
  });
  setTutorLevel('c4');

  const tutorFeedback = document.getElementById('tutor-feedback');
  document.querySelectorAll('.tutor-choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ok = btn.getAttribute('data-tutor-choice') === 'correct';
      tutorFeedback.classList.remove('hidden', 'text-emerald-600', 'dark:text-emerald-400', 'text-amber-600', 'dark:text-amber-400');
      if (ok) {
        tutorFeedback.classList.add('text-emerald-600', 'dark:text-emerald-400');
        tutorFeedback.textContent = 'Correct. Glass is optically denser than air, so light slows down and bends toward the normal line.';
      } else {
        tutorFeedback.classList.add('text-amber-600', 'dark:text-amber-400');
        tutorFeedback.textContent = 'Not quite. Light bends away from the normal when speeding up, and toward the normal when slowing down in a denser medium.';
      }
    });
  });

  /* 11. 5-GROUP CLASS ADAPTATION MATRIX */
  const classMatrix = {
    '1': { color: 'bg-amber-500', vocab: 'Everyday observational words with short sentences and clear audio narration.', story: 'Guided illustrated chapter stories with friendly educational scenes.', d3: 'Simple clickable 2D/3D objects showing basic cause and effect.', quiz: 'Visual matching and audio-assisted recognition checks.', sample: 'Water Cycle: Tap sun and clouds to see rain fall.' },
    '2': { color: 'bg-orange-500', vocab: 'Structured foundational terms introducing scientific processes cleanly.', story: 'Multi-scene animated stories with embedded concept checkpoints.', d3: 'Interactive 3D models with labeled parts and guided zoom.', quiz: 'Concept-based missions, memory games, and multi-choice checks.', sample: 'Water Cycle: Trace evaporation, condensation, and collection.' },
    '3': { color: 'bg-cyan-600', vocab: 'Formal middle-school academic terminology across science and math.', story: 'Chapter-wise animated journeys linking theory to real-world context.', d3: 'Layer-based 3D exploration and guided virtual science labs.', quiz: 'Difficulty-adaptive quizzes with weak-topic detection.', sample: 'Optics: Measure reflection and refraction angles on a virtual bench.' },
    '4': { color: 'bg-indigo-600', vocab: 'Board-level precision including laws, formulas, and analytical terms.', story: 'Concept-focused visual breakdowns of complex multi-step chapters.', d3: 'Parameterized 3D models and structured virtual lab data recording.', quiz: 'Board-pattern diagnostic tests and Socratic doubt remediation.', sample: 'Thermodynamics & Optics: Verify Snell\'s Law and heat transfer curves.' },
    '5': { color: 'bg-violet-600', vocab: 'Advanced pre-university terminology, derivations, and formal proofs.', story: 'Visual conceptual synthesis for abstract physics, chemistry, and math.', d3: 'High-precision 3D molecular, wave, and calculus simulations.', quiz: 'Multi-step analytical problem sets and personalized gap tracking.', sample: 'Wave Optics: Simulate interference fringes by varying wavelength.' }
  };

  function setClassGroup(id) {
    const d = classMatrix[id];
    if (!d) return;
    document.getElementById('adapt-vocab').textContent = d.vocab;
    document.getElementById('adapt-story').textContent = d.story;
    document.getElementById('adapt-3d').textContent = d.d3;
    document.getElementById('adapt-quiz').textContent = d.quiz;
    document.getElementById('adapt-sample').textContent = d.sample;
    document.getElementById('adapt-accent-bar').className = `h-1 w-full transition-colors duration-300 ${d.color}`;
    document.querySelectorAll('.class-group-btn').forEach((b) => {
      const active = b.getAttribute('data-group') === id;
      b.className = active
        ? `class-group-btn px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition-all ${d.color} text-white shadow-sm`
        : 'class-group-btn px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition-all border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400';
      b.setAttribute('aria-selected', String(active));
    });
  }
  document.querySelectorAll('.class-group-btn').forEach((b) => {
    b.addEventListener('click', () => setClassGroup(b.getAttribute('data-group')));
  });
  setClassGroup('1');

  /* 12. LEARNING MODES MINI-INTERACTIVES (WATER CYCLE & VIRTUAL pH LAB) */
  const wcMap = {
    evap: 'Solar heat converts surface water into rising vapor molecules.',
    cond: 'Cooling vapor forms droplets high in the atmosphere, creating clouds.',
    prec: 'Heavy water droplets fall back to Earth as rain, replenishing rivers.'
  };
  document.querySelectorAll('.wc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-wc');
      document.getElementById('wc-desc').textContent = wcMap[k];
      document.querySelectorAll('.wc-btn').forEach((b) => {
        b.className = 'wc-btn flex-1 py-1 rounded text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400';
      });
      btn.className = 'wc-btn flex-1 py-1 rounded text-[10px] font-mono font-semibold bg-amber-500 text-white';
    });
  });

  const phSlider = document.getElementById('ph-slider');
  const phReadout = document.getElementById('ph-readout');
  const phDot = document.getElementById('ph-indicator-dot');
  if (phSlider && phReadout && phDot) {
    phSlider.addEventListener('input', () => {
      const v = parseFloat(phSlider.value);
      if (v < 6.5) {
        phReadout.textContent = `pH ${v.toFixed(1)} \u00B7 Acidic`;
        phDot.className = 'w-3 h-3 rounded-full bg-rose-500 transition-colors';
      } else if (v <= 7.5) {
        phReadout.textContent = `pH ${v.toFixed(1)} \u00B7 Neutral`;
        phDot.className = 'w-3 h-3 rounded-full bg-emerald-500 transition-colors';
      } else {
        phReadout.textContent = `pH ${v.toFixed(1)} \u00B7 Alkaline`;
        phDot.className = 'w-3 h-3 rounded-full bg-indigo-500 transition-colors';
      }
    });
  }

  /* 13. SMART BOARD STUDIO: LIVE CANVAS + HARDWARE VIEW SWITCHER */
  const sbModeBtns = document.querySelectorAll('.sb-mode-btn');
  const sbCanvasWrap = document.getElementById('sb-view-canvas');
  const sbHardwareWrap = document.getElementById('sb-view-hardware');
  const sbCanvasTools = document.getElementById('sb-canvas-tools');

  sbModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-sb-mode');
      sbModeBtns.forEach((b) => {
        const active = b.getAttribute('data-sb-mode') === mode;
        b.className = active
          ? 'sb-mode-btn px-3 py-1 rounded-md text-[11px] font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm'
          : 'sb-mode-btn px-3 py-1 rounded-md text-[11px] font-semibold text-slate-400 hover:text-white';
        b.setAttribute('aria-selected', String(active));
      });
      if (sbCanvasWrap) sbCanvasWrap.classList.toggle('hidden', mode !== 'canvas');
      if (sbHardwareWrap) sbHardwareWrap.classList.toggle('hidden', mode !== 'hardware');
      if (sbCanvasTools) {
        sbCanvasTools.classList.toggle('hidden', mode !== 'canvas');
        sbCanvasTools.classList.toggle('flex', mode === 'canvas');
      }
      if (mode === 'canvas') resizeSmartBoard();
    });
  });

  const sbCanvas = document.getElementById('canvas-smartboard');
  const sbCtx = sbCanvas ? sbCanvas.getContext('2d') : null;
  let sbDrawing = false;
  let sbInk = '#6366F1';
  let sbShowGrid = false;
  let sbStrokes = [];
  let sbCurrent = [];
  let sbSnappedShapes = [];

  function convexHull(points) {
    if (points.length < 3) return points.slice();
    const pts = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (const p of pts) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    lower.pop();
    upper.pop();
    return lower.concat(upper);
  }

  function polygonArea(poly) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) {
      const j = (i + 1) % poly.length;
      area += poly[i].x * poly[j].y - poly[j].x * poly[i].y;
    }
    return Math.abs(area) / 2;
  }

  function maxAreaTriangleFromHull(hull) {
    let bestArea = -1;
    let best = [hull[0], hull[1] || hull[0], hull[2] || hull[0]];
    const n = hull.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        for (let k = j + 1; k < n; k++) {
          const area = Math.abs(
            (hull[j].x - hull[i].x) * (hull[k].y - hull[i].y) -
            (hull[k].x - hull[i].x) * (hull[j].y - hull[i].y)
          ) / 2;
          if (area > bestArea) {
            bestArea = area;
            best = [hull[i], hull[j], hull[k]];
          }
        }
      }
    }
    return best;
  }

  function resizeSmartBoard() {
    if (!sbCanvas || !sbCtx) return;
    const rect = sbCanvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    sbCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    sbCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    sbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redrawSmartBoard();
  }

  function redrawSmartBoard() {
    if (!sbCanvas || !sbCtx) return;
    const rect = sbCanvas.parentElement.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    sbCtx.clearRect(0, 0, w, h);

    if (sbShowGrid) {
      sbCtx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      sbCtx.lineWidth = 1;
      for (let x = 0; x < w; x += 30) { sbCtx.beginPath(); sbCtx.moveTo(x, 0); sbCtx.lineTo(x, h); sbCtx.stroke(); }
      for (let y = 0; y < h; y += 30) { sbCtx.beginPath(); sbCtx.moveTo(0, y); sbCtx.lineTo(w, y); sbCtx.stroke(); }

      sbCtx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      sbCtx.lineWidth = 2;
      sbCtx.beginPath();
      for (let px = 0; px <= w; px += 3) {
        const nx = (px - w / 2) / 55;
        const py = h / 2 - (0.35 * nx * nx - 1.5) * 45;
        if (px === 0) sbCtx.moveTo(px, py); else sbCtx.lineTo(px, py);
      }
      sbCtx.stroke();
      sbCtx.font = '11px "JetBrains Mono", monospace';
      sbCtx.fillStyle = '#38BDF8';
      sbCtx.fillText('y = 0.35x\u00B2 - 1.5', 16, 26);
    }

    sbStrokes.forEach((s) => {
      if (s.points.length < 2) return;
      sbCtx.beginPath();
      sbCtx.strokeStyle = s.color;
      sbCtx.lineWidth = 2.5;
      sbCtx.lineCap = 'round';
      sbCtx.lineJoin = 'round';
      sbCtx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) sbCtx.lineTo(s.points[i].x, s.points[i].y);
      sbCtx.stroke();
    });

    sbSnappedShapes.forEach((sh) => {
      sbCtx.strokeStyle = sh.color;
      sbCtx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      sbCtx.lineWidth = 2.2;
      sbCtx.font = '11px "JetBrains Mono", monospace';

      if (sh.type === 'circle') {
        sbCtx.beginPath();
        sbCtx.arc(sh.cx, sh.cy, sh.r, 0, Math.PI * 2);
        sbCtx.fill();
        sbCtx.stroke();
        sbCtx.fillStyle = '#94A3B8';
        sbCtx.fillText(`r = ${(sh.r / 18).toFixed(1)} cm`, sh.cx - 24, sh.cy - sh.r - 8);
      } else if (sh.type === 'triangle') {
        const [p0, p1, p2] = sh.vertices;
        sbCtx.beginPath();
        sbCtx.moveTo(p0.x, p0.y);
        sbCtx.lineTo(p1.x, p1.y);
        sbCtx.lineTo(p2.x, p2.y);
        sbCtx.closePath();
        sbCtx.fill();
        sbCtx.stroke();
        const area = polygonArea(sh.vertices) / (18 * 18);
        const topY = Math.min(p0.y, p1.y, p2.y);
        const midX = (p0.x + p1.x + p2.x) / 3;
        sbCtx.fillStyle = '#94A3B8';
        sbCtx.fillText(`\u25B3 Area \u2248 ${area.toFixed(1)} cm\u00B2`, midX - 42, topY - 8);
      } else {
        sbCtx.beginPath();
        sbCtx.rect(sh.x, sh.y, sh.w, sh.h);
        sbCtx.fill();
        sbCtx.stroke();
        sbCtx.fillStyle = '#94A3B8';
        sbCtx.fillText(`${(sh.w / 18).toFixed(1)} \u00D7 ${(sh.h / 18).toFixed(1)} cm`, sh.x, sh.y - 8);
      }
    });
  }

  function getCanvasPos(e) {
    const rect = sbCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  if (sbCanvas) {
    sbCanvas.addEventListener('mousedown', (e) => {
      sbDrawing = true;
      sbCurrent = [getCanvasPos(e)];
      sbStrokes.push({ color: sbInk, points: sbCurrent });
    });
    sbCanvas.addEventListener('mousemove', (e) => {
      if (!sbDrawing) return;
      sbCurrent.push(getCanvasPos(e));
      redrawSmartBoard();
    });
    window.addEventListener('mouseup', () => { sbDrawing = false; });

    sbCanvas.addEventListener('touchstart', (e) => {
      sbDrawing = true;
      sbCurrent = [getCanvasPos(e)];
      sbStrokes.push({ color: sbInk, points: sbCurrent });
    }, { passive: true });
    sbCanvas.addEventListener('touchmove', (e) => {
      if (!sbDrawing) return;
      sbCurrent.push(getCanvasPos(e));
      redrawSmartBoard();
    }, { passive: true });
    window.addEventListener('touchend', () => { sbDrawing = false; });
  }

  document.querySelectorAll('.ink-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sbInk = btn.getAttribute('data-ink');
      document.querySelectorAll('.ink-btn').forEach((b) => b.classList.remove('ring-2', 'ring-offset-2', 'ring-indigo-400', 'ring-offset-[#080C18]'));
      btn.classList.add('ring-2', 'ring-offset-2', 'ring-indigo-400', 'ring-offset-[#080C18]');
    });
  });

  const sbSnapBtn = document.getElementById('sb-btn-snap');
  if (sbSnapBtn) {
    sbSnapBtn.addEventListener('click', () => {
      if (sbStrokes.length === 0) {
        const rect = sbCanvas.parentElement.getBoundingClientRect();
        sbSnappedShapes.push({ type: 'circle', cx: rect.width / 2, cy: rect.height / 2, r: 64, color: sbInk });
        redrawSmartBoard();
        return;
      }
      const last = sbStrokes.pop();
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      last.points.forEach((p) => {
        minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
      });
      const bw = Math.max(30, maxX - minX);
      const bh = Math.max(30, maxY - minY);
      const bboxArea = bw * bh;
      const hull = convexHull(last.points);
      const hullArea = polygonArea(hull);
      const fillRatio = hullArea / bboxArea;

      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const radii = last.points.map((p) => Math.hypot(p.x - cx, p.y - cy));
      const meanR = radii.reduce((a, b) => a + b, 0) / Math.max(1, radii.length);
      const stdR = Math.sqrt(radii.reduce((acc, r) => acc + (r - meanR) ** 2, 0) / Math.max(1, radii.length));
      const radialCV = meanR > 0 ? stdR / meanR : 1;
      const aspect = bw / bh;

      if (aspect > 0.72 && aspect < 1.38 && radialCV < 0.22 && fillRatio >= 0.62) {
        sbSnappedShapes.push({ type: 'circle', cx, cy, r: (bw + bh) / 4, color: last.color });
      } else if (hull.length >= 3 && fillRatio < 0.66) {
        const triVerts = maxAreaTriangleFromHull(hull);
        sbSnappedShapes.push({ type: 'triangle', vertices: triVerts, color: last.color });
      } else {
        sbSnappedShapes.push({ type: 'rect', x: minX, y: minY, w: bw, h: bh, color: last.color });
      }
      redrawSmartBoard();
    });
  }

  const sbGridBtn = document.getElementById('sb-btn-grid');
  if (sbGridBtn) {
    sbGridBtn.addEventListener('click', (e) => {
      sbShowGrid = !sbShowGrid;
      e.currentTarget.classList.toggle('border-sky-400', sbShowGrid);
      e.currentTarget.classList.toggle('text-sky-300', sbShowGrid);
      e.currentTarget.setAttribute('aria-pressed', String(sbShowGrid));
      redrawSmartBoard();
    });
  }

  const sbClearBtn = document.getElementById('sb-btn-clear');
  if (sbClearBtn) {
    sbClearBtn.addEventListener('click', () => {
      sbStrokes = [];
      sbSnappedShapes = [];
      redrawSmartBoard();
    });
  }

  /* 14. 14-COMPONENT ARCHITECTURE FILTER */
  document.querySelectorAll('.arch-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-arch-filter');
      document.querySelectorAll('.arch-filter-btn').forEach((b) => {
        b.className = 'arch-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400';
      });
      btn.className = 'arch-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-indigo-600 text-white';
      document.querySelectorAll('.arch-card').forEach((card) => {
        card.classList.toggle('hidden', cat !== 'all' && card.getAttribute('data-cat') !== cat);
      });
    });
  });

  /* 15. EARLY ACCESS MODAL */
  const modal = document.getElementById('early-access-modal');
  const eaForm = document.getElementById('early-access-form');
  const eaSuccess = document.getElementById('early-access-success');
  const eaConfirm = document.getElementById('ea-confirm-text');
  let lastTriggerEl = null;

  function openModal(trigger) {
    if (!modal) return;
    lastTriggerEl = trigger || document.activeElement;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (eaForm) eaForm.classList.remove('hidden');
    if (eaSuccess) eaSuccess.classList.add('hidden');
    const firstInput = document.getElementById('ea-role');
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((b) => {
    b.addEventListener('click', () => {
      closeMobileMenu();
      openModal(b);
    });
  });
  const closeModalBtn = document.getElementById('close-modal-btn');
  const doneModalBtn = document.getElementById('done-modal-btn');
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (doneModalBtn) doneModalBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && !modal.classList.contains('hidden')) closeModal();
      if (mobileMenu && !mobileMenu.classList.contains('hidden')) closeMobileMenu();
    }
  });

  if (eaForm) {
    eaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const role = document.getElementById('ea-role').value;
      const name = document.getElementById('ea-name').value.trim();
      const board = document.getElementById('ea-board').value;
      eaConfirm.textContent = `Thank you, ${name}. Your ${role} registration for the ${board} pre-release pilot has been recorded.`;
      eaForm.classList.add('hidden');
      eaSuccess.classList.remove('hidden');
      eaForm.reset();
    });
  }

  /* 16. DYNAMIC YEAR */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* 17. INIT ON DOM READY & RESIZE */
  function initCanvases() {
    resize3DCanvas();
    resizeGrapherCanvas();
    drawGrapher();
    resizeSmartBoard();
    if (activeHeroTab === '3d') start3DLoop();
  }

  window.addEventListener('resize', () => {
    resize3DCanvas();
    if (activeHeroTab === '3d') draw3DFrame(false);
    resizeGrapherCanvas();
    drawGrapher();
    resizeSmartBoard();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCanvases);
  } else {
    initCanvases();
  }
})();
