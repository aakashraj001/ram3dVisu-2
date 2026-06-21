## ADDED Requirements

### Requirement: Responsive CDN image pattern
Images SHALL be served via an image-CDN pattern producing responsive `srcset`/`sizes` with modern formats (WebP/AVIF). The default source SHALL be Unsplash using the URL form `images.unsplash.com/photo-{ID}?w={w}&h={h}&fit=crop&crop=entropy&q=72&auto=format`.

#### Scenario: Responsive srcset emitted
- **WHEN** a gallery or hero image is rendered
- **THEN** it includes a `srcset` of multiple widths and a `sizes` attribute
- **AND** `auto=format` lets the CDN serve WebP/AVIF where supported

### Requirement: CORS-clean images for WebGL
Default images SHALL be CORS-clean so the WebGL hero can sample them as a texture without tainting the canvas.

#### Scenario: Hero textures a CDN image
- **WHEN** the point-cloud hero samples the featured image
- **THEN** the image loads with crossorigin enabled and does not taint the canvas
- **AND** only CORS-clean images are eligible as hero sources

### Requirement: Offline SVG placeholder generator
The build SHALL include a local generator that deterministically produces an SVG placeholder (blueprint grid + index numeral, seeded by project id) so the gallery renders with zero network. A flag (`VITE_IMAGE_SOURCE=offline`) SHALL route all images through it.

#### Scenario: Zero-network render
- **WHEN** `VITE_IMAGE_SOURCE=offline` (or the network is unavailable)
- **THEN** every image is a locally generated SVG data-URI
- **AND** the gallery and hero fallback render with no external requests

#### Scenario: Deterministic placeholder
- **WHEN** the placeholder for a given project id is generated twice
- **THEN** it produces identical SVG output

### Requirement: Reserved dimensions to prevent CLS
Every image SHALL reserve its layout space (explicit width/height or aspect-ratio box) so no cumulative layout shift occurs. Below-the-fold images SHALL load lazily; the above-the-fold LCP hero image SHALL instead use `fetchpriority="high"` (not lazy) so LCP is not deprioritized.

#### Scenario: No layout shift on image load
- **WHEN** images load after initial layout
- **THEN** their containers already reserve the correct aspect ratio
- **AND** surrounding content does not shift (CLS ~0)

#### Scenario: Lazy below the fold, prioritized hero
- **WHEN** gallery/lightbox (below-the-fold) images are rendered
- **THEN** they use `loading="lazy"` and `decoding="async"`
- **WHEN** the above-the-fold hero fallback image is rendered
- **THEN** it uses `fetchpriority="high"` and `decoding="async"` (not lazy) and still reserves its space
