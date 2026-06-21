## ADDED Requirements

### Requirement: GitHub Pages deploy workflow
The repository SHALL include a GitHub Actions workflow that builds the Vite site and publishes it to GitHub Pages on push to the default branch.

#### Scenario: Build and publish on push
- **WHEN** a commit is pushed to the default branch
- **THEN** the workflow installs dependencies, runs the production build, and deploys `dist/` to GitHub Pages

### Requirement: Subpath-safe base configuration
The Vite config SHALL use `base: './'` so the site works when served from a `/repo/` subpath on GitHub Pages.

#### Scenario: Assets resolve on a subpath
- **WHEN** the site is served from `user.github.io/repo/`
- **THEN** all JS/CSS/image asset URLs resolve correctly (relative base)

### Requirement: README documentation
The project SHALL include a README covering how to run (dev/build), where to set the CDN base, and how to connect the CMS.

#### Scenario: README enables onboarding
- **WHEN** a new developer opens the README
- **THEN** it explains install/dev/build commands, the image-CDN base configuration, the offline image flag, and how to switch `VITE_CMS_SOURCE` to a real CMS
