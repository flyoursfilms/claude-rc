export const W = 1080, H = 1920;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (t, a, b) => lim((t - a) / (b - a));
export const mole = (k) => k * k * (3 - 2 * k), solta = (k) => 1 - (1 - k) ** 3, mix = (a, b, k) => a + (b - a) * k;
export const sorte = (s) => { let a = s >>> 0; return (p = 0, q = 1) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return p + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (q - p); }; };
