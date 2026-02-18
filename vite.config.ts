import path from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  envPrefix: 'NEXT_PUBLIC_',
  logLevel: 'error',
  plugins: [
    reactRouter(),
    tsconfigPaths(),
    tailwindcss(),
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
    outDir: 'build',
    emptyOutDir: true,
    ssr: false,
  },
});
