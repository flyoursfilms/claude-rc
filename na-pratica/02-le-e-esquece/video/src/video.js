// "Você lê e esquece. Faz assim" (Fé na Mesa, episódio 2). Mesa em 3D + legenda de até 3 palavras + passos na tela
import { W, H, canvas, seg, mole, solta, mix, lim, sorte } from './base.js';
import { iniciar } from './mesa.js';
import { CENAS, FIM, render3d } from './cenas.js';
import pal from '../palavras.json';
const DUR = 58.4, LIMAO = '#c6ea00', CREME = '#f7efdf';
const falas = [
  ['Tu *lê'], ['a *Bíblia'], ['e *esquece.'], ['*Duvida?'], ['Qual foi'], ['o *último *versículo'], ['que *tu *leu?'],
  ['*Tiago falou *disso.', 'Tiago 1:23-24'], ['Quem *ouve', 'Tiago 1:23-24'], ['a *Palavra', 'Tiago 1:23-24'], ['e *não *pratica', 'Tiago 1:23-24'], ['é como quem', 'Tiago 1:23-24'], ['se olha', 'Tiago 1:23-24'], ['no *espelho,', 'Tiago 1:23-24'], ['“e *vai-se,', 'Tiago 1:24'], ['e logo', 'Tiago 1:24'], ['se *esquece', 'Tiago 1:24'], ['de *como *era”.', 'Tiago 1:24'],
  ['Então *faz *assim.'], ['*Três *passos.'],
  ['*Primeiro:'], ['*lê *menos.'], ['Um *trecho *só,'], ['*duas vezes,'], ['em *voz *alta.'],
  ['*Segundo:'], ['*fecha a Bíblia'], ['e *conta com'], ['as *tuas *palavras.'], ['Pra tua *mãe,'], ['pra um *amigo,'], ['num *áudio.'], ['*Travou?'], ['*Abre e'], ['*lê de *novo.'],
  ['*Terceiro:'], ['*pratica *hoje.'], ['Leu sobre'], ['*perdão?'], ['*Manda a'], ['*mensagem.'], ['Leu sobre'], ['*pão?'], ['*Reparte.'], ['O que'], ['tu *vive,'], ['*fica.'],
  ['Tá no'], ['*Salmo *119:', 'Salmo 119:11'], ['“*Escondi', 'Salmo 119:11'], ['a *tua *palavra', 'Salmo 119:11'], ['no meu', 'Salmo 119:11'], ['*coração.”', 'Salmo 119:11'], ['*No *coração.'], ['Não no'], ['*marcador'], ['de *página.'],
  ['No *meu *guia'], ['tem um'], ['*exercício pra isso:'], ['um *versículo *só,'], ['o *dia *inteiro.'], ['O link'], ['tá *na *bio.'],
  ['*Salva esse vídeo.'], ['E me diz:'], ['qual *versículo'], ['tu *nunca'], ['*esqueceu?'],
];
let i = 0; const PHR = falas.map(([txt, ref]) => { const words = txt.split(' ').map((w) => { const p = pal[i++], l = w.replace('*', ''); if (p?.text.replace(/["“”]/g, '') !== l.replace(/["“”]/g, '')) throw new Error(`legenda fora do áudio: ${l} / ${p?.text}`); return { w: l, hi: w[0] === '*', t0: p.start, t1: p.end }; }); return { t0: words[0].t0, t1: words.at(-1).t1, ref, words }; });
if (i !== pal.length) throw new Error('sobraram palavras'); PHR.forEach((p, k) => { p.fim = Math.min(p.t1 + .6, (PHR[k + 1]?.t0 ?? 99) - .03); });
const PASSOS = ['Lê menos', 'Conta pra alguém', 'Pratica hoje'], FORTE = /esquece|Duvida|leu\?|menos|passos|alta|espelho|Travou|hoje|perdão|pão\?|Reparte|fica|coração|bio|inteiro|esqueceu/;
const pop = (k) => { if (k <= 0) return .001; if (k >= 1) return 1; return 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2; };
const cx = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const marca = (g, y, a) => { g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.fillStyle = CREME; g.font = '800 22px "Inter Tight"'; g.letterSpacing = '5px'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 8; g.fillText('O BAIANO CRISTÃO™', W / 2 + 2, y); g.restore(); };
function legenda(g, t) {
  const p = PHR.find((q, k) => t >= q.t0 - (k ? .05 : 1) && t < q.fim); if (!p) return; const y = 1405; let tam = p.words.some((w) => FORTE.test(w.w)) ? 118 : 88; g.save(); g.letterSpacing = '-2.5px'; const medir = () => { g.font = `900 ${tam}px "Inter Tight"`; return p.words.map((w) => g.measureText(w.w).width); }; let L = medir(), e = tam * .24; let tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1); if (tot > 960) { tam *= 960 / tot; L = medir(); e = tam * .24; tot = L.reduce((a, b) => a + b, 0) + e * (L.length - 1); }
  let x = (W - tot) / 2; g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 24; g.shadowOffsetY = 4; p.words.forEach((w, k) => { const a = p === PHR[0] ? mix(.5, 1, seg(t, w.t0 - .05, w.t0 + .1)) : solta(seg(t, w.t0 - .05, w.t0 + .13)); g.globalAlpha = a; g.fillStyle = w.hi ? LIMAO : '#fff'; const z = p === PHR[0] ? 1 : mix(.86, 1, a); g.save(); g.translate(x + L[k] / 2, y + 22 * (1 - a) * (p !== PHR[0])); g.scale(z, z); g.textAlign = 'center'; g.fillText(w.w, 0, 0); g.shadowBlur = 0; g.fillText(w.w, 0, 0); g.restore(); x += L[k] + e; });
  if (p.ref) { g.globalAlpha = .95 * seg(t, p.t0, p.t0 + .2); g.font = '600 32px "Inter Tight"'; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillStyle = CREME; g.fillText(p.ref, W / 2, y + 58); } g.restore();
}
// faixa do topo: nome da série ou o passo atual, com três pontos
function topo(g, t, e) {
  const n = e.C.passo; if (e.C.lista || e.C.limpo) return; const t0 = n ? [15.72, 20.22, 28.4][n - 1] : 0, a = n ? solta(seg(t, t0 + .3, t0 + .65)) : 1, txt = n ? PASSOS[n - 1] : 'FÉ NA MESA'; g.save(); g.globalAlpha = a; g.translate(W / 2, 250 - 30 * (1 - a)); g.textBaseline = 'middle';
  if (!n) { g.font = '800 34px "Inter Tight"'; g.letterSpacing = '4px'; const w = g.measureText(txt).width + 62; g.fillStyle = LIMAO; cx(g, -w / 2, -33, w, 66, 33); g.fill(); g.fillStyle = '#14170c'; g.textAlign = 'center'; g.fillText(txt, 2, 2); }
  else { g.font = '800 44px "Inter Tight"'; g.letterSpacing = '-.5px'; const l = g.measureText(txt).width, w = l + 132; g.fillStyle = 'rgba(14,12,6,.82)'; cx(g, -w / 2, -45, w, 90, 45); g.fill(); g.fillStyle = LIMAO; g.beginPath(); g.arc(-w / 2 + 45, 0, 33, 0, 7); g.fill(); g.fillStyle = '#14170c'; g.font = '900 44px "Inter Tight"'; g.textAlign = 'center'; g.fillText(n, -w / 2 + 44, 2); g.font = '800 44px "Inter Tight"'; g.textAlign = 'left'; g.fillStyle = CREME; g.fillText(txt, -w / 2 + 94, 2); }
  g.restore();
}
// detalhes desenhados por cima: contagem das leituras, "?" que pulsa, erro no áudio e o aviso da bio
function extras(g, t, e) {
  if (e.vezes !== undefined) { const v = e.vezes || 1, a = pop(seg(t, v > 1 ? 18.55 : 17.4, v > 1 ? 18.85 : 17.7)); g.save(); g.translate(880, 400); g.scale(a, a); g.rotate(-.08); g.fillStyle = LIMAO; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.fillStyle = '#14170c'; g.textAlign = 'center'; g.font = '900 104px "Inter Tight"'; g.letterSpacing = '-4px'; g.fillText(v + 'x', -3, 36); g.restore(); }
  if (e.interro > 0) { const a = pop(e.interro); g.save(); g.translate(W / 2, 1010); g.scale(a, a); g.rotate(.08 * Math.sin(t * 9)); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30; g.fillStyle = LIMAO; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = '#14170c'; g.textAlign = 'center'; g.font = '900 190px "Inter Tight"'; g.fillText('?', 0, 68); g.restore(); }
  if (e.erro > 0) { g.save(); const q = g.createRadialGradient(W / 2, 800, 300, W / 2, 860, 1100); q.addColorStop(0, 'rgba(210,50,20,0)'); q.addColorStop(1, `rgba(210,50,20,${.55 * e.erro})`); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); }
  if (e.bio > 0) { const a = pop(e.bio); g.save(); g.translate(W / 2, 285); g.scale(a, a); g.font = '900 58px "Inter Tight"'; const w = g.measureText('guia na bio').width + 84; g.fillStyle = LIMAO; cx(g, -w / 2, -52, w, 104, 52); g.fill(); g.fillStyle = '#14170c'; g.textAlign = 'center'; g.fillText('guia na bio', 0, 20); g.restore(); }
}
function lista(g, t) {
  g.save(); const a = solta(seg(t, 49.62, 49.98)); g.globalAlpha = a; g.textAlign = 'left'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 20; g.textAlign = 'center'; g.fillStyle = LIMAO; g.font = '900 76px "Inter Tight"'; g.letterSpacing = '-2px'; g.fillText('Pra não esquecer', W / 2, 330); g.textAlign = 'left';
  [['Lê menos,', 'em voz alta'], ['Conta com as', 'tuas palavras'], ['Pratica', 'hoje']].forEach((l, k) => { const q = solta(seg(t, 49.8 + .17 * k, 50.2 + .17 * k)), y = [545, 832, 1115][k]; g.globalAlpha = q; const x = 478 + 60 * (1 - q); g.fillStyle = LIMAO; g.font = '900 128px "Inter Tight"'; g.fillText(k + 1, x, y + 46); g.fillStyle = CREME; g.font = '900 60px "Inter Tight"'; g.fillText(l[0], x + 96, y - 12); g.fillText(l[1], x + 96, y + 52); });
  const b = seg(t, 49.65, 49.9) * (1 - seg(t, 51.3, 51.6)), z = 1 + .12 * Math.sin(seg(t, 49.65, 50.25) * Math.PI); if (b > 0) { g.globalAlpha = b; g.translate(960, 300); g.scale(z, z); g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(-32, -46); g.lineTo(32, -46); g.lineTo(32, 46); g.lineTo(0, 18); g.lineTo(-32, 46); g.closePath(); g.fill(); } g.restore();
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
    const e = render3d(t), z = e.k ? 1 + .05 * (1 - solta(seg(e.s, 0, .3))) : 1; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(e.img, -W / 2, -H / 2, W, H); g.restore(); pos(g, t, e); extras(g, t, e); if (e.C.lista) { g.fillStyle = 'rgba(6,4,2,.1)'; g.fillRect(0, 0, W, H); lista(g, t); } topo(g, t, e); legenda(g, t); marca(g, 1535, .8);
    const c = e.k ? 1 - seg(e.s, 0, .1) : 0; if (c > 0) { g.globalAlpha = .14 * c; g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, W, H); } const s = mole(seg(t, FIM - .35, FIM)); if (s) { g.globalAlpha = .9 * s; g.fillStyle = '#080502'; g.fillRect(0, 0, W, H); }
  } else {
    const s = t - FIM, a = mole(seg(s, 0, .4)); const q = g.createRadialGradient(W / 2, 1130, 10, W / 2, 1130, 620); q.addColorStop(0, `rgba(240,130,40,${.24 + .2 * a})`); q.addColorStop(1, 'rgba(240,130,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.globalAlpha = mix(.1, 1, a); g.letterSpacing = '-2px'; g.font = '900 120px "Inter Tight"'; g.fillStyle = LIMAO; g.fillText('O BAIANO', W / 2, 880 - 14 * (1 - a)); g.fillStyle = CREME; g.fillText('CRISTÃO', W / 2 - 10, 994 + 14 * (1 - a)); g.font = '800 28px "Inter Tight"'; g.fillText('™', W / 2 + 266, 928); g.globalAlpha = mole(seg(s, .4, .8)); g.letterSpacing = '0px'; g.font = '600 40px "Inter Tight"'; g.fillText('Fé na Mesa', W / 2, 1082);
  }
  g.restore();
}
// capa 9:16 com tudo no miolo 4:5 (y de 285 a 1635): as palavras saindo da Bíblia
function capa(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const e = render3d(.75, 0, [[0, 7.8, 5.6], [0, 0, -.95], [0, 7.8, 5.6], [0, 0, -.95]]); g.drawImage(e.img, 0, 0, W, H); e.vela = 0; pos(g, .75, e, 1); let q = g.createLinearGradient(0, 0, 0, 1000); q.addColorStop(0, 'rgba(6,4,2,.8)'); q.addColorStop(.72, 'rgba(6,4,2,.45)'); q.addColorStop(1, 'rgba(6,4,2,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 1000);
  g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 24; g.letterSpacing = '-3px'; g.fillStyle = CREME; g.font = '900 132px "Inter Tight"'; g.fillText('Você lê e', W / 2, 520); g.fillStyle = LIMAO; g.font = '900 206px "Inter Tight"'; g.fillText('esquece.', W / 2, 700); g.fillStyle = CREME; g.font = '900 112px "Inter Tight"'; g.fillText('Faz assim', W / 2, 838); g.shadowBlur = 0; g.font = '800 34px "Inter Tight"'; g.letterSpacing = '4px'; const w = g.measureText('FÉ NA MESA').width + 62; g.fillStyle = LIMAO; cx(g, W / 2 - w / 2, 318, w, 66, 33); g.fill(); g.fillStyle = '#14170c'; g.fillText('FÉ NA MESA', W / 2 + 2, 363); marca(g, 1590, 1); g.restore();
}
export default { dur: DUR, fimFalas: PHR.at(-1).t1, PHR, BLOCOS: PHR, cenas: CENAS, init: async () => { await iniciar(); bl = canvas(180, 320); }, draw, capas: { reels: capa } };
