import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [tailwindcss(), viteSingleFile()],
  server: { port: 5173 },
  esbuild: { drop: ['console', 'debugger'], legalComments: 'none' },
  build: {
    assetsInlineLimit: 12000000,
    chunkSizeWarningLimit: 1600,
    minify: 'esbuild',
  },
});
