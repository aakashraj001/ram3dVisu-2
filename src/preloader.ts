/**
 * Preloader — a monospace 000→100 counter while the column grid draws itself
 * in, then a clean horizontal reveal (slide-away, not a soft curtain).
 * Skipped entirely under reduced motion (the CSS gate already hides it; this
 * also resolves immediately so the boot sequence continues).
 */
import { gsap, EASE } from './motion';

export function skipPreloader(): void {
  const pre = document.getElementById('preloader');
  if (pre) pre.remove();
}

export function runPreloader(): Promise<void> {
  const pre = document.getElementById('preloader');
  if (!pre) return Promise.resolve();

  const grid = pre.querySelector<HTMLElement>('.preloader__grid');
  const count = pre.querySelector<HTMLElement>('[data-count]');
  const meta = pre.querySelector<HTMLElement>('.preloader__meta');

  return new Promise<void>((resolve) => {
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        pre.remove();
        resolve();
      },
    });

    if (grid) tl.to(grid, { scaleY: 1, duration: 0.7, ease: EASE }, 0);
    if (meta) tl.from(meta, { yPercent: 30, autoAlpha: 0, duration: 0.5, ease: EASE }, 0.05);
    if (count) {
      tl.to(
        counter,
        {
          v: 100,
          duration: 1.15,
          ease: 'power2.inOut',
          onUpdate: () => {
            count.textContent = String(Math.round(counter.v)).padStart(3, '0');
          },
        },
        0.1,
      );
    }
    // Clean horizontal reveal: slide the whole panel off (transform only).
    tl.to(pre, { xPercent: 100, duration: 0.75, ease: 'expo.inOut' }, '>+0.15');
  });
}
