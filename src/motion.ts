/**
 * Motion core — registers GSAP + free plugins and exposes capability checks.
 *
 * IMPORTANT MOTION RULES (encoded; they bit the first build):
 *  - Animate transform/opacity ONLY. Never animate clip-path on a
 *    GPU-composited/parallaxed layer (it paints garbage/red on some GPUs).
 *  - All motion is created inside gsap.matchMedia() so it auto-reverts on
 *    context change (reduced-motion / breakpoint) and on teardown.
 *  - Sticky bars are position:fixed OUTSIDE #smooth-wrapper (see smoothScroll).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, Flip);

export { gsap, ScrollTrigger, ScrollSmoother, SplitText, Flip };

/** Crisp, mechanical default ease (power4-ish). */
export const EASE = 'power4.out';
export const EASE_EXPO = 'expo.out';

/** A single matchMedia for the whole app — modules add contexts to it. */
export const mm = gsap.matchMedia();

/** The breakpoint/preference conditions every context uses. */
export const MM_CONDITIONS = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  isMobile: '(max-width: 800px)',
  isDesktop: '(min-width: 801px)',
} as const;

export interface MotionConditions {
  motionOk: boolean;
  reduced: boolean;
  isMobile: boolean;
  isDesktop: boolean;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia !== 'undefined' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function prefersReducedData(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

export function isMobileViewport(): boolean {
  return matchMedia('(max-width: 800px)').matches;
}

/** Conservative low-power heuristic for gating the WebGL hero. */
export function isLowPower(): boolean {
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || mem <= 4 || prefersReducedData();
}

/** Cheap WebGL availability probe (does not keep the context). */
export function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * True only when the full point-cloud hero should run: desktop, motion allowed,
 * WebGL present, not low-power. Everywhere else → static fallback image.
 */
export function shouldRunWebGLHero(): boolean {
  return (
    !prefersReducedMotion() &&
    !isMobileViewport() &&
    !isLowPower() &&
    webglAvailable()
  );
}
