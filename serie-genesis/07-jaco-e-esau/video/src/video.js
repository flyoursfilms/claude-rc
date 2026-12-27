// CONTEÚDO DO VÍDEO: "Jacó e Esaú" (Bíblia sem Arrodeio, bloco 2, episódio 3)
import { W, H, lerp, inv, outC, io, back, seg, hash, flick, mix, rgba, C, TAU, glow, fillAll, stars, hills, embers, fig, breathe, raio, nuvem, tijolo, faiscas, terra, PZ, anda, noite, encerramento, tituloCapa, estilo, E, K, EP6, clamp } from './base.js';
import { guiaNaTela, usarCapa } from '../../../../livro/livro.js';
import palavras from '../palavras.json';

const falas = [
  ['Um homem | *trocou o *futuro'], ['dele por | um *prato', 'Gênesis 25:34'], ['de *comida.', 'Gênesis 25:34'],
  ['Esse é o | *episódio *3'], ['do *bloco *2 | da *Bíblia'], ['*sem *Arrodeio.'], ['*Segue pra não | perder o *próximo.'],
  ['Isaque teve | *gêmeos.', 'Gênesis 25:24'], ['*Esaú nasceu | primeiro.', 'Gênesis 25:25'], ['*Jacó veio | logo atrás,', 'Gênesis 25:26'], ['agarrado no | *calcanhar do irmão.', 'Gênesis 25:26'],
  ['Um dia, | Esaú chega', 'Gênesis 25:29'], ['do campo | morto de *cansado,', 'Gênesis 25:29'], ['e Jacó tá | com a *panela | no *fogo.', 'Gênesis 25:29'],
  ['Esaú pede | um *prato.', 'Gênesis 25:30'], ['E Jacó responde:'], ['“Vende-me hoje | a tua | *primogenitura”.', 'Gênesis 25:31'],
  ['Era o *direito | do filho | mais *velho.'], ['E Esaú *vendeu.', 'Gênesis 25:33'], ['Por *pão | e *lentilha.', 'Gênesis 25:34'],
  ['*Comeu, *bebeu,', 'Gênesis 25:34'], ['levantou e | foi *embora.', 'Gênesis 25:34'],
  ['Anos depois,'], ['o pai, | já *cego,', 'Gênesis 27:1'], ['quer *abençoar | Esaú.', 'Gênesis 27:4'],
  ['Jacó veste | a *roupa | do irmão,', 'Gênesis 27:15'], ['cobre as mãos | com *pele | de *cabrito', 'Gênesis 27:16'], ['e *mente:'], ['*“Eu sou | *Esaú”.', 'Gênesis 27:19'],
  ['E leva | a *bênção.', 'Gênesis 27:23'], ['Quando Esaú | descobre,'], ['chora *alto.', 'Gênesis 27:38'], ['E jura *matar | o irmão.', 'Gênesis 27:41'],
  ['Jacó *foge.', 'Gênesis 28:10'], ['De noite, | *sozinho,'], ['com uma *pedra | de travesseiro,', 'Gênesis 28:11'], ['ele sonha | com uma *escada', 'Gênesis 28:12'], ['que toca | o *céu.', 'Gênesis 28:12'],
  ['E Deus diz:'], ['*“Eis que | estou *contigo”.', 'Gênesis 28:15'],
  ['*Repara:'], ['Jacó *errou | feio,'], ['e mesmo assim | *Deus foi | atrás dele.'],
  ['E tu, o que | anda *trocando'], ['por uma *fome | de *agora?'], ['Me conta nos | *comentários.'],
  ['Se quer cuidar | disso'], ['um *dia | de cada vez,'], ['tem um *guia | na *bio.'], ['Vai lá se | fizer *sentido pra ti.'],
  ['No *próximo | episódio,'], ['Jacó passa a | *noite inteira | *lutando.', 'Gênesis 32:24'], ['E sai *mancando.', 'Gênesis 32:31'],
];

// ---------- ferramentas
const luz = (x, y, i = 0.8, o = {}) => ({ x, y, r: 1100, i, col: '#ffc070', rim: '#ffe6b4', fio: 4, ...o });
const pop = (t, q, d = 0.3, s = 1.5) => back(inv(t, q, q + d), s);
const chaoLuz = (g, x, y, r, a, col = '#ffdf9e') => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(1, 0.18); glow(g, 0, 0, r, col, a); g.restore(); };
const placa = (g, txt, x, y, p, { z = 80, cor = C.lime, tinta = '#10140b', rot = -0.04 } = {}) => { if (p <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(p, p); g.font = `900 ${z}px "Inter Tight"`; const w = g.measureText(txt).width + z; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 28; g.fillStyle = cor; g.beginPath(); g.roundRect(-w / 2, -z * 0.72, w, z * 1.44, 26); g.fill(); g.shadowBlur = 0; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, z * 0.06); g.restore(); };
const po = (g, t, x, w0, w1, y0, y1, a, n = 40) => { if (a <= 0) return; for (let i = 0; i < n; i++) { const p = (t * (0.4 + 0.3 * hash(i)) + hash(i + 2)) % 1; g.fillStyle = rgba('#ffe6b4', 0.85 * a * Math.sin(p * Math.PI)); g.beginPath(); g.arc(x + (hash(i + 3) - 0.5) * lerp(w0, w1, p), lerp(y0, y1, p), 2 + 3 * hash(i + 6), 0, TAU); g.fill(); } };
const tarde = (g, t, k = 1) => { fillAll(g, [[0, '#14211c'], [0.45, mix('#1c2c24', '#7a6a3a', k)], [0.68, mix('#2a2e1e', '#d98f49', k)], [1, '#14100a']]); glow(g, 540, 1220, 800, '#ffc46b', 0.3 * k); [0, 1, 2].forEach((i) => nuvem(g, 120 + i * 420 + 14 * Math.sin(t * 0.6 + i), 540 + 60 * (i % 2), 1.6, 0.7, 1)); };
const chao = (g, y = 1440, k = 0.55) => { hills(g, y - 170, 90, 14, '#3c4420', '#12160b'); terra(g, y, k, { topo: '#6a5a2e', meio: '#2c2a16', luz: 0.3 }); };
const tenda = (g, x, y, s, aberta = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#5a4026'; g.beginPath(); g.moveTo(-290, 0); g.quadraticCurveTo(-200, -200, 0, -360); g.quadraticCurveTo(200, -200, 290, 0); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,14,4,.5)'; g.lineWidth = 8; [-180, -90, 90, 180].forEach((a) => { g.beginPath(); g.moveTo(0, -360); g.quadraticCurveTo(a * 0.7, -200, a * 1.35, 0); g.stroke(); }); g.fillStyle = '#1c1008'; g.beginPath(); g.moveTo(-80, 0); g.lineTo(0, -230); g.lineTo(80, 0); g.fill(); g.fillStyle = `rgba(255,200,110,${0.85 * aberta})`; g.fill(); g.fillStyle = '#7a5a34'; g.beginPath(); g.moveTo(-80, 0); g.quadraticCurveTo(-70, -120, 0, -230); g.lineTo(-80 + 50 * (1 - aberta), 0); g.fill(); g.restore(); };
const caminho = (g) => { g.fillStyle = 'rgba(214,170,100,.30)'; g.beginPath(); g.moveTo(250, 1760); g.quadraticCurveTo(520, 1450, 800, 1220); g.lineTo(840, 1220); g.quadraticCurveTo(740, 1450, 740, 1760); g.fill(); };
const bebe = (g, x, y, s, t) => { g.save(); g.translate(x, y + 6 * Math.sin(t * 3)); g.scale(s, s); glow(g, 0, 0, 150, '#ffd68a', 0.6); g.fillStyle = '#e9dcbc'; g.beginPath(); g.ellipse(0, 18, 74, 44, -0.15, 0, TAU); g.fill(); g.strokeStyle = '#a8894f'; g.lineWidth = 7; [-18, 14, 44].forEach((a) => { g.beginPath(); g.moveTo(a, -18); g.quadraticCurveTo(a - 22, 20, a - 8, 56); g.stroke(); }); g.fillStyle = '#a06e47'; g.beginPath(); g.arc(-56, -12, 36, 0, TAU); g.fill(); g.strokeStyle = '#3a2010'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(-66, -16, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(-44, -16, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(-55, 0, 10, 0.2, Math.PI - 0.2); g.stroke(); g.restore(); };
const feixeLenha = (g, x, y, s, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (let i = 0; i < 6; i++) { g.save(); g.translate((hash(i) - 0.5) * 30, -40 + i * 15); g.rotate((hash(i + 4) - 0.5) * 0.25); g.fillStyle = i % 2 ? '#8a5a30' : '#6a4222'; g.beginPath(); g.roundRect(-85, -9, 170, 18, 9); g.fill(); g.fillStyle = '#d9a86a'; g.beginPath(); g.arc(85, 0, 8, 0, TAU); g.fill(); g.restore(); } g.strokeStyle = '#d9c089'; g.lineWidth = 7; [-30, 30].forEach((a) => { g.beginPath(); g.moveTo(a, -54); g.lineTo(a, 46); g.stroke(); }); g.restore(); };
const coracao = (g, x, y, s) => { if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, 0, 260, '#ffc46b', 0.5); g.fillStyle = '#ffb45a'; g.beginPath(); g.moveTo(0, 110); g.bezierCurveTo(-170, 6, -144, -130, -62, -124); g.bezierCurveTo(-26, -120, -6, -96, 0, -72); g.bezierCurveTo(6, -96, 26, -120, 62, -124); g.bezierCurveTo(144, -130, 170, 6, 0, 110); g.fill(); g.restore(); };
const monte = (g, topo = '#4a4a26') => { const f = g.createLinearGradient(0, 950, 0, 1900); f.addColorStop(0, topo); f.addColorStop(1, '#0e1008'); g.fillStyle = f; g.beginPath(); g.moveTo(-300, 1830); g.quadraticCurveTo(320, 1560, 800, 1080); g.quadraticCurveTo(900, 1000, 1400, 1010); g.lineTo(1400, 2900); g.lineTo(-300, 2900); g.fill(); };
const prato = (g, x, y, s, t) => { g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, -20, 330, '#ff9a3c', 0.5); g.fillStyle = '#8a4a24'; g.beginPath(); g.moveTo(-190, -20); g.quadraticCurveTo(-150, 120, -60, 130); g.lineTo(60, 130); g.quadraticCurveTo(150, 120, 190, -20); g.fill(); g.fillStyle = '#5a2c14'; g.beginPath(); g.ellipse(0, -20, 190, 46, 0, 0, TAU); g.fill(); g.fillStyle = '#b8481c'; g.beginPath(); g.ellipse(0, -16, 168, 36, 0, 0, TAU); g.fill(); for (let i = 0; i < 40; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 50)); g.fillStyle = i % 2 ? '#d9702c' : '#8e3414'; g.beginPath(); g.ellipse(Math.cos(a) * r * 150, -16 + Math.sin(a) * r * 29, 11, 6, a, 0, TAU); g.fill(); } g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const p = (t * 0.45 + i * 0.25) % 1; g.strokeStyle = `rgba(255,236,200,${0.45 * Math.sin(p * Math.PI)})`; g.lineWidth = 14; g.beginPath(); for (let k = 0; k < 12; k++) g.lineTo(-90 + i * 60 + 18 * Math.sin(k * 0.6 + t * 3 + i), -50 - p * 170 - k * 11); g.stroke(); } g.restore(); };
const ESAU = { robe: '#8a4a24', mantle: '#5a2c14', skin: '#a05a34', hair: '#8a3614', beard: 1 }, JACO = { robe: '#c2ad84', mantle: '#4a5a6a', skin: '#a8714a', hair: '#241810' };
const PAI = { robe: '#8d7350', mantle: '#6b3f26', skin: '#96623e', hair: '#e6ded0', beard: 1, long: 1, belt: '#3d2a16' };
const F = (g, x, y, s, p, o, L) => s > 0.05 && fig(g, x, y, s, p, o, L);
const fogo = (g, x, y, s, t) => embers(g, x, y, s, 1, t, { sparks: 1 });
const panela = (g, x, y, s, t) => { fogo(g, x, y + 20, 0.6 * s, t); prato(g, x, y - 90 * s, 0.62 * s, t); };
// o direito do filho mais velho: um rolo com selo
const direito = (g, x, y, s) => { if (s <= 0.02) return; g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, 0, 220, '#ffd68a', 0.6); g.fillStyle = '#e9dcbc'; g.beginPath(); g.roundRect(-95, -60, 190, 120, 12); g.fill(); g.fillStyle = '#b8925a'; [-100, 78].forEach((q) => { g.beginPath(); g.roundRect(q, -74, 22, 148, 11); g.fill(); }); g.strokeStyle = '#7a5a34'; g.lineWidth = 7; [-28, -6, 16].forEach((q) => { g.beginPath(); g.moveTo(-58, q); g.lineTo(58, q); g.stroke(); }); g.fillStyle = '#a8301c'; g.beginPath(); g.arc(0, 44, 20, 0, TAU); g.fill(); g.restore(); };
const pelos = (g, x, y, s, k) => { if (k <= 0) return; g.save(); g.globalAlpha = k; g.strokeStyle = '#d9c19a'; g.lineWidth = 2.2 * s / 3; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 20)) * 7 * s; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 1.5 * s, py + 2.6 * s); g.stroke(); } g.restore(); };
const escada = (g, t, k) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; const topo = lerp(1560, 120, k); [-1, 1].forEach((d) => { g.strokeStyle = 'rgba(255,224,160,.75)'; g.lineWidth = 14; g.beginPath(); g.moveTo(650 + d * 170, 1600); g.lineTo(540 + d * 48, topo); g.stroke(); }); for (let i = 0; i < 17; i++) { const u = i / 17, y = 1560 - u * 1440; if (y < topo) break; const w = lerp(160, 50, u), x = lerp(650, 540, u); g.strokeStyle = `rgba(255,224,160,${0.7 - 0.3 * u})`; g.lineWidth = 9 - 4 * u; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); } for (let i = 0; i < 6; i++) { let u = (t * 0.11 + i / 6) % 1; if (i % 2) u = 1 - u; const y = 1560 - u * 1440; if (y > topo) glow(g, lerp(650, 540, u) + (i % 2 ? 40 : -40) * (1 - u), y, 62, '#fff0c8', 0.8 * Math.sin(u * Math.PI)); } g.restore(); };
const pedra = (g, x, y) => { g.fillStyle = '#6a5c46'; g.beginPath(); g.ellipse(x, y, 92, 48, -0.06, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,220,160,.22)'; g.beginPath(); g.ellipse(x - 14, y - 18, 56, 17, -0.1, 0, TAU); g.fill(); };
const campo = (g, t, k = 0.5) => { tarde(g, t, k); chao(g, 1440); };

// ---------- cenas
const s1 = (g, t) => { // 0: o futuro por um prato
  noite(g, t, 120); raio(g, 540, -80, 1660, 170, 800, 0.8); terra(g, 1450, 0.45, { luz: 0.35 }); chaoLuz(g, 540, 1650, 500, 0.8);
  const v = seg(t, 0.55, 2.6, io); F(g, 270, 1665, 6.6, breathe(PZ.stand, t), ESAU, luz(540, 800, 0.85, { dark: 0.35 })); F(g, 830, 1665, 6, breathe(PZ.stand, t + 1), JACO, luz(540, 800, 0.85, { face: -1, dark: 0.35 }));
  direito(g, lerp(330, 750, v), 960 - 90 * Math.sin(v * Math.PI), 1); prato(g, lerp(750, 330, v), 990 + 60 * Math.sin(v * Math.PI), 0.62, t);
  placa(g, 'TROCOU?', 540, 660, pop(t, 0.02) * (1 - seg(t, 2.2, 2.35)), { z: 124 }); placa(g, 'por um prato!', 540, 660, pop(t, 2.4, 0.35, 2), { z: 92 }); faiscas(g, 540, 660, 2.45, t, 50, 620, 0.9);
};
const s2 = (g, t) => { // 3.9: bloco 2, episódio 3
  E.parede(g, t, 0.9); const sai = seg(t, 5.1, 5.6, io); if (t > 3.95 && sai < 1) K.cartao(g, K.mini('ep6', (z) => EP6.capas.reels(z)), lerp(540, 300, sai), 1080, 560 * (1 - 0.8 * sai), { n: 2, giro: Math.cos((1 - outC(inv(t, 3.95, 4.3))) * Math.PI / 2), apaga: 0.15 });
  placa(g, 'já viu o 2?', 540, 610, pop(t, 4.2) * (1 - seg(t, 5.1, 5.25)), { z: 64, cor: C.cream });
  placa(g, 'BLOCO 2', 540, 800, pop(t, 5.55, 0.35), { z: 150, cor: C.cream, rot: -0.03 }); placa(g, 'EPISÓDIO 3', 540, 1030, pop(t, 4.85 + 1.0, 0.35), { z: 120 }); faiscas(g, 540, 1030, 5.9, t, 60, 680, 1); placa(g, 'Jacó e Esaú', 540, 1230, pop(t, 6.6), { z: 64, rot: 0 });
  if (t > 8.0) { const a = seg(t, 8.8, 8.9) * (1 - seg(t, 8.95, 9.15)); g.save(); g.translate(540, 1560 + 14 * a); const k = pop(t, 8.06); g.scale(k, k); tijolo(g, 0, 0, 500, 160, { texto: 'SEGUIR', letra: 100, calor: 0.8, queima: seg(t, 8.85, 9.1), rot: -0.015 }); g.restore(); faiscas(g, 540, 1560, 8.9, t, 50, 620, 0.9); }
};
const s3 = (g, t) => { // 10.3: gêmeos
  noite(g, t, 140); raio(g, 540, -80, 1700, 180, 880, 0.75); hills(g, 1290, 80, 9, '#23281a', '#12160d'); terra(g, 1460, 0.45, { luz: 0.35 }); chaoLuz(g, 540, 1640, 500, 0.8); po(g, t, 540, 140, 620, 450, 1550, 0.8);
  const j = seg(t, 13.8, 14.6, outC); bebe(g, 370, 1270, 2.3 * clamp(pop(t, 11.0, 0.4)), t); if (t > 12.2) glow(g, 370, 1280, 260, '#d9541c', 0.45 * seg(t, 12.2, 12.6)); if (t > 13.8) bebe(g, lerp(1240, 750, j), 1290, 2.1, t + 1.4);
  if (t > 15.6) { g.strokeStyle = C.lime; g.lineWidth = 12; g.lineCap = 'round'; const k = seg(t, 15.6, 16.3); g.beginPath(); g.moveTo(640, 1300); g.quadraticCurveTo(560, 1440, lerp(640, 470, k), lerp(1300, 1350, k)); g.stroke(); }
  placa(g, 'GÊMEOS', 540, 730, pop(t, 11.15) * (1 - seg(t, 12.1, 12.25)), { z: 140 }); placa(g, '1º ESAÚ', 370, 900, pop(t, 12.3) * (1 - seg(t, 16.0, 16.1)), { z: 84 }); placa(g, '2º JACÓ', 740, 1060, pop(t, 14.0) * (1 - seg(t, 16.0, 16.1)), { z: 84, cor: C.cream }); placa(g, 'o calcanhar', 540, 800, pop(t, 16.2), { z: 100, cor: C.cream });
};
const s4 = (g, t) => { // 17.5: chega do campo
  campo(g, t, 0.75); raio(g, 860, -80, 1100, 130, 480, 0.55); tenda(g, 860, 1480, 0.85, 0.9); const w = seg(t, 17.6, 20.6, outC), x = lerp(40, 340, w);
  F(g, x, 1670, 6.4, w < 1 ? anda({ ...PZ.sad }, t, 0.8, 5) : breathe(PZ.sad, t * 1.8), ESAU, luz(800, 900, 0.85, { dark: 0.3 }));
  if (t > 20.9) { panela(g, 690, 1640, 1.15 * clamp(pop(t, 21.2, 0.4)), t); F(g, 890, 1670, 6, { ...breathe(PZ.stand, t), aF: [30, -48 + 6 * Math.sin(t * 5)] }, JACO, luz(690, 1400, 0.95, { face: -1, dark: 0.3 })); }
  placa(g, 'cansado', 420, 780, pop(t, 20.15) * (1 - seg(t, 21.3, 21.4)), { z: 100, cor: C.cream }); placa(g, 'no fogo', 620, 780, pop(t, 22.3), { z: 100 });
};
const s5 = (g, t) => { // 23.1: a proposta
  fillAll(g, [[0, '#0d0f0a'], [0.55, '#2c1a0c'], [1, '#0c0704']]); glow(g, 540, 1420, 800, '#ff9a3c', 0.4 * flick(t)); terra(g, 1470, 0.4, { luz: 0.3 }); panela(g, 540, 1650, 1.15, t);
  F(g, 220, 1670, 6.6, { ...breathe(PZ.sad, t), aF: [32, -52] }, ESAU, luz(540, 1400, 0.95, { dark: 0.3 })); F(g, 860, 1670, 6.6, { ...breathe(PZ.stand, t + 1), ...(t > 26 ? { aF: [34, -68] } : {}) }, JACO, luz(540, 1400, 0.95, { face: -1, dark: 0.3 }));
  placa(g, '“um prato”', 330, 800, pop(t, 23.65) * (1 - seg(t, 24.5, 24.6)), { z: 82, cor: C.cream }); placa(g, 'o preço:', 700, 720, pop(t, 25.15) * (1 - seg(t, 26.0, 26.1)), { z: 82, cor: C.cream }); if (t > 26.1) { direito(g, 540, 900, 1.5 * clamp(pop(t, 26.6, 0.4), 0, 1.15)); placa(g, 'VENDE-ME', 540, 680, pop(t, 26.15), { z: 112 }); }
};
const s6 = (g, t) => { // 28.1: vendeu, comeu, foi embora
  campo(g, t, 0.4); const troca = seg(t, 30.7, 31.5, io), sai = seg(t, 35.2, 36.8);
  F(g, 830, 1670, 6, breathe(PZ.stand, t + 1), JACO, luz(540, 1100, 0.9, { face: -1, dark: 0.35 }));
  F(g, lerp(270, -160, sai), 1670, 6.4, sai > 0 ? anda(PZ.stand, t, 1, 7) : breathe(PZ.stand, t), ESAU, luz(540, 1100, 0.9, { face: sai > 0 ? -1 : 1, dark: 0.35 }));
  if (t < 33.7) { direito(g, lerp(330, 760, troca), 1330 - 420 * Math.sin(troca * Math.PI), 1); if (t > 31.9) { const k = seg(t, 31.9, 32.6, outC); prato(g, lerp(760, 340, k), 1340, 0.65, t); } }
  else if (t < 35.2) prato(g, 340, 1340, 0.65 * (1 - seg(t, 34.9, 35.2)), t);
  placa(g, 'o direito', 540, 720, pop(t, 28.9) * (1 - seg(t, 30.5, 30.6)), { z: 100, cor: C.cream }); placa(g, 'VENDEU', 540, 720, pop(t, 31.15, 0.3, 2) * (1 - seg(t, 31.9, 32)), { z: 140 }); placa(g, 'pão e lentilha', 540, 720, pop(t, 32.2) * (1 - seg(t, 33.6, 33.7)), { z: 80, cor: C.cream });
  [['comeu', 33.75], ['bebeu', 34.45], ['levantou', 35.1]].forEach(([x, q], i) => placa(g, x, 220 + 320 * i, 720, pop(t, q) * (1 - seg(t, 36.0, 36.15)), { z: 66, cor: i % 2 ? C.lime : C.cream })); placa(g, 'foi embora', 540, 720, pop(t, 36.1), { z: 96 });
};
const interior = (g, t, k = 1) => { E.parede(g, t, 0.75); raio(g, 700, -80, 1650, 140, 620, 0.55 * k); terra(g, 1500, 0.4, { luz: 0.3 }); fogo(g, 940, 1650, 0.6, t); };
const velho = (g, t) => { g.fillStyle = '#4a2f18'; g.beginPath(); g.roundRect(620, 1530, 320, 90, 18); g.fill(); F(g, 780, 1665, 6.4, breathe(PZ.sad, t * 0.8), PAI, luz(500, 1000, 0.85, { face: -1, dark: 0.35 })); };
const s7 = (g, t) => { // 37: o pai cego
  interior(g, t); velho(g, t); F(g, 210, 1670, 6.2, breathe(PZ.olha, t), ESAU, luz(700, 900, 0.7 * seg(t, 39.4, 40.2), { dark: 0.5 }));
  placa(g, 'anos depois', 540, 720, pop(t, 37.05) * (1 - seg(t, 38.6, 38.75)), { z: 90, cor: C.cream }); placa(g, 'cego', 700, 760, pop(t, 38.85) * (1 - seg(t, 39.4, 39.5)), { z: 120 }); placa(g, 'a bênção', 540, 720, pop(t, 39.7), { z: 100 });
};
const s8 = (g, t) => { // 41: o disfarce e a mentira
  interior(g, t, 0.6 + 0.4 * seg(t, 47.3, 48.2)); velho(g, t); const w = seg(t, 44.9, 46.0, io), x = lerp(260, 480, w), rou = seg(t, 42.0, 42.6);
  const braco = t > 43.2 ? { aF: [32, -52], aB: [28, -50] } : {}; F(g, x, 1670, 6.4, { ...breathe(PZ.stand, t), ...braco }, rou >= 0.5 ? { ...JACO, robe: ESAU.robe, mantle: ESAU.mantle } : JACO, luz(780, 900, 0.85, { dark: 0.3 }));
  pelos(g, x + 32 * 6.4, 1670 - 52 * 6.4, 6.4, seg(t, 43.9, 44.4));
  faiscas(g, x, 1350, 42.3, t, 40, 420, 0.7); if (t > 47.0) { const k = seg(t, 47.3, 48.0); glow(g, 700, 1150, 520, '#ffe2a8', 0.7 * k); }
  placa(g, 'a roupa', 380, 760, pop(t, 42.1) * (1 - seg(t, 43.2, 43.3)), { z: 92, cor: C.cream }); placa(g, 'pele de cabrito', 460, 760, pop(t, 43.95) * (1 - seg(t, 45.1, 45.2)), { z: 78, cor: C.cream }); placa(g, 'MENTIU', 470, 740, pop(t, 45.25, 0.3, 2) * (1 - seg(t, 46.0, 46.1)), { z: 130 }); placa(g, '“sou Esaú”', 440, 760, pop(t, 46.1) * (1 - seg(t, 46.9, 47)), { z: 92 }); placa(g, 'a bênção', 540, 720, pop(t, 47.45), { z: 110 }); faiscas(g, 540, 720, 47.9, t, 60, 660, 1);
};
const s9 = (g, t) => { // 48.5: Esaú descobre
  fillAll(g, [[0, '#0b0907'], [0.55, '#3a140a'], [1, '#100604']]); glow(g, 540, 1200, 760, '#d9541c', 0.35 * flick(t)); hills(g, 1290, 80, 5, '#24120a', '#0e0704'); terra(g, 1470, 0.4, { luz: 0.25 });
  const chora = seg(t, 50.0, 50.4), tr = chora * (1 - seg(t, 51.3, 51.5)) * Math.sin(t * 34) * 8; F(g, 540 + tr, 1670, 7.6, { ...breathe(PZ.sad, t * 2.4) }, ESAU, luz(540, 800, 0.9, { dark: 0.3 }));
  if (chora > 0) for (let i = 0; i < 9; i++) { const p = (t * 1.1 + i / 9) % 1; glow(g, 560 + (i % 2 ? 46 : -10) + 20 * hash(i), 1100 + 300 * p, 17, '#bfe0ff', 0.7 * (1 - p) * chora * (1 - seg(t, 51.3, 51.5))); }
  placa(g, 'descobriu', 540, 720, pop(t, 49.2) * (1 - seg(t, 50.0, 50.1)), { z: 100, cor: C.cream }); placa(g, 'chorou alto', 540, 720, pop(t, 50.15) * (1 - seg(t, 51.6, 51.7)), { z: 90, cor: C.cream }); placa(g, 'JUROU MATAR', 540, 720, pop(t, 51.75, 0.3, 2), { z: 96 });
};
const deitado = (g, t) => { pedra(g, 300, 1570); g.save(); g.translate(720, 1570); g.rotate(-Math.PI / 2); F(g, 0, 0, 4.6, PZ.stand, JACO, luz(0, -300, 0.7, { dark: 0.3, shadow: 0 })); g.restore(); };
const s10 = (g, t) => { // 52.9: fuga e sonho
  noite(g, t, 190); if (t < 54.2) { hills(g, 1290, 90, 17, '#1c2216', '#0c0f08'); terra(g, 1460, 0.4, { luz: 0.3 }); caminho(g); const w = seg(t, 52.96, 54.3); F(g, lerp(200, 640, w), 1670 - 120 * w, 6, anda(PZ.stand, t, 1.3, 11), JACO, luz(900, 600, 0.8, { dark: 0.35 })); placa(g, 'FUGIU', 540, 720, pop(t, 53.3), { z: 130 }); return; }
  const k = seg(t, 57.3, 59.5, io); raio(g, 540, -80, 1500, 90 + 100 * k, 300 + 500 * k, 0.3 + 0.6 * k); hills(g, 1400, 70, 17, '#1c2216', '#0c0f08'); terra(g, 1540, 0.35, { luz: 0.3 }); escada(g, t, seg(t, 58.0, 59.4, outC)); glow(g, 540, 130, 520, '#ffe2a8', 0.7 * seg(t, 58.9, 59.6)); deitado(g, t);
  placa(g, 'sozinho', 540, 800, pop(t, 54.95) * (1 - seg(t, 55.7, 55.8)), { z: 100, cor: C.cream }); placa(g, 'uma pedra', 370, 1300, pop(t, 55.9) * (1 - seg(t, 57.0, 57.1)), { z: 74, cor: C.cream }); placa(g, 'UMA ESCADA', 540, 660, pop(t, 58.2) * (1 - seg(t, 59.8, 59.95)), { z: 96 });
};
const s11 = (g, t) => { // 60.1: estou contigo
  noite(g, t, 160); const a = seg(t, 60.2, 61.4); glow(g, 540, 200, 1000, '#ffe2a8', 0.7 * a); raio(g, 540, -80, 1720, 220, 1050, 0.3 + 0.7 * a); hills(g, 1400, 70, 17, '#23281a', '#0c0f08'); terra(g, 1540, 0.4, { luz: 0.4 }); escada(g, t, 1); deitado(g, t); po(g, t, 540, 200, 700, 300, 1550, a, 60);
  placa(g, 'ESTOU', 540, 720, pop(t, 61.8, 0.3), { z: 120, cor: C.cream }); placa(g, 'CONTIGO', 540, 920, pop(t, 62.1, 0.35, 2), { z: 140 }); faiscas(g, 540, 920, 62.15, t, 70, 740, 1);
};
const s12 = (g, t) => { // 63.1: repara
  tarde(g, t, 0.55); chao(g, 1440); caminho(g); const w = seg(t, 63.2, 67.8, (x) => x), x = lerp(330, 680, w); raio(g, lerp(100, x, seg(t, 65.3, 66.8, io)), -80, 1700, 110, 420, 0.3 + 0.6 * seg(t, 65.3, 66.6)); chaoLuz(g, x, 1660, 330, 0.8 * seg(t, 66.0, 66.8)); F(g, x, 1670, 6.8, anda(PZ.sad, t, 0.7, 5), JACO, luz(x, 600, 0.9, { dark: 0.35 }));
  placa(g, 'REPARA', 540, 720, pop(t, 63.2) * (1 - seg(t, 64.0, 64.1)), { z: 124 }); placa(g, 'errou feio', 540, 720, pop(t, 64.4) * (1 - seg(t, 65.3, 65.4)), { z: 100, cor: C.cream }); placa(g, 'e Deus', 540, 700, pop(t, 66.3), { z: 90, cor: C.cream }); placa(g, 'foi atrás', 540, 880, pop(t, 66.9, 0.35, 2), { z: 110 });
};
const s13 = (g, t) => { // 67.9: o que tu anda trocando
  fillAll(g, [[0, '#0d0f0a'], [0.55, '#2a1c0e'], [1, '#0c0704']]); glow(g, 540, 1100, 760, '#ffc46b', 0.25); terra(g, 1540, 0.4, { luz: 0.3 }); const k = Math.sin((t - 68) * 2.4) * 0.12 * (1 - seg(t, 70.0, 70.6)) + 0.14 * seg(t, 70.0, 70.6);
  g.fillStyle = '#8a6a3a'; g.fillRect(526, 1000, 28, 560); g.save(); g.translate(540, 1000); g.rotate(-k); g.fillRect(-350, -12, 700, 24); g.restore(); const yl = 1000 + Math.sin(k) * 340, yr = 1000 - Math.sin(k) * 340; g.strokeStyle = '#b8925a'; g.lineWidth = 6; [[200, yl], [880, yr]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 90, y + 250); g.moveTo(x, y); g.lineTo(x + 90, y + 250); g.stroke(); g.fillStyle = '#8a6a3a'; g.beginPath(); g.ellipse(x, y + 252, 115, 20, 0, 0, TAU); g.fill(); });
  prato(g, 200, yl + 185, 0.52, t); direito(g, 880, yr + 180, 0.85);
  placa(g, 'E TU?', 540, 700, pop(t, 68.1) * (1 - seg(t, 68.95, 69.05)), { z: 130 }); placa(g, 'trocando o quê?', 540, 700, pop(t, 69.1) * (1 - seg(t, 70.8, 70.9)), { z: 80, cor: C.cream }); placa(g, 'comenta aqui', 540, 700, pop(t, 70.95), { z: 90 }); E.interroga(g, 540, 820, 150, inv(t, 69.9, 70.2) * (1 - seg(t, 70.8, 70.9)));
};
const s14 = (g, t) => { // 72.3: o guia
  E.parede(g, t, 0.9); raio(g, 540, -80, 1700, 220, 900, 0.65); po(g, t, 540, 200, 640, 500, 1600, 0.8, 60); terra(g, 1540, 0.4, { luz: 0.3 }); fogo(g, 150, 1620, 0.55, t); fogo(g, 930, 1620, 0.55, t + 3);
  if (t < 74.9) for (let i = 0; i < 5; i++) { const k = pop(t, 73.0 + 0.3 * i); if (k > 0) { g.save(); g.globalAlpha = 1 - seg(t, 74.65, 74.9); g.translate(180 + i * 165, 1480 - i * 110); g.scale(k, k); glow(g, 0, 0, 120, '#ffc46b', 0.5); g.fillStyle = i === 4 ? C.lime : C.cream; g.beginPath(); g.roundRect(-72, -30, 144, 60, 18); g.fill(); g.fillStyle = '#10140b'; g.font = '900 40px "Inter Tight"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`dia ${i + 1}`, 0, 3); g.restore(); } }
  placa(g, 'um dia por vez', 540, 1530, pop(t, 75.9), { z: 66, cor: C.cream, rot: 0.02 });
};
const s15 = (g, t) => { // 77.6: próximo, a luta
  E.parede(g, t, 0.9); const p = pop(t, 77.7, 0.35, 1.2); K.cartao(g, null, 540, 1060, 640 * clamp(p, 0, 1.05), { n: 4, rot: 0.02 * Math.sin(t * 2) });
  if (p > 0.9) { g.save(); g.beginPath(); g.roundRect(540 - 315, 1060 - 365, 630, 786, 34); g.clip(); noite(g, t, 90); glow(g, 540, 1150, 440, '#ffd68a', 0.3); hills(g, 1270, 70, 21, '#23281a', '#0c0f08'); const l = seg(t, 80.9, 81.6), e = 18 * Math.sin(t * 5) * (1 - l); F(g, 470 + e - 60 * l, 1440, 4.8, { ...PZ.empurra }, JACO, luz(540, 900, 0.8, { dark: 0.45 })); glow(g, 640 + e, 1250, 200, '#ffe2a8', 0.55 * (1 - l)); F(g, 620 + e, 1440, 5.2, { ...PZ.empurra }, { robe: '#f3ead2', mantle: '#d8cba8', skin: '#e9cfa0', hair: '#f6efdc', long: 1 }, luz(540, 900, 0.9, { face: -1, dark: 0.15, a: 0.8 * (1 - l) })); g.restore(); }
  placa(g, 'a noite toda', 540, 1560, pop(t, 79.8) * (1 - seg(t, 80.9, 81.0)), { z: 80, cor: C.cream }); placa(g, 'SAI MANCANDO', 540, 1560, pop(t, 81.5, 0.3, 2), { z: 88 }); faiscas(g, 540, 1560, 81.55, t, 50, 620, 0.9);
};

const T0 = 82.45, TF = 82.6, DUR = 86;
// capa: arquivo 9:16 com tudo no miolo 4:5 (y de 285 a 1635)
export const capa = (g) => {
  const t = 2; fillAll(g, [[0, '#0d100b'], [0.55, '#33200e'], [1, '#0e0804']]); glow(g, 540, 1300, 800, '#ff9a3c', 0.45); raio(g, 540, -80, 1500, 160, 700, 0.6); terra(g, 1500, 0.4, { luz: 0.3 });
  F(g, 215, 1610, 5.6, { ...PZ.sad, aF: [32, -52] }, ESAU, luz(540, 1250, 0.95, { dark: 0.25 })); F(g, 865, 1610, 5.6, { ...PZ.stand, aF: [34, -68] }, JACO, luz(540, 1250, 0.95, { face: -1, dark: 0.25 })); prato(g, 540, 1330, 1.0, t); direito(g, 540, 1030, 1.05);
  g.save(); g.translate(0, 170); tituloCapa(g, ['Trocou tudo', 'por um prato', '*de comida']); g.restore(); placa(g, 'BLOCO 2 · EP. 3', 540, 350, 1, { z: 52, rot: 0 });
};

const Z = (d, a = 1.0, b = 1.06, y = 1150) => [[0, a, 540, y], [d, b, 540, y]];
const CENAS = [
  [0, s1, 0, [[0, 1.2, 540, 1100], [1.2, 1.0, 540, 1100], [3.9, 1.07, 540, 1100]]], [3.9, s2, 0.22, Z(6.3, 1.0, 1.04, 1050)], [10.3, s3, 0.22, Z(7.2, 1.0, 1.08)], [17.5, s4, 0.22, Z(5.6, 1.0, 1.06, 1200)], [23.1, s5, 0.22, Z(5.0, 1.0, 1.08, 1150)],
  [28.1, s6, 0.22, Z(8.8, 1.0, 1.05, 1150)], [36.9, s7, 0.25, Z(4.1, 1.0, 1.07, 1200)], [41.0, s8, 0.22, Z(7.4, 1.0, 1.08, 1150)], [48.4, s9, 0.2, Z(4.5, 1.0, 1.12, 1200)], [52.9, s10, 0.25, Z(7.2, 1.0, 1.06, 1100)],
  [60.1, s11, 0.25, Z(3.0, 1.0, 1.06, 1050)], [63.1, s12, 0.25, Z(4.7, 1.0, 1.08, 1200)], [67.85, s13, 0.22, Z(4.5, 1.0, 1.05, 1100)], [72.3, s14, 0.25, Z(5.3, 1.0, 1.06, 1100)], [77.6, s15, 0.22, Z(4.85, 1.0, 1.04, 1150)],
  [T0, encerramento({ t0: T0 + 9, tf: TF, ref: 'Gênesis 25 a 28' }), 0.22, [[0, 1, 540, 960], [3, 1, 540, 960]]],
];
const V = estilo({ falas, palavras, fimFalas: T0, dur: DUR, cenas: CENAS.map(([t, fn, fusao]) => ({ t, fn, fusao })), camera: CENAS.flatMap(([t0, , , cam]) => cam.map(([d, ...r], i) => [i ? t0 + d : t0, ...r])), cortes: CENAS.slice(1).map(([t]) => t) });
const init0 = V.init, draw0 = V.draw;
V.init = async () => { await init0(); await usarCapa('capa-guia.jpg'); };
V.draw = (g, t) => { draw0(g, t); guiaNaTela(g, t, { entra: 10.3, sai: 77.5, canto: [955, 570, 196], foco: [540, 990, 700], fala: [74.7, 77.5] }); };
export default Object.assign(V, { capas: { reels: capa } });
