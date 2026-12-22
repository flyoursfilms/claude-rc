// Palco das peças paradas: acabamento, panorama contínuo do carrossel, janela em arco e desfoque de primeiro plano.
import { clamp, lerp, inv, smooth, hash, noise, mix, rgba, canvas } from './core.js';
import { C, TAU, vgrad, glow, grain, fig as figBase } from './kit.js';

// Quem está em cena: guarda onde fica cada cabeça para a conferência avisar se um texto cair em cima
export const cabecas = [];
export const fig = (g, x, y, s, pose, roupa, L = {}) => {
  figBase(g, x, y, s, pose, roupa, L);
  const p = g.getTransform().transformPoint(new DOMPoint(x + (L.face ?? 1) * pose.head[0] * s, y + pose.head[1] * s)); cabecas.push({ x: p.x, y: p.y, r: 11 * s * g.getTransform().a });
};

// Vinheta e grão: entram por último em toda cena
export const acabamento = (g, W, H, { forca = 0.6, cx = W / 2, cy = H * 0.62, emenda = false } = {}) => {
  // emenda: só escurece em cima e embaixo, para o corte entre duas páginas não aparecer
  if (emenda) { g.fillStyle = vgrad(g, 0, H, [[0, `rgba(6,8,4,${forca * 0.5})`], [0.3, 'rgba(6,8,4,0)'], [0.76, 'rgba(6,8,4,0)'], [1, `rgba(6,8,4,${forca})`]]); g.fillRect(0, 0, W, H); } else {
  const v = g.createRadialGradient(cx, cy, W * 0.42, cx, cy, H * 0.86); v.addColorStop(0, 'rgba(6,8,4,0)'); v.addColorStop(1, `rgba(6,8,4,${forca})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
  g.save(); g.globalAlpha = 0.055; g.globalCompositeOperation = 'overlay'; for (let x = 0; x < W; x += 512) for (let y = 0; y < H; y += 512) g.drawImage(grain, x, y); g.restore();
};

// Fagulhas fora de foco, perto da lente. pontos = [[x, y, raio], ...]. Sempre cortadas pela borda ou longe do texto
export const desfoque = (g, pontos, a = 0.5) => { g.save(); g.globalCompositeOperation = 'lighter'; pontos.forEach(([x, y, r], i) => { const q = g.createRadialGradient(x, y, 0, x, y, r); const c = i % 2 ? C.hot : C.or; q.addColorStop(0, rgba(c, 0.6 * a)); q.addColorStop(0.45, rgba(c, 0.4 * a)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); g.restore(); };

// Escurece a faixa do texto com um degradê longo, sem borda visível
export const apoio = (g, W, y0, y1, a = 0.5) => { const q = g.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 16; i++) q.addColorStop(i / 16, `rgba(10,13,7,${(a * (1 - smooth(i / 16))).toFixed(3)})`); g.fillStyle = q; g.fillRect(0, y0, W, y1 - y0); };

// Lua do estilo
export const lua = (g, x, y, r = 40) => { glow(g, x, y, r * 5.2, '#dfe6bd', 0.28); g.save(); g.translate(x, y); g.scale(r / 40, r / 40); g.fillStyle = '#e6ead0'; g.beginPath(); g.arc(0, 0, 40, 0.75, 4.75); g.quadraticCurveTo(-22, 10, 40 * Math.cos(0.75), 40 * Math.sin(0.75)); g.fill(); g.restore(); };

// Janela em arco: numa peça clara, o papel se abre para uma cena iluminada pela brasa
export const janela = (g, x, y, w, h, cena, { luz = 1 } = {}) => {
  const r = w / 2, arco = (e = 0) => { g.beginPath(); g.moveTo(x - e, y + h + e); g.lineTo(x - e, y + r); g.arc(x + r, y + r, r + e, Math.PI, 0); g.lineTo(x + w + e, y + h + e); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(120,60,10,.28)'; g.shadowBlur = 60 * luz; g.fillStyle = '#3a2614'; arco(); g.fill(); g.restore();
  g.save(); arco(); g.clip(); g.translate(x, y); cena(g, w, h); g.setTransform(1, 0, 0, 1, 0, 0); g.restore();
  g.save(); arco(); g.clip(); g.strokeStyle = 'rgba(10,8,4,.55)'; g.lineWidth = 26; g.filter = 'blur(14px)'; arco(); g.stroke(); g.restore();
  g.strokeStyle = rgba('#c98a4a', 0.9); g.lineWidth = 5; arco(2); g.stroke();
};

// ---------- Panorama: um cenário só, cortado em páginas. O que sai por um lado entra pelo outro ----------
// dia: claridade no centro de cada página (0 noite, 1 manhã) · costa: altura da praia (>= H = só mar)
// sol: [[x do mundo, altura, força]] · hz: horizonte
export const panorama = ({ dia, costa, sol = [], hz = 800, W = 1080, H = 1350, vento = 1 }) => {
  const N = dia.length, em = (v, x) => { const u = clamp(x / W - 0.5, 0, N - 1), i = Math.min(N - 2, Math.floor(u)); return N < 2 ? v[0] : lerp(v[i], v[i + 1], smooth(u - i)); };
  const praia = (x) => em(costa, x) + 12 * Math.sin(x / 210 + 1) + 4 * Math.sin(x / 57);
  const serra = (g, x0, y, amp, sd, c1, c2) => { g.fillStyle = vgrad(g, y - amp, y + 40, [[0, c1], [1, c2]]); g.beginPath(); g.moveTo(x0 - 20, y + 60); for (let x = x0 - 20; x <= x0 + W + 20; x += 12) g.lineTo(x, y - amp * (0.5 + 0.38 * noise(x / 250 + sd) + 0.16 * noise(x / 82 + sd * 2) + 0.05 * noise(x / 27))); g.lineTo(x0 + W + 20, y + 60); g.fill(); };
  const base = (g, x0, d) => {
    g.fillStyle = vgrad(g, 0, hz, d ? [[0, '#171c12'], [0.5, '#2c2718'], [0.72, '#62452a'], [0.88, '#b9783d'], [1, '#f0aa61']] : [[0, '#0a0e0b'], [0.6, '#172019'], [1, '#2a3020']]); g.fillRect(x0 - 5, 0, W + 10, hz + 5);
    if (d) sol.forEach(([x, y, k]) => { glow(g, x, y, 620, '#ff9a4a', 0.5 * k); g.fillStyle = rgba('#ffeec2', k); g.beginPath(); g.arc(x, y, 56, 0, TAU); g.fill(); glow(g, x, y, 190, '#ffe0a0', 0.6 * k); });
    serra(g, x0, hz, 104, 3.1, d ? '#79603a' : '#1a2217', d ? '#4b4229' : '#131910');
    g.fillStyle = vgrad(g, hz, hz + 420, d ? [[0, '#b07f4c'], [0.4, '#5f5639'], [1, '#232a1c']] : [[0, '#202b22'], [1, '#0a0f0b']]); g.fillRect(x0 - 5, hz, W + 10, H - hz);
    for (let i = 0; i < 20; i++) { const u = Math.pow(i / 20, 1.6), y = hz + 8 + u * 480; g.strokeStyle = d ? `rgba(255,226,170,${0.08 + u * 0.06})` : `rgba(214,224,180,${0.05 + u * 0.05})`; g.lineWidth = 1 + u * 2.4; g.beginPath(); for (let x = x0 - 40; x <= x0 + W + 40; x += 20) g.lineTo(x, y + (2 + u * 8) * Math.sin(x / (50 + u * 110) + i * 1.9)); g.stroke(); }
    if (d) sol.forEach(([sx, , k]) => { for (let i = 0; i < 46; i++) { const u = Math.pow(hash(i + 60), 1.5); g.fillStyle = `rgba(255,223,158,${0.5 * k * (1 - u * 0.6)})`; g.beginPath(); g.ellipse(sx + (hash(i) - 0.5) * (60 + u * 420), hz + 6 + u * 330, 12 + u * 70, 1.4 + u * 3, 0, 0, TAU); g.fill(); } });
    // areia
    const linha = () => { g.beginPath(); for (let x = x0 - 10; x <= x0 + W + 10; x += 10) g.lineTo(x, praia(x)); };
    linha(); g.lineTo(x0 + W + 10, H + 10); g.lineTo(x0 - 10, H + 10); g.fillStyle = vgrad(g, 900, H, d ? [[0, '#8a6c40'], [0.35, '#4c3f25'], [1, '#14150c']] : [[0, '#2f301f'], [0.4, '#1d1f15'], [1, '#0b0d07']]); g.fill();
    linha(); g.strokeStyle = d ? 'rgba(255,240,205,.5)' : 'rgba(214,224,180,.14)'; g.lineWidth = 4; g.stroke();
  };
  const fundo = (g, i) => {
    const x0 = i * W; g.save(); g.translate(-x0, 0); base(g, x0, 0);
    for (let k = 0; k < 130 * N; k++) { const x = hash(k) * W * N, y = hash(k + 500) * (hz - 90), a = (1 - em(dia, x) * 0.85) * (0.2 + 0.7 * hash(k + 77)); if (x < x0 || x > x0 + W) continue; g.globalAlpha = a; g.fillStyle = '#efe9cf'; g.beginPath(); g.arc(x, y, 0.9 + hash(k + 33) * 1.6, 0, TAU); g.fill(); } g.globalAlpha = 1;
    const c = canvas(W, H), q = c.getContext('2d'); q.translate(-x0, 0); base(q, x0, 1); q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(x0, 0, x0 + W, 0); for (let k = 0; k <= 16; k++) m.addColorStop(k / 16, `rgba(0,0,0,${em(dia, x0 + (k / 16) * W).toFixed(4)})`); q.fillStyle = m; q.fillRect(x0, 0, W, H); g.drawImage(c, x0, 0);
    for (let k = 0; k < 60 * N; k++) { const x = hash(k + 1) * W * N, y = praia(x) + 30 + hash(k + 2) * 420; if (x < x0 - 20 || x > x0 + W + 20 || y > H) continue; g.fillStyle = `rgba(0,0,0,${0.1 + 0.14 * hash(k)})`; g.beginPath(); g.ellipse(x, y, 3 + 8 * hash(k + 3), 2 + 2 * hash(k + 4), 0, 0, TAU); g.fill(); }
    g.restore();
  };
  // Fio de brasas: fagulhas levadas pelo vento que atravessam todos os cortes e puxam o dedo para o lado
  const fio = (g, i) => { if (!vento) return; g.save(); g.translate(-i * W, 0); g.globalCompositeOperation = 'lighter'; const n = 70 * N; for (let k = 0; k < n; k++) { const x = -30 + hash(k + 11) * (W * N + 60); if (x < i * W - 30 || x > (i + 1) * W + 30) continue; const e = hash(k + 5) + hash(k + 6) - 1, y = 1172 + 26 * Math.sin(x / 330) + e * 52, r = 1.4 + 3.4 * hash(k + 9) ** 2, a = vento * (1 - Math.abs(e)) * (0.35 + 0.6 * hash(k + 3)); glow(g, x, y, r * 6, C.or, 0.4 * a); g.strokeStyle = rgba(k % 3 ? C.or : C.hot, a); g.lineCap = 'round'; g.lineWidth = r; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * 3, y + 26 / 330 * Math.cos(x / 330) * r * 3); g.stroke(); } g.restore(); };
  return { fundo, fio, dia: (x) => em(dia, x), W, H };
};

// Muro do pátio com arcos (coordenadas da página). base = chão
export const muro = (alvo, x0, x1, topo, base, { cor = '#2d3324', some = 170 } = {}) => {
  const c = canvas(1080, 1350), g = c.getContext('2d');
  g.fillStyle = '#343b29'; for (let x = x0; x < x1 - 40; x += 92) g.fillRect(x, topo - 34, 56, 40); g.fillStyle = vgrad(g, topo, base, [[0, cor], [1, '#1a1e13']]); g.fillRect(x0, topo, x1 - x0, base - topo);
  g.strokeStyle = 'rgba(0,0,0,.24)'; g.lineWidth = 2.5; for (let y = topo + 46, r = 0; y < base; y += 46, r++) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); for (let x = x0 + (r % 2 ? 48 : 96); x < x1; x += 96) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(base, y + 46)); g.stroke(); } }
  const n = Math.max(1, Math.round((x1 - x0) / 310)), p = (x1 - x0) / n; g.fillStyle = '#0a0d07'; for (let i = 0; i < n; i++) { const w = p * 0.5, x = x0 + p * (i + 0.25), y = topo + (base - topo) * 0.42; g.beginPath(); g.moveTo(x, base); g.lineTo(x, y); g.arc(x + w / 2, y, w / 2, Math.PI, 0); g.lineTo(x + w, base); g.fill(); }
  // some no escuro perto das bordas da página: o panorama continua inteiro no corte
  const m = g.createLinearGradient(0, 0, 1080, 0); [[0, 0], [0.02, 0], [some / 1080, 1], [1 - some / 1080, 1], [0.98, 0], [1, 0]].forEach(([p, a]) => m.addColorStop(p, `rgba(0,0,0,${a})`)); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1350); alvo.drawImage(c, 0, 0);
};

// Sombra macia atrás de um rótulo que cai em lugar claro
export const sombra = (g, x, y, rx, ry, a = 0.6) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(10,13,7,${(a * (1 - smooth(i / 8))).toFixed(3)})`); g.fillStyle = q; g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); };

// Rede de pesca vazia
export const rede = (g, nx, ny, len = 200) => { g.save(); g.strokeStyle = 'rgba(214,220,180,.5)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 6; i++) { const u = i / 6; g.moveTo(nx + 6, ny - 40); g.quadraticCurveTo(nx + 30 + u * 50, ny + 40, nx - 40 + u * 170, ny + len); } for (let j = 1; j < 6; j++) { const v = j / 6; g.moveTo(nx + 6 - 46 * v, ny - 40 + (len + 40) * v); g.quadraticCurveTo(nx + 40, ny - 10 + (len + 60) * v, nx + 6 + 124 * v, ny - 40 + (len + 40) * v); } g.stroke(); g.restore(); };
