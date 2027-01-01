/* Ferramentas de modelagem: superfícies suaves descritas por poucas medidas. Cada vértice leva cor, acabamento
   (rugosidade, metal, quanto suja, tipo) e o osso que o move. É com isto que motos e piloto são construídos. */
import * as T from '../lib/three.js';
import { TAU } from './util.js';

const V = T.Vector3, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), sg = Math.sign;
/* curva suave que passa por uma lista de medidas; k de 0 a 1 */
export function trilho(est) { const n = est.length - 1; return k => { const f = Math.min(n - 1e-6, Math.max(0, k * n)), i = f | 0, t = f - i, A = est[Math.max(0, i - 1)], B = est[i], C = est[i + 1], D = est[Math.min(n, i + 2)]; return B.map((b, j) => cr(A[j], b, C[j], D[j], t)); }; }
/* tipo + 20 = peça que some na visão em primeira pessoa (a cabine desenha outra mais detalhada) */
export const TIPO = { liso: 0, folha: 1, luz: 2, tecido: 3, pneu: 4, corrente: 5, numero: 6, lente: 7, colmeia: 8, vidro: 16, led: 13, ledLuz: 14, tela: 15, luva: 17, baixa: 20 };

export class Malha {
  constructor(q = 1) { this.q = q; for (const k of 'pnucmoi') this[k] = []; this.tinta(0xffffff); this.osso = [0, 0, 0]; this.M = null; this.esp = false; this.par = o => o; this.plano = null; this.extra = 0; this.ret = null; }
  tinta(cor, rug = .5, metal = 0, suja = 1, tipo = 0) { this.cor = typeof cor === 'number' ? new T.Color(cor).toArray() : cor; this.mat = [rug, metal, suja, tipo]; return this; }
  em(a, b = a, w = 0) { this.osso = [a, b, w]; return this; }
  seg(n, min = 3) { return Math.max(min, Math.round(n * this.q)); }
  espelho(f) { this.esp = true; f(); this.esp = false; return this; }
  com(M, f) { const a = this.M; this.M = a ? a.clone().multiply(M) : M; f(); this.M = a; return this; }
  /* grava uma peça; no modo espelho grava também a do outro lado */
  poe(P, N, U, I, O, C) {
    const v = new V(), n = new V(), nm = this.M && new T.Matrix3().getNormalMatrix(this.M), L = this.plano, folha = this.mat[3] === TIPO.folha, R = this.ret;
    for (const s of this.esp === -1 ? [-1] : this.esp ? [1, -1] : [1]) {
      const b = this.p.length / 3; for (let k = 0; k < P.length / 3; k++) {
        v.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); n.set(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]); if (this.M) { v.applyMatrix4(this.M); n.applyMatrix3(nm).normalize(); } this.p.push(v.x, v.y, v.z * s); this.n.push(n.x, n.y, n.z * s);
        if (folha && L) { const lado = v.z * s >= 0 ? .5 : 0; this.u.push((v.x - L[0]) / (L[1] - L[0]), lado + .5 * Math.min(.998, Math.max(.002, (v.y - L[2]) / (L[3] - L[2])))); } else { const a = s < 0 && this.mat[3] !== TIPO.luva ? 1 - U[k * 2] : U[k * 2], b = U[k * 2 + 1]; R ? this.u.push(R[0] + a * (R[2] - R[0]), R[1] + b * (R[3] - R[1])) : this.u.push(a, b); }
        const o = O?.[k] ?? this.osso; this.o.push(s < 0 ? this.par(o[0]) : o[0], s < 0 ? this.par(o[1]) : o[1], o[2]); this.c.push(...(C?.[k] ?? this.cor)); this.m.push(this.mat[0], this.mat[1], this.mat[2], this.mat[3] + this.extra); }
      for (let k = 0; k < I.length; k += 3) s > 0 ? this.i.push(b + I[k], b + I[k + 1], b + I[k + 2]) : this.i.push(b + I[k], b + I[k + 2], b + I[k + 1]); }
    return this;
  }
  /* superfície paramétrica: f(u, v) dá o ponto. As normais saem da própria forma */
  grade(nu, nv, f, { fu = false, fv = false, vira = false, auto = false, osso = null, cor = null, uv = null } = {}) {
    const W = nu + 1, P = [], N = [], U = [], I = [], O = osso && [], C = cor && []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); P.push(p[0], p[1], p[2]); uv ? U.push(...uv(i / nu, j / nv)) : U.push(i / nu, j / nv); osso && O.push(osso(i / nu, j / nv, p)); cor && C.push(cor(i / nu, j / nv, p)); }
    const g = (i, j, c) => P[(j * W + i) * 3 + c], fraco = []; let soma = 0; const cen = []; if (auto) for (let j = 0; j <= nv; j++) { const c = [0, 0, 0]; for (let i = 0; i < nu; i++) for (let k = 0; k < 3; k++) c[k] += g(i, j, k) / nu; cen.push(c); }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = i ? i - 1 : fu ? nu - 1 : 0, b = i < nu ? i + 1 : fu ? 1 : nu, c = j ? j - 1 : fv ? nv - 1 : 0, d = j < nv ? j + 1 : fv ? 1 : nv, ux = g(b, j, 0) - g(a, j, 0), uy = g(b, j, 1) - g(a, j, 1), uz = g(b, j, 2) - g(a, j, 2), vx = g(i, d, 0) - g(i, c, 0), vy = g(i, d, 1) - g(i, c, 1), vz = g(i, d, 2) - g(i, c, 2); let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-10) { fraco.push([i, j]); N.push(0, 0, 0); continue; } x /= l; y /= l; z /= l; N.push(x, y, z); if (auto) soma += x * (g(i, j, 0) - cen[j][0]) + y * (g(i, j, 1) - cen[j][1]) + z * (g(i, j, 2) - cen[j][2]); }
    for (const [i, j] of fraco) { const jj = j ? j - 1 : j + 1, s = [0, 0, 0]; for (let k = 0; k <= nu; k++) for (let c = 0; c < 3; c++) s[c] += N[(jj * W + k) * 3 + c]; const l = Math.hypot(...s) || 1; for (let c = 0; c < 3; c++) N[(j * W + i) * 3 + c] = s[c] / l; }
    if (auto) vira = soma < 0; if (vira) for (let k = 0; k < N.length; k++) N[k] = -N[k];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; vira ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); } return this.poe(P, N, U, I, O, C);
  }
  leque(anel, centro, normal) { const P = [...centro], N = [...normal], U = [.5, .5], I = []; anel.forEach((p, i) => { P.push(...p); N.push(...normal); U.push(.5 + .5 * Math.cos(i / (anel.length - 1) * TAU), .5 + .5 * Math.sin(i / (anel.length - 1) * TAU)); if (i) I.push(0, i, i + 1); }); const a = new V(...anel[0]).sub(new V(...centro)), b = new V(...anel[1]).sub(new V(...centro)); if (a.cross(b).dot(new V(...normal)) < 0) for (let k = 0; k < I.length; k += 3) [I[k + 1], I[k + 2]] = [I[k + 2], I[k + 1]]; return this.poe(P, N, U, I); }
  /* corpo por seções ao longo do comprimento. Seção: [x, y de baixo, y de cima, meia largura, quadratura, largura de cima ÷ de baixo, z do centro, avanço do topo] */
  loft(est, { n = 18, m = 0, tampa = [1, 1] } = {}) {
    const c = trilho(est.map(e => [e[0], e[1], e[2], e[3], e[4] ?? 2.4, e[5] ?? 1, e[6] ?? 0, e[7] ?? 0])), f = (u, v) => { const [x, a, b, w, e, k, zc, dx] = c(v), t = u * TAU, S = Math.sin(t), Q = Math.cos(t), p = 2 / Math.max(1.4, e), y = sg(S) * Math.abs(S) ** p, z = sg(Q) * Math.abs(Q) ** p; return [x + dx * y * .5, (a + b) / 2 + (b - a) / 2 * y, zc + Math.max(.0005, w) * (1 + (k - 1) * y * .5) * z]; };
    const nu = this.seg(n, 6), nv = this.seg(m || (est.length - 1) * 4, est.length - 1); this.grade(nu, nv, f, { fu: true, auto: true }); const p = e => { const q = c(e); return [q[0], (q[1] + q[2]) / 2, q[6]]; }, anel = v => Array.from({ length: nu + 1 }, (_, i) => f(i / nu, v)), d = sg(est[est.length - 1][0] - est[0][0]) || 1; if (tampa[0]) this.leque(anel(0), p(0), [-d, 0, 0]); if (tampa[1]) this.leque(anel(1), p(1), [d, 0, 0]); return this;
  }
  /* chapa por pontos de controle: linhas de [x, y, z]. A superfície passa por todos eles. cu e cv = colunas e linhas que viram vinco; duro = facetas planas */
  pele(g, { n = 4, m = 4, cu = [], cv = [], duro = false, meio = false, osso = null } = {}) {
    const L = g.length - 1, K = g[0].length - 1, faixas = (c, N) => { const q = duro ? Array.from({ length: N + 1 }, (_, i) => i) : [0, ...c, N]; return q.slice(1).map((b, i) => [q[i], b]); };
    for (const [j0, j1] of faixas(cv, L)) for (const [i0, i1] of faixas(cu, K)) {
      const ex = (a, b) => a.map((v, c) => 2 * v - b[c]), col = (i, j) => { const r = g[j]; return i < i0 ? (meio ? [r[i0 + 1][0], r[i0 + 1][1], -r[i0 + 1][2]] : ex(r[i0], r[i0 + 1])) : i > i1 ? ex(r[i1], r[i1 - 1]) : r[i]; }, P = (i, j) => j < j0 ? ex(col(i, j0), col(i, j0 + 1)) : j > j1 ? ex(col(i, j1), col(i, j1 - 1)) : col(i, j);
      const f = (u, v) => { const a = i0 + u * (i1 - i0), b = j0 + v * (j1 - j0), i = Math.min(i1 - 1, a | 0), j = Math.min(j1 - 1, b | 0), s = a - i, t = b - j, l = k => { const A = P(i - 1, k), B = P(i, k), C = P(i + 1, k), D = P(i + 2, k); return B.map((_, c) => cr(A[c], B[c], C[c], D[c], s)); }, A = l(j - 1), B = l(j), C = l(j + 1), D = l(j + 2); return B.map((_, c) => cr(A[c], B[c], C[c], D[c], t)); };
      this.grade(this.seg((i1 - i0) * n, i1 - i0), this.seg((j1 - j0) * m, j1 - j0), f, { osso }); } return this;
  }
  /* tampa redonda de motor, com a borda chanfrada, encostada num dos lados */
  tampao(cx, cy, r, z0, z1, n = 26) { const c = Math.min(.012, r * .2); return this.torno(z1 > 0 ? [[r, z0], [r, z1 - c], [r - c, z1], [0, z1 + .002]] : [[0, z1 - .002], [r - c, z1], [r, z1 + c], [r, z0]], cx, cy, n); }
  /* amortecedor com mola entre dois pontos. oa e ob = ossos de cada ponta: a mola estica junto com a suspensão */
  mola(a, b, { r = .032, fio = .006, voltas = 7, de = .16, ate = .86, corpo = .02, haste = .011, cor = 0xd8d8d2, metal = .1, base = 0x26282b, oa = 0, ob = oa } = {}) {
    const A = new V(...a), B = new V(...b), d = B.clone().sub(A), t = d.clone().normalize(), u = new V(0, 0, 1).cross(t).normalize(), w = t.clone().cross(u), em = k => A.clone().addScaledVector(d, k).toArray(), O = (x, y) => k => [oa, ob, x + (y - x) * k], N = voltas * (this.q > .6 ? 9 : 5);
    this.tinta(0xb9bcc0, .25, .95).tubo([em(.45), em(1)], haste, 9, { reto: true, osso: O(.45, 1) }); this.tinta(base, .4, .5).tubo([em(0), em(.55)], corpo, 11, { reto: true, tampa: true, osso: O(0, .55) }); this.tubo([em(ate), em(ate + .035)], r * 1.02, 12, { reto: true, tampa: true, osso: O(ate, ate + .035) });
    this.tinta(cor, .4, metal); return this.tubo(Array.from({ length: N + 1 }, (_, i) => { const k = i / N, g = k * voltas * TAU; return A.clone().addScaledVector(d, de + (ate - de) * k).addScaledVector(u, Math.cos(g) * r).addScaledVector(w, Math.sin(g) * r).toArray(); }), fio, 6, { passos: N, osso: O(de, ate) });
  }
  /* chapa fina curva (para-lama, aba, defletor). Seção: [x, y do meio, meia largura, quanto as bordas caem, z do centro] */
  lamina(est, { n = 10, m = 0, p = 2.6, esp = .006 } = {}) { const c = trilho(est.map(e => [e[0], e[1], e[2], e[3] ?? 0, e[4] ?? 0])), f = d => (u, v) => { const [x, y, w, q, z] = c(v), s = u * 2 - 1; return [x, y - q * Math.abs(s) ** p - d, z + w * s]; }, nu = this.seg(n, 4), nv = this.seg(m || (est.length - 1) * 4, est.length - 1), d = est[est.length - 1][0] > est[0][0]; this.grade(nu, nv, f(0), { vira: !d ? false : false }); return this; }
  /* para-lama em calha: segue um caminho e dobra as bordas para o lado da roda. Seção: [x, y, meia largura, quanto a borda desce, z do centro] */
  calha(est, { n = 10, m = 0, p = 2.6, osso = null } = {}) {
    const c = trilho(est.map(e => [e[0], e[1], e[2], e[3] ?? 0, e[4] ?? 0])), S = est[est.length - 1][0] > est[0][0] ? 1 : -1, f = (u, v) => { const a = c(Math.max(0, v - .01)), b = c(Math.min(1, v + .01)), [x, y, w, q, z] = c(v), tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, s = u * 2 - 1, k = q * Math.abs(s) ** p * S; return [x + ty / l * k, y - tx / l * k, z + w * s]; };
    return this.grade(this.seg(n, 4), this.seg(m || (est.length - 1) * 4, est.length - 1), f, { osso });
  }
  /* tubo por uma lista de pontos; raio fixo ou função de k */
  tubo(pts, r, lados = 8, { passos = 0, reto = false, tampa = false, osso = null, chato = 1 } = {}) {
    const vs = pts.map(p => new V(...p)), R = typeof r === 'function' ? r : () => r, n = this.seg(lados, 3), m = reto ? pts.length - 1 : this.seg(passos || (pts.length - 1) * 5, pts.length - 1), c = reto ? { getPoint: k => { const f = Math.min(m - 1e-6, k * m), i = f | 0; return vs[i].clone().lerp(vs[i + 1], f - i); }, getTangent: k => { const i = Math.min(m - 1, Math.floor(k * m - 1e-6 < 0 ? 0 : k * m - 1e-6)); return vs[i + 1].clone().sub(vs[i]).normalize(); } } : new T.CatmullRomCurve3(vs, false, 'centripetal');
    const F = []; let N = null; for (let j = 0; j <= m; j++) { const k = j / m, p = c.getPoint(k), t = c.getTangent(k); if (!N) N = new V(Math.abs(t.y) > .9 ? 1 : 0, Math.abs(t.y) > .9 ? 0 : 1, 0); N.addScaledVector(t, -N.dot(t)).normalize(); F.push([p, N.clone(), t.clone().cross(N), t]); }
    const f = (u, v) => { const [p, a, b] = F[Math.round(v * m)], q = R(v), t = u * TAU, C = Math.cos(t) * q * chato, S = Math.sin(t) * q; return [p.x + a.x * C + b.x * S, p.y + a.y * C + b.y * S, p.z + a.z * C + b.z * S]; }; this.grade(n, m, f, { fu: true, auto: true, osso: osso && ((u, v) => osso(v)) });
    if (tampa) for (const e of [0, 1]) { const [p, , , t] = F[e * m]; this.leque(Array.from({ length: n + 1 }, (_, i) => f(i / n, e)), p.toArray(), t.clone().multiplyScalar(e ? 1 : -1).toArray()); } return this;
  }
  /* peça de torno em volta do eixo z, no centro (cx, cy). Perfil: [raio, z]; duro = quinas vivas */
  torno(perfil, cx = 0, cy = 0, n = 28, { duro = true, passos = 4, a0 = 0, a1 = TAU } = {}) { const nu = this.seg(n, 6), fu = a1 - a0 > 6.2; if (duro) { for (let k = 0; k < perfil.length - 1; k++) { const [r0, z0] = perfil[k], [r1, z1] = perfil[k + 1]; this.grade(nu, 1, (u, v) => { const t = a0 + (a1 - a0) * u, r = r0 + (r1 - r0) * v; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z0 + (z1 - z0) * v]; }, { fu }); } return this; } const c = trilho(perfil); return this.grade(nu, this.seg((perfil.length - 1) * passos, perfil.length - 1), (u, v) => { const t = a0 + (a1 - a0) * u, [r, z] = c(v); return [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z]; }, { fu }); }
  junta(g, M) { const h = M ? g.clone().applyMatrix4(M) : g, P = h.attributes.position.array, U = h.attributes.uv?.array ?? new Float32Array(P.length / 3 * 2), I = h.index ? h.index.array : Array.from({ length: P.length / 3 }, (_, i) => i); this.poe(P, h.attributes.normal.array, U, I); g.dispose(); if (M) h.dispose(); return this; }
  caixa(c, t, r = .01, rot = [0, 0, 0]) { const M = new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).setPosition(...c), k = Math.min(r, Math.min(...t) * .49); return this.junta(this.q > .3 && r ? new T.RoundedBoxGeometry(...t, this.q > .6 ? 2 : 1, k) : new T.BoxGeometry(...t), M); }
  bola(c, r, n = 14, e = [1, 1, 1]) { return this.grade(this.seg(n, 6), this.seg(n * .6, 4), (u, v) => { const a = u * TAU, b = v * Math.PI; return [c[0] + Math.sin(b) * Math.cos(a) * r * e[0], c[1] - Math.cos(b) * r * e[1], c[2] - Math.sin(b) * Math.sin(a) * r * e[2]]; }, { fu: true }); }
  /* chapa recortada (disco de freio, coroa, suporte) no plano xy */
  placa(contorno, furos, z, esp, chanfro = 0) { const s = new T.Shape(contorno.map(p => new T.Vector2(...p))); s.holes = (this.q > .5 ? furos : furos.slice(0, 1)).map(f => new T.Path(f.map(p => new T.Vector2(...p)))); return this.junta(new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: chanfro > 0 && this.q > .6, bevelSize: chanfro, bevelThickness: chanfro, bevelSegments: 1, curveSegments: 6 }), new T.Matrix4().makeTranslation(0, 0, z - esp / 2)); }
  parafusos(lista, z, r = .006, alt = .006) { if (this.q < .6) return this; for (const [x, y] of lista) this.torno(z > 0 ? [[r, z], [r, z + alt], [0, z + alt]] : [[0, z - alt], [r, z - alt], [r, z]], x, y, 6); return this; }
  geometria() { const g = new T.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(a, k)); A('position', new Float32Array(this.p), 3); A('normal', new Float32Array(this.n), 3); A('uv', new Float32Array(this.u), 2); A('color', new Float32Array(this.c), 3); A('aMat', new Float32Array(this.m), 4); A('aOsso', new Float32Array(this.o), 3); g.setIndex(new T.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g; }
}
export const circulo = (r, n = 24, cx = 0, cy = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const t = a0 + i / n * TAU; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
