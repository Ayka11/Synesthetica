import path from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import { reactRouterHonoServer } from 'react-router-hono-server/dev';
import { defineConfig } from 'vite';
import babel from 'vite-plugin-babel';
import tsconfigPaths from 'vite-tsconfig-paths';
import { addRenderIds } from './plugins/addRenderIds';
import { aliases } from './plugins/aliases';
import consoleToParent from './plugins/console-to-parent';
import { layoutWrapperPlugin } from './plugins/layouts';
import { loadFontsFromTailwindSource } from './plugins/loadFontsFromTailwindSource';
import { nextPublicProcessEnv } from './plugins/nextPublicProcessEnv';
import { restart } from './plugins/restart';
import { restartEnvFileChange } from './plugins/restartEnvFileChange';
import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

export default defineConfig({
  // Keep them available via import.meta.env.NEXT_PUBLIC_*
  envPrefix: 'NEXT_PUBLIC_',
  optimizeDeps: {
    // Explicitly include fast-glob, since it gets dynamically imported and we
    // don't want that to cause a re-bundle.
    include: ['fast-glob', 'lucide-react'],
    exclude: [
      '@hono/auth-js/react',
      '@hono/auth-js',
      '@auth/core',
      '@hono/auth-js',
      'hono/context-storage',
      '@auth/core/errors',
      'fsevents',
      'lightningcss',
    ],
  },
  logLevel: 'info',
  plugins: [
    nextPublicProcessEnv(),
    restartEnvFileChange(),
    {
      name: 'ignore-heartbeat-file',
      load(id) {
        if (id.includes('useDevServerHeartbeat.ts')) {
          return '';
        }
      }
    },
    reactRouterHonoServer({
      serverEntryPoint: './__create/index.ts',
      runtime: 'node',
    }),
    babel({
      include: ['src/**/*.{js,jsx,ts,tsx}'], // or RegExp: /src\/.*\.[tj]sx?$/
      exclude: [/node_modules/, /useDevServerHeartbeat\.ts$/], // skip everything else and heartbeat file
      babelConfig: {
        babelrc: false, // don’t merge other Babel files
        configFile: false,
        plugins: ['styled-jsx/babel'],
      },
    }),
    restart({
      restart: [
        'src/**/page.jsx',
        'src/**/page.tsx',
        'src/**/layout.jsx',
        'src/**/layout.tsx',
        'src/**/route.js',
        'src/**/route.ts',
      ],
    }),
    consoleToParent(),
    loadFontsFromTailwindSource(),
    addRenderIds(),
    reactRouter(),
    tsconfigPaths(),
    aliases(),
    layoutWrapperPlugin(),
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
  ssr: {
    noExternal: [],
    external: ['src/__create/useDevServerHeartbeat.ts'],
  },
  build: {
    rollupOptions: {
      external: ['fs', 'path', 'src/__create/useDevServerHeartbeat.ts'],
      plugins: [
        {
          name: 'copy-api-routes',
          writeBundle() {
            // Copy API routes to server build directory for production
            const srcApiDir = './src/app/api';
            const destApiDir = './build/server/src/app/api';
            
            if (existsSync(srcApiDir)) {
              // Create destination directory if it doesn't exist
              if (!existsSync(destApiDir)) {
                mkdirSync(destApiDir, { recursive: true });
              }
              
              // Copy all route files recursively
              function copyDirectory(src: string, dest: string) {
                const entries = readdirSync(src, { withFileTypes: true });
                
                for (const entry of entries) {
                  const srcPath = join(src, entry.name);
                  const destPath = join(dest, entry.name);
                  
                  if (entry.isDirectory()) {
                    if (!existsSync(destPath)) {
                      mkdirSync(destPath, { recursive: true });
                    }
                    copyDirectory(srcPath, destPath);
                  } else if (entry.name === 'route.js') {
                    copyFileSync(srcPath, destPath);
                  }
                }
              }
              
              copyDirectory(srcApiDir, destApiDir);
              console.log('✅ API routes copied to build/server/src/app/api');
            }
          }
        }
      ]
    },
    // Optimize build for production
    minify: 'esbuild',
    sourcemap: false,
    target: 'node18',
  },
  server: {
    allowedHosts: true,
    host: '0.0.0.0',
    port: 4001,
    hmr: {
      overlay: false,
    },
    watch: {
      usePolling: true,
      interval: 300,
      ignored: ['**/src/app/api/**'], // ignore API routes for HMR
    },
    warmup: {
      clientFiles: ['./src/app/**/*', './src/app/root.tsx', './src/app/routes.ts'],
    },
  },
});
