/**
 * Lightbox — GSAP Flip morph (thumbnail → full) with a spec table beside the
 * full image. Focus-trapped, background inert, dismiss via Esc / backdrop /
 * close. Under reduced motion the open/close is instant (no morph).
 */
import type { Project } from './cms';
import { gsap, Flip, prefersReducedMotion } from './motion';
import { buildImg } from './images';

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export interface Lightbox {
  open: (project: Project, thumb: HTMLImageElement) => void;
  close: () => void;
}

export function createLightbox(): Lightbox {
  const root = document.getElementById('lightbox');
  if (!root) {
    return { open: () => {}, close: () => {} };
  }
  root.setAttribute('aria-labelledby', 'lightbox-title');

  // Background regions made inert while the dialog is open.
  const inertTargets = (): HTMLElement[] =>
    ['#smooth-wrapper', '#nav', '#filterbar', '.skip-link']
      .map((s) => document.querySelector<HTMLElement>(s))
      .filter((el): el is HTMLElement => Boolean(el));

  let opener: HTMLElement | null = null;
  let isOpen = false;
  let isClosing = false;
  let fullImg: HTMLImageElement | null = null;
  let lastThumb: HTMLImageElement | null = null;

  function setInert(on: boolean) {
    inertTargets().forEach((el) => {
      if (on) {
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
      } else {
        el.removeAttribute('inert');
        el.removeAttribute('aria-hidden');
      }
    });
  }

  function render(project: Project): HTMLImageElement {
    const num = String(project.order).padStart(2, '0');
    root!.innerHTML = `
      <div class="lightbox__backdrop" data-close></div>
      <div class="lightbox__dialog" role="document">
        <button class="lightbox__close mono" type="button" data-close aria-label="Close detail">Close ✕</button>
        <figure class="lightbox__figure" data-figure></figure>
        <div class="lightbox__panel">
          <span class="lightbox__num">${num}</span>
          <h2 class="lightbox__title" id="lightbox-title">${project.title}</h2>
          <div class="spec">
            <div class="spec__row"><span class="spec__k">Category</span><span class="spec__v">${project.category}</span></div>
            <div class="spec__row"><span class="spec__k">Year</span><span class="spec__v">${project.year}</span></div>
            <div class="spec__row"><span class="spec__k">Engine</span><span class="spec__v">${project.engine}</span></div>
            <div class="spec__row"><span class="spec__k">Index</span><span class="spec__v">No. ${num}</span></div>
          </div>
          <p class="mono mono--sm" style="color: var(--concrete); line-height: 1.7;">
            Full-resolution plate. Architectural visualization rendered in
            ${project.engine}. Part of the STUDIO PLINTH index.
          </p>
        </div>
      </div>`;

    const figure = root!.querySelector<HTMLElement>('[data-figure]')!;
    const img = buildImg(project, {
      w: 1600,
      h: Math.round((1600 * 3) / 4),
      sizes: '(max-width: 760px) 100vw, 70vw',
      index: project.order,
      className: 'lightbox__img',
    });
    img.loading = 'eager';
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
    figure.appendChild(img);
    return img;
  }

  function onKeydown(e: KeyboardEvent) {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const dialog = root!.querySelector<HTMLElement>('.lightbox__dialog');
    if (!dialog) return;
    const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => !el.hasAttribute('disabled') && el.offsetParent !== null,
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function open(project: Project, thumb: HTMLImageElement) {
    if (isOpen) return;
    opener = thumb.closest<HTMLElement>('[data-open]') ?? thumb;
    lastThumb = thumb;
    fullImg = render(project);

    root!.hidden = false;
    setInert(true);
    isOpen = true;
    document.addEventListener('keydown', onKeydown);
    root!.querySelectorAll<HTMLElement>('[data-close]').forEach((el) =>
      el.addEventListener('click', close),
    );

    const reduced = prefersReducedMotion();
    // Force layout so the dialog has its natural box before measuring.
    requestAnimationFrame(() => {
      root!.classList.add('is-open');
      if (!reduced && fullImg) {
        const dest = Flip.getState(fullImg);
        Flip.fit(fullImg, thumb, { scale: true });
        Flip.from(dest, {
          duration: 0.6,
          ease: 'power3.inOut',
          absolute: true,
          scale: true,
        });
        const panel = root!.querySelector<HTMLElement>('.lightbox__panel');
        const close = root!.querySelector<HTMLElement>('.lightbox__close');
        if (panel) gsap.from(panel, { autoAlpha: 0, x: 24, duration: 0.4, delay: 0.18 });
        if (close) gsap.from(close, { autoAlpha: 0, duration: 0.3, delay: 0.3 });
      }
      // Move focus into the dialog (a small, contained element — safe to focus).
      root!.querySelector<HTMLElement>('.lightbox__close')?.focus();
    });
  }

  function finishClose() {
    root!.hidden = true;
    root!.innerHTML = '';
    setInert(false);
    isOpen = false;
    isClosing = false;
    fullImg = null;
    document.removeEventListener('keydown', onKeydown);
    opener?.focus();
    opener = null;
  }

  function close() {
    // isClosing blocks a second Flip morph during the ~0.45s close animation
    // (e.g. a second Esc / backdrop click) while keeping the focus trap intact.
    if (!isOpen || isClosing) return;
    isClosing = true;
    root!.classList.remove('is-open');
    if (prefersReducedMotion() || !fullImg || !lastThumb) {
      finishClose();
      return;
    }
    // Morph the full image back toward the thumbnail, then tear down.
    Flip.fit(fullImg, lastThumb, {
      duration: 0.45,
      ease: 'power3.inOut',
      absolute: true,
      scale: true,
      onComplete: finishClose,
    });
  }

  return { open, close };
}
