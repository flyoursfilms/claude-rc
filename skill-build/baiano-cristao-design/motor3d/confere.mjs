// node confere.mjs projeto/ [pasta-das-cenas]   confere contraste, margens e letras escondidas pelos objetos
import fs from 'fs'; import http from 'http'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { /* segue */ } try { return require('../motor/node_modules/playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const [, , projeto, pasta] = process.argv; const aqui = path.resolve(projeto); const cenas = pasta ? path.resolve(pasta) : 'imagens';
const tipo = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const base = { '/cenas-x/': cenas };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); const b = Object.keys(base).find((k) => u.startsWith(k));
  const f = b ? path.join(path.resolve(aqui, base[b]), path.basename(u)) : path.join(aqui, path.normalize(u));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': tipo[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((r) => { srv.once('listening', r); });
const n = await chromium.launch(); const p = await n.newPage({ viewport: { width: 1080, height: 1350 } });
await p.goto(`http://127.0.0.1:${srv.address().port}/carrossel.html?cenas=cenas-x`); await p.evaluate(() => window.pronto);
const TXT = '.t,.p,.marca,.botao'; let ruins = 0;
const N = await p.locator('section').count();
for (let k = 1; k <= N; k += 1) {
  const s = p.locator(`#s${k}`);
  await p.addStyleTag({ content: `.nu :is(${TXT}){visibility:hidden}` }); await p.evaluate((i) => document.querySelector(`#s${i}`).classList.add('nu'), k);
  const nu = (await s.screenshot()).toString('base64'); await p.evaluate((i) => document.querySelector(`#s${i}`).classList.remove('nu'), k);
  // eslint-disable-next-line no-loop-func
  const r = await p.evaluate(async ([i, fundo, sel]) => {
    const S = document.querySelector(`#s${i}`), R = S.getBoundingClientRect(), W = 1080, H = 1350;
    const pix = async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = new OffscreenCanvas(W, H), g = c.getContext('2d'); g.drawImage(im, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
    const F = await pix(`data:image/png;base64,${fundo}`), cena = S.querySelector('[data-frente]'), A = cena ? await pix(cena.src) : null;
    const lum = (r, g, b) => [r, g, b].reduce((a, v, j) => { const x = v / 255; return a + [0.2126, 0.7152, 0.0722][j] * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); }, 0);
    const saida = [];
    for (const e of S.querySelectorAll(sel)) {
      if (e.classList.contains('frente')) continue;
      const atras = cena && !!(e.compareDocumentPosition(cena) & Node.DOCUMENT_POSITION_FOLLOWING), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) {
        const cs = getComputedStyle(t.parentElement), cor = cs.color.match(/[\d.]+/g).map(Number), tam = parseFloat(cs.fontSize); if (!t.data.trim()) continue;
        const cheio = ['tarja', 'botao'].some((q) => e.classList.contains(q)); const Lt = lum(...cor), cont = [], esc = []; let fora = false;
        for (let j = 0; j < t.data.length; j += 1) {
          if (!t.data[j].trim()) continue; const g = document.createRange(); g.setStart(t, j); g.setEnd(t, j + 1); const b = g.getBoundingClientRect(); const x0 = b.left - R.left, x1 = b.right - R.left, y0 = b.top - R.top, y1 = b.bottom - R.top;
          if (x0 < 48 || x1 > W - 48 || y0 < 40 || y1 > H - 40) fora = true;
          // tinta da letra: desenha a mesma letra num canvas do tamanho da caixa
          const c = new OffscreenCanvas(Math.ceil(b.width) + 2, Math.ceil(b.height) + 2), q = c.getContext('2d'); q.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; q.textBaseline = 'alphabetic'; const m = q.measureText('H'); q.fillText(t.data[j], 0, (b.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
          const d = q.getImageData(0, 0, c.width, c.height).data; let tinta = 0, tapa = 0;
          for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
            if (d[(y * c.width + x) * 4 + 3] < 128) continue; const X = Math.round(x0 + x), Y = Math.round(y0 + y); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = (Y * W + X) * 4; tinta += 1; const al = A ? A[o + 3] / 255 : 0; if (atras) tapa += al; if (!atras || al < 0.1) { const Lf = lum(F[o], F[o + 1], F[o + 2]); cont.push((Math.max(Lt, Lf) + 0.05) / (Math.min(Lt, Lf) + 0.05)); }
          }
          if (atras && tinta) esc.push([t.data[j], Math.round(100 * tapa / tinta), !!t.parentElement.closest('u')]);
        }
        cont.sort((a, b) => a - b); saida.push({ txt: t.data.trim(), tam: Math.round(tam), con: cheio ? 21 : +(cont[Math.floor(cont.length * 0.1)] || 0).toFixed(1), esc, fora });
      }
    }
    return saida;
  }, [k, nu, TXT]);
  for (const t of r) {
    const E = []; const min = t.tam >= 40 ? 3 : 4.5; if (t.con < min) E.push(`contraste ${t.con} (mínimo ${min})`); if (t.fora) E.push('perto demais da borda');
    t.esc.filter(([, v, frente]) => v > 62 && !frente).forEach(([l, v]) => E.push(`"${l}" ${v}% escondida`)); ruins += E.length;
    const ob = t.esc.filter(([, v]) => v > 5).map(([l, v, f]) => `${l}${f ? '(frente)' : ` ${v}%`}`).join(' ');
    console.log(`${E.length ? '❌' : '✅'} ${k}  ${t.txt.slice(0, 34).padEnd(34)} ${String(t.tam).padStart(4)}px  contraste ${String(t.con).padEnd(5)} ${ob && `tapado: ${ob}`} ${E.join('; ')}`);
  }
}
await n.close(); srv.close(); console.log(ruins ? `\n${ruins} problema(s)` : '\nPassou.'); process.exit(ruins ? 1 : 0);
