// Traço de anime adulto, semirrealista: tinta de espessura variável, sombra dura, pele com volume, hachura. Personagem original.
import { W, H, clamp, lerp, hash, noise, flick, mix, rgba, C, TAU, glow, vgrad, canvas } from './base.js';
const INK = '#120c08';
// curva suave por pontos (Catmull-Rom)
const curva = (P, n = 10) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); } } o.push(P.at(-1)); return o; };
const forma = (g, P, n) => { const q = curva([...P, P[0]], n); g.beginPath(); q.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
// pincel: fino nas pontas, grosso no meio
const tinta = (g, P, w = 7, cor = INK, a = 1, pico = 0.45) => { const q = curva(P, 8), L = [], R = [], n = q.length - 1; q.forEach(([x, y], i) => { const b = q[Math.max(0, i - 1)], c = q[Math.min(n, i + 1)], dx = c[0] - b[0], dy = c[1] - b[1], d = Math.hypot(dx, dy) || 1, u = i / n, e = (w / 2) * (u < pico ? Math.sin((u / pico) * Math.PI / 2) : Math.cos(((u - pico) / (1 - pico)) * Math.PI / 2)) ** 0.7; L.push([x - (dy / d) * e, y + (dx / d) * e]); R.push([x + (dy / d) * e, y - (dx / d) * e]); }); g.save(); g.globalAlpha *= a; g.fillStyle = cor; g.beginPath(); [...L, ...R.reverse()].forEach(([x, y]) => g.lineTo(x, y)); g.fill(); g.restore(); };
const hachura = (g, x, y, w, h, ang, n, a = 0.35, sd = 0) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, k = 0.6 + 0.4 * hash(i + sd), cx = x + w * u, dx = Math.cos(ang) * h * k / 2, dy = Math.sin(ang) * h * k / 2; tinta(g, [[cx - dx, y - dy], [cx + 2, y], [cx + dx, y + dy]], 3.4, INK, a); } };
const dentro = (g, P, fn) => { g.save(); forma(g, P); g.clip(); fn(); g.restore(); };

// ---------- o contador de histórias. origem: centro do rosto; rosto virado 3/4 para a esquerda; o corpo desce até sair do quadro
export const narrador = (g, x, y, s, t, { boca = 0, alegre = 0, pensa = 0 } = {}) => {
  const r = 3 * Math.sin(t * 1.7), pel = '#a86d45', pelS = '#4c2a1a', pelL = '#e0a66c', cou = '#74472a';
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
  // manto
  const M = [[-96, 236 + r], [-190, 286 + r], [-318, 350 + r], [-392, 520], [-430, 820], [-440, 1100], [440, 1100], [436, 820], [404, 520], [330, 352 + r], [212, 284 + r], [120, 236 + r]];
  g.fillStyle = vgrad(g, 230, 1000, [[0, '#59603f'], [0.5, '#3b412b'], [1, '#191c12']]); forma(g, M); g.fill();
  dentro(g, M, () => {
    g.fillStyle = 'rgba(12,12,8,.62)'; forma(g, [[90, 230], [60, 400], [120, 560], [70, 800], [130, 1120], [480, 1120], [480, 300]]); g.fill();
    [[[-250, 320], [-290, 500], [-270, 760], [-320, 1100]], [[-160, 330], [-190, 520], [-150, 760], [-190, 1100]], [[-60, 420], [-86, 600], [-50, 820], [-80, 1100]], [[230, 320], [270, 520], [240, 780], [290, 1100]], [[330, 400], [356, 600], [340, 860], [370, 1100]]].forEach((P, i) => { tinta(g, P, 15, INK, 0.8, 0.3); tinta(g, P.map(([a, b]) => [a - 16, b]), 11, '#98a06c', i < 3 ? 0.55 : 0.18, 0.25); });
    for (let i = 0; i < 130; i++) { const a = -420 + 840 * hash(i), b = 330 + 600 * hash(i + 200); tinta(g, [[a, b], [a + 5, b + 14], [a + 2, b + 32]], 2.4, i % 3 ? INK : '#a9b07a', 0.3); }
  });
  tinta(g, [[-96, 236 + r], [-190, 286 + r], [-318, 350 + r], [-392, 520], [-430, 820], [-440, 1100]], 13, INK, 1, 0.5); tinta(g, [[120, 236 + r], [212, 284 + r], [330, 352 + r], [404, 520], [436, 820], [440, 1100]], 13, INK, 1, 0.5);
  // pescoço
  const N = [[-86, 120], [-82, 240 + r], [-20, 316 + r], [40, 316 + r], [116, 240 + r], [122, 90]]; g.fillStyle = pelS; forma(g, N); g.fill(); dentro(g, N, () => { g.fillStyle = rgba(pel, 0.85); forma(g, [[-90, 190], [-84, 260], [-24, 320], [-20, 250], [-44, 200]]); g.fill(); tinta(g, [[90, 150], [50, 230], [8, 300]], 8, INK, 0.7); });
  // gola: pano enrolado
  const G1 = [[-150, 232 + r], [-112, 208 + r], [-60, 262 + r], [10, 304 + r], [80, 266 + r], [140, 202 + r], [186, 236 + r], [150, 322 + r], [40, 396 + r], [-60, 372 + r], [-136, 310 + r]]; g.fillStyle = vgrad(g, 200, 400, [[0, '#c4ab7c'], [1, '#6e5a3a']]); forma(g, G1); g.fill();
  dentro(g, G1, () => { g.fillStyle = 'rgba(20,12,6,.6)'; forma(g, [[50, 200], [40, 330], [70, 420], [220, 400], [220, 180]]); g.fill(); [[[-140, 250], [-70, 306], [20, 342], [120, 292]], [[-128, 284], [-60, 338], [30, 372], [130, 322]]].forEach((P) => tinta(g, P.map(([a, b]) => [a, b + r]), 8, INK, 0.8)); }); tinta(g, [...G1, G1[0]].map((p) => p), 9, INK, 1, 0.5);

  g.save(); g.translate(0, r * 1.4 + 6 * pensa); g.rotate(0.018 * Math.sin(t * 1.3) + 0.05 * pensa - 0.03 * alegre);
  // orelha
  const O = [[132, -40], [164, -52], [178, -16], [164, 36], [138, 48]]; g.fillStyle = mix(pel, pelS, 0.65); forma(g, O); g.fill(); tinta(g, [[134, -40], [166, -52], [178, -14], [162, 38], [138, 50]], 7); tinta(g, [[146, -28], [160, -22], [154, 14], [144, 26]], 5, INK, 0.7);
  // rosto
  const bx = 14 * boca + 6 * alegre, F = [[-116, -130], [-126, -56], [-118, -14], [-130, 28], [-118, 84], [-98, 146 + bx], [-62, 196 + bx], [-14, 212 + bx], [44, 200 + bx], [104, 146 + bx * 0.6], [138, 60], [146, -40], [140, -140], [20, -190]];
  g.fillStyle = pel; forma(g, F); g.fill();
  dentro(g, F, () => {
    let q = g.createRadialGradient(-80, 20, 10, -60, 20, 230); q.addColorStop(0, rgba(pelL, 0.85)); q.addColorStop(0.55, rgba(pelL, 0.22)); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-200, -220, 420, 460);
    // sombra dura do lado direito, recortada pela maçã do rosto
    g.fillStyle = rgba(pelS, 0.88); forma(g, [[30, -200], [44, -80], [74, -44], [78, -6], [58, 26], [84, 58], [62, 104], [30, 130], [36, 230], [200, 230], [200, -200]], 6); g.fill();
    // sombra do chapéu e das órbitas
    g.fillStyle = rgba(pelS, 0.72); forma(g, [[-150, -200], [-150, -66], [-110, -62], [-64, -76], [-30, -60], [20, -78], [90, -66], [170, -60], [170, -200]], 6); g.fill(); g.fillStyle = rgba(pelS, 0.6); forma(g, [[-114, -48], [-80, -56], [-50, -40], [-44, -14], [-66, 8], [-100, 6], [-116, -10]]); g.fill(); forma(g, [[-6, -44], [34, -58], [78, -44], [80, 0], [40, 16], [4, 6]]); g.fill();
    // nariz: plano de sombra e luz no dorso
    g.fillStyle = rgba(pelS, 0.72); forma(g, [[-26, -40], [-16, 6], [-4, 44], [2, 70], [-22, 84], [-50, 80], [-36, 60], [-40, 20], [-40, -20]]); g.fill(); tinta(g, [[-50, -34], [-56, 14], [-66, 54]], 11, '#f0c08a', 0.75);
    tinta(g, [[-114, 44], [-98, 58], [-84, 80]], 5, INK, 0.45); tinta(g, [[8, 82], [30, 100], [36, 128]], 7, INK, 0.7); hachura(g, 48, 40, 74, 54, -1.05, 11, 0.4, 5); hachura(g, -112, 38, 34, 26, -1.05, 5, 0.3, 9); tinta(g, [[86, -150], [110, 0], [92, 120]], 7, '#ff9a4a', 0.0);
  });
  tinta(g, [[-118, -120], [-126, -56], [-118, -14], [-131, 28], [-118, 84], [-98, 146 + bx]], 9, INK, 1, 0.6);
  // nariz: linhas
  tinta(g, [[-52, -30], [-60, 14], [-76, 54], [-78, 70], [-62, 82]], 7, INK, 0.95, 0.7); tinta(g, [[-62, 80], [-46, 74], [-34, 84]], 8); tinta(g, [[-18, 52], [-4, 66], [-14, 84]], 6, INK, 0.85);
  // olhos
  const pis = (t % 3.7) < 0.12 ? 0.08 : 1, ab = pis * (1 - 0.6 * alegre) * (1 + 0.1 * pensa), olho = (cx, w, hh, f) => {
    const E = [[cx - w, 2], [cx - w * 0.45, -hh * ab], [cx + w * 0.3, -hh * 1.05 * ab], [cx + w, 0], [cx + w * 0.3, hh * 0.6 * ab], [cx - w * 0.5, hh * 0.62 * ab]];
    g.fillStyle = '#d9cbb0'; forma(g, E); g.fill(); dentro(g, E, () => { const ix = cx - 6 + 7 * pensa, iy = -3 - 7 * pensa; g.fillStyle = '#5a3214'; g.beginPath(); g.arc(ix, iy, hh * 0.86, 0, TAU); g.fill(); g.fillStyle = '#c47a2c'; g.beginPath(); g.arc(ix - 1, iy + 4, hh * 0.5, 0, Math.PI); g.fill(); g.fillStyle = '#0c0704'; g.beginPath(); g.arc(ix, iy, hh * 0.42, 0, TAU); g.fill(); g.fillStyle = 'rgba(20,10,4,.55)'; g.fillRect(cx - w, -hh * 1.4, w * 2, hh * 0.85); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(ix - 5, iy - 4, 3.6, 0, TAU); g.fill(); });
    tinta(g, [[cx - w - 3, 4], [cx - w * 0.45, -hh * ab - 1], [cx + w * 0.3, -hh * 1.05 * ab - 1], [cx + w + 6, 3]], 9, INK, 1, 0.6); tinta(g, [[cx - w * 0.6, hh * 0.64 * ab], [cx + w * 0.2, hh * 0.68 * ab], [cx + w * 0.9, 3]], 4, INK, 0.75); tinta(g, [[cx - w * 0.7, hh + 6], [cx, hh + 12], [cx + w * 0.8, hh + 5]], 4, INK, 0.45); tinta(g, [[cx - w * 0.6, -hh - 8], [cx + w * 0.2, -hh - 11], [cx + w, -hh - 3]], 4, INK, 0.5);
  };
  g.save(); g.translate(0, -12); olho(-86, 25, 15, 0); olho(36, 34, 17, 1); g.restore();
  // sobrancelhas: massa de fios
  const sob = (P, n) => { const c = curva(P, n); c.forEach(([a, b], i) => { const u = i / c.length; tinta(g, [[a, b + 7], [a + 7 * (P[0][0] < P.at(-1)[0] ? 1 : -1), b], [a + 16 * (P[0][0] < P.at(-1)[0] ? 1 : -1), b - 6 + 9 * u]], 8, '#17100a', 0.95); }); };
  const el = 9 * pensa + 7 * alegre; sob([[-58, -42 - el * 0.4], [-86, -54 - el], [-114, -44 - el]], 9); sob([[2, -42 - el * 0.3], [40, -60 - el * 1.4], [84, -46 - el]], 12); tinta(g, [[-34, -62], [-30, -48], [-34, -34]], 5, INK, 0.7);
  // barba: base escura e fios
  const B = [[-122, 74], [-112, 130 + bx], [-82, 196 + bx], [-40, 238 + bx], [10, 244 + bx], [70, 214 + bx], [120, 146 + bx * 0.6], [150, 40], [148, -46], [130, -40], [122, 30], [98, 82], [54, 104], [20, 96], [-14, 92], [-46, 96], [-84, 92], [-104, 82]]; g.fillStyle = '#1d130c'; forma(g, B); g.fill();
  for (let i = 0; i < 210; i++) { const u = hash(i + 40), v = hash(i + 90), a = lerp(-112, 136, u), y0 = u > 0.86 ? lerp(-36, 130, v) : lerp(100 - 6 * Math.sin(u * 3), 204 - 80 * Math.abs(u - 0.42), v) + bx * 0.7 * v, l = 24 + 20 * hash(i + 7), k = (u - 0.45) * -16; tinta(g, [[a, y0], [a + k * 0.4 + 4 * Math.sin(i), y0 + l * 0.5], [a + k, y0 + l]], 4.4, a < 20 ? (i % 3 ? '#5a3c24' : '#8a6238') : (i % 4 ? '#0c0704' : '#3a2616'), 0.85); }
  // boca
  const o = Math.max(boca, 0.55 * alegre), my = 124; if (o > 0.1) { const Bc = [[-86, my - 2 * alegre], [-50, my - 4], [-20, my - 2], [22, my - 4 - 8 * alegre], [6, my + 26 * o], [-30, my + 38 * o], [-66, my + 26 * o]]; g.fillStyle = '#2a0c08'; forma(g, Bc); g.fill(); dentro(g, Bc, () => { g.fillStyle = '#cdbfa4'; g.beginPath(); g.moveTo(-76, my - 8); g.lineTo(14, my - 10); g.quadraticCurveTo(-30, my + 16, -76, my - 2); g.fill(); g.fillStyle = '#8a3a2a'; g.beginPath(); g.ellipse(-30, my + 40 * o, 34, 14, 0, 0, TAU); g.fill(); }); tinta(g, [[-90, my - 2 * alegre], [-50, my - 6], [-20, my - 3], [28, my - 5 - 10 * alegre]], 7); tinta(g, [[-58, my + 36 * o + 6], [-30, my + 41 * o + 8], [0, my + 34 * o + 6]], 8, '#9a5a3e', 0.9); }
  else { tinta(g, [[-86, my + 2 + 3 * pensa], [-50, my - 3], [-20, my], [24, my - 3 + 5 * pensa]], 8); tinta(g, [[-60, my + 14], [-30, my + 19], [2, my + 13]], 9, '#8a5036', 0.9); }
  for (let i = 0; i < 34; i++) { const u = i / 33, a = lerp(-92, 34, u); tinta(g, [[lerp(-44, -30, u), 94], [lerp(a, -34, 0.45), 102 + 5 * hash(i)], [a, 114 + 9 * hash(i + 3) + 5 * Math.abs(u - 0.5)]], 5, i % 3 ? '#1a110a' : '#5a3c24', 0.95); }
  // cabelo da têmpora
  for (let i = 0; i < 40; i++) { const a = 100 + 50 * hash(i + 3), b = -110 + 74 * hash(i + 8); tinta(g, [[a, b], [a + 8, b + 16], [a + 2, b + 34]], 6, i % 4 ? '#120b06' : '#3a2616', 0.95); }
  // chapéu de couro
  const K = [[-136, -118], [-138, -200], [-92, -292], [10, -322], [116, -290], [164, -196], [160, -112], [20, -96]]; g.fillStyle = cou; forma(g, K); g.fill();
  dentro(g, K, () => { let q = g.createRadialGradient(-80, -220, 10, -60, -220, 190); q.addColorStop(0, 'rgba(226,160,96,.75)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-200, -340, 420, 260); g.fillStyle = 'rgba(24,12,6,.74)'; forma(g, [[40, -340], [64, -240], [44, -170], [70, -90], [220, -90], [220, -340]], 6); g.fill(); tinta(g, [[-16, -320], [-34, -220], [-28, -110]], 7, INK, 0.75); [-1, 1].forEach((l) => { for (let i = 0; i < 9; i++) { const b = -300 + i * 21; tinta(g, [[-26 + l * 14 - i, b], [-24 + l * 17 - i, b + 6], [-26 + l * 14 - i, b + 11]], 4, '#d9a868', l < 0 ? 0.8 : 0.4); } }); hachura(g, 66, -190, 80, 84, -1.1, 10, 0.5, 20); for (let i = 0; i < 30; i++) { const a = -130 + 170 * hash(i + 60), b = -300 + 170 * hash(i + 70); tinta(g, [[a, b], [a + 9, b + 3], [a + 20 * hash(i), b + 9]], 2.6, INK, 0.35); } g.fillStyle = '#3a2010'; forma(g, [[-150, -150], [20, -122], [180, -146], [180, -112], [20, -88], [-150, -116]]); g.fill(); tinta(g, [[-140, -146], [20, -120], [166, -142]], 5, '#c08a50', 0.6); });
  tinta(g, [[-136, -118], [-139, -200], [-92, -293], [10, -323], [116, -291], [165, -196], [160, -112]], 11, INK, 1, 0.5);
  const A = [[-236, -84], [-190, -122], [-110, -136], [20, -118], [130, -136], [208, -120], [244, -78], [170, -66], [20, -74], [-130, -66]]; g.fillStyle = vgrad(g, -136, -66, [[0, '#8f5c36'], [1, '#3e2413']]); forma(g, A); g.fill(); dentro(g, A, () => { g.fillStyle = 'rgba(24,12,6,.6)'; forma(g, [[40, -150], [60, -100], [50, -50], [270, -50], [270, -150]]); g.fill(); tinta(g, [[-222, -88], [-120, -112], [10, -102]], 7, '#e6ac70', 0.75); tinta(g, [[-226, -80], [-120, -82], [20, -86], [180, -80]], 5, INK, 0.6); }); tinta(g, [[-238, -84], [-190, -123], [-110, -137], [20, -119], [130, -137], [208, -121], [246, -78]], 9, INK, 1, 0.5); tinta(g, [[-238, -84], [-130, -65], [20, -73], [170, -65], [246, -78]], 11, INK, 1, 0.5);
  // luz de brasa no contorno direito
  tinta(g, [[178, -10], [165, 38], [146, 96], [118, 158]], 6, '#ff9a4a', 0.75 * flick(t)); tinta(g, [[166, -196], [150, -250], [116, -290]], 6, '#ff9a4a', 0.6 * flick(t)); g.restore();
  tinta(g, [[206, 288 + r], [328, 356 + r], [400, 520], [432, 800]], 8, '#ff9a4a', 0.65 * flick(t)); g.restore();
};

// ---------- cenário pintado: guardado em imagem, só a neve de cinza e a luz se mexem
let FD; export const fundo = (g, t) => {
  if (!FD) { FD = canvas(W, H); const q = FD.getContext('2d'); q.fillStyle = vgrad(q, 0, H, [[0, '#0f1512'], [0.3, '#2c372f'], [0.5, '#6d6a4c'], [0.6, '#c08a50'], [0.64, '#8a5a32'], [1, '#0e0b07']]); q.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { const y = 60 + 960 * hash(i) ** 0.8, x = -100 + 1280 * hash(i + 500), w = 90 + 250 * hash(i + 900), h = 10 + 34 * hash(i + 70), cl = hash(i + 33) > 0.55; q.fillStyle = cl ? rgba(y > 620 ? '#ffc98a' : '#a3a888', 0.07) : rgba('#070b09', 0.13); q.beginPath(); q.ellipse(x, y, w, h, -0.1 + 0.1 * hash(i + 4), 0, TAU); q.fill(); }
    glow(q, 380, 1130, 560, '#ffb060', 0.5);
    [[1090, 190, 3, '#5f5c44', '#40412f'], [1180, 150, 8, '#3f4230', '#25281c'], [1290, 110, 15, '#23271a', '#10130b']].forEach(([y, a, sd, c1, c2], k) => { const f = (x) => y - a * Math.abs(noise(x * 0.0062 + sd * 3)) - a * 0.45 * Math.abs(noise(x * 0.021 + sd)) ; q.fillStyle = vgrad(q, y - a, y + 260, [[0, c1], [1, c2]]); q.beginPath(); q.moveTo(-20, H); for (let x = -20; x <= W + 20; x += 6) q.lineTo(x, f(x)); q.lineTo(W + 20, H); q.fill(); for (let i = 0; i < 90; i++) { const x = W * hash(i + sd * 9), y0 = f(x), l = 30 + 90 * hash(i + 2); tinta(q, [[x, y0 + 4], [x + 10, y0 + l * 0.5], [x + 26, y0 + l]], 4 + 2 * k, i % 3 ? INK : '#d9a868', i % 3 ? 0.4 : 0.22); } });
    q.fillStyle = vgrad(q, 1400, H, [[0, 'rgba(18,14,8,0)'], [0.4, '#17120a'], [1, '#0a0805']]); q.fillRect(0, 1400, W, H - 1400); for (let i = 0; i < 130; i++) { const x = W * hash(i + 77), y = 1500 + 400 * hash(i + 99); tinta(q, [[x - 30, y], [x, y - 7 * hash(i)], [x + 40, y + 3]], 5, i % 4 ? INK : '#8a5a32', 0.5); } }
  g.drawImage(FD, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = 250 + i * 190; const q = g.createLinearGradient(0, 0, 0, 1250); q.addColorStop(0, rgba('#ffe0a8', 0.13 + 0.03 * Math.sin(t + i))); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, -20); g.lineTo(x + 70, -20); g.lineTo(x - 60, 1250); g.lineTo(x - 260, 1250); g.fill(); } g.restore();
};
export const cinza = (g, t, n = 70) => { for (let i = 0; i < n; i++) { const p = (t * (0.05 + 0.07 * hash(i)) + hash(i + 9)) % 1, x = W * hash(i + 4) + 70 * Math.sin(t * 0.7 + i) - 120 * p, y = lerp(-20, H, p), r = 2 + 5 * hash(i + 6) ** 3, br = i % 5 === 0; g.fillStyle = br ? 'rgba(255,150,70,.85)' : 'rgba(226,220,200,.42)'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, i, 0, TAU); g.fill(); } };
// escudo de madeira e ferro: vira o relógio da contagem
export const escudo = (g, x, y, R, { conta = 0, n = '?', cor = C.lime } = {}) => {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(10, 14, R + 4, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); for (let i = 0; i < 7; i++) { const a = -R + (i * 2 * R) / 7; g.fillStyle = ['#6e4a2c', '#7d5633', '#5f3f25'][i % 3]; g.fillRect(a, -R, (2 * R) / 7 + 1, 2 * R); for (let k = 0; k < 6; k++) { const b = a + (2 * R / 7) * hash(i * 7 + k); tinta(g, [[b, -R], [b + 5 * hash(k), 0], [b - 3, R]], 3, INK, 0.45); } tinta(g, [[a, -R], [a + 1, 0], [a, R]], 7); }
  if (conta > 0) { g.fillStyle = 'rgba(232,90,24,.82)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * conta); g.fill(); } const q = g.createRadialGradient(-R * 0.4, -R * 0.4, 10, 0, 0, R * 1.2); q.addColorStop(0, 'rgba(255,214,150,.35)'); q.addColorStop(0.5, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
  g.lineWidth = 24; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.lineWidth = 15; g.strokeStyle = '#6b6a5e'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#c9c4ac'; g.beginPath(); g.arc(0, 0, R + 2, Math.PI * 0.85, Math.PI * 1.6); g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.fillStyle = INK; g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, 8, 0, TAU); g.fill(); g.fillStyle = '#d4cfb6'; g.beginPath(); g.arc(Math.cos(a) * R - 2, Math.sin(a) * R - 2, 4.5, 0, TAU); g.fill(); }
  if (n) { g.font = '900 210px "Inter Tight"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText(n, 0, 12); g.fillStyle = cor; g.fillText(n, 0, 12); } g.restore();
};
