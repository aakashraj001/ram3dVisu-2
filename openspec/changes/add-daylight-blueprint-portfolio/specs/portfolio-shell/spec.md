## ADDED Requirements

### Requirement: Single-page section architecture
The site SHALL be a single page composed, in order, of: a preloader, a fixed nav, a WebGL hero, an "Index" gallery section, a studio statement, and a contact/footer. All sections SHALL live inside `#smooth-wrapper > #smooth-content`, except fixed overlays (nav, filter bar, lightbox, preloader) which SHALL be siblings of `#smooth-wrapper`.

#### Scenario: Sections render in order
- **WHEN** the page loads
- **THEN** the DOM contains, in document order, the hero, the Index gallery, the studio statement, and the contact/footer inside `#smooth-content`
- **AND** the nav and gallery filter bar are positioned outside the smooth-scroll transform context

#### Scenario: Anchored in-page navigation
- **WHEN** a user activates a nav link (Index / Studio / Contact)
- **THEN** the page smooth-scrolls to a position computed as the target's top offset minus the nav height
- **AND** focus is NOT programmatically moved to the target section

### Requirement: DAYLIGHT/BLUEPRINT design-token system
The visual identity SHALL be defined entirely by CSS custom properties (palette, type, spacing, grid, motion). The palette SHALL be light: `--paper #F4F1EA`, `--panel #E8E3D7`, `--ink #14150F`, `--concrete #8C8B85`, `--rule rgba(20,21,15,.16)`, `--accent #1B29FF`. Corners SHALL be 0px everywhere. Changing the accent SHALL require editing only `--accent`.

#### Scenario: Accent swap is a single variable
- **WHEN** a developer sets `--accent` to `#FF3B1F` (or `#C8FF00`)
- **THEN** the active filter fill, link underlines, hover blocks, the magnetic button, focus rings, and the scroll cue all use the new color
- **AND** no other source file needs editing

#### Scenario: Typography roles
- **WHEN** any text renders
- **THEN** display headings use a tight grotesk, body/UI uses Inter/Archivo, and labels/captions/specs/numbers use a monospace, uppercase and tracked
- **AND** all numeric figures use tabular figures

### Requirement: Visible column grid
The page SHALL render faint full-height vertical column rules using `--rule`, evoking a blueprint/baseline grid, aligned to the layout's modular columns.

#### Scenario: Grid is visible behind content
- **WHEN** the page is displayed on desktop
- **THEN** vertical hairline column rules in `--rule` are visible spanning the full page height
- **AND** content blocks align to those columns

### Requirement: Fixed monospace utility nav with a live element
The nav SHALL be a solid `--paper` bar with a bottom `--rule` (no dark glass), monospace, with the wordmark left and Index/Studio/Contact right, including a small live technical element (a clock or an "N works" counter).

#### Scenario: Live element updates
- **WHEN** the nav is displayed
- **THEN** it shows either a live-updating clock or a works counter derived from the CMS dataset count
- **AND** the bar remains fixed and legible while the page scrolls

### Requirement: Kinetic marquee
The page SHALL include a horizontal running marquee strip of the engine names or the studio statement as a motion differentiator.

#### Scenario: Marquee runs and respects motion preference
- **WHEN** full motion is active
- **THEN** the marquee text scrolls horizontally in a continuous loop
- **WHEN** reduced motion is active
- **THEN** the marquee is static (no horizontal animation)

### Requirement: Section-title rule wipe
Before each major section title appears, a thin `--accent` rule SHALL wipe across using transform/opacity only (never clip-path).

#### Scenario: Rule wipe precedes the title
- **WHEN** a section title scrolls into view under full motion
- **THEN** an accent rule animates across via scaleX/translate
- **AND** the title then reveals
- **WHEN** reduced motion is active
- **THEN** the rule and title are shown statically with no wipe
