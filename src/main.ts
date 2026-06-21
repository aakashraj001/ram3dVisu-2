/**
 * Boot / orchestration.
 *
 * Order: load CMS data → build data-driven DOM (motion-agnostic) → set up motion
 * contexts via gsap.matchMedia() → run the preloader, hero intro and (desktop,
 * capable hardware only) the lazy WebGL point-cloud hero.
 *
 * Motion contexts:
 *   reduced  → no smoother/parallax/reveals, static hero, preloader skipped.
 *   mobile   → reveals + marquee, NO ScrollSmoother (reduced parallax), no WebGL.
 *   desktop  → ScrollSmoother (effects/parallax) + reveals + WebGL hero eligible.
 */
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/layout.css';

import {
  mm,
  MM_CONDITIONS,
  prefersReducedMotion,
  shouldRunWebGLHero,
  type MotionConditions,
} from './motion';
import { getProjects, getFeatured } from './cms';
import { initNav } from './nav';
import { buildSections, initSectionMotion, initHeroIntro } from './sections';
import { buildGallery } from './gallery';
import { createLightbox } from './lightbox';
import { createSmoother, killSmoother } from './smoothScroll';
import { runPreloader, skipPreloader } from './preloader';
import type { HeroHandle } from './hero3d';

async function boot(): Promise<void> {
  const [projects, featured] = await Promise.all([getProjects(), getFeatured()]);

  // 1) Data-driven DOM — built once, independent of motion preference.
  initNav(projects);
  buildSections(featured, projects);
  const lightbox = createLightbox();
  const gallery = buildGallery(projects, lightbox.open);

  // 2) Motion contexts (auto-revert on preference/breakpoint change).
  mm.add(MM_CONDITIONS, (ctx) => {
    const c = ctx.conditions as unknown as MotionConditions;
    if (c.reduced) {
      // Strip the sticky motion gate so any reveal that GSAP made visible — then
      // had reverted on this context switch — can't be re-hidden by the CSS gate.
      document.documentElement.classList.remove('motion');
      skipPreloader();
      return; // everything visible; no smoothing/parallax/reveals
    }
    if (c.isDesktop) createSmoother(); // smooth scroll + declarative parallax
    const disposeSections = initSectionMotion(c);
    const disposeGallery = gallery.initMotion(c);
    return () => {
      disposeSections();
      disposeGallery();
      killSmoother();
    };
  });

  // 3) Preloader → hero intro → lazy WebGL hero (motion path only).
  let heroHandle: HeroHandle | null = null;

  const maybeStartHero = async () => {
    if (heroHandle || !shouldRunWebGLHero()) return;
    const canvas = document.querySelector<HTMLElement>('[data-hero-canvas]');
    if (!canvas) return;
    const { initPointCloudHero } = await import('./hero3d'); // own chunk
    heroHandle = await initPointCloudHero(canvas, featured);
  };

  if (prefersReducedMotion()) {
    skipPreloader();
  } else {
    await runPreloader();
    initHeroIntro();
    await maybeStartHero();
  }

  // Dispose the GPU hero when leaving the desktop/full-motion context.
  const heroMedia = matchMedia('(min-width: 801px) and (prefers-reduced-motion: no-preference)');
  heroMedia.addEventListener('change', () => {
    if (!heroMedia.matches && heroHandle) {
      heroHandle.dispose();
      heroHandle = null;
    } else if (heroMedia.matches) {
      void maybeStartHero();
    }
  });
}

boot().catch((err) => {
  console.error('[STUDIO PLINTH] boot failed:', err);
  // Failsafe: never leave motion users staring at hidden content.
  document.documentElement.classList.remove('motion');
  skipPreloader();
});
