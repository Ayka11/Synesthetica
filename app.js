console.log("Container starting...");
console.log("Node version:", process.version);
console.log("Environment PORT:", process.env.PORT);

process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

const http = require('http');
const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  console.log(`Request: ${req.method} ${req.url}`);
  res.writeHead(200, {'Content-Type': 'text/html'});
  res.end('<h1>Synesthetica</h1><p>Working on Render!</p>');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on port ${port}`);
  console.log(`Health check: http://0.0.0.0:${port}`);
});
