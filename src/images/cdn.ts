/**
 * Image CDN pattern — responsive Unsplash URLs (CORS-clean, WebP/AVIF via
 * auto=format) so the WebGL hero can texture them without tainting the canvas.
 *
 * Set the CDN origin with VITE_IMAGE_CDN_BASE (defaults to images.unsplash.com).
 */
const CDN_BASE = import.meta.env.VITE_IMAGE_CDN_BASE ?? 'https://images.unsplash.com';

/** Widths used to build a responsive srcset. */
const SRCSET_WIDTHS = [480, 768, 1024, 1440, 1920];

/** Cap so the hero texture's longest edge never exceeds the GPU-friendly limit. */
export const MAX_TEXTURE_EDGE = 2048;

export interface CdnOptions {
  /** Target intrinsic width in px. */
  w: number;
  /** Target intrinsic height in px. */
  h: number;
}

/**
 * Build a single CDN URL.
 * `id` is an Unsplash photo id WITHOUT the "photo-" prefix.
 */
export function cdnUrl(id: string, { w, h }: CdnOptions): string {
  const cw = Math.round(w);
  const ch = Math.round(h);
  return `${CDN_BASE}/photo-${id}?w=${cw}&h=${ch}&fit=crop&crop=entropy&q=72&auto=format`;
}

/** Build a responsive srcset string for a given aspect ratio (w/h). */
export function cdnSrcset(id: string, ratio: number): string {
  return SRCSET_WIDTHS.map((w) => {
    const h = Math.round(w / ratio);
    return `${cdnUrl(id, { w, h })} ${w}w`;
  }).join(', ');
}

/**
 * A CORS-clean, edge-capped URL for the WebGL hero texture. Longest edge is
 * clamped to MAX_TEXTURE_EDGE while preserving the requested aspect ratio.
 */
export function cdnTextureUrl(id: string, ratio: number): string {
  let w: number;
  let h: number;
  if (ratio >= 1) {
    w = MAX_TEXTURE_EDGE;
    h = Math.round(MAX_TEXTURE_EDGE / ratio);
  } else {
    h = MAX_TEXTURE_EDGE;
    w = Math.round(MAX_TEXTURE_EDGE * ratio);
  }
  return cdnUrl(id, { w, h });
}
