#!/usr/bin/env node
/* Tira de uma fonte só as letras que o projeto usa, prontas para virar 3D (com acento, cedilha e ajuste entre pares).
   node letras.cjs FONTE "TEXTO" SAIDA.js [--peso 400]
   FONTE = arquivo .ttf/.otf/.woff/.woff2, ou o nome no pacote @fontsource (ex.: alfa-slab-one, anton, rubik): fontes livres, baixadas do npm.
   No projeto: import { fonte } from './fonte.js'; letras(fonte, 'AÇÃO') está em pecas/geometria.js */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), { opcoes } = require('./navegador.cjs');
const o = opcoes({ peso: 400 }), [origem, texto, saida] = o._; if (!saida) { console.error('uso: node letras.cjs FONTE "TEXTO" SAIDA.js [--peso 400]'); process.exit(2); }
(async () => { const T = fs.mkdtempSync(path.join(os.tmpdir(), 'letras-'));
try {
  const arquivo = fs.existsSync(origem) && fs.statSync(origem).isFile(), pacotes = ['opentype.js@2.0.2', 'wawoff2@2.0.1', ...(arquivo ? [] : ['@fontsource/' + origem])];
  execFileSync('npm', ['i', '--prefix', T, '--no-audit', '--no-fund', '--silent', ...pacotes], { stdio: ['ignore', 'ignore', 'inherit'] });
  const ot = require(path.join(T, 'node_modules/opentype.js')), pasta = path.join(T, 'node_modules/@fontsource', origem, 'files');
  const ler = async f => { let b = fs.readFileSync(f); if (b.toString('latin1', 0, 4) === 'wOF2') b = Buffer.from(await require(path.join(T, 'node_modules/wawoff2')).decompress(b)); return ot.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  const fontes = []; for (const f of arquivo ? [origem] : ['latin', 'latin-ext'].map(s => path.join(pasta, `${origem}-${s}-${o.peso}-normal.woff2`))) if (fs.existsSync(f)) fontes.push(await ler(f)); // uma de cada vez: o descompactador divide a mesma memória
  if (!fontes.length) throw new Error(`não achei o peso ${o.peso}. Há: ${fs.readdirSync(pasta).join(', ')}`);
  const F = fontes[0], usa = [...new Set(texto.normalize('NFC'))].filter(c => c.trim()), glifos = {}, pares = {}, faltam = [], n = v => Math.round(v);
  for (const c of [...usa, ' ']) {
    const f = fontes.find(f => f.charToGlyphIndex(c) > 0); if (!f) { faltam.push(c); continue; } const g = f.charToGlyph(c);
    glifos[c] = [n(g.advanceWidth), g.getPath(0, 0, f.unitsPerEm).commands.map(k => k.type + (k.type === 'Z' ? '' : [k.x1, k.y1 === undefined ? undefined : -k.y1, k.x2, k.y2 === undefined ? undefined : -k.y2, k.x, -k.y].filter(v => v !== undefined).map(n).join(' '))).join('')];
  }
  for (const a of usa) for (const b of usa) { const E = F.unitsPerEm; let k = 0; try { k = F.getAdvanceWidth(a + b, E) - F.getAdvanceWidth(a, E) - F.getAdvanceWidth(b, E); } catch { /* fonte sem pares */ } if (Math.abs(k) > 4) pares[a + b] = n(k); }
  const alta = F.charToGlyph('H').getBoundingBox().y2 || F.ascender * .7, N = F.names.windows ?? F.names.macintosh ?? F.names, nome = N.fullName?.en ?? N.fontFamily?.en ?? path.basename(origem);
  fs.writeFileSync(saida, `/* ${nome}: só as letras usadas (${usa.join('')}). Gerado por scripts/letras.cjs.${arquivo ? ' Confira a licença da fonte.' : ` Licença: ${(fs.readFileSync(path.join(pasta, '..', 'LICENSE'), 'utf8').match(/SIL Open Font License[^\n]*|Apache License[^\n]*/) ?? ['ver @fontsource/' + origem])[0].replace(/\.$/, '')}.`} */\nexport const fonte = ${JSON.stringify({ nome, alta: n(alta), glifos, pares })};\n`);
  console.log(`${saida}: ${nome}, ${Object.keys(glifos).length - 1} letras, ${Object.keys(pares).length} pares, ${(fs.statSync(saida).size / 1024).toFixed(1)} KB` + (faltam.length ? ` | FALTAM na fonte: ${faltam.join(' ')}` : ''));
} finally { fs.rmSync(T, { recursive: true, force: true }); } })().catch(e => { console.error(e.message); process.exit(1); });
