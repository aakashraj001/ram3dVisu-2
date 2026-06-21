/**
 * WebGL hero — the featured image rendered as a POINT-CLOUD / dot-matrix.
 *
 * Pixels are sampled into thousands of 3D points; z-depth comes from luminance
 * (or an optional depth map); colour comes from the pixel. Points assemble on
 * load and drift slowly with cursor + scroll.
 *
 * This module is the ONLY importer of three and is loaded via dynamic import()
 * (its own chunk) — it never reaches first paint. The caller (main.ts) gates it
 * behind shouldRunWebGLHero(); here we add full GPU disposal, in-view pausing,
 * DPR≤2 and a source texture capped at 2048px (see images/cdn cdnTextureUrl).
 */
import * as THREE from 'three';
import type { Project } from './cms';
import { heroTextureSource } from './images';

export interface HeroHandle {
  dispose(): void;
}

const MAX_POINTS = 36000;

function loadImage(url: string, crossOrigin: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`hero image failed: ${url}`));
    img.src = url;
  });
}

/** Sample an image into an ImageData grid, capped so longest edge ≤ 2048. */
function sample(img: HTMLImageElement, cols: number, rows: number): ImageData {
  const c = document.createElement('canvas');
  c.width = Math.min(cols, 2048);
  c.height = Math.min(rows, 2048);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return ctx.getImageData(0, 0, c.width, c.height);
}

/** A soft round sprite so points read as dots, not squares. */
function dotTexture(): THREE.CanvasTexture {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export async function initPointCloudHero(
  container: HTMLElement,
  project: Project,
): Promise<HeroHandle | null> {
  const ratio = 16 / 9;
  const { url, crossOrigin } = heroTextureSource(project, ratio);

  let img: HTMLImageElement;
  let depthImg: HTMLImageElement | null = null;
  try {
    img = await loadImage(url, crossOrigin);
    if (project.depthMap) {
      const d = heroTextureSource({ ...project, image: project.depthMap }, ratio);
      depthImg = await loadImage(d.url, d.crossOrigin).catch(() => null);
    }
  } catch {
    return null; // caller keeps the static fallback
  }

  const imgRatio = img.naturalWidth / img.naturalHeight || ratio;

  // Resolution scaled to viewport, capped to MAX_POINTS.
  let cols = Math.round(Math.min(240, Math.max(120, window.innerWidth / 9)));
  let rows = Math.round(cols / imgRatio);
  if (cols * rows > MAX_POINTS) {
    const k = Math.sqrt(MAX_POINTS / (cols * rows));
    cols = Math.round(cols * k);
    rows = Math.round(rows * k);
  }

  const data = sample(img, cols, rows).data;
  const depthData = depthImg ? sample(depthImg, cols, rows).data : null;
  const sw = Math.min(cols, 2048);
  const sh = Math.min(rows, 2048);

  // --- Scene / camera / renderer -------------------------------------------
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
  camera.position.z = 4.4;

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // DPR cap
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Cover-fit a plane to the camera frustum at z=0.
  const vFov = (camera.fov * Math.PI) / 180;
  function planeSize(aspect: number) {
    const visH = 2 * Math.tan(vFov / 2) * camera.position.z;
    const visW = visH * aspect;
    let ph = visH;
    let pw = ph * imgRatio;
    if (pw < visW) {
      pw = visW;
      ph = pw / imgRatio;
    }
    return { pw: pw * 1.04, ph: ph * 1.04 };
  }

  const count = sw * sh;
  const target = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const depthScale = 0.9;

  let aspect = container.clientWidth / Math.max(1, container.clientHeight);
  let { pw, ph } = planeSize(aspect);

  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = y * sw + x;
      const p = i * 4;
      const r = data[p] / 255;
      const g = data[p + 1] / 255;
      const b = data[p + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      let depth = lum;
      if (depthData) depth = depthData[p] / 255;

      const px = (x / (sw - 1) - 0.5) * pw;
      const py = -(y / (sh - 1) - 0.5) * ph;
      const pz = (depth - 0.5) * depthScale;

      target[i * 3] = px;
      target[i * 3 + 1] = py;
      target[i * 3 + 2] = pz;

      // Scatter start: spread on a larger dome for the assemble-in.
      scatter[i * 3] = px * 1.8 + (Math.sin(i * 12.9898) * 0.5);
      scatter[i * 3 + 1] = py * 1.8 + (Math.cos(i * 78.233) * 0.5);
      scatter[i * 3 + 2] = pz - 6 - ((i % 97) / 97) * 4;

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }
  }

  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const map = dotTexture();
  const material = new THREE.PointsMaterial({
    size: (ph / sh) * 1.7,
    map,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);
  const group = new THREE.Group();
  group.add(points);
  scene.add(group);

  const hero = container.closest<HTMLElement>('.hero');
  hero?.classList.add('is-webgl');

  // --- Interaction state ----------------------------------------------------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollProg = 0;
  let assemble = 0;

  function onPointerMove(e: PointerEvent) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }
  function onScroll() {
    const h = hero?.offsetHeight ?? window.innerHeight;
    scrollProg = Math.min(1, Math.max(0, window.scrollY / h));
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    aspect = w / Math.max(1, h);
    ({ pw, ph } = planeSize(aspect));
  }
  resize();
  window.addEventListener('resize', resize);

  // --- Run loop, paused when off-screen / hidden ---------------------------
  let raf = 0;
  let running = false;
  let inView = false;
  const clock = new THREE.Clock();
  const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);

    // Per-vertex lerp + GPU re-upload run ONLY during the ~1.7s assemble-in.
    // After that the cloud rests at target positions; ongoing motion is cheap
    // group/camera transforms below, so no per-frame buffer rewrite is needed.
    if (assemble < 1) {
      assemble = Math.min(1, assemble + dt / 1.7);
      const a = easeOutExpo(assemble);
      const arr = position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const j = i * 3;
        arr[j] = scatter[j] + (target[j] - scatter[j]) * a;
        arr[j + 1] = scatter[j + 1] + (target[j + 1] - scatter[j + 1]) * a;
        arr[j + 2] = scatter[j + 2] + (target[j + 2] - scatter[j + 2]) * a;
      }
      position.needsUpdate = true;
    }

    // Slow, subtle drift toward the cursor + scroll.
    const lerp = 1 - Math.pow(0.0015, dt);
    pointer.x += (pointer.tx - pointer.x) * lerp;
    pointer.y += (pointer.ty - pointer.y) * lerp;
    group.rotation.y = pointer.x * 0.22;
    group.rotation.x = pointer.y * 0.12 + scrollProg * 0.1;
    group.position.y = scrollProg * 0.6;
    camera.position.z = 4.4 + scrollProg * 1.2;

    renderer.render(scene, camera);
  }

  function start() {
    if (running) return;
    running = true;
    clock.start();
    frame();
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        inView = e.isIntersecting;
        if (e.isIntersecting) start();
        else stop();
      }
    },
    { threshold: 0.01 },
  );
  io.observe(container);

  function onVisibility() {
    // Resume on refocus only if the hero is actually in view (the IO won't
    // re-fire for an unchanged off-screen state), keeping the loop in-view-only.
    if (document.hidden) stop();
    else if (inView) start();
  }
  document.addEventListener('visibilitychange', onVisibility);

  // --- Full disposal --------------------------------------------------------
  function dispose() {
    stop();
    io.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
    geometry.dispose();
    material.dispose();
    map.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    hero?.classList.remove('is-webgl');
  }

  return { dispose };
}
