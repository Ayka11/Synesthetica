#!/usr/bin/env node

// Azure App Service startup script
import { spawn } from 'child_process';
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

// Start the application directly with built server
const server = spawn('node', ['build/server/index.js'], {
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
