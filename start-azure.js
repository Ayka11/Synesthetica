#!/usr/bin/env node

// Azure App Service startup script
import { spawn } from 'child_process';
import { readdirSync, existsSync, readFileSync } from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';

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

// Simple static server using Node.js built-in modules
console.log('🌐 Starting simple static file server...');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  let pathname = url.pathname;
  
  // Default to index.html for root path
  if (pathname === '/') {
    pathname = '/index.html';
  }
  
  const filePath = path.join(process.cwd(), 'build', pathname);
  
  try {
    const data = readFileSync(filePath);
    const ext = path.extname(filePath);
    
    // Set content type based on file extension
    const contentType = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json'
    }[ext] || 'text/plain';
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  } catch (error) {
    res.writeHead(404);
    res.end('File not found');
  }
});

server.listen(process.env.PORT, process.env.HOST, () => {
  console.log(`🎉 Server running at http://${process.env.HOST}:${process.env.PORT}`);
});

// Handle server process
server.on('error', (error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
