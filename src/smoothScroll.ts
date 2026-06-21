/**
 * Smooth scroll — ScrollSmoother wrapping #smooth-wrapper > #smooth-content.
 *
 * Created ONLY inside the full-motion matchMedia context (see main.ts), so it
 * never runs under prefers-reduced-motion. In-page navigation scrolls to a
 * COMPUTED position and never calls element.focus() on tall sections (browsers
 * ignore {preventScroll:true} for tall elements and it cancels the smoother
 * tween).
 */
import { ScrollSmoother, prefersReducedMotion } from './motion';

let smoother: ScrollSmoother | null = null;

export function createSmoother(): ScrollSmoother {
  smoother = ScrollSmoother.create({
    wrapper: '#smooth-wrapper',
    content: '#smooth-content',
    smooth: 1.2,
    effects: true, // declarative data-speed / data-lag parallax
    normalizeScroll: true,
  });
  return smoother;
}

export function killSmoother(): void {
  smoother?.kill();
  smoother = null;
}

export function getSmoother(): ScrollSmoother | null {
  return smoother;
}

function navHeight(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--nav-h');
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : 56;
}

/**
 * Smooth-scroll to an in-page target, offset by the fixed nav height.
 * Uses the smoother's own offset() math when active (robust under the
 * transform); otherwise falls back to a native computed scroll.
 */
export function scrollToTarget(target: string | Element): void {
  const el =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : (target as HTMLElement);
  if (!el) return;

  const offset = navHeight();

  if (smoother) {
    const y = smoother.offset(el, 'top top') - offset;
    smoother.scrollTo(y, true);
    return;
  }

  // No smoother (reduced motion / not yet created): computed native scroll.
  const y = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({
    top: y,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
  // Intentionally NOT calling el.focus() — see file header.
}
