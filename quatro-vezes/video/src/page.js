import { W, H, canvas } from './base.js';
import video from './video.js';
window.boot = async () => { await Promise.all([...document.fonts].map((f) => f.load())); window.g = document.getElementById('c').getContext('2d'); return { dur: video.dur }; };
window.sheet = async (ts, cols, sc) => { const o = canvas(cols * W * sc, Math.ceil(ts.length / cols) * H * sc), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; let i = 0; for (const t of ts) { await video.prep(t); video.draw(g, t); q.drawImage(g.canvas, (i % cols) * W * sc, Math.floor(i / cols) * H * sc, W * sc, H * sc); q.fillStyle = '#fff'; q.font = '20px sans-serif'; q.fillText(t.toFixed(2), (i % cols) * W * sc + 8, Math.floor(i / cols) * H * sc + 24); i++; } return o.toDataURL('image/jpeg', 0.9); };
window.frame = async (t, q = 0.95) => { await video.prep(t); video.draw(g, t); return g.canvas.toDataURL('image/jpeg', q); };
window.capa = async (n) => { await video.capas[n](g); return g.canvas.toDataURL('image/png'); };
// dados para a validação automática
window.info = () => ({ dur: video.dur, fim: video.fimFalas, falas: video.PHR.map((p) => ({ t0: p.t0, t1: p.t1, ref: p.ref, texto: p.words.map((w) => w.w).join(' '), destaques: p.words.filter((w) => w.hi).length })), blocos: video.PHR.map((b) => ({ t0: b.t0, n: b.words.length, texto: b.words.map((w) => w.w).join(' ') })), cenas: video.cenas.map((c) => c.t) });
