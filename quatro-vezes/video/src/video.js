// "Quatro vezes" (José do Egito, Gênesis 37 a 41): clipes de IA enviados pelo usuário, com luz, poeira, chuva e legenda por código.
import { W, H, canvas, seg, mole, solta, mix, lim, sorte } from './base.js';
import pal from '../palavras.json';
const FIM = 68.2, DUR = 71, LIMAO = '#c6ea00', CREME = '#f7efdf', N = { c1: 240, q1: 240, c2: 120, c3: 240, c4: 240, c6: 240, c7: 119, c8: 119, c9: 240 };
// t = começo, c = clipe, s = segundo do clipe, v = velocidade, z = aproximação [de, até], p = centro [x, y] de 0 a 1, fx = efeitos
const CENAS = [
  { t: 0, c: 'c1', s: 0, v: .8, z: [1, 1.07], p: [.5, .42], fx: ['poeira'] },
  { t: 2.1, c: 'c1', s: 4.3, v: .6, z: [1.42, 1.3], p: [.45, .8] },
  { t: 4.0, c: 'c1', s: 7.6, v: .55, z: [1.02, 1.08], p: [.5, .4] },
  { t: 6.9, c: 'c2', s: 0, v: .9, z: [1.02, 1.12], p: [.5, .45], fx: ['chuva', 'fosco'] },
  { t: 9.15, c: 'c1', s: 6.0, v: .6, z: [1.25, 1.36], p: [.5, .3] },
  { t: 10.7, c: 'c3', s: 0, v: 1.2, z: [1.02, 1.1], p: [.5, .4] },
  { t: 12.2, c: 'c3', s: 3, v: 1.6, z: [1.5, 1.7], p: [.5, .4], fx: ['apaga'] },
  { t: 15.5, c: 'c4', s: 0, v: 1.35, z: [1, 1], p: [.5, .5], fx: ['raio'] },
  { t: 18.1, c: 'c4', s: 6.8, v: .8, z: [1.12, 1], p: [.5, .5] },
  { t: 20.9, c: 'c7', s: .3, v: .8, z: [1.5, 1.38], p: [.72, .42], fx: ['areia'] },
  { t: 23.3, c: 'c6', s: 7, v: .9, z: [1.1, 1.75], p: [.85, .72], fx: ['mergulho'] },
  { t: 25.2, c: 'poco', s: 0, v: 1, z: [1, 1] },
  { t: 27.0, c: 'c6', s: 0, v: 1, z: [1.35, 1.25], p: [.45, .43], fx: ['areia'] },
  { t: 28.45, c: 'c7', s: 1.6, v: .9, z: [1, 1.06], p: [.5, .5], fx: ['areia'] },
  { t: 30.0, c: 'c8', s: 0, v: .55, z: [1.6, 1.48], p: [1, .42], fx: ['poeira'] },
  { t: 32.7, c: 'c8', s: .3, v: .75, z: [1, 1.05], p: [.5, .4] },
  { t: 35.0, c: 'c8', s: 2.1, v: 1.1, z: [1.05, 1.16], p: [.9, .4] },
  { t: 37.2, c: 'c9', s: 0, v: .9, z: [1.15, 1.03], p: [.4, .5], fx: ['poeira'] },
  { t: 38.7, c: 'c9', s: 2.4, v: 1, z: [1, 1.04], p: [.5, .5], fx: ['poeira'] },
  { t: 41.4, c: 'c9', s: 6.6, v: .45, z: [1.3, 1.42], p: [.95, .4], fx: ['poeira'] },
  { t: 44.9, c: 'c9', s: 9.2, v: .15, z: [1.02, 1.0], p: [.5, .5], fx: ['chama', 'escurece'] },
  { t: 49.0, c: 'c9', s: 8.9, v: .2, z: [1.0, 1.05], p: [.5, .4], fx: ['chama', 'feixe', 'ouro'] },
  { t: 52.0, c: 'c9', s: 8.2, v: .5, z: [1.0, 1.06], p: [.3, .2], fx: ['chama', 'feixe', 'ouro', 'quatro'] },
  { t: 54.4, c: 'c9', s: 9.3, v: .2, z: [1.42, 1.58], p: [.9, .36], fx: ['feixe', 'ouro'] },
  { t: 57.5, c: 'c8', s: 0, v: .4, z: [1.5, 1.4], p: [1, .42], fx: ['feixe', 'ouro'] },
  { t: 59.3, c: 'c1', s: 0, v: .8, z: [1, 1.05], p: [.5, .42], fx: ['amanhece'] },
  { t: 61.7, c: 'c1', s: 4.4, v: .6, z: [1.1, 1.16], p: [.5, .35], fx: ['amanhece'] },
  { t: 63.45, c: 'c1', s: 7.2, v: .55, z: [1.0, 1.1], p: [.5, .4], fx: ['amanhece'] },
];
const falas = [
  ['Tu já fez'], ['*tudo *certo,'], ['e deu'], ['*tudo *errado?'], ['Então me *responde.'], ['Por que quem'], ['te *feriu'], ['dorme em *paz,'], ['e *tu *não?'], ['Por que quem'], ['tu *ajudou'], ['*esqueceu teu nome?'], ['E por que'], ['*Deus, vendo tudo,'], ['ficou *calado?'],
  ['José tinha'], ['*dezessete anos'], ['quando os irmãos'], ['jogaram ele'], ['num *poço.'], ['Ele *implorou.'], ['Eles sentaram'], ['pra *comer.'], ['Foi *vendido.'], ['Foi *fiel,'], ['e acabou *preso'], ['por uma *mentira.'], ['Ajudou um homem'], ['a sair da'], ['*cadeia.'], ['O homem'], ['*esqueceu dele.'], ['*Treze *anos.'],
  ['E sabe o'], ['que *Deus disse'], ['a José nesse'], ['tempo todo?'], ['A Bíblia não'], ['registra uma'], ['*palavra.'], ['Nenhuma *explicação.'], ['Nenhum “aguenta firme”.'], ['Só que, no'], ['capítulo da *prisão,'], ['ela repete'], ['*quatro *vezes'], ['a mesma coisa:'], ['o *Senhor estava', 'Gênesis 39:2'], ['com *José.', 'Gênesis 39:2'],
  ['José não tinha'], ['essa *frase.'], ['*Tu *tem.'], ['Agora me diz:'], ['tu queria uma'], ['*resposta?'], ['Ou queria saber'], ['se *Ele ainda'], ['*tá *aí?'],
];
let i = 0; const PHR = falas.map(([txt, ref]) => { const words = txt.split(' ').map((w) => { const p = pal[i++], l = w.replace('*', ''); if (p.text !== l) throw new Error(`legenda fora do áudio: ${l} / ${p.text}`); return { w: l, hi: w[0] === '*', t0: p.start, t1: p.end }; }); return { t0: words[0].t0, t1: words.at(-1).t1, ref, words }; });
if (i !== pal.length) throw new Error('sobraram palavras'); PHR.forEach((p, k) => { p.fim = Math.min(p.t1 + .5, PHR[k + 1]?.t0 ?? 99); });
// ---------- quadros dos clipes
const img = new Map(); const pega = (c, n) => { const u = `clipes/${c}/${String(n).padStart(4, '0')}.jpg`; if (!img.has(u)) { if (img.size > 24) img.delete(img.keys().next().value); const im = new Image(); im.src = u; img.set(u, im); } return img.get(u); };
const cenaDe = (t) => { let k = CENAS.length - 1; while (CENAS[k].t > t + 1e-6) k--; return k; };
const quadros = (C, s) => { const f = lim((C.s + s * C.v) * 24, 0, N[C.c] - 1), a = Math.floor(f); return [a, Math.min(a + 1, N[C.c] - 1), C.v < .8 ? f - a : 0]; };
const lista = (t) => { if (t >= FIM) return []; const C = CENAS[cenaDe(t)], s = t - C.t; if (C.c === 'poco') return [['c6', 200]]; const [a, b] = quadros(C, s), L = [[C.c, a], [C.c, b]]; if (C.fx?.includes('amanhece')) L.push(['q1', a], ['q1', b]); return L; };
const prep = (t) => Promise.all(lista(t).map(([c, n]) => pega(c, n).decode()));
// ---------- efeitos
const R = sorte(39), PO = [...Array(90)].map(() => [R(), R(), R(.6, 2.6), R(), R(-1, 1)]), CH = [...Array(80)].map(() => [R(), R(), R(.5, 1), R(40, 130)]);
const poeira = (g, t, a, cor = '255,214,150') => PO.forEach(([x, y, r, f, d]) => { const px = ((x + d * .012 * t + 9) % 1) * W, py = ((y - .018 * t * (.5 + f) + 9) % 1) * H; g.fillStyle = `rgba(${cor},${a * (.35 + .65 * Math.abs(Math.sin(t * (.6 + f) + f * 9)))})`; g.beginPath(); g.arc(px, py, r * 1.5, 0, 7); g.fill(); });
const feixe = (g, t, a, x0, x1) => { g.save(); g.globalCompositeOperation = 'screen'; g.filter = 'blur(38px)'; const q = g.createLinearGradient(x0, -100, x1, 1250); q.addColorStop(0, `rgba(255,214,140,${.62 * a})`); q.addColorStop(.6, `rgba(255,180,90,${.26 * a})`); q.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = q; const b = 14 * Math.sin(t * .8); g.beginPath(); g.moveTo(x0 - 70, -120); g.lineTo(x0 + 90, -120); g.lineTo(x1 + 330 + b, 1500); g.lineTo(x1 - 250 + b, 1500); g.fill(); g.restore(); };
const lavar = (g, modo, cor, a) => { g.save(); g.globalCompositeOperation = modo; g.globalAlpha = a; g.fillStyle = cor; g.fillRect(0, 0, W, H); g.restore(); };
const poco = (g, t, s) => {
  g.fillStyle = '#050403'; g.fillRect(0, 0, W, H); const z = 1.16 - .05 * s, cx = W / 2 + 6 * Math.sin(t), cy = 610, r = 205 * (1 - .06 * s);
  g.save(); g.translate(cx, cy); for (let k = 7; k >= 0; k--) { const e = r * (1.02 + k * .5) * z; g.save(); g.rotate(k * .7 + .02 * s); g.beginPath(); g.arc(0, 0, e * 1.5, 0, 7); g.clip(); g.drawImage(pega('c6', 200), 40, 1180, 740, 740, -e * 1.55, -e * 1.55, e * 3.1, e * 3.1); g.fillStyle = `rgba(3,2,2,${lim(.4 + k * .09, 0, .95)})`; g.fillRect(-e * 2, -e * 2, e * 4, e * 4); g.restore(); }
  g.save(); g.beginPath(); for (let k = 0; k < 160; k++) { const a = k / 160 * 6.2832, q = r * (1 + .02 * Math.sin(a * 9 + 1) + .012 * Math.sin(a * 23) + .008 * Math.sin(a * 41)); g.lineTo(q * Math.cos(a), q * Math.sin(a)); } g.closePath(); g.shadowColor = 'rgba(255,226,170,.9)'; g.shadowBlur = 90; g.fillStyle = '#e8cf9c'; g.fill(); g.shadowBlur = 0; g.clip(); g.drawImage(pega('c6', 200), 200, 0, 700, 330, -r * 2, -r * 1.1, r * 4, r * 2.2); g.fillStyle = 'rgba(255,236,196,.3)'; g.fillRect(-r * 2, -r * 2, r * 4, r * 4); g.restore(); g.restore();
  feixe(g, t, .55, cx, cx - 40); poeira(g, t, .55);
};
const efeitos = {
  poeira: (g, t) => poeira(g, t, .28), areia: (g, t) => poeira(g, t * 6, .3, '255,205,140'),
  chuva: (g, t) => { g.save(); CH.forEach(([x, y, f, l]) => { const py = ((y + t * .35 * f) % 1.1) * H, px = x * W + 5 * Math.sin(py / 60 + x * 30); g.strokeStyle = `rgba(190,215,255,${.2 * f})`; g.lineWidth = 2 + 2 * f; g.beginPath(); g.moveTo(px, py - l); g.lineTo(px, py); g.stroke(); g.fillStyle = `rgba(225,238,255,${.42 * f})`; g.beginPath(); g.ellipse(px, py, 3 + 3 * f, 5 + 4 * f, 0, 0, 7); g.fill(); }); g.restore(); lavar(g, 'multiply', '#8f9ab5', .55); },
  apaga: (g, t, s) => lavar(g, 'saturation', '#777', seg(s, .3, 2)) || lavar(g, 'multiply', '#101622', .5 * seg(s, 1.2, 3.2)),
  raio: (g, t, s) => { const a = Math.max(0, 1 - Math.abs(s - 1.15) / .1, .7 * (1 - Math.abs(s - 1.38) / .16)); if (a > 0) lavar(g, 'soft-light', '#cfe2ff', a * .95); },
  mergulho: (g, t, s) => { const a = mole(seg(s, 1.0, 1.9)); g.fillStyle = `rgba(3,2,2,${a})`; g.fillRect(0, 0, W, H); },
  chama: (g) => { const q = g.createRadialGradient(212, 1440, 10, 212, 1440, 190); q.addColorStop(0, 'rgba(255,150,40,.95)'); q.addColorStop(1, 'rgba(255,150,40,0)'); g.save(); g.globalCompositeOperation = 'color'; g.fillStyle = q; g.fillRect(0, 1200, 460, 460); g.restore(); },
  escurece: (g, t, s) => { const a = mole(seg(s, .2, 1.3)); lavar(g, 'multiply', '#050507', a * .9); const f = Math.max(0, 1 - s / .5); if (f) { const q = g.createRadialGradient(200, 1450, 5, 200, 1450, 500); q.addColorStop(0, `rgba(255,170,70,${.35 * f})`); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } },
  ouro: (g, t) => { const a = t < 49.1 ? 0 : mole(seg(t, 49.1, 51.4)); lavar(g, 'multiply', '#050507', .9 * (1 - a)); lavar(g, 'soft-light', '#ffc070', .55 * a); lavar(g, 'color-dodge', '#3a2408', .7 * a); poeira(g, t, .6 * a); },
  feixe: (g, t, s, C) => feixe(g, t, mole(seg(t, 49.1, 51.2)) * (.9 + .1 * Math.sin(t * 2)), C.c === 'c8' ? 420 : 330, C.c === 'c8' ? 800 : 700),
  quatro: (g, t) => { const V = ['Gênesis 39:2', 'Gênesis 39:3', 'Gênesis 39:21', 'Gênesis 39:23']; g.save(); g.textAlign = 'center'; V.forEach((v, k) => { const u = 52.12 + k * .42, a = solta(seg(t, u, u + .35)); if (!a) return; const y = 430 + k * 125; g.globalAlpha = a * (.75 + .25 * (1 - seg(t, u + .3, u + 1))); g.shadowColor = 'rgba(255,190,90,.95)'; g.shadowBlur = 34 + 50 * (1 - seg(t, u, u + .6)); g.fillStyle = '#ffe9bf'; g.font = '800 72px "Inter Tight"'; g.letterSpacing = '-2px'; g.fillText(v, W / 2 - 135 + 26 * (1 - a) , y); }); g.restore(); },
  amanhece: (g, t) => { const a = mole(seg(t, 59.8, 65)); g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(-60, 560, 20, -60, 560, 1250); q.addColorStop(0, `rgba(255,170,70,${.3 * a})`); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); lavar(g, 'soft-light', '#ff9a3c', .5 * a); poeira(g, t, .5 * a); },
};
const pinta = (g, C, s, fim, c) => { const [a, b, m] = quadros(C, s), k = mole(lim(s / (fim - C.t))) * .5 + lim(s / (fim - C.t)) * .5, z = mix(C.z[0], C.z[1], C.fx?.includes('mergulho') ? k * k : k) + .03 * (1 - solta(seg(s, 0, .3))), w = W * z, h = H * z, x = (W - w) * C.p[0], y = (H - h) * C.p[1]; g.save(); if (C.fx?.includes('fosco')) g.filter = 'blur(7px)'; g.drawImage(pega(c, a), x, y, w, h); if (m > .02) { g.globalAlpha *= m; g.drawImage(pega(c, b), x, y, w, h); } g.restore(); };
const marca = (g, y, a) => { g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = CREME; g.font = '800 21px "Inter Tight"'; g.letterSpacing = '5px'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 8; g.fillText('O BAIANO CRISTÃO™', W / 2 + 2, y); g.restore(); };
const FORTE = /certo|errado|calado|poço|implorou|Treze|palavra|quatro|Senhor|com José|Tu tem|tá aí/;
function legenda(g, t) {
  const p = PHR.find((q) => t >= q.t0 - .04 && t < q.fim); if (!p) return; const tam = FORTE.test(p.words.map((w) => w.w).join(' ')) ? 104 : 74, y = 1370; g.save(); g.font = `800 ${tam}px "Inter Tight"`; g.letterSpacing = '-2px'; g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 22; g.shadowOffsetY = 3;
  const e = g.measureText(' ').width, L = p.words.map((w) => g.measureText(w.w).width), tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1), some = 1 - seg(t, p.fim - .1, p.fim) * (p.fim > p.t1 + .3 ? 1 : 0); let x = (W - tot) / 2;
  p.words.forEach((w, k) => { const a = solta(seg(t, w.t0 - .04, w.t0 + .16)); g.globalAlpha = a * some; g.fillStyle = w.hi ? LIMAO : '#fff'; for (let n = 0; n < 2; n++) g.fillText(w.w, x, y + 14 * (1 - a)); x += L[k] + e; });
  if (p.ref) { g.globalAlpha = some; g.font = '600 34px "Inter Tight"'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillStyle = CREME; g.fillText(p.ref, W / 2, y + 62); } g.restore();
}
const base = (g) => { let q = g.createLinearGradient(0, 1130, 0, H); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.35, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = q; g.fillRect(0, 1130, W, H); };
function draw(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.globalAlpha = 1; g.fillStyle = '#060605'; g.fillRect(0, 0, W, H);
  if (t < FIM) {
    const k = cenaDe(t), C = CENAS[k], s = t - C.t, fim = CENAS[k + 1]?.t ?? FIM;
    if (C.c === 'poco') poco(g, t, s); else { pinta(g, C, s, fim, C.c); if (C.fx?.includes('amanhece')) { g.globalAlpha = mole(seg(t, 59.8, 64.5)); if (g.globalAlpha > 0) pinta(g, C, s, fim, 'q1'); g.globalAlpha = 1; } C.fx?.filter((f) => f !== 'fosco').forEach((f) => efeitos[f](g, t, s, C)); }
    base(g); legenda(g, t); marca(g, 1500, .8 * seg(t, .3, 1)); const fl = 1 - seg(s, 0, .12); if (k && fl > 0 && ![11, 20, 21].includes(k)) { g.globalAlpha = .13 * fl; g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, W, H); } const f = seg(t, FIM - .8, FIM); if (f) { g.globalAlpha = mole(f); g.fillStyle = '#060605'; g.fillRect(0, 0, W, H); }
  } else {
    const s = t - FIM, a = mole(seg(s, 0, .5)), q = g.createRadialGradient(W / 2, 1230, 10, W / 2, 1230, 620); q.addColorStop(0, `rgba(240,130,40,${.42 * a * (1 + .06 * Math.sin(s * 9))})`); q.addColorStop(1, 'rgba(240,130,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); poeira(g, t, .4 * a);
    g.textAlign = 'center'; g.globalAlpha = a; g.letterSpacing = '-2px'; g.font = '900 104px "Inter Tight"'; g.fillStyle = LIMAO; g.fillText('O BAIANO', W / 2, 900 - 14 * (1 - a)); g.fillStyle = CREME; g.fillText('CRISTÃO', W / 2 - 10, 1000 + 14 * (1 - a)); const w = g.measureText('CRISTÃO').width; g.font = '800 26px "Inter Tight"'; g.textAlign = 'left'; g.fillText('™', W / 2 - 6 + w / 2, 945); g.textAlign = 'center'; g.globalAlpha = mole(seg(s, .4, .9)); g.letterSpacing = '0px'; g.font = '600 40px "Inter Tight"'; g.fillText('Gênesis 37 a 41', W / 2, 1090);
  }
  g.restore();
}
async function capa(g) {
  await pega('c4', 40).decode(); g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(pega('c4', 40), 0, 0, W, H); lavar(g, 'soft-light', '#9fc4ff', .35); const q = g.createLinearGradient(0, 200, 0, 1000); q.addColorStop(0, 'rgba(4,8,12,.55)'); q.addColorStop(1, 'rgba(4,8,12,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 1000);
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 26; g.letterSpacing = '-3px'; g.font = '900 118px "Inter Tight"'; g.fillStyle = CREME; g.fillText('Por que Deus', W / 2, 405); g.fillText('ficou', W / 2, 536); g.fillStyle = LIMAO; g.font = '900 200px "Inter Tight"'; g.fillText('calado?', W / 2, 716); g.shadowBlur = 0; marca(g, 1600, 1); g.restore();
}
export default { dur: DUR, fimFalas: PHR.at(-1).t1, PHR, cenas: CENAS, prep, draw, capas: { reels: capa } };
