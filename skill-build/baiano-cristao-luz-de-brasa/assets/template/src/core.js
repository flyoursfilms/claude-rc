// Tempo, curvas, quebra de texto e poses. Não muda de vídeo para vídeo.
export const W = 1080, H = 1920, FPS = 30;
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
