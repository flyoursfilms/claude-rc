#!/usr/bin/env node
/* Testa o toque de verdade, com dois dedos: um guia, o outro aperta cada botão; depois o sistema cancela o toque.
   node toque.cjs PASTA [pagina.html] [--telas celular,deitado]
   Sem pecas/controles.js (produto num site), confere o par que costuma brigar: arrastar de lado gira, arrastar para cima rola a página.
   Canvas com pointer-events: none (cena guiada pela rolagem): confere que rolar mexe na cena.
   Clique de mouse não prova nada disto: é aqui que aparece o botão que gruda e a página que trava. */
const { servir, navegador, abrir, opcoes, TELAS } = require('./navegador.cjs');
const o = opcoes({ telas: 'celular,deitado' });

(async () => {
  const s = await servir(o._[0] ?? '.'), nav = await navegador(); let ruim = 0; const diz = (ok, t) => { if (!ok) ruim++; console.log(`${ok ? 'certo ' : 'FALHA '} ${t}`); };
  try {
    for (const tela of String(o.telas).split(',')) {
      const { page, ctx, erros, temCena } = await abrir(nav, s.url + (o._[1] ?? 'index.html'), { tela, nivel: 0 }), { width: W, height: H } = TELAS[tela].viewport; console.log(`\n== ${tela} ${W}x${H}`);
      if (!temCena) { diz(false, 'a cena não abriu'); continue; }
      const cdp = await ctx.newCDPSession(page), dedos = new Map(), manda = (type, L = dedos) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...L].map(([id, [x, y]]) => ({ id, x, y })) });
      const poe = async (id, x, y) => { const novo = !dedos.has(id); dedos.set(id, [x, y]); await manda(novo ? 'touchStart' : 'touchMove'); }, tira = async id => { await manda('touchEnd', [[id, dedos.get(id)]]); dedos.delete(id); }; // para soltar um só, o Chromium quer o dedo que sai
      const le = (n = 24) => page.evaluate(n => { cena.passo(n); cena.desenhar(1 / 30); const c = cena.controles; return { x: +c.x.toFixed(2), y: +c.y.toFixed(2), modo: cena.estado().modo, pausado: cena.motor.pausado, rolou: scrollX || scrollY || visualViewport.scale !== 1 }; }, n);
      const botoes = q => page.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map(e => { const r = e.getBoundingClientRect(); return { acao: e.dataset.acao, nome: e.textContent.trim() || e.ariaLabel, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), q);
      if (!await page.evaluate(() => !!cena.controles)) {
        const c = await page.evaluate(() => { const g = cena.motor.renderer.domElement, r = g.getBoundingClientRect(); return [r.left + r.width / 2, Math.min(innerHeight - 60, r.top + r.height * .5), document.documentElement.scrollHeight > innerHeight + 1, getComputedStyle(g).pointerEvents === 'none']; }), est = () => page.evaluate(() => { cena.passo(2); for (let i = 0; i < 8; i++) cena.desenhar(1 / 30); return JSON.stringify(cena.estado()); });
        const e0 = await est(); if (!c[3]) { await poe(1, c[0] - 50, c[1]); for (let i = 1; i <= 8; i++) await poe(1, c[0] - 50 + i * 13, c[1] + i); const e1 = await est(); await tira(1); diz(e0 !== e1, `arrastar de lado mexe na cena (${e0} -> ${e1})`); }
        await poe(1, c[0], c[1] + 40); for (let i = 1; i <= 10; i++) { await poe(1, c[0], c[1] + 40 - i * 20); await page.waitForTimeout(16); } await tira(1); await page.waitForTimeout(400); const y = await page.evaluate(() => scrollY); diz(c[2] ? y > 60 : y === 0, c[2] ? `arrastar para cima, com o dedo na cena, rola a página (${Math.round(y)} px)` : 'a página não rola'); if (c[3]) { const e2 = await est(); diz(e2 !== e0, `a rolagem mexe na cena (${e0} -> ${e2})`); } for (const e of erros) diz(false, e); await ctx.close(); continue;
      }
      const antes = await le(1), [b] = await botoes('button:not([data-acao])');
      if (b) { await poe(9, b.x, b.y); await tira(9); await page.waitForTimeout(60); } const abriu = await le(2); diz(b && abriu.modo !== antes.modo, `tocar em "${b?.nome}" começa (${antes.modo} -> ${abriu.modo})`); if (abriu.modo === antes.modo) await page.evaluate(() => cena.comecar?.());
      const x0 = W * .3, y0 = H * .62; await poe(1, x0, y0); for (let i = 1; i <= 5; i++) await poe(1, x0 + i * 12, y0); let r = await le(); diz(r.x > .5, `arrastar para a direita guia (x = ${r.x})`);
      for (let i = 1; i <= 5; i++) await poe(1, x0, y0 - i * 12); r = await le(); diz(r.y > .5 && Math.abs(r.x) < .3, `arrastar para cima (y = ${r.y}, x = ${r.x})`);
      for (let i = 1; i <= 5; i++) await poe(1, x0 - i * 12, y0);
      for (const a of (await botoes('[data-acao]')).filter(a => a.acao !== 'pausa')) {
        await poe(2, a.x, a.y); r = await le(4); const p = await page.evaluate(a => cena.controles.apertado(a), a.acao); diz(p && r.x < -.5, `"${a.nome}" com o segundo dedo, sem perder a direção (apertado ${p}, x = ${r.x})`);
        await tira(2); r = await le(4); diz(!await page.evaluate(a => cena.controles.apertado(a), a.acao) && r.x < -.5, `soltou "${a.nome}" e a direção continua (x = ${r.x})`);
      }
      await manda('touchCancel', []); dedos.clear(); r = await le(40); diz(Math.abs(r.x) < .05 && Math.abs(r.y) < .05, `toque cancelado pelo sistema solta tudo (x = ${r.x}, y = ${r.y})`);
      await poe(3, W * .5, H * .75); for (let i = 1; i <= 8; i++) await poe(3, W * .5, H * (.75 - i * .07)); await tira(3); r = await le(2); diz(!r.rolou, 'a página não rola nem dá zoom');
      const pausa = (await botoes('[data-acao=pausa]'))[0]; if (pausa) { await poe(4, pausa.x, pausa.y); await tira(4); r = await le(2); diz(r.pausado, 'o botão de pausa pausa'); }
      for (const e of erros) diz(false, e); await ctx.close();
    }
  } finally { await nav.close(); s.fechar(); }
  console.log(ruim ? `\n${ruim} problema(s)` : '\ntoque certo'); process.exitCode = ruim ? 1 : 0;
})().catch(e => { console.error(e.message); process.exit(2); });
