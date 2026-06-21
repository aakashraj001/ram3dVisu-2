import type { Project } from '../cms';
import { cdnSrcset, cdnUrl, cdnTextureUrl } from './cdn';
import { placeholderDataUri } from './placeholder';

/**
 * Image resolver — routes between the CDN pattern and the offline SVG generator
 * (VITE_IMAGE_SOURCE), and builds <img> elements with reserved dimensions so
 * there is no CLS. Default: cdn.
 */
export const IMAGE_SOURCE: 'cdn' | 'offline' =
  import.meta.env.VITE_IMAGE_SOURCE === 'offline' ? 'offline' : 'cdn';

export interface BuildImgOptions {
  /** Intrinsic width to request / reserve (px). */
  w: number;
  /** Intrinsic height to request / reserve (px). */
  h: number;
  /** Responsive `sizes` attribute (CDN mode). */
  sizes?: string;
  /** Index numeral for the offline placeholder. */
  index?: number;
  /** Extra class names. */
  className?: string;
}

function altFor(p: Project): string {
  return `${p.title} — ${p.category} visualization, ${p.year}, rendered in ${p.engine}`;
}

/**
 * Build a gallery/hero <img> with reserved width/height (no CLS), lazy loading,
 * async decoding, and an onerror fallback to the offline SVG so a missing CDN
 * image never breaks the layout.
 */
export function buildImg(project: Project, opts: BuildImgOptions): HTMLImageElement {
  const { w, h, sizes, index, className } = opts;
  const img = new Image();
  img.width = w;
  img.height = h;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.alt = altFor(project);
  if (className) img.className = className;

  const fallback = placeholderDataUri(project.id, {
    w,
    h,
    index,
    label: project.category,
  });

  if (IMAGE_SOURCE === 'offline') {
    img.src = fallback;
  } else {
    img.crossOrigin = 'anonymous';
    img.src = cdnUrl(project.image, { w, h });
    img.srcset = cdnSrcset(project.image, w / h);
    if (sizes) img.sizes = sizes;
    // If the CDN image fails, swap to the same-origin SVG placeholder.
    img.addEventListener(
      'error',
      () => {
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.removeAttribute('crossorigin');
        img.src = fallback;
      },
      { once: true },
    );
  }
  return img;
}

export interface HeroTexture {
  url: string;
  crossOrigin: boolean;
}

/**
 * CORS-clean, edge-capped source for the WebGL hero texture. In offline mode
 * this is a same-origin SVG data-URI (also untainted), so sampling still works.
 */
export function heroTextureSource(project: Project, ratio: number): HeroTexture {
  if (IMAGE_SOURCE === 'offline') {
    return {
      url: placeholderDataUri(project.id, {
        w: 1600,
        h: Math.round(1600 / ratio),
        index: 1,
        label: project.category,
      }),
      crossOrigin: false,
    };
  }
  return { url: cdnTextureUrl(project.image, ratio), crossOrigin: true };
}

/** Static featured-image fallback URL for the hero (used when WebGL is off). */
export function heroFallbackSrc(project: Project, w: number, h: number): string {
  if (IMAGE_SOURCE === 'offline') {
    return placeholderDataUri(project.id, { w, h, index: 1, label: project.category });
  }
  return cdnUrl(project.image, { w, h });
}

export { cdnSrcset } from './cdn';
