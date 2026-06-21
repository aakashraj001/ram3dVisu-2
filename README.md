# STUDIO PLINTH — _Daylight / Blueprint_

A bright, Swiss-modernist single-page portfolio for a 3D / architectural
visualizer. This is **variant 02** of a proven visualizer-portfolio engine:
same architecture and feature set, a completely different look — a sun-washed
"architect's studio / white-cube gallery at noon" with a visible blueprint
column grid, electric-blue accents, grotesk + monospace type, and a
**point-cloud WebGL hero**.

Built with **Vite + vanilla TypeScript**, **GSAP** (ScrollSmoother / ScrollTrigger
/ SplitText / Flip) and **Three.js** (lazy hero chunk only). CMS-driven: adding a
render is one data entry; re-theming is one CSS variable.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build locally
```

> Requires Node 18+ (Node 20 recommended).

---

## What's in here

```
index.html              # shell + inline FOUC-gate script + fixed overlays
styles/
  tokens.css            # ← the whole DAYLIGHT/BLUEPRINT identity (palette, type, grid, motion)
  base.css              # reset, focus rings, motion-gate hidden states
  layout.css            # visible column grid, nav, gallery, lightbox, preloader…
src/
  main.ts               # boot + gsap.matchMedia() motion contexts
  motion.ts             # GSAP plugin registration + capability detection
  smoothScroll.ts       # ScrollSmoother + computed-position in-page nav
  preloader.ts          # 000→100 counter + grid draw-in + horizontal reveal
  nav.ts                # fixed mono utility bar + live "N works · clock"
  sections.ts           # hero shell, marquee, studio, contact, section motion
  gallery.ts            # editorial grid, filters, grid⇄list toggle (Flip)
  lightbox.ts           # Flip morph lightbox, focus trap, inert background
  hero3d.ts             # Three.js point-cloud hero (own lazy chunk)
  cms/                  # Project schema + source-agnostic data layer + adapters
  images/               # responsive CDN srcset + offline SVG generator
.github/workflows/deploy.yml   # GitHub Pages CI
```

---

## Re-theming (one variable)

The entire identity lives in [`styles/tokens.css`](styles/tokens.css). To make
another variant, change **only** `--accent`:

```css
:root {
  --accent: #1b29ff; /* electric blueprint blue (default) */
  /* --accent: #ff3b1f;  vermilion */
  /* --accent: #c8ff00;  chartreuse — then also set --accent-ink: #14150f; */
}
```

`--accent` drives the active filter fill, link underlines, hover blocks, the
magnetic button, focus rings and the scroll cue.

---

## Content (the CMS data layer)

Content is read through a **source-agnostic interface** (`getProjects()` /
`getFeatured()`), so the hero and gallery never know where data comes from.
The active source is chosen by an env var (see [`.env.example`](.env.example)):

```bash
VITE_CMS_SOURCE=placeholder   # default — bundled local dataset
VITE_CMS_SOURCE=sanity        # Sanity adapter (stub)
VITE_CMS_SOURCE=decap         # Decap / Netlify CMS adapter (stub)
```

**Add a render:** append one entry to `PROJECTS` in
[`src/cms/placeholder.ts`](src/cms/placeholder.ts). It appears in the gallery,
becomes filterable, and is eligible for the hero — no markup changes.

```ts
{
  id: 'my-render',
  title: 'My Render',
  category: 'architecture',   // architecture | interior | product | experimental
  year: 2026,
  engine: 'Corona 12',
  image: '1487958449943-2429e8be8625', // Unsplash photo id (no "photo-" prefix)
  depthMap: undefined,        // optional, for richer point-cloud depth
  featured: false,            // featured → renders as a full-bleed plate + hero candidate
  order: 13,
}
```

**Connect a real CMS:** set `VITE_CMS_SOURCE` and implement the matching adapter
in [`src/cms/sanity.ts`](src/cms/sanity.ts) or
[`src/cms/decap.ts`](src/cms/decap.ts) — both are stubbed with the exact query →
`Project` mapping to fill in. No consumer code changes are needed.

---

## Images & the CDN base

Images use a responsive **Unsplash CDN** pattern (CORS-clean `auto=format`, so
the WebGL hero can texture them) defined in
[`src/images/cdn.ts`](src/images/cdn.ts).

- **Change the CDN origin:** set `VITE_IMAGE_CDN_BASE` (defaults to
  `https://images.unsplash.com`). The URL form is
  `…/photo-{id}?w&h&fit=crop&crop=entropy&q=72&auto=format`.
- **Go fully offline (zero network):** set `VITE_IMAGE_SOURCE=offline`. Every
  image becomes a deterministic, locally generated **SVG blueprint placeholder**
  ([`src/images/placeholder.ts`](src/images/placeholder.ts)) — the gallery and
  hero fallback render with no external requests. A failed CDN image also falls
  back to this SVG automatically.

All images reserve their dimensions (no CLS), load lazily and decode async.

---

## Accessibility & performance

- **Reduced motion** (`prefers-reduced-motion: reduce`): no smoothing/parallax/
  SplitText, static hero, preloader skipped — all via `gsap.matchMedia()`. A
  head-inline gate prevents any flash of hidden content.
- **Mobile / small screens:** Three.js off (static hero), reduced parallax,
  single-column gallery.
- **No-WebGL / low-power:** static featured image; the Three.js chunk is never
  loaded.
- Visible accent focus rings, focus-trapped + inert-background lightbox, in-page
  nav that smooth-scrolls to a computed position (never `element.focus()` on tall
  sections), transform/opacity-only animation, and a deferred Three.js chunk.
  Targets Lighthouse perf & a11y ≥ 90.

---

## Deploying to GitHub Pages

`vite.config.ts` sets `base: './'`, so the build works on a `/repo/` subpath.

1. Push to `main` (or `master`).
2. In the repo: **Settings → Pages → Build and deployment → Source = GitHub
   Actions**.
3. The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
   builds and publishes `dist/` on every push.

Manual one-off: `npm run build` and serve `dist/` from any static host.
