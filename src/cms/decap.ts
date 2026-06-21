import type { CmsSource, Project } from './types';

/**
 * Decap / Netlify CMS adapter (STUB).
 *
 * Decap stores content as flat files in the repo (e.g. content/projects/*.md
 * with front matter, or a generated content/projects.json). To connect:
 *   1. Configure a Decap `collection` named "projects" with fields matching the
 *      Project schema (title, category, year, engine, image, depthMap, featured,
 *      order). Output to a JSON index at build time, or import the markdown.
 *   2. Replace the loader below to read that index, e.g.:
 *        const mods = import.meta.glob('/content/projects/*.md', { eager: true });
 *      then map each module's front matter to `Project`.
 *
 * The interface matches the placeholder source — switching VITE_CMS_SOURCE to
 * `decap` requires no consumer changes.
 */
function mapToProject(entry: unknown): Project {
  return entry as Project;
}

async function loadEntries(): Promise<unknown[]> {
  // Example wiring (left commented until a collection exists):
  // const res = await fetch(`${import.meta.env.BASE_URL}content/projects.json`);
  // return (await res.json()) as unknown[];
  throw new Error('Decap adapter not implemented. See src/cms/decap.ts.');
}

export const decapSource: CmsSource = {
  async getProjects() {
    const entries = await loadEntries();
    return entries.map(mapToProject).sort((a, b) => a.order - b.order);
  },
  async getFeatured() {
    const projects = await this.getProjects();
    return projects.find((p) => p.featured) ?? projects[0];
  },
};
