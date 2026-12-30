/* Piloto: esqueleto com braços e pernas resolvidos por alcance (mãos no guidão, pés na pedaleira) e o corpo modelado em volta dele.
   Cores por posição: 0 camisa, 1 detalhe, 2 calça, 3 luva, 4 bota, 5 preto, 6 capacete, 7 lente dos óculos. */
import * as T from '../lib/three.js';
import { Malha, TIPO, trilho } from './malha.js';
import { TAU, limitar, mistura } from './util.js';

export const OP = { pelve: 6, tronco: 7, peito: 8, cabeca: 9, coxaE: 10, canelaE: 11, boteE: 12, coxaD: 13, canelaD: 14, boteD: 15, bracoE: 16, anteE: 17, maoE: 18, bracoD: 19, anteD: 20, maoD: 21 };
const V = T.Vector3, v3 = (a, b, c) => new V(a, b, c), COXA = .435, CANELA = .43, BRACO = .295, ANTE = .275, TRONCO = .5;

/* junta do meio de um membro com dois ossos */
function dobra(A, B, l1, l2, polo) { const d = B.clone().sub(A); let L = d.length(); const max = (l1 + l2) * .995; if (L > max) { B = A.clone().addScaledVector(d, max / L); L = max; } d.normalize(); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); return [A.clone().addScaledVector(d, a).addScaledVector(p, h), B]; }
const quadro = (o, x, y) => { const X = x.clone().normalize(), Z = X.clone().cross(y).normalize(), Y = Z.clone().cross(X); return new T.Matrix4().makeBasis(X, Y, Z).setPosition(o); };

/* monta o esqueleto a partir de onde estão a bacia, as mãos e os pés (coordenadas da moto) */
export function esqueleto(a) {
  const P = v3(...a.pelve), mE = v3(...a.maoE), mD = v3(...a.maoD), mm = mE.clone().add(mD).multiplyScalar(.5), giro = a.torceZ ?? 0; /* o tronco acha a inclinação que deixa os braços dobrados na medida certa */
  const alcance = a.alcance ?? .47, dx = mm.x - P.x, dy = mm.y - P.y, D = Math.hypot(dx, dy), k = limitar((TRONCO ** 2 + D * D - alcance ** 2) / (2 * TRONCO * D), -1, 1), ang = Math.atan2(dy, dx) + Math.acos(k) + (a.curva ?? 0), dir = v3(Math.cos(ang), Math.sin(ang), Math.sin(giro) * .9).normalize(), S = P.clone().addScaledVector(dir, TRONCO), frente = v3(dir.y, -dir.x, 0).normalize(), C = P.clone().addScaledVector(dir, TRONCO * .46).addScaledVector(frente, -.035 - .03 * (a.corcunda ?? 0)); // costas arredondadas
  const lado = v3(0, 0, 1).applyAxisAngle(v3(0, 1, 0), a.ombros ?? 0).applyAxisAngle(v3(1, 0, 0), -(a.torce ?? 0)), J = { P, C, S, dir, frente, lado, ossos: {} }, O = J.ossos;
  O[OP.pelve] = quadro(P, C.clone().sub(P), frente); O[OP.tronco] = quadro(C, S.clone().sub(P), frente); O[OP.peito] = quadro(C, S.clone().sub(C), frente.clone());
  const h = a.olha ?? [1, -.05, 0], H = v3(...h).normalize(), topo = v3(...(a.topo ?? [0, 1, 0])); J.H = S.clone().addScaledVector(dir, .045).addScaledVector(H, .04).add(v3(0, .098, 0)); O[OP.cabeca] = quadro(J.H, H, topo);
  for (const [s, mao, pe, b, an, m, c, ca, bo] of [[-1, mE, a.peE, OP.bracoE, OP.anteE, OP.maoE, OP.coxaE, OP.canelaE, OP.boteE], [1, mD, a.peD, OP.bracoD, OP.anteD, OP.maoD, OP.coxaD, OP.canelaD, OP.boteD]]) {
    const om = S.clone().addScaledVector(lado, s * .185).addScaledVector(dir, -.055), punho = mao.clone().add(v3(-.07, .022, s * -.004)), [co, pu] = dobra(om, punho, BRACO, ANTE, v3(-.35, a.cotovelo ?? .5, s * 1.15)); O[b] = quadro(om, co.clone().sub(om), v3(0, 1, s * .3)); O[an] = quadro(co, pu.clone().sub(co), v3(0, 1, s * .2)); O[m] = quadro(mao, v3(1, -.12, 0), v3(0, 1, 0));
    const qu = P.clone().add(v3(.0, -.055, s * .095)), to = v3(...pe).add(v3(-.045, .115, s * .0)), [jo, tn] = dobra(qu, to, COXA, CANELA, v3(1, .25, s * (a.joelho ?? .32))); O[c] = quadro(qu, jo.clone().sub(qu), v3(1, .6, 0)); O[ca] = quadro(jo, tn.clone().sub(jo), v3(1, .2, 0)); const pt = a.ponta ?? -.08; O[bo] = quadro(tn, v3(Math.cos(pt), Math.sin(pt), s * .12), v3(0, 1, 0)); Object.assign(J, s < 0 ? { oE: om, cE: co, pE: pu, qE: qu, jE: jo, tE: tn } : { oD: om, cD: co, pD: pu, qD: qu, jD: jo, tD: tn });
  } return J;
}
/* posição de descanso em que o corpo é modelado: de pé na pedaleira, em ataque */
export const REPOUSO = { pelve: [-.32, 1.09, 0], maoE: [.29, 1.18, -.345], maoD: [.29, 1.18, .345], peE: [-.1, .37, -.2], peD: [-.1, .37, .2], alcance: .45 };

let cache = new Map();
export function montarPiloto(q = 1) {
  if (cache.has(q)) return cache.get(q); const M = new Malha(q), J = esqueleto(REPOUSO), cor = (i, v = 1, b = 0) => [i, v, b], tin = (i, rug, met = 0, suja = 1, tipo = TIPO.tecido, v = 1, b = 0) => M.tinta(cor(i, v, b), rug, met, suja, tipo), L = (a, b, t) => a.clone().lerp(b, t), A = p => p.toArray();
  M.par = o => o >= 10 && o <= 12 ? o + 3 : o >= 13 && o <= 15 ? o - 3 : o >= 16 && o <= 18 ? o + 3 : o >= 19 ? o - 3 : o;
  /* tronco: seções elípticas ao longo da coluna */
  const col = new T.QuadraticBezierCurve3(J.P.clone().addScaledVector(J.dir, -.07), J.C.clone().addScaledVector(J.frente, -.02), J.S.clone().addScaledVector(J.dir, .005)), sec = trilho([[.128, .1, .02], [.158, .118, .01], [.152, .11, 0], [.15, .108, .005], [.168, .118, .012], [.188, .126, .014], [.19, .118, .008], [.135, .088, 0], [.066, .066, 0]]), pesos = t => t < .22 ? [6, 7, limitar((t - .05) / .34, 0, .5)] : t < .5 ? (t < .36 ? [6, 7, limitar(.5 + (t - .22) / .28, 0, 1)] : [7, 8, limitar((t - .36) / .24, 0, 1)]) : [8, 8, 0];
  const corpo = (u, t, d = 0) => { const c = col.getPoint(t), tg = col.getTangent(t), fr = v3(tg.y, -tg.x, 0).normalize(), [w, p, o] = sec(t), g = u * TAU, S = Math.sin(g), Q = Math.cos(g), e = 2 / 2.5; return A(c.addScaledVector(fr, o + (p + d) * Math.sign(S) * Math.abs(S) ** e).add(v3(0, 0, (w + d) * Math.sign(Q) * Math.abs(Q) ** e))); };
  const nt = M.seg(22, 8); tin(0, .82, 0, 1, 10); M.grade(M.seg(28, 10), nt, corpo, { fu: true, auto: true, osso: (u, t) => pesos(t) });
  if (q > .3) { tin(0, .8, 0, .8, TIPO.numero); M.grade(8, 6, (u, t) => corpo(.75 + (u - .5) * .2, .56 + t * .28, .006), { osso: () => [8, 8, 0], auto: false }); tin(5, .6, 0, .6); M.grade(M.seg(28, 10), 1, (u, t) => corpo(u, .125 + t * .05, .005), { fu: true, auto: true, osso: () => [6, 6, 0] }); }
  /* colete por cima da camisa */
  if (q > .3) { tin(5, .45, .0, 1, TIPO.liso, 1.6); M.grade(M.seg(14, 6), M.seg(8, 4), (u, t) => corpo(.25 + (u - .5) * (.34 - .1 * t), .5 + t * .36, .016 + .012 * Math.sin(u * Math.PI)), { osso: () => [8, 8, 0], auto: true }); tin(1, .4, 0, 1, TIPO.liso); M.grade(M.seg(8, 4), M.seg(4, 2), (u, t) => corpo(.25 + (u - .5) * .15, .6 + t * .16, .032), { osso: () => [8, 8, 0], auto: true }); }
  M.espelho(() => {
    const { oD, cD, pD, qD, jD, tD } = J, fora = v3(0, 0, 1);
    /* braço: ombro, cotovelo, punho numa malha só */
    tin(0, .82, 0, 1, 11); const om = oD.clone().addScaledVector(fora, -.07).addScaledVector(J.dir, .015); M.tubo([A(om), A(oD), A(L(oD, cD, .35)), A(L(oD, cD, .8)), A(L(cD, pD, .14)), A(L(cD, pD, .55)), A(L(cD, pD, .97))], k => trilho([[.064], [.083], [.073], [.061], [.062], [.054], [.043]])(k)[0], 14, { passos: 26, osso: k => k < .14 ? [8, 19, .35 + k * 2.6] : k < .4 ? [8, 19, Math.min(1, .72 + (k - .14) * 2)] : k < .7 ? [19, 20, limitar((k - .44) / .22, 0, 1)] : [20, 20, 0] });
    
    /* mão fechada no punho */
    const m = v3(REPOUSO.maoD[0], REPOUSO.maoD[1], REPOUSO.maoD[2]); M.em(21); tin(3, .7); M.com(new T.Matrix4().makeTranslation(m.x, m.y, m.z), () => { M.caixa([-.03, .012, 0], [.06, .038, .088], .016, [0, 0, .2]); M.caixa([-.058, .018, 0], [.055, .046, .07], .02, [0, 0, .1]); if (q > .6) { for (let i = 0; i < 4; i++) { const z = -.036 + i * .0235; M.tubo(Array.from({ length: 7 }, (_, j) => { const a = 2.5 - j * .62; return [Math.cos(a) * .029, Math.sin(a) * .029, z]; }), .0112, 7, { passos: 9, tampa: true }); } M.tubo([[-.03, -.005, -.045], [-.006, -.028, -.046], [.018, -.022, -.04]], .0115, 7, { tampa: true }); tin(1, .5, 0, 1, TIPO.liso); M.caixa([-.03, .034, 0], [.04, .006, .06], .003, [0, 0, .2]); } else M.tubo([[0, 0, -.042], [0, 0, .042]], .037, 8, { reto: true, tampa: true }); });
    /* perna: quadril, joelho, canela */
    tin(2, .84, 0, 1, 12); const qq = qD.clone().add(v3(-.02, .03, -.03)); M.tubo([A(qq), A(qD), A(L(qD, jD, .4)), A(L(qD, jD, .82)), A(L(jD, tD, .12)), A(L(jD, tD, .3)), A(L(jD, tD, .5))], k => trilho([[.1], [.104], [.088], [.07], [.069], [.066], [.064]])(k)[0], 16, { passos: 26, osso: k => k < .16 ? [6, 13, .4 + k * 2.4] : k < .4 ? [6, 13, Math.min(1, .8 + (k - .16) * 1.4)] : k < .84 ? [13, 14, limitar((k - .55) / .2, 0, 1)] : [14, 14, 0] });
    
    if (q > .3) { const f = v3(1, .2, 0).normalize(); tin(5, .45, 0, 1.1, TIPO.liso, 1.6); M.em(14).bola(A(L(jD, tD, .06).addScaledVector(f, .03)), .062, 12, [.62, 1.25, .92]); tin(1, .42, 0, 1.1, TIPO.liso); M.bola(A(L(jD, tD, .02).addScaledVector(f, .045)), .042, 10, [.62, 1.1, .85]); }
    /* bota de cross: cano alto, fivelas, solado */
    tin(4, .42, 0, 1.5, TIPO.liso); const tn = A(tD), pe = J.ossos[OP.boteD]; M.tubo([A(L(jD, tD, .42)), A(L(jD, tD, .6)), A(L(jD, tD, .85)), A(tD.clone().add(v3(.0, -.02, 0)))], k => trilho([[.069], [.07], [.057], [.054]])(k)[0], 14, { passos: 12, osso: k => [14, 15, limitar((k - .68) / .3, 0, 1)], tampa: false });
    M.em(15).com(pe, () => { M.loft([[-.085, -.1, -.02, .034, 2.8], [-.06, -.108, .03, .043, 2.8], [0, -.108, .045, .046, 2.8], [.06, -.106, .012, .047, 2.8], [.13, -.103, -.022, .048, 2.8], [.185, -.098, -.04, .041, 2.6], [.205, -.09, -.055, .025, 2.4]], { n: 18, m: 16 }); tin(5, .85, 0, 1.4, TIPO.liso); M.loft([[-.092, -.122, -.1, .036, 4], [-.05, -.122, -.098, .047, 4], [.06, -.12, -.098, .051, 4], [.15, -.118, -.092, .05, 4], [.212, -.108, -.08, .028, 3]], { n: 14, m: 10 }); if (q > .6) { tin(5, .4, .3, 1.2, TIPO.liso, 2.2); M.caixa([.075, -.03, .043], [.05, .016, .014], .004); M.caixa([.02, .0, .05], [.05, .016, .014], .004); } });
    if (q > .6) { const f = v3(1, .2, 0).normalize(); tin(5, .4, .3, 1.2, TIPO.liso, 2.2); M.em(14); for (const t of [.55, .68]) M.caixa(A(L(jD, tD, t).add(v3(.02, 0, .058))), [.05, .016, .014], .004); tin(1, .4, 0, 1.3, TIPO.liso); M.bola(A(L(jD, tD, .6).addScaledVector(f, .032)), .05, 10, [.75, 1.7, .8]); }
  });
  /* pescoço e capacete com queixeira, pala e óculos */
  tin(5, .8); M.tubo([A(J.S.clone().addScaledVector(J.dir, -.03)), A(L(J.S, J.H, .75))], .06, 12, { passos: 3, osso: k => [8, 9, limitar(k * 1.2, 0, 1)] });
  M.em(9).com(J.ossos[OP.cabeca], () => {
    const pz = (x, a, b) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, casco = (u, v) => { const az = u * TAU, el = (v - .5) * Math.PI, x = Math.cos(el) * Math.cos(az), y = Math.sin(el), z = -Math.cos(el) * Math.sin(az), f = pz(x, .05, .85), queixo = f * Math.exp(-(((y + .5) / .26) ** 2)), corta = pz(-y, .72, .98); let r = 1 + queixo * .42 + pz(-x, .5, 1) * .05 - pz(-y, .55, .95) * .12; const olho = pz(x, .5, .68) * pz(y, -.3, -.2) * (1 - pz(y, .3, .42)); r -= olho * .1; return [x * r * .146 - .006, Math.max(-.128, y * r * .138 - corta * .0), z * (1 - queixo * .34) * r * .121]; };
    tin(6, .2, 0, .8, 9); M.grade(M.seg(40, 12), M.seg(28, 8), casco, { fu: true, auto: true });
    /* óculos */
    const oc = (a, e, r) => { const x = Math.cos(e) * Math.cos(a), y = Math.sin(e), z = Math.cos(e) * Math.sin(a); return [x * r * 1.06 - .004, y * r * .98 + .006, z * r * .86]; }; tin(7, .04, .85, .35, TIPO.liso); M.grade(M.seg(16, 6), M.seg(6, 3), (u, v) => oc((u - .5) * 1.5, (v - .5) * .5 + .02 - .05 * Math.cos((u - .5) * 6) * (1 - v), .1425), { auto: false, vira: true }); tin(5, .5, 0, .7, TIPO.liso, 1.4); const an = []; for (let i = 0; i <= 28; i++) { const t = i / 28 * TAU, c = Math.cos(t), s = Math.sin(t); an.push(oc(.79 * Math.sign(c) * Math.abs(c) ** .5, .27 * Math.sign(s) * Math.abs(s) ** .6 + .02, .1435)); } M.tubo(an, .0082, 6, { passos: 40 }); tin(1, .7, 0, .8); M.grade(M.seg(26, 8), 1, (u, v) => { const a = .78 + u * (TAU - 1.56), k = .5 + .5 * Math.cos(a); return [Math.cos(a) * .156 - .006, .012 + (v - .5) * .036, Math.sin(a) * (.127 + .004 * k)]; }, { vira: true });
    /* pala */
    tin(6, .28, 0, .9, TIPO.liso); M.lamina([[.055, .128, .088, .03], [.1, .148, .096, .032], [.165, .162, .092, .03], [.225, .158, .075, .022], [.252, .152, .055, .014]], { n: 12, m: 12, p: 2.4 }); tin(1, .3, 0, .9, TIPO.liso); M.lamina([[.09, .1475, .03, .003], [.16, .1645, .032, .003], [.225, .1605, .026, .003]], { n: 6, m: 8 }); if (q > .6) { tin(5, .5, 0, .8, TIPO.liso); for (const z of [-.03, 0, .03]) M.caixa([.187 - Math.abs(z) * .5, -.07, z], [.02, .03, .018], .005); M.espelho(() => { M.caixa([.05, .118, .098], [.03, .03, .012], .005); }); }
  });
  const inv = {}; for (const i in J.ossos) inv[i] = J.ossos[i].clone().invert(); const r = { geo: M.geometria(), inv, J, triangulos: M.i.length / 3 }; cache.set(q, r); return r;
}
