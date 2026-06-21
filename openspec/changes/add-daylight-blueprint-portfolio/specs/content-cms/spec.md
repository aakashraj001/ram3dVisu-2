## ADDED Requirements

### Requirement: Project schema
The data layer SHALL define a `Project` type with fields: `title: string`, `category: 'architecture' | 'interior' | 'product' | 'experimental'`, `year: number`, `engine: string`, `image` (CDN id/descriptor), `depthMap?` (optional), `featured: boolean`, and `order: number`.

#### Scenario: Schema validates a record
- **WHEN** a project record is provided to the data layer
- **THEN** it is typed against `Project` and exposes title, category, year, engine, image, optional depthMap, featured, and order
- **AND** category is constrained to one of the four allowed values

### Requirement: Source-agnostic data interface
Content SHALL be read through a source-agnostic interface exposing at least `getProjects(): Promise<Project[]>` and `getFeatured(): Promise<Project>`. Consumers (gallery, hero) SHALL depend only on this interface, never on a concrete source.

#### Scenario: Consumers read via the interface
- **WHEN** the gallery and hero need content
- **THEN** they call `getProjects()` / `getFeatured()` and receive `Project` data
- **AND** they contain no source-specific (Unsplash/Sanity/Decap) coupling

#### Scenario: Featured selection
- **WHEN** `getFeatured()` is called
- **THEN** it returns a project with `featured: true` (or a deterministic fallback if none is marked)

### Requirement: Swappable adapters via env var
The active data source SHALL be selected by an environment variable (`VITE_CMS_SOURCE`) with a default of `placeholder`. A `placeholder` adapter (local JSON) SHALL be implemented; `sanity` and `decap` adapters SHALL exist as stubs sharing the same interface signature.

#### Scenario: Default placeholder source
- **WHEN** `VITE_CMS_SOURCE` is unset
- **THEN** the placeholder adapter loads the local JSON dataset

#### Scenario: Switching source requires no consumer change
- **WHEN** `VITE_CMS_SOURCE` is set to `sanity` or `decap`
- **THEN** the corresponding adapter is selected behind the same interface
- **AND** no gallery or hero code changes are required

### Requirement: Placeholder dataset drives all content
Hero and gallery content SHALL come exclusively from the dataset; nothing is hardcoded in markup. Adding a render SHALL require only one new dataset entry.

#### Scenario: Adding a render is one entry
- **WHEN** a developer appends one `Project` entry to the dataset
- **THEN** it appears in the gallery (and is eligible for hero/filtering) on next load
- **AND** no HTML or component code is edited
