#!/usr/bin/env node
/* Fotografa a cena e aponta o que está errado.
   node ver.cjs PASTA [pagina.html] [--vistas a,b] [--telas mesa,celular,deitado] [--nivel 0|1|2] [--passos 30] [--saida DIR] [--escala 1]
   Sem --vistas usa todas as de cena.vistas. Junta tudo em folha.png (uma imagem para olhar) e mede cor, custo e botões. */
const fs = require('fs'), path = require('path'), { servir, navegador, abrir, opcoes, TELAS } = require('./navegador.cjs');
const o = opcoes({ telas: 'mesa', passos: 2, escala: 1, saida: null }), pasta = o._[0] ?? '.', pagina = o._[1] ?? 'index.html';
const saida = path.resolve(o.saida ?? path.join(require('os').tmpdir(), 'ver-' + path.basename(path.resolve(pasta)))); fs.mkdirSync(saida, { recursive: true });

/* média, estouro e preto: imagem boa costuma ficar com média de 0,30 a 0,55, menos de 3% estourado e menos de 8% de preto */
const MEDIR = async (page, png) => page.evaluate(async b64 => {
  const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode();
  const c = document.createElement('canvas'), w = c.width = 320, h = c.height = Math.round(320 * im.height / im.width), x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data; let s = 0, alto = 0, preto = 0, sat = 0; const n = w * h, v = [];
  for (let i = 0; i < d.length; i += 4) { const [r, g, b] = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], l = .2126 * r + .7152 * g + .0722 * b; s += l; v.push(l); if (Math.min(r, g, b) > .98) alto++; if (l < .02) preto++; const M = Math.max(r, g, b); sat += M ? (M - Math.min(r, g, b)) / M : 0; }
  v.sort((a, b) => a - b); const p = q => +v[Math.floor(q * (n - 1))].toFixed(2);
  return { media: +(s / n).toFixed(2), p5: p(.05), p95: p(.95), estourado: +(alto / n * 100).toFixed(1), preto: +(preto / n * 100).toFixed(1), saturacao: +(sat / n).toFixed(2) };
}, png.toString('base64'));

/* botão pequeno, fora da tela ou em cima de outro; texto cortado */
const TELA = page => page.evaluate(() => {
  const r = [], W = innerWidth, H = innerHeight, nome = e => (e.id ? '#' + e.id : e.className ? '.' + String(e.className).split(' ')[0] : e.tagName.toLowerCase()) + (e.textContent.trim() ? ` "${e.textContent.trim().slice(0, 24)}"` : '');
  const visivel = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 0;
  const B = [...document.querySelectorAll('button, a[href], input, select, [role=button], [data-acao]')].filter(visivel).map(e => [e, e.getBoundingClientRect()]);
  const rola = document.documentElement.scrollHeight > H + 1; // página comprida: o que está abaixo da dobra não é erro
  for (const [e, q] of B) { if (rola && (q.bottom < 0 || q.top > H - 8)) continue;
    if (q.left < -1 || q.right > W + 1 || (!rola && (q.top < -1 || q.bottom > H + 1))) r.push(`${nome(e)}: sai da tela (${[q.left, q.top, q.right, q.bottom].map(Math.round)} em ${W}x${H})`);
    if (Math.min(q.width, q.height) < 43.5) r.push(`${nome(e)}: alvo de toque pequeno (${Math.round(q.width)}x${Math.round(q.height)}, mínimo 44)`);
    const x = q.left + q.width / 2, y = q.top + q.height / 2, em = y > 0 && y < H ? document.elementFromPoint(x, y) : null; if (em && !e.contains(em) && !em.contains(e)) r.push(`${nome(e)}: coberto por ${nome(em)}`);
  }
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const [a, p] = B[i], [b, q] = B[j]; if (a.contains(b) || b.contains(a)) continue; if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) r.push(`${nome(a)} e ${nome(b)}: um em cima do outro`); }
  const T = [];
  for (const e of document.body.querySelectorAll('*')) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || !visivel(e)) continue; const f = document.createRange(); f.selectNodeContents(e); const q = f.getBoundingClientRect(), k = 1 + parseFloat(getComputedStyle(e).fontSize) * .2; if (q.bottom < 0 || q.top > H) { if (getComputedStyle(e).position !== 'fixed' && document.documentElement.scrollHeight > H + 1) continue; } const c = parseFloat(getComputedStyle(e).fontSize); T.push([e, { left: q.left, right: q.right, top: q.top + c * .22, bottom: q.bottom - c * .2 }]); if (q.width && (q.left < -1 || q.right > W + 1 || (!rola && (q.top < -k || q.bottom > H + k)))) r.push(`${nome(e)}: texto cortado (${[q.left, q.top, q.right, q.bottom].map(Math.round)})`); }
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const [a, p] = T[i], [b, q] = T[j]; if (a.contains(b) || b.contains(a)) continue; if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 4 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6) r.push(`${nome(a)} e ${nome(b)}: texto em cima de texto`); }
  const tela = window.cena?.motor?.renderer.domElement; if (tela) { // texto pintado antes da cena some atrás dela
    const tudo = document.head.appendChild(document.createElement('style')); tudo.textContent = '* { pointer-events: auto !important; }';
    for (const [e, q] of T) { const x = (Math.max(q.left, 0) + Math.min(q.right, W)) / 2, y = (Math.max(q.top, 0) + Math.min(q.bottom, H)) / 2; if (x > 0 && x < W && y > 0 && y < H && document.elementFromPoint(x, y) === tela) r.push(`${nome(e)}: escondido atrás da cena (falta z-index, ou o canvas vem depois no HTML)`); } tudo.remove();
  }
  if (document.documentElement.scrollWidth > W + 1) r.push('a página rola para o lado');
  return [...new Set(r)];
});

(async () => {
  const s = await servir(pasta), nav = await navegador(), fotos = []; let falhas = 0;
  try {
    for (const tela of String(o.telas).split(',')) {
      if (!TELAS[tela]) throw new Error(`tela desconhecida: ${tela} (use ${Object.keys(TELAS)})`);
      const { page, erros, temCena, ctx } = await abrir(nav, s.url + pagina, { tela, nivel: o.nivel === undefined ? null : +o.nivel, escala: +o.escala });
      if (!temCena) erros.push('window.cena não ficou pronta (erro na montagem, ou a página não usa pecas/motor.js)');
      const nomes = !temCena ? ['pagina'] : o.vistas ? String(o.vistas).split(',') : await page.evaluate(() => Object.keys(cena.vistas)), lista = nomes.length ? nomes : ['inicio'];
      console.log(`\n== ${tela} ${TELAS[tela].viewport.width}x${TELAS[tela].viewport.height}`);
      for (const v of lista) {
        if (temCena) {
          const ok = await page.evaluate(async ([v, n]) => { if (v !== 'inicio' && !cena.vistas[v]) return `não existe a vista "${v}"; há: ${Object.keys(cena.vistas)}`; cena.vistas[v]?.(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); /* o evento de rolagem chega um quadro depois */ for (let i = 0; i < 24; i++) cena.quadro(1 / 30); cena.passo(n); for (let i = 0; i < 3; i++) cena.desenhar(); return ''; }, [v, +o.passos]); await page.evaluate(() => { for (const a of document.getAnimations()) try { a.finish(); } catch { /* animação sem fim */ } }); // transições de CSS já no lugar final
          if (ok) { erros.push(ok); continue; }
        }
        const arq = path.join(saida, `${tela}-${v}.png`), png = await page.screenshot({ path: arq }); fotos.push([arq, `${tela} · ${v}`]);
        const cor = await MEDIR(page, png), custo = temCena ? await page.evaluate(() => cena.medir()) : {}, alerta = [];
        if (cor.estourado > 3) alerta.push('ESTOURADO'); if (cor.media < .18) alerta.push('ESCURO'); if (cor.media > .68) alerta.push('LAVADO'); if (cor.p95 - cor.p5 < .3) alerta.push('SEM CONTRASTE');
        console.log(`${v.padEnd(12)} luz ${cor.media} (${cor.p5}–${cor.p95}) estouro ${cor.estourado}% preto ${cor.preto}% cor ${cor.saturacao}` + (temCena ? ` | ${custo.nivel} ${custo.chamadas} chamadas ${Math.round(custo.triangulos / 1000)} mil tri ${custo.resolucao}` : '') + (alerta.length ? '  <- ' + alerta.join(', ') : ''));
        for (const t of await TELA(page)) { console.log('   tela: ' + t); falhas++; }
      }
      if (temCena) { const m = await page.evaluate(() => cena.medir()); console.log(`total: ${m.programas} programas, ${m.texturas} texturas, ${m.geometrias} geometrias, ${m.memoriaMB} MB de memória JS`); }
      for (const e of erros) console.log('ERRO ' + e); falhas += erros.length; await ctx.close();
    }
    if (fotos.length > 1) { // todas numa imagem só
      const p = await nav.newPage({ viewport: { width: 1640, height: 340 } }), alto = a => ({ mesa: 295, celular: 620, deitado: 246, pequeno: 220, reel: 620 })[path.basename(a).split('-')[0]];
      await p.setContent(`<style>body{margin:0;background:#222;color:#fff;font:15px sans-serif;display:flex;flex-wrap:wrap;align-content:flex-start;gap:8px;padding:8px}figure{margin:0}img{display:block}</style>` + fotos.map(([a, n]) => `<figure><img style="height:${alto(a)}px" src="data:image/png;base64,${fs.readFileSync(a).toString('base64')}">${n}</figure>`).join(''));
      await p.waitForTimeout(200); await p.screenshot({ path: path.join(saida, 'folha.png'), fullPage: true }); console.log('\nolhe: ' + path.join(saida, 'folha.png'));
    } else if (fotos.length) console.log('\nolhe: ' + fotos[0][0]);
  } finally { await nav.close(); s.fechar(); }
  console.log(falhas ? `${falhas} problema(s)` : 'nenhum erro'); process.exitCode = falhas ? 1 : 0;
})().catch(e => { console.error(e.message); process.exit(2); });
