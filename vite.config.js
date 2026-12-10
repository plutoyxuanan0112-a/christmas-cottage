import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss(), ...(mode === 'pages' ? [] : [viteSingleFile()])],
  server: { port: 5173 },
  esbuild: { drop: ['console', 'debugger'], legalComments: 'none' },
  build: {
    assetsInlineLimit: mode === 'pages' ? 0 : 12000000,
    chunkSizeWarningLimit: 1600,
    minify: 'esbuild',
  },
}));
