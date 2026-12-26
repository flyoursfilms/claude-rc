// Livrinho animado do guia: capa em canvas e giro em falso 3D. Serve para qualquer vídeo 2D ou 3D (desenha por cima).
// A capa é tipográfica (sem personagem). Precisa da fonte "DM Serif Display" no index.html do vídeo.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), inv = (t, a, b) => cl((t - a) / (b - a)), mola = (x) => { const s = 1.5, u = x - 1; return x <= 0 ? 0 : 1 + (s + 1) * u ** 3 + s * u * u; }, suave = (x) => x * x * (3 - 2 * x), h = (n) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
const CW = 400, CH = 625; let CAPA;
const capa = () => {
  if (CAPA) return CAPA; const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'); g.fillStyle = '#ece4d2'; g.fillRect(0, 0, CW, CH);
  g.save(); g.translate(CW * 0.5, 455); g.rotate(-0.42); for (let i = 0; i < 46; i++) { const y = -120 + i * 5.4, a = -330 - 50 * h(i), b = 330 + 50 * h(i + 60); g.fillStyle = i % 9 === 8 ? '#2b4438' : '#1b3026'; g.fillRect(a, y, b - a, 6.6); } g.restore();
  g.fillStyle = '#f4eddd'; [[-13, -112, 26, 236], [-76, -52, 152, 25]].forEach(([x, y, w, k]) => { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(CW / 2 + x + (w * i) / 12, 455 + y + 4 * h(i + w)); for (let i = 12; i >= 0; i--) g.lineTo(CW / 2 + x + (w * i) / 12, 455 + y + k - 4 * h(i + k)); g.fill(); });
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#14231b'; g.font = '62px "DM Serif Display"'; ['O Guia Para', 'se tornar uma'].forEach((l, i) => g.fillText(l, CW / 2, 78 + i * 62, CW - 40)); g.fillStyle = '#ab6f1a'; g.font = '72px "DM Serif Display"'; g.fillText('Pessoa', CW / 2, 208, CW - 40); g.fillText('Melhor.', CW / 2, 274, CW - 40);
  const q = g.createLinearGradient(0, 0, 40, 0); q.addColorStop(0, 'rgba(0,0,0,.28)'); q.addColorStop(0.35, 'rgba(255,255,255,.2)'); q.addColorStop(0.6, 'rgba(0,0,0,.16)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 40, CH); return (CAPA = c);
};
// livro em pé com altura A, centro em x,y e giro em radianos
export const livro = (g, x, y, A, giro, inclina = 0) => {
  if (A < 2) return;
  const c = capa(), W = (A * CW) / CH, E = W * 0.15, N = 40, D = W * 5, proj = (u, z) => { const X = u * Math.cos(giro) + z * Math.sin(giro), Z = -u * Math.sin(giro) + z * Math.cos(giro), k = D / (D - Z); return [X * k, k]; }; g.save(); g.translate(x, y); g.rotate(inclina);
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = A * 0.09; g.shadowOffsetY = A * 0.04; const [l] = proj(-W / 2, E / 2), [r] = proj(W / 2, E / 2); g.fillStyle = '#14231b'; g.fillRect(l, -A / 2, r - l, A); g.restore();
  const lado = (u, cor, miolo) => { const [a, ka] = proj(u, E / 2), [b, kb] = proj(u, -E / 2), quad = (f, z0, z1, k) => { const m = (p, q, s) => p + (q - p) * s; g.fillStyle = f; g.beginPath(); g.moveTo(m(a, b, z0), -A / 2 * m(ka, kb, z0) * k); g.lineTo(m(a, b, z1), -A / 2 * m(ka, kb, z1) * k); g.lineTo(m(a, b, z1), A / 2 * m(ka, kb, z1) * k); g.lineTo(m(a, b, z0), A / 2 * m(ka, kb, z0) * k); g.fill(); }; quad(cor, 0, 1, 1); if (miolo) { quad('#f3ead0', 0.12, 0.88, 0.97); [0.3, 0.5, 0.7].forEach((z) => quad('#cdbf9c', z, z + 0.05, 0.97)); } };
  if (giro > 0) lado(-W / 2, '#22392d', 0); else lado(W / 2, '#14231b', 1);
  for (let i = 0; i < N; i++) { const [a, k] = proj(-W / 2 + (W * i) / N, E / 2), [b] = proj(-W / 2 + (W * (i + 1)) / N, E / 2); g.drawImage(c, (CW * i) / N, 0, CW / N, CH, a, (-A / 2) * k, b - a + 0.7, A * k); }
  const [L, kl] = proj(-W / 2, E / 2), [R, kr] = proj(W / 2, E / 2); g.beginPath(); g.moveTo(L, (-A / 2) * kl); g.lineTo(R, (-A / 2) * kr); g.lineTo(R, (A / 2) * kr); g.lineTo(L, (A / 2) * kl); g.clip(); const b = L + (R - L) * (0.5 + 0.9 * Math.sin(giro * 2.2)), q = g.createLinearGradient(b - W * 0.4, 0, b + W * 0.4, A * 0.2); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,240,205,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(L, -A, R - L, 2 * A); g.restore();
};
// comportamento padrão: entra em `entra`, fica pequeno no canto balançando e, em `fala` = [início, fim], cresce até `foco` com o aviso
export const guiaNaTela = (g, t, { entra = 9.6, sai = 81.3, canto = [986, 262, 176], foco = [842, 640, 430], fala = null, aviso = 'guia na bio' } = {}) => {
  if (t < entra || t > sai) return; const p = mola(inv(t, entra, entra + 0.5)) * (1 - suave(inv(t, sai - 0.25, sai))), f = fala ? suave(inv(t, fala[0], fala[0] + 0.55)) * (1 - suave(inv(t, fala[1] - 0.45, fala[1]))) : 0, m = (i) => canto[i] + (foco[i] - canto[i]) * f, volta = 1 - (1 - inv(t, entra, entra + 0.9)) ** 3;
  const ciclo = (t - entra) % 7, salto = (1 - f) * Math.sin(Math.PI * inv(ciclo, 6.2, 6.8)); if (f > 0) { const q = g.createRadialGradient(m(0), m(1), 0, m(0), m(1), m(2)); q.addColorStop(0, `rgba(255,196,107,${0.5 * f})`); q.addColorStop(1, 'rgba(255,196,107,0)'); g.fillStyle = q; g.fillRect(m(0) - m(2), m(1) - m(2), 2 * m(2), 2 * m(2)); }
  livro(g, m(0), m(1) + 5 * Math.sin(t * 2) - 12 * salto, m(2) * p, 0.42 * Math.sin(t * 1.3) - (1 - volta) * 1.3, 0.045 * Math.sin(t * 1.7) + 0.09 * salto * Math.sin(t * 24));
  if (f > 0.5) { const k = mola(inv(t, fala[0] + 0.45, fala[0] + 0.8)) * inv(f, 0.5, 0.8); g.save(); g.translate(m(0), m(1) + m(2) / 2 + 52); g.scale(k, k); g.font = '900 46px "Inter Tight"'; const w = g.measureText(aviso).width + 60; g.fillStyle = '#d8ff00'; g.beginPath(); g.roundRect(-w / 2, -40, w, 80, 40); g.fill(); g.fillStyle = '#10140b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(aviso, 0, 3); g.restore(); }
};
