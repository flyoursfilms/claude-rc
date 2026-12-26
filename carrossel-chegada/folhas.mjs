// node folhas.mjs [quais]  -> pronto/NN.png (junto) e folhas/sNN/*.png (cada folha sozinha, transparente)
import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const aqui = path.dirname(fileURLToPath(import.meta.url)); const tipo = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(aqui, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise((r) => { srv.once('listening', r); });
const n = await chromium.launch(); const p = await n.newPage({ viewport: { width: 1080, height: 1350 } });
p.on('pageerror', (e) => console.error('ERRO', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/carrossel.html`); await p.evaluate(() => window.pronto);
const so = !!process.argv[3];
const quais = (process.argv[2] || '1,2,3,4').split(',').map(Number);
fs.mkdirSync(path.join(aqui, 'pronto'), { recursive: true });
for (const k of quais) await p.locator(`#s${k}`).screenshot({ path: path.join(aqui, 'pronto', `${String(k).padStart(2, '0')}.png`) });
if (!so) {
  await p.addStyleTag({ content: 'body,.s{background:transparent!important}.s{isolation:auto}.um .folha{visibility:hidden}.um .folha.eu{visibility:visible}' });
  for (const k of quais) {
    const d = path.join(aqui, 'folhas', `s${String(k).padStart(2, '0')}`); fs.mkdirSync(d, { recursive: true });
    const nomes = await p.evaluate((i) => [...document.querySelectorAll(`#s${i} .folha`)].map((f) => f.dataset.nome), k);
    await p.locator(`#s${k}`).evaluate((s) => s.classList.add('um'));
    for (const nome of nomes) {
      await p.evaluate(([i, m]) => document.querySelectorAll(`#s${i} .folha`).forEach((f) => f.classList.toggle('eu', f.dataset.nome === m)), [k, nome]);
      await p.locator(`#s${k}`).screenshot({ path: path.join(d, `${nome}.png`), omitBackground: true });
    }
    await p.locator(`#s${k}`).evaluate((s) => s.classList.remove('um'));
  }
}
await n.close(); srv.close(); console.log('ok');
