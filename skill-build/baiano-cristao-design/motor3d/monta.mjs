// node monta.mjs projeto/ saida/ [1,2,3] [pasta-das-cenas]   junta cenário, texto, frente e luz em PNG 1080x1350
import fs from 'fs'; import http from 'http'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { /* segue */ } try { return require('../motor/node_modules/playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const [, , projeto, saida, pedidos, cenas] = process.argv; const aqui = path.resolve(projeto);
const tipo = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const base = { '/cenas-x/': cenas };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); const b = Object.keys(base).find((k) => u.startsWith(k) && base[k]);
  const f = b ? path.join(path.resolve(base[b]), path.basename(u)) : path.join(aqui, path.normalize(u));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((r) => { srv.once('listening', r); });
fs.mkdirSync(saida, { recursive: true });
const n = await chromium.launch(); const p = await n.newPage({ viewport: { width: 1080, height: 1350 } });
p.on('pageerror', (e) => console.error('ERRO', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/carrossel.html?cenas=${cenas ? 'cenas-x' : 'imagens'}`);
await p.evaluate(() => window.pronto);
const quais = pedidos || (await p.locator('section').evaluateAll((l) => l.map((s) => s.id.slice(1)).join(',')));
for (const k of quais.split(',')) await p.locator(`#s${k}`).screenshot({ path: path.join(saida, `${String(k).padStart(2, '0')}.png`) });
await n.close(); srv.close();
