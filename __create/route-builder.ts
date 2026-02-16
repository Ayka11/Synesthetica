import { existsSync } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Hono } from 'hono';
import type { Handler } from 'hono/types';
import updatedFetch from '../src/__create/fetch';

// Add Vite environment types
declare const __DEV__: boolean;
declare global {
  interface ImportMetaEnv {
    readonly DEV: boolean;
    readonly PROD: boolean;
    readonly MODE: string;
  }
  
  interface ImportMeta {
    readonly env: ImportMetaEnv;
    readonly hot: any;
    glob(pattern: string, options?: { eager?: boolean }): Record<string, any>;
  }
}

const API_BASENAME = '/api';
const api = new Hono();

function normalizePath(p: string) {
  return p.replace(/\\/g, '/');
}

// Get current directory - resolve correctly for both dev and production
const __currentDir = fileURLToPath(new URL('.', import.meta.url));

// Determine the correct API path based on environment
let apiPath: string;
if (process.env.NODE_ENV === 'production') {
  // Check if we're in GitHub Actions environment
  if (__currentDir.includes('/home/runner/work/')) {
    // GitHub Actions: build/server/assets -> build/src/app/api
    apiPath = '../../src/app/api';
  } else {
    // Local production: build/server/assets -> build/server/src/app/api
    apiPath = '../src/app/api';
  }
} else {
  // Development: assets -> src/app/api
  apiPath = '../src/app/api';
}

const __apiDir = join(__currentDir, apiPath);
const __apiDirNormalized = normalizePath(__apiDir);

// Ensure API directory exists in production
if (!existsSync(__apiDir)) {
  console.warn(`⚠️  API directory not found at ${__apiDir}. Routes may not be registered. Current dir: ${__currentDir}`);
}
if (globalThis.fetch) {
  globalThis.fetch = updatedFetch;
}

// Recursively find all route.js files
async function findRouteFiles(dir: string): Promise<string[]> {
  try {
    if (!existsSync(dir)) {
      console.warn(`Route directory does not exist: ${dir}`);
      return [];
    }
    
    const files = await readdir(dir);
    let routes: string[] = [];

    for (const file of files) {
      // Skip common large or external folders that may contain nested copies
      if (file === 'node_modules' || file === '.git' || file === 'Desktop') {
        continue;
      }
      try {
        const filePath = join(dir, file);
        const statResult = await stat(filePath);

        if (statResult.isDirectory()) {
          routes = routes.concat(await findRouteFiles(filePath));
        } else if (file === 'route.js') {
          // Handle root route.js specially
          if (filePath === join(__apiDir, 'route.js')) {
            routes.unshift(filePath); // Add to beginning of array
          } else {
            routes.push(filePath);
          }
        }
      } catch (error) {
        console.error(`Error reading file ${file}:`, error);
      }
    }

    return routes;
  } catch (error) {
    console.error(`Error scanning route directory ${dir}:`, error);
    return [];
  }
}

// Helper function to transform file path to Hono route path
function getHonoPath(routeFile: string): { name: string; pattern: string }[] {
  const relativePath = normalizePath(routeFile).replace(__apiDirNormalized, '');
  const parts = relativePath.split('/').filter(Boolean);
  const routeParts = parts.slice(0, -1); // Remove 'route.js'
  if (routeParts.length === 0) {
    return [{ name: 'root', pattern: '' }];
  }
  const transformedParts = routeParts.map((segment) => {
    const match = segment.match(/^\[(\.{3})?([^\]]+)\]$/);
    if (match) {
      const [_, dots, param] = match;
      return dots === '...'
        ? { name: param, pattern: `:${param}{.+}` }
        : { name: param, pattern: `:${param}` };
    }
    return { name: segment, pattern: segment };
  });
  return transformedParts;
}

// Import and register all routes
async function registerRoutes() {
  const routeFiles = (
    await findRouteFiles(__apiDir).catch((error) => {
      console.error('Error finding route files:', error);
      return [];
    })
  )
    .slice()
    .sort((a, b) => {
      return b.length - a.length;
    });

  // Clear existing routes
  api.routes = [];

  for (const routeFile of routeFiles) {
    try {
      const normalizedRouteFile = normalizePath(routeFile);
      const routeFileUrl = pathToFileURL(routeFile).href;
      const route = await import(/* @vite-ignore */ routeFileUrl);

      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
      for (const method of methods) {
        try {
          if (route[method]) {
            const parts = getHonoPath(normalizedRouteFile);
            const honoPath = `/${parts.map(({ pattern }) => pattern).join('/')}`;
            const handler: Handler = async (c) => {
              const params = c.req.param();
              return await route[method](c.req.raw, { params });
            };
            const methodLowercase = method.toLowerCase();
            switch (methodLowercase) {
              case 'get':
                api.get(honoPath, handler);
                break;
              case 'post':
                api.post(honoPath, handler);
                break;
              case 'put':
                api.put(honoPath, handler);
                break;
              case 'delete':
                api.delete(honoPath, handler);
                break;
              case 'patch':
                api.patch(honoPath, handler);
                break;
              default:
                console.warn(`Unsupported method: ${method}`);
                break;
            }
          }
        } catch (error) {
          console.error(`Error registering route ${routeFile} for method ${method}:`, error);
        }
      }
    } catch (error) {
      console.error(`Error importing route file ${routeFile}:`, error);
    }
  }
}

// Initial route registration
await registerRoutes();

// Hot reload routes in development
if (process.env.NODE_ENV === 'development') {
  import.meta.glob('../src/app/api/**/route.js', {
    eager: true,
  });
  if (import.meta.hot) {
    import.meta.hot.accept((newSelf: any) => {
      registerRoutes().catch((err) => {
        console.error('Error reloading routes:', err);
      });
    });
  }
}

export { api, API_BASENAME };
