import type { CmsSource, Project } from './types';

/**
 * Placeholder content source — the bundled dataset that drives the whole site.
 *
 * This is the "CMS" until a real backend is wired. Image ids are CORS-clean
 * Unsplash photo ids (no "photo-" prefix) so the WebGL hero can texture them.
 * Add a render = append one entry here. Nothing in the markup is hardcoded.
 */
const PROJECTS: Project[] = [
  {
    id: 'meridian-atrium',
    title: 'Meridian Atrium',
    category: 'architecture',
    year: 2025,
    engine: 'Corona 12',
    image: '1487958449943-2429e8be8625',
    featured: true,
    order: 1,
  },
  {
    id: 'salt-pavilion',
    title: 'Salt Pavilion',
    category: 'architecture',
    year: 2024,
    engine: 'V-Ray 7',
    image: '1449157291145-7efd050a4d0e',
    featured: false,
    order: 2,
  },
  {
    id: 'noon-reading-room',
    title: 'Noon Reading Room',
    category: 'interior',
    year: 2025,
    engine: 'Corona 12',
    image: '1497366811353-6870744d04b2',
    featured: false,
    order: 3,
  },
  {
    id: 'chalk-house',
    title: 'Chalk House',
    category: 'architecture',
    year: 2023,
    engine: 'V-Ray 6',
    image: '1511818966892-d7d671e672a2',
    featured: false,
    order: 4,
  },
  {
    id: 'plaster-kitchen',
    title: 'Plaster Kitchen',
    category: 'interior',
    year: 2024,
    engine: 'Cycles 4',
    image: '1556909212-d5b604d0c90d',
    featured: false,
    order: 5,
  },
  {
    id: 'object-no-7',
    title: 'Object No. 7',
    category: 'product',
    year: 2025,
    engine: 'Octane 2026',
    image: '1542291026-7eec264c27ff',
    featured: false,
    order: 6,
  },
  {
    id: 'daylight-tower',
    title: 'Daylight Tower',
    category: 'architecture',
    year: 2026,
    engine: 'Corona 12',
    image: '1486325212027-8081e485255e',
    featured: true,
    order: 7,
  },
  {
    id: 'gradient-study',
    title: 'Gradient Study',
    category: 'experimental',
    year: 2025,
    engine: 'Houdini / Karma',
    image: '1550859492-d5da9d8e45f3',
    featured: false,
    order: 8,
  },
  {
    id: 'ceramic-vessel',
    title: 'Ceramic Vessel',
    category: 'product',
    year: 2024,
    engine: 'KeyShot 2025',
    image: '1578500494198-246f612d3b3d',
    featured: false,
    order: 9,
  },
  {
    id: 'white-cube-loft',
    title: 'White Cube Loft',
    category: 'interior',
    year: 2026,
    engine: 'V-Ray 7',
    image: '1493809842364-78817add7ffb',
    featured: false,
    order: 10,
  },
  {
    id: 'field-of-points',
    title: 'Field of Points',
    category: 'experimental',
    year: 2026,
    engine: 'TouchDesigner',
    image: '1558591710-4b4a1ae0f04d',
    featured: false,
    order: 11,
  },
  {
    id: 'concrete-stair',
    title: 'Concrete Stair',
    category: 'architecture',
    year: 2023,
    engine: 'Corona 11',
    image: '1545459720-aac8509eb02c',
    featured: false,
    order: 12,
  },
];

function sorted(): Project[] {
  return [...PROJECTS].sort((a, b) => a.order - b.order);
}

export const placeholderSource: CmsSource = {
  async getProjects() {
    return sorted();
  },
  async getFeatured() {
    const all = sorted();
    // First project explicitly marked featured, else deterministic fallback.
    return all.find((p) => p.featured) ?? all[0];
  },
};
