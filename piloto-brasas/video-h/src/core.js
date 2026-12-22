// Funções compartilhadas pelos três estilos: tempo, curvas, texto sincronizado e utilidades de desenho.
// Tela 16:9. O mundo desenhado continua em coordenadas do vertical (centro x=540); a janela mostra de x=-690 a 1770 e de y=430 a 1815.
export const OW = 1920, OH = 1080, K = 0.78, Y0 = 430; export const world = (g) => g.setTransform(K, 0, 0, K, OW / 2 - 540 * K, -Y0 * K);
export const W = 1080, H = 1920, DUR = 73, FPS = 30;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const inv = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (p) => p * p * (3 - 2 * p);
export const outC = (p) => 1 - Math.pow(1 - p, 3);
export const inC = (p) => p * p * p;
export const io = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const back = (p, s = 1.9) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2));
export const seg = (t, a, b, e = io) => e(inv(t, a, b));
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise = (x) => { const i = Math.floor(x), f = smooth(x - i); return lerp(hash(i), hash(i + 1), f) * 2 - 1; };
export const flick = (t, s = 0) => 0.82 + 0.1 * noise(t * 5 + s) + 0.08 * noise(t * 13 + s * 3);
export const mix = (a, b, p) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(p))).toString(16).padStart(2, '0')).join(''); };
export const rgba = (c, a) => { const h = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return `rgba(${h},${a})`; };
export const lerpO = (a, b, p) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] ?? b[k], y = b[k] ?? a[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], p)) : typeof x === 'number' ? lerp(x, y, p) : p < 0.5 ? x : y; } return o; };

// Falas: [início, texto com *destaque*, referência]. Os tempos das palavras vêm da transcrição.
export const P = [
  [0, 'Pedro negou Jesus *três *vezes.'], [2.6, 'E Jesus fez *café *da *manhã pra ele.'],
  [5.18, 'E tem um *detalhe nessa fogueira'], [6.8, 'que quase *ninguém percebe.'],
  [9.0, 'Volta comigo pra noite em que Jesus foi *preso.'], [11.8, 'Tava frio. Pedro se esquentava perto de umas *brasas.', 'João 18:18'],
  [15.32, 'E naquela noite, *três *vezes,'], [17.44, 'ele disse que *não *conhecia Jesus.', 'João 18:17-27'],
  [19.74, 'Aí o *galo cantou.'], [21.38, 'E Pedro *chorou.', 'Lucas 22:62'],
  [22.76, 'Dias depois, Pedro foi pescar.'], [24.88, 'Passou a noite inteira no barco e não pegou *nada.', 'João 21:3'],
  [27.64, 'De manhã, tinha um *homem na praia.'], [30.04, 'Era *Jesus, ressuscitado.', 'João 21:4'],
  [32.04, 'Pedro nem esperou o barco: *pulou *na *água.', 'João 21:7'], [34.76, 'E quando chegou na areia, encontrou *peixe, *pão...'],
  [37.38, 'e *brasas *acesas.', 'João 21:9'], [39.12, 'Agora repara. No grego, essa palavra, *brasas,'],
  [42.1, 'só aparece *duas *vezes em todo o Novo Testamento.'], [45.22, 'Na noite em que Pedro *negou.'],
  [46.96, 'E na manhã em que Jesus chamou ele pra *comer.'], [49.38, 'Jesus não começou com *bronca.'],
  [51.22, 'Começou com: *“venham *comer.”', 'João 21:12'], [53.26, 'Depois, três vezes, perguntou: *“você *me *ama?”', 'João 21:15-17'],
  [56.7, 'E três vezes entregou a Pedro o cuidado das suas *ovelhas.'], [60.6, 'Talvez você também tenha uma noite que queria *apagar.'],
  [63.62, 'Jesus *conhece essa noite.'], [65.38, 'E ainda te chama *pra *perto.'],
  [67.14, 'Manda pra alguém que acha que *não *dá *mais *pra *voltar.'],
];
const WT = [0,.28,.66,1.02,1.56,2.6,3.08,3.36,3.62,3.9,4.08,4.36,4.58,5.18,5.36,5.48,5.6,6.06,6.28,6.8,6.96,7.42,7.8,9,9.26,9.56,9.86,10.08,10.28,10.32,10.6,10.84,11.8,11.94,12.84,13.12,13.32,13.78,14.06,14.26,14.4,15.32,15.38,15.6,16.4,16.6,17.44,17.52,17.78,17.96,18.22,18.7,19.74,20.04,20.22,20.44,21.38,21.44,21.74,22.76,23,23.76,23.92,24.12,24.88,25.16,25.24,25.44,26.02,26.16,26.64,26.8,26.9,27.2,27.64,28.14,28.64,28.84,29.02,29.24,29.38,30.04,30.24,30.98,32.04,32.3,32.62,33.02,33.16,33.64,33.96,34.14,34.76,34.78,34.94,35.2,35.4,36,36.28,37.12,37.38,37.76,38.2,39.12,39.36,40.14,40.26,40.86,40.92,41.26,42.1,42.34,42.66,43.1,43.52,43.78,44.02,44.2,44.38,45.22,45.36,45.64,45.8,45.86,46.12,46.96,47,47.12,47.48,47.66,47.72,48.02,48.4,48.58,48.74,49.38,49.68,49.88,50.24,50.68,51.22,51.66,52.3,52.52,53.26,53.98,54.24,54.64,55.32,55.82,56.08,56.7,56.74,57.1,57.56,58.08,58.14,58.52,58.74,59.12,59.38,59.56,60.6,60.98,61.24,61.64,61.84,62.04,62.36,62.52,62.76,63.62,63.88,64.46,64.58,65.38,65.48,65.7,65.9,66.26,66.44,67.14,67.38,67.52,67.8,67.96,68.16,68.34,68.44,68.62,68.84,68.98];
let k = 0;
export const PHR = P.map(([t0, txt, ref], i) => ({ t0, ref, t1: i + 1 < P.length ? P[i + 1][0] : 70.1, words: txt.split(' ').map((w) => ({ w: w.replace(/^\*/, ''), hi: w[0] === '*', t: WT[k++] })) }));
if (k !== WT.length) throw new Error('palavras ' + k + ' tempos ' + WT.length);

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Quebra em linhas equilibradas
export const layout = (g, words, maxW, space) => {
  const ws = words.map((w) => g.measureText(w.w).width);
  const wrap = (mw) => { const L = [[]]; let x = 0; words.forEach((w, i) => { if (x && x + ws[i] > mw) { L.push([]); x = 0; } L.at(-1).push({ ...w, x, W: ws[i] }); x += ws[i] + space; }); return L; };
  const n = wrap(maxW).length; let mw = maxW; while (mw > 200 && wrap(mw - 20).length === n && Math.max(...ws) < mw - 20) mw -= 20;
  return wrap(mw).map((l) => ({ l, W: l.at(-1).x + l.at(-1).W }));
};

// Esqueleto simples dos personagens (100 unidades = altura; origem nos pés; olhando para a direita)
export const POSE = {
  stand: { hip: [0, -46], chest: [0, -70], head: [2, -88], hb: -15, hf: 16, knee: [11, -24], aF: [13, -42], aB: [-9, -42], tilt: 0 },
  warm: { hip: [-1, -45], chest: [3, -68], head: [8, -85], hb: -15, hf: 15, knee: [12, -24], aF: [32, -52], aB: [27, -56], tilt: 0.15 },
  sad: { hip: [-1, -44], chest: [4, -65], head: [11, -79], hb: -15, hf: 15, knee: [12, -24], aF: [14, -75], aB: [12, -72], tilt: 0.7 },
  kneel: { hip: [-8, -22], chest: [2, -46], head: [9, -63], hb: -22, hf: 18, knee: [19, -13], aF: [33, -20], aB: [27, -24], tilt: 0.25 },
  sit: { hip: [-8, -13], chest: [-3, -38], head: [2, -56], hb: -18, hf: 26, knee: [18, -20], aF: [25, -24], aB: [20, -22], tilt: 0.1 },
  curl: { hip: [-10, -12], chest: [0, -34], head: [13, -45], hb: -18, hf: 22, knee: [17, -29], aF: [21, -26], aB: [19, -28], tilt: 0.8 },
  point: { hip: [0, -46], chest: [0, -70], head: [3, -88], hb: -15, hf: 16, knee: [11, -24], aF: [36, -70], aB: [-9, -42], tilt: 0 },
  row: { hip: [-6, -16], chest: [0, -40], head: [5, -58], hb: -16, hf: 16, knee: [16, -18], aF: [28, -30], aB: [24, -32], tilt: 0.2 },
  leap: { hip: [0, -46], chest: [9, -67], head: [20, -81], hb: -26, hf: 4, knee: [3, -28], aF: [44, -78], aB: [40, -84], tilt: 0.4 },
  arms: { hip: [0, -46], chest: [0, -70], head: [2, -88], hb: -15, hf: 16, knee: [11, -24], aF: [32, -58], aB: [-25, -37], tilt: 0 },
};
export const ik = (a, b, l1, l2, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.999); const th = Math.atan2(dy, dx); const c = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d || 1), -1, 1)); return [[a[0] + Math.cos(th + bend * c) * l1, a[1] + Math.sin(th + bend * c) * l1], [a[0] + Math.cos(th) * d, a[1] + Math.sin(th) * d]]; };
