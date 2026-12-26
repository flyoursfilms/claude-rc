// CONTEÚDO DO VÍDEO: "Abraão" (Bíblia sem Arrodeio, bloco 2, episódio 1)
import { W, H, lerp, inv, outC, io, back, seg, hash, flick, mix, rgba, C, TAU, glow, fillAll, stars, hills, embers, fig, breathe, raio, nuvem, tijolo, faiscas, terra, PZ, anda, noite, encerramento, tituloCapa, estilo, E, K, EP1, EP2, EP3, EP4, clamp } from './base.js';
import { guiaNaTela, usarCapa } from '../../../../livro/livro.js';
import palavras from '../palavras.json';

const falas = [
  ['Deus mandou | um *homem'], ['de *setenta | e *cinco *anos'], ['sair de *casa'], ['sem dizer | pra *onde.'],
  ['Esse é o | *episódio *1 | do *bloco *2'], ['da *Bíblia | *sem *Arrodeio.'], ['*Segue pra não | perder o *próximo.'],
  ['O nome dele | ainda era *Abrão.'],
  ['A família servia | a *outros *deuses,', 'Josué 24:2'], ['*Josué conta isso.', 'Josué 24:2'],
  ['Mesmo assim, | *Deus *chamou:', 'Gênesis 12:1'], ['*“Sai-te da | tua *terra”.', 'Gênesis 12:1'],
  ['Pra *onde?'], ['“Para a terra | que eu te | *mostrarei”.', 'Gênesis 12:1'],
  ['Primeiro *obedece,'], ['depois *enxerga.'],
  ['E veio | a *promessa:', 'Gênesis 12:2'], ['uma *grande *nação.', 'Gênesis 12:2'],
  ['Só tinha | um *problema:'], ['Sara não | podia ter *filhos.', 'Gênesis 11:30'],
  ['Os *anos passaram.'], ['Deus levou ele | pra fora'], ['e mandou contar | as *estrelas.', 'Gênesis 15:5'], ['E ele *creu.', 'Gênesis 15:6'],
  ['Mas *esperar cansa.'], ['Sara entregou | a serva dela, | *Agar,', 'Gênesis 16:3'], ['e nasceu | *Ismael.', 'Gênesis 16:15'], ['O *atalho trouxe | *dor pra | casa toda.'],
  ['Aos *noventa | e *nove,', 'Gênesis 17:1'], ['Deus muda | o *nome dele:', 'Gênesis 17:5'], ['*Abraão,', 'Gênesis 17:5'], ['pai de | *muitas *nações.', 'Gênesis 17:5'],
  ['Sara ouve que | vai ter um *filho', 'Gênesis 18:10'], ['e *ri por dentro.', 'Gênesis 18:12'],
  ['E Deus *pergunta:'], ['“Haveria coisa | alguma *difícil | ao *Senhor?”', 'Gênesis 18:14'],
  ['*Vinte e *cinco | anos depois | da saída,'], ['nasce *Isaque.', 'Gênesis 21:5'], ['E o nome dele | lembra o quê?'], ['*Riso.', 'Gênesis 21:6'],
  ['Se tu tá | *esperando há | muito tempo,'], ['não pega *atalho.'],
  ['E pra dar o | teu próximo *passo | com *Deus,'], ['tem um *guia | na *bio,'], ['com *oração | e *exercício.'], ['Vai lá se | fizer *sentido pra ti.'],
  ['No *próximo episódio,'], ['*Isaque no *altar.'], ['E já adianto:'], ['quem carregou | a *lenha | foi *ele.', 'Gênesis 22:6'],
];

// ---------- ferramentas
const luz = (x, y, i = 0.8, o = {}) => ({ x, y, r: 1100, i, col: '#ffc070', rim: '#ffe6b4', fio: 4, ...o });
const pop = (t, q, d = 0.3, s = 1.5) => back(inv(t, q, q + d), s);
const chaoLuz = (g, x, y, r, a, col = '#ffdf9e') => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(1, 0.18); glow(g, 0, 0, r, col, a); g.restore(); };
const placa = (g, txt, x, y, p, { z = 80, cor = C.lime, tinta = '#10140b', rot = -0.04 } = {}) => { if (p <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(p, p); g.font = `900 ${z}px "Inter Tight"`; const w = g.measureText(txt).width + z; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 28; g.fillStyle = cor; g.beginPath(); g.roundRect(-w / 2, -z * 0.72, w, z * 1.44, 26); g.fill(); g.shadowBlur = 0; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, z * 0.06); g.restore(); };
const xis = (g, x, y, r, k) => { if (k <= 0) return; g.save(); g.strokeStyle = C.lime; g.lineWidth = 22; g.lineCap = 'round'; const a = clamp(k * 2), b = clamp(k * 2 - 1); g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); if (b > 0) { g.moveTo(x + r, y - r); g.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); } g.stroke(); g.restore(); };
const po = (g, t, x, w0, w1, y0, y1, a, n = 40) => { if (a <= 0) return; for (let i = 0; i < n; i++) { const p = (t * (0.4 + 0.3 * hash(i)) + hash(i + 2)) % 1; g.fillStyle = rgba('#ffe6b4', 0.85 * a * Math.sin(p * Math.PI)); g.beginPath(); g.arc(x + (hash(i + 3) - 0.5) * lerp(w0, w1, p), lerp(y0, y1, p), 2 + 3 * hash(i + 6), 0, TAU); g.fill(); } };
const ABRAO = { robe: '#8d7350', mantle: '#6b3f26', skin: '#96623e', hair: '#8a8074', beard: 1, long: 1, belt: '#3d2a16' }, VELHO = { ...ABRAO, hair: '#e6ded0' };
const SARA = { robe: '#a98a63', mantle: '#7a4a5a', skin: '#a06e47', hair: '#2a1a10', hood: 1 }, AGAR = { robe: '#6d7d4b', mantle: '#8a3d22', skin: '#8a5a3a', hair: '#15100c', hood: 1 }, ISAQUE = { robe: '#c2ad84', mantle: '#4a5a6a', skin: '#9c6843', hair: '#241810', belt: '#3d2a16' };
const tarde = (g, t, k = 1) => { fillAll(g, [[0, '#14211c'], [0.45, mix('#1c2c24', '#7a6a3a', k)], [0.68, mix('#2a2e1e', '#d98f49', k)], [1, '#14100a']]); glow(g, 540, 1220, 800, '#ffc46b', 0.3 * k); [0, 1, 2].forEach((i) => nuvem(g, 120 + i * 420 + 14 * Math.sin(t * 0.6 + i), 540 + 60 * (i % 2), 1.6, 0.7, 1)); };
const chao = (g, y = 1440, k = 0.55) => { hills(g, y - 170, 90, 14, '#3c4420', '#12160b'); terra(g, y, k, { topo: '#6a5a2e', meio: '#2c2a16', luz: 0.3 }); };
// a tenda. origem: base ao centro, 520 x 360
const tenda = (g, x, y, s, aberta = 0) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#5a4026'; g.beginPath(); g.moveTo(-290, 0); g.quadraticCurveTo(-200, -200, 0, -360); g.quadraticCurveTo(200, -200, 290, 0); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,14,4,.5)'; g.lineWidth = 8; [-180, -90, 90, 180].forEach((a) => { g.beginPath(); g.moveTo(0, -360); g.quadraticCurveTo(a * 0.7, -200, a * 1.35, 0); g.stroke(); }); g.fillStyle = '#1c1008'; g.beginPath(); g.moveTo(-80, 0); g.lineTo(0, -230); g.lineTo(80, 0); g.fill(); g.fillStyle = `rgba(255,200,110,${0.85 * aberta})`; g.fill(); g.fillStyle = '#7a5a34'; g.beginPath(); g.moveTo(-80, 0); g.quadraticCurveTo(-70, -120, 0, -230); g.lineTo(-80 + 50 * (1 - aberta), 0); g.fill(); g.restore(); };
const casa = (g, x, y) => { g.fillStyle = '#4a3320'; g.fillRect(x - 160, y - 340, 320, 340); g.fillStyle = '#2a1c10'; g.fillRect(x - 185, y - 372, 370, 36); g.fillStyle = '#ffd68a'; g.fillRect(x - 45, y - 200, 90, 200); glow(g, x, y - 100, 300, '#ffc46b', 0.45); };
const caminho = (g) => { g.fillStyle = 'rgba(214,170,100,.30)'; g.beginPath(); g.moveTo(250, 1760); g.quadraticCurveTo(520, 1450, 800, 1220); g.lineTo(840, 1220); g.quadraticCurveTo(740, 1450, 740, 1760); g.fill(); };
const bebe = (g, x, y, s, t) => { g.save(); g.translate(x, y + 6 * Math.sin(t * 3)); g.scale(s, s); glow(g, 0, 0, 150, '#ffd68a', 0.6); g.fillStyle = '#e9dcbc'; g.beginPath(); g.ellipse(0, 18, 74, 44, -0.15, 0, TAU); g.fill(); g.strokeStyle = '#a8894f'; g.lineWidth = 7; [-18, 14, 44].forEach((a) => { g.beginPath(); g.moveTo(a, -18); g.quadraticCurveTo(a - 22, 20, a - 8, 56); g.stroke(); }); g.fillStyle = '#a06e47'; g.beginPath(); g.arc(-56, -12, 36, 0, TAU); g.fill(); g.strokeStyle = '#3a2010'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(-66, -16, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(-44, -16, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(-55, 0, 10, 0.2, Math.PI - 0.2); g.stroke(); g.restore(); };
const feixeLenha = (g, x, y, s, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); for (let i = 0; i < 6; i++) { g.save(); g.translate((hash(i) - 0.5) * 30, -40 + i * 15); g.rotate((hash(i + 4) - 0.5) * 0.25); g.fillStyle = i % 2 ? '#8a5a30' : '#6a4222'; g.beginPath(); g.roundRect(-85, -9, 170, 18, 9); g.fill(); g.fillStyle = '#d9a86a'; g.beginPath(); g.arc(85, 0, 8, 0, TAU); g.fill(); g.restore(); } g.strokeStyle = '#d9c089'; g.lineWidth = 7; [-30, 30].forEach((a) => { g.beginPath(); g.moveTo(a, -54); g.lineTo(a, 46); g.stroke(); }); g.restore(); };
const selo = (g, x, y, p = 1, txt = 'BLOCO 2 · EP. 1') => placa(g, txt, x, y, p, { z: 52, rot: 0 });

// ---------- cenas
const s1 = (g, t) => { // 0: o velho sai de casa sem destino
  tarde(g, t, 0.85); chao(g, 1440); caminho(g); casa(g, 215, 1560); raio(g, 800, -80, 1400, 130, 560, 0.45 + 0.4 * seg(t, 0, 1));
  const w = seg(t, 2.3, 5.2, (x) => x); fig(g, lerp(330, 640, w), lerp(1690, 1560, w), lerp(5.8, 4.8, w), anda({ ...PZ.stand }, t, t > 2.3 ? 1 : 0), ABRAO, luz(800, 700, 0.85, { dark: 0.35 }));
  placa(g, '75 anos', 380, 830, pop(t, 0.05) * (1 - seg(t, 3.6, 3.9)), { z: 110, cor: C.cream }); E.interroga(g, 790, 900, 270, inv(t, 3.95, 4.3)); faiscas(g, 790, 900, 4.0, t, 40, 520, 0.9);
};
const s2 = (g, t) => { // 5.2: selo do bloco e o que já passou
  E.parede(g, t, 0.9); const caps = [['ep1', EP1], ['ep2', EP2], ['ep3', EP3], ['ep4', EP4]];
  placa(g, 'BLOCO 1 ✓', 540, 620, pop(t, 5.3) * (1 - seg(t, 6.9, 7.1)), { z: 60, cor: C.cream, rot: 0 });
  caps.forEach(([nome, ep], i) => { const q = 5.35 + 0.13 * i, sai = seg(t, 6.8 + 0.06 * i, 7.3 + 0.06 * i, io); if (t > q && sai < 1) K.cartao(g, K.mini(nome, (z) => ep.capas.reels(z)), lerp(160 + 253 * i, 540, sai), 900, 232 * (1 - sai * 0.7), { n: i + 1, giro: Math.cos((1 - outC(inv(t, q, q + 0.4))) * Math.PI / 2), apaga: 0.2 }); });
  const p = pop(t, 7.2, 0.45, 1.3); placa(g, 'BLOCO 2', 540, 800, p, { z: 170, rot: -0.03 }); placa(g, 'EPISÓDIO 1', 540, 1040, pop(t, 7.9, 0.35), { z: 96, cor: C.cream }); placa(g, 'os pais da fé', 540, 1220, pop(t, 8.6, 0.3), { z: 56, rot: 0 }); faiscas(g, 540, 800, 7.3, t, 70, 700, 1);
  if (t > 9.35) { const a = seg(t, 10.0, 10.1) * (1 - seg(t, 10.15, 10.35)); g.save(); g.translate(540, 1560 + 14 * a); const k = pop(t, 9.4); g.scale(k, k); tijolo(g, 0, 0, 500, 160, { texto: 'SEGUIR', letra: 100, calor: 0.8, queima: seg(t, 10.05, 10.3), rot: -0.015 }); g.restore(); faiscas(g, 540, 1560, 10.1, t, 50, 620, 0.9); }
};
const s3 = (g, t) => { // 11.4: Abrão
  noite(g, t, 110); hills(g, 1230, 80, 9, '#23281a', '#12160d'); raio(g, 540, -80, 1680, 170, 720, 0.55); terra(g, 1440, 0.45, { luz: 0.35 }); chaoLuz(g, 540, 1645, 480, 0.7); tenda(g, 215, 1480, 0.8, 0.9);
  fig(g, 600, 1650, 7.4, breathe({ ...PZ.olha }, t), ABRAO, luz(540, 500, 0.85, { dark: 0.4 })); placa(g, 'ABRÃO', 540, 760, pop(t, 12.7), { z: 120, cor: C.cream }); faiscas(g, 540, 760, 12.75, t, 40, 520, 0.9);
};
const idolo = (g, x, y, s, i, t) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#2a1b0e'; g.fillRect(-70, -20, 140, 30); g.fillStyle = ['#8a7050', '#6a6a52', '#9a6a3a'][i]; g.beginPath(); g.moveTo(-48, -20); g.lineTo(-30, -190); g.lineTo(30, -190); g.lineTo(48, -20); g.fill(); g.beginPath(); g.arc(0, -225, 46, 0, TAU); g.fill(); if (i === 1) { g.beginPath(); g.moveTo(-40, -250); g.lineTo(-70, -320); g.lineTo(-12, -265); g.moveTo(40, -250); g.lineTo(70, -320); g.lineTo(12, -265); g.fill(); } if (i === 2) g.fillRect(-52, -300, 104, 30); g.fillStyle = `rgba(255,120,40,${0.6 * flick(t, i)})`; [-17, 17].forEach((a) => { g.beginPath(); g.arc(a, -228, 8, 0, TAU); g.fill(); }); g.restore(); };
const s4 = (g, t) => { // 14.0: outros deuses
  fillAll(g, [[0, '#0d0806'], [0.55, '#2a140a'], [0.75, '#4a2410'], [1, '#0c0704']]); hills(g, 1180, 120, 5, '#1c0d07', '#0c0604'); terra(g, 1420, 0.3, { topo: '#3a2012', meio: '#1c1008', luz: 0.2 });
  [[220, 1.15, 0], [540, 1.55, 1], [860, 1.15, 2]].forEach(([x, s, i]) => idolo(g, x, 1420, s * pop(t, 14.15 + 0.3 * i, 0.3), i, t)); embers(g, 540, 1640, 1.1, 1, t, { sparks: 1.6, flames: 1.3 });
  fig(g, 250, 1700, 4.4, breathe({ ...PZ.sad }, t), ABRAO, luz(540, 1500, 0.7, { col: '#ff7a2a', dark: 0.55 })); placa(g, 'outros deuses', 540, 700, pop(t, 15.2), { z: 72, cor: C.cream }); placa(g, 'Josué 24:2', 540, 860, pop(t, 16.3), { z: 54, rot: 0.03 });
};
const s5 = (g, t) => { // 17.6: o chamado
  noite(g, t, 120); const a = seg(t, 18.0, 18.7); raio(g, 540, -80, 1660, 150, 720, 0.2 + 0.8 * a); hills(g, 1230, 80, 9, '#23281a', '#12160d'); terra(g, 1440, 0.45, { luz: 0.35 }); caminho(g); chaoLuz(g, 540, 1650, 470, 0.85 * a); po(g, t, 540, 120, 460, 450, 1550, a);
  fig(g, 540, 1660, 7.2, breathe({ ...(t < 18.4 ? PZ.stand : PZ.olha) }, t), ABRAO, luz(540, 300, 0.45 + 0.5 * a, { dark: 0.45, sky: a, skyc: '#ffe7b8' }));
  placa(g, '“SAI”', 540, 760, pop(t, 19.7, 0.35), { z: 160 }); faiscas(g, 540, 760, 19.75, t, 70, 720, 1); placa(g, 'da tua terra', 540, 960, pop(t, 20.3), { z: 62, cor: C.cream });
};
const nevoa = (g, t, k) => { if (k <= 0) return; for (let i = 0; i < 16; i++) { const x = 250 + 560 * hash(i) + 60 * Math.sin(t * 0.7 + i), y = 980 + 320 * hash(i + 9); glow(g, x, y, 190 + 90 * hash(i + 3), '#cfc8ae', 0.34 * k); } };
const s6 = (g, t) => { // 21.2: pra onde? terra escondida
  const ve = seg(t, 25.0, 26.0, io); tarde(g, t, 0.35 + 0.65 * ve); hills(g, 1120, 130, 3, mix('#20261a', '#59602c', ve), '#181a0e'); [[640, 1.0], [800, 0.8], [950, 0.65]].forEach(([x, s], i) => { if (ve > 0.2 + 0.15 * i) casa(g, x, 1130 - 10 * i); }); terra(g, 1420, 0.5, { luz: 0.3 }); caminho(g); nevoa(g, t, 1 - ve);
  const w = seg(t, 24.2, 25.6, io); fig(g, lerp(300, 520, w), lerp(1700, 1570, w), lerp(6.2, 5.0, w), anda({ ...PZ.stand }, t, w > 0 && w < 1 ? 1 : 0), ABRAO, luz(760, 700, 0.8, { dark: 0.4 }));
  E.interroga(g, 540, 800, 300 * (1 - seg(t, 22.0, 22.3)), inv(t, 21.25, 21.55)); placa(g, 'que eu te mostrarei', 540, 720, pop(t, 22.6) * (1 - seg(t, 24.1, 24.3)), { z: 62, cor: C.cream }); placa(g, 'obedece', 540, 720, pop(t, 24.6) * (1 - seg(t, 25.4, 25.55)), { z: 100 }); placa(g, 'enxerga', 540, 720, pop(t, 25.6), { z: 100 });
};
const s7 = (g, t) => { // 26.6: grande nação
  noite(g, t, 60); raio(g, 540, -80, 1400, 180, 900, 0.5); hills(g, 1120, 70, 21, '#23281a', '#10140b'); terra(g, 1200, 0.45, { luz: 0.3 });
  for (let i = 0; i < 70; i++) { const r = Math.floor(i / 10), x = 90 + (i % 10) * 100 + 50 * (r % 2), y = 1190 + r * 70, k = pop(t, 27.9 + i * 0.016, 0.25); if (k > 0) { glow(g, x, y - 30, 46, '#ffc46b', 0.35 * k); g.fillStyle = '#ffdf9e'; g.beginPath(); g.arc(x, y - 56 * k, 12 * k, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 20 * k, y); g.lineTo(x, y - 42 * k); g.lineTo(x + 20 * k, y); g.fill(); } }
  placa(g, 'PROMESSA', 500, 640, pop(t, 27.0), { z: 84, cor: C.cream }); placa(g, 'uma grande nação', 540, 830, pop(t, 28.1), { z: 70 }); faiscas(g, 540, 830, 28.15, t, 50, 640, 1);
};
const berco = (g, x, y, t) => { g.save(); g.translate(x, y); g.rotate(0.07 * Math.sin(t * 2)); g.strokeStyle = '#a8743c'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.arc(0, -90, 200, Math.PI * 0.28, Math.PI * 0.72); g.stroke(); g.fillStyle = '#8a5a30'; g.beginPath(); g.moveTo(-170, -130); g.lineTo(170, -130); g.lineTo(130, 70); g.lineTo(-130, 70); g.fill(); g.fillStyle = '#2a1a0c'; g.fillRect(-150, -112, 300, 34); g.strokeStyle = 'rgba(30,14,4,.55)'; g.lineWidth = 6; [-70, 0, 70].forEach((a) => { g.beginPath(); g.moveTo(a, -70); g.lineTo(a * 0.8, 62); g.stroke(); }); g.restore(); };
const s8 = (g, t) => { // 29.1: Sara não podia ter filhos
  E.parede(g, t, 0.9); raio(g, 700, -80, 1500, 120, 520, 0.5); terra(g, 1500, 0.4, { luz: 0.2 }); berco(g, 730, 1440, t);
  fig(g, 300, 1660, 6.6, breathe({ ...PZ.sad }, t), SARA, luz(700, 700, 0.75, { dark: 0.45 })); placa(g, 'um problema', 540, 640, pop(t, 29.25) * (1 - seg(t, 30.8, 31.0)), { z: 76, cor: C.cream }); placa(g, 'sem filhos', 730, 1080, pop(t, 32.0), { z: 72 }); po(g, t, 730, 60, 200, 700, 1300, 0.6, 24);
};
const s9 = (g, t) => { // 33.1: anos, estrelas, creu
  const n = Math.round(lerp(75, 85, seg(t, 33.2, 34.2))); noite(g, t, 40 + Math.round(320 * seg(t, 36.3, 37.6))); if (t > 36.3) stars(g, Math.round(260 * seg(t, 36.3, 37.8)), 1, t * 1.6, 120); hills(g, 1330, 80, 9, '#1c2216', '#0c0f08'); terra(g, 1520, 0.35, { luz: 0.25 });
  const sai = seg(t, 34.4, 35.6, io); tenda(g, 250, 1620, 1.05, 1 - 0.3 * sai); fig(g, lerp(300, 620, sai), 1680, 6.2, breathe(anda({ ...(sai >= 1 ? PZ.olha : PZ.stand) }, t, sai > 0 && sai < 1 ? 1 : 0), t), ABRAO, luz(620, 500, 0.75, { dark: 0.45, sky: seg(t, 36.3, 37), skyc: '#cfe0ff' }));
  placa(g, `${n} anos`, 540, 700, pop(t, 33.2) * (1 - seg(t, 34.4, 34.7)), { z: 110, cor: C.cream }); const c = Math.min(999, Math.round(999 * seg(t, 36.4, 37.6))); placa(g, c >= 999 ? '999...' : `${c}`, 540, 690, pop(t, 36.4) * (1 - seg(t, 37.6, 37.75)), { z: 96, rot: 0 }); placa(g, 'CREU', 540, 700, pop(t, 37.8, 0.35), { z: 140 }); faiscas(g, 540, 700, 37.85, t, 70, 720, 0.9);
};
const ampulheta = (g, x, y, s, k, t) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#8a5a30'; g.fillRect(-130, -220, 260, 30); g.fillRect(-130, 190, 260, 30); const v = () => { g.beginPath(); g.moveTo(-100, -190); g.quadraticCurveTo(-90, -60, -10, 0); g.quadraticCurveTo(-90, 60, -100, 190); g.lineTo(100, 190); g.quadraticCurveTo(90, 60, 10, 0); g.quadraticCurveTo(90, -60, 100, -190); g.closePath(); }; g.fillStyle = 'rgba(255,240,210,.16)'; v(); g.fill(); g.save(); v(); g.clip(); g.fillStyle = '#e0ac5a'; g.fillRect(-110, -140 + 140 * k, 220, 140 - 140 * k); g.beginPath(); g.moveTo(-110, 190); g.lineTo(110, 190); g.lineTo(0, 190 - 160 * k); g.fill(); if (k < 1) g.fillRect(-3, 0, 6, 190); g.restore(); g.strokeStyle = C.cream; g.lineWidth = 8; v(); g.stroke(); g.restore(); };
const s10 = (g, t) => { // 38.6: esperar cansa, Agar e Ismael, o atalho
  tarde(g, t, 0.45); chao(g, 1450); tenda(g, 540, 1470, 0.7, 0.6);
  if (t < 40.1) { ampulheta(g, 540, 900, 1.3, seg(t, 38.6, 40.1), t); return; }
  fig(g, 250, 1660, 5.8, breathe({ ...PZ.sad }, t), SARA, luz(540, 700, 0.75, { dark: 0.4 })); const e = seg(t, 40.3, 41.2, io); fig(g, lerp(1150, 790, e), 1660, 5.8, anda({ ...PZ.stand }, t, e < 1 ? 1 : 0), AGAR, luz(540, 700, 0.75, { face: -1, dark: 0.4 }));
  placa(g, 'AGAR', 790, 930, pop(t, 41.9) * (1 - seg(t, 43.7, 43.9)), { z: 72, cor: C.cream }); if (t > 42.6) { const k = pop(t, 42.65, 0.35); bebe(g, 640, 1230, k, t); placa(g, 'ISMAEL', 640, 1100, pop(t, 42.9) * (1 - seg(t, 43.9, 44.1)), { z: 64 }); }
  const r = seg(t, 43.9, 45.2); if (r > 0) { g.strokeStyle = '#ff7a2a'; g.lineWidth = 12; g.lineJoin = 'round'; g.shadowColor = '#ff5a14'; g.shadowBlur = 24; const P = [[540, 600], [490, 760], [580, 900], [500, 1080], [590, 1260], [500, 1440], [560, 1640]]; g.beginPath(); P.slice(0, 1 + Math.ceil(r * 6)).forEach(([a, b]) => g.lineTo(a, b)); g.stroke(); g.shadowBlur = 0; placa(g, 'ATALHO', 540, 700, pop(t, 44.0), { z: 100 }); xis(g, 540, 700, 90, inv(t, 45.0, 45.4)); }
};
const s11 = (g, t) => { // 46.4: 99 anos, o novo nome
  noite(g, t, 130); const a = seg(t, 47.8, 48.4); raio(g, 540, -80, 1660, 160, 740, 0.25 + 0.75 * a); hills(g, 1230, 80, 9, '#23281a', '#12160d'); terra(g, 1440, 0.45, { luz: 0.35 }); chaoLuz(g, 540, 1650, 470, 0.8 * a);
  fig(g, 540, 1660, 7.0, breathe({ ...(t < 50 ? PZ.sad : PZ.olha) }, t), VELHO, luz(540, 300, 0.45 + 0.5 * a, { dark: 0.45, sky: a, skyc: '#ffe7b8' }));
  const n = Math.round(lerp(86, 99, seg(t, 46.5, 47.4))); placa(g, `${n} anos`, 540, 700, pop(t, 46.5) * (1 - seg(t, 47.9, 48.1)), { z: 120, cor: C.cream }); placa(g, 'ABRÃO', 540, 720, pop(t, 48.2) * (1 - seg(t, 49.15, 49.3)), { z: 130, cor: C.cream }); xis(g, 540, 720, 110, inv(t, 48.7, 49.1) * (t < 49.2 ? 1 : 0)); placa(g, 'ABRAÃO', 540, 720, pop(t, 49.3, 0.4, 2), { z: 116 }); faiscas(g, 540, 720, 49.35, t, 80, 760, 1.1); placa(g, 'pai de muitas nações', 540, 920, pop(t, 50.2), { z: 58, rot: 0.02 });
};
const s12 = (g, t) => { // 51.8: Sara ri atrás da porta da tenda
  tarde(g, t, 0.7); chao(g, 1430); tenda(g, 700, 1640, 2.1, 1); fig(g, 700, 1620, 5.0, breathe({ ...PZ.stand }, t + 0.3), SARA, luz(700, 1200, 0.85, { dark: 0.3 }));
  fig(g, 180, 1680, 5.8, breathe({ ...PZ.stand }, t), VELHO, luz(700, 900, 0.75, { dark: 0.45 })); placa(g, 'um filho', 330, 760, pop(t, 52.9) * (1 - seg(t, 53.7, 53.9)), { z: 80, cor: C.cream });
  [[540, 1000, 90, 54.0], [720, 920, 120, 54.25], [620, 780, 150, 54.5]].forEach(([x, y, z, q]) => placa(g, 'ha', x, y - 30 * seg(t, q, q + 0.8), pop(t, q), { z, rot: (x - 700) / 700 }));
};
const s13 = (g, t) => { // 54.9: haveria coisa difícil?
  noite(g, t, 160); const a = seg(t, 55.1, 56.2); raio(g, 540, -80, 1700, 200, 960, 0.3 + 0.7 * a); glow(g, 540, 300, 760, '#ffd68a', 0.55 * a); hills(g, 1330, 90, 17, '#1c2216', '#0c0f08'); terra(g, 1480, 0.4, { luz: 0.35 }); po(g, t, 540, 200, 700, 400, 1600, a, 70); tenda(g, 800, 1600, 0.75, 0.9);
  fig(g, 330, 1680, 6.4, breathe({ ...PZ.olha }, t), VELHO, luz(540, 200, 0.85, { dark: 0.45, sky: a, skyc: '#ffe7b8' }));
  E.interroga(g, 540, 820, 330, inv(t, 56.2, 56.6)); placa(g, 'difícil?', 620, 1070, pop(t, 57.2), { z: 96, cor: C.cream });
};
const s14 = (g, t) => { // 58.4: 25 anos, Isaque, riso
  tarde(g, t, 0.7 + 0.3 * seg(t, 61.4, 62.0)); raio(g, 540, -80, 1500, 180, 800, 0.6); chao(g, 1460);
  const n = Math.round(25 * seg(t, 58.45, 59.9)); placa(g, `${n} anos`, 540, 660, pop(t, 58.45) * (1 - seg(t, 61.2, 61.4)), { z: 130, cor: C.cream });
  fig(g, 260, 1680, 6.0, breathe({ ...PZ.olha }, t), VELHO, luz(540, 900, 0.85, { dark: 0.35 })); fig(g, 830, 1680, 5.8, breathe({ ...PZ.stand }, t + 0.5), SARA, luz(540, 900, 0.85, { face: -1, dark: 0.35 }));
  if (t > 61.3) { bebe(g, 540, 1220, 1.6 * pop(t, 61.35, 0.45), t); faiscas(g, 540, 1220, 61.4, t, 70, 720, 1); placa(g, 'ISAQUE', 540, 700, pop(t, 61.5) * (1 - seg(t, 63.7, 63.85)), { z: 130 }); }
  if (t > 63.85) { placa(g, 'RISO', 540, 720, pop(t, 63.9, 0.35, 2), { z: 170, cor: C.cream }); faiscas(g, 540, 720, 63.95, t, 60, 640, 0.9); }
};
const s15 = (g, t) => { // 64.6: não pega atalho
  tarde(g, t, 0.55); chao(g, 1400); caminho(g); g.strokeStyle = 'rgba(255,122,42,.55)'; g.lineWidth = 14; g.setLineDash([34, 30]); g.lineDashOffset = -t * 40; g.beginPath(); g.moveTo(480, 1700); g.quadraticCurveTo(300, 1500, 120, 1300); g.stroke(); g.setLineDash([]);
  const w = seg(t, 65.0, 68.0, (x) => x); fig(g, lerp(470, 640, w), lerp(1700, 1500, w), lerp(5.6, 4.4, w), anda({ ...PZ.stand }, t, 1), ISAQUE, luz(760, 700, 0.8, { dark: 0.35 }));
  placa(g, 'esperando?', 540, 700, pop(t, 64.9) * (1 - seg(t, 66.6, 66.8)), { z: 96, cor: C.cream }); if (t > 66.8) { placa(g, 'atalho', 250, 1100, pop(t, 66.85), { z: 66, cor: '#ff9a3c' }); xis(g, 250, 1100, 90, inv(t, 67.2, 67.6)); placa(g, 'SEGUE FIRME', 660, 820, pop(t, 67.3), { z: 80 }); }
};
const s16 = (g, t) => { // 68.0: o guia (o livro grande vem por cima)
  E.parede(g, t, 0.9); raio(g, 540, -80, 1700, 220, 900, 0.65); po(g, t, 540, 200, 640, 500, 1600, 0.8, 60); terra(g, 1540, 0.4, { luz: 0.3 }); embers(g, 150, 1620, 0.55, 1, t, { sparks: 1 }); embers(g, 930, 1620, 0.55, 1, t + 3, { sparks: 1, seed: 4 });
  placa(g, 'oração', 260, 1500, pop(t, 72.0), { z: 66, cor: C.cream }); placa(g, 'exercício', 810, 1500, pop(t, 72.6), { z: 66, rot: 0.04 });
};
const s17 = (g, t) => { // 75.0: próximo, Isaque no altar
  E.parede(g, t, 0.9); const p = pop(t, 75.1, 0.35, 1.2); K.cartao(g, null, 540, 1060, 640 * clamp(p, 0, 1.05), { n: 2, rot: 0.02 * Math.sin(t * 2) });
  if (p > 0.9) { g.save(); g.beginPath(); g.roundRect(540 - 315, 1060 - 365, 630, 786, 34); g.clip(); noite(g, t, 80); raio(g, 540, 300, 1500, 120, 500, 0.6); hills(g, 1250, 70, 21, '#23281a', '#0c0f08'); g.save(); g.translate(540, 1330); g.scale(3.6, 3.6); E.altar(g); g.restore(); feixeLenha(g, 540, 1080, 1.4, 0.04 * Math.sin(t * 2)); g.restore(); }
  placa(g, 'BLOCO 2 · EP. 2', 540, 500, pop(t, 75.3), { z: 56, rot: 0 }); placa(g, 'ISAQUE NO ALTAR', 540, 1560, pop(t, 76.3), { z: 76 });
};
const s18 = (g, t) => { // 77.8: quem carregou a lenha foi ele
  const a = seg(t, 79.3, 79.9); tarde(g, t, 0.55); raio(g, 800, -80, 1200, 130, 520, 0.35 + 0.45 * a); g.fillStyle = '#3c4420'; g.beginPath(); g.moveTo(-200, 1800); g.quadraticCurveTo(300, 1500, 820, 1000); g.quadraticCurveTo(1000, 900, 1300, 1050); g.lineTo(1300, 2000); g.lineTo(-200, 2000); g.fill();
  g.save(); g.translate(890, 990); g.scale(1.7, 1.7); E.altar(g); g.restore(); const w = seg(t, 77.8, 80.4, (x) => x), x = lerp(230, 520, w), y = lerp(1690, 1420, w), s = lerp(6.0, 4.9, w);
  fig(g, x, y, s, anda({ ...PZ.stand }, t, 1), ISAQUE, luz(820, 700, 0.8, { dark: 0.35 })); feixeLenha(g, x - 9 * s, y - 62 * s + 8 * Math.abs(Math.sin(t * 7)), s / 6, -0.35);
  placa(g, 'a lenha', 300, 780, pop(t, 79.0) * (1 - seg(t, 79.6, 79.75)), { z: 84, cor: C.cream }); placa(g, 'ELE', 320, 780, pop(t, 79.8, 0.35, 2), { z: 150 }); faiscas(g, x, y - 300, 79.85, t, 50, 600, 0.9);
};

const T0 = 80.45, TF = 80.6, DUR = 84.0;
// capa: arquivo 9:16 com tudo no miolo 4:5 (y de 285 a 1635)
export const capa = (g) => {
  const t = 3.2; noite(g, t, 200); raio(g, 640, -80, 1600, 160, 700, 0.9); hills(g, 1240, 90, 9, '#23281a', '#12160d'); terra(g, 1420, 0.5, { luz: 0.4 }); caminho(g); chaoLuz(g, 600, 1560, 440, 0.8); tenda(g, 215, 1500, 0.8, 0.9); po(g, t, 620, 120, 460, 500, 1500, 1);
  fig(g, 620, 1610, 6.6, { ...PZ.olha }, ABRAO, luz(640, 400, 0.9, { dark: 0.4, sky: 1, skyc: '#ffe7b8' })); g.save(); g.translate(0, 200); tituloCapa(g, ['Saiu de casa', 'sem saber', '*pra onde']); g.restore(); selo(g, 540, 390, 1.12);
};

const Z = (d, a = 1.0, b = 1.06, y = 1150) => [[0, a, 540, y], [d, b, 540, y]];
const CENAS = [
  [0, s1, 0, [[0, 1.25, 470, 1200], [1.4, 1.0, 540, 1100], [5.2, 1.08, 560, 1100]]], [5.2, s2, 0.22, Z(6.1, 1.0, 1.04, 1050)], [11.4, s3, 0.22, Z(2.6, 1.0, 1.1)], [14.0, s4, 0.22, Z(3.6, 1.0, 1.08, 1200)],
  [17.6, s5, 0.22, [[0, 1.0, 540, 1150], [2.1, 1.0, 540, 1100], [2.3, 1.12, 540, 1100], [3.6, 1.0, 540, 1100]]], [21.2, s6, 0.22, Z(5.3, 1.0, 1.08, 1150)], [26.6, s7, 0.22, Z(2.5, 1.08, 1.0, 1100)], [29.1, s8, 0.22, Z(4.0, 1.0, 1.08, 1200)],
  [33.1, s9, 0.22, [[0, 1.0, 540, 1200], [2.6, 1.08, 540, 1200], [3.6, 1.0, 540, 950], [5.5, 1.06, 540, 950]]], [38.6, s10, 0.22, [[0, 1.05, 540, 1000], [1.5, 1.0, 540, 1100], [5.3, 1.06, 540, 1150], [7.8, 1.0, 540, 1100]]],
  [46.4, s11, 0.22, Z(5.4, 1.0, 1.08, 1100)], [51.8, s12, 0.22, [[0, 1.0, 540, 1150], [2.2, 1.14, 640, 1150], [3.1, 1.16, 640, 1100]]], [54.9, s13, 0.25, Z(3.5, 1.0, 1.06, 1000)], [58.4, s14, 0.22, [[0, 1.0, 540, 1100], [3.0, 1.0, 540, 1100], [3.2, 1.1, 540, 1100], [6.2, 1.0, 540, 1100]]],
  [64.6, s15, 0.22, Z(3.4, 1.0, 1.06, 1200)], [68.0, s16, 0.25, Z(7.0, 1.0, 1.06, 1100)], [75.0, s17, 0.2, Z(2.8, 1.0, 1.04, 1150)], [77.8, s18, 0.22, Z(2.6, 1.0, 1.08, 1200)],
  [T0, encerramento({ t0: T0 + 9, tf: TF, ref: 'Gênesis 11–21' }), 0.22, [[0, 1, 540, 960], [3, 1, 540, 960]]],
];
const V = estilo({ falas, palavras, fimFalas: T0, dur: DUR, cenas: CENAS.map(([t, fn, fusao]) => ({ t, fn, fusao })), camera: CENAS.flatMap(([t0, , , cam]) => cam.map(([d, ...r], i) => [i ? t0 + d : t0, ...r])), cortes: CENAS.slice(1).map(([t]) => t) });
const init0 = V.init, draw0 = V.draw;
// o guia do perfil: capa original, pequeno no canto; grande quando a narração fala dele
V.init = async () => { await init0(); await usarCapa('capa-guia.jpg'); };
V.draw = (g, t) => { draw0(g, t); guiaNaTela(g, t, { entra: 11.6, sai: 75.0, canto: [955, 570, 196], foco: [540, 990, 700], fala: [69.9, 75.0] }); };
export default Object.assign(V, { capas: { reels: capa } });
