## ADDED Requirements

### Requirement: Structured editorial gallery grid
The Index gallery SHALL render projects in a precise modular grid (not an asymmetric hang), with a couple of full-bleed "plate" rows, big leading index numerals, and a thin `--rule` between entries.

#### Scenario: Grid renders from data
- **WHEN** the gallery initializes
- **THEN** it renders one cell per project from `getProjects()` ordered by `order`
- **AND** each cell shows the render image, a large index numeral, and a hairline rule separator

### Requirement: Spec-table captions
Each piece caption SHALL be a spec table of small monospace key/value rows (CATEGORY / YEAR / ENGINE) plus an oversized index numeral and the title.

#### Scenario: Caption shows museum/spec metadata
- **WHEN** a gallery cell is displayed
- **THEN** its caption shows the title, an index number, and monospace rows for category, year, and engine
- **AND** numeric values use tabular figures

### Requirement: Scroll reveal and layered parallax
Gallery pieces SHALL reveal on scroll with a staggered transform/opacity animation, and the image SHALL parallax at a different rate from its caption via `data-speed`/`data-lag`.

#### Scenario: Staggered reveal under full motion
- **WHEN** gallery rows scroll into view under full motion
- **THEN** pieces animate up/in with a tight stagger using transform and opacity only
- **WHEN** reduced motion is active
- **THEN** pieces are visible immediately with no reveal or parallax

#### Scenario: Layered parallax
- **WHEN** the page scrolls under full motion on desktop
- **THEN** the image layer and caption layer move at different speeds
- **WHEN** on mobile
- **THEN** parallax is reduced or disabled

### Requirement: Sharp accent hover treatment
Hovering a piece SHALL slide in an `--accent` block/inset and a monospace "VIEW INDEX" label, sharply (no slow filmic zoom).

#### Scenario: Hover reveals accent + label
- **WHEN** a pointer hovers a gallery piece under full motion
- **THEN** an accent block/inset and a "VIEW INDEX" mono label appear with a crisp transition
- **AND** the transition uses transform/opacity only

### Requirement: Index category filters on a fixed bar
The gallery SHALL provide filters for `All` plus each category present in the data, on a bar that stays reachable while scrolling the gallery. The active filter SHALL be an `--accent` fill.

#### Scenario: Filtering the grid
- **WHEN** a user selects a category filter
- **THEN** only pieces of that category remain shown (others removed/hidden), animated via Flip under full motion and instantly under reduced motion
- **AND** the active filter shows the accent fill

#### Scenario: Filter bar stays reachable
- **WHEN** the user scrolls through the gallery
- **THEN** the filter bar remains accessible (fixed, outside the smooth-scroll transform)

### Requirement: Grid⇄list catalogue toggle
The gallery SHALL offer a grid⇄list view toggle. The list view SHALL be a numbered monospace spec table of all works.

#### Scenario: Toggling to list view
- **WHEN** the user activates the list/catalogue toggle
- **THEN** the same dataset re-renders as a numbered spec table (index, title, category, year, engine)
- **AND** the transition morphs the shared items (Flip) under full motion and is instant under reduced motion

#### Scenario: Toggling back to grid
- **WHEN** the user activates the grid toggle
- **THEN** the modular editorial grid is restored from the same dataset
