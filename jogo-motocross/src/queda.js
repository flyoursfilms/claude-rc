/* Queda: moto e piloto viram pontos ligados por hastes, que batem no chão, rolam e param. */
import * as T from '../lib/three.js';
import { OP } from './piloto3d.js';
import { limitar } from './util.js';
const V = T.Vector3;
class Corpo {
  constructor(pts, hastes, atrito) { this.p = pts; this.o = pts.map(p => p.clone()); this.h = hastes; this.atrito = atrito; }
  empurra(vx, vy, vz, dt) { this.p.forEach((p, i) => this.o[i].set(p.x - vx * dt, p.y - vy * dt, p.z - vz * dt)); }
  passo(dt, pista, folga) {
    const g = -9.81 * dt * dt; for (let i = 0; i < this.p.length; i++) { const p = this.p[i], o = this.o[i], x = p.x - o.x, y = p.y - o.y, z = p.z - o.z; o.copy(p); p.x += x * .998; p.y += y * .998 + g; p.z += z * .998; }
    for (let k = 0; k < 7; k++) { for (const [a, b, L, min] of this.h) { const A = this.p[a], B = this.p[b], dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, d = Math.hypot(dx, dy, dz) || 1e-5; if (min && d > L) continue; const f = (d - L) / d * .5; A.x += dx * f; A.y += dy * f; A.z += dz * f; B.x -= dx * f; B.y -= dy * f; B.z -= dz * f; }
      for (let i = 0; i < this.p.length; i++) { const p = this.p[i], h = pista.altura(p.x, p.z) + folga[i]; if (p.y < h) { const o = this.o[i], e = h - p.y; p.y = h; const vy = p.y - o.y; if (vy < 0) o.y = p.y + vy * .12; const a = k ? 0 : this.atrito * Math.min(1, .35 + e * 30); o.x += (p.x - o.x) * a; o.z += (p.z - o.z) * a; } } }
  }
}
export class Queda {
  constructor(m, modelo, dt = 1 / 60) {
    const C = modelo.C, J = modelo.J, q = v => v.clone().applyMatrix4(C), md = modelo.md, g = modelo.g, r = modelo.ficha; this.pista = m.pista; this.C0 = C.clone(); this.t = 0;
    /* moto: eixos, guidão, banco e pedaleiras */
    const L = [[md.lf, md.Rd, 0], [-md.lr, md.Rt, 0], [g.punho[0], g.punho[1], -.38], [g.punho[0], g.punho[1], .38], [-.35, g.assento[1] + .03, 0], [0, .3, -.24], [0, .3, .24]]; this.fm = [md.Rd - .02, md.Rt - .02, .05, .05, .06, .06, .06]; this.pneus = [[0, md.Rd - .02, .06], [1, md.Rt - .02, .07]]; /* deitado, o pneu apoia pela lateral: índice, raio e meia largura */
    if (md.quadri) { this.fm[0] = this.fm[1] = .1; this.pneus = []; for (const [x, R, z, w] of [[md.lf, md.Rd, md.zD, .11], [-md.lr, md.Rt, md.zT, .12]]) for (const l of [-1, 1]) { this.pneus.push([L.length, R - .02, w]); L.push([x, R, z * l]); this.fm.push(R - .02); } }
    this.L = L.map(a => new V(...a)); const P = this.L.map(q), h = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) h.push([i, j, P[i].distanceTo(P[j])]); this.moto = new Corpo(P, h, .1);
    const giro = m.caida?.motivo?.includes('empinou') ? -2.2 : m.caida?.motivo?.includes('frente') ? 4.2 : 1.6, lado = Math.sign(m.rol || (m.x * 7.3 % 1) - .5) || 1; this.moto.empurra(m.vx, m.vy * .4 + 1, m.vz, dt); const cx = Math.cos(m.rumo), cz = -Math.sin(m.rumo); P.forEach((p, i) => { const a = this.L[i], y = a.y - .6; this.moto.o[i].x -= (y * giro * cx + 0) * dt; this.moto.o[i].z -= y * giro * cz * dt; this.moto.o[i].y += a.x * giro * .5 * dt; const s = y * (m.caida?.motivo?.includes('de lado') ? 3.4 : 2.6) * lado * dt; this.moto.o[i].x -= -cz * s; this.moto.o[i].z -= cx * s; });
    /* piloto: 15 juntas */
    const N = this.N = ['P', 'S', 'H', 'oE', 'cE', 'pE', 'oD', 'cD', 'pD', 'qE', 'jE', 'tE', 'qD', 'jD', 'tD'], p = N.map(n => q(J[n])), id = Object.fromEntries(N.map((n, i) => [n, i])), li = (a, b, k = 0) => [id[a], id[b], p[id[a]].distanceTo(p[id[b]]) * (k || 1), k]; this.id = id;
    const H = [li('P', 'S'), li('S', 'H'), li('S', 'oE'), li('S', 'oD'), li('oE', 'oD'), li('oE', 'cE'), li('cE', 'pE'), li('oD', 'cD'), li('cD', 'pD'), li('P', 'qE'), li('P', 'qD'), li('qE', 'qD'), li('qE', 'jE'), li('jE', 'tE'), li('qD', 'jD'), li('jD', 'tD'), li('oE', 'qE'), li('oD', 'qD'), li('oE', 'qD'), li('oD', 'qE'), li('H', 'oE'), li('H', 'oD'), li('S', 'qE'), li('S', 'qD'), li('P', 'oE'), li('P', 'oD')]; for (const [a, b, d] of [['H', 'P', .55], ['oE', 'pE', .24], ['oD', 'pD', .24], ['qE', 'tE', .42], ['qD', 'tD', .42], ['jE', 'jD', .2], ['tE', 'tD', .2], ['jE', 'S', .42], ['jD', 'S', .42], ['pE', 'H', .24], ['pD', 'H', .24]]) H.push([id[a], id[b], d, 1]);
    this.pil = new Corpo(p, H, .16); this.fp = N.map(n => ({ P: .13, S: .13, H: .14, oE: .08, oD: .08, qE: .1, qD: .1, jE: .07, jD: .07, tE: .09, tD: .09 })[n] ?? .05); const f = giro > 3 ? 1.35 : .9; this.pil.empurra(m.vx * f, Math.max(1.4, m.vy * .5 + 2.2), m.vz * f, dt); p.forEach((a, i) => { const y = a.y - p[0].y; this.pil.o[i].x -= y * 3.2 * cx * dt; this.pil.o[i].z -= y * 3.2 * cz * dt; });
    this.M = C.clone(); this.b = [...Array(24)].map(() => new T.Matrix4()); this.J0 = J; this.quadros(); m.caida.M = this.M; m.boneco = this.b;
  }
  passo(dt) { this.t += dt; if (this.t > 5) return; const s = 2, a = Math.min(1, Math.abs(this.M.elements[9])), b = Math.sqrt(1 - a * a); for (const [i, R, w] of this.pneus) this.fm[i] = R * b + w * a; for (let i = 0; i < s; i++) { this.moto.passo(dt / s, this.pista, this.fm); this.pil.passo(dt / s, this.pista, this.fp); } this.ajusta ??= (() => { for (const c of [this.moto, this.pil]) c.p.forEach((p, i) => c.o[i].lerp(p, .5)); return 1; })(); this.quadros(); }
  base(o, x, y, M) { const X = x.normalize(), Z = X.clone().cross(y).normalize(); if (Z.lengthSq() < .1) Z.set(0, 0, 1); const Y = Z.clone().cross(X); return M.makeBasis(X, Y, Z).setPosition(o); }
  quadros() {
    const p = this.moto.p, X = p[0].clone().sub(p[1]), up = p[2].clone().add(p[3]).multiplyScalar(.5).sub(p[1].clone().lerp(p[0], .5)), M = this.base(new V(), X, up, this.M), c = new V(), l = new V(); for (let i = 0; i < p.length; i++) { c.add(p[i]); l.add(this.L[i]); } c.divideScalar(p.length); l.divideScalar(p.length).applyMatrix4(M); M.setPosition(c.sub(l));
    const q = this.pil.p, k = this.id, g = n => q[k[n]], b = this.b, d = (a, e) => g(e).clone().sub(g(a)), lado = d('oE', 'oD').normalize(), eixo = d('P', 'S').normalize(), fr = eixo.clone().cross(lado).normalize().negate(); if (fr.lengthSq() < .1) fr.set(1, 0, 0);
    const Cc = g('P').clone().lerp(g('S'), .46).addScaledVector(fr, -.05); this.base(g('P'), Cc.clone().sub(g('P')), fr, b[OP.pelve]); this.base(Cc, eixo.clone(), fr, b[OP.tronco]); this.base(Cc, g('S').clone().sub(Cc), fr, b[OP.peito]); const cab = d('S', 'H').normalize(); this.base(g('H'), fr.clone().addScaledVector(cab, -.1), cab, b[OP.cabeca]);
    for (const [s, o, c2, pu, qu, j, t, B, A, Mo, Co, Ca, Bo] of [[-1, 'oE', 'cE', 'pE', 'qE', 'jE', 'tE', OP.bracoE, OP.anteE, OP.maoE, OP.coxaE, OP.canelaE, OP.boteE], [1, 'oD', 'cD', 'pD', 'qD', 'jD', 'tD', OP.bracoD, OP.anteD, OP.maoD, OP.coxaD, OP.canelaD, OP.boteD]]) {
      const la = lado.clone().multiplyScalar(s * .3).add(eixo); this.base(g(o), d(o, c2), la, b[B]); this.base(g(c2), d(c2, pu), la, b[A]); const an = d(c2, pu).normalize(); this.base(g(pu).clone().addScaledVector(an, .07), an.clone(), la, b[Mo]); this.base(g(qu), d(qu, j), fr, b[Co]); this.base(g(j), d(j, t), fr, b[Ca]); const ca = d(j, t).normalize(); this.base(g(t), fr.clone().addScaledVector(ca, .25), ca.clone().negate(), b[Bo]); }
  }
  get centro() { return this.pil.p[0]; }
}
