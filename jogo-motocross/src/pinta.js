/* Personalização do veículo: troca a cor de base em todas as peças que a usam, e aros e banco. Devolve uma ficha com chave própria; física e som não mudam. */
const num = h => typeof h === 'string' ? parseInt(h.replace('#', ''), 16) : h, rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => v / 255), hex = c => c.reduce((a, v) => a << 8 | Math.round(Math.min(1, Math.max(0, v)) * 255), 0);
const hsl = c => { const a = Math.max(...c), b = Math.min(...c), l = (a + b) / 2, d = a - b; if (d < 1e-4) return [0, 0, l]; const [r, g, z] = c, h = a === r ? ((g - z) / d + 6) % 6 : a === g ? (z - r) / d + 2 : (r - g) / d + 4; return [h / 6, d / (1 - Math.abs(2 * l - 1)), l]; };
const luz = c => .3 * c[0] + .59 * c[1] + .11 * c[2], FICA = new Set(['aro', 'banco', 'banco2', 'mola', 'corrente', 'coroa', 'cubo', 'placa', 'protetor']);
/* mesma família da cor de base: matiz parecido nas cores vivas, tom parecido nas neutras */
function parente(c, b) { const [h, s, l] = hsl(c), [H, S, L] = hsl(b), viva = S > .28 && L > .08 && L < .9; if (viva) { const d = Math.abs(h - H); return s > .25 && Math.min(d, 1 - d) < .055 && l > .1; } return Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) < .1; }
const memo = new Map();
export const chaveDe = f => f.chave ?? f.id;
export function personalizar(ficha, v = {}) {
  const ids = ['pintura', 'aros', 'banco'].map(k => v[k]?.id ?? '').join('.'); if (ids === '..') return ficha; const chave = ficha.id + ':' + ids; if (memo.has(chave)) return memo.get(chave);
  const V = { ...ficha.visual, cor: { ...ficha.visual.cor } }; if (v.pintura) {
    const base = rgb(num(V.cor.base)), nova = rgb(v.pintura.cor1), lb = Math.max(.06, luz(base)), troca = h => { const c = rgb(num(h)); if (!parente(c, base)) return h; const k = Math.min(1.5, Math.max(.45, luz(c) / lb)); return hex(nova.map(x => x * k)); };
    for (const k in V.cor) if (typeof V.cor[k] === 'number' && !FICA.has(k)) V.cor[k] = troca(V.cor[k]); if (typeof V.corTanque === 'number') V.corTanque = troca(V.corTanque);
    /* faixa ou letra que ficaria da mesma cor do fundo vira clara ou escura */
    const some = h => { const c = rgb(num(h)); return Math.hypot(c[0] - nova[0], c[1] - nova[1], c[2] - nova[2]) < .2 ? (luz(nova) > .45 ? 0x17181a : 0xf1f0ea) : h; }; if (V.pintura) V.pintura = V.pintura.map(p => { const o = { ...p }; if (p.cor !== undefined) { const t = troca(p.cor); o.cor = t === p.cor ? some(p.cor) : t; } if (p.contorno !== undefined) { const t = troca(p.contorno); o.contorno = t; if (num(o.contorno) === num(o.cor)) o.contorno = luz(rgb(num(o.cor))) > .45 ? 0x17181a : 0xf1f0ea; } return o; });
  }
  if (v.aros) { V.cor.aro = v.aros.cor1; if (V.aro && typeof V.aro === 'object') V.aro = { ...V.aro, cor: v.aros.cor1 }; } if (v.banco) { V.cor.banco = v.banco.cor1; if (V.cor.banco2) V.cor.banco2 = v.banco.cor1; }
  const f = Object.assign(Object.create(Object.getPrototypeOf(ficha)), ficha, { visual: V, chave }); memo.set(chave, f); return f;
}
