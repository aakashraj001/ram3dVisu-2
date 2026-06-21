import type { CmsSource, Project } from './types';

/**
 * Sanity adapter (STUB).
 *
 * To connect a real Sanity dataset:
 *   1. Set VITE_CMS_SOURCE=sanity and VITE_SANITY_PROJECT_ID / VITE_SANITY_DATASET.
 *   2. Implement the fetch below with a GROQ query, e.g.:
 *
 *        *[_type == "project"] | order(order asc){
 *          "id": slug.current, title, category, year, engine,
 *          "image": image.asset->._ref, "depthMap": depthMap.asset->._ref,
 *          featured, order
 *        }
 *
 *   3. Map the result to the `Project` shape (already 1:1 above) and return it.
 *
 * The interface is identical to the placeholder source, so no consumer code
 * changes when switching VITE_CMS_SOURCE.
 */
function mapToProject(doc: unknown): Project {
  // Replace with real mapping once a query is wired.
  return doc as Project;
}

async function query<T>(_groq: string): Promise<T> {
  const projectId = import.meta.env.VITE_SANITY_PROJECT_ID;
  const dataset = import.meta.env.VITE_SANITY_DATASET ?? 'production';
  if (!projectId) {
    throw new Error(
      'Sanity adapter selected but VITE_SANITY_PROJECT_ID is not set. See src/cms/sanity.ts.',
    );
  }
  // const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?query=${encodeURIComponent(_groq)}`;
  // const res = await fetch(url); return (await res.json()).result as T;
  throw new Error(`Sanity adapter not implemented (project ${projectId}/${dataset}).`);
}

export const sanitySource: CmsSource = {
  async getProjects() {
    const docs = await query<unknown[]>('*[_type == "project"] | order(order asc)');
    return docs.map(mapToProject);
  },
  async getFeatured() {
    const docs = await query<unknown[]>(
      '*[_type == "project" && featured == true] | order(order asc)[0]',
    );
    return mapToProject(docs);
  },
};
