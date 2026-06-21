## ADDED Requirements

### Requirement: Flip morph lightbox
Clicking a gallery piece SHALL open a lightbox that morphs the thumbnail to the full image using GSAP Flip, showing the full render with its spec table beside it. Under reduced motion the open SHALL be instant (no morph).

#### Scenario: Open morphs thumbnail to full
- **WHEN** a user clicks a gallery piece under full motion
- **THEN** the lightbox opens by morphing the thumbnail rect to the full-image rect via Flip
- **AND** a spec table (title, category, year, engine, index) is shown beside the full image
- **WHEN** reduced motion is active
- **THEN** the lightbox appears instantly without a morph

### Requirement: Dismissal
The lightbox SHALL be dismissible via the Escape key, a click on the backdrop, and a close control.

#### Scenario: Dismiss via Escape
- **WHEN** the lightbox is open and the user presses Escape
- **THEN** the lightbox closes and returns to the gallery

#### Scenario: Dismiss via backdrop or close control
- **WHEN** the lightbox is open and the user clicks the backdrop or the close control
- **THEN** the lightbox closes

### Requirement: Focus trap and inert background
While the lightbox is open, keyboard focus SHALL be trapped within it and the background content SHALL be inert. On close, focus SHALL return to the triggering piece.

#### Scenario: Focus is trapped
- **WHEN** the lightbox is open and the user presses Tab/Shift+Tab
- **THEN** focus cycles only among the lightbox's focusable elements
- **AND** the background content cannot receive focus or pointer interaction

#### Scenario: Focus returns on close
- **WHEN** the lightbox closes
- **THEN** focus returns to the gallery piece that opened it
