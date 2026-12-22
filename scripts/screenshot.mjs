// Usage : node scripts/screenshot.mjs [sortie.png] [attente_ms]
// Sert dist/ en local (port éphémère), ouvre le jeu dans Chrome headless, capture, puis quitte.
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const out = process.argv[2] || '/tmp/shots/chicou.png';
const wait = Number(process.argv[3] || 4000);
const root = path.resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };

if (!fs.existsSync(path.join(root, 'index.html'))) { console.error('dist/ absent : lance d\'abord le build Vite (voir AGENTS.md).'); process.exit(1); }

const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const exe = process.env.CHROME_PATH || path.join(os.homedir(), 'tools/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell');
process.env.LD_LIBRARY_PATH = `${os.homedir()}/tools/chrome/libs/usr/lib/x86_64-linux-gnu:${process.env.LD_LIBRARY_PATH || ''}`;

let code = 0;
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(wait);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out });
  console.log(`capture : ${out}`);
  if (errors.length) { console.log('erreurs console :\n' + errors.join('\n')); code = 2; } else console.log('aucune erreur console');
} finally {
  await browser.close();
  server.close();
}
process.exit(code);
