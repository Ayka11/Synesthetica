const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, 'build', req.url === '/' ? 'index.html' : req.url);
  
  // Handle SPA routing - serve index.html for all routes
  if (!fs.existsSync(filePath) || req.url.includes('/')) {
    filePath = path.join(__dirname, 'build', 'index.html');
  }
  
  try {
    const data = fs.readFileSync(filePath);
    const ext = path.extname(filePath);
    const contentType = ext === '.js' ? 'application/javascript' :
                     ext === '.css' ? 'text/css' :
                     ext === '.html' ? 'text/html' : 'text/plain';
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  } catch (error) {
    res.writeHead(404);
    res.end('Not found');
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
