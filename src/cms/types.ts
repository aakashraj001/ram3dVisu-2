/**
 * CMS data layer — schema & source-agnostic interface.
 *
 * Consumers (gallery, hero) depend ONLY on `CmsSource`. The concrete source
 * (placeholder JSON now; Sanity/Decap later) is selected in ./index.ts by the
 * VITE_CMS_SOURCE env var. Adding a render = one entry in the dataset.
 */

export type Category = 'architecture' | 'interior' | 'product' | 'experimental';

export const CATEGORIES: Category[] = [
  'architecture',
  'interior',
  'product',
  'experimental',
];

export interface Project {
  /** Stable id — used for keys, deterministic placeholders and hero seeding. */
  id: string;
  title: string;
  category: Category;
  year: number;
  /** Render engine / pipeline, shown in the spec caption (e.g. "Corona 11"). */
  engine: string;
  /**
   * Image descriptor. For the Unsplash CDN adapter this is the photo id WITHOUT
   * the "photo-" prefix (e.g. "1487958449943-2429e8be8625"). For offline mode
   * it is ignored in favour of a generated SVG seeded by `id`.
   */
  image: string;
  /** Optional depth map (same descriptor form) for richer point-cloud depth. */
  depthMap?: string;
  featured: boolean;
  /** Sort order within the gallery (ascending). */
  order: number;
}

/** Source-agnostic content interface. Every adapter implements this. */
export interface CmsSource {
  getProjects(): Promise<Project[]>;
  getFeatured(): Promise<Project>;
}
