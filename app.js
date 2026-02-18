const http = require('http');

console.log("=== app.js STARTED at", new Date().toISOString());
console.log("Node version:", process.version);
console.log("PORT env:", process.env.PORT || "not set");
console.log("CWD:", process.cwd());
console.log("Files in dir:", require('fs').readdirSync('.'));
console.log("app.js exists:", require('fs').existsSync('./app.js'));
console.log("app.js content preview:", require('fs').readFileSync('./app.js', 'utf8').substring(0, 200));

setInterval(() => {
  console.log("=== ALIVE TICK at", new Date().toISOString());
}, 5000);

const port = process.env.PORT || 9000;
const app = http.createServer((req, res) => {
  console.log("=== REQUEST ===", req.method, req.url);
  res.writeHead(200, {'Content-Type': 'text/plain'});
  res.end('Hello Render - working app.js at ' + new Date().toISOString());
});

app.listen(port, '0.0.0.0', () => {
  console.log("=== SERVER LISTENING on port", port);
});

process.on('uncaughtException', (err) => {
  console.error("UNCAUGHT EXCEPTION:", err.stack || err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error("UNHANDLED REJECTION at:", promise, "reason:", reason);
  process.exit(1);
});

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
