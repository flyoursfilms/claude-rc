// Estilo A, "Luz de brasa": cenas escuras em oliva, a brasa é a única fonte de luz, câmera contínua.
import { OW, OH, world, W, H, clamp, lerp, inv, smooth, outC, inC, io, seg, hash, noise, flick, mix, rgba, lerpO, PHR, canvas, layout, POSE, ik, back } from './core.js';
const C = { bg: '#10140b', olive: '#2b331f', cream: '#f6efdc', lime: '#ddff00', or: '#ff7a1f', hot: '#ffc46b', soft: '#b9c09c' };
const TAU = Math.PI * 2, XL = -1488, XR = 2592;
let grain; const pool = {};
const buf = (k, w, h) => { let c = pool[k]; if (!c || c.width !== w || c.height !== h) c = pool[k] = canvas(w, h); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); return [c, g]; };
export const init = () => { grain = canvas(512, 512); const g = grain.getContext('2d'); const d = g.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = hash(i * 0.37) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); };

const glow = (g, x, y, r, col, a) => { if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(col, a)); q.addColorStop(0.35, rgba(col, a * 0.42)); q.addColorStop(0.7, rgba(col, a * 0.1)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
const vgrad = (g, y0, y1, stops) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
const fillAll = (g, stops, y0 = 0, y1 = H) => { g.fillStyle = vgrad(g, y0, y1, stops); g.fillRect(XL, -900, XR - XL, H + 2400); };
const stars = (g, n, a, t, dy = 0) => { for (let i = 0; i < n * 2.6; i++) { const x = lerp(XL, XR, hash(i)), y = hash(i + 500) * 1050 + dy; const tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i + 9) * 2) + i); g.globalAlpha = a * (0.25 + 0.75 * hash(i + 77)) * (0.5 + 0.5 * tw); g.fillStyle = '#efe9cf'; g.beginPath(); g.arc(x, y, 1 + hash(i + 33) * 1.8, 0, TAU); g.fill(); } g.globalAlpha = 1; };
const hills = (g, y, amp, seed, col, col2) => { g.fillStyle = col2 ? vgrad(g, y - amp, y + 340, [[0, col], [1, col2]]) : col; g.beginPath(); g.moveTo(XL, H + 900); for (let x = XL; x <= XR; x += 20) g.lineTo(x, y - amp * (0.5 + 0.35 * noise(x / 260 + seed) + 0.2 * noise(x / 90 + seed * 2) + 0.05 * noise(x / 30 + seed))); g.lineTo(XR, H + 900); g.fill(); };

// Brasas: carvão, rachaduras acesas, chamas baixas e faíscas
export const embers = (g, x, y, s, k, t, { flames = 1, sparks = 1, seed = 0, halo = 1 } = {}) => {
  g.save(); g.translate(x, y); g.scale(s, s); const f = flick(t, seed);
  glow(g, 0, 0, 430 * halo, C.or, 0.5 * k * f); glow(g, 0, -10, 150, C.hot, 0.45 * k * f);
  g.fillStyle = `rgba(0,0,0,.55)`; g.beginPath(); g.ellipse(0, 20, 128, 24, 0, 0, TAU); g.fill();
  const N = 26;
  const fire = () => { g.save(); g.translate(0, -4); g.globalCompositeOperation = 'lighter'; if (flames * k > 0.02) for (let i = 0; i < 9; i++) { const fx = (i - 4) * 19 + 5 * noise(t * 2 + i), hh = (36 + 46 * hash(i + 2) + 22 * noise(t * 4.2 + i * 7)) * flames * k * (1 - Math.abs(i - 4) / 7), ww = 13 + 4 * noise(t * 3 + i); const sw = 12 * noise(t * 2.6 + i * 2.2); const q = g.createLinearGradient(0, 0, 0, -hh); q.addColorStop(0, rgba('#ffd48a', 0)); q.addColorStop(0.18, rgba('#ffd48a', 0.5)); q.addColorStop(0.5, rgba(C.or, 0.45)); q.addColorStop(1, rgba('#e0410a', 0)); g.fillStyle = q; g.beginPath(); g.moveTo(fx - ww, 0); g.quadraticCurveTo(fx - ww * 0.9, -hh * 0.5, fx + sw, -hh); g.quadraticCurveTo(fx + ww * 0.9, -hh * 0.5, fx + ww, 0); g.fill(); } g.restore(); };
  const order = [...Array(N).keys()].sort((p, q) => Math.sin(hash(p + seed) * TAU) * Math.sqrt(hash(p + 40 + seed)) - Math.sin(hash(q + seed) * TAU) * Math.sqrt(hash(q + 40 + seed)));
  for (let n = 0; n < N; n++) { const i = order[n]; if (n === 12) fire();
    const row = i / N, a = hash(i + seed) * TAU, rr = Math.sqrt(hash(i + 40 + seed)); const cx = Math.cos(a) * rr * (105 - row * 34), cy = 14 + Math.sin(a) * rr * 15 - row * 30; const w = 17 + hash(i + 3) * 15, h = 11 + hash(i + 8) * 9; const heat = k * clamp(0.45 + 0.55 * noise(t * 0.8 + i * 3.1) + 0.3);
    g.save(); g.translate(cx, cy); g.rotate((hash(i + 5) - 0.5) * 0.9);
    const q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, mix('#1a130d', '#ff9a3c', heat * 0.75)); q.addColorStop(0.5, mix('#120d09', '#c33a0a', heat)); q.addColorStop(1, mix('#0b0806', '#ffb04d', heat)); g.fillStyle = q;
    g.beginPath(); g.moveTo(-w, 2); g.lineTo(-w * 0.6, -h); g.lineTo(w * 0.5, -h * 0.9); g.lineTo(w, 0); g.lineTo(w * 0.6, h); g.lineTo(-w * 0.7, h * 0.8); g.closePath(); g.fill();
    if (k > 0.02) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(C.hot, 0.75 * heat); g.lineWidth = 2.2; g.beginPath(); g.moveTo(-w * 0.7, h * 0.2); g.lineTo(-w * 0.1, -h * 0.25); g.lineTo(w * 0.2, h * 0.3); g.lineTo(w * 0.7, -h * 0.1); g.stroke(); }
    g.restore();
  }
  g.globalCompositeOperation = 'lighter';
  if (sparks) for (let i = 0; i < 26 * sparks; i++) { const life = 1.6 + hash(i + 11) * 2.2, p = ((t + hash(i + seed) * 9) / life) % 1; const cyc = Math.floor((t + hash(i + seed) * 9) / life); const sx = (hash(i * 3.7 + cyc) - 0.5) * 170 + 46 * noise(p * 3 + i) * p, sy = -p * (260 + 330 * hash(i + 21)); const a = k * (1 - p) * smooth(clamp(p * 8)); g.fillStyle = rgba(i % 3 ? C.or : C.hot, a); g.beginPath(); g.arc(sx, sy, 2.6 * (1 - p * 0.6), 0, TAU); g.fill(); }
  g.restore();
};

// Corpo em silhueta: volume por cor + luz da brasa + fio de luz na borda
const limb = (g, a, b, c, w0, w1, w2) => { const n = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; }; const n1 = n(a, b), n2 = n(b, c), nm = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2]; g.beginPath(); g.moveTo(a[0] + n1[0] * w0, a[1] + n1[1] * w0); g.quadraticCurveTo(b[0] + nm[0] * w1, b[1] + nm[1] * w1, c[0] + n2[0] * w2, c[1] + n2[1] * w2); g.lineTo(c[0] - n2[0] * w2, c[1] - n2[1] * w2); g.quadraticCurveTo(b[0] - nm[0] * w1, b[1] - nm[1] * w1, a[0] - n1[0] * w0, a[1] - n1[1] * w0); g.closePath(); g.fill(); g.beginPath(); g.arc(a[0], a[1], w0, 0, TAU); g.fill(); };
const body = (g, p, o) => {
  const { hip, chest, head, knee } = p; const shF = [chest[0] + 7, chest[1] + 1], shB = [chest[0] - 6, chest[1] + 1];
  const arm = (sh, tgt, col) => { const [e, h] = ik(sh, tgt, 17, 17, 1); g.fillStyle = o.skin; const ha = Math.atan2(h[1] - e[1], h[0] - e[0]); g.save(); g.translate(h[0], h[1]); g.rotate(ha); g.beginPath(); g.ellipse(-0.4, 0, 3, 2.3, 0, 0, TAU); g.fill(); g.lineCap = 'round'; g.strokeStyle = o.skin; g.lineWidth = 1.3; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(1, -1.5 + j); g.lineTo(5 - Math.abs(j - 1.3) * 0.6, -1.9 + j * 1.25); g.stroke(); } g.beginPath(); g.moveTo(0, -1.4); g.lineTo(2.4, -3.6); g.stroke(); g.restore(); g.fillStyle = col; const wr = [lerp(e[0], h[0], 0.86), lerp(e[1], h[1], 0.86)]; limb(g, sh, e, wr, 4.8, 5.2, o.modern ? 3 : 4.6); };
  arm(shB, p.aB, o.modern ? o.robe2 : mix(o.robe, '#000000', 0.35));
  if (!o.modern) { g.fillStyle = o.skin; g.beginPath(); g.ellipse(p.hf - 5, -1.4, 6, 2, 0, 0, TAU); g.ellipse(p.hb + 8, -1.2, 6, 2, 0, 0, TAU); g.fill(); }
  g.fillStyle = o.robe; g.beginPath(); g.moveTo(chest[0] - 5, chest[1] - 6);
  g.quadraticCurveTo(chest[0] - 13, chest[1] - 3, chest[0] - 12, chest[1] + 7); g.quadraticCurveTo(hip[0] - 14, hip[1] - 8, hip[0] - 13, hip[1] + 4); g.quadraticCurveTo(p.hb - 3, hip[1] * 0.45, p.hb, -1);
  g.quadraticCurveTo((p.hb + p.hf) / 2, 2.4, p.hf, -1); g.quadraticCurveTo(Math.max(p.hf, knee[0]) + 2, knee[1] * 0.4, knee[0] + 3, knee[1]); g.quadraticCurveTo(hip[0] + 13, hip[1] - 4, chest[0] + 11, chest[1] + 9); g.quadraticCurveTo(chest[0] + 12, chest[1] - 3, chest[0] + 5, chest[1] - 6); g.closePath(); g.fill();
  if (o.modern) { g.fillStyle = o.pants; g.beginPath(); g.moveTo(hip[0] - 13, hip[1] - 1); g.lineTo(p.hb + 1, 0); g.lineTo(p.hf + 4, 0); g.lineTo(p.hf + 3, -5); g.lineTo(knee[0] + 5, knee[1] + 1); g.quadraticCurveTo(knee[0], knee[1] - 5, knee[0] - 6, knee[1] + 1); g.lineTo(hip[0] + 5, hip[1] - 4); g.closePath(); g.fill(); }
  else { // dobras e manto
    g.strokeStyle = mix(o.robe, '#000000', 0.4); g.lineWidth = 0.8; for (let i = 0; i < 4; i++) { const u = 0.22 + i * 0.19; g.beginPath(); g.moveTo(lerp(hip[0] - 9, hip[0] + 9, u), hip[1] + 4); g.quadraticCurveTo(lerp(hip[0] - 10, hip[0] + 14, u), hip[1] * 0.5, lerp(p.hb, p.hf, u), -2); g.stroke(); }
    if (o.mantle) { g.fillStyle = o.mantle; g.beginPath(); g.moveTo(chest[0] + 6, chest[1] - 6); g.quadraticCurveTo(chest[0] - 14, chest[1] - 5, chest[0] - 13, chest[1] + 8); g.quadraticCurveTo(hip[0] - 16, hip[1], p.hb - 2, hip[1] * 0.3); g.lineTo(p.hb + 5, hip[1] * 0.26); g.quadraticCurveTo(hip[0] - 4, hip[1] - 3, chest[0] + 8, chest[1] - 2); g.closePath(); g.fill(); }
    g.strokeStyle = o.belt || mix(o.robe, '#000000', 0.5); g.lineWidth = 2.2; g.beginPath(); g.moveTo(hip[0] - 12, hip[1] - 3); g.quadraticCurveTo(hip[0], hip[1] - 1, hip[0] + 11, hip[1] - 4); g.stroke();
  }
  // cabeça
  g.fillStyle = o.skin; g.beginPath(); g.moveTo(chest[0] - 3, chest[1] - 4); g.lineTo(head[0] - 4, head[1] + 4); g.lineTo(head[0] + 4, head[1] + 5); g.lineTo(chest[0] + 4, chest[1] - 4); g.fill();
  g.save(); g.translate(head[0], head[1]); g.rotate(p.tilt);
  g.fillStyle = o.hair; if (o.long) { g.beginPath(); g.moveTo(2, -9); g.quadraticCurveTo(-11, -9, -10, 2); g.quadraticCurveTo(-11, 11, -8, 15); g.quadraticCurveTo(-3, 16, 0, 12); g.lineTo(1, 0); g.fill(); }
  g.fillStyle = o.skin; g.beginPath(); g.ellipse(1, 0, 7, 8.2, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(7, -2.4); g.lineTo(9.8, 1.4); g.lineTo(6.6, 2.6); g.fill();
  g.fillStyle = o.hair; g.beginPath(); g.moveTo(7.4, -4.2); g.quadraticCurveTo(5, -10.4, -1.5, -9.8); g.quadraticCurveTo(-9.8, -8.6, -8.4, 2); g.quadraticCurveTo(-7, 6, -4, 5); g.quadraticCurveTo(-2.6, 0, -1.2, -3); g.quadraticCurveTo(3, -4, 7.4, -4.2); g.fill();
  if (o.beard) { g.beginPath(); g.moveTo(-3.4, 1.5); g.quadraticCurveTo(-1, 4, 4, 3.4); g.lineTo(7.4, 3.6); g.quadraticCurveTo(8, 9, 3.4, 11.4); g.quadraticCurveTo(-4, 10.5, -4.8, 3); g.fill(); }
  if (o.hood) { g.fillStyle = o.mantle; g.beginPath(); g.moveTo(6.5, -6.5); g.quadraticCurveTo(3, -12, -3, -11); g.quadraticCurveTo(-12, -8, -10.5, 4); g.quadraticCurveTo(-11, 11, -7, 14); g.quadraticCurveTo(0, 14, 1, 8); g.quadraticCurveTo(-4, 1, 0, -4.5); g.quadraticCurveTo(3, -7, 6.5, -6.5); g.fill(); }
  g.restore();
  arm(shF, p.aF, o.modern ? o.robe : mix(o.robe, '#ffffff', 0.05));
};
const JESUS = { robe: '#e9dec2', mantle: '#9c5a34', skin: '#a8714a', hair: '#2e1c12', beard: 1, long: 1, belt: '#7c4a2a' };
const PEDRO = { robe: '#6d7d4b', mantle: '#3f4a2b', skin: '#9c6843', hair: '#4a3a2c', beard: 1, belt: '#33290f' };
const MOD = { modern: 1, robe: '#5f7340', robe2: '#435230', pants: '#2a2f3d', skin: '#8a5a3a', hair: '#1a120c' };
const EX = [{ robe: '#4a4335', mantle: '#38352a', skin: '#8d5f3f', hair: '#1c140e', beard: 1, hood: 1 }, { robe: '#57412f', mantle: '#4a2f22', skin: '#94623f', hair: '#241810', hood: 1 }, { robe: '#3e4637', mantle: '#2d3428', skin: '#7d5236', hair: '#15100b', beard: 1 }];
export const fig = (g, x, y, s, pose, o, L = {}) => {
  const face = L.face ?? 1, bw = Math.ceil(170 * s), bh = Math.ceil(125 * s); const [c, q] = buf('f', bw, bh); const ox = bw / 2, oy = bh - 14 * s;
  q.save(); q.translate(ox, oy); q.scale(s * face, s); body(q, pose, o); q.restore();
  const [m, mg] = buf('m', bw, bh); mg.drawImage(c, 0, 0);
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = rgba(L.shade || '#0b0f08', L.dark ?? 0.72); q.fillRect(0, 0, bw, bh); q.globalCompositeOperation = 'source-over';
  const lx = (L.x ?? x) - x + ox, ly = (L.y ?? y) - y + oy, I = L.i ?? 1, col = L.col || C.or;
  if (I > 0) {
    const [a, ag] = buf('l', bw, bh); ag.drawImage(m, 0, 0); ag.globalCompositeOperation = 'source-in'; const r = L.r || 620; const gr = ag.createRadialGradient(lx, ly, 0, lx, ly, r); gr.addColorStop(0, rgba(col, 0.75 * I)); gr.addColorStop(0.4, rgba(col, 0.32 * I)); gr.addColorStop(1, rgba(col, 0)); ag.fillStyle = gr; ag.fillRect(0, 0, bw, bh);
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.75; q.drawImage(a, 0, 0); q.globalAlpha = 1;
    // cor própria volta onde a luz bate
    const [b2, bg] = buf('b', bw, bh); bg.drawImage(m, 0, 0); bg.globalCompositeOperation = 'destination-in'; const g2 = bg.createRadialGradient(lx, ly, 0, lx, ly, r); g2.addColorStop(0, `rgba(0,0,0,${0.7 * I})`); g2.addColorStop(0.6, `rgba(0,0,0,${0.2 * I})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); bg.fillStyle = g2; bg.fillRect(0, 0, bw, bh); q.globalAlpha = 0.6; q.drawImage(b2, 0, 0); q.globalAlpha = 1;
    // fio de luz
    const d = Math.hypot(lx - ox, ly - (oy - 50 * s)) || 1, ux = (lx - ox) / d, uy = (ly - (oy - 50 * s)) / d, w = 0.85 * s; const [e, eg] = buf('e', bw, bh); eg.drawImage(m, 0, 0); eg.globalCompositeOperation = 'destination-out'; eg.drawImage(m, -ux * w, -uy * w); eg.globalCompositeOperation = 'source-in'; eg.fillStyle = rgba(L.rim || C.hot, 0.95 * I); eg.fillRect(0, 0, bw, bh); q.drawImage(e, 0, 0);
  }
  if (L.sky) { const [e, eg] = buf('e', bw, bh); eg.drawImage(m, 0, 0); eg.globalCompositeOperation = 'destination-out'; eg.drawImage(m, (L.skyx || 0) * s, 0.6 * s); eg.globalCompositeOperation = 'source-in'; eg.fillStyle = rgba(L.skyc || '#c9d3a0', L.sky); eg.fillRect(0, 0, bw, bh); q.globalCompositeOperation = 'lighter'; q.drawImage(e, 0, 0); }
  // sombra no chão
  if (L.shadow !== 0) { g.save(); g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(x, y + 3, 26 * s, 3.4 * s, 0, 0, TAU); g.fill(); g.restore(); }
  g.globalAlpha = L.a ?? 1; g.drawImage(c, x - ox, y - oy); g.globalAlpha = 1;
};
const breathe = (p, t, k = 1) => ({ ...p, chest: [p.chest[0], p.chest[1] - 0.5 * k * Math.sin(t * 2)], head: [p.head[0], p.head[1] - 0.7 * k * Math.sin(t * 2 - 0.3)] });

// ---------- Cenários ----------
const sea = (g, y, t, top, bot, lightX, lightCol, la, h = 700) => { g.fillStyle = vgrad(g, y, y + h, [[0, top], [1, bot]]); g.fillRect(XL, y, XR - XL, h + 900); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const d = Math.pow(hash(i + 60), 1.5), yy = y + 6 + d * h, sp = 26 + d * 230; const x = lightX + (hash(i) - 0.5) * (sp * 2) + 14 * Math.sin(t * 1.3 + i); const w = 14 + d * 90; g.globalAlpha = la * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i + 4)) + i * 2))) * (1 - d * 0.6); g.fillStyle = lightCol; g.beginPath(); g.ellipse(x, yy, w, 1.4 + d * 3, 0, 0, TAU); g.fill(); } g.restore(); g.globalAlpha = 1; for (let i = 0; i < 24; i++) { const d = Math.pow(i / 24, 1.6), yy = y + 10 + d * h; g.strokeStyle = `rgba(230,235,205,${0.05 + d * 0.05})`; g.lineWidth = 1 + d * 2.4; g.beginPath(); for (let x = XL; x <= XR; x += 40) g.lineTo(x, yy + (2 + d * 9) * Math.sin(x / (50 + d * 120) + t * 1.4 + i * 1.9)); g.stroke(); } };
const boat = (g, x, y, s, rot = 0, col = '#3a2a1b') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = vgrad(g, -30, 46, [[0, mix(col, '#b08050', 0.3)], [1, '#120c07']]); g.beginPath(); g.moveTo(-150, -34); g.quadraticCurveTo(-128, 44, -70, 48); g.lineTo(78, 48); g.quadraticCurveTo(136, 40, 164, -46); g.quadraticCurveTo(100, -14, 0, -12); g.quadraticCurveTo(-90, -12, -150, -34); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; [6, 24].forEach((q) => { g.beginPath(); g.moveTo(-132 + q * 0.5, q - 14); g.quadraticCurveTo(0, q + 8, 140 - q * 0.6, q - 20); g.stroke(); }); g.restore(); };
const beach = (g, t, dawn, { fire = 1, sunY = 1010, cam = 0 } = {}) => {
  const top = mix('#141b1a', '#3d4a3a', dawn), mid = mix('#1f2a22', '#a8814f', dawn), low = mix('#2b331f', '#ffb469', dawn);
  fillAll(g, [[0, top], [0.32, mix(top, mid, 0.6)], [0.52, mid], [0.6, low], [1, low]], 0, 1500); stars(g, 90, 0.8 * (1 - dawn), t);
  glow(g, 700, sunY + 30, 760, '#ff9a4a', 0.55 * dawn); g.fillStyle = rgba('#fff0c8', dawn); g.beginPath(); g.arc(700, lerp(1180, sunY + 20, dawn), 62, 0, TAU); g.fill(); glow(g, 700, lerp(1180, sunY + 20, dawn), 210, '#ffe0a0', 0.7 * dawn);
  hills(g, 1075, 120, 3.1, mix('#1b2318', '#7c6a45', dawn), mix('#141a11', '#4f4a30', dawn));
  sea(g, 1070, t, mix('#1c2620', '#b98a55', dawn), mix('#0e140f', '#3c4a37', dawn), 700, mix('#7f8d6a', '#ffdf9e', dawn), 0.25 + 0.45 * dawn, 330);
};
const sand = (g, t, dawn, y = 1330) => { g.fillStyle = vgrad(g, y - 20, y + 600, [[0, mix('#3a3a26', '#8d7448', dawn)], [0.25, mix('#23251a', '#4f442b', dawn)], [1, '#0f110a']]); g.beginPath(); g.moveTo(XL, H + 900); for (let x = XL; x <= XR; x += 20) g.lineTo(x, y + 18 * Math.sin(x / 240 + 1) + 5 * Math.sin(x / 60 + t * 0.9)); g.lineTo(XR, H + 900); g.fill(); g.strokeStyle = rgba('#fff3d8', 0.35 * dawn + 0.12); g.lineWidth = 5; g.beginPath(); for (let x = XL; x <= XR; x += 20) g.lineTo(x, y - 3 + 18 * Math.sin(x / 240 + 1) + 5 * Math.sin(x / 60 + t * 0.9)); g.stroke(); for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(0,0,0,${0.12 + 0.15 * hash(i)})`; g.beginPath(); g.ellipse(lerp(XL, XR, hash(i + 1)), y + 50 + hash(i + 2) * 500, 3 + 8 * hash(i + 3), 2 + 2 * hash(i + 4), 0, 0, TAU); g.fill(); } };
const court = (g, t, k) => { // pátio à noite
  fillAll(g, [[0, '#0c110d'], [0.5, '#1b231a'], [1, '#0a0d07']]); stars(g, 80, 0.7, t);
  g.save(); g.translate(-560, 130); glow(g, 230, 520, 210, '#dfe6bd', 0.28); g.fillStyle = '#e6ead0'; g.beginPath(); g.arc(230, 520, 40, 0.75, 4.75); g.quadraticCurveTo(208, 530, 230 + 40 * Math.cos(0.75), 520 + 40 * Math.sin(0.75)); g.fill(); g.restore();
  const wall = (x0, x1, y0, col) => { g.fillStyle = vgrad(g, y0, 1400, [[0, col], [1, '#151a10']]); g.fillRect(x0, y0, x1 - x0, 1500 - y0); };
  wall(XL, XR, 830, '#2a3022'); g.fillStyle = '#313827'; for (let x = XL; x < XR; x += 108) g.fillRect(x, 792, 66, 46);
  g.fillStyle = '#0b0e08'; [[-900, 190], [-560, 210], [-210, 190], [120, 190], [450, 210], [800, 190], [1130, 210], [1480, 190], [1820, 210]].forEach(([x, w]) => { g.beginPath(); g.moveTo(x, 1400); g.lineTo(x, 1040); g.arc(x + w / 2, 1040, w / 2, Math.PI, 0); g.lineTo(x + w, 1400); g.fill(); });
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2.5; for (let r = 0; r < 7; r++) { const y = 870 + r * 62; g.beginPath(); g.moveTo(XL, y); g.lineTo(XR, y); g.stroke(); for (let i = -13; i < 22; i++) { g.beginPath(); g.moveTo(i * 118 + (r % 2) * 59, y); g.lineTo(i * 118 + (r % 2) * 59, y + 62); g.stroke(); } }
  // luz da brasa na parede
  glow(g, 540, 1390, 760, C.or, 0.34 * k * flick(t));
  g.fillStyle = vgrad(g, 1370, 1900, [[0, '#2a2c1c'], [0.3, '#1a1c12'], [1, '#090b06']]); g.fillRect(XL, 1372, XR - XL, 1500); glow(g, 540, 1470, 560, C.or, 0.32 * k * flick(t));
};
const peixe = (g, x, y, s, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = vgrad(g, -14, 14, [[0, '#c98f55'], [0.5, '#8a5a30'], [1, '#3c2312']]); g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-10, -24, 34, -3); g.lineTo(56, -17); g.lineTo(52, 0); g.lineTo(56, 16); g.lineTo(34, 3); g.quadraticCurveTo(-10, 22, -46, 0); g.fill(); g.strokeStyle = 'rgba(30,14,4,.6)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-18 + i * 13, -9); g.lineTo(-13 + i * 13, 9); g.stroke(); } g.fillStyle = '#160b04'; g.beginPath(); g.arc(-32, -3, 2.6, 0, TAU); g.fill(); g.restore(); };
const pao = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = vgrad(g, -22, 18, [[0, '#f0b46c'], [0.6, '#b87434'], [1, '#5c3414']]); g.beginPath(); g.ellipse(0, 0, 42, 20, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,45,12,.7)'; g.lineWidth = 3; [-16, 0, 16].forEach((q) => { g.beginPath(); g.moveTo(q - 6, -13); g.quadraticCurveTo(q + 4, -4, q + 2, 6); g.stroke(); }); g.restore(); };
const ovelha = (g, x, y, s, t, i, L) => { g.save(); g.translate(x, y + Math.abs(Math.sin(t * 5 + i)) * -5 * L.walk); g.scale(s * (L.face || 1), s); g.fillStyle = '#2a2015'; [-20, -10, 12, 22].forEach((q, j) => g.fillRect(q, -16, 5, 17 + 2 * Math.sin(t * 9 + j * 2 + i) * L.walk)); g.fillStyle = vgrad(g, -52, -8, [[0, '#f5e6c4'], [1, '#97784c']]); g.beginPath(); for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU; g.moveTo(Math.cos(a) * 24 + 12, -30 + Math.sin(a) * 12); g.arc(Math.cos(a) * 24, -30 + Math.sin(a) * 12, 12, 0, TAU); } g.ellipse(0, -30, 30, 18, 0, 0, TAU); g.fill(); g.fillStyle = '#3a2b1c'; g.beginPath(); g.ellipse(36, -40, 11, 8, 0.4, 0, TAU); g.fill(); g.fillStyle = '#e8d6b0'; g.beginPath(); g.arc(31, -48, 7, 0, TAU); g.fill(); g.restore(); };

// ---------- Cenas ----------
const FX = 560, FY = 1470; // posição da brasa: a mesma em várias cenas, para emendar uma na outra
const s1 = (g, t) => { beach(g, t, 0.62 + 0.012 * t); sand(g, t, 0.55, 1300); const add = seg(t, 2.6, 3.4); const p = breathe(lerpO(POSE.kneel, { ...POSE.kneel, aF: [38, -30], aB: [31, -34] }, add), t); const k = 0.75 + 0.25 * add; glow(g, FX, FY - 30, 620, C.or, 0.35 * k); fig(g, 330, FY + 30, 6.2, p, JESUS, { x: FX, y: FY - 40, i: k * flick(t), dark: 0.5, sky: 0.5, skyc: '#ffd9a0', skyx: -0.5 }); embers(g, FX, FY, 1.15, k, t, {}); if (t > 2.4) { const q = back(inv(t, 3.36, 3.8)), r = back(inv(t, 3.9, 4.35)); if (q > 0) peixe(g, FX + 14, FY - 52 - 60 * (1 - q), 1.25 * q, -0.1); if (r > 0) pao(g, FX + 172, FY + 22 - 50 * (1 - r), 1.15 * r); } };
const s3 = (g, t) => {
  const out = [16.4, 17.96, 18.7].reduce((a, q) => a - 0.17 * seg(t, q, q + 0.5), 1); const dead = seg(t, 21.2, 22.4); const k = out * (1 - 0.55 * dead);
  court(g, t, k); const L = (o) => ({ x: FX, y: FY - 60, i: k * flick(t, 2), dark: 0.8, r: 640, ...o });
  fig(g, 850, FY - 26, 5.6, breathe(POSE.warm, t + 1), EX[0], L({ face: -1 })); fig(g, 730, FY - 52, 5.4, breathe({ ...POSE.stand, aF: [27, -58] }, t + 2), EX[1], L({ face: -1 }));
  fig(g, 405, FY - 56, 5.4, breathe(POSE.warm, t + 3), EX[2], L({}));
  const away = seg(t, 20.7, 22.2); let p = lerpO(POSE.warm, POSE.sad, away); const no = [16.4, 17.96, 18.7].reduce((a, q) => a + Math.sin(inv(t, q, q + 0.5) * TAU * 1.5) * (1 - inv(t, q, q + 0.5)), 0); if (t < 20) p = { ...p, tilt: p.tilt + 0.12 * no, aF: [p.aF[0], p.aF[1] - 14 * Math.abs(no)] };
  if (dead > 0) p = { ...p, chest: [p.chest[0], p.chest[1] + Math.sin(t * 9) * 0.5 * dead], head: [p.head[0], p.head[1] + Math.sin(t * 9 - 0.6) * 0.8 * dead] };
  embers(g, FX, FY, 1.15, k, t, { flames: 0.5 * out, sparks: out });
  fig(g, 250 - 70 * away, FY + 36, 6.3, breathe(p, t), PEDRO, L({ face: t > 20.9 ? -1 : 1, i: k * flick(t) * (1 - 0.35 * away), sky: 0.35 }));
  // três faíscas = três negações
  const show = seg(t, 15.3, 16.0); if (show > 0) [16.4, 17.96, 18.7].forEach((q, i) => { const on = 1 - seg(t, q, q + 0.45, outC), x = -330 + i * 130, y = 1000 - 20 * (1 - show); const a = show * (1 - seg(t, 21.4, 22.2)); g.strokeStyle = rgba(C.soft, 0.4 * a); g.lineWidth = 3; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.stroke(); if (on > 0) { glow(g, x, y, 120 * (0.6 + 0.4 * on), C.or, 0.8 * on * a * flick(t, i * 4)); g.fillStyle = rgba(C.hot, on * a); g.beginPath(); g.arc(x, y, 14 * on, 0, TAU); g.fill(); } else { const pp = inv(t, q + 0.3, q + 2); for (let j = 0; j < 4; j++) { g.fillStyle = rgba('#aab08f', 0.16 * (1 - pp) * a); g.beginPath(); g.arc(x + 14 * noise(t + j + i * 5), y - pp * 90 - j * 14, 9 + 18 * pp, 0, TAU); g.fill(); } } });
  // galo no muro
  const ga = seg(t, 19.2, 19.75, outC); if (ga > 0) { const cr = seg(t, 19.9, 20.2, outC) * (1 - seg(t, 20.9, 21.2)); g.save(); g.translate(905, 794 + 60 * (1 - ga)); g.globalAlpha = ga; g.scale(1.5, 1.5); if (cr) { g.strokeStyle = rgba(C.cream, 0.5 * cr); g.lineWidth = 3; for (let i = 0; i < 3; i++) { const r = 34 + ((t * 1.6 + i / 3) % 1) * 70; g.globalAlpha = (1 - (r - 34) / 70) * cr; g.beginPath(); g.arc(-42, -78, r, Math.PI * 0.85, Math.PI * 1.35); g.stroke(); } g.globalAlpha = ga; } glow(g, 0, -40, 120, '#dfe6bd', 0.2); g.fillStyle = '#0a0d07'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-2, -20); g.lineTo(4, -20); g.lineTo(6, 0); g.fill(); g.beginPath(); g.moveTo(-26, -34); g.quadraticCurveTo(-20, -8, 8, -14); g.quadraticCurveTo(26, -20, 30, -44); g.quadraticCurveTo(50, -66, 34, -80); g.quadraticCurveTo(26, -56, 12, -46); g.quadraticCurveTo(-4, -44, -12, -58); g.lineTo(-20, -72 - 8 * cr); g.quadraticCurveTo(-36, -76 - 8 * cr, -36, -62 - 8 * cr); g.quadraticCurveTo(-34, -48, -26, -34); g.fill(); g.beginPath(); g.moveTo(-34, -66 - 8 * cr); g.lineTo(-50, -66 - 16 * cr); g.lineTo(-36, -60 - 8 * cr); g.fill(); g.fillStyle = '#c2430f'; g.beginPath(); g.moveTo(-34, -74 - 8 * cr); g.lineTo(-30, -86 - 8 * cr); g.lineTo(-25, -76 - 8 * cr); g.lineTo(-19, -86 - 8 * cr); g.lineTo(-18, -70 - 8 * cr); g.fill(); g.restore(); }
};
const s4 = (g, t) => { const d = 0.05 + 0.1 * inv(t, 26, 27.8); fillAll(g, [[0, '#0b110f'], [0.45, '#1a2520'], [0.56, '#2f3b2c'], [1, '#0a0e0a']]); stars(g, 150, 0.9, t); const mx = 1220, my = 720; glow(g, mx, my, 330, '#dfe6bd', 0.32); g.fillStyle = '#ecefd8'; g.beginPath(); g.arc(mx, my, 56, 0, TAU); g.fill(); hills(g, 1090, 90, 7, '#18211a', '#0f1610'); sea(g, 1080, t, '#26332a', '#070b08', mx, '#dfe6bd', 0.42, 760);
  const bob = Math.sin(t * 1.3), x = 430 + 14 * (t - 22.7), y = 1330 + 9 * bob, rot = 0.03 * Math.sin(t * 1.3 + 0.7); const pull = seg(t, 25.4, 26.9), sad = seg(t, 27.0, 27.6);
  const L = { x: mx, y: my, i: 0.75, r: 1100, col: '#aebd8c', rim: '#eef2d4', dark: 0.72, shadow: 0 }; g.save(); g.translate(x, y); g.rotate(rot); g.translate(-x, -y);
  const po = lerpO(lerpO(POSE.row, { ...POSE.row, chest: [5, -38], head: [13, -54], aF: [34, -18], aB: [30, -16] }, 0.5 + 0.5 * Math.sin(t * 2.4)), { ...POSE.curl, hip: [-6, -16] }, sad); fig(g, x - 40, y + 8, 4.6, po, PEDRO, L);
  boat(g, x, y, 1.75, 0, '#4a3a26'); // rede
  const nx = x + 190, ny = y - 10; g.strokeStyle = 'rgba(214,220,180,.55)'; g.lineWidth = 2; const len = lerp(330, 120, pull); g.beginPath(); for (let i = 0; i <= 6; i++) { const u = i / 6; g.moveTo(nx + 6, ny - 40); g.quadraticCurveTo(nx + 30 + u * 50, ny + 40, nx - 40 + u * 170 + 8 * Math.sin(t * 2 + i), ny + len); } for (let j = 1; j < 6; j++) { const v = j / 6; g.moveTo(nx + 6 - 46 * v, ny - 40 + (len + 40) * v); g.quadraticCurveTo(nx + 40, ny - 10 + (len + 60) * v, nx + 6 + 124 * v, ny - 40 + (len + 40) * v); } g.stroke(); g.restore();
  g.fillStyle = vgrad(g, y + 70, y + 420, [[0, 'rgba(12,18,13,.55)'], [1, 'rgba(6,9,6,.96)']]); g.beginPath(); g.moveTo(XL, H + 200); for (let xx = XL; xx <= XR; xx += 30) g.lineTo(xx, y + 78 + 8 * Math.sin(xx / 70 + t * 1.6)); g.lineTo(XR, H + 200); g.fill();
};
const s5 = (g, t) => {
  const dawn = 0.18 + 0.62 * seg(t, 27.6, 31.5, smooth); beach(g, t, dawn); const L = { x: 700, y: 1000, r: 1300, col: '#ffae62', rim: '#ffe2b0', dark: lerp(0.86, 0.5, dawn), i: dawn * 0.8 };
  const land = seg(t, 34.2, 35.1), jump = inv(t, 33.6, 34.35), rev = seg(t, 29.9, 30.9);
  // barco e Pedro
  const by = 1215 + 5 * Math.sin(t * 1.5), bx = 250; if (t < 33.62) fig(g, bx + 20, by - 4, 2.3, breathe(lerpO(POSE.stand, POSE.point, seg(t, 32.0, 32.5) * (1 - seg(t, 33.1, 33.5))), t), PEDRO, { ...L, shadow: 0 }); if (t < 36.5) { fig(g, bx - 50, by + 4, 2.1, POSE.sit, EX[2], { ...L, shadow: 0 }); fig(g, bx - 95, by + 4, 2.1, POSE.row, EX[1], { ...L, shadow: 0 }); } boat(g, bx, by, 0.95, 0.02 * Math.sin(t), '#5a4228');
  if (jump > 0 && jump < 1) { const jx = lerp(bx + 60, bx + 260, jump), jy = by - 20 - 95 * Math.sin(jump * Math.PI * 0.8); g.save(); g.translate(jx, jy); g.rotate(jump * 1.5); fig(g, 0, 0, 2.3, POSE.leap, PEDRO, { ...L, x: 400, y: -100, shadow: 0 }); g.restore(); }
  const sp = inv(t, 34.25, 35.2); if (sp > 0 && sp < 1) for (let i = 0; i < 40; i++) { const a = -Math.PI * (0.12 + 0.76 * hash(i)), v = 120 + 260 * hash(i + 3); g.fillStyle = `rgba(255,236,200,${0.9 * (1 - sp)})`; g.beginPath(); g.arc(520 + Math.cos(a) * v * sp, 1200 + Math.sin(a) * v * sp + 300 * sp * sp, 3 + 5 * hash(i + 8), 0, TAU); g.fill(); }
  sand(g, t, dawn * 0.85, 1330);
  // Jesus na praia
  const near = seg(t, 33.9, 35.0); const jx = lerp(800, 330, near), js = lerp(4.4, 6.0, near), jy = lerp(1440, FY + 40, near); glow(g, 800, 1180, 420 * rev, '#ffdf9e', 0.5 * rev * (1 - near)); if (t < 34.45) fig(g, 800, 1450, 4.6, breathe(lerpO(POSE.stand, POSE.arms, seg(t, 30.0, 30.7)), t), JESUS, { ...L, face: -1, i: lerp(0.15, 0.72, rev), dark: lerp(0.88, 0.46, rev), sky: 0.5 * rev, skyc: '#ffe9c0' });
};
const breakfast = (g, t) => { const d = 0.8; beach(g, t, d); sand(g, t, 0.7, 1300); const L = { x: FX, y: FY - 60, i: flick(t), dark: 0.42, sky: 0.6, skyc: '#ffdca6', skyx: -0.4 };
  const come = seg(t, 52.2, 52.9), ask = t > 53.4 && t < 56.6 ? 1 : 0, give = seg(t, 56.7, 57.6); const inn = seg(t, 34.7, 35.5, outC); const kneel = seg(t, 36.6, 37.6);
  let pj = lerpO(POSE.sit, { ...POSE.sit, aF: [40, -36], aB: [18, -22] }, Math.max(come * (1 - seg(t, 53.2, 53.6)), 0.8 * give)); if (t < 49) pj = POSE.kneel; pj = breathe({ ...pj, tilt: pj.tilt + 0.06 * Math.sin(t * 3) * ask }, t);
  fig(g, 270, FY + 34, 6.1, pj, JESUS, { ...L }); const pp = t < 49 ? lerpO({ ...POSE.stand, chest: [3, -68], tilt: 0.2 }, POSE.kneel, kneel) : lerpO({ ...POSE.sit, tilt: 0.55 }, { ...POSE.sit, tilt: -0.05 }, seg(t, 54, 56.5)); fig(g, lerp(1320, 850, inn), FY + 34, 6.1, breathe(pp, t + 1), PEDRO, { ...L, face: -1 });
  const f = seg(t, 37.3, 38.4); embers(g, FX, FY, 1.15, t < 49 ? 0.45 + 0.55 * f : 1, t, { flames: 0.7 }); const q = t < 49 ? back(inv(t, 36.2, 36.7)) : 1, r = t < 49 ? back(inv(t, 37.05, 37.45)) : 1; if (q > 0) peixe(g, FX + 10, FY - 52 - 60 * (1 - q), 1.25 * q, -0.1); if (r > 0) { pao(g, FX - 90, FY + 58 - 50 * (1 - r), 1.0 * r); pao(g, FX - 10, FY + 72 - 50 * (1 - r), 1.05 * r); }
  if (t > 53) { const pa = seg(t, 53.3, 53.8) * (1 - seg(t, 59.8, 60.3)); g.fillStyle = rgba('#141a0e', 0.72 * pa); g.beginPath(); g.roundRect(345, 762, 390, 136, 68); g.fill(); [53.98, 54.7, 55.35].forEach((q0, i) => { const on = seg(t, q0, q0 + 0.4, outC), x = 420 + i * 120, y = 830, a = seg(t, 53.3, 53.8) * (1 - seg(t, 59.8, 60.3)); g.strokeStyle = rgba(C.cream, 0.55 * a); g.lineWidth = 3; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.stroke(); if (on > 0) { const pul = 1 + 0.5 * (1 - inv(t, q0, q0 + 0.6)); glow(g, x, y, 150 * pul, C.or, 0.95 * a * flick(t, i)); g.fillStyle = rgba('#ffe2a8', a); g.beginPath(); g.arc(x, y, 17 * on * pul, 0, TAU); g.fill(); } }); }
  if (t > 56) for (let i = 0; i < 6; i++) { const st = 56.8 + i * 0.32, u = outC(inv(t, st, st + 1.8)); if (u > 0) ovelha(g, lerp(1950, 560 + (i % 3) * 170 + (i > 2 ? 60 : 0), u), 1640 + (i > 2 ? 95 : 0), i > 2 ? 1.75 : 1.45, t, i, { walk: 1 - inv(u, 0.9, 1), face: -1 }); }
};
const s6 = (g, t) => { // duas fogueiras
  const op = seg(t, 39.0, 39.9), l = seg(t, 45.1, 45.7), r = seg(t, 46.9, 47.5), open = seg(t, 48.5, 49.5); const x = lerp(W / 2, XL, open); const kl = 0.5 + 0.5 * l - 0.35 * r, kr = 0.5 + 0.5 * r;
  const half = (x0, x1, fn) => { g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, H); g.clip(); fn(); g.restore(); };
  half(XL, x, () => { g.save(); g.translate(-FX - 60, 0); court(g, t, kl); fig(g, FX - 130, FY - 40, 4.9, breathe(POSE.warm, t), PEDRO, { x: FX, y: FY - 60, i: kl * flick(t), dark: 0.8 }); embers(g, FX + 30, FY, 1.0, kl, t, { flames: 0.45, seed: 0 }); g.restore(); g.fillStyle = `rgba(8,11,6,${0.55 * (1 - l) * op + 0.35 * r})`; g.fillRect(XL, 0, XR - XL, H); });
  half(x, XR, () => { g.save(); g.translate(lerp(-FX + 1140, 0, open), 0); if (t > 48.4) breakfast(g, Math.max(t, 49.2)); else { beach(g, t, 0.8); sand(g, t, 0.7, 1300); fig(g, FX - 130, FY + 0, 5.2, breathe(POSE.kneel, t), JESUS, { x: FX, y: FY - 60, i: kr * flick(t), dark: 0.42, sky: 0.5, skyc: '#ffdca6' }); embers(g, FX + 40, FY, 1.0, kr, t, { flames: 0.7, seed: 0 }); } g.restore(); g.fillStyle = `rgba(8,11,6,${0.5 * (1 - r) * op * (1 - open)})`; g.fillRect(XL, 0, XR - XL, H); });
  g.fillStyle = rgba(C.cream, 0.8 * op * (1 - open)); g.fillRect(x - 2, H / 2 - 960 * op, 4, 1920 * op);
  // palavra grega
  const w = seg(t, 40.7, 41.4), hide = 1 - seg(t, 44.5, 45.1); g.textAlign = 'center'; if (w * hide > 0) { const a = w * hide; g.save(); g.translate(W / 2, 900); g.fillStyle = rgba('#0c1008', 0.84 * a); g.beginPath(); g.roundRect(-400, -150, 800, 270, 26); g.fill(); g.fillStyle = rgba(C.hot, a); g.font = '700 118px Inter'; glow(g, 0, -20, 360, C.or, 0.35 * a); g.fillText('ἀνθρακιά', 0, 10); g.fillStyle = rgba(C.cream, a); g.font = '600 38px "Inter Tight"'; g.fillText('anthrakiá: monte de brasas', 0, 78); g.restore(); }
  const lab = (cx, n, ref, k2) => { if (k2 <= 0) return; const z = back(k2); g.save(); g.translate(cx, 850); g.scale(z, z); g.globalAlpha = 1 - open; g.shadowColor = 'rgba(20,14,4,.85)'; g.shadowBlur = 34; g.fillStyle = C.cream; g.font = '900 170px "Inter Tight"'; g.fillText(n, 0, 0); g.font = '600 40px "Inter Tight"'; g.fillText(ref, 0, 62); g.restore(); g.globalAlpha = 1; };
  lab(-60, '1', 'João 18:18', inv(t, 45.1, 45.6)); lab(1140, '2', 'João 21:9', inv(t, 46.9, 47.4));
};
const s8 = (g, t) => { const li = seg(t, 63.6, 64.5) * 0.35 + seg(t, 65.3, 66.6) * 0.65; fillAll(g, [[0, '#0b0f0c'], [0.6, '#151b14'], [1, '#0a0d07']]);
  // janela com cidade
  g.save(); const wx = 590, wy = 730, ww = 330, wh = 430; g.fillStyle = vgrad(g, wy, wy + wh, [[0, '#18221f'], [1, '#33402f']]); g.fillRect(wx, wy, ww, wh); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); for (let i = 0; i < 7; i++) { const bx = wx + i * 50 - 6, bh = 120 + 190 * hash(i + 2); g.fillStyle = mix('#101712', '#1d271e', hash(i)); g.fillRect(bx, wy + wh - bh, 56, bh); for (let j = 0; j < 14; j++) if (hash(i * 20 + j) > 0.62) { g.fillStyle = rgba('#e8d9a0', 0.55 * (hash(i + j * 3) > 0.15 ? 1 : 0.5 + 0.5 * Math.sin(t))); g.fillRect(bx + 9 + (j % 3) * 14, wy + wh - bh + 14 + Math.floor(j / 3) * 26, 8, 12); } } g.restore(); g.strokeStyle = '#2b3524'; g.lineWidth = 14; g.strokeRect(wx, wy, ww, wh); g.lineWidth = 8; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.stroke();
  g.fillStyle = 'rgba(190,205,160,.05)'; g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx + ww, wy + wh); g.lineTo(560, 1560); g.lineTo(80, 1560); g.fill();
  g.fillStyle = vgrad(g, 1400, 1900, [[0, '#23261a'], [1, '#090b06']]); g.fillRect(XL, 1400, XR - XL, 1200);
  // estante, quadro e porta
  g.fillStyle = '#1c2319'; g.fillRect(-520, 930, 300, 470); g.fillStyle = '#11160f'; [950, 1090, 1230].forEach((yy, r) => { g.fillRect(-502, yy, 264, 118); let bx = -496; for (let i = 0; bx < -280; i++) { const w = 16 + 14 * hash(i + r * 9), h = 66 + 40 * hash(i + r * 5 + 2); g.fillStyle = ['#3b452e', '#4a3b28', '#2d3a34', '#554a2c'][Math.floor(hash(i + r * 13) * 4)]; g.fillRect(bx, yy + 118 - h, w, h); bx += w + 3; } g.fillStyle = '#11160f'; });
  g.strokeStyle = '#2b3524'; g.lineWidth = 10; g.fillStyle = '#1a2118'; g.fillRect(140, 790, 170, 210); g.strokeRect(140, 790, 170, 210); g.lineWidth = 7; g.strokeStyle = '#3b472f'; g.beginPath(); g.moveTo(225, 840); g.lineTo(225, 950); g.moveTo(190, 876); g.lineTo(260, 876); g.stroke();
  g.fillStyle = '#1b2218'; g.fillRect(1230, 780, 300, 620); g.strokeStyle = '#2b3524'; g.lineWidth = 14; g.strokeRect(1230, 780, 300, 640); g.lineWidth = 5; g.strokeRect(1268, 830, 224, 220); g.strokeRect(1268, 1090, 224, 260); g.fillStyle = '#5b5a38'; g.beginPath(); g.arc(1500, 1090, 9, 0, TAU); g.fill();
  // cama
  g.fillStyle = '#1e2419'; g.fillRect(-40, 1270, 330, 190); g.fillStyle = '#343d29'; g.beginPath(); g.roundRect(-60, 1235, 360, 70, 24); g.fill();
  glow(g, FX, FY - 20, 760, C.or, 0.4 * li * flick(t)); const k = li; const up = seg(t, 65.5, 66.8);
  fig(g, 340, FY + 32, 6.1, breathe(lerpO(POSE.curl, { ...POSE.sit, tilt: -0.05, aF: [30, -22] }, up), t, 1.4), MOD, { x: FX, y: FY - 50, i: k * flick(t) * 1.1, dark: 0.66, sky: 0.45, skyc: '#aebd8c' });
  const je = seg(t, 65.3, 66.5); if (je > 0) fig(g, 850, FY + 34, 6.1, breathe({ ...lerpO(POSE.sit, { ...POSE.sit, aF: [42, -34] }, seg(t, 66.0, 66.8)) }, t), JESUS, { x: FX, y: FY - 50, i: je * flick(t) * 1.15, dark: 0.55, face: -1, a: je });
  embers(g, FX, FY, 1.1, k, t, { flames: 0.7 * k, sparks: k > 0.1 ? 1 : 0 });
};
const s9 = (g, t) => { fillAll(g, [[0, '#0d110a'], [0.6, '#1c2315'], [1, '#0b0e07']]); const k = 1, m = seg(t, 69.6, 70.5); const y = lerp(FY, 1330, m); glow(g, W / 2, y, 900, C.or, 0.32 * flick(t)); embers(g, lerp(FX, W / 2, seg(t, 67, 68)), y, lerp(1.1, 1.5, m), k, t, { sparks: 2, flames: 0.8 });
  // luz passa de mão em mão: brasas menores acendem ao redor
  const a = 1 - m; for (let i = 6; i >= 0; i--) { const st = 67.5 + i * 0.26, on = seg(t, st, st + 0.5, outC) * a, z = Math.pow(0.74, i + 1); const x = W / 2 + Math.sin(i * 1.25 + 0.7) * 330 * z * 1.2, yy = 860 + (y - 860) * z; if (on > 0) embers(g, x, yy, 0.95 * z * (0.7 + 0.3 * on), on, t + i, { sparks: 0.4, flames: 0.7, seed: i * 7, halo: 1.2 }); }
  if (m > 0) { g.textAlign = 'center'; const L1 = seg(t, 70.0, 70.7, outC); g.save(); g.globalAlpha = L1; g.translate(W / 2, 880 + 40 * (1 - L1)); g.fillStyle = C.lime; g.font = '900 132px "Inter Tight"'; g.fillText('O BAIANO', 0, 0); g.fillStyle = C.cream; g.fillText('CRISTÃO', 0, 146); g.font = '800 40px "Inter Tight"'; g.fillText('™', 292, 82); g.font = '600 38px "Inter Tight"'; g.fillStyle = C.soft; g.fillText('João 18:18 e João 21:9', 0, 226); g.restore(); }
};
const SC = [[0, s1], [8.0, s3], [22.55, s4], [27.6, s5], [34.45, breakfast], [38.95, s6], [49.4, breakfast], [60.45, s8], [66.95, s9]];
const FADE = { 3: 1, 4: 0.35, 5: 0.5, 6: 0, 7: 0.8, 8: 0.6, 2: 0.9, 1: 0.7 };
// câmera: [t, zoom, x, y] relativo ao foco
const CAM = [[0, 1.0, 540, 1100], [4.9, 1.06, 545, 1150], [7.6, 4.6, FX + 80, FY + 40], [8.4, 4.6, FX + 80, FY + 40], [10.6, 1.0, 540, 1100], [15.3, 1.1, 480, 1130], [19.2, 1.16, 440, 1080], [20.0, 1.05, 560, 1000], [21.2, 1.08, 500, 1080], [22.5, 1.22, 330, 1150], [22.6, 1.0, 540, 1000], [27.4, 1.12, 500, 1120], [27.65, 1.0, 540, 1050], [30.2, 1.0, 540, 1080], [31.6, 1.22, 700, 1130], [32.6, 1.12, 420, 1100], [33.6, 1.2, 420, 1130], [34.4, 1.02, 540, 1120], [34.5, 1.0, 540, 1120], [38.8, 1.16, FX, 1300], [39.0, 1.0, 540, 960], [49.4, 1.0, 540, 960], [52.2, 1.0, 540, 1100], [53.0, 1.09, 520, 1150], [56.6, 1.04, 540, 1100], [60.4, 1.0, 540, 1000], [60.5, 1.0, 540, 1000], [65.2, 1.14, 440, 1200], [66.9, 1.05, 540, 1150], [67, 1, 540, 960], [73, 1, 540, 960]];
const CUT = new Set([22.6, 27.65, 34.5, 39.0, 60.5, 67]);
const cam = (t) => { let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1]; const p = CUT.has(b[0]) ? 0 : (b[0] - a[0] > 2.6 ? smooth : io)(inv(t, a[0], b[0])); return [1, 2, 3].map((j) => (j === 1 ? Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), p)) : lerp(a[j], b[j], p))); };
const scene = (g, i, t) => { const [z, cx, cy] = cam(t); g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); SC[i][1](g, t); g.restore(); };

const titles = (g, t) => {
  if (t > 69.9) return; let i = PHR.length - 1; while (i > 0 && t < PHR[i].t0 - 0.12) i--; const ph = PHR[i], hk = i < 2; const end = hk ? PHR[1].t1 : ph.t1; const start = hk ? -9 : ph.t0;
  const size = hk ? 72 : 66; g.font = `800 ${size}px "Inter Tight"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const rows = hk ? [...layout(g, PHR[0].words, 1500, 17), ...layout(g, PHR[1].words, 1500, 17)] : layout(g, ph.words, 1500, 16); const out = 1 - seg(t, end - 0.28, end - 0.12, smooth); let y = rows.length > 1 ? 96 : 116;
  const hh = 130 + rows.length * size * 1.12 + 70; const sh = g.createLinearGradient(0, 0, 0, hh); sh.addColorStop(0, 'rgba(10,13,7,.5)'); sh.addColorStop(0.6, 'rgba(10,13,7,.4)'); sh.addColorStop(1, 'rgba(10,13,7,0)'); g.fillStyle = sh; g.globalAlpha = out; g.fillRect(0, 0, OW, hh);
  rows.forEach((r) => { r.l.forEach((w) => { const k = hk ? 1 : outC(inv(t, w.t - 0.1, w.t + 0.24)); if (k <= 0) return; const said = hk ? (t > w.t - 0.05 ? 1 : 0.82) : 1; g.globalAlpha = out * k * said; const x = (OW - r.W) / 2 + w.x, yy = y + 24 * (1 - k); g.shadowColor = w.hi ? rgba(C.lime, 0.35) : 'rgba(0,0,0,.7)'; g.shadowBlur = w.hi ? 26 : 16; g.fillStyle = w.hi ? C.lime : C.cream; g.fillText(w.w, x, yy); g.shadowBlur = 0; }); y += size * 1.12; });
  if (ph.ref && !hk) { g.globalAlpha = seg(t, start + 0.3, start + 0.7) * out; g.font = '600 30px "Inter Tight"'; g.textAlign = 'center'; g.fillStyle = C.soft; g.shadowColor = '#000'; g.shadowBlur = 10; g.fillText(ph.ref, OW / 2, y - 20); g.shadowBlur = 0; } g.globalAlpha = 1;
};
export const draw = (g, t) => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = C.bg; g.fillRect(0, 0, OW, OH); let i = SC.length - 1; while (t < SC[i][0]) i--; world(g); scene(g, i, t); g.setTransform(1, 0, 0, 1, 0, 0);
  if (i > 0 && FADE[i]) { const p = inv(t, SC[i][0], SC[i][0] + FADE[i]); if (p < 1) { const [c, q] = buf('x', OW, OH); q.save(); world(q); scene(q, i - 1, SC[i][0] - 0.001); q.restore(); g.globalAlpha = 1 - smooth(p); g.drawImage(c, 0, 0); g.globalAlpha = 1; } }
  g.save(); g.scale(1, 0.62); const v = g.createRadialGradient(OW / 2, 1000, 620, OW / 2, 1000, 1350); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, OW, OH / 0.62); g.restore(); titles(g, t);
  const fr = Math.round(t * 30); g.globalAlpha = 0.055; g.globalCompositeOperation = 'overlay'; for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) g.drawImage(grain, x * 512 - Math.floor(hash(fr) * 512), y * 512 - Math.floor(hash(fr + 7) * 512)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
};
export { glow, vgrad, hills, stars, JESUS, PEDRO, peixe, pao, C as PAL, grain };
