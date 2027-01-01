// "O ano muda. E você?" (Fé na Mesa, especial de 1º de janeiro de 2027). Mesa em 3D + legenda de até 3 palavras
import { W, H, canvas, seg, mole, solta, mix, lim, sorte } from './base.js';
import { iniciar } from './mesa.js';
import { CENAS, FIM, render3d } from './cenas.js';
import pal from '../palavras.json';
const DUR = 57.4, LIMAO = '#c6ea00', CREME = '#f7efdf';
const falas = [
  ['O ano *mudou.'],
  ['E *tu *não.'],
  ['*Meia-noite,'],
  ['*fogos,'],
  ['*abraço,'],
  ['*promessa.'],
  ['E hoje tu'],
  ['*acordou'],
  ['a *mesma *pessoa'],
  ['de *ontem.'],
  ['Porque *calendário'],
  ['*não *muda *ninguém.'],
  ['Ele só'],
  ['*troca o *número.'],
  ['Lembra do'],
  ['*filho *pródigo?'],
  ['*Perdeu *tudo,', 'Lucas 15:14'],
  ['*longe de casa,', 'Lucas 15:13'],
  ['com *fome.', 'Lucas 15:14'],
  ['E a *Bíblia'],
  ['*não *diz'],
  ['que ele *esperou'],
  ['o *ano *virar.'],
  ['Diz que ele', 'Lucas 15:17'],
  ['*caiu em *si.', 'Lucas 15:17'],
  ['E falou:', 'Lucas 15:18'],
  ['“*Levantar-me-ei,', 'Lucas 15:18'],
  ['e *irei ter', 'Lucas 15:18'],
  ['com *meu *pai.”', 'Lucas 15:18'],
  ['E *levantou.', 'Lucas 15:20'],
  ['Num *dia *qualquer.'],
  ['O que mudou'],
  ['a *vida dele'],
  ['não foi'],
  ['a *data.'],
  ['Foi a *decisão.'],
  ['E olha'],
  ['que *lindo:'],
  ['ele ainda', 'Lucas 15:20'],
  ['tava *longe,', 'Lucas 15:20'],
  ['e o *pai', 'Lucas 15:20'],
  ['já vinha', 'Lucas 15:20'],
  ['*correndo.', 'Lucas 15:20'],
  ['Então'],
  ['*não *espera'],
  ['*segunda-feira.'],
  ['Nem o'],
  ['*mês que *vem.'],
  ['Nem *2028.'],
  ['*Escolhe'],
  ['uma *coisa *só.'],
  ['E *levanta *hoje.'],
  ['*Deus te ajuda'],
  ['no *caminho.'],
  ['Se quiser'],
  ['*companhia,'],
  ['no *meu *guia'],
  ['tem um *plano'],
  ['de *quatro *semanas.'],
  ['O link'],
  ['tá *na *bio.'],
  ['*Feliz *2027.'],
  ['Que dessa vez'],
  ['*não *mude'],
  ['*só o *ano.'],
  ['Me conta:'],
  ['o que *muda'],
  ['em ti *hoje?'],
];
let i = 0; const PHR = falas.map(([txt, ref]) => { const words = txt.split(' ').map((w) => { const p = pal[i++], l = w.replace('*', ''); if (p?.text.replace(/["“”]/g, '') !== l.replace(/["“”]/g, '')) throw new Error(`legenda fora do áudio: ${l} / ${p?.text}`); return { w: l, hi: w[0] === '*', t0: p.start, t1: p.end }; }); return { t0: words[0].t0, t1: words.at(-1).t1, ref, words }; });
if (i !== pal.length) throw new Error('sobraram palavras'); PHR.forEach((p, k) => { p.fim = Math.min(p.t1 + .6, (PHR[k + 1]?.t0 ?? 99) - .03); });
const FORTE = /mudou\.|não\.|Meia|fogos|abraço|promessa|ontem|ninguém|número|pródigo|tudo|fome|virar|si\.|pai\.|levantou|qualquer|data|decisão|lindo|correndo|segunda|vem\.|2028|só\.|hoje|caminho|semanas|bio|2027|ano\./;
const pop = (k) => { if (k <= 0) return .001; if (k >= 1) return 1; return 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2; };
const cx = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const marca = (g, y, a) => { g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = CREME; g.font = '800 22px "Inter Tight"'; g.letterSpacing = '5px'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 8; g.fillText('O BAIANO CRISTÃO™', W / 2 + 2, y); g.restore(); };
function legenda(g, t) {
  const p = PHR.find((q, k) => t >= q.t0 - (k ? .05 : 1) && t < q.fim); if (!p) return; const y = 1405; let tam = p.words.some((w) => FORTE.test(w.w)) ? 118 : 88; g.save(); g.letterSpacing = '-2.5px'; const medir = () => { g.font = `900 ${tam}px "Inter Tight"`; return p.words.map((w) => g.measureText(w.w).width); }; let L = medir(), e = tam * .24; let tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1); if (tot > 960) { tam *= 960 / tot; L = medir(); e = tam * .24; tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1); }
  let x = (W - tot) / 2; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 24; g.shadowOffsetY = 4; p.words.forEach((w, k) => { const a = p === PHR[0] ? mix(.5, 1, seg(t, w.t0 - .05, w.t0 + .1)) : solta(seg(t, w.t0 - .05, w.t0 + .13)); g.globalAlpha = a; g.fillStyle = w.hi ? LIMAO : '#fff'; const z = p === PHR[0] ? 1 : mix(.86, 1, a); g.save(); g.translate(x + L[k] / 2, y + 22 * (1 - a) * (p !== PHR[0])); g.scale(z, z); g.textAlign = 'center'; g.fillText(w.w, 0, 0); g.shadowBlur = 0; g.fillText(w.w, 0, 0); g.restore(); x += L[k] + e; });
  if (p.ref) { g.globalAlpha = .95 * seg(t, p.t0, p.t0 + .2); g.font = '600 32px "Inter Tight"'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillStyle = CREME; g.fillText(p.ref, W / 2, y + 58); } g.restore();
}
// faixa do topo: nome da série
function topo(g, t, e) { if (e.C.limpo) return; g.save(); g.translate(W / 2, 250); g.textBaseline = 'middle'; g.font = '800 34px "Inter Tight"'; g.letterSpacing = '4px'; const w = g.measureText('FÉ NA MESA').width + 62; g.fillStyle = LIMAO; cx(g, -w / 2, -33, w, 66, 33); g.fill(); g.fillStyle = '#14170c'; g.textAlign = 'center'; g.fillText('FÉ NA MESA', 2, 2); g.restore(); }
// fogos: [início, x, y, raio, cor, duração]
const CORES = ['198,234,0', '255,190,70', '255,118,48', '255,240,205'];
const fogos = (g, t, l) => { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; l.forEach(([t0, x, y, R, c, dur], n) => { const s = t - t0; if (s < 0 || s > dur * 1.25) return; const a = (1 - seg(s, dur * .45, dur * 1.25)) ** 1.3, r = sorte(90 + n); const f = g.createRadialGradient(x, y, 0, x, y, R * 1.5); f.addColorStop(0, `rgba(${CORES[c]},${.5 * Math.exp(-s * 5)})`); f.addColorStop(1, `rgba(${CORES[c]},0)`); g.fillStyle = f; g.fillRect(x - R * 1.5, y - R * 1.5, R * 3, R * 3); const p = (q, v, an) => { const d = R * v * (1 - Math.exp(-4.2 * Math.max(0, q))); return [x + d * Math.cos(an), y + d * Math.sin(an) + 75 * q * q]; }; for (let i = 0; i < 64; i++) { const an = i / 64 * 6.283 + r(-.05, .05), v = i % 2 ? r(.9, 1.05) : r(.45, .65), [x1, y1] = p(s, v, an), [x0, y0] = p(s - .09, v, an), pis = s > dur * .6 ? .4 + .6 * r() : 1; g.strokeStyle = `rgba(${CORES[(c + (i % 2)) % 4]},${a * pis})`; g.lineWidth = 7 * (.5 + .5 * a); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1 + .1); g.stroke(); } }); g.restore(); };
const pilula = (g, k, y, txt) => { const a = pop(k); g.save(); g.translate(W / 2, y); g.scale(a, a); g.font = '900 58px "Inter Tight"'; const w = g.measureText(txt).width + 84; g.fillStyle = LIMAO; cx(g, -w / 2, -52, w, 104, 52); g.fill(); g.fillStyle = '#14170c'; g.textAlign = 'center'; g.fillText(txt, 0, 20); g.restore(); };
// por cima do 3D: fogos, clarão da meia-noite, X riscado e avisos
function extras(g, t, e) {
  if (e.fogos) fogos(g, t, e.fogos);
  if (e.clarao > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(W / 2, 760, 60, W / 2, 760, 900); q.addColorStop(0, `rgba(255,214,130,${.7 * e.clarao})`); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); }
  if (e.xis > 0) { g.save(); g.translate(W / 2, 690); g.rotate(-.06); g.lineCap = 'round'; g.strokeStyle = '#d23a14'; g.lineWidth = 46; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 22; const a = lim(e.xis * 2), b = lim(e.xis * 2 - 1), r = 250; g.beginPath(); g.moveTo(-r, -r * .8); g.lineTo(-r + 2 * r * a, -r * .8 + 1.6 * r * a); g.stroke(); if (b > 0) { g.beginPath(); g.moveTo(r, -r * .8); g.lineTo(r - 2 * r * b, -r * .8 + 1.6 * r * b); g.stroke(); } g.restore(); }
  if (e.bio > 0) pilula(g, e.bio, 285, 'guia na bio'); if (e.comenta > 0) pilula(g, e.comenta, 1130 + 8 * Math.sin(t * 7), 'comenta aqui ↓');
}
let bl; const pos = (g, t, e, capa) => { // brilho, chama, luz do alto, poeira e vinheta
  g.save(); const q = bl.getContext('2d'); q.globalCompositeOperation = 'copy'; q.filter = 'blur(9px) brightness(.95) contrast(1.35)'; q.drawImage(e.img, 0, 0, 180, 320); g.globalCompositeOperation = 'screen'; g.globalAlpha = .26; g.drawImage(bl, 0, 0, W, H); g.globalAlpha = 1;
  const r = 330 * (.55 + .45 * e.vela) * e.pi, f = g.createRadialGradient(e.fx, e.fy, 0, e.fx, e.fy, r); f.addColorStop(0, `rgba(255,170,80,${.5 * e.vela})`); f.addColorStop(.35, `rgba(255,130,40,${.16 * e.vela})`); f.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = f; g.fillRect(e.fx - r, e.fy - r, 2 * r, 2 * r);
  if (e.alto > 0) { g.save(); g.globalAlpha = .62 * e.alto; g.filter = 'blur(26px)'; const b = g.createLinearGradient(0, -60, 0, 1150); b.addColorStop(0, 'rgba(255,232,178,.95)'); b.addColorStop(.6, 'rgba(255,206,130,.32)'); b.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = b; g.beginPath(); g.moveTo(470, -80); g.lineTo(690, -80); g.lineTo(930, 1180); g.lineTo(150, 1180); g.fill(); g.restore(); }
  if (e.fumaca > 0) { for (let k = 0; k < 7; k++) { const u = lim(e.fumaca * 1.4 - k * .1), x = e.fx + 26 * Math.sin(k * 1.1 + t * 3), y = e.fy - 40 - k * 34 * u, s = 20 + k * 9, m = g.createRadialGradient(x, y, 0, x, y, s); m.addColorStop(0, `rgba(220,205,180,${.2 * u * (1 - k / 8)})`); m.addColorStop(1, 'rgba(220,205,180,0)'); g.fillStyle = m; g.fillRect(x - s, y - s, 2 * s, 2 * s); } }
  const R = sorte(77); for (let k = 0; k < 46; k++) { const x = (R(0, W) + 26 * Math.sin(t * R(.2, .7) + k) + W) % W, y = ((R(0, H) - t * R(8, 30)) % H + H) % H; g.fillStyle = `rgba(255,214,150,${R(.08, .4) * (.5 + .5 * Math.sin(t * R(.8, 2.4) + k)) * (.6 + e.alto)})`; g.beginPath(); g.arc(x, y, R(1, 3.2), 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over'; const v = g.createRadialGradient(W / 2, 800, 480, W / 2, 860, 1180); v.addColorStop(0, 'rgba(5,3,1,0)'); v.addColorStop(1, 'rgba(5,3,1,.82)'); g.fillStyle = v; g.fillRect(0, 0, W, H); if (e.fecha) { const m = g.createRadialGradient(W / 2, 760, 330, W / 2, 760, 760); m.addColorStop(0, 'rgba(4,2,1,0)'); m.addColorStop(1, `rgba(4,2,1,${.8 * e.fecha})`); g.fillStyle = m; g.fillRect(0, 0, W, H); }
  if (capa) { g.restore(); return; } const b = g.createLinearGradient(0, 1180, 0, 1560); b.addColorStop(0, 'rgba(5,3,1,0)'); b.addColorStop(1, 'rgba(5,3,1,.78)'); g.fillStyle = b; g.fillRect(0, 1180, W, H - 1180); g.restore();
};
function draw(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#080502'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
  if (t < FIM) {
    const e = render3d(t), z = e.k ? 1 + .05 * (1 - solta(seg(e.s, 0, .3))) : 1; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(e.img, -W / 2, -H / 2, W, H); g.restore(); pos(g, t, e); extras(g, t, e); topo(g, t, e); legenda(g, t); marca(g, 1535, .8);
    const c = e.k ? 1 - seg(e.s, 0, .1) : 0; if (c > 0) { g.globalAlpha = .14 * c; g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, W, H); } const s = mole(seg(t, FIM - .35, FIM)); if (s) { g.globalAlpha = .9 * s; g.fillStyle = '#080502'; g.fillRect(0, 0, W, H); }
  } else {
    const s = t - FIM, a = mole(seg(s, 0, .4)); const q = g.createRadialGradient(W / 2, 1130, 10, W / 2, 1130, 620); q.addColorStop(0, `rgba(240,130,40,${.24 + .2 * a})`); q.addColorStop(1, 'rgba(240,130,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.globalAlpha = mix(.1, 1, a); g.letterSpacing = '-2px'; g.font = '900 120px "Inter Tight"'; g.fillStyle = LIMAO; g.fillText('O BAIANO', W / 2, 880 - 14 * (1 - a)); g.fillStyle = CREME; g.fillText('CRISTÃO', W / 2 - 10, 994 + 14 * (1 - a)); g.font = '800 28px "Inter Tight"'; g.fillText('™', W / 2 + 266, 928); g.globalAlpha = mole(seg(s, .4, .8)); g.letterSpacing = '0px'; g.font = '600 40px "Inter Tight"'; g.fillText('Feliz 2027', W / 2, 1082);
  }
  g.restore();
}
// capa 9:16 com tudo no miolo 4:5 (y de 285 a 1635): calendário novo, a mesma cara no espelho
function capa(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const e = render3d(10.95, 'capa', [[0, 10.0, 7.4], [0, .5, -.55], [0, 10.0, 7.4], [0, .5, -.55]]); g.drawImage(e.img, 0, 0, W, H); pos(g, 10.95, e, 1); let q = g.createLinearGradient(0, 0, 0, 1000); q.addColorStop(0, 'rgba(6,4,2,.86)'); q.addColorStop(.7, 'rgba(6,4,2,.5)'); q.addColorStop(.85, 'rgba(6,4,2,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 1000);
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 24; g.letterSpacing = '-4px'; g.fillStyle = CREME; g.font = '900 150px "Inter Tight"'; g.fillText('O ano muda.', W / 2, 540); g.fillStyle = LIMAO; g.font = '900 236px "Inter Tight"'; g.fillText('E você?', W / 2, 752); g.shadowBlur = 0; g.font = '800 34px "Inter Tight"'; g.letterSpacing = '4px'; const w = g.measureText('FÉ NA MESA').width + 62; g.fillStyle = LIMAO; cx(g, W / 2 - w / 2, 318, w, 66, 33); g.fill(); g.fillStyle = '#14170c'; g.fillText('FÉ NA MESA', W / 2 + 2, 363); marca(g, 1600, 1); g.restore();
}
export default { dur: DUR, fimFalas: PHR.at(-1).t1, PHR, BLOCOS: PHR, cenas: CENAS, init: async () => { await iniciar(); bl = canvas(180, 320); }, draw, capas: { reels: capa } };
