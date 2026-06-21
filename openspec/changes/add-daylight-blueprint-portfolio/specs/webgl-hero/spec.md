## ADDED Requirements

### Requirement: Point-cloud hero rendering
Under full motion on capable hardware, the hero SHALL render the featured image as a point-cloud / dot-matrix: thousands of points positioned in 3D, with depth derived from luminance (or the optional `depthMap`) and color from the source pixels, assembling on load.

#### Scenario: Points assemble from the featured image
- **WHEN** the hero initializes under full motion with WebGL available
- **THEN** the featured image is sampled into a grid of 3D points whose z-depth derives from luminance or `depthMap`
- **AND** the points animate into their assembled positions on load

### Requirement: Cursor and scroll parallax
The point-cloud SHALL drift subtly and slowly with cursor movement and scroll position.

#### Scenario: Cloud responds to input
- **WHEN** the user moves the cursor or scrolls while the hero is in view
- **THEN** the point-cloud drifts/rotates subtly in response
- **AND** the motion is slow and subtle (no abrupt jumps)

### Requirement: Lazy own-chunk loading
The Three.js hero code SHALL be loaded with a dynamic `import()` in its own chunk and SHALL NOT be part of the first-paint bundle.

#### Scenario: Three.js excluded from first paint
- **WHEN** the page first paints
- **THEN** the Three.js hero chunk has not been loaded
- **WHEN** the hero enters view under full motion with WebGL available
- **THEN** the hero chunk is dynamically imported and initialized

### Requirement: In-view-only init and full GPU disposal
The hero SHALL initialize only when it is in view and SHALL dispose all GPU resources (geometry, material, texture, renderer) and stop its render loop when it leaves view, the motion context changes, or the page is hidden.

#### Scenario: Init gated by visibility
- **WHEN** the hero is not in view
- **THEN** no render loop runs and no WebGL context is created

#### Scenario: Disposal on exit
- **WHEN** the hero leaves view, the motion context changes, or the page is hidden
- **THEN** the render loop stops and all geometry, materials, textures, and the renderer are disposed

### Requirement: Resource caps
The renderer pixel ratio SHALL be capped at 2, and the source texture SHALL be downscaled so its longest edge is at most 2048px.

#### Scenario: DPR and texture caps applied
- **WHEN** the renderer is created
- **THEN** its pixel ratio is `min(devicePixelRatio, 2)`
- **AND** the sampled source image's longest edge is at most 2048px

### Requirement: Fallback ladder to static image
When WebGL is unavailable, on low-power/mobile devices, or under prefers-reduced-motion, the hero SHALL display a static featured image instead of the point-cloud.

#### Scenario: No WebGL
- **WHEN** WebGL cannot be created
- **THEN** the hero shows the static featured image and no Three.js is loaded

#### Scenario: Reduced motion or mobile/low-power
- **WHEN** prefers-reduced-motion is set, or the device is mobile/low-power
- **THEN** the hero shows the static featured image and the point-cloud is not initialized
