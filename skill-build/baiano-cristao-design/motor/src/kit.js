// Kit "Luz de brasa": paleta, luz, brasas, personagens e cenários aprovados. Não muda de vídeo para vídeo.
import { W, H, clamp, lerp, inv, smooth, outC, inC, io, seg, hash, noise, flick, mix, rgba, lerpO, canvas, POSE, ik, back } from './core.js';
export const C = { bg: '#10140b', olive: '#2b331f', cream: '#f6efdc', lime: '#ddff00', or: '#ff7a1f', hot: '#ffc46b', soft: '#b9c09c' };
export const TAU = Math.PI * 2;
export let grain; const pool = {};
export const buf = (k, w, h) => { let c = pool[k]; if (!c || c.width !== w || c.height !== h) c = pool[k] = canvas(w, h); const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); return [c, g]; };
export const init = () => { grain = canvas(512, 512); const g = grain.getContext('2d'); const d = g.createImageData(512, 512); for (let i = 0; i < d.data.length; i += 4) { const v = hash(i * 0.37) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); };

export const glow = (g, x, y, r, col, a) => { if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(col, a)); q.addColorStop(0.35, rgba(col, a * 0.42)); q.addColorStop(0.7, rgba(col, a * 0.1)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
export const vgrad = (g, y0, y1, stops) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
export const fillAll = (g, stops, y0 = 0, y1 = H) => { g.fillStyle = vgrad(g, y0, y1, stops); g.fillRect(-300, -900, W + 600, H + 2400); };
export const stars = (g, n, a, t, dy = 0) => { for (let i = 0; i < n; i++) { const x = hash(i) * W, y = hash(i + 500) * 1050 + dy; const tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i + 9) * 2) + i); g.globalAlpha = a * (0.25 + 0.75 * hash(i + 77)) * (0.5 + 0.5 * tw); g.fillStyle = '#efe9cf'; g.beginPath(); g.arc(x, y, 1 + hash(i + 33) * 1.8, 0, TAU); g.fill(); } g.globalAlpha = 1; };
export const hills = (g, y, amp, seed, col, col2) => { g.fillStyle = col2 ? vgrad(g, y - amp, y + 340, [[0, col], [1, col2]]) : col; g.beginPath(); g.moveTo(-300, H + 900); for (let x = -300; x <= W + 300; x += 20) g.lineTo(x, y - amp * (0.5 + 0.35 * noise(x / 260 + seed) + 0.2 * noise(x / 90 + seed * 2) + 0.05 * noise(x / 30 + seed))); g.lineTo(W + 300, H + 900); g.fill(); };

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
export const limb = (g, a, b, c, w0, w1, w2) => { const n = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; }; const n1 = n(a, b), n2 = n(b, c), nm = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2]; g.beginPath(); g.moveTo(a[0] + n1[0] * w0, a[1] + n1[1] * w0); g.quadraticCurveTo(b[0] + nm[0] * w1, b[1] + nm[1] * w1, c[0] + n2[0] * w2, c[1] + n2[1] * w2); g.lineTo(c[0] - n2[0] * w2, c[1] - n2[1] * w2); g.quadraticCurveTo(b[0] - nm[0] * w1, b[1] - nm[1] * w1, a[0] - n1[0] * w0, a[1] - n1[1] * w0); g.closePath(); g.fill(); g.beginPath(); g.arc(a[0], a[1], w0, 0, TAU); g.fill(); };
export const body = (g, p, o) => {
  const { hip, chest, head, knee } = p; const shF = [chest[0] + 7, chest[1] + 1], shB = [chest[0] - 6, chest[1] + 1];
  const arm = (sh, tgt, col) => { const [e, h] = ik(sh, tgt, 17, 17, 1); g.fillStyle = o.skin; const ha = Math.atan2(h[1] - e[1], h[0] - e[0]); g.save(); g.translate(h[0], h[1]); g.rotate(ha); g.beginPath(); g.ellipse(-0.4, 0, 3, 2.3, 0, 0, TAU); g.fill(); g.lineCap = 'round'; g.strokeStyle = o.skin; g.lineWidth = 1.3; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(1, -1.5 + j); g.lineTo(5 - Math.abs(j - 1.3) * 0.6, -1.9 + j * 1.25); g.stroke(); } g.beginPath(); g.moveTo(0, -1.4); g.lineTo(2.4, -3.6); g.stroke(); g.restore(); g.fillStyle = col; const wr = [lerp(e[0], h[0], 0.86), lerp(e[1], h[1], 0.86)]; limb(g, sh, e, wr, 4.8, 5.2, o.modern ? 3 : 4.6); };
  arm(shB, p.aB, o.modern ? o.robe2 : mix(o.robe, '#000000', 0.35));
  if (!o.modern) { g.fillStyle = o.skin; g.beginPath(); g.ellipse(p.hf - 5, -1.4, 6, 2, 0, 0, TAU); g.ellipse(p.hb + 8, -1.2, 6, 2, 0, 0, TAU); g.fill(); }
  if (o.modern && hip[1] < -35) { // roupa de hoje, em pé: duas pernas e camiseta curta
    const perna = (x0, kx, pe, c) => { g.fillStyle = '#17120d'; g.beginPath(); g.ellipse(pe + 3.4, -2, 6.4, 2.5, 0, 0, TAU); g.fill(); g.fillStyle = c; limb(g, [hip[0] + x0, hip[1] + 1], [kx, knee[1]], [pe, -4], 7.4, 5.8, 4.1); };
    perna(-4.5, lerp(hip[0] - 4, p.hb + 6, 0.5) + 1.5, p.hb + 7, mix(o.pants, '#000000', 0.35)); perna(4, knee[0] - 2.5, p.hf - 5, o.pants);
    g.fillStyle = o.robe; g.beginPath(); g.moveTo(chest[0] - 5, chest[1] - 6); g.quadraticCurveTo(chest[0] - 13, chest[1] - 3, chest[0] - 12, chest[1] + 7); g.quadraticCurveTo(hip[0] - 13, hip[1] - 8, hip[0] - 12.5, hip[1] + 5); g.quadraticCurveTo(hip[0], hip[1] + 8, hip[0] + 12, hip[1] + 4.5); g.quadraticCurveTo(hip[0] + 12.5, hip[1] - 6, chest[0] + 11, chest[1] + 9); g.quadraticCurveTo(chest[0] + 12, chest[1] - 3, chest[0] + 5, chest[1] - 6); g.closePath(); g.fill();
  } else {
  g.fillStyle = o.robe; g.beginPath(); g.moveTo(chest[0] - 5, chest[1] - 6);
  g.quadraticCurveTo(chest[0] - 13, chest[1] - 3, chest[0] - 12, chest[1] + 7); g.quadraticCurveTo(hip[0] - 14, hip[1] - 8, hip[0] - 13, hip[1] + 4); g.quadraticCurveTo(p.hb - 3, hip[1] * 0.45, p.hb, -1);
  g.quadraticCurveTo((p.hb + p.hf) / 2, 2.4, p.hf, -1); g.quadraticCurveTo(Math.max(p.hf, knee[0]) + 2, knee[1] * 0.4, knee[0] + 3, knee[1]); g.quadraticCurveTo(hip[0] + 13, hip[1] - 4, chest[0] + 11, chest[1] + 9); g.quadraticCurveTo(chest[0] + 12, chest[1] - 3, chest[0] + 5, chest[1] - 6); g.closePath(); g.fill();
  if (o.modern) { g.fillStyle = o.pants; g.beginPath(); g.moveTo(hip[0] - 13, hip[1] - 1); g.lineTo(p.hb + 1, 0); g.lineTo(p.hf + 4, 0); g.lineTo(p.hf + 3, -5); g.lineTo(knee[0] + 5, knee[1] + 1); g.quadraticCurveTo(knee[0], knee[1] - 5, knee[0] - 6, knee[1] + 1); g.lineTo(hip[0] + 5, hip[1] - 4); g.closePath(); g.fill(); }
  else { // dobras e manto
    g.strokeStyle = mix(o.robe, '#000000', 0.4); g.lineWidth = 0.8; for (let i = 0; i < 4; i++) { const u = 0.22 + i * 0.19; g.beginPath(); g.moveTo(lerp(hip[0] - 9, hip[0] + 9, u), hip[1] + 4); g.quadraticCurveTo(lerp(hip[0] - 10, hip[0] + 14, u), hip[1] * 0.5, lerp(p.hb, p.hf, u), -2); g.stroke(); }
    if (o.mantle) { g.fillStyle = o.mantle; g.beginPath(); g.moveTo(chest[0] + 6, chest[1] - 6); g.quadraticCurveTo(chest[0] - 14, chest[1] - 5, chest[0] - 13, chest[1] + 8); g.quadraticCurveTo(hip[0] - 16, hip[1], p.hb - 2, hip[1] * 0.3); g.lineTo(p.hb + 5, hip[1] * 0.26); g.quadraticCurveTo(hip[0] - 4, hip[1] - 3, chest[0] + 8, chest[1] - 2); g.closePath(); g.fill(); }
    g.strokeStyle = o.belt || mix(o.robe, '#000000', 0.5); g.lineWidth = 2.2; g.beginPath(); g.moveTo(hip[0] - 12, hip[1] - 3); g.quadraticCurveTo(hip[0], hip[1] - 1, hip[0] + 11, hip[1] - 4); g.stroke();
  }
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
export const JESUS = { robe: '#e9dec2', mantle: '#9c5a34', skin: '#a8714a', hair: '#2e1c12', beard: 1, long: 1, belt: '#7c4a2a' };
export const PEDRO = { robe: '#6d7d4b', mantle: '#3f4a2b', skin: '#9c6843', hair: '#4a3a2c', beard: 1, belt: '#33290f' };
export const MOD = { modern: 1, robe: '#5f7340', robe2: '#435230', pants: '#2a2f3d', skin: '#8a5a3a', hair: '#1a120c' };
export const EX = [{ robe: '#4a4335', mantle: '#38352a', skin: '#8d5f3f', hair: '#1c140e', beard: 1, hood: 1 }, { robe: '#57412f', mantle: '#4a2f22', skin: '#94623f', hair: '#241810', hood: 1 }, { robe: '#3e4637', mantle: '#2d3428', skin: '#7d5236', hair: '#15100b', beard: 1 }];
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
export const breathe = (p, t, k = 1) => ({ ...p, chest: [p.chest[0], p.chest[1] - 0.5 * k * Math.sin(t * 2)], head: [p.head[0], p.head[1] - 0.7 * k * Math.sin(t * 2 - 0.3)] });

// ---------- Cenários ----------
export const sea = (g, y, t, top, bot, lightX, lightCol, la, h = 700) => { g.fillStyle = vgrad(g, y, y + h, [[0, top], [1, bot]]); g.fillRect(-300, y, W + 600, h + 900); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const d = Math.pow(hash(i + 60), 1.5), yy = y + 6 + d * h, sp = 26 + d * 230; const x = lightX + (hash(i) - 0.5) * (sp * 2) + 14 * Math.sin(t * 1.3 + i); const w = 14 + d * 90; g.globalAlpha = la * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + hash(i + 4)) + i * 2))) * (1 - d * 0.6); g.fillStyle = lightCol; g.beginPath(); g.ellipse(x, yy, w, 1.4 + d * 3, 0, 0, TAU); g.fill(); } g.restore(); g.globalAlpha = 1; for (let i = 0; i < 24; i++) { const d = Math.pow(i / 24, 1.6), yy = y + 10 + d * h; g.strokeStyle = `rgba(230,235,205,${0.05 + d * 0.05})`; g.lineWidth = 1 + d * 2.4; g.beginPath(); for (let x = -40; x <= W + 40; x += 40) g.lineTo(x, yy + (2 + d * 9) * Math.sin(x / (50 + d * 120) + t * 1.4 + i * 1.9)); g.stroke(); } };
export const boat = (g, x, y, s, rot = 0, col = '#3a2a1b') => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = vgrad(g, -30, 46, [[0, mix(col, '#b08050', 0.3)], [1, '#120c07']]); g.beginPath(); g.moveTo(-150, -34); g.quadraticCurveTo(-128, 44, -70, 48); g.lineTo(78, 48); g.quadraticCurveTo(136, 40, 164, -46); g.quadraticCurveTo(100, -14, 0, -12); g.quadraticCurveTo(-90, -12, -150, -34); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; [6, 24].forEach((q) => { g.beginPath(); g.moveTo(-132 + q * 0.5, q - 14); g.quadraticCurveTo(0, q + 8, 140 - q * 0.6, q - 20); g.stroke(); }); g.restore(); };
export const beach = (g, t, dawn, { fire = 1, sunY = 1010, cam = 0 } = {}) => {
  const top = mix('#141b1a', '#3d4a3a', dawn), mid = mix('#1f2a22', '#a8814f', dawn), low = mix('#2b331f', '#ffb469', dawn);
  fillAll(g, [[0, top], [0.32, mix(top, mid, 0.6)], [0.52, mid], [0.6, low], [1, low]], 0, 1500); stars(g, 90, 0.8 * (1 - dawn), t);
  glow(g, 700, sunY + 30, 760, '#ff9a4a', 0.55 * dawn); g.fillStyle = rgba('#fff0c8', dawn); g.beginPath(); g.arc(700, lerp(1180, sunY + 20, dawn), 62, 0, TAU); g.fill(); glow(g, 700, lerp(1180, sunY + 20, dawn), 210, '#ffe0a0', 0.7 * dawn);
  hills(g, 1075, 120, 3.1, mix('#1b2318', '#7c6a45', dawn), mix('#141a11', '#4f4a30', dawn));
  sea(g, 1070, t, mix('#1c2620', '#b98a55', dawn), mix('#0e140f', '#3c4a37', dawn), 700, mix('#7f8d6a', '#ffdf9e', dawn), 0.25 + 0.45 * dawn, 330);
};
export const sand = (g, t, dawn, y = 1330) => { g.fillStyle = vgrad(g, y - 20, y + 600, [[0, mix('#3a3a26', '#8d7448', dawn)], [0.25, mix('#23251a', '#4f442b', dawn)], [1, '#0f110a']]); g.beginPath(); g.moveTo(-300, H + 900); for (let x = -300; x <= W + 300; x += 20) g.lineTo(x, y + 18 * Math.sin(x / 240 + 1) + 5 * Math.sin(x / 60 + t * 0.9)); g.lineTo(W + 300, H + 900); g.fill(); g.strokeStyle = rgba('#fff3d8', 0.35 * dawn + 0.12); g.lineWidth = 5; g.beginPath(); for (let x = -40; x <= W + 40; x += 20) g.lineTo(x, y - 3 + 18 * Math.sin(x / 240 + 1) + 5 * Math.sin(x / 60 + t * 0.9)); g.stroke(); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.12 + 0.15 * hash(i)})`; g.beginPath(); g.ellipse(hash(i + 1) * W, y + 50 + hash(i + 2) * 500, 3 + 8 * hash(i + 3), 2 + 2 * hash(i + 4), 0, 0, TAU); g.fill(); } };
export const court = (g, t, k) => { // pátio à noite
  fillAll(g, [[0, '#0c110d'], [0.5, '#1b231a'], [1, '#0a0d07']]); stars(g, 80, 0.7, t);
  g.save(); glow(g, 230, 520, 210, '#dfe6bd', 0.28); g.fillStyle = '#e6ead0'; g.beginPath(); g.arc(230, 520, 40, 0.75, 4.75); g.quadraticCurveTo(208, 530, 230 + 40 * Math.cos(0.75), 520 + 40 * Math.sin(0.75)); g.fill(); g.restore();
  const wall = (x0, x1, y0, col) => { g.fillStyle = vgrad(g, y0, 1400, [[0, col], [1, '#151a10']]); g.fillRect(x0, y0, x1 - x0, 1500 - y0); };
  wall(-300, W + 300, 830, '#2a3022'); g.fillStyle = '#313827'; for (let x = -300; x < W + 300; x += 108) g.fillRect(x, 792, 66, 46);
  g.fillStyle = '#0b0e08'; [[120, 190], [450, 210], [800, 190]].forEach(([x, w]) => { g.beginPath(); g.moveTo(x, 1400); g.lineTo(x, 1040); g.arc(x + w / 2, 1040, w / 2, Math.PI, 0); g.lineTo(x + w, 1400); g.fill(); });
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2.5; for (let r = 0; r < 7; r++) { const y = 870 + r * 62; g.beginPath(); g.moveTo(-300, y); g.lineTo(W + 300, y); g.stroke(); for (let i = -2; i < 12; i++) { g.beginPath(); g.moveTo(i * 118 + (r % 2) * 59, y); g.lineTo(i * 118 + (r % 2) * 59, y + 62); g.stroke(); } }
  // luz da brasa na parede
  glow(g, 540, 1390, 760, C.or, 0.34 * k * flick(t));
  g.fillStyle = vgrad(g, 1370, 1900, [[0, '#2a2c1c'], [0.3, '#1a1c12'], [1, '#090b06']]); g.fillRect(-300, 1372, W + 600, 1500); glow(g, 540, 1470, 560, C.or, 0.32 * k * flick(t));
};
export const peixe = (g, x, y, s, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = vgrad(g, -14, 14, [[0, '#c98f55'], [0.5, '#8a5a30'], [1, '#3c2312']]); g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-10, -24, 34, -3); g.lineTo(56, -17); g.lineTo(52, 0); g.lineTo(56, 16); g.lineTo(34, 3); g.quadraticCurveTo(-10, 22, -46, 0); g.fill(); g.strokeStyle = 'rgba(30,14,4,.6)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-18 + i * 13, -9); g.lineTo(-13 + i * 13, 9); g.stroke(); } g.fillStyle = '#160b04'; g.beginPath(); g.arc(-32, -3, 2.6, 0, TAU); g.fill(); g.restore(); };
export const pao = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = vgrad(g, -22, 18, [[0, '#f0b46c'], [0.6, '#b87434'], [1, '#5c3414']]); g.beginPath(); g.ellipse(0, 0, 42, 20, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,45,12,.7)'; g.lineWidth = 3; [-16, 0, 16].forEach((q) => { g.beginPath(); g.moveTo(q - 6, -13); g.quadraticCurveTo(q + 4, -4, q + 2, 6); g.stroke(); }); g.restore(); };
export const ovelha = (g, x, y, s, t, i, L) => { g.save(); g.translate(x, y + Math.abs(Math.sin(t * 5 + i)) * -5 * L.walk); g.scale(s * (L.face || 1), s); g.fillStyle = '#2a2015'; [-20, -10, 12, 22].forEach((q, j) => g.fillRect(q, -16, 5, 17 + 2 * Math.sin(t * 9 + j * 2 + i) * L.walk)); g.fillStyle = vgrad(g, -52, -8, [[0, '#f5e6c4'], [1, '#97784c']]); g.beginPath(); for (let j = 0; j < 9; j++) { const a = (j / 9) * TAU; g.moveTo(Math.cos(a) * 24 + 12, -30 + Math.sin(a) * 12); g.arc(Math.cos(a) * 24, -30 + Math.sin(a) * 12, 12, 0, TAU); } g.ellipse(0, -30, 30, 18, 0, 0, TAU); g.fill(); g.fillStyle = '#3a2b1c'; g.beginPath(); g.ellipse(36, -40, 11, 8, 0.4, 0, TAU); g.fill(); g.fillStyle = '#e8d6b0'; g.beginPath(); g.arc(31, -48, 7, 0, TAU); g.fill(); g.restore(); };
