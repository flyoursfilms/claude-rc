// "Tem jejum que Deus não aceita" (Na Prática, episódio 1). Mesa em 3D + legenda de até 3 palavras + passos na tela
import { W, H, canvas, seg, mole, solta, mix, lim, sorte } from './base.js';
import { iniciar } from './mesa.js';
import { CENAS, FIM, render3d } from './cenas.js';
import pal from '../palavras.json';
const DUR = 68, LIMAO = '#c6ea00', CREME = '#f7efdf';
const falas = [
  ['Tem *jejum que'], ['Deus *não *aceita.'], ['E talvez'], ['seja o *teu.'],
  ['Em *Isaías *58,', 'Isaías 58:3'], ['o povo *reclamou:', 'Isaías 58:3'], ['“Por que', 'Isaías 58:3'], ['*jejuamos nós,', 'Isaías 58:3'], ['e tu não', 'Isaías 58:3'], ['*atentas para isso?”', 'Isaías 58:3'],
  ['E *Deus respondeu:', 'Isaías 58:4'], ['“Para *contendas', 'Isaías 58:4'], ['e *debates jejuais.”', 'Isaías 58:4'], ['A barriga'], ['tava *vazia.'], ['Mas a *boca'], ['continuava'], ['*ferindo gente.'],
  ['Então, como *jejuar'], ['do *jeito *certo?'], ['*Três *passos.'],
  ['*Primeiro:'], ['*acerta o *coração.'], ['Antes de largar'], ['o *prato,'], ['*larga a *briga.'], ['Pede *perdão'], ['a quem'], ['tu *feriu.'],
  ['*Segundo:'], ['*troca a refeição'], ['por *oração.'], ['Se tu só'], ['*pula o almoço'], ['e fica'], ['no *celular,'], ['isso é'], ['só *fome.'], ['E *não *anuncia.'], ['*Jesus mandou', 'Mateus 6:17-18'], ['lavar o *rosto', 'Mateus 6:17-18'], ['e jejuar', 'Mateus 6:17-18'], ['em *secreto.', 'Mateus 6:17-18'],
  ['*Terceiro:'], ['*reparte.'], ['O que tu'], ['ia *comer,'], ['*dá pra quem'], ['*não tem.'], ['Tá em *Isaías:', 'Isaías 58:7'], ['“Que *repartas', 'Isaías 58:7'], ['o teu *pão', 'Isaías 58:7'], ['com o *faminto.”', 'Isaías 58:7'],
  ['Começa com'], ['*uma refeição *só.'], ['E, se tu'], ['tem *problema'], ['de *saúde,'], ['toma *remédio'], ['ou tá *grávida,'], ['fala com'], ['teu *médico antes.'],
  ['Jejum *não é'], ['pra *convencer Deus.'], ['É pra *Deus'], ['*mexer em *ti.'],
  ['*Salva esse vídeo.'], ['E me diz:'], ['do que tu'], ['precisa *jejuar,'], ['além da *comida?'],
];
let i = 0; const PHR = falas.map(([txt, ref]) => { const words = txt.split(' ').map((w) => { const p = pal[i++], l = w.replace('*', ''); if (p?.text !== l) throw new Error(`legenda fora do áudio: ${l} / ${p?.text}`); return { w: l, hi: w[0] === '*', t0: p.start, t1: p.end }; }); return { t0: words[0].t0, t1: words.at(-1).t1, ref, words }; });
if (i !== pal.length) throw new Error('sobraram palavras'); PHR.forEach((p, k) => { p.fim = Math.min(p.t1 + .6, (PHR[k + 1]?.t0 ?? 99) - .03); });
const PASSOS = ['Acerta o coração', 'Troca a refeição por oração', 'Reparte o pão'], FORTE = /aceita|teu\.|feriu|ferindo|briga|fome|secreto|reparte|vazia|coração|ti\.|oração|passos/;
const cx = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const marca = (g, y, a) => { g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = CREME; g.font = '800 22px "Inter Tight"'; g.letterSpacing = '5px'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 8; g.fillText('O BAIANO CRISTÃO™', W / 2 + 2, y); g.restore(); };
function legenda(g, t) {
  const p = PHR.find((q, k) => t >= q.t0 - (k ? .05 : 1) && t < q.fim); if (!p) return; const y = 1405; let tam = p.words.some((w) => FORTE.test(w.w)) ? 118 : 88; g.save(); g.letterSpacing = '-2.5px'; const medir = () => { g.font = `900 ${tam}px "Inter Tight"`; return p.words.map((w) => g.measureText(w.w).width); }; let L = medir(), e = tam * .24; let tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1); if (tot > 960) { tam *= 960 / tot; L = medir(); e = tam * .24; tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1); }
  let x = (W - tot) / 2; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 24; g.shadowOffsetY = 4; p.words.forEach((w, k) => { const a = p === PHR[0] ? mix(.5, 1, seg(t, w.t0 - .05, w.t0 + .1)) : solta(seg(t, w.t0 - .05, w.t0 + .13)); g.globalAlpha = a; g.fillStyle = w.hi ? LIMAO : '#fff'; const z = p === PHR[0] ? 1 : mix(.86, 1, a); g.save(); g.translate(x + L[k] / 2, y + 22 * (1 - a) * (p !== PHR[0])); g.scale(z, z); g.textAlign = 'center'; g.fillText(w.w, 0, 0); g.shadowBlur = 0; g.fillText(w.w, 0, 0); g.restore(); x += L[k] + e; });
  if (p.ref) { g.globalAlpha = .95 * seg(t, p.t0, p.t0 + .2); g.font = '600 32px "Inter Tight"'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillStyle = CREME; g.fillText(p.ref, W / 2, y + 58); } g.restore();
}
// faixa do topo: nome da série ou o passo atual, com três pontos
function topo(g, t, e) {
  const n = e.C.passo; if (e.C.lista || e.C.aviso || e.C.limpo) return; const t0 = n ? [23.75, 30.3, 41.2][n - 1] : 0, a = n ? solta(seg(t, t0 + .3, t0 + .65)) : 1, txt = n ? PASSOS[n - 1] : 'NA PRÁTICA'; g.save(); g.globalAlpha = a; g.translate(W / 2, 250 - 30 * (1 - a)); g.textBaseline = 'middle';
  if (!n) { g.font = '800 34px "Inter Tight"'; g.letterSpacing = '4px'; const w = g.measureText(txt).width + 62; g.fillStyle = LIMAO; cx(g, -w / 2, -33, w, 66, 33); g.fill(); g.fillStyle = '#14170c'; g.textAlign = 'center'; g.fillText(txt, 2, 2); }
  else { g.font = '800 44px "Inter Tight"'; g.letterSpacing = '-.5px'; const l = g.measureText(txt).width, w = l + 132; g.fillStyle = 'rgba(14,12,6,.82)'; cx(g, -w / 2, -45, w, 90, 45); g.fill(); g.fillStyle = LIMAO; g.beginPath(); g.arc(-w / 2 + 45, 0, 33, 0, 7); g.fill(); g.fillStyle = '#14170c'; g.font = '900 44px "Inter Tight"'; g.textAlign = 'center'; g.fillText(n, -w / 2 + 44, 2); g.font = '800 44px "Inter Tight"'; g.textAlign = 'left'; g.fillStyle = CREME; g.fillText(txt, -w / 2 + 94, 2); }
  g.restore();
}
function aviso(g, t) {
  const s = solta(seg(t, 50, 50.4)), itens = [['Problema de saúde', 50.6], ['Toma remédio', 51.76], ['Está grávida', 52.7]]; g.save(); g.globalAlpha = s; g.translate(0, 40 * (1 - s)); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.fillStyle = '#f3e9d2'; cx(g, 110, 470, 860, 690, 36); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#b8431c'; cx(g, 110, 470, 860, 120, [36, 36, 0, 0]); g.fill(); g.textAlign = 'left'; g.fillStyle = '#fff6e4'; g.font = '900 58px "Inter Tight"'; g.fillText('Antes de jejuar', 165, 550);
  itens.forEach(([tx, a], k) => { const q = solta(seg(t, a, a + .25)), y = 690 + k * 100; g.globalAlpha = s * mix(.28, 1, q); g.fillStyle = q > .1 ? '#b8431c' : '#a2906c'; g.beginPath(); g.arc(195, y - 18, 24 * mix(.8, 1, q), 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 38px "Inter Tight"'; g.textAlign = 'center'; g.fillText('!', 195, y - 4); g.textAlign = 'left'; g.fillStyle = '#2b1a0c'; g.font = '800 56px "Inter Tight"'; g.fillText(tx, 245, y); });
  const q = solta(seg(t, 53.55, 53.9)); g.globalAlpha = s * q; g.fillStyle = '#4c5a24'; cx(g, 150, 1010 + 20 * (1 - q), 780, 110, 26); g.fill(); g.fillStyle = '#fff6e4'; g.font = '900 50px "Inter Tight"'; g.textAlign = 'center'; g.fillText('Fala com teu médico antes', W / 2, 1083 + 20 * (1 - q)); g.restore();
}
function lista(g, t) {
  g.save(); const a = solta(seg(t, 58.94, 59.3)); g.globalAlpha = a; g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 20; g.textAlign = 'center'; g.fillStyle = LIMAO; g.font = '900 76px "Inter Tight"'; g.letterSpacing = '-2px'; g.fillText('O jejum na prática', W / 2, 330); g.textAlign = 'left';
  [['Acerta', 'o coração'], ['Troca a refeição', 'por oração'], ['Reparte', 'o pão']].forEach((l, k) => { const q = solta(seg(t, 59.1 + .17 * k, 59.5 + .17 * k)), y = [545, 832, 1115][k]; g.globalAlpha = q; const x = 478 + 60 * (1 - q); g.fillStyle = LIMAO; g.font = '900 128px "Inter Tight"'; g.fillText(k + 1, x, y + 46); g.fillStyle = CREME; g.font = '900 60px "Inter Tight"'; g.fillText(l[0], x + 96, y - 12); g.fillText(l[1], x + 96, y + 52); });
  const b = seg(t, 59.0, 59.25) * (1 - seg(t, 60.35, 60.6)), z = 1 + .12 * Math.sin(seg(t, 59.0, 59.6) * Math.PI); if (b > 0) { g.globalAlpha = b; g.translate(960, 300); g.scale(z, z); g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(-32, -46); g.lineTo(32, -46); g.lineTo(32, 46); g.lineTo(0, 18); g.lineTo(-32, 46); g.closePath(); g.fill(); } g.restore();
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
    const e = render3d(t), z = e.k ? 1 + .05 * (1 - solta(seg(e.s, 0, .3))) : 1; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(e.img, -W / 2, -H / 2, W, H); g.restore(); pos(g, t, e); if (e.C.aviso) aviso(g, t); if (e.C.lista) { g.fillStyle = 'rgba(6,4,2,.3)'; g.fillRect(0, 0, W, H); lista(g, t); } topo(g, t, e); legenda(g, t); marca(g, 1535, .8);
    const c = e.k ? 1 - seg(e.s, 0, .1) : 0; if (c > 0) { g.globalAlpha = .14 * c; g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, W, H); } const s = mole(seg(t, FIM - .35, FIM)); if (s) { g.globalAlpha = .9 * s; g.fillStyle = '#080502'; g.fillRect(0, 0, W, H); }
  } else {
    const s = t - FIM, a = mole(seg(s, 0, .4)); const q = g.createRadialGradient(W / 2, 1130, 10, W / 2, 1130, 620); q.addColorStop(0, `rgba(240,130,40,${.24 + .2 * a})`); q.addColorStop(1, 'rgba(240,130,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.globalAlpha = mix(.1, 1, a); g.letterSpacing = '-2px'; g.font = '900 120px "Inter Tight"'; g.fillStyle = LIMAO; g.fillText('O BAIANO', W / 2, 880 - 14 * (1 - a)); g.fillStyle = CREME; g.fillText('CRISTÃO', W / 2 - 10, 994 + 14 * (1 - a)); g.font = '800 28px "Inter Tight"'; g.fillText('™', W / 2 + 266, 928); g.globalAlpha = mole(seg(s, .4, .8)); g.letterSpacing = '0px'; g.font = '600 40px "Inter Tight"'; g.fillText('Na Prática: o jejum', W / 2, 1082);
  }
  g.restore();
}
// capa 9:16 com tudo no miolo 4:5 (y de 285 a 1635): o prato quebrado
function capa(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const e = render3d(21.9, 8, [[0, 12.2, 6.2], [0, 0, -1.55], [0, 12.2, 6.2], [0, 0, -1.55]]); g.drawImage(e.img, 0, 0, W, H); e.vela = 0; pos(g, 21.9, e, 1); let q = g.createLinearGradient(0, 0, 0, 980); q.addColorStop(0, 'rgba(6,4,2,.9)'); q.addColorStop(.7, 'rgba(6,4,2,.6)'); q.addColorStop(1, 'rgba(6,4,2,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 980);
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 24; g.letterSpacing = '-3px'; g.fillStyle = CREME; g.font = '900 128px "Inter Tight"'; g.fillText('Deus aceita', W / 2, 520); g.fillText('o teu', W / 2, 640); g.fillStyle = LIMAO; g.font = '900 218px "Inter Tight"'; g.fillText('jejum?', W / 2, 826); g.shadowBlur = 0; g.font = '800 34px "Inter Tight"'; g.letterSpacing = '4px'; const w = g.measureText('NA PRÁTICA').width + 62; g.fillStyle = LIMAO; cx(g, W / 2 - w / 2, 318, w, 66, 33); g.fill(); g.fillStyle = '#14170c'; g.fillText('NA PRÁTICA', W / 2 + 2, 363); marca(g, 1590, 1); g.restore();
}
export default { dur: DUR, fimFalas: PHR.at(-1).t1, PHR, BLOCOS: PHR, cenas: CENAS, init: async () => { iniciar(); bl = canvas(180, 320); }, draw, capas: { reels: capa } };
