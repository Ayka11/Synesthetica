#!/usr/bin/env node

// Ultra simple static server
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';

console.log(`Starting server on ${HOST}:${PORT}`);

const server = http.createServer((req, res) => {
  let filePath = path.join(process.cwd(), 'build', req.url === '/' ? '/index.html' : req.url);
  
  try {
    const data = fs.readFileSync(filePath);
    const ext = path.extname(filePath);
    const contentType = ext === '.html' ? 'text/html' : 
                     ext === '.js' ? 'application/javascript' :
                     ext === '.css' ? 'text/css' : 'text/plain';
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  } catch (error) {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
