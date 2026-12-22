// node render.mjs <pecas.js> <pasta-de-saida> [id,id]   desenha as peças, confere e monta a visão geral
// Sai com erro se algum ❌ aparecer. O relatório também fica em conferencia.json
import { createRequire } from 'module'; import { build } from 'esbuild'; import fs from 'fs'; import http from 'http'; import path from 'path';
const require = createRequire(import.meta.url); const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const dir = import.meta.dirname, [, , arq, saida, so] = process.argv; if (!arq || !saida) { console.log('uso: node render.mjs pecas.js saida/ [id,id]'); process.exit(2); }
const { outputFiles: [{ contents: js }] } = await build({ entryPoints: [dir + '/src/page.js'], bundle: true, write: false, format: 'iife', logLevel: 'error', alias: { pecas: path.resolve(arq), brasa: dir + '/src/index.js' } });
const mime = { '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const u = path.normalize(decodeURIComponent(q.url.split('?')[0])); if (u === '/bundle.js') { r.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }); return r.end(js); } const f = path.join(dir, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1'); await new Promise((r) => srv.once('listening', r));
fs.mkdirSync(saida, { recursive: true }); const br = await chromium.launch(), url = `http://127.0.0.1:${srv.address().port}/index.html`, p = await br.newPage(), aux = await br.newPage(); let erros = 0;
p.on('pageerror', (e) => { erros++; console.error('ERRO', e.message); }); await p.goto(url); await aux.goto(url); const L = (await p.evaluate(() => boot())).filter((x) => !so || so.split(',').includes(x.id));
const url64 = (b) => 'data:image/png;base64,' + b.toString('base64'), rel = {}, feitas = [];
for (const { id, w, h } of L) {
  await p.setViewportSize({ width: w, height: h }); const m = await p.evaluate((i) => monta(i), id), clip = { x: 0, y: 0, width: w, height: h };
  const pronta = await p.screenshot({ clip }); await p.evaluate(() => document.querySelector('.peca').classList.add('nua')); const nua = await p.screenshot({ clip });
  const { con, limao } = await aux.evaluate(([a, b, T]) => pixels(a, b, T), [url64(nua), url64(pronta), m.T]); fs.writeFileSync(path.join(saida, id + '.png'), pronta); feitas.push(url64(pronta));
  const E = [], A = [], story = m.formato === 'story', lim = story ? [80, 250, 1000, h - 340] : [80, 60, 1000, h - 60];
  m.T.forEach((t, i) => { const q = `"${t.texto.slice(0, 34)}"`, min = t.t === 'titulo' ? 3 : 4.5;
    if (t.t !== 'cta' && con[i] < min) E.push(`contraste ${con[i]} (mínimo ${min}) em ${q}`); if (t.tam < 28) E.push(`letra de ${t.tam}px em ${q}`); t.quebrou.forEach((l) => E.push(`a linha "${l}" não coube: diminua o título ou quebre você mesmo`)); if (t.viuva) E.push(`palavra sozinha no fim de ${q}`);
    t.linhas.forEach((l) => { if (l.x < lim[0] - 6 || l.x + l.w > lim[2] + 6 || l.y < lim[1] - 12 || l.y + l.h > lim[3] + 12) E.push(`fora da margem: ${q}`); if (m.cabecas.some((c) => c.x + c.r > l.x && c.x - c.r < l.x + l.w && c.y + c.r > l.y + l.h * 0.12 && c.y - c.r < l.y + l.h * 0.88)) E.push(`texto sobre uma cabeça: ${q}`); }); });
  const maior = Math.max(...m.T.filter((t) => t.t === 'titulo').map((t) => t.maior), 0); if (maior < 84) E.push(`título de ${maior}px some no feed (mínimo 84)`);
  if (limao > 10) E.push(`limão em ${limao}% da área (máximo 10)`); if (m.palavras > 48) A.push(`${m.palavras} palavras: dá para enxugar?`);
  rel[id] = { erros: [...new Set(E)], avisos: A, limao, palavras: m.palavras, contraste: Math.min(...con.filter((_, i) => m.T[i].t !== 'cta')) }; console.log(`${E.length ? '❌' : A.length ? '⚠️ ' : '✅'} ${id.padEnd(26)} contraste ${String(rel[id].contraste).padEnd(5)} limão ${limao}%  ${m.palavras} palavras`); rel[id].erros.forEach((e) => console.log('   ❌ ' + e)); A.forEach((e) => console.log('   ⚠️  ' + e)); erros += E.length;
}
const grava = async (n, imgs, cols, larg, gap) => fs.writeFileSync(path.join(saida, n), Buffer.from((await aux.evaluate(([i, c, l, g]) => folha(i, c, l, g), [imgs, cols, larg, gap])).split(',')[1], 'base64'));
if (feitas.length > 1) await grava('visao-geral.png', feitas, Math.min(4, feitas.length), 480, 24); await grava('teste-30.png', feitas, 5, 324, 12); // tamanho em que se vê no feed
fs.writeFileSync(path.join(saida, 'conferencia.json'), JSON.stringify(rel, null, 1)); await br.close(); srv.close(); console.log(erros ? `\nNÃO PASSOU: ${erros} problema(s)` : '\nPASSOU na parte técnica. Agora olhe cada PNG.'); process.exit(erros ? 1 : 0);
