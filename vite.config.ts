import { defineConfig } from 'vite';

// base: './' so the build works on a GitHub Pages /repo/ subpath.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Keep Three.js out of the first-paint bundle: it is dynamically
        // imported by src/hero3d.ts and Rollup will already split it, but we
        // force a stable, isolated chunk name so it is auditable.
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('node_modules/gsap')) return 'gsap';
        },
      },
    },
  },
});
