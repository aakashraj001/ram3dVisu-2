/**
 * Gallery / Index — structured editorial grid built from CMS data.
 *
 * Behaviours: scroll-reveal (via the central [data-reveal] batch) + layered
 * image/caption parallax (data-speed, active only when ScrollSmoother effects
 * are on, i.e. desktop), sharp accent hover (CSS), spec-table captions, All +
 * category filters on a fixed bar (Flip), and a grid⇄list catalogue toggle
 * (Flip morph of the shared piece containers). Clicking a piece opens the
 * lightbox via the supplied callback.
 */
import type { Project, Category } from './cms';
import { CATEGORIES } from './cms';
import { gsap, Flip, prefersReducedMotion, type MotionConditions } from './motion';
import { buildImg } from './images';

export type OpenHandler = (project: Project, thumb: HTMLImageElement) => void;

export interface GalleryHandle {
  initMotion(c: MotionConditions): () => void;
}

const SIZES_PIECE = '(max-width: 800px) 100vw, (max-width: 1024px) 50vw, 50vw';
const SIZES_PLATE = '100vw';

function specRow(k: string, v: string | number): string {
  return `<div class="spec__row"><span class="spec__k">${k}</span><span class="spec__v">${v}</span></div>`;
}

function createPiece(project: Project, i: number): HTMLElement {
  const num = String(i + 1).padStart(2, '0');
  const article = document.createElement('article');
  article.className = 'piece' + (project.featured ? ' piece--plate' : '');
  article.dataset.id = project.id;
  article.dataset.category = project.category;
  article.dataset.reveal = 'up';
  article.dataset.flipId = project.id;

  // --- Grid representation -------------------------------------------------
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'piece__link';
  link.setAttribute('data-open', '');
  link.setAttribute('aria-label', `Open ${project.title}`);

  const media = document.createElement('div');
  media.className = 'piece__media';
  const img = buildImg(project, {
    w: project.featured ? 1600 : 800,
    h: project.featured ? 700 : 600,
    sizes: project.featured ? SIZES_PLATE : SIZES_PIECE,
    index: i + 1,
    className: 'piece__img',
  });
  img.dataset.thumb = project.id;
  media.appendChild(img);

  const hover = document.createElement('div');
  hover.className = 'piece__hover';
  hover.setAttribute('aria-hidden', 'true');
  hover.innerHTML = `
    <span class="piece__xline"></span>
    <span class="piece__yline"></span>
    <span class="piece__target"></span>
    <span class="piece__readout" data-readout>050 · 050</span>`;
  media.appendChild(hover);

  const indexNum = document.createElement('span');
  indexNum.className = 'piece__index';
  indexNum.setAttribute('data-speed', '1.18');
  indexNum.textContent = num;

  link.appendChild(media);
  link.appendChild(indexNum);

  const caption = document.createElement('div');
  caption.className = 'piece__caption';
  caption.setAttribute('data-speed', '0.92');
  caption.innerHTML = `
    <h3 class="piece__title">${project.title}</h3>
    <span class="piece__num">No. ${num}</span>
    <div class="spec">
      ${specRow('Category', project.category)}
      ${specRow('Year', project.year)}
      ${specRow('Engine', project.engine)}
    </div>`;

  // --- List / catalogue representation ------------------------------------
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'catalogue-row';
  row.setAttribute('data-open', '');
  row.setAttribute('aria-label', `Open ${project.title}`);
  row.innerHTML = `
    <span class="catalogue-row__num">${num}</span>
    <span class="catalogue-row__title">${project.title}</span>
    <span class="catalogue-row__cell catalogue-row__cell--cat">${project.category}</span>
    <span class="catalogue-row__cell">${project.year}</span>
    <span class="catalogue-row__cell catalogue-row__cell--engine">${project.engine}</span>`;

  article.append(link, caption, row);
  return article;
}

function buildFilterBar(projects: Project[]): HTMLElement | null {
  const bar = document.getElementById('filterbar');
  if (!bar) return null;
  const present: Category[] = CATEGORIES.filter((c) =>
    projects.some((p) => p.category === c),
  );

  const filters = [
    `<button class="filter" data-filter="all" aria-pressed="true">All</button>`,
    ...present.map(
      (c) => `<button class="filter" data-filter="${c}" aria-pressed="false">${c}</button>`,
    ),
  ].join('');

  bar.innerHTML = `
    <div class="filterbar__inner wrap">
      <div class="filters" role="group" aria-label="Filter works by category">${filters}</div>
      <div class="viewtoggle" role="group" aria-label="Gallery view">
        <button class="viewtoggle__btn" data-view="grid" aria-pressed="true">Grid</button>
        <button class="viewtoggle__btn" data-view="list" aria-pressed="false">List</button>
      </div>
    </div>`;
  bar.hidden = false;
  return bar;
}

export function buildGallery(projects: Project[], onOpen: OpenHandler): GalleryHandle {
  const index = document.getElementById('index');
  if (!index) return { initMotion: () => () => {} };

  index.innerHTML = `
    <div class="wrap">
      <div class="section-head">
        <div class="section-head__rule rule-wipe"></div>
        <div class="section-head__row">
          <h2 class="section-head__title" id="index-title">Index</h2>
          <span class="section-head__meta" data-index-meta>01 — ${String(projects.length).padStart(2, '0')} Works</span>
        </div>
      </div>
    </div>
    <div class="wrap">
      <div class="gallery" data-gallery></div>
    </div>`;

  const gallery = index.querySelector<HTMLElement>('[data-gallery]');
  if (!gallery) return { initMotion: () => () => {} };

  projects.forEach((p, i) => gallery.appendChild(createPiece(p, i)));

  const byId = new Map(projects.map((p) => [p.id, p]));

  // --- Click → lightbox (delegated) ---------------------------------------
  gallery.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
    if (!trigger) return;
    const article = trigger.closest<HTMLElement>('.piece');
    const id = article?.dataset.id;
    if (!id) return;
    const project = byId.get(id);
    const thumb = article?.querySelector<HTMLImageElement>('[data-thumb]');
    if (project && thumb) onOpen(project, thumb);
  });

  // --- Crosshair tracking (delegated, rAF-coalesced) ----------------------
  // Sets --cx/--cy (%) on the hovered media so the guide lines + target + live
  // readout follow the pointer. One listener for the whole gallery.
  let pendingMove: PointerEvent | null = null;
  let moveRaf = 0;
  const pad3 = (n: number) => String(Math.round(n)).padStart(3, '0');
  const flushMove = () => {
    moveRaf = 0;
    const e = pendingMove;
    pendingMove = null;
    if (!e) return;
    const media = (e.target as HTMLElement).closest<HTMLElement>('.piece__media');
    if (!media) return;
    const rect = media.getBoundingClientRect();
    const xp = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yp = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    media.style.setProperty('--cx', `${xp.toFixed(1)}%`);
    media.style.setProperty('--cy', `${yp.toFixed(1)}%`);
    const readout = media.querySelector<HTMLElement>('[data-readout]');
    if (readout) readout.textContent = `${pad3(xp)} · ${pad3(yp)}`;
  };
  gallery.addEventListener(
    'pointermove',
    (e) => {
      pendingMove = e;
      if (!moveRaf) moveRaf = requestAnimationFrame(flushMove);
    },
    { passive: true },
  );

  // --- Filters & view toggle ----------------------------------------------
  const bar = buildFilterBar(projects);
  let currentView: 'grid' | 'list' = 'grid';

  function applyFilter(filter: string) {
    const pieces = gsap.utils.toArray<HTMLElement>('.piece', gallery!);
    const animate = !prefersReducedMotion() && currentView === 'grid';
    const state = animate ? Flip.getState(pieces) : null;

    pieces.forEach((pc) => {
      const show = filter === 'all' || pc.dataset.category === filter;
      pc.style.display = show ? '' : 'none';
    });

    if (state) {
      Flip.from(state, {
        duration: 0.55,
        ease: 'power3.inOut',
        scale: true,
        absolute: true,
        stagger: 0.02,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25 }),
      });
    }
  }

  function setFilter(filter: string) {
    if (!bar) return;
    bar.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.filter === filter)),
    );
    applyFilter(filter);
  }

  function setView(view: 'grid' | 'list') {
    if (!bar || view === currentView) return;
    currentView = view;
    bar.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.view === view)),
    );
    const animate = !prefersReducedMotion();
    const state = animate ? Flip.getState('.piece') : null;
    index!.classList.toggle('index--list', view === 'list');
    if (state) {
      Flip.from(state, {
        duration: 0.6,
        ease: 'power3.inOut',
        absolute: true,
        stagger: 0.015,
      });
    }
  }

  bar?.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const f = t.closest<HTMLElement>('[data-filter]');
    if (f?.dataset.filter) {
      setFilter(f.dataset.filter);
      return;
    }
    const v = t.closest<HTMLElement>('[data-view]');
    if (v?.dataset.view === 'grid' || v?.dataset.view === 'list') setView(v.dataset.view);
  });

  // --- Filter bar visibility (motion-independent) -------------------------
  // inert is kept in lockstep with .is-visible so the off-screen (translated)
  // bar never holds focus or appears in the accessibility tree.
  if (bar) {
    bar.toggleAttribute('inert', true); // hidden by default
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            bar.classList.toggle('is-visible', entry.isIntersecting);
            bar.toggleAttribute('inert', !entry.isIntersecting);
          }
        },
        { rootMargin: '-20% 0px -40% 0px' },
      );
      io.observe(index);
    } else {
      bar.classList.add('is-visible');
      bar.removeAttribute('inert');
    }
  }

  return {
    // Reveals are handled by the central [data-reveal] batch in sections.ts and
    // parallax is declarative (data-speed). Nothing extra to wire per-context.
    initMotion: () => () => {},
  };
}
