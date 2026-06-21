import type { CmsSource } from './types';
import { placeholderSource } from './placeholder';
import { sanitySource } from './sanity';
import { decapSource } from './decap';

export type { Project, Category, CmsSource } from './types';
export { CATEGORIES } from './types';

/**
 * Select the active content source by env var (default: placeholder).
 * Switching VITE_CMS_SOURCE requires NO changes to gallery/hero code.
 */
function selectSource(): CmsSource {
  const source = import.meta.env.VITE_CMS_SOURCE ?? 'placeholder';
  switch (source) {
    case 'sanity':
      return sanitySource;
    case 'decap':
      return decapSource;
    case 'placeholder':
    default:
      return placeholderSource;
  }
}

const cms = selectSource();

export const getProjects = () => cms.getProjects();
export const getFeatured = () => cms.getFeatured();
