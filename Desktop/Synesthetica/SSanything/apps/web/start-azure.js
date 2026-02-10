#!/usr/bin/env node

// Azure App Service startup script
const { spawn } = require('child_process');
const path = require('path');

// Set default environment variables
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
process.env.PORT = process.env.PORT || '8080';
process.env.HOST = process.env.HOST || '0.0.0.0';

// Handle IPv6 detection issue
process.env.DISABLE_IPV6_DETECTION = 'true';
process.env.WEBSITE_DISABLE_IPV6 = 'true';

// Log startup information
console.log('🚀 Starting Synesthetica on Azure App Service');
console.log(`📍 Environment: ${process.env.NODE_ENV}`);
console.log(`🌐 Port: ${process.env.PORT}`);
console.log(`🏠 Host: ${process.env.HOST}`);
console.log(`🔧 IPv6 Detection: Disabled`);

// Start the application
const server = spawn('npm', ['start'], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    DISABLE_IPV6_DETECTION: 'true',
    WEBSITE_DISABLE_IPV6: 'true'
  }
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
