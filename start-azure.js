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
} else {
  console.log('❌ Build directory not found');
  process.exit(1);
}

// Try different possible server entry points
const possibleEntries = [
  './build/server/index.js',
  './build/server/assets/server-build.js',
  './build/server/server.js',
  './build/index.js'
];

let serverEntry = null;
for (const entry of possibleEntries) {
  if (existsSync(entry)) {
    serverEntry = entry;
    console.log(`✅ Found server entry: ${entry}`);
    break;
  }
}

if (!serverEntry) {
  console.log('❌ No server entry point found');
  process.exit(1);
}

// Start the application
const server = spawn('node', [serverEntry], {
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
