console.log("TEST START - " + new Date());

const http = require("http");
const port = process.env.PORT || 3000;

http.createServer((req, res) => {
  res.writeHead(200);
  res.end("OK - Render test");
}).listen(port, "0.0.0.0", () => {
  console.log("Listening on " + port);
});
