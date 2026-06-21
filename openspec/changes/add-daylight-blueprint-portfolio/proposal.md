## Why

We have a working dark-cinematic 3D/architectural-visualizer portfolio and want a **second, visually independent variant** to A/B different art direction without forking the proven engineering. The spine (preloader → nav → WebGL hero → filterable index → reveal/parallax gallery → Flip lightbox → studio statement → contact, all CMS-driven) is validated and must be preserved; only the *look and motion personality* change. This variant — **"DAYLIGHT / BLUEPRINT"** — is a bright, paper-white Swiss-modernist architect's studio: visible column grid, electric blueprint blue used boldly, grotesk + monospace type, hard 0px corners, and a more mechanical/snappier motion language (point-cloud hero instead of depth-map parallax, kinetic marquee, grid⇄list catalogue toggle).

Building it as a clean, token-driven, CMS-backed app means a render is added with **one data entry**, the accent palette is swapped with **one CSS variable**, and a third variant later is mostly a re-skin.

## What Changes

- **New standalone site**: Vite + vanilla TypeScript (no framework) single-page portfolio under a fresh brand (**STUDIO PLINTH**), structured into design-token styles and split `src/` modules (motion, smoothScroll, hero3d, gallery, lightbox, cms, images, nav, preloader, sections).
- **New "DAYLIGHT / BLUEPRINT" design system**: light palette (`--paper #F4F1EA` … `--accent #1B29FF`), grotesk display + Inter body + mono spec voice, tabular figures, a visible full-height column grid, hard corners, Swiss whitespace; single-variable accent swap (vermilion/chartreuse alts).
- **CMS-style data layer**: a `Project` schema behind a source-agnostic interface (placeholder JSON now; Sanity/Decap adapters swappable via env var). Hero + gallery read exclusively from it — nothing hardcoded.
- **Smooth scroll + declarative parallax**: GSAP ScrollSmoother wrapping `#smooth-wrapper > #smooth-content` with `data-speed`/`data-lag` effects; ScrollTrigger reveals; SplitText section heads; Flip lightbox.
- **WebGL hero (new treatment)**: Three.js (lazy chunk) renders the featured image as a **point-cloud / dot-matrix** with depth from luminance/`depthMap`, assembling on load and drifting with cursor + scroll — with the full fallback ladder (static image on no-WebGL/low-power/mobile/reduced-motion), in-view-only init, and full GPU disposal.
- **Gallery as structured editorial grid**: precise modular grid + full-bleed plate rows, big leading numerals, spec-table captions, `All`+category filters on a fixed bar, sharp accent hover with mono "VIEW INDEX", and a **grid⇄list catalogue toggle**.
- **Tier-2 polish**: monospace 000→100 preloader with column-grid draw-in, kinetic marquee of engine names, accent rule-wipe before section titles, live "N works" / clock in nav.
- **Accessibility & performance as hard requirements**: full `prefers-reduced-motion` path via `gsap.matchMedia()`, mobile simplification (Three.js off, single column), visible focus rings, lazy images with reserved dimensions (no CLS), transform/opacity-only animation, Lighthouse ≥90 perf & a11y.
- **Deployment**: GitHub Pages via GitHub Actions, Vite `base:'./'` for `/repo/` subpaths, plus a README.

## Capabilities

### New Capabilities
- `portfolio-shell`: Page architecture, brand, fixed monospace nav with a live element, section layout/order, the DAYLIGHT/BLUEPRINT design-token system and visible column grid, kinetic marquee, and section-title rule-wipe.
- `content-cms`: The `Project` schema, the source-agnostic data interface, swappable adapters selected by env var, and the placeholder dataset that drives hero + gallery.
- `gallery-index`: The structured editorial gallery — reveal/parallax/hover, spec-table captions with index numerals, `All`+category filters on a fixed bar, and the grid⇄list catalogue toggle.
- `lightbox`: The GSAP Flip morph lightbox (thumbnail→full) with spec table, focus trap, inert background, and Esc/backdrop/close dismissal.
- `webgl-hero`: The Three.js point-cloud hero with cursor+scroll parallax, lazy own-chunk loading, in-view-only init, GPU disposal, DPR/texture caps, and the static-image fallback ladder.
- `responsive-images`: The image-CDN srcset/WebP/AVIF responsive pattern (CORS-clean Unsplash), and the local offline SVG placeholder generator with reserved dimensions.
- `accessibility-motion`: The cross-cutting reduced-motion path, mobile simplification, keyboard focus rings, FOUC gate, transform/opacity-only animation rule, and the build's encoded motion guardrails.
- `deployment`: The GitHub Pages GitHub Actions workflow, Vite base config for subpath hosting, and the README run/CDN/CMS docs.

### Modified Capabilities
<!-- Greenfield variant; no existing OpenSpec specs to modify. -->

## Impact

- **New code (all additive)**: a full Vite project tree — `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `styles/` (tokens + base + layout/grid + components), `src/` modules listed above, `public/` assets, `.github/workflows/deploy.yml`, `README.md`.
- **Dependencies added**: `vite`, `typescript`, `three` (r170+), `gsap` (3.13+, with ScrollTrigger/ScrollSmoother/SplitText/Flip — all now free).
- **External systems**: Unsplash image CDN (runtime, CORS-clean) as default image source; optional Sanity/Decap CMS behind the data interface; GitHub Pages as the deploy target.
- **No impact** on the existing dark variant — this is an independent app in its own repo/working directory.
