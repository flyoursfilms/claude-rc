#!/usr/bin/env node
/* Junta a página, o código, a biblioteca, as fontes e as imagens num único .html que abre com dois cliques, sem servidor e sem internet.
   node unir.cjs PASTA [pagina.html] SAIDA.html
   Módulo de JavaScript não abre direto do disco (file://); por isso a pasta aberta com dois cliques fica na tela de carga e este arquivo não. */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), a = process.argv.slice(2);
const pasta = path.resolve(a[0] ?? '.'), pagina = a.length > 2 ? a[1] : 'index.html', saida = a.at(-1); if (a.length < 2) { console.error('uso: node unir.cjs PASTA [pagina.html] SAIDA.html'); process.exit(2); }
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'unir-')), TIPO = { woff2: 'font/woff2', woff: 'font/woff', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', glb: 'model/gltf-binary', mp3: 'audio/mpeg' };
const local = u => !/^(https?:|data:|blob:|#|\/\/)/.test(u), dado = f => `data:${TIPO[path.extname(f).slice(1).toLowerCase()] ?? 'application/octet-stream'};base64,${fs.readFileSync(f).toString('base64')}`;
const css = (t, base) => t.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, _, u) => local(u) ? `url(${dado(path.resolve(base, u))})` : m);
try {
  execFileSync('npm', ['i', '--prefix', T, 'esbuild@0.28.2', '--no-audit', '--no-fund', '--silent'], { stdio: 'inherit' });
  let h = fs.readFileSync(path.join(pasta, pagina), 'utf8'); const mapa = JSON.parse(h.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1] ?? '{"imports":{}}').imports;
  h = h.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/, '').replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, u) => local(u) ? `<style>\n${css(fs.readFileSync(path.join(pasta, u), 'utf8'), path.dirname(path.join(pasta, u)))}\n</style>` : m).replace(/<style>([\s\S]*?)<\/style>/g, (m, t) => `<style>${css(t, pasta)}</style>`);
  h = h.replace(/<script type="module" src="([^"]+)"><\/script>/g, (m, u) => {
    if (!local(u)) return m;
    execFileSync(path.join(T, 'node_modules/.bin/esbuild'), [path.join(pasta, u), '--bundle', '--format=esm', '--minify', '--legal-comments=inline', '--log-level=warning', ...Object.entries(mapa).filter(([, v]) => local(v)).map(([k, v]) => `--alias:${k}=${path.resolve(pasta, v)}`), ...Object.keys(TIPO).map(k => `--loader:.${k}=dataurl`), `--outfile=${path.join(T, 's.js')}`], { stdio: 'inherit' });
    return '<script type="module">\n' + fs.readFileSync(path.join(T, 's.js'), 'utf8').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--') + '\n</script>';
  });
  // arquivos que o código busca pelo nome ('./modelos/nave.glb', 'sons/moeda.mp3'): o texto do endereço vira o próprio arquivo
  const todos = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? todos(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of todos(pasta)) { if (!TIPO[path.extname(f).slice(1).toLowerCase()]) continue; const r = path.relative(pasta, f).split(path.sep).join('/'); for (const q of ['"', "'", '`']) for (const p of ['./', '']) if (h.includes(q + p + r + q)) h = h.split(q + p + r + q).join(q + dado(f) + q); }
  h = h.replace(/(<img[^>]* src=")([^"]+)"/g, (m, p, u) => local(u) ? `${p}${dado(path.join(pasta, u))}"` : m);
  fs.writeFileSync(saida, h); const sobra = [...h.matchAll(/\b(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(local);
  console.log(`${saida}: ${(h.length / 1048576).toFixed(2)} MB` + (sobra.length ? `\nATENÇÃO, ainda aponta para fora: ${sobra.join(', ')}` : ', tudo dentro'));
} finally { fs.rmSync(T, { recursive: true, force: true }); }
