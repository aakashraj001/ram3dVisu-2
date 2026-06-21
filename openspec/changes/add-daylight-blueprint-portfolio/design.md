## Context

This is the **second art-direction variant** of a proven 3D/architectural-visualizer portfolio. The engineering spine (preloader → fixed nav → WebGL hero → filterable index → reveal/parallax gallery → Flip lightbox → studio statement → contact, all CMS-driven) is fixed and validated; this change re-skins it as **"DAYLIGHT / BLUEPRINT"** (bright Swiss-modernist, paper-white, electric blueprint blue, visible column grid, grotesk+mono type) and swaps the hero treatment to a **point-cloud**.

Hard constraints carried from the first build (these are the gotchas that bit us — see Risks):
- GSAP ScrollSmoother applies a `transform` to `#smooth-content`; CSS `position:sticky` and naïve focus management break under it.
- Animating `clip-path` on a GPU-composited/parallaxed layer paints garbage on some GPUs.
- WebGL must never reach first paint, must dispose all GPU resources, and must degrade for reduced-motion/low-power/mobile/no-WebGL.
- Reduced-motion users must never see a FOUC from motion-only initial-hidden states.

Stakeholders: the studio (brand **STUDIO PLINTH**), the visualizer adding works via the CMS, and viewers on a range of devices.

## Goals / Non-Goals

**Goals:**
- A token-driven, CMS-backed single-page site where **adding a render = one data entry** and **changing the accent = one CSS variable**.
- Identical feature set and behavior contract to the original; a *completely* different, bright/structured look and a snappier/mechanical motion personality.
- A clean module split (`styles/` tokens + `src/` feature modules) with a source-agnostic data interface (placeholder JSON now, Sanity/Decap later via env var).
- Full accessibility + performance: reduced-motion path, mobile simplification, no CLS, transform/opacity-only animation, Lighthouse ≥90 perf & a11y.
- Lazy Three.js hero in its own chunk with a complete fallback ladder and GPU disposal.
- One-command dev/build and automated GitHub Pages deploy on a `/repo/` subpath.

**Non-Goals:**
- Not building a real CMS backend now — only the interface + a placeholder adapter, with documented seams for Sanity/Decap.
- Not a multi-page site, router, or blog. Single page, anchored sections.
- Not modifying or sharing code with the existing dark variant; this is an independent app.
- Not server-side rendering — static SPA on a CDN.
- Not shipping a custom WebGL fallback for ancient browsers beyond the static-image path.

## Decisions

**D1 — Vanilla TS + Vite over a framework.** The site is presentational with imperative animation (GSAP/Three) owning the DOM; a VDOM framework would fight GSAP and bloat the bundle. *Alternative considered:* React + R3F — rejected: heavier first paint, harder to keep WebGL out of the critical path, and the brief mandates vanilla TS.

**D2 — Design tokens as CSS custom properties in `styles/tokens.css`.** Palette, type scale, spacing, grid, and motion durations are variables; the whole "DAYLIGHT/BLUEPRINT" identity and the single-variable accent swap (blue→vermilion/chartreuse) live here. JS reads tokens via `getComputedStyle` where it needs colors (e.g. hero points, focus rings). *Alternative:* Sass — rejected: native CSS vars give runtime theming and zero build step for styles.

**D3 — ScrollSmoother owns scroll; sticky bars live OUTSIDE the smoother.** `#smooth-wrapper > #smooth-content` is wrapped with `smooth:1.2, effects:true, normalizeScroll:true`. The nav and the gallery filter bar are `position:fixed` siblings of `#smooth-wrapper`, never `position:sticky` and never ScrollTrigger-pinned in-flow (large section padding mis-positions a pin). Parallax is declarative via `data-speed`/`data-lag`. *Alternative:* Lenis + manual parallax — rejected: the brief mandates ScrollSmoother and its declarative effects reduce custom code.

**D4 — All entrance reveals use transform + opacity only; never `clip-path` on composited layers.** Rule wipes are an accent bar scaled/translated (`scaleX`/`translate`), section reveals are `y`+`autoAlpha`. This sidesteps the GPU clip-path garbage bug. Numbers count/flip via tween of a textContent counter (tabular figures prevent width jitter).

**D5 — Motion centralized in `motion.ts` + `gsap.matchMedia()`.** A single matchMedia declares three contexts: `(prefers-reduced-motion: no-preference)` desktop = full motion + Three.js; `(max-width: 800px)` = reduced parallax, single column, **Three.js off**; `(prefers-reduced-motion: reduce)` = no smoothing/parallax/SplitText, static hero, preloader skipped. All ScrollTriggers/SplitText/ScrollSmoother are created inside matchMedia so they auto-revert on context change and on teardown.

**D6 — FOUC gate via inline `<head>` script.** Motion-only initial-hidden states are scoped under a `.motion` class on `<html>`. A tiny inline script adds `.motion` **only** when `matchMedia('(prefers-reduced-motion: no-preference)').matches`. Reduced-motion users never get the hidden states, so content is visible immediately even before the JS bundle loads.

**D7 — Hero as a Three.js point-cloud, lazy in its own chunk.** `hero3d.ts` is loaded with `import()` only after an IntersectionObserver/ScrollTrigger confirms the hero is in view AND the full-motion context is active. It samples the featured image (and optional `depthMap`) on an offscreen canvas to a grid of points, z = luminance-derived depth, color = pixel color; points assemble on load (GSAP stagger) and drift with cursor + scroll. Caps: `renderer.setPixelRatio(min(devicePixelRatio, 2))`, source texture downscaled so the longest edge ≤2048px, point count scaled to viewport. On exit (out of view / context change / page hide) it stops the RAF loop and disposes geometry, material, texture, and renderer, and drops the canvas. *Alternatives accepted by brief but not chosen:* depth-map 2.5D parallax (that's the *first* variant — must differ), wireframe extrusion, halftone/ASCII shader, RGB-split. Point-cloud chosen because it reads most "technical/architectural/drawing-set."

**D8 — Source-agnostic CMS interface.** `cms/types.ts` defines `Project`; `cms/index.ts` exposes `getProjects(): Promise<Project[]>` and `getFeatured(): Promise<Project>`. The adapter is selected by `import.meta.env.VITE_CMS_SOURCE` (`'placeholder' | 'sanity' | 'decap'`, default placeholder). Only the placeholder adapter (local JSON) is implemented; Sanity/Decap adapters are stubbed with the same signature and a documented mapping. Consumers (`gallery`, `hero3d`) depend only on the interface.

**D9 — Images via CDN srcset with an offline SVG fallback.** `images/cdn.ts` builds Unsplash URLs (`?w&h&fit=crop&crop=entropy&q=72&auto=format`, CORS-clean so the hero can texture them) and emits `srcset`/`sizes` for responsive WebP/AVIF. Every `<img>` gets explicit `width`/`height` (or aspect-ratio box) → no CLS, plus `loading="lazy"` and `decoding="async"`. `images/placeholder.ts` deterministically generates an SVG (blueprint grid + index numeral, seeded by project id) as a data-URI so the gallery renders with **zero network**; a build/runtime flag (`VITE_IMAGE_SOURCE=offline`) routes all images through it.

**D10 — Gallery grid⇄list via Flip; filters via class toggles.** Filtering toggles a `data-active` attr and animates in/out with Flip (layout morph) under full motion, instant under reduced motion. The grid⇄list toggle re-renders the same dataset as either the editorial modular grid or a numbered monospace spec table; the transition is a Flip morph of the shared items. The lightbox open is also Flip (thumbnail rect → full rect), with the spec table beside the image.

**D11 — In-page nav scrolls to a computed position, never `element.focus()`.** Nav links call `ScrollSmoother.scrollTo(target, true)` / or smooth-scroll to `target.getBoundingClientRect().top + scrollY − navHeight`. We do **not** move focus to tall sections (browsers ignore `{preventScroll:true}` there and it cancels the smoother tween). Focus management is reserved for the lightbox (a contained, focus-trapped dialog).

**D12 — Deploy with Vite `base:'./'` + GitHub Actions.** Relative base makes assets resolve on `user.github.io/repo/`. The workflow builds on push to `main` and publishes `dist/` via `actions/deploy-pages`.

## Risks / Trade-offs

- **clip-path garbage on composited layers** → Encoded rule: reveals/wipes use transform+opacity only; a lint-note comment marks the rule in `motion.ts`. Verified visually on a real GPU (headless software rendering hides it).
- **Focus on tall sections jumps the page & kills the smoother tween** → In-page nav never calls `.focus()`; it computes a scroll target. Documented in `nav.ts`.
- **`position:sticky` / in-flow pins break under ScrollSmoother's transform** → Nav + filter bar are `position:fixed` outside `#smooth-wrapper`. Layout reserves their height.
- **WebGL on low-power/mobile tanks perf & battery** → matchMedia gates Three.js to desktop full-motion only; everywhere else uses the static featured image. In-view-only init + full disposal prevent idle GPU cost.
- **FOUC for reduced-motion users** → `.motion` class gate in inline head script; hidden states never apply without it.
- **CORS taints the hero texture** → Only Unsplash `auto=format` (CORS-clean) URLs feed the hero; offline SVGs are same-origin data-URIs. Non-CORS images are excluded from hero eligibility.
- **CLS from late-loading images** → Every image has reserved dimensions; the gallery grid cells have fixed aspect ratios.
- **Bundle bloat from Three.js** → Lazy `import()` in a separate chunk; never in the first-paint path; tree-shaken three imports.
- **Light theme contrast (a11y)** → `--ink` on `--paper` and `--accent` fills are checked for ≥4.5:1 (AA) for text; focus rings use `--accent` with sufficient contrast against both `--paper` and `--panel`.

## Migration Plan

Greenfield, additive — nothing to migrate. Deploy: push to `main` → GitHub Action builds and publishes to Pages. Rollback: revert the commit (Pages redeploys the prior `dist/`) or disable the Pages source. To connect a real CMS later: set `VITE_CMS_SOURCE=sanity|decap`, fill the adapter's project query → `Project[]` mapping; no consumer code changes. To go fully offline: `VITE_IMAGE_SOURCE=offline`.

## Open Questions

- Final curated Unsplash photo IDs per category (placeholder set ships now; swap IDs in the dataset later — no code change).
- Whether to add the optional `depthMap` per project for richer point-cloud depth, or rely on luminance-derived depth only (luminance path ships; `depthMap` is an optional field already in the schema).
- Exact copy for the studio statement and contact block (lorem-grade placeholder ships; trivially editable).
