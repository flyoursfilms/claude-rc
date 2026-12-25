// CONTEÚDO DO VÍDEO: "Noé" (Bíblia sem Arrodeio, episódio 4)
import { W, H, clamp, lerp, inv, smooth, outC, inC, io, back, seg, hash, flick, mix, rgba, C, TAU, glow, fillAll, stars, hills, embers, fig, breathe, lit, raio, nuvem, tijolo, faiscas, poeira, terra, arca, PZ, anda, noite, encerramento, tituloCapa, bicho, estilo, E, K, EP1, EP2, EP3 } from './base.js';
import palavras from '../palavras.json';

const falas = [
  ['*Quem fechou | a *porta da | arca', 'Gênesis 7:16'], ['*não foi *Noé.', 'Gênesis 7:16'],
  ['Esse é o | *episódio *4 | da série'], ['*Bíblia *sem *Arrodeio.'], ['*Segue pra não | perder o *próximo.'],
  ['A terra tava | cheia de *violência,', 'Gênesis 6:11'], ['e isso *pesou | no coração | de *Deus.', 'Gênesis 6:6'],
  ['“Noé, porém, | achou *graça”.', 'Gênesis 6:8'],
  ['Aí Deus manda | fazer uma *arca.', 'Gênesis 6:14'], ['Dá a *medida,', 'Gênesis 6:15'], ['os três *andares,', 'Gênesis 6:16'], ['a *porta.', 'Gênesis 6:16'],
  ['*Leme?'], ['O texto não | fala de *nenhum.'], ['Noé ia ter | que *confiar | em quem *guiava.'],
  ['E lembra que | eu falei que'], ['não era só | um *casal | de cada animal?'],
  ['Dos animais *limpos,', 'Gênesis 7:2'], ['foram *“sete | e *sete”.', 'Gênesis 7:2'], ['Um *casal só | era dos outros.', 'Gênesis 7:2'],
  ['Entraram Noé, | a *mulher,', 'Gênesis 7:7'], ['os três *filhos | e as *noras.', 'Gênesis 7:7'], ['*Oito pessoas.', '1 Pedro 3:20'],
  ['E então:'], ['“o *Senhor o | fechou *dentro”.', 'Gênesis 7:16'], ['Foi *Deus | quem fechou.', 'Gênesis 7:16'],
  ['A chuva durou | *quarenta *dias.', 'Gênesis 7:17'], ['Mas dentro da | arca eles passaram', 'Gênesis 7:11 e 8:14'], ['mais de um | *ano.', 'Gênesis 7:11 e 8:14'],
  ['Até que vem | a frase mais | *bonita:'], ['*“lembrou-se Deus | de Noé”.', 'Gênesis 8:1'],
  ['Não é que | Ele tinha *esquecido.'], ['É que chegou | a hora de *agir.'],
  ['E o *arco-íris?', 'Gênesis 9:13'], ['Em *hebraico,'], ['é a mesma | palavra do | *arco de *guerra.'],
  ['É como se | Deus pendurasse | o *arco', 'Gênesis 9:13'], ['nas nuvens | e dissesse:', 'Gênesis 9:13'], ['*nunca *mais.', 'Gênesis 9:15'],
  ['Se tu tá | no meio da | *chuva,'], ['sem *leme | na mão, *calma.'], ['Quem fechou | a porta também'], ['sabe a hora | de *abrir.'],
  ['*Manda pra alguém | que tá esperando | a *chuva passar.'], ['No *próximo episódio, | *Abraão.'], ['E já adianto:'], ['ele saiu de | *casa sem | saber pra *onde.', 'Hebreus 11:8'],
];

// ---------- ferramentas
const luz = (x, y, i = 0.8, o = {}) => ({ x, y, r: 1100, i, col: '#ffc070', rim: '#ffe6b4', fio: 4, ...o });
const pop = (t, q, d = 0.3, s = 1.5) => back(inv(t, q, q + d), s);
const chaoLuz = (g, x, y, r, a, col = '#ffdf9e') => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(1, 0.18); glow(g, 0, 0, r, col, a); g.restore(); };
const placa = (g, txt, x, y, p, { z = 80, cor = C.lime, tinta = '#10140b', rot = -0.04 } = {}) => { if (p <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(p, p); g.font = `900 ${z}px "Inter Tight"`; const w = g.measureText(txt).width + z; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 28; g.fillStyle = cor; g.beginPath(); g.roundRect(-w / 2, -z * 0.72, w, z * 1.44, 26); g.fill(); g.shadowBlur = 0; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, z * 0.06); g.restore(); };
const xis = (g, x, y, r, k) => { if (k <= 0) return; g.save(); g.strokeStyle = C.lime; g.lineWidth = 22; g.lineCap = 'round'; const a = clamp(k * 2), b = clamp(k * 2 - 1); g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); if (b > 0) { g.moveTo(x + r, y - r); g.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); } g.stroke(); g.restore(); };
const NOE = { robe: '#8d7350', mantle: '#6b3f26', skin: '#96623e', hair: '#cfc6b4', beard: 1, long: 1, belt: '#3d2a16' };
const FAM = [NOE, { robe: '#a98a63', mantle: '#7a4a5a', skin: '#a06e47', hair: '#2a1a10', hood: 1 }, { robe: '#6d7d4b', mantle: '#3f4a2b', skin: '#94623f', hair: '#1c120b', beard: 1 }, { robe: '#9a7a4c', mantle: '#8a3d22', skin: '#8d5f3f', hair: '#2e1c12', beard: 1 }, { robe: '#57604a', mantle: '#38452f', skin: '#a8714a', hair: '#3a2415', beard: 1 }, { robe: '#b39a70', mantle: '#4a5a6a', skin: '#9c6843', hair: '#1a120c', hood: 1 }, { robe: '#8a5a42', mantle: '#a37a3c', skin: '#a06e47', hair: '#241810', hood: 1 }, { robe: '#c2ad84', mantle: '#76864f', skin: '#8a5a3a', hair: '#15100c', hood: 1 }];

// ---------- A arca grande: casco, três andares, porta lateral. origem: fundo do casco, ao centro. 900 x 440
const PY = -150, PW = 150, PH = 190;
const arcao = (q, abre = 0, aceso = 1) => {
  const casco = () => { q.beginPath(); q.moveTo(-450, -250); q.quadraticCurveTo(-420, -20, -300, 0); q.lineTo(300, 0); q.quadraticCurveTo(420, -20, 450, -250); q.closePath(); };
  q.fillStyle = '#7b5533'; casco(); q.fill(); q.save(); casco(); q.clip(); q.strokeStyle = 'rgba(30,14,4,.55)'; q.lineWidth = 5; for (let y = -220; y < 0; y += 34) { q.beginPath(); q.moveTo(-460, y); q.quadraticCurveTo(0, y + 16, 460, y); q.stroke(); } q.restore();
  q.fillStyle = '#8f6640'; q.fillRect(-340, -370, 680, 122); q.strokeStyle = 'rgba(30,14,4,.45)'; q.lineWidth = 4; for (let x = -310; x < 340; x += 40) { q.beginPath(); q.moveTo(x, -370); q.lineTo(x, -250); q.stroke(); }
  q.fillStyle = '#5c3d22'; q.beginPath(); q.moveTo(-390, -362); q.lineTo(-270, -440); q.lineTo(270, -440); q.lineTo(390, -362); q.closePath(); q.fill();
  [-250, -150, 150, 250].forEach((x) => { q.fillStyle = aceso ? '#ffd68a' : '#2a1b0e'; q.fillRect(x - 20, -336, 40, 40); });
  q.fillStyle = '#20130a'; q.fillRect(-PW / 2, PY - PH / 2, PW, PH); q.fillStyle = `rgba(255,200,110,${0.9 * abre})`; q.fillRect(-PW / 2, PY - PH / 2, PW, PH);
  if (abre < 1) { const w = PW * (1 - abre * 0.86); q.fillStyle = '#9a6c40'; q.fillRect(-PW / 2, PY - PH / 2, w, PH); q.strokeStyle = 'rgba(30,14,4,.6)'; q.lineWidth = 4; for (let i = 1; i < 4; i++) { q.beginPath(); q.moveTo(-PW / 2 + (w * i) / 4, PY - PH / 2); q.lineTo(-PW / 2 + (w * i) / 4, PY + PH / 2); q.stroke(); } }
};
const poeArca = (g, x, y, s, t, { abre = 0, k = 0.7, mexe = 0, lx = 540, ly = 600, aceso = 1 } = {}) => {
  const b = mexe * 9 * Math.sin(t * 1.7), r = mexe * 0.018 * Math.sin(t * 1.4);
  lit(g, x - 500 * s, y - 480 * s, 1000 * s, 520 * s, (q) => { q.save(); q.translate(x, y + b); q.rotate(r); q.scale(s, s); arcao(q, abre, aceso); q.restore(); }, { dark: 0.22 + 0.4 * (1 - k), luz: [luz(lx, ly, k)] });
  if (abre > 0.05) glow(g, x, y + b + PY * s, 300 * s * abre, '#ffc46b', 0.5 * abre);
};
const onda = (g, y, t, amp, cor, f = 0) => { g.fillStyle = cor; g.beginPath(); g.moveTo(-300, H + 900); for (let x = -300; x <= W + 300; x += 20) g.lineTo(x, y + amp * Math.sin(x * 0.012 + t * 1.8 + f) + amp * 0.4 * Math.sin(x * 0.027 - t * 2.3 + f)); g.lineTo(W + 300, H + 900); g.fill(); };
const tempestade = (g, t, claro = 0) => { fillAll(g, [[0, mix('#070a09', '#1a1c10', claro)], [0.55, mix('#161c18', '#5a4526', claro)], [1, '#070905']]); [0, 1, 2, 3].forEach((i) => nuvem(g, ((i * 330 + t * 26) % 1500) - 200, 250 + 70 * (i % 2), 1.9, 0.85 - 0.3 * claro)); };
const mar = (g, t, y, k = 1) => { onda(g, y, t, 26 * k, '#1c2a24'); onda(g, y + 90, t * 1.2, 30 * k, '#121c18', 2); onda(g, y + 220, t * 0.9, 24 * k, '#0b110e', 4); };
const relampago = (g, t, q) => { const a = t > q && t < q + 0.3 ? (1 - inv(t, q, q + 0.3)) * (Math.sin(t * 60) > -0.2 ? 1 : 0.3) : 0; if (a > 0) { g.fillStyle = rgba('#e8e2c0', 0.32 * a); g.fillRect(-300, -900, W + 600, H + 2400); } };
const fila = (g, t, x, y, s, i, v, face = 1, lx = 540) => fig(g, x, y, s, anda({ ...PZ.stand }, t + i * 0.6, v), FAM[i], luz(lx, y - 420, 0.75, { dark: 0.45, face }));

// ---------- cenas
// 1. a porta se fecha sozinha, empurrada pela luz
const s1 = (g, t) => {
  tempestade(g, t, 0.25); const fecha = seg(t, 0.55, 1.5, io), bate = t > 1.5 ? 12 * Math.sin(t * 70) * (1 - inv(t, 1.5, 1.85)) : 0;
  raio(g, 540, -80, 1500, 200, 760, 0.35 + 0.6 * fecha); g.save(); g.translate(bate, 0); poeArca(g, 540, 1560, 1.14, t, { abre: 1 - fecha, k: 0.5 + 0.4 * fecha, lx: 540, ly: 500 }); g.restore(); mar(g, t, 1600, 0.6); K.chuva(g, t, 0.28, 90);
  E.interroga(g, 540, 640, 280, inv(t, 1.62, 1.9)); if (t > 2.3) { placa(g, 'NOÉ', 300, 820, pop(t, 2.35), { z: 76, cor: C.cream }); xis(g, 300, 820, 80, inv(t, 2.6, 2.95)); } faiscas(g, 540, 1260, 1.5, t, 44, 620, 0.9);
};
// 2. a série no mural e o episódio 4 aceso
const s2 = (g, t) => {
  const m1 = K.mini('ep1', (q) => EP1.capas.reels(q)), m2 = K.mini('ep2', (q) => EP2.capas.reels(q)), m3 = K.mini('ep3', (q) => EP3.capas.reels(q)), m4 = K.mini('ep4', (q) => capa(q, 1));
  E.parede(g, t, 0.9); const d = seg(t, 5.2, 5.7, io), gi = (q) => Math.cos((1 - outC(inv(t, q, q + 0.4))) * Math.PI / 2);
  [[m1, 1, 210], [m2, 2, 540], [m3, 3, 870]].forEach(([m, n, x], i) => { if (t > 5.25 + 0.14 * i) K.cartao(g, m, x, 730, 290, { n, giro: gi(5.25 + 0.14 * i), rot: 0.02 * (i - 1), apaga: 0.25 }); });
  const e = pop(t, 3.55, 0.35, 1.2); K.cartao(g, m4, 540, lerp(1010, 1270, d), lerp(690, 500, d) * clamp(e, 0, 1.05), { n: 4, brilha: 0.75 + 0.25 * Math.sin(t * 5), rot: 0.02 * Math.sin(t * 2.2) }); faiscas(g, 540, 1000, 4.3, t, 50, 640, 0.9);
  if (t > 6.85) { const p = pop(t, 6.9, 0.3), ap = seg(t, 7.5, 7.6) * (1 - seg(t, 7.65, 7.85)); g.save(); g.translate(540, 1690 + 14 * ap); g.scale(p, p); tijolo(g, 0, 0, 500, 160, { texto: 'SEGUIR', letra: 100, calor: 0.8, queima: seg(t, 7.55, 7.8), rot: -0.015 }); g.restore(); faiscas(g, 540, 1690, 7.6, t, 50, 620, 0.9); }
};
// 3. a terra cheia de violência
const s3 = (g, t) => {
  fillAll(g, [[0, '#0d0806'], [0.55, '#3a160c'], [0.72, '#6a2a10'], [1, '#0c0704']]); hills(g, 1180, 120, 5, '#1c0d07', '#0c0604'); [160, 420, 760, 960].forEach((x, i) => embers(g, x, 1230 + 30 * (i % 2), 0.34 + 0.08 * (i % 2), seg(t, 8.9 + 0.2 * i, 9.4 + 0.2 * i), t + i, { sparks: 1.2, flames: 1.4, seed: i }));
  terra(g, 1420, 0.3, { topo: '#3a2012', meio: '#1c1008', luz: 0.2 }); const tr = 10 * Math.sin(t * 40) * seg(t, 9.6, 9.8) * (1 - seg(t, 11.0, 11.3));
  [[190, 1, 0], [400, -1, 2], [680, 1, 3], [890, -1, 4]].forEach(([x, face, i]) => fig(g, x + tr * face + face * 24 * Math.sin(t * 7 + i), 1640, 4.6, { ...anda(PZ.empurra, t + i, 1, 9) }, FAM[i], { x: 540, y: 900, r: 1000, i: 0.6, col: '#ff6a2a', rim: '#ffb070', dark: 0.65, face, fio: 4 }));
  const p = seg(t, 11.15, 11.5); if (p > 0) { g.fillStyle = `rgba(6,4,2,${0.55 * p})`; g.fillRect(0, 0, W, H); raio(g, 540, -80, 1200, 130, 520, p); const b = 1 + 0.06 * Math.max(0, Math.sin((t - 11.3) * 6)); g.save(); g.translate(540, 900); g.scale(pop(t, 11.2, 0.4) * b, pop(t, 11.2, 0.4) * b); glow(g, 0, 0, 420, '#ffc46b', 0.55); g.fillStyle = '#ffdf9e'; g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(-260, 10, -220, -200, -96, -190); g.bezierCurveTo(-40, -186, -8, -148, 0, -110); g.bezierCurveTo(8, -148, 40, -186, 96, -190); g.bezierCurveTo(220, -200, 260, 10, 0, 170); g.fill(); const r = seg(t, 11.55, 12.3); if (r > 0) { g.strokeStyle = '#6a2a10'; g.lineWidth = 11; g.lineJoin = 'round'; const P = [[0, -110], [-34, -50], [20, -4], [-22, 56], [12, 100], [0, 168]]; g.beginPath(); P.slice(0, 1 + Math.ceil(r * 5)).forEach(([a, bb]) => g.lineTo(a, bb)); g.stroke(); } g.restore(); }
};
// 4. Noé, debaixo da luz
const s4 = (g, t) => {
  noite(g, t, 90); hills(g, 1230, 80, 9, '#23281a', '#12160d'); const a = seg(t, 13.4, 14.0); raio(g, 540, -80, 1680, 180, 760, 0.3 + 0.65 * a); terra(g, 1440, 0.45, { luz: 0.35 }); chaoLuz(g, 540, 1645, 480, 0.75 * a);
  fig(g, 540, 1640, 7.6, breathe({ ...PZ.olha }, t), NOE, luz(540, 300, 0.5 + 0.45 * a, { dark: 0.45, sky: a, skyc: '#ffe7b8' })); placa(g, 'NOÉ', 210, 1000, pop(t, 13.5), { z: 66, cor: C.cream }); placa(g, 'GRAÇA', 800, 900, pop(t, 14.7), { z: 92, rot: 0.05 }); faiscas(g, 540, 900, 14.75, t, 46, 560, 1);
};
// 5. o projeto da arca: medidas, três andares, porta
const s5 = (g, t) => {
  E.parede(g, t, 0.9); const k = seg(t, 15.7, 16.6, io), m = seg(t, 17.5, 18.1), an = seg(t, 18.6, 19.6), po = seg(t, 19.75, 20.1); glow(g, 540, 1100, 700, '#ffc46b', 0.18);
  g.save(); g.translate(540, 1420); g.scale(1.06, 1.06); if (k >= 1) { g.save(); g.globalAlpha = 0.28; arcao(g, po * 0.9, 0); g.restore(); }
  g.strokeStyle = C.cream; g.lineWidth = 6; g.lineJoin = 'round'; g.setLineDash([3200 * k, 4000]); g.beginPath(); g.moveTo(-450, -250); g.quadraticCurveTo(-420, -20, -300, 0); g.lineTo(300, 0); g.quadraticCurveTo(420, -20, 450, -250); g.closePath(); g.moveTo(-340, -250); g.lineTo(-340, -370); g.lineTo(340, -370); g.lineTo(340, -250); g.moveTo(-390, -362); g.lineTo(-270, -440); g.lineTo(270, -440); g.lineTo(390, -362); g.stroke(); g.setLineDash([]);
  [-78, -166, -250].forEach((y, i) => { const a = clamp(an * 3 - i); if (a <= 0) return; g.strokeStyle = C.lime; g.lineWidth = 7; g.beginPath(); g.moveTo(-398, y); g.lineTo(-398 + 796 * a, y); g.stroke(); g.fillStyle = C.lime; g.font = '900 44px "Inter Tight"'; g.textAlign = 'left'; if (a >= 1) g.fillText(`${i + 1}º`, -340, y - 24); });
  if (po > 0) { g.strokeStyle = C.lime; g.lineWidth = 10; g.shadowColor = C.lime; g.shadowBlur = 24; g.strokeRect(-PW / 2, PY - PH / 2, PW, PH); g.shadowBlur = 0; }
  g.restore();
  if (m > 0) { g.save(); g.globalAlpha = m; g.strokeStyle = C.lime; g.lineWidth = 5; const cota = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); const vx = y0 === y1; [[x0, y0], [x1, y1]].forEach(([x, y]) => { g.moveTo(x - (vx ? 0 : 20), y - (vx ? 20 : 0)); g.lineTo(x + (vx ? 0 : 20), y + (vx ? 20 : 0)); }); g.stroke(); }; cota(63, 1490, lerp(63, 1017, m), 1490); cota(60, 950, 60, lerp(950, 1420, m)); g.restore(); placa(g, '300 côvados', 540, 1575, pop(t, 17.7), { z: 62, rot: 0 }); placa(g, '30 de altura', 265, 830, pop(t, 17.9), { z: 50, rot: -0.03 }); placa(g, '50 de largura', 790, 830, pop(t, 18.05), { z: 50, rot: 0.03 }); }
};
// 6. sem leme: quem guia é outro
const s6 = (g, t) => {
  tempestade(g, t, 0.2 + 0.4 * seg(t, 23.6, 24.6)); const dv = seg(t, 23.0, 25.6, io), x = lerp(430, 640, dv); raio(g, x, -80, 1500, 160, 700, 0.3 + 0.55 * seg(t, 23.9, 24.6)); poeArca(g, x, 1390, 0.92, t, { mexe: 1, k: 0.5 + 0.35 * seg(t, 23.9, 24.6), lx: x, ly: 500 }); mar(g, t, 1360, 1); K.chuva(g, t, 0.25, 80);
  const a = seg(t, 20.75, 21.0) * (1 - seg(t, 23.0, 23.3)); if (a > 0) { g.save(); g.globalAlpha = a; const p = pop(t, 20.78, 0.35); g.translate(540, 740); g.scale(p, p); g.rotate(0.35 * Math.sin(t * 2.4)); g.strokeStyle = C.cream; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 130, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU; g.beginPath(); g.moveTo(Math.cos(an) * 30, Math.sin(an) * 30); g.lineTo(Math.cos(an) * 180, Math.sin(an) * 180); g.stroke(); } g.restore(); xis(g, 540, 740, 150, inv(t, 21.6, 22.1) * (a >= 1 ? 1 : 0)); }
  placa(g, 'CONFIA', 540, 720, pop(t, 23.95), { z: 96 }); faiscas(g, x, 700, 24.6, t, 40, 520, 1);
};
// 7. lembra do episódio passado? e os pares: limpos 7, os outros 1
const s7 = (g, t) => {
  if (t < 28.35) { E.parede(g, t, 0.9); const m3 = K.mini('ep3', (q) => EP3.capas.reels(q)), p = pop(t, 25.7, 0.35, 1.2); K.cartao(g, m3, 540, 1060, 620 * clamp(p, 0, 1.05), { n: 3, brilha: 0.6 + 0.3 * Math.sin(t * 5), rot: -0.025 }); placa(g, 'lembra?', 800, 545, pop(t, 25.85), { z: 70, rot: 0.08 }); placa(g, 'não era só um casal', 540, 1590, pop(t, 27.1), { z: 58 }); return; }
  fillAll(g, [[0, '#0c110d'], [0.45, '#2a2c1a'], [0.62, '#7a5630'], [1, '#0d0f07']]); glow(g, 540, 1100, 700, '#ffc46b', 0.3); raio(g, 540, -80, 1500, 240, 1000, 0.35); hills(g, 1150, 80, 3, '#3a331c', '#181a0e'); terra(g, 1200, 0.55, { luz: 0.35 });
  const L = [luz(540, 600, 0.9)]; for (let i = 0; i < 14; i++) { const r = Math.floor(i / 2), c = i % 2, q = 28.9 + 0.13 * i, k = pop(t, q, 0.28, 1.2); if (k > 0) E.poeCordeiro(g, (c ? 700 : 380) + (r % 2 ? 26 : -26), 1110 + r * 100, 1.35 * k, t + i, { face: c ? -1 : 1, luz: L, dark: 0.2 }); }
  for (let r = 0; r < 7; r++) { const k = pop(t, 29.05 + 0.26 * r, 0.25); if (k > 0) placa(g, `${r + 1}`, 150, 1070 + r * 100, k, { z: 44, cor: C.cream, rot: 0 }); } placa(g, 'limpos: 7 e 7', 540, 790, pop(t, 30.15), { z: 88 });
};
const s8 = (g, t) => {
  fillAll(g, [[0, '#0c110d'], [0.45, '#2a2c1a'], [0.62, '#7a5630'], [1, '#0d0f07']]); glow(g, 540, 1100, 700, '#ffc46b', 0.3); raio(g, 540, -80, 1600, 240, 1000, 0.4); hills(g, 1150, 80, 3, '#3a331c', '#181a0e'); terra(g, 1250, 0.55, { luz: 0.35 });
  const L = [luz(540, 600, 0.9)]; [['girafa', 1400, 2.0], ['elefante', 1610, 2.0], ['leao', 1790, 2.0]].forEach(([n, y, s], i) => { const k = seg(t, 31.6 + 0.22 * i, 32.2 + 0.22 * i, outC); [[-1, 320], [1, 760]].forEach(([l, x]) => bicho(g, n, lerp(x + l * 700, x, k), y, s, t, { face: -l, v: 1 - k, luz: L, dark: 0.22 })); }); placa(g, '1 casal', 540, 800, pop(t, 31.85), { z: 100, cor: C.cream });
};
// 8. as oito pessoas sobem a rampa
const s9 = (g, t) => {
  tempestade(g, t, 0.55); hills(g, 1200, 70, 7, '#26291a', '#12160d'); poeArca(g, 560, 1240, 1.12, t, { abre: 1, k: 0.75, lx: 540, ly: 700 }); terra(g, 1270, 0.5, { luz: 0.3 });
  g.fillStyle = '#6a4a2a'; g.beginPath(); g.moveTo(520, 1108); g.lineTo(640, 1108); g.lineTo(330, 1660); g.lineTo(80, 1660); g.fill(); g.strokeStyle = 'rgba(30,14,4,.55)'; g.lineWidth = 6; for (let i = 1; i < 10; i++) { const u = i / 10; g.beginPath(); g.moveTo(lerp(520, 80, u), lerp(1108, 1660, u)); g.lineTo(lerp(640, 330, u), lerp(1108, 1660, u)); g.stroke(); }
  const ent = [33.9, 34.95, 35.7, 35.95, 36.2, 36.55, 36.8, 37.05]; let n = 0; for (let i = 7; i >= 0; i--) { if (t > ent[i]) n++; const u = clamp(1 - (t - ent[i]) / 6 - 0.05 - i * 0.105); if (t > ent[i] - 0.5 && u > 0.02) fila(g, t, lerp(580, 205, u), lerp(1112, 1650, u), lerp(1.7, 4.2, u) * pop(t, ent[i] - 0.5, 0.3, 1), i, 1, 1); }
  if (n) placa(g, `${n}`, 860, 760, 1 + 0.18 * Math.max(0, 1 - (t - ent[n - 1]) * 5), { z: 150, cor: C.cream, rot: 0.05 }); placa(g, 'pessoas', 860, 920, pop(t, 37.6), { z: 62 });
};
// 9. o Senhor o fechou dentro: só a luz, e a porta se fecha
const s10 = (g, t) => {
  tempestade(g, t, 0.3); const fecha = seg(t, 39.9, 41.05, io), bate = t > 41.05 ? 14 * Math.sin(t * 70) * (1 - inv(t, 41.05, 41.45)) : 0; const a = seg(t, 38.8, 39.8);
  raio(g, 540, -80, 1560, 170, 640, 0.25 + 0.75 * a); g.save(); g.translate(bate, 0); poeArca(g, 540, 1720, 2.65, t, { abre: 1 - fecha, k: 0.45 + 0.5 * a, ly: 500 }); g.restore(); po(g, t, 540, 120, 460, 450, 1300, a); K.chuva(g, t, 0.22, 70); placa(g, 'FOI DEUS', 540, 700, pop(t, 41.9), { z: 104 }); faiscas(g, 540, 1320, 41.05, t, 60, 700, 0.9);
};
const po = (g, t, x, w0, w1, y0, y1, a, n = 40) => { if (a <= 0) return; for (let i = 0; i < n; i++) { const p = (t * (0.4 + 0.3 * hash(i)) + hash(i + 2)) % 1; g.fillStyle = rgba('#ffe6b4', 0.85 * a * Math.sin(p * Math.PI)); g.beginPath(); g.arc(x + (hash(i + 3) - 0.5) * lerp(w0, w1, p), lerp(y0, y1, p), 2 + 3 * hash(i + 6), 0, TAU); g.fill(); } };
// 10. 40 dias de chuva, mais de um ano lá dentro
const s11 = (g, t) => {
  tempestade(g, t, 0.1); relampago(g, t, 43.55); relampago(g, t, 44.6); const sobe = seg(t, 43.4, 45.2, io), y = lerp(1560, 1340, sobe); poeArca(g, 540, y, 0.95, t, { mexe: 1, k: 0.55, ly: 600 }); mar(g, t, y - 30, 1.2); K.chuva(g, t, 0.45 * (1 - 0.6 * seg(t, 45.4, 46.2)), 120);
  const d = Math.max(1, Math.round(40 * seg(t, 43.4, 44.8))), some = seg(t, 45.3, 45.6); if (t < 45.6) { g.save(); g.globalAlpha = 1 - some; placa(g, `${d}`, 540, 660, pop(t, 43.4), { z: 190, cor: C.cream, rot: 0 }); placa(g, 'dias de chuva', 540, 850, pop(t, 43.6), { z: 58, rot: 0 }); g.restore(); }
  if (t > 45.6) { const meses = ['2º mês', '4º mês', '7º mês', '10º mês', '1º mês', '2º mês'], i = Math.min(5, Math.floor(seg(t, 45.8, 47.7) * 6)), p = pop(t, 45.6, 0.3, 1.2); g.save(); g.translate(540, 730); g.scale(p, p); g.shadowColor = '#000'; g.shadowBlur = 30; g.fillStyle = C.cream; g.beginPath(); g.roundRect(-230, -190, 460, 380, 34); g.fill(); g.shadowBlur = 0; g.fillStyle = '#8a3d22'; g.beginPath(); g.roundRect(-230, -190, 460, 100, [34, 34, 0, 0]); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.cream; g.font = '900 58px "Inter Tight"'; g.fillText(i > 3 ? 'ANO 601' : 'ANO 600', 0, -138); g.fillStyle = '#10140b'; g.font = '900 104px "Inter Tight"'; g.fillText(meses[i], 0, 50); g.restore(); placa(g, '+ de 1 ano', 540, 1010, pop(t, 47.6), { z: 90 }); }
};
// 11. lembrou-se Deus de Noé: a luz entra na escuridão da arca
const s12 = (g, t) => {
  fillAll(g, [[0, '#120b06'], [0.5, '#2a1b0e'], [1, '#0a0603']]); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 8; for (let y = 120; y < 1700; y += 120) { g.beginPath(); g.moveTo(-300, y); g.lineTo(1400, y); g.stroke(); } [90, 990].forEach((x) => { g.fillStyle = '#3a2612'; g.fillRect(x - 40, -200, 80, 2000); });
  const a = seg(t, 50.45, 51.3), abre = seg(t, 50.3, 50.9, io); g.fillStyle = '#0c1210'; g.fillRect(420, 500, 240, 220); g.fillStyle = rgba('#ffe6b4', a); g.fillRect(420, 500, 240, 220); g.fillStyle = '#6a4626'; g.fillRect(420, 500, 240 * (1 - abre), 220); g.strokeStyle = '#8f6640'; g.lineWidth = 18; g.strokeRect(420, 500, 240, 220);
  raio(g, 540, 640, 1700, 200, 720, a); glow(g, 540, 610, 460, '#ffd68a', 0.7 * a); g.fillStyle = '#20140a'; g.fillRect(-300, 1600, 1700, 600); chaoLuz(g, 540, 1610, 460, 0.8 * a);
  fig(g, 470, 1620, 6.4, breathe(t < 50.6 ? PZ.sad : PZ.olha, t), NOE, luz(540, 620, 0.25 + 0.7 * a, { dark: 0.55, sky: a, skyc: '#ffe7b8' })); E.poeCordeiro(g, 790, 1640, 1.9, t, { face: -1, deita: 1, luz: [luz(540, 620, 0.3 + 0.6 * a)], dark: 0.35 }); po(g, t, 540, 200, 560, 700, 1500, a, 46);
  const esq = seg(t, 52.45, 52.7) * (1 - seg(t, 53.9, 54.1)); if (esq > 0) { placa(g, 'esquecido', 540, 860, pop(t, 52.6), { z: 78, cor: C.cream }); xis(g, 540, 860, 90, inv(t, 53.1, 53.5)); }
  if (t > 54.1) { const p = pop(t, 54.2, 0.35); g.save(); g.translate(830, 920); g.scale(p, p); glow(g, 0, 0, 220, '#ffc46b', 0.4); g.fillStyle = C.cream; g.beginPath(); g.arc(0, 0, 110, 0, TAU); g.fill(); g.strokeStyle = '#10140b'; g.lineWidth = 12; g.lineCap = 'round'; const h = seg(t, 54.3, 55.3, io); [[-Math.PI / 2 + TAU * h, 80], [-Math.PI / 2 - 0.5 + 2.6 * h, 56]].forEach(([an, r]) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); g.stroke(); }); g.restore(); placa(g, 'AGIR', 250, 920, pop(t, 55.0), { z: 100 }); }
};
// 12. o arco-íris e o arco de guerra: a mesma palavra
const CORES = ['#d9573a', '#e88a3a', '#f0c14a', '#8fbf5a', '#4f9ab0', '#5a6ab0', '#80579c'];
const arcoiris = (g, x, y, r, k, a = 1) => { if (k <= 0 || a <= 0) return; g.save(); g.globalAlpha *= a; g.lineWidth = 30; CORES.forEach((c, i) => { g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = 16; g.beginPath(); g.arc(x, y, r - i * 29, Math.PI, Math.PI * (1 + k)); g.stroke(); }); g.restore(); };
const depois = (g, t, k = 1) => { fillAll(g, [[0, '#14211c'], [0.45, mix('#1c2c24', '#7a6a3a', k)], [0.68, mix('#2a2e1e', '#d98f49', k)], [1, '#14100a']]); glow(g, 540, 1220, 800, '#ffc46b', 0.3 * k); [0, 1, 2].forEach((i) => nuvem(g, 120 + i * 420 + 12 * Math.sin(t * 0.6 + i), 560 + 60 * (i % 2), 1.6, 0.7, 1)); };
const s13 = (g, t) => {
  depois(g, t, seg(t, 55.6, 56.4)); arcoiris(g, 540, 1300, 500, seg(t, 55.75, 56.6, io)); hills(g, 1270, 90, 14, '#3c4420', '#12160b'); terra(g, 1440, 0.55, { topo: '#59602c', meio: '#2c3016', luz: 0.3 });
  poeArca(g, 290, 1440, 0.34, t, { k: 0.8 }); fig(g, 760, 1650, 5.2, breathe({ ...PZ.olha }, t), NOE, luz(540, 800, 0.8, { face: -1, dark: 0.4 }));
  if (t > 56.9) { placa(g, 'קֶשֶׁת', 540, 1110, pop(t, 57.0), { z: 120, cor: C.cream, rot: 0 }); placa(g, 'qéshet', 540, 1260, pop(t, 57.4), { z: 56, rot: 0 }); }
};
// o arco: deitado como arma, depois pendurado nas nuvens
const arma = (g, x, y, s, rot, k) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * k, s * k); g.lineCap = 'round'; g.strokeStyle = '#a8743c'; g.lineWidth = 30; g.beginPath(); g.moveTo(-300, 60); g.quadraticCurveTo(-250, -150, -60, -170); g.quadraticCurveTo(0, -130, 60, -170); g.quadraticCurveTo(250, -150, 300, 60); g.stroke(); g.strokeStyle = C.cream; g.lineWidth = 6; g.beginPath(); g.moveTo(-300, 60); g.lineTo(300, 60); g.stroke(); g.restore(); };
const s14 = (g, t) => {
  depois(g, t, seg(t, 60.0, 61.0)); const u = seg(t, 60.6, 62.3, io), ar = seg(t, 62.0, 63.2); arcoiris(g, 540, 1300, 500, ar, ar); hills(g, 1270, 90, 14, '#3c4420', '#12160b'); terra(g, 1440, 0.55, { topo: '#59602c', meio: '#2c3016', luz: 0.3 });
  arma(g, 540, lerp(1080, 870, u), lerp(1.15, 1.5, u), 0.06 * Math.sin(t * 2) * (1 - u), pop(t, 58.9, 0.4) * (1 - seg(t, 62.4, 63.1))); if (t < 60.4) placa(g, 'arco de guerra', 540, 1340, pop(t, 59.0), { z: 66 });
  if (t > 63.35) { placa(g, 'NUNCA MAIS', 540, 1080, pop(t, 63.4, 0.35), { z: 112 }); faiscas(g, 540, 1080, 63.45, t, 70, 760, 1.1); }
};
// 13. no meio da chuva, sem leme: calma
const s15 = (g, t) => {
  const c = seg(t, 67.8, 68.6); tempestade(g, t, 0.15 + 0.5 * c); relampago(g, t, 65.7); raio(g, 540, -80, 1500, 160, 700, 0.15 + 0.7 * c); poeArca(g, 540, 1350, 0.6, t, { mexe: 2.2 - 1.8 * c, k: 0.45 + 0.45 * c, ly: 500 }); mar(g, t, 1330, 2.4 - 1.8 * c); K.chuva(g, t, 0.48 * (1 - 0.7 * c), 130);
  placa(g, 'sem leme', 540, 760, pop(t, 66.6) * (1 - seg(t, 67.6, 67.8)), { z: 72, cor: C.cream }); placa(g, 'CALMA', 540, 760, pop(t, 67.9), { z: 110 });
};
const s16 = (g, t) => {
  const c = seg(t, 68.6, 70.0), abre = seg(t, 70.35, 71.0, io); depois(g, t, c); arcoiris(g, 540, 1180, 520, seg(t, 69.0, 70.4, io), 0.8); poeArca(g, 540, 1720, 1.9, t, { abre, k: 0.55 + 0.4 * c, ly: 600 }); raio(g, 540, -80, 1400, 170, 640, 0.6 * c); po(g, t, 540, 120, 420, 500, 1350, c); faiscas(g, 540, 1430, 70.5, t, 50, 640, 1);
};
// 14. manda pra alguém
const s17 = (g, t) => {
  tempestade(g, t, 0.3 + 0.5 * seg(t, 72.4, 73.3)); raio(g, 300, -80, 1650, 160, 640, 0.6); hills(g, 1250, 70, 4, '#26291a', '#10140b'); terra(g, 1450, 0.45, { luz: 0.3 }); K.chuva(g, t, 0.4 * (1 - seg(t, 72.6, 73.5)), 110);
  fig(g, 260, 1650, 5.6, breathe({ ...PZ.stand, aF: [30, -66], aB: [20, -58] }, t), FAM[2], luz(540, 700, 0.8, { dark: 0.35 })); fig(g, 830, 1650, 5.6, breathe(t < 72.6 ? PZ.sad : PZ.olha, t), FAM[5], luz(540, 700, 0.75, { face: -1, dark: 0.4 }));
  const p = seg(t, 71.5, 72.6, io); if (p > 0 && p < 1) { const x = lerp(340, 770, p), y = 1250 - 260 * Math.sin(p * Math.PI); g.save(); g.translate(x, y); g.rotate(-0.4 + 0.8 * p); g.fillStyle = C.lime; g.shadowColor = C.lime; g.shadowBlur = 24; g.beginPath(); g.moveTo(70, 0); g.lineTo(-50, -46); g.lineTo(-22, 0); g.lineTo(-50, 46); g.fill(); g.restore(); } placa(g, 'manda', 540, 790, pop(t, 71.3), { z: 90 }); faiscas(g, 800, 1250, 72.6, t, 36, 460, 0.9);
};
// 15. o próximo: Abraão, ainda trancado
const s18 = (g, t) => {
  E.parede(g, t, 0.9); const p = pop(t, 73.65, 0.35, 1.2); K.cartao(g, null, 540, 1060, 640 * clamp(p, 0, 1.05), { n: 5, rot: 0.02 * Math.sin(t * 2) });
  if (p > 0.9) { g.save(); g.beginPath(); g.roundRect(540 - 315, 1060 - 365, 630, 786, 34); g.clip(); noite(g, t, 80); glow(g, 540, 1180, 420, '#ffc46b', 0.35); hills(g, 1250, 70, 21, '#23281a', '#0c0f08'); g.fillStyle = '#06080a'; fig(g, 540, 1430, 4.8, PZ.stand, NOE, luz(540, 1100, 0.5, { dark: 0.92 })); E.interroga(g, 540, 850, 230, inv(t, 74.3, 74.6)); g.restore(); }
  placa(g, 'ABRAÃO', 540, 1560, pop(t, 74.9), { z: 100 });
};
// 16. saiu de casa sem saber pra onde
const s19 = (g, t) => {
  noite(g, t, 130); const a = seg(t, 76.6, 77.6); raio(g, 760, -80, 1500, 150, 620, 0.35 + 0.4 * a); hills(g, 1150, 90, 17, '#2a2e1c', '#11150c'); terra(g, 1300, 0.45, { luz: 0.3 });
  g.fillStyle = 'rgba(214,170,100,.30)'; g.beginPath(); g.moveTo(300, 1720); g.quadraticCurveTo(520, 1450, 800, 1220); g.lineTo(830, 1220); g.quadraticCurveTo(720, 1450, 700, 1720); g.fill();
  g.fillStyle = '#4a3320'; g.fillRect(30, 1260, 300, 340); g.fillStyle = '#2a1c10'; g.fillRect(10, 1235, 340, 34); g.fillStyle = '#ffd68a'; g.fillRect(160, 1400, 90, 200); glow(g, 205, 1500, 300, '#ffc46b', 0.45);
  const w = seg(t, 76.7, 79.0, (x) => x), v = w < 1 ? 1 : 0; fig(g, lerp(300, 600, w), lerp(1680, 1520, w), lerp(5.2, 3.8, w), anda({ ...PZ.stand }, t, v), { robe: '#9a7a4c', mantle: '#4a5a3a', skin: '#96623e', hair: '#3a2a1c', beard: 1, belt: '#3d2a16' }, luz(760, 700, 0.7, { dark: 0.4 }));
  nuvem(g, 850 + 20 * Math.sin(t), 1180, 1.7, 0.75); E.interroga(g, 820, 900, 240, inv(t, 78.3, 78.6));
};

const T0 = 78.95, TF = 79.1, DUR = 82.6;
// capa: arquivo 9:16, mas título, selo e desenho ficam no miolo 4:5 (y de 285 a 1635), que é o que aparece na grade
// capa: a arca na tempestade, a porta entreaberta e a luz de cima. mural = 1: sem selo, para o cartão
export const capa = (g, mural = 0) => {
  const t = 3.2; g.save(); if (mural) g.translate(0, -75); tempestade(g, t, 0.35); raio(g, 540, -80, 1600, 180, 760, 0.9); poeArca(g, 540, 1560, 1.08, t, { abre: 0.55, k: 0.9, ly: 600 }); mar(g, t, 1520, 1); K.chuva(g, t, 0.3, 100); po(g, t, 540, 120, 480, 500, 1300, 1);
  g.restore(); g.save(); g.translate(0, mural ? 42 : 200); tituloCapa(g, ['Quem fechou', 'a porta', '*da arca?']); g.restore(); if (!mural) K.selo(g, 4, 540, 390, { s: 1.12 });
};

// [início, desenho, fusão, câmera: [segundos depois do início, zoom, centro x, centro y]]
const Z = (d, a = 1.0, b = 1.06, y = 1150) => [[0, a, 540, y], [d, b, 540, y]];
const CENAS = [
  [0, s1, 0, [[0, 2.0, 540, 1350], [1.7, 1.0, 540, 1100], [3.2, 1.05, 540, 1150]]], [3.3, s2, 0.22, Z(5.3, 1.0, 1.03, 1050)], [8.75, s3, 0.22, [[0, 1.0, 540, 1200], [2.2, 1.1, 540, 1300], [2.7, 1.0, 540, 1050], [4.2, 1.06, 540, 950]]],
  [13.25, s4, 0.22, Z(2.2, 1.0, 1.1)], [15.65, s5, 0.22, Z(4.8, 1.0, 1.02, 1150)], [20.65, s6, 0.22, Z(4.8, 1.0, 1.07)], [25.55, s7, 0.22, [[0, 1.0, 540, 1100], [2.7, 1.05, 540, 1100], [2.85, 1.0, 540, 1200], [5.9, 1.04, 540, 1250]]],
  [31.6, s8, 0.2, Z(2.0, 1.0, 1.05, 1300)], [33.65, s9, 0.22, Z(4.8, 1.0, 1.08, 1200)], [38.65, s10, 0.22, [[0, 1.0, 540, 1200], [2.4, 1.12, 540, 1300], [4.4, 1.0, 540, 1150]]], [43.25, s11, 0.22, Z(4.9, 1.0, 1.05, 1100)],
  [48.15, s12, 0.25, [[0, 1.1, 540, 1250], [2.4, 1.0, 540, 1100], [7.3, 1.08, 540, 1050]]], [55.6, s13, 0.25, Z(3.0, 1.0, 1.06, 1150)], [58.75, s14, 0.2, Z(5.8, 1.0, 1.05, 1050)], [64.65, s15, 0.25, Z(3.8, 1.08, 1.0, 1150)],
  [68.5, s16, 0.22, Z(2.6, 1.0, 1.1, 1300)], [71.2, s17, 0.22, Z(2.3, 1.0, 1.05, 1250)], [73.55, s18, 0.2, Z(1.9, 1.0, 1.04, 1150)], [75.65, s19, 0.22, Z(3.2, 1.0, 1.06, 1300)],
  [T0, encerramento({ t0: T0 + 9, tf: TF, ref: 'Gênesis 6–9' }), 0.22, [[0, 1, 540, 960], [3, 1, 540, 960]]],
];
const V = estilo({ falas, palavras, fimFalas: 78.95, dur: DUR, cenas: CENAS.map(([t, fn, fusao]) => ({ t, fn, fusao })), camera: CENAS.flatMap(([t0, , , cam]) => cam.map(([d, ...r], i) => [i ? t0 + d : t0, ...r])), cortes: CENAS.slice(1).map(([t]) => t) });
export default Object.assign(V, { capas: { reels: capa } });
