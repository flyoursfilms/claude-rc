#!/usr/bin/env node
/* Grava a cena em MP4, quadro a quadro: a qualidade não depende da velocidade da máquina.
   node gravar.cjs PASTA pagina.html SAIDA.mp4 [--segundos 6] [--fps 30] [--largura 1080] [--altura 1920] [--borrao 4] [--partes 3] [--nivel 2]
                   [--som arquivo.mp3|nao] [--robo] [--inicio 20] [--html]
   --borrao N  soma N instantes por quadro (obturador de 180 graus): desfoque de movimento de verdade. 1 = desligado, para prévia rápida
   --partes N  divide o vídeo em N navegadores ao mesmo tempo      --html  grava a página inteira (textos em HTML também), sem borrão
   --som       sem a opção, entra o som da própria cena (pecas/som.js), no tempo certo; arquivo = usa o seu; nao = mudo
   --robo      liga o piloto do jogo (cena.robo): vídeo de jogo sem ninguém jogando      --inicio N  começa a gravar no segundo N da cena */
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, execFileSync } = require('child_process'), { once } = require('events'), { TELAS, servir, navegador, abrir, opcoes } = require('./navegador.cjs');
const o = opcoes({ fps: 30, largura: 1080, altura: 1920, borrao: 4, partes: 3, nivel: 2, inicio: 0 }), [pasta, pagina, saida] = o._; if (!saida) { console.error('uso: node gravar.cjs PASTA pagina.html SAIDA.mp4 [--segundos 6] [--borrao 4]'); process.exit(2); }
const fps = +o.fps, N = o.html ? 1 : Math.max(1, +o.borrao), T = fs.mkdtempSync(path.join(os.tmpdir(), 'gravar-')); TELAS.video = { viewport: { width: +o.largura, height: +o.altura } };

async function trecho(url, de, ate, arq, conta) {
  const nav = await navegador();
  try {
    const { page, erros, temCena } = await abrir(nav, url, { tela: 'video', nivel: +o.nivel }); if (!temCena) throw new Error('window.cena não ficou pronta: ' + erros.join(' | '));
    await page.evaluate(({ de, fps, N, robo }) => {
      cena.motor.tempo = 0; cena.comecar?.(); if (robo) cena.robo(true); const g = cena.motor.renderer.domElement, c = document.createElement('canvas'); c.width = g.width; c.height = g.height; const x = c.getContext('2d', { willReadFrequently: N > 1 }), sub = 1 / (fps * 2 * N);
      for (let i = 0; i < de; i++) { cena.passo(2 * N, sub); cena.quadro(1 / fps); } // pula até o começo do trecho sem desenhar
      const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255 <= .04045 ? i / 255 / 12.92 : ((i / 255 + .055) / 1.055) ** 2.4)), volta = Uint8ClampedArray.from({ length: 4097 }, (_, i) => { const v = i / 4096; return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055); });
      window.__quadro = () => {
        if (N === 1) { cena.desenhar(1 / fps); x.drawImage(g, 0, 0); cena.passo(2, sub); }
        else {
          const soma = new Float32Array(c.width * c.height * 3); let im; // a soma é feita em luz, não em cor de tela: o rastro de uma lâmpada continua claro
          for (let j = 0; j < N; j++) { cena.desenhar(sub); cena.passo(1, sub); x.drawImage(g, 0, 0); im = x.getImageData(0, 0, c.width, c.height); const d = im.data; for (let i = 0, k = 0; i < d.length; i += 4) { soma[k++] += linear[d[i]]; soma[k++] += linear[d[i + 1]]; soma[k++] += linear[d[i + 2]]; } }
          const d = im.data; for (let i = 0, k = 0; i < d.length; i += 4) { d[i] = volta[soma[k++] / N * 4096 + .5 | 0]; d[i + 1] = volta[soma[k++] / N * 4096 + .5 | 0]; d[i + 2] = volta[soma[k++] / N * 4096 + .5 | 0]; } x.putImageData(im, 0, 0); cena.passo(N, sub); cena.quadro(1 / fps - N * sub);
        }
        return c.toDataURL('image/jpeg', 1).slice(23);
      };
    }, { de, fps, N, robo: !!o.robo });
    const f = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', arq], { stdio: ['pipe', 'inherit', 'inherit'] }), fim = once(f, 'close');
    for (let i = de; i < ate; i++) { const b = o.html ? (await page.evaluate(fps => { cena.desenhar(1 / fps); cena.passo(1, 1 / fps); }, fps), await page.screenshot({ type: 'jpeg', quality: 100 })) : Buffer.from(await page.evaluate(() => window.__quadro()), 'base64'); if (!f.stdin.write(b)) await once(f.stdin, 'drain'); conta(); }
    f.stdin.end(); const [codigo] = await fim; if (codigo) throw new Error('o ffmpeg falhou'); if (erros.length) console.log('\nERRO na página: ' + erros.join('\n'));
  } finally { await nav.close(); }
}
/* O som da cena: roda tudo sem desenhar, com os mesmos passos do vídeo, e guarda num WAV. Devolve false se a cena não tem som. */
async function ouvir(url, total, arq) {
  const nav = await navegador();
  try {
    const { page, temCena } = await abrir(nav, url, { tela: 'pequeno', nivel: 0 }); if (!temCena) return false;
    const b64 = await page.evaluate(async ({ total, fps, N, robo }) => {
      if (!cena.som) return ''; cena.motor.tempo = 0; const entrega = cena.som.capturar(total / fps, () => cena.motor.tempo); cena.comecar?.(); if (robo) cena.robo(true);
      for (let i = 0; i < total; i++) { cena.passo(2 * N, 1 / (fps * 2 * N)); cena.quadro(1 / fps); }
      const b = await entrega(), E = b.getChannelData(0), D = b.getChannelData(1); let pico = 0; for (let i = 0; i < E.length; i++) pico = Math.max(pico, Math.abs(E[i]), Math.abs(D[i])); if (pico < 1e-4) return '';
      const v = new DataView(new ArrayBuffer(44 + E.length * 4)), t = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0))); t(0, 'RIFF'); v.setUint32(4, 36 + E.length * 4, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, 48000, true); v.setUint32(28, 192000, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, E.length * 4, true);
      const k = .85 / pico * 32767; for (let i = 0; i < E.length; i++) { v.setInt16(44 + i * 4, E[i] * k, true); v.setInt16(46 + i * 4, D[i] * k, true); } // o ponto mais alto fica sempre em -1,4 dB
      return new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(new Blob([v])); });
    }, { total, fps, N, robo: !!o.robo });
    if (b64) fs.writeFileSync(arq, Buffer.from(b64, 'base64')); return !!b64;
  } finally { await nav.close(); }
}
(async () => {
  const s = await servir(pasta), url = s.url + pagina, inicio = Date.now(); let segundos = +o.segundos;
  try {
    if (!segundos) { const nav = await navegador(), { page } = await abrir(nav, url, { tela: 'pequeno' }); segundos = await page.evaluate(() => window.cena?.duracao ?? 6); await nav.close(); }
    const total = Math.round(segundos * fps), pula = Math.round(+o.inicio * fps), partes = Math.min(+o.partes, Math.ceil(total / 10)), arqs = Array.from({ length: partes }, (_, i) => path.join(T, `${i}.mp4`)); let feitos = 0, dito = 0, t0 = 0, f0 = 0; // o tempo que falta é contado a partir dos primeiros quadros: abrir a cena não entra na conta
    const conta = () => { feitos++; const g = Date.now(); if (feitos === partes) { t0 = dito = g; f0 = feitos; } if (feitos >= partes * 3 && g - dito > 10000) { dito = g; console.log(`${feitos}/${total} quadros, faltam uns ${Math.round((g - t0) / (feitos - f0) * (total - feitos) / 1000)} s`); } };
    await Promise.all(arqs.map((a, i) => trecho(url, pula + Math.round(total * i / partes), pula + Math.round(total * (i + 1) / partes), a, conta)));
    let som = null; if (o.som && o.som !== 'nao') { if (!fs.existsSync(o.som)) throw new Error('não achei o som: ' + o.som); som = [o.som]; } else if (o.som !== 'nao' && await ouvir(url, pula + total, path.join(T, 'cena.wav'))) som = [path.join(T, 'cena.wav'), pula / fps];
    fs.writeFileSync(path.join(T, 'lista.txt'), arqs.map(a => `file '${a}'`).join('\n'));
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(T, 'lista.txt'), ...(som ? [...(som[1] ? ['-ss', String(som[1])] : []), '-i', som[0], '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-t', String(segundos)] : []), '-c:v', 'copy', '-movflags', '+faststart', saida], { stdio: 'inherit' });
    const tira = saida.replace(/\.\w+$/, '') + '-tira.jpg'; execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', saida, '-vf', `fps=${8 / segundos},scale=240:-2,tile=8x1`, '-frames:v', '1', '-q:v', '3', tira]);
    console.log(`${saida}: ${segundos} s, ${o.largura}x${o.altura}, ${fps} fps, ${(fs.statSync(saida).size / 1048576).toFixed(1)} MB, som ${!som ? 'nenhum' : o.som ? 'do arquivo' : 'da cena'}, feito em ${Math.round((Date.now() - inicio) / 1000)} s\nolhe: ${tira}`);
  } finally { s.fechar(); fs.rmSync(T, { recursive: true, force: true }); }
})().catch(e => { console.error(e.message); process.exit(1); });
