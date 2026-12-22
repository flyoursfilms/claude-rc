import * as A from './styleA.js';
import * as B from './styleB.js';
import * as C from './styleC.js';
import { W, H, canvas } from './core.js';
const S = { A, B, C, K: A }; let ready = {};
window.boot = async (k) => { await Promise.all([...document.fonts].map((f) => f.load())); if (!ready[k]) { await S[k].init(); ready[k] = 1; } const c = document.getElementById('c'); window.g = c.getContext('2d', { willReadFrequently: false }); };
window.sheet = (k, ts, cols, sc) => { const o = canvas(cols * W * sc, Math.ceil(ts.length / cols) * H * sc), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; ts.forEach((t, i) => { S[k].draw(g, t); q.drawImage(g.canvas, (i % cols) * W * sc, Math.floor(i / cols) * H * sc, W * sc, H * sc); }); return o.toDataURL('image/jpeg', 0.9); };
window.frame = (k, t, q = 0.95) => { S[k].draw(g, t); return g.canvas.toDataURL('image/jpeg', q); };
import './arte.js';
