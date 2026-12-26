// CONTEÚDO DO VÍDEO: "Isaque no altar" (Bíblia sem Arrodeio, bloco 2, episódio 2)
import { W, H, lerp, inv, outC, io, back, seg, hash, flick, mix, rgba, C, TAU, glow, fillAll, stars, hills, embers, fig, breathe, raio, nuvem, tijolo, faiscas, terra, PZ, anda, noite, encerramento, tituloCapa, estilo, E, K, EP5, clamp } from './base.js';
import { guiaNaTela, usarCapa } from '../../../../livro/livro.js';
import palavras from '../palavras.json';

const falas = [
  ['Deus *pede | pra um *pai'], ['*entregar | o *filho'], ['que esperou | *vinte e *cinco | *anos.', 'Gênesis 21:5'],
  ['Esse é o | *episódio *2 | do *bloco *2'], ['da *Bíblia | *sem *Arrodeio.'], ['*Segue pra não | perder o *próximo.'],
  ['A ordem | foi *pesada:'], ['“Toma agora | o teu *filho,', 'Gênesis 22:2'], ['o teu | *único *filho,', 'Gênesis 22:2'], ['*Isaque,', 'Gênesis 22:2'], ['a quem *amas”.', 'Gênesis 22:2'],
  ['E Abraão | não *enrolou.'], ['Levantou de | *madrugada,', 'Gênesis 22:3'], ['cortou *lenha | e partiu.', 'Gênesis 22:3'], ['*Três *dias | de caminho.', 'Gênesis 22:4'],
  ['Na *subida,'], ['quem carrega | a *lenha', 'Gênesis 22:6'], ['é o próprio | *Isaque.', 'Gênesis 22:6'],
  ['No meio | do caminho, | ele *pergunta:'], ['*“Pai, onde está | o *cordeiro?”', 'Gênesis 22:7'],
  ['E Abraão *responde:'], ['*“Deus *proverá”.', 'Gênesis 22:8'],
  ['Lá em cima, | ele arruma | o *altar,', 'Gênesis 22:9'], ['*amarra o filho', 'Gênesis 22:9'], ['e levanta | o *cutelo.', 'Gênesis 22:10'],
  ['E uma *voz | chama do *céu:', 'Gênesis 22:11'], ['*“Abraão, *Abraão!', 'Gênesis 22:11'], ['*Não estendas | a tua mão | sobre o moço”.', 'Gênesis 22:12'],
  ['Quando ele *olha,'], ['tem um *carneiro | preso no mato.', 'Gênesis 22:13'], ['Morreu no | *lugar do *filho.', 'Gênesis 22:13'],
  ['Agora *repara.'], ['Um filho *amado,'], ['subindo | o *monte,'], ['carregando a | própria *lenha.'], ['Te *lembra alguém?'],
  ['Séculos depois,'], ['*Jesus subiu | carregando | a *cruz.', 'João 19:17'], ['E dessa vez,'], ['*ninguém tomou | o *lugar Dele.'],
  ['Se tem algo | que tu tem'], ['*medo de *entregar,'], ['*confia.'], ['Deus *proverá.'],
  ['E se quer | aprender a | *confiar'], ['um *passo | por *dia,'], ['tem um *guia | na *bio,'], ['com *oração | e *exercício.'], ['Vai lá se | fizer *sentido pra ti.'],
  ['No *próximo episódio,'], ['*Jacó | e *Esaú.'], ['E já adianto:'], ['tudo começou | por um | *prato de *comida.', 'Gênesis 25:34'],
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

const JESUS = { robe: '#e6dcc4', mantle: '#8a3d22', skin: '#96623e', hair: '#3a2415', beard: 1, long: 1, belt: '#6b4a2e' };
const rapaz = (g, x, y, s, p, L) => s > 0.05 && fig(g, x, y, s, p, ISAQUE, L);
const coracao = (g, x, y, s) => { if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, 0, 260, '#ffc46b', 0.5); g.fillStyle = '#ffb45a'; g.beginPath(); g.moveTo(0, 110); g.bezierCurveTo(-170, 6, -144, -130, -62, -124); g.bezierCurveTo(-26, -120, -6, -96, 0, -72); g.bezierCurveTo(6, -96, 26, -120, 62, -124); g.bezierCurveTo(144, -130, 170, 6, 0, 110); g.fill(); g.restore(); };
const cruz = (g, x, y, s, rot = 0, cor = '#6a4222') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = cor; g.strokeStyle = 'rgba(255,214,150,.6)'; g.lineWidth = 3; [[-16, -260, 32, 400], [-110, -190, 220, 30]].forEach((r) => { g.beginPath(); g.roundRect(...r, 5); g.fill(); g.stroke(); }); g.restore(); };
const monte = (g, topo = '#4a4a26') => { const f = g.createLinearGradient(0, 950, 0, 1900); f.addColorStop(0, topo); f.addColorStop(1, '#0e1008'); g.fillStyle = f; g.beginPath(); g.moveTo(-300, 1830); g.quadraticCurveTo(320, 1560, 800, 1080); g.quadraticCurveTo(900, 1000, 1400, 1010); g.lineTo(1400, 2900); g.lineTo(-300, 2900); g.fill(); };
// ponto na encosta para u de 0 a 1
const sobe = (u) => { const x = lerp(150, 760, u); let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, q = (1 - m) ** 2 * -300 + 2 * m * (1 - m) * 320 + m * m * 800; if (q < x) a = m; else b = m; } return [x, (1 - a) ** 2 * 1830 + 2 * a * (1 - a) * 1560 + a * a * 1080 + 74]; };
const altarG = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); E.altar(g); g.restore(); };
const carneiro = (g, x, y, s, t) => { E.poeCordeiro(g, x, y, s, t, { face: -1, luz: [luz(540, 500, 0.9)], dark: 0.15 }); g.save(); g.translate(x, y); g.scale(-s, s); g.strokeStyle = '#d9b27a'; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = -1.9 + i * 0.24, r = 21 - i * 0.6; g.lineTo(36 + Math.cos(a) * r, -76 + Math.sin(a) * r); } g.stroke(); g.restore(); };
const moita = (g, x, y, s, t, n = 26) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.08 + 0.84 * hash(i + 3)), r = 90 + 90 * hash(i + 7), m = 3 * Math.sin(t * 5 + i); g.strokeStyle = i % 2 ? '#4f5a2a' : '#38421f'; g.lineWidth = 7; g.beginPath(); g.moveTo((hash(i) - 0.5) * 90, 0); g.quadraticCurveTo(Math.cos(a) * r * 0.4 + m, Math.sin(a) * r * 0.7, Math.cos(a) * r + m, Math.sin(a) * r); g.stroke(); g.fillStyle = i % 3 ? '#6a7a36' : '#87964a'; for (let j = 0; j < 3; j++) { g.beginPath(); g.ellipse(Math.cos(a) * r * (0.55 + 0.2 * j) + m, Math.sin(a) * r * (0.6 + 0.18 * j), 15, 7, a + j, 0, TAU); g.fill(); } } g.restore(); };
const prato = (g, x, y, s, t) => { g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, -20, 330, '#ff9a3c', 0.5); g.fillStyle = '#8a4a24'; g.beginPath(); g.moveTo(-190, -20); g.quadraticCurveTo(-150, 120, -60, 130); g.lineTo(60, 130); g.quadraticCurveTo(150, 120, 190, -20); g.fill(); g.fillStyle = '#5a2c14'; g.beginPath(); g.ellipse(0, -20, 190, 46, 0, 0, TAU); g.fill(); g.fillStyle = '#b8481c'; g.beginPath(); g.ellipse(0, -16, 168, 36, 0, 0, TAU); g.fill(); for (let i = 0; i < 40; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 50)); g.fillStyle = i % 2 ? '#d9702c' : '#8e3414'; g.beginPath(); g.ellipse(Math.cos(a) * r * 150, -16 + Math.sin(a) * r * 29, 11, 6, a, 0, TAU); g.fill(); } g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const p = (t * 0.45 + i * 0.25) % 1; g.strokeStyle = `rgba(255,236,200,${0.45 * Math.sin(p * Math.PI)})`; g.lineWidth = 14; g.beginPath(); for (let k = 0; k < 12; k++) g.lineTo(-90 + i * 60 + 18 * Math.sin(k * 0.6 + t * 3 + i), -50 - p * 170 - k * 11); g.stroke(); } g.restore(); };

// ---------- cenas
const s1 = (g, t) => { // 0: o pai e o filho
  noite(g, t, 130); raio(g, 540, -80, 1660, 170, 800, 0.45 + 0.4 * seg(t, 0, 0.9)); hills(g, 1230, 80, 9, '#23281a', '#12160d'); terra(g, 1440, 0.45, { luz: 0.35 }); tenda(g, 880, 1470, 0.75, 0.9); chaoLuz(g, 540, 1650, 500, 0.8); po(g, t, 540, 120, 560, 450, 1550, 0.8);
  const se = seg(t, 1.25, 2.2, io); fig(g, 370 - 30 * se, 1660, 6.8, breathe({ ...(t > 1.25 ? PZ.sad : PZ.stand) }, t), VELHO, luz(540, 400, 0.85, { dark: 0.4 })); rapaz(g, lerp(640, 740, se), 1660, 5.6, breathe({ ...PZ.stand }, t + 1), luz(540, 400, 0.85, { face: -1, dark: 0.35 }));
  placa(g, 'ENTREGAR?', 540, 760, pop(t, 0.02) * (1 - seg(t, 2.4, 2.6)), { z: 112 }); const n = Math.round(25 * seg(t, 2.6, 3.7)); placa(g, `${n} anos`, 540, 760, pop(t, 2.6), { z: 130, cor: C.cream }); placa(g, 'de espera', 540, 950, pop(t, 3.6), { z: 62 }); faiscas(g, 540, 760, 3.7, t, 40, 560, 0.9);
};
const s2 = (g, t) => { // 4.7: bloco 2, episódio 2
  E.parede(g, t, 0.9); const sai = seg(t, 5.9, 6.5, io); if (t > 4.75 && sai < 1) K.cartao(g, K.mini('ep5', (z) => EP5.capas.reels(z)), lerp(540, 300, sai), 1080, 560 * (1 - 0.8 * sai), { n: 1, giro: Math.cos((1 - outC(inv(t, 4.75, 5.15))) * Math.PI / 2), apaga: 0.15 });
  placa(g, 'já viu o 1?', 540, 610, pop(t, 5.0) * (1 - seg(t, 5.9, 6.05)), { z: 64, cor: C.cream });
  placa(g, 'BLOCO 2', 540, 800, pop(t, 6.4, 0.4), { z: 150, cor: C.cream, rot: -0.03 }); placa(g, 'EPISÓDIO 2', 540, 1030, pop(t, 7.1, 0.35), { z: 120 }); faiscas(g, 540, 1030, 7.15, t, 60, 680, 1); placa(g, 'Isaque no altar', 540, 1230, pop(t, 7.9), { z: 60, rot: 0 });
  if (t > 9.1) { const a = seg(t, 9.9, 10.0) * (1 - seg(t, 10.05, 10.25)); g.save(); g.translate(540, 1560 + 14 * a); const k = pop(t, 9.14); g.scale(k, k); tijolo(g, 0, 0, 500, 160, { texto: 'SEGUIR', letra: 100, calor: 0.8, queima: seg(t, 9.95, 10.2), rot: -0.015 }); g.restore(); faiscas(g, 540, 1560, 10, t, 50, 620, 0.9); }
};
const s3 = (g, t) => { // 11.2: a ordem
  noite(g, t, 160); const a = seg(t, 11.9, 12.9); raio(g, 540, -80, 1680, 160, 820, 0.25 + 0.75 * a); hills(g, 1230, 80, 9, '#23281a', '#12160d'); terra(g, 1440, 0.45, { luz: 0.35 }); chaoLuz(g, 540, 1655, 480, 0.85 * a); po(g, t, 540, 120, 560, 450, 1550, a, 50);
  fig(g, 400, 1670, 7, breathe({ ...PZ.olha }, t), VELHO, luz(540, 300, 0.45 + 0.5 * a, { dark: 0.45, sky: a, skyc: '#ffe7b8' }));
  if (t > 13.9) { rapaz(g, 790, 1670, 5.2 * clamp(pop(t, 13.95, 0.4, 1)), breathe({ ...PZ.stand }, t), luz(540, 500, 0.9, { face: -1, dark: 0.3 })); }
  placa(g, 'teu filho', 540, 760, pop(t, 14.05) * (1 - seg(t, 14.8, 14.95)), { z: 92, cor: C.cream }); placa(g, 'teu único', 540, 760, pop(t, 15.1) * (1 - seg(t, 16.2, 16.35)), { z: 104, cor: C.cream }); placa(g, 'ISAQUE', 480, 780, pop(t, 16.4, 0.35, 2), { z: 124 }); faiscas(g, 540, 760, 16.45, t, 60, 680, 1); coracao(g, 790, 1060, 0.75 * pop(t, 17.3) * (1 + 0.08 * Math.max(0, Math.sin(t * 7))));
};
const s4 = (g, t) => { // 18.1: madrugada, lenha, três dias
  const m = seg(t, 19.9, 21.0); tarde(g, t, 0.15 + 0.35 * m); if (m < 1) stars(g, Math.round(120 * (1 - m)), 0.8, t); chao(g, 1440);
  if (t < 22.2) { tenda(g, 850, 1470, 0.8, 0.8); const go = t > 21.0 ? Math.max(0, Math.sin((t - 21.0) * 9)) : 0; fig(g, 330, 1660, 6.6, { ...breathe(PZ.stand, t), aF: [30, lerp(-52, -98, t > 20.9 ? go : 0)] }, VELHO, luz(700, 1000, 0.8, { dark: 0.35 }));
    const r = seg(t, 21.35, 21.6); g.save(); g.translate(680, 1640); g.fillStyle = '#4a2f18'; g.beginPath(); g.ellipse(0, 0, 110, 32, 0, 0, TAU); g.fill(); [-1, 1].forEach((l) => { g.save(); g.translate(l * 70 * r, -70 + 40 * r); g.rotate(l * 1.2 * r); g.fillStyle = l < 0 ? '#8a5a30' : '#7a4c26'; g.fillRect(l < 0 ? -42 : 0, -90, 42, 160); g.fillStyle = '#d9a86a'; g.fillRect(l < 0 ? -42 : 0, -98, 42, 14); g.restore(); }); g.restore(); faiscas(g, 680, 1540, 21.4, t, 36, 460, 0.8);
    placa(g, 'sem enrolar', 540, 760, pop(t, 19.1) * (1 - seg(t, 19.85, 20)), { z: 84, cor: C.cream }); placa(g, 'madrugada', 540, 760, pop(t, 20.5) * (1 - seg(t, 21.2, 21.3)), { z: 90 }); placa(g, 'lenha', 540, 760, pop(t, 21.65), { z: 100, cor: C.cream }); return; }
  caminho(g); const w = (t - 22.2) * 62; [[180, 5.4, VELHO], [370, 4.7, ISAQUE], [20, 4.4, AGAR]].forEach(([x, s, o], i) => i < 2 && fig(g, x + w + 60, 1660, s, anda({ ...PZ.stand }, t + i, 1), o, luz(800, 800, 0.8, { dark: 0.35 }))); feixeLenha(g, 180 + w + 8, 1660 - 330, 0.8, -0.3);
  [1, 2, 3].forEach((n, i) => { const k = pop(t, 23.2 + 0.32 * i); placa(g, `dia ${n}`, 230 + 290 * i, 780, k, { z: 72, cor: n === 3 ? C.lime : C.cream, rot: 0.03 * (i - 1) }); });
};
const subida = (g, t, u, quem, carga) => { const [x, y] = sobe(u), s = lerp(5.6, 4.4, u); fig(g, x, y, s, anda({ ...PZ.stand }, t, 1, 6), quem, luz(860, 700, 0.8, { dark: 0.35 })); carga(x, y, s); return [x, y, s]; };
const s5 = (g, t) => { // 24.7: Isaque carrega a lenha
  tarde(g, t, 0.6); raio(g, 860, -80, 1100, 130, 480, 0.6); monte(g); const w = seg(t, 24.7, 27.6, (x) => x); const [ax, ay] = sobe(0.42 + 0.28 * w); fig(g, ax + 60, ay, 4.9, anda({ ...PZ.stand }, t + 0.5, 1, 6), VELHO, luz(860, 700, 0.8, { dark: 0.4 }));
  const [x, y] = subida(g, t, 0.02 + 0.3 * w, ISAQUE, (a, b, s) => feixeLenha(g, a - 9 * s, b - 64 * s + 6 * Math.abs(Math.sin(t * 6)), s / 5.2, -0.4)); placa(g, 'a lenha', 330, 780, pop(t, 26.3) * (1 - seg(t, 26.75, 26.9)), { z: 92, cor: C.cream }); placa(g, 'ISAQUE', 340, 650, pop(t, 27.0, 0.3), { z: 112 }); faiscas(g, x, y - 260, 27.05, t, 40, 520, 0.8);
};
const s6 = (g, t) => { // 27.6: onde está o cordeiro?
  tarde(g, t, 0.45); chao(g, 1440); caminho(g); rapaz(g, 300, 1670, 6, breathe({ ...PZ.olha }, t), luz(620, 900, 0.85, { dark: 0.3 })); fig(g, 800, 1670, 7, breathe({ ...(t > 31.2 ? PZ.sad : PZ.stand) }, t), VELHO, luz(540, 900, 0.75, { face: -1, dark: 0.4 })); feixeLenha(g, 215, 1290, 1.0, -0.4);
  if (t > 28.9) placa(g, '“Pai...”', 340, 860, pop(t, 30.1) * (1 - seg(t, 31.0, 31.15)), { z: 92, cor: C.cream }); if (t > 31.1) { const p = Math.max(0.05, pop(t, 31.25)); g.save(); g.globalAlpha = (0.45 + 0.15 * Math.sin(t * 8)) * seg(t, 31.25, 31.35); E.poeCordeiro(g, 560, 1300, 1.7 * clamp(p, 0, 1.1), t, { luz: [luz(540, 900, 0.9)], dark: 0.1 }); g.restore(); E.interroga(g, 560, 960, 230, inv(t, 31.3, 31.6)); }
};
const s7 = (g, t) => { // 31.9: Deus proverá
  noite(g, t, 160); const a = seg(t, 32.6, 33.7); raio(g, 540, -80, 1700, 190, 920, 0.25 + 0.75 * a); glow(g, 540, 260, 700, '#ffd68a', 0.5 * a); hills(g, 1290, 90, 17, '#1c2216', '#0c0f08'); terra(g, 1460, 0.4, { luz: 0.35 }); chaoLuz(g, 540, 1660, 500, 0.8 * a); po(g, t, 540, 200, 700, 400, 1600, a, 60);
  fig(g, 420, 1670, 6.6, breathe({ ...PZ.olha }, t), VELHO, luz(540, 200, 0.9, { dark: 0.45, sky: a, skyc: '#ffe7b8' })); rapaz(g, 690, 1670, 5.4, breathe({ ...PZ.olha }, t + 1), luz(540, 200, 0.9, { dark: 0.4, sky: a, skyc: '#ffe7b8' })); placa(g, 'DEUS', 540, 720, pop(t, 33.45, 0.3), { z: 110, cor: C.cream }); placa(g, 'PROVERÁ', 540, 910, pop(t, 33.8, 0.35, 2), { z: 140 }); faiscas(g, 540, 910, 33.85, t, 70, 740, 1);
};
const mesa = (g, t, a) => { chaoLuz(g, 560, 1660, 480, 0.4 + 0.5 * a); [0, 1, 2].forEach((i) => { const k = outC(inv(t, 34.9 + 0.35 * i, 35.4 + 0.35 * i)); if (k > 0 && i === 2) altarG(g, 640, 1660, 4.6); else if (k > 0 && t < 35.65) altarG(g, 640, 1660 + 500 * (1 - k), 4.6); }); };
const deitado = (g, t) => { g.save(); g.translate(790, 1360); g.rotate(-Math.PI / 2); rapaz(g, 0, 0, 3.5, { ...PZ.stand }, luz(0, -300, 0.7, { dark: 0.3, shadow: 0 })); g.restore(); g.strokeStyle = '#e0c690'; g.lineWidth = 9; g.lineCap = 'round'; [560, 640, 705].forEach((x, i) => { const k = seg(t, 37.1 + 0.15 * i, 37.4 + 0.15 * i); if (k > 0) { g.beginPath(); g.moveTo(x, 1290); g.quadraticCurveTo(x + 18, 1330, x, 1290 + 84 * k); g.stroke(); } }); };
const lamina = (g, x, y, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(-0.5); g.fillStyle = '#6a4222'; g.fillRect(-9, -6, 18, 46); g.fillStyle = '#d8d2c0'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-10, -120); g.quadraticCurveTo(20, -70, 16, -6); g.fill(); g.restore(); };
const s8 = (g, t) => { // 34.7: altar, cordas, cutelo
  fillAll(g, [[0, '#0a0d0a'], [0.5, '#2a1c10'], [0.72, '#6a3a18'], [1, '#0c0704']]); [0, 1, 2].forEach((i) => nuvem(g, ((i * 420 + t * 30) % 1500) - 200, 420 + 70 * (i % 2), 1.8, 0.8)); hills(g, 1290, 80, 5, '#1c140a', '#0c0804'); terra(g, 1470, 0.4, { luz: 0.25 });
  mesa(g, t, 0); if (t > 36.9) deitado(g, t); const up = seg(t, 38.15, 38.7, io); fig(g, 270, 1670, 7, { ...breathe(up > 0 ? PZ.stand : PZ.sad, t), ...(up > 0 ? { aF: [lerp(26, 20, up), lerp(-56, -112, up)] } : {}) }, VELHO, luz(640, 900, 0.7, { dark: 0.5 })); lamina(g, 270 + 20 * 7, 1670 - 108 * 7, seg(t, 38.55, 38.75));
  placa(g, 'o altar', 540, 720, pop(t, 36.3) * (1 - seg(t, 37, 37.1)), { z: 92, cor: C.cream });
};
const s9 = (g, t) => { // 39.5: a voz do céu
  noite(g, t, 90); const a = seg(t, 40.1, 41.2); glow(g, 540, 160, 1000, '#ffe2a8', 0.75 * a); raio(g, 540, -80, 1720, 260, 1150, 0.2 + 0.8 * a); hills(g, 1290, 80, 5, '#23281a', '#0c0f08'); terra(g, 1470, 0.45, { luz: 0.4 }); mesa(g, t, a); deitado(g, t); po(g, t, 540, 260, 800, 300, 1550, a, 70);
  [41.4, 42.06].forEach((q) => { const p = inv(t, q, q + 0.9); if (p > 0 && p < 1) { g.strokeStyle = rgba('#ffe6b4', 0.8 * (1 - p)); g.lineWidth = 14; g.beginPath(); g.arc(540, 200, 120 + 900 * outC(p), 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } });
  const d = seg(t, 42.95, 43.6, io); fig(g, 270, 1670, 7, { ...breathe(d >= 1 ? PZ.olha : PZ.stand, t), ...(d < 1 ? { aF: [20, lerp(-112, -60, d)] } : {}) }, VELHO, luz(540, 200, 0.6 + 0.35 * a, { dark: 0.45, sky: a, skyc: '#ffe7b8' })); lamina(g, 410, lerp(914, 1800, seg(t, 42.95, 43.4, (x) => x * x)), 1 - seg(t, 43.3, 43.45));
  placa(g, 'ABRAÃO!', 460, 690, pop(t, 41.45) * (1 - seg(t, 42.75, 42.9)) * (1 + 0.15 * Math.max(0, 1 - Math.abs(t - 42.15) * 5)), { z: 100, cor: C.cream }); placa(g, 'NÃO!', 470, 740, pop(t, 42.98, 0.3, 2.2), { z: 170 }); faiscas(g, 540, 760, 43, t, 80, 800, 1);
};
const s10 = (g, t) => { // 45.4: o carneiro no mato
  tarde(g, t, 0.6 + 0.4 * seg(t, 45.4, 46.6)); raio(g, 680, -80, 1560, 150, 660, 0.75); chao(g, 1440); chaoLuz(g, 680, 1640, 420, 0.8); moita(g, 640, 1650, 2.2, t, 30); const p = t > 46.6 ? 10 * Math.sin(t * 13) * (1 - seg(t, 47.8, 48.2)) : 0; carneiro(g, 720 + p, 1650, 3.5, t); moita(g, 540, 1680, 1.9, t + 2, 20);
  fig(g, 180, 1680, 5.8, breathe({ ...PZ.stand }, t), VELHO, luz(680, 900, 0.85, { dark: 0.35 })); placa(g, 'olha lá', 330, 760, pop(t, 45.9) * (1 - seg(t, 46.5, 46.65)), { z: 84, cor: C.cream }); placa(g, 'CARNEIRO', 520, 760, pop(t, 46.75) * (1 - seg(t, 48.1, 48.25)), { z: 112 }); placa(g, 'no lugar', 500, 740, pop(t, 48.7), { z: 112 }); placa(g, 'do filho', 520, 920, pop(t, 49.2), { z: 92, cor: C.cream }); faiscas(g, 500, 740, 48.75, t, 50, 620, 1);
};
const s11 = (g, t) => { // 50: repara
  tarde(g, t, 0.35); raio(g, 860, -80, 1080, 130, 460, 0.55); monte(g, '#3a3a20'); const w = seg(t, 50, 56, (x) => x), v = seg(t, 55.4, 56.0);
  subida(g, t, 0.1 + 0.5 * w, ISAQUE, (x, y, s) => { g.save(); g.globalAlpha = 1 - v; feixeLenha(g, x - 9 * s, y - 64 * s, s / 5, -0.4); g.restore(); if (v > 0) { g.save(); g.globalAlpha = v; cruz(g, x - 4 * s, y - 52 * s, s / 5.2, -0.9); g.restore(); } });
  placa(g, 'REPARA', 540, 760, pop(t, 50.35) * (1 - seg(t, 51.3, 51.45)), { z: 124 }); [['filho amado', 51.65], ['sobe o monte', 53.15], ['leva a lenha', 54.7]].forEach(([x, q], i) => placa(g, x, 330, 590 + 108 * i, pop(t, q) * (1 - seg(t, 55.4, 55.55)), { z: 54, cor: i % 2 ? C.lime : C.cream, rot: 0 })); E.interroga(g, 400, 720, 250, inv(t, 55.6, 55.9));
};
const s12 = (g, t) => { // 56: Jesus sobe com a cruz
  fillAll(g, [[0, '#0c0c0c'], [0.45, '#3a2212'], [0.68, '#a8562a'], [1, '#120905']]); glow(g, 860, 980, 620, '#ffc46b', 0.55); raio(g, 860, -80, 1060, 150, 520, 0.8); monte(g, '#4a3018'); const w = seg(t, 56, 60.2, (x) => x);
  subida(g, t * 0.8, 0.12 + 0.46 * w, JESUS, (x, y, s) => cruz(g, x - 4 * s, y - 52 * s, s / 4.6, -0.9)); po(g, t, 860, 120, 420, 300, 1050, 0.9);
  placa(g, 'séculos depois', 400, 740, pop(t, 56.9) * (1 - seg(t, 57.65, 57.8)), { z: 68, cor: C.cream }); placa(g, 'JESUS', 380, 660, pop(t, 57.85, 0.35), { z: 150 }); placa(g, 'a cruz', 800, 1480, pop(t, 59.4), { z: 80, cor: C.cream });
};
const s13 = (g, t) => { // 60: ninguém tomou o lugar dele
  fillAll(g, [[0, '#0a0a0a'], [0.5, '#2c1a10'], [0.7, '#8a4622'], [1, '#0e0704']]); const a = seg(t, 60.0, 61.4); glow(g, 540, 1000, 780, '#ffc46b', 0.35 + 0.35 * a); raio(g, 540, -80, 1500, 170, 760, 0.4 + 0.6 * a); g.fillStyle = '#1a1008'; g.beginPath(); g.moveTo(-300, 1700); g.quadraticCurveTo(540, 1240, 1380, 1700); g.lineTo(1380, 2900); g.lineTo(-300, 2900); g.fill();
  cruz(g, 540, 1290, 1.75, 0, '#3a2010'); po(g, t, 540, 160, 640, 400, 1450, a, 56); placa(g, 'NINGUÉM', 460, 660, pop(t, 61.3, 0.35), { z: 112 }); placa(g, 'no lugar Dele', 540, 1660, pop(t, 62.0), { z: 72, cor: C.cream, rot: 0 });
};
const s14 = (g, t) => { // 62.9: medo de entregar
  noite(g, t, 90); const a = seg(t, 65.3, 66.2), e = seg(t, 65.5, 67.2, io); raio(g, 540, -80, 1680, 170, 800, 0.2 + 0.8 * a); hills(g, 1240, 80, 9, '#23281a', '#12160d'); terra(g, 1440, 0.45, { luz: 0.35 }); chaoLuz(g, 540, 1660, 460, 0.8 * a);
  fig(g, 480, 1670, 7, { ...breathe(a > 0.3 ? PZ.olha : PZ.sad, t), aF: [28, lerp(-50, -72, e)], aB: [24, lerp(-48, -68, e)] }, { ...ISAQUE, robe: '#76864f', mantle: '#4a3a2a' }, luz(540, 300, 0.45 + 0.5 * a, { dark: 0.45, sky: a, skyc: '#ffe7b8' }));
  coracao(g, lerp(710, 640, e), lerp(1280, 600, e) + 10 * Math.sin(t * 3), 0.7 + 0.1 * Math.max(0, Math.sin(t * 7))); placa(g, 'medo', 330, 760, pop(t, 64.1) * (1 - seg(t, 65.2, 65.35)), { z: 100, cor: C.cream }); placa(g, 'CONFIA', 540, 850, pop(t, 65.5, 0.35, 2) * (1 - seg(t, 66.3, 66.4)), { z: 130 }); placa(g, 'DEUS PROVERÁ', 540, 850, pop(t, 66.45), { z: 96 }); faiscas(g, 540, 1010, 66.5, t, 60, 680, 1);
};
const s15 = (g, t) => { // 67.5: o guia
  E.parede(g, t, 0.9); raio(g, 540, -80, 1700, 220, 900, 0.65); po(g, t, 540, 200, 640, 500, 1600, 0.8, 60); terra(g, 1540, 0.4, { luz: 0.3 }); embers(g, 150, 1620, 0.55, 1, t, { sparks: 1 }); embers(g, 930, 1620, 0.55, 1, t + 3, { sparks: 1, seed: 4 });
  if (t < 70.2) for (let i = 0; i < 5; i++) { const k = pop(t, 68.5 + 0.24 * i); if (k > 0) { g.save(); g.globalAlpha = 1 - seg(t, 69.95, 70.2); g.translate(180 + i * 165, 1480 - i * 110); g.scale(k, k); glow(g, 0, 0, 120, '#ffc46b', 0.5); g.fillStyle = i === 4 ? C.lime : C.cream; g.beginPath(); g.roundRect(-72, -30, 144, 60, 18); g.fill(); g.fillStyle = '#10140b'; g.font = '900 40px "Inter Tight"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`dia ${i + 1}`, 0, 3); g.restore(); } }
  placa(g, 'oração', 260, 1500, pop(t, 71.5), { z: 66, cor: C.cream }); placa(g, 'exercício', 810, 1500, pop(t, 72.2), { z: 66, rot: 0.04 });
};
const s16 = (g, t) => { // 75: próximo, Jacó e Esaú
  E.parede(g, t, 0.9); const p = pop(t, 75.15, 0.35, 1.2); K.cartao(g, null, 540, 1060, 640 * clamp(p, 0, 1.05), { n: 3, rot: 0.02 * Math.sin(t * 2) });
  if (p > 0.9) { g.save(); g.beginPath(); g.roundRect(540 - 315, 1060 - 365, 630, 786, 34); g.clip(); noite(g, t, 80); glow(g, 540, 1180, 420, '#ff9a3c', 0.4); hills(g, 1250, 70, 21, '#23281a', '#0c0f08'); fig(g, 400, 1440, 4.8, breathe(PZ.stand, t), { robe: '#c2ad84', mantle: '#4a5a6a', skin: '#a8714a', hair: '#241810' }, luz(540, 1100, 0.7, { face: -1, dark: 0.55 })); fig(g, 690, 1440, 5.2, breathe(PZ.stand, t + 1), { robe: '#8a4a24', mantle: '#5a2c14', skin: '#a05a34', hair: '#8a3614', beard: 1 }, luz(540, 1100, 0.7, { dark: 0.55 })); g.restore(); }
  placa(g, 'JACÓ E ESAÚ', 540, 1560, pop(t, 76.6), { z: 92 }); faiscas(g, 540, 1560, 76.65, t, 50, 620, 0.9);
};
const s17 = (g, t) => { // 77.8: um prato de comida
  fillAll(g, [[0, '#0d0906'], [0.55, '#2c170a'], [1, '#0c0704']]); glow(g, 540, 1240, 760, '#ff9a3c', 0.45 * flick(t)); g.fillStyle = '#3a2212'; g.fillRect(-300, 1400, W + 600, 900); g.fillStyle = '#6a4222'; g.fillRect(-300, 1392, W + 600, 16); const k = pop(t, 78.0, 0.45, 1.2); prato(g, 540, 1262, 1.5 * k, t); E.interroga(g, 540, 800, 250, inv(t, 78.9, 79.2) * (1 - seg(t, 79.9, 80))); placa(g, 'um prato!', 540, 760, pop(t, 80.05, 0.3, 2), { z: 130 }); faiscas(g, 540, 1200, 80.1, t, 50, 640, 0.9);
};

const T0 = 80.95, TF = 81.1, DUR = 84.5;
// capa: arquivo 9:16 com tudo no miolo 4:5 (y de 285 a 1635)
export const capa = (g) => {
  const t = 3.2; tarde(g, t, 0.5); raio(g, 800, -80, 1300, 150, 620, 0.95); g.save(); g.translate(0, 60); monte(g, '#5a5228'); altarG(g, 900, 1118, 2.4); const [x, y] = sobe(0.42); fig(g, x, y, 5.6, anda({ ...PZ.stand }, 0.4, 1), ISAQUE, luz(860, 700, 0.95, { dark: 0.25 })); feixeLenha(g, x - 50, y - 358, 1.15, -0.4); g.restore(); po(g, t, 800, 120, 460, 500, 1200, 1);
  g.save(); g.translate(0, 200); tituloCapa(g, ['Quem carregou', 'a lenha', '*foi o filho']); g.restore(); placa(g, 'BLOCO 2 · EP. 2', 540, 380, 1, { z: 52, rot: 0 });
};

const Z = (d, a = 1.0, b = 1.06, y = 1150) => [[0, a, 540, y], [d, b, 540, y]];
const CENAS = [
  [0, s1, 0, [[0, 1.2, 540, 1150], [1.2, 1.0, 540, 1100], [4.7, 1.07, 540, 1100]]], [4.7, s2, 0.22, Z(6.4, 1.0, 1.04, 1050)], [11.2, s3, 0.22, Z(6.8, 1.0, 1.08, 1100)], [18.1, s4, 0.22, Z(6.5, 1.0, 1.05, 1200)],
  [24.7, s5, 0.22, Z(2.8, 1.0, 1.06, 1200)], [27.6, s6, 0.22, Z(4.2, 1.0, 1.08, 1150)], [31.9, s7, 0.22, Z(2.7, 1.0, 1.07, 1050)], [34.7, s8, 0.22, Z(4.7, 1.0, 1.1, 1300)], [39.5, s9, 0.2, [[0, 1.1, 540, 1300], [2.0, 1.0, 540, 1050], [3.6, 1.07, 540, 1000], [5.8, 1.0, 540, 1050]]],
  [45.4, s10, 0.22, Z(4.5, 1.0, 1.08, 1200)], [50.0, s11, 0.25, Z(5.9, 1.0, 1.05, 1150)], [56.0, s12, 0.35, Z(4.0, 1.0, 1.08, 1150)], [60.0, s13, 0.3, Z(2.8, 1.0, 1.06, 1100)], [62.9, s14, 0.25, Z(4.6, 1.0, 1.07, 1150)],
  [67.5, s15, 0.25, Z(7.4, 1.0, 1.06, 1100)], [75.0, s16, 0.2, Z(2.7, 1.0, 1.04, 1150)], [77.8, s17, 0.22, Z(3.1, 1.0, 1.1, 1200)],
  [T0, encerramento({ t0: T0 + 9, tf: TF, ref: 'Gênesis 22' }), 0.22, [[0, 1, 540, 960], [3, 1, 540, 960]]],
];
const V = estilo({ falas, palavras, fimFalas: T0, dur: DUR, cenas: CENAS.map(([t, fn, fusao]) => ({ t, fn, fusao })), camera: CENAS.flatMap(([t0, , , cam]) => cam.map(([d, ...r], i) => [i ? t0 + d : t0, ...r])), cortes: CENAS.slice(1).map(([t]) => t) });
const init0 = V.init, draw0 = V.draw;
// o guia do perfil: capa original, pequeno no canto; grande quando a narração fala dele
V.init = async () => { await init0(); await usarCapa('capa-guia.jpg'); };
V.draw = (g, t) => { draw0(g, t); guiaNaTela(g, t, { entra: 11.4, sai: 75.0, canto: [955, 570, 196], foco: [540, 990, 700], fala: [70.3, 75.0] }); };
export default Object.assign(V, { capas: { reels: capa } });
