console.log("=== app.js loaded at", new Date().toISOString());
console.log("Node version:", process.version);
console.log("PORT from env:", process.env.PORT || "not set");
console.log("Current dir:", process.cwd());
console.log("Files in dir:", require('fs').readdirSync('.'));

setInterval(() => {
  console.log("Alive tick at", new Date().toISOString());
}, 5000);

const port = process.env.PORT || 3000;
require('http').createServer((req, res) => {
  res.writeHead(200);
  res.end('Hello from minimal app at ' + new Date().toISOString());
}).listen(port, '0.0.0.0', () => {
  console.log('Listening on port', port);
});
