## ADDED Requirements

### Requirement: Full reduced-motion path
Under `prefers-reduced-motion: reduce` the site SHALL disable smooth scrolling, parallax, and SplitText, show a static hero, and skip the preloader — all governed by `gsap.matchMedia()`.

#### Scenario: Reduced motion disables motion features
- **WHEN** the user has prefers-reduced-motion: reduce
- **THEN** ScrollSmoother/parallax/SplitText are not initialized, the hero is the static image, and the preloader is skipped
- **AND** all content is immediately visible and usable

### Requirement: Mobile simplification
On mobile/small viewports the site SHALL disable Three.js, reduce parallax, and use a single-column gallery — driven by a matchMedia breakpoint.

#### Scenario: Mobile context
- **WHEN** the viewport matches the mobile breakpoint
- **THEN** the WebGL hero is not initialized (static image instead), parallax is reduced, and the gallery is single column

### Requirement: FOUC gate for motion-only hidden states
Motion-only initial-hidden states SHALL be gated behind a class added by a tiny inline `<head>` script only when motion is allowed, so reduced-motion users never see hidden content.

#### Scenario: No FOUC for reduced-motion users
- **WHEN** a reduced-motion user loads the page
- **THEN** the motion gate class is not added and no elements are hidden waiting for animation
- **AND** content is visible before the JS bundle finishes loading

### Requirement: Keyboard accessibility and focus
Interactive elements SHALL have visible keyboard focus rings (using `--accent`), and in-page navigation SHALL NOT call `element.focus()` on sections taller than the viewport.

#### Scenario: Visible focus rings
- **WHEN** a user tabs through interactive elements
- **THEN** each focused element shows a visible accent focus ring

#### Scenario: In-page nav avoids focus-jump
- **WHEN** a user activates an in-page nav link
- **THEN** navigation is done by computed smooth-scroll, not by focusing the (tall) target section
- **AND** the page does not jump and the smoother tween is not cancelled

### Requirement: Transform/opacity-only animation and no clip-path on composited layers
All animations SHALL use transform and opacity only; `clip-path` SHALL NOT be animated on GPU-composited/parallaxed layers (it can paint garbage on some GPUs).

#### Scenario: Reveals avoid clip-path
- **WHEN** any reveal, wipe, or hover animation runs
- **THEN** it animates transform/opacity only and does not animate clip-path on a parallaxed/composited layer

### Requirement: Sticky overlays outside the smoother transform
Fixed bars/headers SHALL be `position:fixed` outside the ScrollSmoother transform; CSS `position:sticky` and in-flow ScrollTrigger pins SHALL NOT be used for them.

#### Scenario: Nav and filter bar positioning
- **WHEN** the page scrolls
- **THEN** the nav and filter bar stay correctly fixed because they are positioned outside `#smooth-wrapper`
- **AND** they are not implemented with position:sticky or an in-flow pin

### Requirement: Performance targets
The site SHALL animate transform/opacity only, lazy-load images with reserved dimensions, keep Three.js out of first paint, and target Lighthouse performance and accessibility scores of at least 90.

#### Scenario: Perf-friendly defaults
- **WHEN** the production build is audited
- **THEN** images are lazy with reserved dimensions, the Three.js chunk is deferred, animations are compositor-friendly
- **AND** the build targets Lighthouse perf ≥ 90 and a11y ≥ 90
