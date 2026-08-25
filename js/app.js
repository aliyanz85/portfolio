/* ============================================================
   app.js — content rendering, cursor physics, scroll motion,
   theme, and the wiring between the DOM and the two 3D scenes.
   ============================================================ */
import { PROFILE, EXPERIENCE, PROJECTS, LAB, SKILLS } from './data.js';
import { createHeroScene } from './hero-scene.js';
import { createWorkScene } from './work-scene.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const html = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;
const lowPower = isTouch || window.innerWidth < 900 || (navigator.hardwareConcurrency || 4) <= 4;
const lerp = (a, b, t) => a + (b - a) * t;

html.classList.add('js');

/* ============================================================
   1. CONTENT
   ============================================================ */
const esc = (s) => String(s).replace(/&(?![a-z#]+;)/g, '&amp;').replace(/</g, '&lt;');

/* marquee — doubled so the loop is seamless */
const marqueeEl = $('[data-marquee]');
if (marqueeEl) {
  const row = PROFILE.marquee.map((m) => `<span>${esc(m)}</span>`).join('');
  marqueeEl.innerHTML = row + row;
}

/* stats */
const statsEl = $('[data-stats]');
if (statsEl) {
  statsEl.innerHTML = PROFILE.stats
    .map(
      (s, i) => `<li data-reveal style="transition-delay:${i * 70}ms">
        <b data-count="${s.value}" data-suffix="${s.suffix || ''}" data-decimals="${s.decimals || 0}">0${s.suffix || ''}</b>
        <span>${esc(s.label)}</span>
      </li>`
    )
    .join('');
}

/* timeline */
const timelineEl = $('[data-timeline]');
if (timelineEl) {
  timelineEl.innerHTML = EXPERIENCE.map(
    (e) => `<li class="tl" data-reveal>
      <div class="tl__side">
        <p class="tl__period">${esc(e.period)}</p>
        ${e.current ? '<span class="tl__badge">Current</span>' : ''}
        ${e.education ? '<span class="tl__badge">Education</span>' : ''}
        <p class="tl__place">${esc(e.place)}</p>
      </div>
      <div class="tl__main">
        <h3 class="tl__role">${esc(e.role)}</h3>
        <a class="tl__org" href="${e.url}" target="_blank" rel="noopener noreferrer">${esc(e.org)} ↗</a>
        <ul class="tl__bullets" role="list">${e.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
        <ul class="tags" role="list">${e.tags.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}</ul>
      </div>
    </li>`
  ).join('');
}

/* lab */
const labEl = $('[data-lab]');
if (labEl) {
  labEl.innerHTML = LAB.map(
    (l, i) => `<li class="lab__card" data-reveal style="transition-delay:${(i % 4) * 60}ms">
      <i>L${String(i + 1).padStart(2, '0')}</i>
      <b>${esc(l.name)}</b>
      <p>${esc(l.note)}</p>
    </li>`
  ).join('');
}

/* skills */
const skillsEl = $('[data-skills]');
if (skillsEl) {
  skillsEl.innerHTML = SKILLS.map(
    (g, i) => `<article class="skillcard" data-reveal data-tilt style="transition-delay:${i * 70}ms">
      <h3>${esc(g.group)}</h3>
      <ul role="list">${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    </article>`
  ).join('');
}

/* socials */
const socialsEl = $('[data-socials]');
if (socialsEl) {
  socialsEl.innerHTML = PROFILE.socials
    .map(
      (s) =>
        `<li><a href="${s.url}" target="_blank" rel="noopener noreferrer" data-magnetic>${esc(
          s.label
        )} <i>${esc(s.handle)}</i></a></li>`
    )
    .join('');
}

const yearEl = $('[data-year]');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ============================================================
   2. WORK — list + detail + 3D formation
   ============================================================ */
const workListEl = $('[data-work-list]');
const workDetailEl = $('[data-work-detail]');
const workSceneTag = $('[data-work-scene]');
let activeProject = 0;

if (workListEl) {
  workListEl.innerHTML = PROJECTS.map(
    (p, i) => `<li>
      <button class="work__item${i === 0 ? ' is-active' : ''}" type="button" data-work="${i}"
        aria-pressed="${i === 0}">
        <b>${esc(p.name)}</b>
        <span>${String(i + 1).padStart(2, '0')} · ${esc(p.tag)}</span>
      </button>
    </li>`
  ).join('');
}

function renderProject(i) {
  const p = PROJECTS[i];
  if (!p || !workDetailEl) return;
  workDetailEl.innerHTML = `
    <p class="work__num"><span>${String(i + 1).padStart(2, '0')} / ${String(
      PROJECTS.length
    ).padStart(2, '0')}</span><span class="work__tag">${esc(p.tag)}</span></p>
    <h3 class="work__name">${esc(p.name)}</h3>
    <p class="work__blurb">${esc(p.blurb)}</p>
    <ul class="work__high" role="list">${p.highlights
      .map((h) => `<li>${esc(h)}</li>`)
      .join('')}</ul>
    <ul class="tags" role="list">${p.stack.map((s) => `<li class="tag">${esc(s)}</li>`).join('')}</ul>
    <p class="work__meta">${esc(p.year)} · ${esc(p.meta)}</p>
    ${
      p.link
        ? `<div class="work__links"><a class="btn btn--ghost" href="${p.link}" target="_blank" rel="noopener noreferrer" data-magnetic data-cursor-label="open">View on GitHub</a></div>`
        : ''
    }`;
  workDetailEl.animate(
    [
      { opacity: 0, filter: 'blur(6px)' },
      { opacity: 1, filter: 'blur(0px)' },
    ],
    { duration: reduced ? 1 : 520, easing: 'cubic-bezier(0.16,1,0.3,1)' }
  );
  if (workSceneTag) workSceneTag.textContent = p.scene;
  bindMagnetic(workDetailEl);
}

function setProject(i, fromUser = true) {
  activeProject = (i + PROJECTS.length) % PROJECTS.length;
  $$('[data-work]').forEach((b) => {
    const on = Number(b.dataset.work) === activeProject;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  renderProject(activeProject);
  if (workScene) {
    workScene.morphTo(PROJECTS[activeProject].scene);
    if (fromUser) workScene.burst(0.35);
  }
}

/* ============================================================
   3. 3D SCENES
   ============================================================ */
const isDark = () => html.dataset.theme !== 'light';

let heroScene = null;
let workScene = null;

const heroCanvas = $('[data-hero-canvas]');
const workCanvas = $('[data-work-canvas]');

function bootScenes() {
  try {
    if (heroCanvas)
      heroScene = createHeroScene(heroCanvas, { reduced, lowPower, dark: isDark() });
  } catch (err) {
    console.warn('hero scene unavailable', err);
    if (heroCanvas) heroCanvas.style.display = 'none';
  }
  try {
    if (workCanvas) {
      workScene = createWorkScene(workCanvas, { reduced, lowPower });
      workScene.setTheme(isDark());
      workScene.morphTo(PROJECTS[0].scene, 0.01);
    }
  } catch (err) {
    console.warn('work scene unavailable', err);
    if (workCanvas) workCanvas.style.display = 'none';
  }
}
bootScenes();
setProject(0, false);

/* pause offscreen canvases */
if ('IntersectionObserver' in window) {
  const vis = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const api = e.target === heroCanvas ? heroScene : workScene;
        if (!api) return;
        e.isIntersecting ? api.resume() : api.pause();
      });
    },
    { rootMargin: '120px' }
  );
  [heroCanvas, workCanvas].forEach((c) => c && vis.observe(c));
}

let resizeRaf = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    heroScene && heroScene.resize();
    workScene && workScene.resize();
  });
});

/* ============================================================
   4. CURSOR — ring + dot + contextual label
   ============================================================ */
const cursorEl = $('[data-cursor]');
if (cursorEl && !isTouch && !reduced) {
  const ring = $('.cursor__ring', cursorEl);
  const dot = $('.cursor__dot', cursorEl);
  const label = $('.cursor__label', cursorEl);
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const ringPos = { ...pos };

  window.addEventListener('pointermove', (e) => {
    pos.x = e.clientX;
    pos.y = e.clientY;
  });

  (function tick() {
    ringPos.x = lerp(ringPos.x, pos.x, 0.16);
    ringPos.y = lerp(ringPos.y, pos.y, 0.16);
    ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) translate(-50%, -50%)`;
    label.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) translate(-50%, -50%)`;
    dot.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  })();

  const hoverSel = 'a, button, [data-tilt], .work__item, .tag, li[data-reveal] b';
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor-label]');
    if (t) {
      cursorEl.classList.add('is-label');
      label.textContent = t.dataset.cursorLabel;
      return;
    }
    if (e.target.closest(hoverSel)) cursorEl.classList.add('is-hover');
  });
  document.addEventListener('pointerout', (e) => {
    if (e.target.closest('[data-cursor-label]')) cursorEl.classList.remove('is-label');
    if (e.target.closest(hoverSel)) cursorEl.classList.remove('is-hover');
  });
  window.addEventListener('blur', () => cursorEl.classList.remove('is-hover', 'is-label'));
}

/* magnetic buttons */
function bindMagnetic(root = document) {
  if (isTouch || reduced) return;
  $$('[data-magnetic]', root).forEach((el) => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = '1';
    const strength = 0.28;
    el.style.willChange = 'transform';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform 600ms cubic-bezier(0.16,1,0.3,1)';
      el.style.transform = 'translate(0,0)';
      setTimeout(() => (el.style.transition = ''), 620);
    });
  });
}
bindMagnetic();

/* 3D tilt on cards */
if (!isTouch && !reduced) {
  $$('[data-tilt]').forEach((el) => {
    el.style.transformStyle = 'preserve-3d';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transition = 'transform 700ms cubic-bezier(0.16,1,0.3,1)';
      el.style.transform = 'perspective(900px) rotateY(0) rotateX(0)';
      setTimeout(() => (el.style.transition = ''), 720);
    });
  });
}

/* ============================================================
   5. HERO + WORK POINTER INTERACTION
   ============================================================ */
if (heroCanvas && heroScene) {
  const hero = heroCanvas.parentElement;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    heroScene.setPointer(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      ((e.clientY - r.top) / r.height) * 2 - 1
    );
    heroScene.dragMove(e.clientX, e.clientY);
  });
  hero.addEventListener('pointerdown', (e) => heroScene.dragStart(e.clientX, e.clientY));
  window.addEventListener('pointerup', () => heroScene.dragEnd());
  hero.addEventListener('click', () => heroScene.punch(0.16));
  hero.addEventListener('pointerleave', () => heroScene.setPointer(0, 0));
}

if (workCanvas && workScene) {
  const stage = workCanvas.parentElement;
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    workScene.setPointer(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -(((e.clientY - r.top) / r.height) * 2 - 1)
    );
    workScene.dragMove(e.clientX, e.clientY);
  });
  stage.addEventListener('pointerleave', () => {
    workScene.clearPointer();
    workScene.dragEnd();
  });
  stage.addEventListener('pointerdown', (e) => workScene.dragStart(e.clientX, e.clientY));
  window.addEventListener('pointerup', () => workScene && workScene.dragEnd());
  stage.addEventListener('click', () => workScene.burst(0.55));
}

/* work list events + keyboard */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-work]');
  if (btn) setProject(Number(btn.dataset.work));
});
document.addEventListener('keydown', (e) => {
  if (!$('#work')) return;
  const inWork = $('#work').getBoundingClientRect();
  const focused = document.activeElement && document.activeElement.closest('[data-work]');
  const visible = inWork.top < innerHeight * 0.6 && inWork.bottom > innerHeight * 0.4;
  if (!focused && !visible) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    setProject(activeProject + 1);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    setProject(activeProject - 1);
  } else return;
  const next = $(`[data-work="${activeProject}"]`);
  if (focused && next) next.focus();
  e.preventDefault();
});

/* ============================================================
   6. THEME
   ============================================================ */
const sun = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M4.8 4.8l1.5 1.5M17.7 17.7l1.5 1.5M2.6 12h2.2M19.2 12h2.2M4.8 19.2l1.5-1.5M17.7 6.3l1.5-1.5"/></svg>`;
const moon = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.5 14.4A8.6 8.6 0 1 1 9.6 3.5a6.9 6.9 0 0 0 10.9 10.9z"/></svg>`;
const themeBtn = $('[data-theme-toggle]');
function paintTheme() {
  const dark = isDark();
  if (themeBtn) {
    themeBtn.innerHTML = dark ? sun : moon;
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#07060b' : '#f2f0f7');
  heroScene && heroScene.setTheme(dark);
  workScene && workScene.setTheme(dark);
}
paintTheme();
themeBtn &&
  themeBtn.addEventListener('click', () => {
    html.dataset.theme = isDark() ? 'light' : 'dark';
    paintTheme();
  });

/* ============================================================
   7. NAV — sticky, autohide, scroll-spy, mobile menu
   ============================================================ */
const nav = $('[data-nav]');
const burger = $('[data-burger]');
const mobileMenu = $('[data-mobile-menu]');
let lastY = window.scrollY;
let mobileOpen = false;

function onScroll() {
  const y = window.scrollY;
  if (nav) {
    nav.classList.toggle('is-stuck', y > 40);
    nav.classList.toggle('is-hidden', y > 400 && y > lastY + 4 && !mobileOpen);
  }
  lastY = y;
  const doc = document.documentElement;
  const p = y / Math.max(1, doc.scrollHeight - innerHeight);
  heroScene && heroScene.setScroll(Math.min(1, y / Math.max(1, innerHeight)));
  void p;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function toggleMenu(open) {
  mobileOpen = open;
  mobileMenu && mobileMenu.classList.toggle('is-open', open);
  burger && burger.classList.toggle('is-open', open);
  burger && burger.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('is-locked', open);
}
burger && burger.addEventListener('click', () => toggleMenu(!mobileOpen));
mobileMenu && $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
document.addEventListener('keydown', (e) => e.key === 'Escape' && mobileOpen && toggleMenu(false));

/* scroll-spy */
const navLinks = $$('[data-navlink]');
const spied = navLinks
  .map((a) => ({ a, sec: $(a.getAttribute('href')) }))
  .filter((x) => x.sec);
if ('IntersectionObserver' in window && spied.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const match = spied.find((x) => x.sec === en.target);
        navLinks.forEach((l) => l.classList.remove('is-active'));
        match && match.a.classList.add('is-active');
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  spied.forEach((x) => spy.observe(x.sec));
}

/* ============================================================
   8. REVEALS + COUNT-UP
   ============================================================ */
/* split headings into word masks */
$$('[data-reveal-lines]').forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  words.forEach((w, i) => {
    const outer = document.createElement('span');
    outer.className = 'rline';
    outer.textContent = w;
    outer.style.transitionDelay = `${Math.min(i * 55, 700)}ms`;
    el.appendChild(outer);
    el.appendChild(document.createTextNode(' '));
  });
});

function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.decimals || '0', 10);
  const suffix = el.dataset.suffix || '';
  if (reduced) {
    el.textContent = target.toFixed(dec) + suffix;
    return;
  }
  const dur = 1500;
  const t0 = performance.now();
  (function step(now) {
    const p = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * e).toFixed(dec) + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.matches('[data-reveal-lines]')) {
          $$('.rline', el).forEach((r) => r.classList.add('is-in'));
        } else {
          el.classList.add('is-in');
          $$('[data-count]', el).forEach(countUp);
        }
        io.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }
  );
  $$('[data-reveal], [data-reveal-lines]').forEach((el) => io.observe(el));
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  $$('.rline').forEach((r) => r.classList.add('is-in'));
}

/* ============================================================
   9. PRELOADER + HERO ENTRANCE
   ============================================================ */
const loader = $('[data-loader]');
const fill = $('[data-loader-fill]');
const pct = $('[data-loader-pct]');
let progress = 0;
let done = false;

function setProgress(v) {
  progress = Math.max(progress, Math.min(100, v));
  if (fill) fill.style.width = progress + '%';
  if (pct) pct.textContent = Math.round(progress);
}

const creep = setInterval(() => setProgress(progress + Math.random() * 7), 120);

function heroIn() {
  const words = $$('[data-hero-word]');
  words.forEach((w, i) => {
    w.style.opacity = '0';
    w.style.transform = 'translateY(0.9em) rotate(2deg)';
    w.style.transition = `opacity 900ms cubic-bezier(0.16,1,0.3,1) ${i * 70}ms, transform 1000ms cubic-bezier(0.16,1,0.3,1) ${i * 70}ms`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        w.style.opacity = '1';
        w.style.transform = 'none';
      });
    });
  });
}

function finish() {
  if (done) return;
  done = true;
  clearInterval(creep);
  setProgress(100);
  setTimeout(() => {
    loader && loader.classList.add('is-done');
    if (!reduced) heroIn();
    else $$('[data-hero-word]').forEach((w) => (w.style.opacity = '1'));
    setTimeout(() => loader && loader.remove(), 900);
  }, 260);
}

const ready = Promise.all([
  document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
  new Promise((res) =>
    document.readyState === 'complete' ? res() : window.addEventListener('load', res, { once: true })
  ),
]);
ready.then(() => setTimeout(finish, 260));
setTimeout(finish, 4200); /* never trap the visitor behind the loader */

/* ============================================================
   10. SMOOTH SCROLL (progressive enhancement)
   ============================================================ */
window.addEventListener('load', () => {
  // Progressive enhancement: only enable Lenis when the user hasn't requested reduced motion,
  // the device supports hover (not touch), and the environment isn't low-power. On low-power
  // devices the extra RAF work can cause delayed/laggy scrolling, so skip Lenis there.
  if (reduced || isTouch || lowPower || typeof window.Lenis !== 'function') return;
  // Reduce the duration so scroll responds more immediately while preserving smoothing.
  const lenis = new window.Lenis({ duration: 0.45, smoothWheel: true });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  lenis.on('scroll', onScroll);
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id && id.length > 1 ? $(id) : null;
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -80 });
    });
  });
});
