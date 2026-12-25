const fs = require("node:fs");
const path = require("node:path");
const types = {
  html: "text/html; charset=utf-8",
  css: "text/css",
  js: "text/javascript",
  woff2: "font/woff2",
  png: "image/png",
};
require("node:http")
  .createServer((req, res) => {
    const name = req.url.split("?")[0].slice(1) || "index.html";
    const type = types[name.split(".").pop()];
    if (!/^(?:[a-z0-9]+\.[a-z0-9]+|thumbnails\/[0-5]\.png)$/.test(name) || !type) {
      res.writeHead(404).end();
      return;
    }
    fs.readFile(path.join(__dirname, name), (err, data) => {
      if (err) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" });
      res.end(data);
    });
  })
  .listen(4178, "127.0.0.1", () => console.log("http://127.0.0.1:4178/"));
