/* Plantas das trilhas, feitas por conta na carga (nada para baixar além da foto dos ramos): pinheiro alto de tronco limpo, árvore de mata,
   samambaia, folhagem larga, raiz que cruza o caminho, tronco caído e toco. Cada uma sai em duas malhas: perto e média distância. */
import * as T from '../lib/three.js';
import { sorteio, TAU } from './util.js';

const V = (x, y, z) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0);
export class Malha {
  constructor(folha) { this.folha = folha; this.p = []; this.n = []; this.u = []; this.ix = []; }
  /* tubo que segue pontos {c: centro, r: raio}; casca com a foto dando a volta */
  tubo(P, R, voltas = 1.5, vPorM = .8) {
    const b0 = this.p.length / 3; let ac = 0, lado = null; P.forEach((q, i) => { const d = V(0, 0, 0).subVectors(P[Math.min(P.length - 1, i + 1)].c, P[Math.max(0, i - 1)].c).normalize(); lado ??= Math.abs(d.y) > .8 ? V(1, 0, 0) : V(0, 1, 0); lado.addScaledVector(d, -lado.dot(d)).normalize(); const outro = V(0, 0, 0).crossVectors(d, lado); if (i) ac += q.c.distanceTo(P[i - 1].c); for (let k = 0; k <= R; k++) { const a = k / R * TAU, x = Math.cos(a), y = Math.sin(a), nx = lado.x * x + outro.x * y, ny = lado.y * x + outro.y * y, nz = lado.z * x + outro.z * y, r = q.r * (q.f ? q.f(a) : 1); this.p.push(q.c.x + nx * r, q.c.y + ny * r, q.c.z + nz * r); this.n.push(nx, ny, nz); this.u.push(k / R * voltas, ac * vPorM); } });
    for (let j = 0; j < P.length - 1; j++) for (let k = 0; k < R; k++) { const a = b0 + j * (R + 1) + k, b = a + R + 1; this.ix.push(a, a + 1, b, b, a + 1, b + 1); } return this;
  }
  /* tampa do corte de um tronco */
  tampa(c, dir, r, R) { const d = dir.clone().normalize(), l = Math.abs(d.y) > .8 ? V(1, 0, 0) : V(0, 1, 0), b = this.p.length / 3; l.addScaledVector(d, -l.dot(d)).normalize(); const o = V(0, 0, 0).crossVectors(d, l); this.p.push(c.x, c.y, c.z); this.n.push(d.x, d.y, d.z); this.u.push(.1, .1); for (let k = 0; k <= R; k++) { const a = k / R * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r; this.p.push(c.x + l.x * x + o.x * y, c.y + l.y * x + o.y * y, c.z + l.z * x + o.z * y); this.n.push(d.x, d.y, d.z); this.u.push(.1 + .06 * Math.cos(a), .1 + .06 * Math.sin(a)); if (k < R) this.ix.push(b, b + 1 + k, b + 2 + k); } return this; }
  /* folha ou ramo: tira de seg pedaços que nasce em c, segue dir e cai com o peso; col = coluna na foto (0 pinheiro, 1 samambaia, 2 folha larga, 3 seco) */
  tira(c, dir, lado, comp, larg, seg, cai, col, dobra = 0) {
    const b = this.p.length / 3, p = c.clone(), d = dir.clone().normalize(), l = lado.clone().normalize(), n = V(0, 0, 0), m = dobra ? 3 : 2; for (let j = 0; j <= seg; j++) { n.crossVectors(l, d).normalize(); if (n.y < 0 && !this.livre) n.negate(); for (let s = 0; s < m; s++) { const k = s / (m - 1) * 2 - 1, q = dobra * Math.abs(k); this.p.push(p.x + l.x * k * larg - n.x * q * larg, p.y + l.y * k * larg - n.y * q * larg, p.z + l.z * k * larg - n.z * q * larg); this.n.push(n.x + l.x * k * .35, n.y + l.y * k * .35, n.z + l.z * k * .35); this.u.push((col + .02 + .96 * (k * .5 + .5)) / 4, .012 + .976 * j / seg); } p.addScaledVector(d, comp / seg); d.y -= cai / seg; d.normalize(); }
    for (let j = 0; j < seg; j++) for (let s = 0; s < m - 1; s++) { const a = b + j * m + s; this.ix.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); } return this;
  }
  fim() { if (!this.ix.length) return null; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setIndex(this.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(this.ix, 1) : new T.Uint16BufferAttribute(this.ix, 1)); return g; }
}

/* pinheiro de reflorestamento: fuste reto e limpo, galhos secos embaixo, copa só no alto */
function pinheiro(H, sem, l, copa = .6, abre = 1) {
  const s = sorteio(sem), casca = new Malha(), folha = new Malha(true), S = l ? 5 : 11, R = l ? 5 : 9, r0 = H * .0098, tx = s(-.012, .012), tz = s(-.012, .012), eixo = k => V((tx * k + .006 * Math.sin(k * 7 + sem)) * H, k * H, (tz * k + .006 * Math.cos(k * 6 + sem)) * H), raio = k => r0 * (1.02 - .86 * k ** 1.15 + .55 * Math.exp(-k * 34)); folha.livre = true;
  casca.tubo([...Array(S + 1).keys()].map(i => { const k = l ? i / S : (i / S) ** 1.35; return { c: eixo(k), r: raio(k), f: k < .04 && !l ? a => 1 + .16 * Math.sin(a * 5 + sem) : null }; }), R, 2, .55);
  const secos = l ? 4 : 11; for (let i = 0; i < secos; i++) { const k = .2 + (copa - .2) * (i + s()) / secos, a = i * 2.4 + s() * 1.2, d = V(Math.cos(a), s(-.25, .2), Math.sin(a)).normalize(), c = eixo(k), L = .5 + 1.5 * s(); if (!l) casca.tubo([{ c, r: .03 }, { c: c.clone().addScaledVector(d, L * .5).add(V(0, -.04, 0)), r: .019 }, { c: c.clone().addScaledVector(d, L).add(V(0, -.14, 0)), r: .006 }], 3, .5, .8); if (i % 2 === 0 || l) folha.tira(c, d, V(-d.z, s(-.4, .4), d.x), L * 1.5, L * .5, 1, .1, 3); }
  const n = l ? 13 : 30; for (let i = 0; i < n; i++) { // galhos vivos em andares, mais curtos no alto
    const u = (i + .4 * s()) / n, k = copa + (1 - copa) * u, a = i * 2.39996 + s() * .5, L = H * .152 * abre * (1 - u) ** .62 * (.72 + .5 * s()) + H * .02, sobe = -.1 + .75 * u + s(-.1, .16), d = V(Math.cos(a), sobe, Math.sin(a)).normalize(), c = eixo(Math.min(.995, k)); if (!l) casca.tubo([{ c, r: .05 * (1 - u * .6) }, { c: c.clone().addScaledVector(d, L * .55), r: .028 * (1 - u * .5) }, { c: c.clone().addScaledVector(d, L * .95).add(V(0, .06, 0)), r: .01 }], 3, .5, .8);
    const q = l ? 2 : 4; for (let j = 0; j < q; j++) { const v = l ? .22 + .3 * j : .16 + .24 * j, o = c.clone().addScaledVector(d, L * v), g = s(-.75, .75) * (1 - v * .4), dd = V(d.x * Math.cos(g) - d.z * Math.sin(g), d.y + s(-.05, .3), d.z * Math.cos(g) + d.x * Math.sin(g)), W = L * (l ? .62 : .46) * (.8 + .4 * s()); folha.tira(o, dd, V(-dd.z, s(-.9, .9), dd.x), W * 1.75, W * .88, 1, .06, 0); }
  }
  folha.tira(eixo(.94), CIMA, V(1, 0, 0), H * .085, H * .034, 1, 0, 0).tira(eixo(.94), CIMA, V(0, 0, 1), H * .085, H * .034, 1, 0, 0); return { casca: casca.fim(), folha: folha.fim() };
}
/* frandes em arco saindo de uma touceira baixa */
function touceira({ n, comp, larg, ergue, cai, col, dobra, talo = 0 }, sem, l) {
  const s = sorteio(sem), f = new Malha(true), q = l ? Math.ceil(n * .62) : n; for (let i = 0; i < q; i++) { const a = i * 2.39996 + s() * .5, e = ergue * (.62 + .6 * s()) * (1.25 - .5 * i / q), d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), L = comp * (.72 + .45 * s()), t = s(-.35, .35); f.tira(V(Math.cos(a) * .03, talo * s(.6, 1.1), Math.sin(a) * .03), d, V(-Math.sin(a), t * .5, Math.cos(a)), L, larg * L * (l ? 1.25 : 1), l ? 2 : 4, cai * (.8 + .5 * s()), col, l ? 0 : dobra); } return { casca: null, folha: f.fim() };
}
/* raiz: sai do chão de um lado, cruza torta e some do outro. Deitada no eixo z, comprimento 4 m */
function raiz(sem, l) { const s = sorteio(sem), c = new Malha(), n = l ? 6 : 13, fios = l ? 1 : 2; for (let k = 0; k < fios; k++) { const o = s(-.12, .12) + k * .22, f1 = s() * 6, f2 = s() * 6, r = (k ? .024 : .044) * s(.85, 1.2); c.tubo([...Array(n + 1).keys()].map(i => { const u = i / n * 2 - 1; return { c: V(o + .13 * Math.sin(u * 3.1 + f1) + .05 * Math.sin(u * 8 + f2), .012 - .075 * u ** 6 - (k ? .012 : 0) + .012 * Math.sin(u * 9 + f2), u * 2.1), r: r * (1.15 - .5 * Math.abs(u + .3)) }; }), l ? 4 : 6, 1, 1.1); } return { casca: c.fim(), folha: null }; }
/* tronco caído, deitado no eixo z, com cotos de galho */
function caido(sem, l, comp = 6, r = .19) { const s = sorteio(sem), c = new Malha(), n = l ? 3 : 7, R = l ? 6 : 10, P = [...Array(n + 1).keys()].map(i => { const u = i / n * 2 - 1; return { c: V(.09 * Math.sin(u * 2 + sem), r * .72 + .03 * u, u * comp / 2), r: r * (1.12 - .24 * (u * .5 + .5)) * (1 + .05 * Math.sin(u * 9)) }; }); c.tubo(P, R, 2, .55).tampa(P[0].c, V(0, 0, -1), P[0].r, R).tampa(P[n].c, V(0, 0, 1), P[n].r, R); if (!l) for (let i = 0; i < 5; i++) { const u = s(-.8, .8), a = s(.2, 2.9), o = V(0, r * .72, u * comp / 2), d = V(Math.cos(a), Math.sin(a), s(-.3, .6)).normalize(), L = r + .1 + .4 * s(); c.tubo([{ c: o, r: .05 }, { c: o.clone().addScaledVector(d, L), r: .03 }], 5, .6, .8).tampa(o.clone().addScaledVector(d, L), d, .03, 5); } return { casca: c.fim(), folha: null }; }
function toco(sem, l) { const c = new Malha(), R = l ? 7 : 12, f = a => 1 + .13 * Math.sin(a * 5 + sem) + .07 * Math.sin(a * 3), P = [[-.12, .34], [.03, .27], [.16, .21], [.4, .19]].map(([y, r]) => ({ c: V(.02 * y, y, 0), r, f: y < .1 ? f : null })); c.tubo(P, R, 2, .8).tampa(P[3].c, CIMA, .19, R); return { casca: c.fim(), folha: null }; }

/* nome, altura, raio, malha de perto e de longe; mapa = foto das folhas (a dos ramos, criada em ramos.webp) */
export function plantasDaTrilha(ramos) {
  const doisLods = f => [0, 1].map(f), P = (nome, altura, raio, f, op = {}) => { const malhas = doisLods(f); return { nome, altura, raio, malhas, mapa: ramos, sombra: { casca: malhas[1].casca, folha: malhas[1].folha }, ...op }; };
  return [
    P('pinheiro', 21, 3.1, l => pinheiro(21, 5, l), { tronco: .23 }), P('pinheirofino', 16, 2, l => pinheiro(16, 12, l, .66, .85), { tronco: .17 }), P('pinheironovo', 5.2, 1.5, l => pinheiro(5.2, 8, l, .2, 1.7), { tronco: .09 }),
    P('samambaia', .78, .92, l => touceira({ n: 12, comp: 1.02, larg: .2, ergue: 1.02, cai: 1.5, col: 1, dobra: .28 }, 21, l), { rasteira: 1 }),
    P('folhagem', 1.05, .95, l => touceira({ n: 13, comp: .74, larg: .36, ergue: 1.05, cai: 1.15, col: 2, dobra: .3, talo: .3 }, 34, l), { rasteira: 1 }),
    P('raiz', .1, 2.1, l => raiz(41, l), { deitada: 1 }), P('caido', .45, 3.05, l => caido(52, l), { deitada: 1 }), P('troncao', .72, 4.1, l => caido(57, l, 8, .33), { deitada: 1 }), P('toco', .42, .34, l => toco(63, l), { deitada: 1 }),
  ];
}
