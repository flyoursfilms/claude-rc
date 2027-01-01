/* Plantas dos mundos novos: sequoia gigante, abeto coberto de neve, árvore redonda do vale e canteiros de flores.
   Tudo sai de contas na carga; só as fotos da casca e das flores são baixadas. */
import * as T from '../lib/three.js';
import { sorteio, TAU } from './util.js';
import { Malha } from './plantas.js';

const V = (x, y, z) => new T.Vector3(x, y, z), CIMA = V(0, 1, 0);

/* sequoia: fuste de quase dois metros de raio, pé alargado em gomos, limpo até o meio, copa em nuvens */
function sequoia(H, r0, sem, l) {
  const s = sorteio(sem), casca = new Malha(), folha = new Malha(true), S = l ? 7 : 16, R = l ? 9 : 22, tx = s(-.01, .01), tz = s(-.01, .01); folha.livre = true;
  const eixo = k => V((tx * k + .004 * Math.sin(k * 6 + sem)) * H, k * H - .5 * (1 - k), (tz * k + .004 * Math.cos(k * 5 + sem)) * H), raio = k => r0 * (.86 * (1 - k) ** .8 + .05 + .62 * Math.exp(-k * 30));
  casca.tubo([...Array(S + 1).keys()].map(i => { const k = (i / S) ** 1.9, g = .17 * Math.exp(-k * 16) + .035; return { c: eixo(k), r: raio(k), f: l ? null : a => 1 + g * Math.sin(a * 7 + sem) + g * .55 * Math.sin(a * 11 + 2 + k * 3) }; }), R, 4, .17);
  if (!l) for (let i = 0; i < 9; i++) { const k = .2 + .26 * s(), a = s() * TAU, d = V(Math.cos(a), s(-.1, .25), Math.sin(a)), c = eixo(k), L = raio(k) + .7 + 2.2 * s(); casca.tubo([{ c, r: .13 }, { c: c.clone().addScaledVector(d, L * .7), r: .085 }, { c: c.clone().addScaledVector(d, L).add(V(0, .2, 0)), r: .03 }], 5, .5, .4); }
  const n = l ? 17 : 44; for (let i = 0; i < n; i++) {
    const u = (i + .5 * s()) / n, k = .4 + .6 * u, a = i * 2.39996 + s() * .6, L = H * .135 * (1 - u) ** .5 * (.65 + .6 * s()) + H * .022, d = V(Math.cos(a), -.08 + .7 * u + s(-.15, .2), Math.sin(a)).normalize(), c = eixo(Math.min(.99, k)), p = raio(k) * .5;
    if (!l) casca.tubo([{ c, r: .2 * (1 - u * .7) }, { c: c.clone().addScaledVector(d, L * .6 + p), r: .1 * (1 - u * .5) }, { c: c.clone().addScaledVector(d, L * .95 + p).add(V(0, .25, 0)), r: .03 }], 5, .6, .4);
    const q = l ? 3 : 7; for (let j = 0; j < q; j++) { const v = .22 + .78 * (j + .3) / q, o = c.clone().addScaledVector(d, L * v + p), g = s(-1.3, 1.3), dd = V(d.x * Math.cos(g) - d.z * Math.sin(g), s(-.15, .75), d.z * Math.cos(g) + d.x * Math.sin(g)), W = L * (l ? .74 : .46) * (.75 + .5 * s()); folha.tira(o, dd, V(-dd.z, s(-1, 1), dd.x), W * 1.35, W * .78, 1, .1, 0); }
  }
  for (const e of [V(1, 0, 0), V(0, 0, 1)]) folha.tira(eixo(.93), CIMA, e, H * .09, H * .035, 1, 0, 0); return { casca: casca.fim(), folha: folha.fim() };
}
/* abeto: saia de galhos caídos do chão à ponta. A neve é pintada no material, do lado de cima */
function abeto(H, sem, l, larg = .2) {
  const s = sorteio(sem), casca = new Malha(), folha = new Malha(true), A = l ? 9 : 17, R = H * larg; folha.livre = true; casca.tubo([0, .5, 1].map(k => ({ c: V(0, k * H - .15, 0), r: H * .012 * (1.05 - k) + .01 })), l ? 5 : 8, 1.5, .6);
  for (let i = 0; i < A; i++) { const u = i / (A - 1), y = H * (.05 + .88 * u ** .92), L = R * (1 - u) ** .72 * 1.05 + H * .024, n = Math.max(4, Math.round((l ? 6 : 10) * (1 - u * .55))); for (let j = 0; j < n; j++) { const a = (j + i * .5 + s(-.2, .2)) / n * TAU, k = .84 + .3 * s(), d = V(Math.cos(a), .12 - .1 * (1 - u), Math.sin(a)).normalize(), lado = V(-d.z, (j & 1 ? .34 : -.34) + s(-.14, .14), d.x); folha.tira(V(0, y, 0), d, lado, L * k, L * (l ? .5 : .37), l ? 1 : 2, .5 + .25 * (1 - u), 0); if (u < .93 && (!l || j & 1)) folha.tira(V(d.x * L * .2, y - H * .012, d.z * L * .2), d, V(lado.x * .5, .86, lado.z * .5), L * k * (l ? .95 : .78), L * (l ? .34 : .22) + H * .012, 1, .55, 0); } }
  for (const e of [V(1, 0, 0), V(0, 0, 1)]) folha.tira(V(0, H * .9, 0), CIMA, e, H * .12, H * .022, 1, 0, 0); return { casca: casca.fim(), folha: folha.fim() };
}
/* canteiro: cartões cruzados com a foto da flor. Cada cartão fica em pé, um pouco tombado */
function canteiro(casas, n, raio, alt, sem, l) {
  const s = sorteio(sem), p = [], nn = [], u = [], ix = [], q = l ? Math.ceil(n * .55) : n; for (let i = 0; i < q; i++) { const c = casas[Math.floor(s() * casas.length)], cu = c % 4 / 4, cv = c < 4 ? .5 : 0, a = s() * TAU, d = raio * Math.sqrt((i + .3) / q), h = alt * (.72 + .5 * s()) * (l ? 1.12 : 1), w = h * .44, r = s() * TAU, x = Math.cos(a) * d, z = Math.sin(a) * d, lx = Math.cos(r) * w, lz = Math.sin(r) * w, tx = s(-.22, .22) * h, tz = s(-.22, .22) * h, b = p.length / 3; p.push(x - lx, -.03, z - lz, x + lx, -.03, z + lz, x + lx + tx, h, z + lz + tz, x - lx + tx, h, z - lz + tz); for (let k = 0; k < 4; k++) nn.push(Math.cos(a) * .3, 1, Math.sin(a) * .3); u.push(cu + .006, cv + .012, cu + .244, cv + .012, cu + .244, cv + .488, cu + .006, cv + .488); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return { casca: null, folha: g };
}
export const NOVAS = new Set(['sequoia', 'sequoia2', 'abeto', 'abeto2', 'margarida', 'papoula', 'lupino', 'branca', 'cosmo', 'botao', 'espiga']);
export function plantasNovas(ramos, flores, casca, cascaN) {
  const P = (nome, altura, raio, f, op = {}) => { const malhas = [0, 1].map(f); return { nome, altura, raio, malhas, mapa: ramos, sombra: { casca: malhas[1].casca, folha: malhas[1].folha }, ...op }; }, F = (nome, casas, n, r, a, sem) => P(nome, a, r, l => canteiro(casas, n, r, a, sem, l), { mapa: flores, rasteira: 1, flor: 1 });
  return [P('sequoia', 48, 7.4, l => sequoia(48, 2.05, 5, l), { tronco: 2.2, casca, cascaN, gigante: 1 }), P('sequoia2', 36, 5.6, l => sequoia(36, 1.3, 23, l), { tronco: 1.4, casca, cascaN, gigante: 1 }),
    P('abeto', 11, 2.5, l => abeto(11, 7, l), { tronco: .3, neve: 1 }), P('abeto2', 6, 1.6, l => abeto(6, 19, l, .25), { tronco: .25, neve: 1 }),
    F('margarida', [0, 0, 6], 15, .95, .5, 3), F('papoula', [1, 1, 4], 14, .9, .5, 9), F('lupino', [2], 11, .8, .66, 14), F('branca', [3, 3, 7], 15, .95, .46, 20), F('cosmo', [5], 12, .9, .58, 27), F('botao', [6, 0], 14, .9, .42, 31), F('espiga', [7], 13, 1, .62, 35)];
}
