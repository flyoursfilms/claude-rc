#!/usr/bin/env node
/* Joga sozinho, muito mais rápido que o tempo real, procurando o que só quebra depois de um tempo:
   exceção, número inválido (NaN), jogo travado e memória que não para de crescer.
   node maratona.cjs PASTA [pagina.html] [--segundos 300] [--semente 1] [--nivel 0] [--limite 55] [--caos]
   Usa cena.robo() se existir; sem ele (ou com --caos), aperta teclas e botões ao acaso.
   Quando cena.estado().modo vira 'fim', chama cena.comecar() e joga outra: dez partidas seguidas acham o que uma não acha. */
const { servir, navegador, abrir, opcoes } = require('./navegador.cjs');
const o = opcoes({ segundos: 300, semente: 1, nivel: 0, limite: 55 });

(async () => {
  const s = await servir(o._[0] ?? '.'), nav = await navegador(), inicio = Date.now(); let ruim = 0; const falha = t => { ruim++; console.log('FALHA ' + t); };
  try {
    const { page, erros, temCena, ctx } = await abrir(nav, s.url + (o._[1] ?? 'index.html'), { tela: 'pequeno', nivel: +o.nivel }); if (!temCena) throw new Error('window.cena não ficou pronta: rode ver.cjs primeiro. ' + erros.join(' | '));
    const cdp = await ctx.newCDPSession(page), pesar = async () => { await cdp.send('HeapProfiler.collectGarbage'); return page.evaluate(() => cena.medir()); };
    await page.evaluate(sem => {
      let a = sem >>> 0; window.__s = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      window.__nan = (v, c = 'estado') => { if (typeof v === 'number') return Number.isFinite(v) ? '' : `${c} = ${v}`; if (v && typeof v === 'object') for (const k in v) { const r = window.__nan(v[k], c + '.' + k); if (r) return r; } return ''; };
      cena.comecar?.();
    }, +o.semente);
    const robo = !o.caos && await page.evaluate(() => typeof cena.robo === 'function' && (cena.robo(true), true)), teclas = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'ShiftLeft', 'KeyW', 'KeyA', 'KeyS', 'KeyD'];
    console.log(robo ? 'piloto: cena.robo()' : 'piloto: teclas ao acaso'); const blocos = Math.ceil(o.segundos / 5); let antes = null, ultimo = '', parado = 0, feito = 0; const partidas = [];
    for (let b = 0; b < blocos && !ruim; b++) {
      if ((Date.now() - inicio) / 1000 > o.limite) { console.log(`parei no limite de ${o.limite} s de relógio`); break; }
      const r = await page.evaluate(({ robo, teclas }) => {
        const fins = [];
        for (let i = 0; i < 10; i++) { // 10 x meio segundo
          if (!robo) for (const code of teclas) if (window.__s() < .3) dispatchEvent(new KeyboardEvent(window.__s() < .55 ? 'keydown' : 'keyup', { code, bubbles: true }));
          cena.passo(30); if (i % 5 === 0) cena.desenhar(1 / 30); const e = cena.estado(), n = window.__nan(e); if (n) return { n, fins };
          if (e.modo === 'fim' && cena.comecar) { fins.push(JSON.stringify(e)); cena.comecar(); }
        }
        return { e: JSON.stringify(cena.estado()), fins };
      }, { robo, teclas });
      feito += 5; partidas.push(...(r.fins ?? [])); if (r.n) falha(`número inválido aos ${feito} s: ${r.n}`); if (erros.length) falha(`aos ${feito} s: ${erros.join('\n      ')}`);
      parado = r.e === ultimo ? parado + 5 : 0; ultimo = r.e ?? ultimo; if (parado >= 30) { console.log(`estado parado desde ${feito - parado} s (fim de jogo ou travamento, confira): ${ultimo}`); break; }
      if (b === 1) antes = await pesar();
    }
    const fim = await pesar(); console.log(`${feito} s de jogo em ${((Date.now() - inicio) / 1000).toFixed(0)} s | ${ultimo}`); console.log(partidas.length ? `partidas terminadas: ${partidas.length}\n  ${partidas.slice(0, 8).join('\n  ')}` : robo ? "nenhuma partida terminou (cena.estado().modo nunca foi 'fim'): se é um jogo com fim, desconfie" : 'nenhuma partida terminou: normal com teclas ao acaso');
    if (antes) {
      console.log(`memória ${antes.memoriaMB} -> ${fim.memoriaMB} MB, geometrias ${antes.geometrias} -> ${fim.geometrias}, texturas ${antes.texturas} -> ${fim.texturas}, programas ${antes.programas} -> ${fim.programas}`);
      if (fim.memoriaMB > antes.memoriaMB * 1.4 + 12) falha('a memória JS cresceu demais: algo é criado e nunca solto'); if (fim.texturas > antes.texturas + 12) falha('texturas acumulando: falta dispose()'); if (fim.programas > antes.programas + 8) falha('programas acumulando: material novo a cada objeto?');
    }
    if (erros.length && !ruim) falha(erros.join('\n      '));
  } finally { await nav.close(); s.fechar(); }
  console.log(ruim ? 'reprovado' : 'passou'); process.exitCode = ruim ? 1 : 0;
})().catch(e => { console.error(e.message); process.exit(2); });
