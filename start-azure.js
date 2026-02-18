#!/usr/bin/env node

// Azure App Service startup script
import { spawn } from 'child_process';
import { readdirSync, existsSync } from 'fs';
import path from 'path';

// Set default environment variables
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
// Azure custom containers use WEBSITES_PORT, fallback to PORT for compatibility
process.env.PORT = process.env.WEBSITES_PORT || process.env.PORT || '8080';
process.env.HOST = process.env.HOST || '0.0.0.0';

// Log startup information
console.log('🚀 Starting Synesthetica on Azure App Service');
console.log(`📍 Environment: ${process.env.NODE_ENV}`);
console.log(`🌐 Port: ${process.env.PORT}`);
console.log(`🏠 Host: ${process.env.HOST}`);

// Check what files are available in build directory
console.log('🔍 Checking build directory...');
if (existsSync('./build')) {
  const files = readdirSync('./build', { recursive: true });
  console.log('📁 Build directory contents:', files);
  
  // Check specifically for HTML files
  const htmlFiles = files.filter(file => file.endsWith('.html'));
  console.log('📄 HTML files found:', htmlFiles);
  
  // Check if there's a client directory with HTML
  const clientHtmlExists = existsSync('./build/client/index.html');
  const rootHtmlExists = existsSync('./build/index.html');
  console.log(`📄 client/index.html exists: ${clientHtmlExists}`);
  console.log(`📄 index.html exists: ${rootHtmlExists}`);
} else {
  console.log('❌ Build directory not found');
  process.exit(1);
}

// Try different possible server entry points for client-side builds
const possibleEntries = [
  './build/client/index.html', // Static HTML file for client-side builds
  './build/index.html', // Alternative static HTML location
  './build/server/index.js',
  './build/server/assets/server-build.js',
  './build/server/server.js',
  './build/index.js'
];

let serverEntry = null;
let isStaticBuild = false;

for (const entry of possibleEntries) {
  if (existsSync(entry)) {
    serverEntry = entry;
    if (entry.includes('client/index.html')) {
      isStaticBuild = true;
    }
    console.log(`✅ Found entry: ${entry} (${isStaticBuild ? 'static' : 'server'})`);
    break;
  }
}

if (!serverEntry) {
  console.log('❌ No server entry point found, but trying to serve anyway...');
  // Don't exit, try to serve anyway
}

// For static builds, we need to serve static files
if (isStaticBuild) {
  console.log('🌐 Starting static file server...');
  const server = spawn('npx', ['serve', '-s', 'build', '-l', process.env.PORT, '--cors'], {
    stdio: 'inherit',
    shell: false,
    env: process.env
  });

  // Handle server process
  server.on('error', (error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });

  server.on('close', (code) => {
    console.log(`📊 Server exited with code: ${code}`);
    process.exit(code);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('🛑 Received SIGTERM, shutting down gracefully');
    server.kill('SIGTERM');
  });

  process.on('SIGINT', () => {
    console.log('🛑 Received SIGINT, shutting down gracefully');
    server.kill('SIGINT');
  });
} else {
  // If no static build found, try to serve from build/client directory anyway
  console.log('🌐 No static build found, trying to serve client directory...');
  const server = spawn('npx', ['serve', '-s', 'build/client', '-l', process.env.PORT, '--cors'], {
    stdio: 'inherit',
    shell: false,
    env: process.env
  });

  // Handle server process
  server.on('error', (error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });

  server.on('close', (code) => {
    console.log(`📊 Server exited with code: ${code}`);
    process.exit(code);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('🛑 Received SIGTERM, shutting down gracefully');
    server.kill('SIGTERM');
  });

  process.on('SIGINT', () => {
    console.log('🛑 Received SIGINT, shutting down gracefully');
    server.kill('SIGINT');
  });
}
