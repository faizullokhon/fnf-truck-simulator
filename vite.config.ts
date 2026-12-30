import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build` makes a normal static site; `vite build --mode single` makes one HTML file that opens offline.
export default defineConfig(({ mode }) => ({
  base: './',
  assetsInclude: ['**/*.glb'],
  plugins: [react(), tailwind(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  publicDir: mode === 'single' ? false : 'public',
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', target: 'es2022', chunkSizeWarningLimit: 2500, assetsInlineLimit: mode === 'single' ? 1e8 : 4096 },
}));
