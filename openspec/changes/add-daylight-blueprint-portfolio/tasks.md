## 1. Project scaffold & tooling

- [x] 1.1 Create `package.json` with Vite, TypeScript, `three` (r170+), `gsap` (3.13+) and dev/build/preview scripts
- [x] 1.2 Add `tsconfig.json` (strict, ES2022, DOM libs) and `vite.config.ts` with `base: './'` and a manual chunk for the Three.js hero
- [x] 1.3 Create `index.html` with the inline FOUC-gate head script, `#smooth-wrapper > #smooth-content`, and fixed-overlay containers (nav, filter bar, lightbox root, preloader) as siblings of the wrapper
- [x] 1.4 Add `.env.example` documenting `VITE_CMS_SOURCE` and `VITE_IMAGE_SOURCE`, plus `.gitignore`

## 2. Design tokens & base styles

- [x] 2.1 `styles/tokens.css`: DAYLIGHT/BLUEPRINT palette, type scale (grotesk/Inter/mono), spacing, column-grid metrics, motion durations/eases, tabular figures — accent swap = one variable
- [x] 2.2 `styles/base.css`: reset, 0px corners, fonts (self-host or font CDN), focus-ring rules using `--accent`, `.motion` gate hidden-state classes
- [x] 2.3 `styles/layout.css`: the visible full-height column-grid rules, modular grid utilities, Swiss spacing, mobile single-column rules

## 3. CMS data layer

- [x] 3.1 `src/cms/types.ts`: the `Project` type and `CmsSource`/data interface
- [x] 3.2 `src/cms/placeholder.ts`: local JSON dataset (≥8 works across all four categories, one+ featured) + adapter implementing `getProjects`/`getFeatured`
- [x] 3.3 `src/cms/sanity.ts` and `src/cms/decap.ts`: stub adapters with the same signature and a documented query→Project mapping
- [x] 3.4 `src/cms/index.ts`: select adapter by `VITE_CMS_SOURCE` (default placeholder)

## 4. Responsive images

- [x] 4.1 `src/images/cdn.ts`: Unsplash URL builder + `srcset`/`sizes` helper (CORS-clean, `auto=format`), longest-edge cap helper for hero textures
- [x] 4.2 `src/images/placeholder.ts`: deterministic SVG generator (blueprint grid + index numeral, seeded by id) as data-URI
- [x] 4.3 `src/images/index.ts`: resolve image source by `VITE_IMAGE_SOURCE` (cdn vs offline); helper to build an `<img>` with reserved dimensions, `loading="lazy"`, `decoding="async"`

## 5. Motion & smooth scroll core

- [x] 5.1 `src/motion.ts`: register GSAP plugins (ScrollTrigger, ScrollSmoother, SplitText, Flip); central `gsap.matchMedia()` with full-motion / mobile / reduced-motion contexts; reduced-motion + reduced-data detection helpers
- [x] 5.2 `src/smoothScroll.ts`: create ScrollSmoother on `#smooth-wrapper > #smooth-content` (`smooth:1.2, effects:true, normalizeScroll:true`) inside the full-motion context only; expose a computed-position `scrollTo(target)` for in-page nav (no `.focus()`)

## 6. Shell: preloader, nav, sections, marquee

- [x] 6.1 `src/preloader.ts`: monospace 000→100 counter with column-grid draw-in, then a horizontal reveal; skipped under reduced motion
- [x] 6.2 `src/nav.ts`: fixed monospace utility bar (wordmark + Index/Studio/Contact) with a live clock or CMS-derived "N works" counter; links use the computed smooth-scroll
- [x] 6.3 `src/sections.ts`: build hero shell, studio statement, contact/footer from tokens; section-title accent rule-wipe (transform/opacity); kinetic marquee of engine names/statement (static under reduced motion)

## 7. Gallery index

- [x] 7.1 Render the structured editorial grid (modular grid + plate rows + leading numerals + hairline rules) from `getProjects()`, with reserved-dimension images
- [x] 7.2 Spec-table captions (title / CATEGORY·YEAR·ENGINE mono rows / oversized index numeral, tabular figures)
- [x] 7.3 Scroll-reveal stagger + layered image/caption parallax via `data-speed`/`data-lag` (gated by motion context)
- [x] 7.4 Sharp accent hover block/inset + mono "VIEW INDEX" label (transform/opacity only)
- [x] 7.5 `All`+category filters on a fixed bar (active = accent fill), filtering via Flip under full motion / instant under reduced motion
- [x] 7.6 Grid⇄list catalogue toggle (list = numbered mono spec table), Flip morph of shared items

## 8. Lightbox

- [x] 8.1 `src/lightbox.ts`: Flip morph open (thumbnail→full) with spec table beside the image; instant under reduced motion
- [x] 8.2 Dismiss via Esc / backdrop / close control
- [x] 8.3 Focus trap, background inert, focus restored to the triggering piece on close

## 9. WebGL point-cloud hero

- [x] 9.1 `src/hero3d.ts` (own lazy chunk): sample featured image (+ optional depthMap) into a 3D point-cloud, depth from luminance, color from pixels; assemble-on-load animation
- [x] 9.2 Cursor + scroll parallax drift (subtle/slow); DPR≤2 and texture longest-edge ≤2048px caps
- [x] 9.3 In-view-only init via IntersectionObserver/ScrollTrigger; dispose geometry/material/texture/renderer and stop RAF on exit / context change / page hide
- [x] 9.4 Fallback ladder: static featured image when no WebGL / mobile / low-power / reduced motion; never load the chunk in those cases

## 10. Orchestration & accessibility wiring

- [x] 10.1 `src/main.ts`: load CMS data, build sections, init preloader/nav/smoothScroll/gallery/lightbox/marquee, conditionally lazy-init hero, all inside the matchMedia contexts
- [x] 10.2 Verify FOUC gate, visible focus rings, alt text, inert/focus-trap, keyboard paths; confirm no `clip-path` animation on composited layers and no `position:sticky`/in-flow pin for fixed bars

## 11. Deploy & docs

- [x] 11.1 `.github/workflows/deploy.yml`: build and publish `dist/` to GitHub Pages on push to default branch (actions/configure-pages + deploy-pages)
- [x] 11.2 `README.md`: run/build commands, CDN base config, `VITE_IMAGE_SOURCE` offline flag, and how to connect a CMS via `VITE_CMS_SOURCE`

## 12. Verification

- [x] 12.1 Verify core first: smooth scroll + parallax gallery + reveals + working lightbox on placeholder data, with reduced-motion and mobile fallbacks — before tier-2 polish
- [x] 12.2 `npm run build` succeeds; Three.js is a separate deferred chunk; check bundle/chunking
- [x] 12.3 Manual a11y/perf pass (keyboard, reduced-motion, mobile, no-WebGL, offline image mode); confirm no CLS and compositor-only animation
