const http = require('http');

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<html><body><h1>Synesthetica</h1><p>App is working!</p></body></html>');
}).listen(3000, () => {
  console.log('Server running on port 3000');
});
