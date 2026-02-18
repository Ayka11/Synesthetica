const http = require('http');
const server = http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'text/html'});
  res.end('<h1>Synesthetica</h1><p>Working!</p>');
});
server.listen(3000, () => console.log('Server running on port 3000'));
