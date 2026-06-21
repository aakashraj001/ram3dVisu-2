/**
 * Offline SVG placeholder generator.
 *
 * Deterministically produces a "blueprint plate" SVG (column grid + big index
 * numeral + spec ticks), seeded by the project id, encoded as a data-URI so the
 * gallery renders with ZERO network. Same id → identical output.
 */

/** Tiny deterministic string hash (FNV-1a) → stable per id. */
function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface PlaceholderOptions {
  w: number;
  h: number;
  /** Optional index numeral to print large (e.g. "03"). */
  index?: number;
  label?: string;
}

const PAPER = '#E8E3D7';
const INK = '#14150F';
const ACCENT = '#1B29FF';
const RULE = 'rgba(20,21,15,0.18)';

/** Build the raw SVG markup string (deterministic for a given seed + size). */
export function placeholderSvg(seed: string, opts: PlaceholderOptions): string {
  const { w, h, index, label } = opts;
  const r = hash(seed);
  const cols = 6 + (r % 5); // 6–10 columns
  const rows = 4 + ((r >> 3) % 4); // 4–7 rows
  const colStep = w / cols;
  const rowStep = h / rows;

  let lines = '';
  for (let i = 1; i < cols; i++) {
    const x = (i * colStep).toFixed(1);
    lines += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${RULE}" stroke-width="1"/>`;
  }
  for (let j = 1; j < rows; j++) {
    const y = (j * rowStep).toFixed(1);
    lines += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${RULE}" stroke-width="1"/>`;
  }

  // A pseudo-random "massing" rectangle in accent, seeded by id.
  const bw = colStep * (1 + ((r >> 5) % Math.max(1, cols - 2)));
  const bh = rowStep * (1 + ((r >> 9) % Math.max(1, rows - 2)));
  const bx = ((r >> 11) % Math.max(1, cols - 1)) * colStep;
  const by = ((r >> 15) % Math.max(1, rows - 1)) * rowStep;

  const numeral =
    index != null
      ? `<text x="${w - 24}" y="${h - 24}" text-anchor="end" font-family="'Space Grotesk', sans-serif" font-weight="700" font-size="${Math.round(
          h * 0.42,
        )}" fill="${ACCENT}" opacity="0.9">${String(index).padStart(2, '0')}</text>`
      : '';

  const cap = label
    ? `<text x="20" y="34" font-family="'JetBrains Mono', monospace" font-size="13" letter-spacing="2" fill="${INK}">${label.toUpperCase()}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${PAPER}"/>
  <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(
    1,
  )}" fill="${ACCENT}" opacity="0.12"/>
  ${lines}
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" fill="none" stroke="${RULE}" stroke-width="1"/>
  ${cap}${numeral}
</svg>`;
}

/** Encode the SVG as a same-origin data-URI (no network). */
export function placeholderDataUri(seed: string, opts: PlaceholderOptions): string {
  const svg = placeholderSvg(seed, opts);
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
