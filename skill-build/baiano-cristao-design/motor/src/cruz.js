// "Luz de brasa" com a crucificação: perfil, capa do YouTube, capa vertical e miniatura.
// Unidades da figura: origem no centro da trave; corpo de y=-8 (cabeça) a y=118 (pés).
import * as K from './kit.js'; const A = { ...K, PAL: K.C, get grain() { return K.grain; } };
import { canvas, mix, rgba, hash, noise } from './core.js';
const TAU = Math.PI * 2, SKIN = '#b07a50', HAIR = '#2b1a10', PANO = '#eadfc4', OR = A.PAL.or;
const limb = (g, a, b, c, w0, w1, w2) => { const P = []; for (let i = 0; i <= 24; i++) { const u = i / 24, v = 1 - u; P.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1], v * v * w0 + 2 * v * u * w1 + u * u * w2]); } g.beginPath(); P.forEach(([x, y, w]) => { g.moveTo(x + w, y); g.arc(x, y, w, 0, TAU); }); g.fill(); g.beginPath(); for (let k = 0; k < 2; k++) for (let i = 0; i <= 24; i++) { const j = k ? 24 - i : i, p = P[j], q = P[Math.min(24, j + 1)], r = P[Math.max(0, j - 1)], d = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, sg = k ? -1 : 1; g.lineTo(p[0] - ((q[1] - r[1]) / d) * p[2] * sg, p[1] + ((q[0] - r[0]) / d) * p[2] * sg); } g.closePath(); g.fill(); };

const wood = (g, base, titulo) => { // madeira da cruz
  const vert = (x0, y0, x1, y1, h) => { const q = h ? g.createLinearGradient(0, y0, 0, y1) : g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#5a3d24'); q.addColorStop(0.5, '#6f4c2c'); q.addColorStop(1, '#3c2817'); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
  vert(-5.2, -26, 5.2, base, 0); g.strokeStyle = 'rgba(20,12,5,.5)'; g.lineWidth = 0.5; for (let i = 0; i < 3; i++) { g.beginPath(); for (let y = -25; y <= base; y += 4) g.lineTo(-3 + i * 3 + 0.5 * noise(y / 11 + i * 5), y); g.stroke(); }
  vert(-68, -5, 68, 5, 1); for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = -67; x <= 67; x += 4) g.lineTo(x, -2.8 + i * 2.7 + 0.5 * noise(x / 11 + i * 7)); g.stroke(); }
  if (titulo) { g.fillStyle = '#d8c39a'; g.save(); g.translate(0, -19); g.rotate(-0.02); g.fillRect(-9, -4, 18, 8); g.fillStyle = '#3a2614'; g.font = '800 6px "Inter Tight"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('INRI', 0, 0.4); g.restore(); g.textBaseline = 'alphabetic'; }
};
const corpo = (g, simples) => {
  const sk2 = mix(SKIN, '#000000', 0.2), sk3 = mix(SKIN, '#000000', 0.34);
  [-1, 1].forEach((s) => { // braços e mãos
    g.save(); g.translate(s * 53.5, -0.6); g.rotate(s > 0 ? -0.3 : Math.PI + 0.3); g.strokeStyle = SKIN; g.lineCap = 'round'; g.lineWidth = 1.35; [-2.1, -0.75, 0.6, 1.8].forEach((y, i) => { g.beginPath(); g.moveTo(1, y * 0.8); g.quadraticCurveTo(4.5, y * 1.15, 6.6 - Math.abs(i - 1.4) * 0.7, y * 1.35 + s * 0.9); g.stroke(); }); g.beginPath(); g.moveTo(-0.5, s * 1.4); g.lineTo(3, s * 4); g.stroke(); g.fillStyle = SKIN; g.beginPath(); g.ellipse(0, 0, 3.5, 2.8, 0, 0, TAU); g.fill(); g.restore();
    g.fillStyle = SKIN; limb(g, [s * 13, 17.5], [s * 33, 13.5], [s * 51.5, 0.4], 4.7, 3.7, 2.2);
    g.fillStyle = '#1c130c'; g.beginPath(); g.arc(s * 52.4, -0.3, 1.05, 0, TAU); g.fill(); });
  // pernas (joelhos juntos, levemente para o lado)
  const sk4 = mix(SKIN, '#000000', 0.3); g.fillStyle = sk4; limb(g, [6, 58], [16.5, 86], [2.6, 107], 6.4, 5.4, 2.7); g.beginPath(); g.ellipse(2.6, 112, 2.9, 6, -0.16, 0, TAU); g.fill();
  g.fillStyle = SKIN; limb(g, [-5.4, 58], [1.5, 86], [-1.2, 108], 6.3, 5, 2.7); g.beginPath(); g.ellipse(-1.2, 113.4, 3.1, 6.2, 0.1, 0, TAU); g.fill(); g.fillStyle = '#1c130c'; g.beginPath(); g.arc(-0.6, 111.6, 1.05, 0, TAU); g.fill(); if (!simples) { g.strokeStyle = sk4; g.lineCap = 'round'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4.6, 82); g.quadraticCurveTo(-1.6, 85.4, 1.8, 82.6); g.stroke(); }
  // tronco
  g.fillStyle = SKIN; g.beginPath(); g.moveTo(-4, 8); g.quadraticCurveTo(-7, 12, -15, 13.4); g.quadraticCurveTo(-18.6, 18, -15.4, 24); g.quadraticCurveTo(-13.6, 33, -11, 41); g.quadraticCurveTo(-10.4, 48, -11.4, 56); g.lineTo(11.4, 56); g.quadraticCurveTo(10.4, 48, 11, 41); g.quadraticCurveTo(13.6, 33, 15.4, 24); g.quadraticCurveTo(18.6, 18, 15, 13.4); g.quadraticCurveTo(7, 12, 4, 8); g.closePath(); g.fill();
  if (!simples) { g.strokeStyle = sk3; g.lineCap = 'round'; g.lineWidth = 0.9; const l = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); }; l(-12, 23.5, -6, 28, -0.8, 24.6); l(12, 23.5, 6, 28, 0.8, 24.6); l(-1, 33, -7, 34, -10.6, 40.5); l(1, 33, 7, 34, 10.6, 40.5); l(0, 26, 0.5, 36, 0, 45); g.lineWidth = 0.6; [30, 34].forEach((y) => { l(-13.4 + (y - 30) * 0.2, y, -11, y + 1.6, -8.6, y + 1.2); l(13.4 - (y - 30) * 0.2, y, 11, y + 1.6, 8.6, y + 1.2); }); }
  // pano
  g.fillStyle = mix(PANO, '#000000', 0.16); g.beginPath(); g.moveTo(9, 49); g.quadraticCurveTo(18, 56, 16.6, 77); g.lineTo(12.6, 74.4); g.lineTo(9.6, 77.4); g.quadraticCurveTo(12, 62, 6, 53); g.fill();
  g.fillStyle = PANO; g.beginPath(); g.moveTo(-12, 48.5); g.quadraticCurveTo(0, 53.5, 12, 47.6); g.quadraticCurveTo(14.4, 57, 12.4, 66); g.quadraticCurveTo(2, 74.5, -12.6, 68.4); g.quadraticCurveTo(-14.6, 57, -12, 48.5); g.fill();
  g.strokeStyle = mix(PANO, '#000000', 0.34); g.lineWidth = 0.75; [[-11.6, 53, 0, 60, 10.6, 50.6], [-12.4, 58, 0, 66, 11, 52.4], [-12.4, 63, 0, 70, 12, 56], [10.6, 52, 15, 60, 13.6, 73]].forEach((p) => { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); }); g.fillStyle = mix(PANO, '#000000', 0.08); g.beginPath(); g.ellipse(10.8, 50.6, 2.9, 2.5, 0.5, 0, TAU); g.fill();
  // cabeça inclinada
  g.fillStyle = sk2; g.beginPath(); g.moveTo(-4.4, 12); g.lineTo(-5, 4); g.lineTo(3, 4); g.lineTo(4.4, 12); g.fill();
  g.save(); g.translate(-2.4, 2.2); g.rotate(-0.24); g.fillStyle = HAIR; g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(-10.5, -11, -9.6, 0, -10, 7); g.quadraticCurveTo(-10.6, 14, -8.4, 18); g.quadraticCurveTo(-4, 17, -4, 10); g.lineTo(4.6, 9); g.quadraticCurveTo(5, 16, 8.6, 16.6); g.quadraticCurveTo(10.6, 12, 9.8, 6); g.bezierCurveTo(9.6, -1, 10.5, -11, 0, -11); g.fill();
  g.fillStyle = SKIN; g.beginPath(); g.ellipse(0, 0.6, 6.3, 8.2, 0, 0, TAU); g.fill(); g.fillStyle = sk2; g.beginPath(); g.moveTo(-0.6, -2.5); g.lineTo(-1.5, 3.2); g.lineTo(0.8, 3.4); g.fill();
  if (!simples) { g.strokeStyle = sk3; g.lineWidth = 0.75; [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 1.7, 0); g.quadraticCurveTo(s * 3.1, 1, s * 4.5, -0.1); g.stroke(); }); }
  g.fillStyle = HAIR; g.beginPath(); g.moveTo(-6.5, 1.6); g.quadraticCurveTo(-5, 5.4, -2.4, 4.8); g.quadraticCurveTo(0, 3.9, 2.4, 4.8); g.quadraticCurveTo(5, 5.4, 6.5, 1.6); g.quadraticCurveTo(6.4, 10, 0.4, 13.2); g.quadraticCurveTo(-6.4, 10, -6.5, 1.6); g.fill(); g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(-8.6, -9.4, -7.4, 2); g.quadraticCurveTo(-5.6, -3.6, 0, -6.4); g.quadraticCurveTo(5.6, -3.6, 7.4, 2); g.quadraticCurveTo(8.6, -9.4, 0, -10); g.fill();
  g.strokeStyle = '#7c5a34'; g.lineWidth = 1; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 14, x = -8.6 + 17.2 * u; g.lineTo(x, -5.6 + 2.1 * Math.sin(u * Math.PI) + (i % 2 ? 0.8 : -0.8) * (k ? -1 : 1)); } g.stroke(); } g.lineWidth = 0.65; for (let i = 0; i < 8; i++) { const x = -8 + i * 2.3; g.beginPath(); g.moveTo(x, -4.6); g.lineTo(x + (i % 2 ? 1.2 : -1.2), -8.4); g.stroke(); }
  g.restore();
};
// Sombreia uma camada: escurece, acende por trás e de baixo e desenha o fio de luz na borda
const camada = (g, x, y, s, draw, L) => {
  const w = Math.ceil(150 * s), h = Math.ceil((L.base + 40) * s), ox = w / 2, oy = 32 * s; const c = canvas(w, h), q = c.getContext('2d'); q.save(); q.translate(ox, oy); q.scale(s, s); draw(q); q.restore(); const m = canvas(w, h); m.getContext('2d').drawImage(c, 0, 0);
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = rgba('#120c06', L.dark); q.fillRect(0, 0, w, h);
  const lum = (px, py, r, col, a) => { const n = canvas(w, h), z = n.getContext('2d'); z.drawImage(m, 0, 0); z.globalCompositeOperation = 'source-in'; const u = z.createRadialGradient(ox + px * s, oy + py * s, 0, ox + px * s, oy + py * s, r * s); u.addColorStop(0, rgba(col, a)); u.addColorStop(1, rgba(col, 0)); z.fillStyle = u; z.fillRect(0, 0, w, h); q.globalCompositeOperation = 'lighter'; q.drawImage(n, 0, 0); };
  if (L.baixo) lum(0, L.base, 120, OR, L.baixo); if (L.tras) lum(0, 30, 74, '#ffb060', L.tras);
  (L.fio || []).forEach(([dx, dy, a, col]) => { const n = canvas(w, h), z = n.getContext('2d'); z.drawImage(m, 0, 0); z.globalCompositeOperation = 'destination-out'; z.drawImage(m, dx * s, dy * s); z.globalCompositeOperation = 'source-in'; z.fillStyle = rgba(col || '#ffd08a', a); z.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; q.drawImage(n, 0, 0); });
  g.drawImage(c, x - ox, y - oy);
};
const cruz = (g, x, y, s, base, k = 1) => { camada(g, x, y, s, (q) => wood(q, base, 1), { base, dark: 0.42, baixo: 0.12 * k, tras: 0.1, fio: [[0.9, 0, 0.75], [-0.9, 0, 0.75], [0, 0.8, 0.5]] }); g.save(); g.filter = `blur(${2.2 * s}px)`; g.globalAlpha = 0.5; const c = canvas(150 * s, 170 * s), q = c.getContext('2d'); q.translate(75 * s, 32 * s); q.scale(s, s); corpo(q, 1); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0a0603'; q.fillRect(-80, -40, 160, 180); g.restore(); camada(g, x, y, s, (q) => corpo(q), { base: 118, dark: 0.16, baixo: 0.1 * k, tras: 0.12, fio: [[1, 0.1, 0.95, '#ffdca0'], [-1, 0.1, 0.95, '#ffdca0'], [0, 0.8, 0.45]] }); };
const longe = (g, x, y, s, base) => camada(g, x, y, s, (q) => { wood(q, base, 0); corpo(q, 1); }, { base, dark: 0.86, baixo: 0.2, fio: [[x < 0 ? 1 : 1, 0, 0.55, '#ff9f55'], [-1, 0, 0.4, '#ff9f55']] });

// Cena: tudo relativo à cruz (cx, cy = centro da trave, s = escala)
export const crucificacao = (g, W, H, { cx, cy, s, base = 148, lados = 1, hz, sol = 40, brasa = 1, larg = 1, afast = 104 }) => {
  const chao = cy + base * s, h0 = hz ?? cy + 112 * s; // topo do monte e horizonte
  g.fillStyle = A.vgrad(g, 0, h0, [[0, '#0b100a'], [0.34, '#1d2114'], [0.62, '#4a3520'], [0.84, '#a85f2c'], [1, '#e79a4e']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i++) { const y = hash(i + 500) * (h0 - 40 * s); g.globalAlpha = (0.25 + 0.6 * hash(i + 77)) * Math.max(0, 1 - y / (h0 * 0.8)); g.fillStyle = '#efe9cf'; g.beginPath(); g.arc(hash(i) * W, y, 0.9 + hash(i + 33) * 1.7, 0, TAU); g.fill(); } g.globalAlpha = 1;
  A.glow(g, cx, cy + 30 * s, 230 * s, '#ff9a4a', 0.55); A.glow(g, cx, cy + 30 * s, 110 * s, '#ffc27a', 0.6);
  if (sol) { const q = g.createRadialGradient(cx, cy + 26 * s, 0, cx, cy + 26 * s, sol * s); q.addColorStop(0, '#fff0c4'); q.addColorStop(0.7, '#ffd792'); q.addColorStop(1, '#ffbf6c'); g.fillStyle = q; g.beginPath(); g.arc(cx, cy + 26 * s, sol * s, 0, TAU); g.fill(); }
  for (let i = 0; i < 22; i++) { const y = cy - 34 * s + hash(i + 9) * 128 * s, x = cx + (hash(i + 40) - 0.5) * 520 * s * larg, r = (26 + 70 * hash(i + 3)) * s; g.fillStyle = i % 3 ? `rgba(48,28,14,${0.16 + 0.16 * hash(i)})` : `rgba(255,190,110,${0.1 + 0.12 * hash(i)})`; g.beginPath(); g.ellipse(x, y, r, (1 + 1.7 * hash(i + 6)) * s, 0, 0, TAU); g.fill(); }
  const serra = (y, amp, sd, c1, c2) => { g.fillStyle = A.vgrad(g, y - amp, y + 90 * s, [[0, c1], [1, c2]]); g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 20; x += 10) g.lineTo(x, y - amp * (0.5 + 0.4 * noise(x / (62 * s) + sd) + 0.16 * noise(x / (21 * s) + sd * 2))); g.lineTo(W + 20, H + 10); g.fill(); };
  serra(h0 + 6 * s, 22 * s, 3, '#7a4a26', '#33260f'); serra(h0 + 20 * s, 16 * s, 8, '#46301a', '#1d190e');
  const monte = (x) => { const u = (x - cx) / (150 * s); return chao - 5 * s + 46 * s * (1 - Math.exp(-u * u * 1.15)) + 1.5 * s * noise(x / (9 * s)) + 2.4 * s * noise(x / (27 * s) + 4) * Math.min(1, Math.abs(u) * 3); };
  if (lados) { [-1, 1].forEach((d) => { const x = cx + d * afast * s, z = 0.56 * s; longe(g, x, monte(x) + 3 * s - 140 * z, z, 146); }); }
  g.fillStyle = A.vgrad(g, chao - 8 * s, Math.max(H, chao + 60 * s), [[0, '#4b3018'], [0.12, '#2a2012'], [0.45, '#14130b'], [1, '#0a0d07']]); g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 4) g.lineTo(x, monte(x)); g.lineTo(W + 10, H + 10); g.fill();
  g.strokeStyle = 'rgba(255,176,96,.55)'; g.lineWidth = 0.8 * s; g.beginPath(); for (let x = cx - 190 * s; x <= cx + 190 * s; x += 4) g.lineTo(x, monte(x)); const lg = g.createLinearGradient(cx - 190 * s, 0, cx + 190 * s, 0); lg.addColorStop(0, 'rgba(255,170,90,0)'); lg.addColorStop(0.5, 'rgba(255,190,110,.8)'); lg.addColorStop(1, 'rgba(255,170,90,0)'); g.strokeStyle = lg; g.stroke();
  cruz(g, cx, cy, s, base, brasa);
  // pedras que calçam a cruz no monte
  g.fillStyle = 'rgba(8,6,3,.55)'; g.beginPath(); g.ellipse(cx, chao + 1.5 * s, 19 * s, 3.4 * s, 0, 0, TAU); g.fill();
  [[-13, 1, 5, 3.6], [12.5, 1.2, 5.4, 3.8], [-6.5, 0.2, 5.4, 5], [6.2, 0.4, 5, 4.6], [-0.4, 1.8, 5.6, 4.4], [-18, 2.6, 3, 2.2], [18.4, 2.8, 3.2, 2.2]].forEach(([dx, dy, w, h], i) => { const x = cx + dx * s, y = chao + (dy + 1) * s; const pt = [...Array(7)].map((_, k) => { const a = Math.PI + (k / 6) * Math.PI, r = 0.86 + 0.24 * hash(i * 9 + k); return [x + Math.cos(a) * w * r * s, y + Math.sin(a) * h * r * s]; }); g.fillStyle = A.vgrad(g, y - h * s, y + s, [[0, '#6b4726'], [0.35, '#3a2815'], [1, '#17120a']]); g.beginPath(); pt.forEach((q) => g.lineTo(...q)); g.quadraticCurveTo(x, y + 1.6 * s, pt[0][0], pt[0][1]); g.fill(); g.strokeStyle = 'rgba(255,190,115,.6)'; g.lineWidth = 0.55 * s; g.beginPath(); pt.slice(1, 6).forEach((q) => g.lineTo(...q)); g.stroke(); });
  if (brasa) for (let i = 0; i < 54; i++) { const p = hash(i + 61), lado = i % 2 ? 1 : -1; g.fillStyle = rgba(i % 3 ? '#ff9a3c' : '#ffd48a', 0.25 + 0.6 * (1 - p)); g.beginPath(); g.arc(cx + lado * (20 + 130 * hash(i + 7)) * s * larg, chao + 8 * s - p * 150 * s, (0.26 + 0.46 * hash(i + 2)) * s, 0, TAU); g.fill(); }
};
