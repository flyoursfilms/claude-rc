// "Ainda estava longe" (Lucas 15:17-20): colagem de takes, cada um com um traço. Legenda pequena no centro, como na referência.
import { W, H, canvas, seg, mole, solta, mix, lim } from './base.js';
import { iniciar, revelar } from './palco.js';
import { TAKES } from './takes.js';
import pal from '../palavras.json';
const FIM = 48.4, DUR = 51, LIMAO = '#c6ea00', CREME = '#f7efdf';
const falas = [
  ['Tu já ensaiou'], ['um pedido'], ['de *desculpa'], ['pra Deus?'], ['Tu sente falta'], ['de *orar,'], ['mas tem'], ['*vergonha.'], ['Quer *voltar,'], ['mas acha que'], ['*demorou demais.'], ['Aí promete:'], ['quando eu *melhorar,'], ['eu volto.'],
  ['Um *filho'], ['também pensou assim.'], ['Gastou *tudo,'], ['perdeu *tudo,'], ['e voltou ensaiando'], ['o que ia'], ['*dizer.'], ['Só que a'], ['*Bíblia diz que,'], ['quando ele ainda', 'Lucas 15:20'], ['estava *longe,', 'Lucas 15:20'], ['o pai *viu.', 'Lucas 15:20'], ['E *correu.', 'Lucas 15:20'],
  ['Ele não esperou'], ['o filho se'], ['*limpar.'], ['*Abraçou sujo mesmo.'], ['Tu não precisa'], ['melhorar pra *voltar.'], ['Tu *volta,'], ['e Ele te'], ['*recebe.'], ['*Volta pra *casa.'],
];
let i = 0; const PHR = falas.map(([txt, ref]) => { const words = txt.split(' ').map((w) => { const p = pal[i++]; const l = w.replace('*', ''); if (p.text !== l) throw new Error(`legenda fora do áudio: ${l} / ${p.text}`); return { w: l, hi: w[0] === '*', t0: p.start, t1: p.end }; }); return { t0: words[0].t0, t1: words.at(-1).t1, ref, words }; });
if (i !== pal.length) throw new Error('sobraram palavras'); PHR.forEach((p, k) => { p.fim = Math.min(p.t1 + .45, PHR[k + 1]?.t0 ?? 99); });
const cache = new Map(), quadro = (k, t) => { if (!cache.has(k)) { if (cache.size > 3) { const v = cache.keys().next().value; cache.get(v)[0].scene.traverse((o) => { o.geometry?.dispose(); }); cache.delete(v); } cache.set(k, TAKES[k].f()); } const T = TAKES[k], fim = TAKES[k + 1]?.t ?? FIM, em2 = ['tinta', 'pintura', 'anime'].includes(T.o.estilo), s0 = t - T.t, s = em2 ? Math.floor(s0 * 15 + .001) / 15 : s0, [C, f] = cache.get(k); f(lim(s / (fim - T.t)), s); return revelar(C, ...T.tam, s, T.o); };
const arred = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const marca = (g, y, a, claro) => { g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = claro ? '#1c120a' : CREME; g.font = '800 21px "Inter Tight"'; g.letterSpacing = '5px'; if (!claro) { g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8; } g.fillText('O BAIANO CRISTÃO™', W / 2 + 2, y); g.restore(); };
function legenda(g, t, claro) {
  const p = PHR.find((q) => t >= q.t0 - .04 && t < q.fim); if (!p) return; const forte = /^(vergonha|correu|Volta|longe)/.test(p.words.find((w) => w.hi)?.w || ''), tam = forte ? 92 : 62; g.save(); g.font = `${forte ? 800 : 600} ${tam}px "Inter Tight"`; g.letterSpacing = '-1.5px'; g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 18; g.shadowOffsetY = 3;
  const e = g.measureText(' ').width, L = p.words.map((w) => g.measureText(w.w).width), tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1); let x = (W - tot) / 2; const y = 1165;
  p.words.forEach((w, k) => { const a = solta(seg(t, w.t0 - .04, w.t0 + .16)); g.globalAlpha = a; if (claro === 2) { g.shadowColor = 'rgba(243,234,212,.95)'; g.shadowOffsetY = 0; } g.fillStyle = claro === 2 ? (w.hi ? '#b8321c' : '#1c120a') : w.hi ? LIMAO : '#fff'; for (let n = 0; n < 2; n++) g.fillText(w.w, x, y + 12 * (1 - a)); x += L[k] + e; });
  if (p.ref) { g.globalAlpha = .9 * seg(t, p.t0, p.t0 + .2); g.font = '600 28px "Inter Tight"'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillStyle = CREME; g.fillText(p.ref, W / 2, y + 50); } g.restore();
}
function draw(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#060605'; g.fillRect(0, 0, W, H);
  if (t < FIM) {
    let k = TAKES.length - 1; while (TAKES[k].t > t + 1e-6) k--; const T = TAKES[k], [w, h] = T.tam, c = quadro(k, t), s = t - T.t, cheio = h === H;
    if (cheio) { const z = 1 + .035 * (1 - solta(seg(s, 0, .3))); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(c, -W / 2, -H / 2); g.restore(); }
    else { const z = mix(.93, 1, solta(seg(s, 0, .28))) + .012 * s, x = (W - w) / 2, y = 960 - h / 2; g.save(); g.translate(W / 2, 960); g.scale(z, z); g.translate(-W / 2, -960); arred(g, x, y, w, h, 34); g.clip(); g.drawImage(c, x, y); if (T.o.claro !== 2) { const q = g.createLinearGradient(0, y + h - 270, 0, y + h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = q; g.fillRect(x, y, w, h); } g.restore(); }
    legenda(g, t, T.o.claro); marca(g, cheio ? 1600 : 1262, .85 * seg(t, .3, 1), T.o.claro === 2);
    const fl = 1 - seg(s, 0, .1); if (k && fl > 0) { g.globalAlpha = .16 * fl; g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } const f = seg(t, FIM - .9, FIM); if (f) { g.globalAlpha = f; g.fillStyle = '#ffcf8a'; g.globalCompositeOperation = 'soft-light'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = mole(f); g.fillStyle = '#060605'; g.fillRect(0, 0, W, H); }
    if (t < .35) { g.globalAlpha = .55 * (1 - t / .35); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
  } else {
    const a = mole(seg(t, FIM, FIM + .6)), s = t - FIM; const q = g.createRadialGradient(W / 2, 1230, 10, W / 2, 1230, 560); q.addColorStop(0, `rgba(240,130,40,${.42 * a * (1 + .06 * Math.sin(s * 9))})`); q.addColorStop(1, 'rgba(240,130,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.globalAlpha = a; g.letterSpacing = '-2px'; g.font = '900 104px "Inter Tight"'; g.fillStyle = LIMAO; g.fillText('O BAIANO', W / 2, 900 - 14 * (1 - a)); g.fillStyle = CREME; g.fillText('CRISTÃO', W / 2 - 10, 1000 + 14 * (1 - a)); g.font = '800 26px "Inter Tight"'; g.fillText('™', W / 2 + 232, 945); g.globalAlpha = mole(seg(s, .5, 1)); g.letterSpacing = '0px'; g.font = '600 40px "Inter Tight"'; g.fillStyle = CREME; g.fillText('Lucas 15:17-20', W / 2, 1090);
  }
  g.restore();
}
function capa(g) {
  g.save(); const c = quadro(20, TAKES[20].t + 1.9); g.drawImage(c, 0, 0); let q = g.createLinearGradient(0, 0, 0, 900); q.addColorStop(0, 'rgba(6,6,5,.75)'); q.addColorStop(.6, 'rgba(6,6,5,.45)'); q.addColorStop(1, 'rgba(6,6,5,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 900);
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 24; g.letterSpacing = '-3px'; g.font = '900 122px "Inter Tight"'; g.fillStyle = CREME; g.fillText('Tem vergonha', W / 2, 440); g.fillText('de voltar', W / 2, 562); g.fillStyle = LIMAO; g.font = '900 176px "Inter Tight"'; g.fillText('pra Deus?', W / 2, 736); g.shadowBlur = 0; marca(g, 1600, 1); g.restore();
}
export default { dur: DUR, fimFalas: PHR.at(-1).t1, PHR, BLOCOS: PHR, cenas: TAKES, init: async () => { iniciar(); }, draw, capas: { reels: capa } };
