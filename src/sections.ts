/**
 * Sections — builds the data-driven hero shell, kinetic marquee, studio
 * statement and contact/footer, plus the visible column grid. Also wires the
 * section motion (rule-wipes, staggered reveals, marquee loop, magnetic button,
 * hero intro). All motion here is created inside the full-motion matchMedia
 * context (see main.ts) and uses transform/opacity only.
 */
import type { Project } from './cms';
import { gsap, ScrollTrigger, SplitText, EASE, type MotionConditions } from './motion';
import { heroFallbackSrc } from './images';

const STATEMENT_WORDS = [
  'DAYLIGHT',
  'BLUEPRINT',
  'MASS',
  'SURFACE',
  'PLATE',
  'SECTION',
  'ELEVATION',
  'LIGHT',
];

/* -------------------------------------------------------------------------- */
/* Build (data-driven, motion-agnostic)                                        */
/* -------------------------------------------------------------------------- */

export function buildHero(featured: Project): void {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const fallback = heroFallbackSrc(featured, 1920, 1080);

  hero.innerHTML = `
    <div class="hero__stage" aria-hidden="true">
      <img class="hero__fallback" src="${fallback}" alt="" decoding="async" fetchpriority="high" />
      <div class="hero__canvas" data-hero-canvas></div>
      <div class="hero__veil"></div>
    </div>
    <div class="hero__content wrap">
      <div class="hero__eyebrow mono">
        <span>STUDIO PLINTH</span>
        <span>ARCHITECTURAL · INTERIOR · PRODUCT</span>
        <span>FEAT. ${featured.title.toUpperCase()} · ${featured.engine.toUpperCase()} · ${featured.year}</span>
      </div>
      <h1 class="hero__headline">The built world, rendered in daylight</h1>
      <p class="hero__sub">
        A measured drawing set of renders — architecture, interiors, product and
        experimental work — composed at noon, precise and confident.
      </p>
      <span class="hero__scrollcue"><span class="bar"></span>Scroll — Index</span>
    </div>`;
}

export function buildMarquee(projects: Project[]): void {
  const content = document.getElementById('smooth-content');
  const index = document.getElementById('index');
  if (!content || !index) return;

  const engines = Array.from(new Set(projects.map((p) => p.engine.toUpperCase())));
  const tokens = [...engines, ...STATEMENT_WORDS];

  const itemHtml = tokens
    .map((t) => `<span class="marquee__item">${t}<span class="dot">／</span></span>`)
    .join('');

  const band = document.createElement('div');
  band.className = 'marquee';
  band.setAttribute('aria-hidden', 'true');
  // Two copies → seamless -50% loop.
  band.innerHTML = `<div class="marquee__track" data-marquee>${itemHtml}${itemHtml}</div>`;

  content.querySelector('main')?.insertBefore(band, index);
}

export function buildStudio(): void {
  const studio = document.getElementById('studio');
  if (!studio) return;
  studio.innerHTML = `
    <div class="wrap">
      <div class="section-head">
        <div class="section-head__rule rule-wipe"></div>
        <div class="section-head__row">
          <h2 class="section-head__title" id="studio-title">Studio</h2>
          <span class="section-head__meta">02 — Statement</span>
        </div>
      </div>
      <div class="grid">
        <p class="studio__statement" data-reveal="rise">
          STUDIO PLINTH makes <b>measured images</b> of architecture and objects —
          light, mass and surface resolved with the discipline of a
          <b>drawing set</b>. Bright, structured, exact.
        </p>
        <div class="studio__notes">
          <div class="studio__note" data-reveal="up">
            <span class="spec__k">Location</span>
            <p>Zürich · Working worldwide</p>
          </div>
          <div class="studio__note" data-reveal="up">
            <span class="spec__k">Focus</span>
            <p>Visualization, animation, real-time</p>
          </div>
          <div class="studio__note" data-reveal="up">
            <span class="spec__k">Availability</span>
            <p>Commissions open — ${new Date().getFullYear()}</p>
          </div>
        </div>
      </div>
    </div>`;
}

export function buildContact(): void {
  const contact = document.getElementById('contact');
  if (!contact) return;
  contact.innerHTML = `
    <div class="wrap grid">
      <div class="section-head" style="grid-column: 1 / -1; padding-top: 0;">
        <div class="section-head__rule rule-wipe"></div>
        <div class="section-head__row">
          <h2 class="section-head__title" id="contact-title">Contact</h2>
          <span class="section-head__meta">03 — Get in touch</span>
        </div>
      </div>
      <p class="contact__big" data-reveal="rise">
        Let's build the image —
        <a href="mailto:studio@plinth.example">studio@plinth.example</a>
      </p>
      <div style="grid-column: 1 / -1; margin-top: var(--space-md);" data-reveal="up">
        <button class="magnetic" type="button" data-magnetic>
          <span class="magnetic__label">Start a project</span>
        </button>
      </div>
      <div class="contact__row">
        <span class="contact__meta">© ${new Date().getFullYear()} STUDIO PLINTH</span>
        <span class="contact__meta">DAYLIGHT / BLUEPRINT — Variant 02</span>
        <span class="contact__meta">Instagram · Behance · LinkedIn</span>
      </div>
    </div>`;
}

/** Build the visible full-height column grid, sized to the current --cols. */
export function initGridLines(): void {
  let host = document.getElementById('grid-lines');
  if (!host) {
    host = document.createElement('div');
    host.id = 'grid-lines';
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML = '<div class="grid-lines__inner"></div>';
    document.body.prepend(host);
  }
  const inner = host.querySelector<HTMLElement>('.grid-lines__inner');
  if (!inner) return;

  const render = () => {
    const cols = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--cols'),
      10,
    );
    const n = Number.isFinite(cols) ? cols : 12;
    if (inner.childElementCount === n) return;
    inner.innerHTML = Array.from({ length: n }, () => '<span></span>').join('');
  };
  render();
  let raf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(render);
  });
}

export function buildSections(featured: Project, projects: Project[]): void {
  buildHero(featured);
  buildMarquee(projects);
  buildStudio();
  buildContact();
  initGridLines();
}

/* -------------------------------------------------------------------------- */
/* Motion (full-motion context only)                                           */
/* -------------------------------------------------------------------------- */

/** Reveal the hero after the preloader (SplitText lines + eyebrow/sub/cue). */
export function initHeroIntro(): void {
  const headline = document.querySelector<HTMLElement>('.hero__headline');
  const eyebrow = document.querySelector<HTMLElement>('.hero__eyebrow');
  const sub = document.querySelector<HTMLElement>('.hero__sub');
  const cue = document.querySelector<HTMLElement>('.hero__scrollcue');

  const tl = gsap.timeline({ defaults: { ease: EASE } });

  if (headline) {
    const split = new SplitText(headline, { type: 'lines', linesClass: 'split-line' });
    // Each line sits in an overflow-clip wrapper so yPercent reads as a wipe-up.
    split.lines.forEach((line) => {
      (line as HTMLElement).style.overflow = 'hidden';
    });
    gsap.set(headline, { autoAlpha: 1 });
    tl.from(split.lines, { yPercent: 110, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0);
  }
  // Make the resting (visible) state authoritative BEFORE the from-tweens.
  // The motion gate (html.motion …{opacity:0}) would otherwise be recorded as
  // the from-tween destination, animating 0→0 and leaving these hidden.
  const others = [eyebrow, sub, cue].filter(Boolean) as HTMLElement[];
  if (others.length) gsap.set(others, { autoAlpha: 1 });
  if (eyebrow) tl.from(eyebrow, { yPercent: 40, autoAlpha: 0, duration: 0.6 }, 0.05);
  if (sub) tl.from(sub, { y: 24, autoAlpha: 0, duration: 0.6 }, 0.2);
  if (cue) tl.from(cue, { y: 12, autoAlpha: 0, duration: 0.6 }, 0.35);
}

/**
 * Section reveals, rule-wipes, marquee loop and magnetic button.
 * Returns a dispose() for the listeners the matchMedia context can't auto-revert.
 */
export function initSectionMotion(c: MotionConditions): () => void {
  // Section heads: the accent rule wipes across (scaleX, never clip-path), THEN
  // the title reveals — sequenced in one timeline so the order is guaranteed.
  gsap.utils.toArray<HTMLElement>('.section-head').forEach((head) => {
    const rule = head.querySelector<HTMLElement>('.rule-wipe');
    const title = head.querySelector<HTMLElement>('.section-head__title');
    const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: 'top 85%' } });
    if (rule)
      tl.fromTo(
        rule,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.6, ease: 'power4.out', transformOrigin: 'left center' },
        0,
      );
    if (title) {
      gsap.set(title, { yPercent: 16 });
      tl.to(title, { autoAlpha: 1, yPercent: 0, duration: 0.6, ease: 'expo.out' }, 0.28);
    }
  });

  // Staggered reveals (transform/opacity only).
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 85%',
    onEnter: (batch) =>
      gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        overwrite: true,
      }),
  });

  // Kinetic marquee.
  const track = document.querySelector<HTMLElement>('[data-marquee]');
  let marquee: gsap.core.Tween | undefined;
  if (track) {
    marquee = gsap.to(track, {
      xPercent: -50,
      duration: 28,
      ease: 'none',
      repeat: -1,
    });
  }

  // Scroll cue bar pulse.
  const cueBar = document.querySelector<HTMLElement>('.hero__scrollcue .bar');
  if (cueBar) {
    gsap.fromTo(
      cueBar,
      { scaleX: 0.2 },
      { scaleX: 1, transformOrigin: 'left', duration: 1.1, ease: 'power2.inOut', repeat: -1, yoyo: true },
    );
  }

  // Magnetic button (desktop only).
  const disposers: Array<() => void> = [];
  if (c.isDesktop) {
    const btn = document.querySelector<HTMLElement>('[data-magnetic]');
    const label = btn?.querySelector<HTMLElement>('.magnetic__label');
    if (btn) {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
      const lxTo = label ? gsap.quickTo(label, 'x', { duration: 0.5, ease: 'power3' }) : null;
      const lyTo = label ? gsap.quickTo(label, 'y', { duration: 0.5, ease: 'power3' }) : null;
      const onMove = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * 0.35);
        yTo(dy * 0.45);
        lxTo?.(dx * 0.12);
        lyTo?.(dy * 0.15);
      };
      const onLeave = () => {
        xTo(0);
        yTo(0);
        lxTo?.(0);
        lyTo?.(0);
      };
      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerleave', onLeave);
      disposers.push(() => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
      });
    }
  }

  return () => {
    marquee?.kill();
    disposers.forEach((d) => d());
  };
}
