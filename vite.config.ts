import path from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import { loadFontsFromTailwindSource } from './plugins/loadFontsFromTailwindSource';

export default defineConfig({
  // Keep them available via import.meta.env.NEXT_PUBLIC_*
  envPrefix: 'NEXT_PUBLIC_',
  logLevel: 'error',
  plugins: [
    loadFontsFromTailwindSource(),
    reactRouter(),
    tsconfigPaths(),
  ],
  resolve: {
    alias: {
      lodash: 'lodash-es',
      'npm:stripe': 'stripe',
      stripe: path.resolve(__dirname, './src/__create/stripe'),
      '@auth/create/react': '@hono/auth-js/react',
      '@auth/create': path.resolve(__dirname, './src/__create/@auth/create.js'),
      '@': path.resolve(__dirname, 'src'),
    },
    dedupe: ['react', 'react-dom'],
  },
  clearScreen: false,
  build: {
    rollupOptions: {
      external: ['fs', 'path', 'src/__create/useDevServerHeartbeat.ts'],
    },
    minify: 'esbuild',
    sourcemap: false,
    target: 'node18',
    // Force SPA mode to generate HTML
    outDir: 'build',
    emptyOutDir: true,
  },
  ssr: {
    noExternal: [],
    external: ['src/__create/useDevServerHeartbeat.ts'],
  },
});
