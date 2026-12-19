#!/usr/bin/env node
// Minimal static file server for the examples (no dependencies).
// Usage: node scripts/serve.mjs [port]   → serves ./examples
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../examples');
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.gif': 'image/gif',
};

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/') {
      // Demo index, so the root URL is useful (and answers Playwright's readiness check).
      const demos = fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'index.html')));
      const items = demos.map((d) => `<li><a href="/${d}/">${d}</a></li>`).join('');
      res.writeHead(200, { 'content-type': TYPES['.html'] });
      return res.end(
        `<!doctype html><html lang="en"><meta charset="utf-8"><title>Creative Design Engine demos</title><body style="font:16px/1.5 system-ui;margin:3rem"><h1>Demos</h1><ul>${items}</ul></body></html>`,
      );
    }
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) return res.writeHead(404).end('not found');
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`examples on http://localhost:${port}/`));
