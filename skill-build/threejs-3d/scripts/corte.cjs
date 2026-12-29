#!/usr/bin/env node
/* Prova que a economia não muda a imagem: fotografa cada vista com e sem os cortes (campo de visão, morro na frente) e compara pixel a pixel.
   node corte.cjs PASTA [pagina.html] [--vistas a,b] [--detalhe] [--saida DIR]     --detalhe desliga também a troca de nível de detalhe */
const fs = require('fs'), path = require('path'), { servir, navegador, abrir, opcoes } = require('./navegador.cjs');
const o = opcoes({ nivel: 1 }), saida = path.resolve(o.saida ?? path.join(require('os').tmpdir(), 'corte')); fs.mkdirSync(saida, { recursive: true });
(async () => {
  const s = await servir(o._[0] ?? '.'), nav = await navegador(); let ruim = 0;
  try {
    const { page, erros, temCena } = await abrir(nav, s.url + (o._[1] ?? 'index.html'), { tela: 'mesa', nivel: +o.nivel }); if (!temCena) throw new Error('window.cena não ficou pronta: ' + erros.join(' | '));
    for (const v of o.vistas ? String(o.vistas).split(',') : await page.evaluate(() => Object.keys(cena.vistas))) {
      const foto = async ligado => { const m = await page.evaluate(([l, d]) => { cena.motor.corte = l; cena.motor.detalhe = l || !d; for (let i = 0; i < 40; i++) cena.quadro(0); for (let i = 0; i < 3; i++) cena.desenhar(0); return cena.medir(); }, [ligado, !!o.detalhe]); return [await page.screenshot(), m]; };
      await page.evaluate(v => { cena.vistas[v](); cena.passo(2); for (let i = 0; i < 12; i++) cena.quadro(1 / 30); const t = cena.motor.renderer.domElement; for (const e of document.body.children) if (!e.contains(t)) e.style.visibility = 'hidden'; }, v); // sem a interface: ela tem animação própria
      const [a, ma] = await foto(true), [b, mb] = await foto(false); await page.evaluate(() => { cena.motor.corte = cena.motor.detalhe = true; });
      const dif = await page.evaluate(async par => {
        const px = async t => { const i = new Image(); i.src = 'data:image/png;base64,' + t; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
        const [A, B] = await Promise.all(par.map(px)); let n = 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
        for (let i = 0; i < A.data.length; i += 4) if (Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2])) > 10) { n++; const p = i / 4, x = p % A.width, y = p / A.width | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        return { pct: n / (A.width * A.height) * 100, area: n ? [x0, y0, x1, y1] : null };
      }, [a.toString('base64'), b.toString('base64')]);
      const mal = dif.pct > (o.detalhe ? 2 : .03); if (mal) { ruim++; fs.writeFileSync(path.join(saida, v + '-com.png'), a); fs.writeFileSync(path.join(saida, v + '-sem.png'), b); }
      console.log(`${v.padEnd(12)} ${dif.pct.toFixed(3)}% diferente${dif.area && mal ? ` em ${dif.area}` : ''} | com ${ma.chamadas} chamadas ${Math.round(ma.triangulos / 1000)} mil tri, sem ${mb.chamadas} e ${Math.round(mb.triangulos / 1000)} mil${mal ? '  <- algo que aparece foi cortado (fotos em ' + saida + ')' : ''}`);
    }
    if (erros.length) { ruim++; console.log('ERRO ' + erros.join('\nERRO ')); }
  } finally { await nav.close(); s.fechar(); }
  console.log(ruim ? 'reprovado' : 'passou'); process.exitCode = ruim ? 1 : 0;
})().catch(e => { console.error(e.message); process.exit(2); });
