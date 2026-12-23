// Teste do Instagram: uma narração, cinco formatos. Escolha o formato com FORMATO=1..5
// FORMATO=3 node render.mjs folha "0,1,2" saida.jpg [colunas] [escala]
// node render.mjs video saida.mp4 [t0] [t1] [fps]
// node render.mjs capa <nome> saida.png
// node render.mjs info                (dados para a validação)
import { createRequire } from 'module'; import { build } from 'esbuild'; import { spawn } from 'child_process'; import fs from 'fs'; import http from 'http'; import os from 'os'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const dir = import.meta.dirname, [, , modo, a, b, c, d] = process.argv, js = `bundle-${process.pid}.js`; // um pacote por processo: dá para rodar vários ao mesmo tempo
await build({ entryPoints: [dir + '/src/page.js'], bundle: true, outfile: path.join(dir, js), format: 'iife', logLevel: 'error', nodePaths: [path.join(dir, 'node_modules')] });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let u = path.normalize(q.url.split('?')[0]); if (u === '/bundle.js') u = '/' + js; const f = path.join(dir, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0); await new Promise((r) => srv.once('listening', r));
let erros = 0; const open = async () => { const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { erros++; console.error('ERRO', e.message); }); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); const { dur } = await p.evaluate((k) => boot(k), process.env.FORMATO || '1'); return [br, p, dur]; };
const bin = (s) => Buffer.from(s.split(',')[1], 'base64');
try {
  if (modo === 'info') { const [br, p] = await open(); console.log(JSON.stringify(await p.evaluate(() => info()))); await br.close(); }
  else if (modo === 'capa') { const [br, p] = await open(); fs.writeFileSync(b, bin(await p.evaluate((n) => capa(n), a))); await br.close(); }
  else if (modo === 'folha') { const [br, p] = await open(); const ts = a.split(',').map(Number), t = Date.now(); fs.writeFileSync(b, bin(await p.evaluate(([ts, c, s]) => sheet(ts, c, s), [ts, +(c || 5), +(d || 0.25)]))); console.log(((Date.now() - t) / ts.length).toFixed(0), 'ms/quadro'); await br.close(); }
  else if (modo === 'video') {
    const [b0, , dur] = await open(); await b0.close(); const t0 = +(b || 0), t1 = +(c || dur), fps = +(d || 30), N = Math.round((t1 - t0) * fps), nw = Math.min(os.cpus().length, 4), size = Math.ceil(N / nw), T = Date.now();
    const parts = await Promise.all([...Array(nw)].map(async (_, w) => { const [br, p] = await open(), out = `${a}.${w}.mp4`; const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-threads', '1', out], { stdio: ['pipe', 'inherit', 'inherit'] }); for (let i = w * size; i < Math.min(N, (w + 1) * size); i++) { const buf = bin(await p.evaluate((t) => frame(t), t0 + i / fps)); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await br.close(); return out; }));
    fs.writeFileSync(a + '.txt', parts.map((f) => `file '${path.resolve(f)}'`).join('\n')); await new Promise((r) => spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', a + '.txt', '-c', 'copy', a], { stdio: 'inherit' }).on('close', r)); [...parts, a + '.txt'].forEach((f) => fs.unlinkSync(f)); console.log(N, 'quadros em', ((Date.now() - T) / 1000).toFixed(0), 's');
  } else console.log('modos: folha | video | capa | info');
} finally { fs.rmSync(path.join(dir, js), { force: true }); srv.close(); }
process.exit(erros ? 1 : 0);
