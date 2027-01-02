// still.mjs <out folder> <key>@<seconds> ...: stills of airaider-data/quest-plates/play.html (the page draws by itself; no sound, no game)
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = (await import('/mnt/work/airaider/1/v5/node_modules/playwright/index.mjs'));
const root = '/mnt/work/airaider/airaider-data/', types = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.ogg': 'audio/ogg' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(b) }) }).listen(0);
await new Promise(r => server.on('listening', r)); const port = server.address().port, [out, ...keys] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1600, height: 964 } }); p.on('console', m => m.type() === 'error' && console.log(m.text()));
for (const one of keys) { const [key, at] = one.split('@'); await p.goto(`http://localhost:${port}/quest-plates/play.html?${encodeURIComponent(key)}#${key}`); await p.waitForFunction(k => window.__ready === k, key, { timeout: 15000 }); await p.evaluate(t => window.__draw(t), +at || 1.6);
  const file = `${out}/still-${key.replace(/\//g, '-')}.jpg`; await p.locator('canvas').screenshot({ path: file, type: 'jpeg', quality: 90 }); console.log(file) }
await b.close(); server.close();
