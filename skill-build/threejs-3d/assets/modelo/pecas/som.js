/* Som sem arquivos: tudo gerado na hora. O navegador só libera áudio depois do primeiro toque ou tecla.
   Num vídeo, scripts/gravar.cjs roda a cena sem desenhar e guarda estes mesmos sons, no tempo certo: chame-os em passo() ou quadro() e o áudio sai pronto. */
export function criarSom({ volume = .5 } = {}) {
  let ctx, saida, ruido, relogio = null, continuos = {}; const agora = () => relogio ? relogio() : ctx.currentTime;
  const som = { mudo: false, ligar, capturar, nota, estalo, continuo, silenciar(v) { som.mudo = v; if (saida) saida.gain.setTargetAtTime(v ? 0 : volume, agora(), .05); } };
  queueMicrotask(() => { if (window.cena) window.cena.som = som; });
  function ligar() {
    if (relogio) return; if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (A) montar(new A());
  }
  /* só gravar.cjs usa: em vez de tocar, anota tudo na hora da cena; a função devolvida entrega o áudio pronto */
  function capturar(segundos, hora) { relogio = hora; continuos = {}; montar(new OfflineAudioContext(2, Math.ceil(segundos * 48000), 48000)); return () => ctx.startRendering(); }
  function montar(c) {
    ctx = c; saida = ctx.createGain(); saida.gain.value = som.mudo ? 0 : volume;
    const limite = ctx.createDynamicsCompressor(); saida.connect(limite).connect(ctx.destination);
    ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = ruido.getChannelData(0); let b = 0;
    let s = 7;
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; b = b * .96 + (s / 1073741823.5 - 1) * .08; d[i] = b * 3; }
  }
  addEventListener('pointerdown', ligar); addEventListener('keydown', ligar);
  document.addEventListener('visibilitychange', () => { if (ctx && !relogio) document.hidden ? ctx.suspend() : ctx.resume(); });
  /* nota de sino/teclado: frequência em Hz */
  function nota(f = 440, { dura = .5, forca = .3, tipo = 'sine', atraso = 0, desliza = 1 } = {}) {
    if (!ctx) return; const t = agora() + atraso, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * desliza, t + dura); o2.frequency.value = f * 2.01;
    const g2 = ctx.createGain(); g2.gain.value = .25; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(forca, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dura);
    o.connect(g); o2.connect(g2).connect(g); g.connect(saida); o.start(t); o2.start(t); o.stop(t + dura + .05); o2.stop(t + dura + .05);
  }
  /* batida, passo, explosão: ruído filtrado que cai */
  function estalo({ grave = 900, dura = .25, forca = .5 } = {}) {
    if (!ctx) return; const t = agora(), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = 'lowpass'; f.frequency.setValueAtTime(grave, t); f.frequency.exponentialRampToValueAtTime(60, t + dura);
    g.gain.setValueAtTime(forca, t); g.gain.exponentialRampToValueAtTime(.001, t + dura); s.connect(f).connect(g).connect(saida); s.start(t, t * 7.3 % 1.5); s.stop(t + dura + .05);
  }
  /* som que fica (vento, motor): chame a cada quadro com o volume e o tom do momento */
  function continuo(nome, { forca = 0, tom = 400, onda = null } = {}) {
    if (!ctx) return; const t = agora(); let c = continuos[nome];
    if (!c) {
      const s = onda ? ctx.createOscillator() : ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); g.gain.value = 0;
      if (onda) { s.type = onda; f.type = 'lowpass'; } else { s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.Q.value = .7; }
      s.connect(f).connect(g).connect(saida); s.start(t); c = continuos[nome] = { s, f, g, onda };
    }
    c.g.gain.setTargetAtTime(forca, t, .08);
    if (c.onda) { c.s.frequency.setTargetAtTime(tom, t, .04); c.f.frequency.setTargetAtTime(tom * 5, t, .04); } else c.f.frequency.setTargetAtTime(tom, t, .08);
  }
  return som;
}
