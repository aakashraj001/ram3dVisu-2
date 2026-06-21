/**
 * Nav — fixed monospace utility bar (positioned outside #smooth-wrapper).
 * Wordmark left; Index/Studio/Contact right; a live "N works · clock" element
 * for the technical/spec-sheet feel. In-page links use the computed
 * smooth-scroll (never element.focus()).
 */
import type { Project } from './cms';
import { scrollToTarget } from './smoothScroll';

let clockTimer: number | undefined;

export function initNav(projects: Project[]): void {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const works = String(projects.length).padStart(2, '0');

  nav.innerHTML = `
    <div class="nav__inner wrap">
      <a class="nav__brand" href="#hero" data-nav="#hero">STUDIO&nbsp;<b>PLINTH</b></a>
      <div class="nav__right">
        <span class="nav__live" data-live aria-hidden="true"></span>
        <nav class="nav__links" aria-label="Sections">
          <a class="nav__link" href="#index" data-nav="#index">Index</a>
          <a class="nav__link" href="#studio" data-nav="#studio">Studio</a>
          <a class="nav__link" href="#contact" data-nav="#contact">Contact</a>
        </nav>
      </div>
    </div>`;

  nav.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const sel = a.getAttribute('data-nav');
      if (sel) scrollToTarget(sel);
    });
  });

  const live = nav.querySelector<HTMLElement>('[data-live]');
  if (live) {
    const tick = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      live.innerHTML = `<b>${works}</b>&nbsp;WORKS · ${hh}:${mm}:${ss}`;
    };
    tick();
    clockTimer = window.setInterval(tick, 1000);
  }
}

export function disposeNav(): void {
  if (clockTimer !== undefined) {
    clearInterval(clockTimer);
    clockTimer = undefined;
  }
}
