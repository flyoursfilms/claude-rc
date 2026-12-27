// CONTEÚDO DO VÍDEO: "Prova da Bíblia" (quiz de 10 perguntas). Lista que se preenche, contagem de 3 s e apresentador
import { W, H, clamp, lerp, inv, outC, io, back, seg, hash, flick, rgba, C, TAU, glow, fillAll, embers, fig, raio, faiscas, arca, PZ, encerramento, tituloCapa, estilo } from './base.js';
import { palco3d, NIVEL } from './blocos.js';
import { guiaNaTela, usarCapa } from '../../../../livro/livro.js';
import palavras from '../palavras.json';

const falas = [
  ['*Prova da *Bíblia,'], ['parte *três.'], ['Essa tem | *pegadinha.'], ['*Valendo.'],
  ['Nível *fácil.'], ['*Primeira:'], ['quem ganhou | do pai'], ['uma *túnica | *colorida?'], ['*José.', 'Gênesis 37:3'],
  ['*Segunda:'], ['quem subiu | numa *árvore'], ['pra ver | *Jesus?'], ['*Zaqueu.', 'Lucas 19:4'],
  ['*Terceira:'], ['que *sinal | Deus colocou', 'Gênesis 9:13'], ['nas *nuvens?', 'Gênesis 9:13'], ['O *arco.', 'Gênesis 9:13'],
  ['Nível | *intermediário.'], ['*Quarta:'], ['que *aves | levavam comida'], ['pra *Elias?'], ['*Corvos.', '1 Reis 17:6'],
  ['*Quinta:'], ['que *cidade | teve o *muro'], ['derrubado | no *grito?'], ['*Jericó.', 'Josué 6:20'],
  ['*Sexta:'], ['em que *rio | Jesus foi | *batizado?'], ['*Jordão.', 'Mateus 3:13'],
  ['Como tu | tá *indo?'], ['*Comenta aí.'],
  ['*Sétima:'], ['onde *Deus | apareceu pra | *Moisés,'], ['no meio | do *fogo?'], ['Na *sarça.', 'Êxodo 3:2'],
  ['Nível *difícil.'], ['*Oitava:'], ['de quem | era a *vara'], ['que *floresceu?'], ['*Arão.', 'Números 17:8'],
  ['*Nona:'], ['como se | chamava o *servo'], ['que *Pedro | feriu na *orelha?'], ['*Malco.', 'João 18:10'],
  ['A *última | derruba muita | gente:'], ['quantas *pedras | Davi pegou', '1 Samuel 17:40'], ['no *riacho?', '1 Samuel 17:40'], ['Não foi *uma.'], ['Foram *cinco.', '1 Samuel 17:40'],
  ['Quantas tu | *acertou?'], ['*Manda pra quem | se acha | *sabido.'],
  ['E se quer | viver o que | lê,'], ['tem um *guia | na *bio.'], ['Vai lá | se fizer *sentido | pra ti.'],
];

// [começo da pergunta, começo da contagem, resposta, referência]. A resposta entra 2,8 s depois
const Q = [[4.49, 8.84, "José", "Gn 37:3"], [12.34, 15.48, "Zaqueu", "Lc 19:4"], [18.93, 22.1, "O arco", "Gn 9:13"], [25.5, 30.07, "Corvos", "1Rs 17:6"], [33.58, 36.81, "Jericó", "Js 6:20"], [40.22, 43.09, "Jordão", "Mt 3:13"], [48.36, 52.01, "Na sarça", "Êx 3:2"], [55.57, 59.93, "Arão", "Nm 17:8"], [63.16, 66.78, "Malco", "Jo 18:10"], [70.05, 74.46, "Cinco", "1Sm 17:40"]];
const P = 2.4, R = Q.map((q) => q[1] + P), FIMF = 85.65, X = 858, YC = 700, RC = 172, CHAO = 1640;
const pop = (t, q, d = 0.3, s = 1.6) => back(inv(t, q, q + d), s);

// ---------- apresentador: um baiano de chapéu de palha. origem no chão; 330 de largura, 640 de altura
const falando = (t) => palavras.some((w) => t >= w.start && t <= w.end + 0.04);
const baiano = (g, x, y, s, t, { boca = 0, alegre = 0, pensa = 0, pulo = 0, braco = 0 } = {}) => {
  const b = 4 * Math.sin(t * 2.4), linha = (w = 7) => { g.lineWidth = w; g.strokeStyle = '#1a120a'; g.lineJoin = g.lineCap = 'round'; g.stroke(); }; g.save(); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y + 6, 130 * s * (1 - 0.3 * pulo), 18 * s, 0, 0, TAU); g.fill();
  g.translate(x, y - 70 * pulo * s); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
  [-1, 1].forEach((l) => { g.fillStyle = '#3b4a63'; g.beginPath(); g.roundRect(l * 38 - 30, -190, 60, 176, 14); g.fill(); linha(); g.fillStyle = '#7a4a24'; g.beginPath(); g.ellipse(l * 46, -10, 44, 17, 0, 0, TAU); g.fill(); linha(); });
  const mao = (l, ang, d) => { const ox = l * 82, oy = -330 + b, ax = ox + l * 66 * Math.cos(ang), ay = oy + 66 * Math.sin(ang), mx = ax + l * 62 * Math.cos(d), my = ay + 62 * Math.sin(d); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ax, ay); g.lineWidth = 52; g.strokeStyle = '#1a120a'; g.stroke(); g.lineWidth = 38; g.strokeStyle = '#eee3c6'; g.stroke(); g.beginPath(); g.moveTo(ax, ay); g.lineTo(mx, my); g.lineWidth = 38; g.strokeStyle = '#1a120a'; g.stroke(); g.lineWidth = 25; g.strokeStyle = '#a8683f'; g.stroke(); g.fillStyle = '#a8683f'; g.beginPath(); g.arc(mx + l * 6, my, 24, 0, TAU); g.fill(); linha(6); };
  const L = lerp(1.15, -0.75, clamp(alegre + braco)); mao(1, lerp(1.15, -0.55, alegre), lerp(lerp(1.35, -1.9, pensa), -1.1 + 0.25 * Math.sin(t * 9), alegre)); mao(-1, lerp(L, 0.25, braco * (1 - alegre)), lerp(1.35, lerp(-0.25 + 0.12 * Math.sin(t * 5), -1.1 - 0.25 * Math.sin(t * 9), alegre), clamp(alegre + braco)));
  g.fillStyle = '#eee3c6'; g.beginPath(); g.moveTo(-88, -372 + b); g.quadraticCurveTo(0, -402 + b, 88, -372 + b); g.lineTo(84, -176); g.quadraticCurveTo(0, -160, -84, -176); g.closePath(); g.fill(); linha(); g.fillStyle = '#76864f'; g.beginPath(); g.moveTo(-88, -372 + b); g.lineTo(-34, -388 + b); g.lineTo(-40, -172); g.lineTo(-84, -176); g.closePath(); g.moveTo(88, -372 + b); g.lineTo(34, -388 + b); g.lineTo(40, -172); g.lineTo(84, -176); g.closePath(); g.fill(); linha(5);
  g.save(); g.translate(0, -480 + b * 1.4); g.rotate(0.05 * Math.sin(t * 2.1) + 0.08 * pensa); g.fillStyle = '#a8683f'; [-1, 1].forEach((l) => { g.beginPath(); g.arc(l * 108, 12, 21, 0, TAU); g.fill(); linha(6); }); g.beginPath(); g.ellipse(0, 0, 108, 104, 0, 0, TAU); g.fill(); linha();
  g.fillStyle = '#24170e'; g.beginPath(); g.moveTo(-104, 14); g.quadraticCurveTo(-96, 112, 0, 112); g.quadraticCurveTo(96, 112, 104, 14); g.quadraticCurveTo(78, 40, 50, 28); g.quadraticCurveTo(0, 14, -50, 28); g.quadraticCurveTo(-78, 40, -104, 14); g.fill();
  const pis = (t % 3.1) < 0.13 && !alegre; [-1, 1].forEach((l) => { if (alegre > 0.5 || pis) { g.beginPath(); g.arc(l * 40, -4, 17, Math.PI * 1.1, Math.PI * 1.9); linha(8); } else { g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(l * 40, -10, 22, 25, 0, 0, TAU); g.fill(); linha(5); g.fillStyle = '#1a120a'; g.beginPath(); g.arc(l * 40 - 6 + 4 * pensa, -9 - 9 * pensa, 11, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(l * 22, -46 - (l > 0 ? 10 : 0) * pensa); g.quadraticCurveTo(l * 42, -58 - 9 * pensa, l * 62, -46 - 5 * pensa); linha(10); });
  g.fillStyle = '#8f5532'; g.beginPath(); g.ellipse(0, 18, 14, 11, 0, 0, TAU); g.fill(); const o = Math.max(boca, alegre * 0.8); if (o > 0.12) { g.fillStyle = '#5a1712'; g.beginPath(); g.moveTo(-36, 46); g.quadraticCurveTo(0, 54, 36, 46); g.quadraticCurveTo(30, 52 + 42 * o, 0, 54 + 42 * o); g.quadraticCurveTo(-30, 52 + 42 * o, -36, 46); g.fill(); g.fillStyle = '#fff8e8'; g.beginPath(); g.moveTo(-31, 48); g.quadraticCurveTo(0, 55, 31, 48); g.lineTo(28, 57); g.quadraticCurveTo(0, 63, -28, 57); g.fill(); } else { g.strokeStyle = '#f0c9a4'; g.lineWidth = 7; g.beginPath(); g.moveTo(-26, 52); g.quadraticCurveTo(0, 68 - 14 * pensa, 28, 50); g.stroke(); }
  g.fillStyle = '#d9b05e'; g.beginPath(); g.ellipse(0, -58, 168, 28, 0, 0, TAU); g.fill(); linha(); g.beginPath(); g.moveTo(-88, -64); g.quadraticCurveTo(-82, -152, 0, -154); g.quadraticCurveTo(82, -152, 88, -64); g.quadraticCurveTo(0, -46, -88, -64); g.fill(); linha(); g.fillStyle = '#8a3d22'; g.beginPath(); g.moveTo(-88, -64); g.lineTo(-86, -92); g.quadraticCurveTo(0, -74, 86, -92); g.lineTo(88, -64); g.quadraticCurveTo(0, -46, -88, -64); g.fill(); g.strokeStyle = 'rgba(90,60,20,.45)'; g.lineWidth = 4; [-46, 0, 46].forEach((q) => { g.beginPath(); g.moveTo(q, -82); g.quadraticCurveTo(q * 0.8, -120, q * 0.5, -150); g.stroke(); }); g.restore(); g.restore();
};

const balao = (g, txt, t, a, b) => { const p = pop(t, a, 0.32) * (1 - seg(t, b - 0.2, b)); if (p <= 0) return; g.save(); g.translate(360, 1712); g.rotate(-0.025 + 0.012 * Math.sin(t * 5)); g.scale(p, p); g.font = '900 54px "Inter Tight"'; const w = g.measureText(txt).width + 76; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 24; g.fillStyle = '#ff9a3c'; g.beginPath(); g.roundRect(-w / 2, -54, w, 108, 34); g.moveTo(w / 2 - 90, -50); g.lineTo(w / 2 + 6, -110); g.lineTo(w / 2 - 24, -40); g.fill(); g.shadowBlur = 0; g.fillStyle = '#10140b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4); g.restore(); };
const cena = (g, t) => {
  const i = Q.findIndex((q, j) => t >= q[1] && t < R[j]), r = R.findIndex((q) => t >= q && t < q + 1), fest = t > 79.05 && t < FIMF ? 1 : 0;
  palco3d(g, t, { Q, R, fala: falando(t) ? 0.3 + 0.7 * Math.abs(Math.sin(t * 16)) : 0, alegre: r >= 0 ? seg(t, R[r], R[r] + 0.14) * (1 - seg(t, R[r] + 0.8, R[r] + 1)) : fest * seg(t, 79.05, 79.25), pensa: i >= 0 ? seg(t, Q[i][1], Q[i][1] + 0.25) : 0, pulo: r >= 0 ? Math.max(0, Math.sin(inv(t, R[r], R[r] + 0.5) * Math.PI)) : fest * Math.abs(Math.sin((t - 79.05) * 5)) * 0.7 });
  NIVEL.forEach(([, q]) => { const a = Q[q][0]; if (t >= a && t < a + 1) faiscas(g, 540, 200, a + 0.1, t, 60, 760, 1); }); if (r >= 0) faiscas(g, 842, 645, R[r], t, 50, 620, 1); balao(g, 'comenta aí', t, 46.46, 48.36); balao(g, 'quantas acertou?', t, 79.05, 80.19); balao(g, 'manda pra alguém', t, 80.19, 81.72); guiaNaTela(g, t, { fala: [81.72, 85.55], sai: 85.65 });
};

const TF = 85.8, DUR = 88.95;
// capa: arquivo 9:16 com tudo no miolo 4:5 (y de 285 a 1635)
export const capa = (g) => { palco3d(g, 0.9, { Q, R, fala: 0.9, alegre: 0.92, modoCapa: 1 }); g.save(); g.translate(0, 240); tituloCapa(g, ['Parte 3:', 'cai na', '*pegadinha?']); g.restore(); };

const CORTES = [0, 4.49, 12.34, 18.93, 25.5, 33.58, 40.22, 46.46, 48.36, 55.57, 63.16, 70.05, 79.05];
const CENAS = [...CORTES.map((t) => [t, cena, 0, [[0, 1, 540, 960], [2, 1, 540, 960]]]), [FIMF, encerramento({ t0: FIMF + 9, tf: TF, ref: 'Lê a Bíblia todo dia' }), 0.22, [[0, 1, 540, 960], [3, 1, 540, 960]]]];
const V = estilo({ falas, palavras, fimFalas: FIMF, dur: DUR, cenas: CENAS.map(([t, fn, fusao]) => ({ t, fn, fusao })), camera: CENAS.flatMap(([t0, , , cam]) => cam.map(([d, ...r], i) => [i ? t0 + d : t0, ...r])), cortes: CENAS.slice(1).map(([t]) => t) });
const init0 = V.init;
V.init = async () => { await init0(); await usarCapa('capa-guia.jpg'); };
export default Object.assign(V, { capas: { reels: capa } });
