import path from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  // Keep them available via import.meta.env.NEXT_PUBLIC_*
  envPrefix: 'NEXT_PUBLIC_',
  logLevel: 'error', // Show only errors, reduce output
  plugins: [
    reactRouter(),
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
    // Optimize for large projects
    rollupOptions: {
      maxParallelFileOps: 2, // Reduce parallel operations
    },
    minify: 'esbuild',
    sourcemap: false,
    target: 'node18',
  },
  // Optimize for large codebases
  server: {
    fs: {
      // Reduce file watching overhead
      watch: new Set(),
    },
  },
});
