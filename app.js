console.log("=== app.js file loaded successfully ===");
console.log("Node version:", process.version);
console.log("Current working directory:", process.cwd());
console.log("Environment variables (PORT):", process.env.PORT || "not set");

process.on('uncaughtException', (err) => {
  console.error("UNCAUGHT EXCEPTION:", err.stack || err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error("UNHANDLED REJECTION at:", promise, "reason:", reason);
  process.exit(1);
});

const http = require('http');
const port = process.env.PORT || 3000;

console.log(`Attempting to listen on port ${port}`);

const server = http.createServer((req, res) => {
  console.log(`Request: ${req.method} ${req.url}`);
  res.writeHead(200, {'Content-Type': 'text/html'});
  res.end('<h1>Synesthetica</h1><p>Working on Render!</p><p>Timestamp: ' + new Date().toISOString() + '</p>');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`✅ Server listening on port ${port}`);
  console.log(`✅ Health check: http://0.0.0.0:${port}`);
  console.log(`✅ Ready for Render traffic`);
}).on('error', (err) => {
  console.error('❌ Server failed to start:', err);
  process.exit(1);
});
