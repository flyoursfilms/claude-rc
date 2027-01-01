/* Liga a moto da física à moto desenhada: suspensão, guidão, rodas, corrente e o corpo do piloto, que levanta, senta, põe o pé e olha a curva. */
import * as T from '../lib/three.js';
import { montarMoto, pintura } from './moto3d.js';
import { montarQuadri } from './quad3d.js';
import { montarPiloto, chaveTraje, esqueleto, piscina, REPOUSO, OP } from './piloto3d.js';
import { POSES } from './poses.js';
import { chaveDe } from './pinta.js';
import { materialMoto, gravaOsso } from './material3d.js';
import { limitar, mistura, passoSuave, suave, TAU } from './util.js';

export const DETALHES = [1, .5, .24]; // nível de cada malha: perto, médio, longe
const cache = new Map(), folhas = new Map(), Y = new T.Vector3(0, 1, 0), Xe = new T.Vector3(1, 0, 0), Ze = new T.Vector3(0, 0, 1);
export function geoMoto(r, l) { const k = chaveDe(r) + '/' + l; if (!cache.has(k)) cache.set(k, (r.quadri ? montarQuadri : montarMoto)(r, DETALHES[l])); return cache.get(k); }
/* junta os níveis de detalhe num buffer só: a tela, a sombra e o reflexo desenham cada um a sua faixa */
function juntar(nome, gs) {
  const chave = 'junto:' + nome; if (cache.has(chave)) return cache.get(chave); const g = new T.BufferGeometry(), N = gs.reduce((a, x) => a + x.attributes.position.count, 0), I = new Uint32Array(gs.reduce((a, x) => a + x.index.count, 0)); for (const n in gs[0].attributes) { const k = gs[0].attributes[n].itemSize, a = new Float32Array(N * k); let o = 0; for (const x of gs) { a.set(x.attributes[n].array, o); o += x.attributes[n].array.length; } g.setAttribute(n, new T.BufferAttribute(a, k)); }
  let o = 0, b = 0; const faixas = []; for (const x of gs) { const ix = x.index.array; for (let j = 0; j < ix.length; j++) I[o + j] = ix[j] + b; faixas.push([o, ix.length]); o += ix.length; b += x.attributes.position.count; } g.setIndex(new T.BufferAttribute(I, 1)); g.userData.faixas = faixas; cache.set(chave, g); return g;
}
/* guarda só os últimos feitios de roupa: cada um é uma malha grande */
function limpaTrajes(atual) { const L = [...cache.keys()].filter(k => k.startsWith('junto:piloto') && k.includes('-') && k !== 'junto:' + atual); while (L.length > 5) { const k = L.shift(); cache.get(k).dispose(); cache.delete(k); } }
/* pinturas experimentadas na loja: ficam só as últimas */
function limpaVeiculos(atual) { const vistas = [...new Set([...folhas.keys()].filter(k => k.includes(':')))].filter(k => k !== atual); while (vistas.length > 4) { const k = vistas.shift(); folhas.get(k).t.dispose(); folhas.delete(k); for (const c of [...cache.keys()]) if (c.startsWith(k + '/') || c.startsWith('junto:' + k + '/')) { (cache.get(c).geo ?? cache.get(c)).dispose?.(); cache.delete(c); } } }
export function folhaMoto(r, W = 1024) { const k = chaveDe(r); let f = folhas.get(k); if (!f || f.W < W) { f?.t.dispose(); folhas.set(k, f = { t: pintura(r, W), W }); } return f.t; }

export const UNIFORMES = [ // cores do piloto: camisa, detalhe, calça, luva, bota, preto, capacete, lente
  [0xd31f1f, 0xf4f1e8, 0x17181c, 0xe6e2d8, 0xe9e7e0, 0x121316, 0xf1efe8, 0xd9702a], [0x1546b5, 0xf5c518, 0x101a38, 0x15171c, 0x18191d, 0x111215, 0x1546b5, 0x3d7bd8], [0xf0ede4, 0x1d9a5b, 0x2a2d33, 0x1d9a5b, 0xe8e6df, 0x121316, 0x1b1d21, 0x35b37a], [0xf47b14, 0x15161a, 0x15161a, 0xf47b14, 0x1b1c20, 0x111215, 0xf47b14, 0xd8dde2], [0x1b1c21, 0xe03a7a, 0x26282e, 0xe03a7a, 0xe9e7e0, 0x101114, 0x1b1c21, 0xc43fb0], [0xf2c617, 0x14161b, 0x14161b, 0xf2c617, 0x1a1b1f, 0x101114, 0xf2c617, 0x26303c], [0x17a2b8, 0xf1efe8, 0xf1efe8, 0x17181c, 0x18191d, 0x121316, 0xf1efe8, 0x2f86c9], [0x7a1fa2, 0xf0ede4, 0x1b1c21, 0x17181c, 0xe9e7e0, 0x121316, 0x7a1fa2, 0xe0a63a], [0x3b4149, 0xe8551c, 0x3b4149, 0xe8551c, 0x1a1b1f, 0x101114, 0x3b4149, 0xe8551c], [0xb61d2b, 0x14161b, 0xb9bdc1, 0x14161b, 0x14161b, 0x101114, 0xb9bdc1, 0x20242a],
];

export class Modelo {
  constructor(motor, ficha, { numero = 7, uniforme = 0, jogador = false, lods = [0, 1, 2] } = {}) {
    this.motor = motor; this.jogador = jogador; this.lods = lods; this.grupo = new T.Group(); this.grupo.name = 'moto'; const c = motor.comum; this.mm = materialMoto(c, { folha: folhaMoto(ficha, jogador ? 2048 : 1024) }); this.mp = materialMoto(c, { piloto: true });
    this.esf = new T.Sphere(new T.Vector3(), 1.7); this.esfP = new T.Sphere(new T.Vector3(), 1.7); this.solto = false; this.nTela = this.nSombra = this.nLonge = 0; const malha = (k, esf) => { const e = new T.Mesh(undefined, k.m); e.customDepthMaterial = k.d; e.castShadow = e.receiveShadow = true; e.visible = false; e.boundingSphere = esf; const usa = l => { const f = e.geometry.userData.faixas, i = f[Math.min(l, f.length - 1)]; e.geometry.setDrawRange(i[0], i[1]); }; e.onBeforeRender = (r, c, cam) => usa(cam === motor.reflexo.cam ? this.nLonge : this.nTela); e.onBeforeShadow = (r, o, c, cs) => { const q = motor.qualCascata(cs); if (q === 2 && this.jogador && !this.solto) e.geometry.setDrawRange(0, 0); else usa(q ? this.nLonge : this.nSombra); }; /* a luz sai da própria moto: ela não tapa o seu farol */ this.grupo.add(e); return e; };
    this.moto = [malha(this.mm, this.esf)]; this.pil = [malha(this.mp, this.esfP)]; this.pil[0].geometry = juntar('piloto' + lods, lods.map(l => montarPiloto(DETALHES[l]).geo));
    this.C = new T.Matrix4(); this.Fr = new T.Matrix4(); this.antes = new T.Matrix4(); this.ossos = [...Array(24)].map(() => new T.Matrix4()); this.giroD = this.giroT = this.corre = 0; this.e = { sobe: 0, px: 0, q: 0, vq: 0, dir: 0, rol: 0, perna: 0, lado: 1, olha: 0, guia: 0, pivo: 0, para: 0, vyA: 0, cab: 0, pf: 0 }; this.sujo = 0; this.lod = 0; this.trocar(ficha); this.vestir(uniforme, numero); this.par = { agora: new T.Matrix4(), antes: new T.Matrix4() };
  }
  trocar(ficha) { this.ficha = ficha; const g = this.lods.map(l => geoMoto(ficha, l)); this.moto[0].geometry = juntar(chaveDe(ficha) + '/' + this.lods, g.map(x => x.geo)); this.g = g[0]; this.md = g[0].m; this.mm.u.uFolha.value = folhaMoto(ficha, this.jogador ? 2048 : 1024); this.inv = montarPiloto(DETALHES[this.lods[0]]).inv; this.esf.radius = ficha.quadri ? 2.1 : 1.7; this.esfP.radius = 2.7; /* nas manobras as pernas vão longe */ if (ficha.quadri) { this.ossosQ ??= [...Array(12)].map(() => new T.Matrix4()); this.giros = [0, 0, 0, 0]; } this.passoCorrente = 48 / (TAU * 2); if (this.jogador) limpaVeiculos(chaveDe(ficha)); return this; }
  /* roupa da loja: as formas pedem outra malha; cores e estampas só mudam números do material */
  trajar(t) {
    this.solta3 = t.usa.camisa.forma === 'moletom' ? .021 : t.usa.camisa.forma === 'jaqueta' ? .008 : .007;
    const u = t.usa, o = t.objetos, f = { casco: u.capacete.forma, roupa: u.camisa.forma, bota: u.botas.forma, alto: u.botas.alto ?? 0, objetos: o.map(i => i.forma) }, k = 'piloto' + this.lods + chaveTraje(f); if (this.feitio !== k) { this.feitio = k; this.pil[0].geometry = juntar(k, this.lods.map(l => montarPiloto(DETALHES[l], f).geo)); limpaTrajes(k); }
    const C = this.mp.u.uCores.value, poe = (i, h) => C[i].set(h); poe(0, u.camisa.cor1); poe(1, u.camisa.cor2); poe(2, u.calca.cor1); poe(3, u.luvas.cor1); poe(4, u.botas.cor1); poe(5, 0x121316); poe(6, u.capacete.cor1); poe(7, u.oculos.cor1); poe(8, u.capacete.cor2); poe(9, u.calca.cor2); poe(10, u.botas.cor2); poe(11, u.luvas.cor2); for (const i of o) { const b = { costas: 12, pescoco: 14, peito: 16, topo: 18 }[i.vaga]; poe(b, i.cor1); poe(b + 1, i.cor2); }
    this.mp.u.uEstampa.value.set(u.capacete.estampa ?? 0, u.camisa.estampa ?? 0, u.capacete.metal ? 1 : 0, u.camisa.couro ? 1 : 0); this.numerar(t.numero, u.camisa.cor1);
  }
  vestir(u, numero) { const c = UNIFORMES[u % UNIFORMES.length]; c.forEach((h, i) => this.mp.u.uCores.value[i].set(h)); for (let i = 8; i < 12; i++) this.mp.u.uCores.value[i].set(c[1]); this.numerar(numero, c[0]); }
  numerar(numero, camisa) { const d = String(numero).split('').map(Number), n = d.length === 1 ? [-1, d[0], -1] : d.length === 2 ? [d[0], d[1], -1] : d; for (const k of [this.mm, this.mp]) k.u.uNum.value.set(...n); const cl = new T.Color(camisa), l = cl.r * .3 + cl.g * .6 + cl.b * .1; this.mp.u.uCorNum.value.set(l > .22 ? 0x101114 : 0xf4f2ea); const placa = this.ficha.visual.cor.placa ?? 0xf4f3ee; this.mm.u.uCorNum.value.set(new T.Color(placa).g > .3 ? 0x101114 : 0xf4f2ea); this.numero = numero; }
  sujeira(v, cor, molhado = 0) { this.sujo = v; for (const k of [this.mm, this.mp]) { k.u.uSujo.value = v; if (cor) k.u.uCorLama.value.copy(cor); k.u.uMolhado.value = molhado; } }

  /* m = Moto da física. Calcula todos os ossos deste quadro */
  posar(m, dt) {
    const p = m.p, Q = p.quadri, g = this.md, e = this.e, A = this._a ??= new T.Matrix4(), B = this._b ??= new T.Matrix4(), v = m.v, vf = m.frente, chao = m.D.chao || m.T.chao, dtt = Math.max(dt, 1e-4);
    e.pivo = Q ? p.h : suave(e.pivo, m.noAr ? p.h * .8 : 0, 6, dt); e.para = Q ? 0 : suave(e.para, v < 1.6 && chao && !m.caida && !this.noCavalete ? 1 : 0, 5, dt); const rol = m.rol - e.para * .13;
    const C = this.C; if (m.caida?.M) C.copy(m.caida.M); else { C.makeRotationY(m.rumo).multiply(A.makeRotationZ(m.arf)).setPosition(m.x, m.y, m.z); C.multiply(A.makeTranslation(0, -p.h + e.pivo, 0)).multiply(A.makeRotationX(rol)).multiply(A.makeTranslation(0, -e.pivo, 0)); }
    /* guidão: raio da curva, mais o contraesterço quando a traseira escorrega */
    const deriva = v > 3 ? limitar(Math.atan2(-(m.vx * Math.sin(m.rumo) + m.vz * Math.cos(m.rumo)), Math.max(vf, 1)), -.5, .5) : 0, guia = limitar(m.noAr ? (m.cmd?.dir ?? 0) * -.28 : Math.atan(p.L * m.curva * (v < 6 ? 1 : .72)) + deriva * .7, -.62, .62); e.guia = suave(e.guia, guia, 14, dt);
    const E = g.eixo, Fr = this.Fr.copy(C).multiply(A.makeTranslation(E[0], E[1], 0)).multiply(A.makeRotationAxis(B.elements && (this._ax ??= new T.Vector3()).set(g.ax[0], g.ax[1], 0), e.guia)).multiply(A.makeTranslation(-E[0], -E[1], 0)); const O = this.ossos; O[0].copy(C); O[1].copy(Fr);
    if (Q) this.quatro(m, dt); else {
      const cd = limitar(m.D.c, 0, p.curD * 1.05) - p.x0D, ct = limitar(m.T.c, 0, p.curT * 1.05) - p.x0T, k = cd / Math.cos(g.k); O[2].copy(Fr).multiply(A.makeTranslation(g.ax[0] * k, g.ax[1] * k, 0)); this.giroD = (this.giroD + m.D.w * dt) % TAU; this.giroT = (this.giroT + m.T.w * dt) % TAU; this.corre = (this.corre + m.T.w * dt * this.passoCorrente) % 1;
      O[3].copy(O[2]).multiply(A.makeTranslation(g.lf, g.Rd, 0)).multiply(A.makeRotationZ(-this.giroD)).multiply(A.makeTranslation(-g.lf, -g.Rd, 0)); const d0 = g.Rt - g.pivo[1], a = Math.asin(limitar(d0 / g.Lb, -1, 1)) - Math.asin(limitar((d0 + ct) / g.Lb, -1, 1)); O[4].copy(C).multiply(A.makeTranslation(g.pivo[0], g.pivo[1], 0)).multiply(A.makeRotationZ(a)).multiply(A.makeTranslation(-g.pivo[0], -g.pivo[1], 0)); O[5].copy(O[4]).multiply(A.makeTranslation(-g.lr, g.Rt, 0)).multiply(A.makeRotationZ(-this.giroT)).multiply(A.makeTranslation(g.lr, -g.Rt, 0));
    }
    this.solto = !!m.boneco; if (m.boneco) { this.boneco(m.boneco); this.esfP.center.setFromMatrixPosition(m.boneco[6]); } else this.corpo(m, dtt, v, vf, chao, rol);
    if (Q) for (let i = 0; i < 12; i++) gravaOsso(this.mm.u, i, this.ossosQ[i]); else for (let i = 0; i < 6; i++) gravaOsso(this.mm.u, i, O[i]); for (let i = 6; i < 22; i++) gravaOsso(this.mp.u, i, O[i]); this.mm.u.uCorre.value = this.corre; this.mm.u.uFreio.value = suave(this.mm.u.uFreio.value, (m.cmd?.freio ?? 0) > .05 ? 1 : 0, 18, dt); this.par.antes.copy(this.antes); this.par.agora.copy(C); this.antes.copy(C);
  }
  /* quadriciclo: cada roda sobe sozinha (ou junto com o eixo rígido); as da frente giram também no pino do cubo */
  quatro(m, dt) {
    const p = m.p, g = this.md, W = this.ossosQ, O = this.ossos, A = this._a, B = this._b, C = this.C; W[0].copy(C); W[1].copy(this.Fr); O[2].copy(this.Fr);
    for (let i = 0; i < 4; i++) {
      const R = m.rodas[i], l = i & 1 ? 1 : -1, D = i < 2, c = limitar(R.c, 0, (D ? p.curD : p.curT) * 1.05) - (D ? p.x0D : p.x0T), x = D ? g.lf : -g.lr, r = D ? g.Rd : g.Rt, H = W[8 + i].copy(C).multiply(A.makeTranslation(0, c, 0)); this.giros[i] = (this.giros[i] + R.w * dt) % TAU;
      const S = D ? W[6 + i].copy(H).multiply(A.makeTranslation(x, 0, g.zM * l)).multiply(A.makeRotationY(this.e.guia)).multiply(A.makeTranslation(-x, 0, -g.zM * l)) : H; W[2 + i].copy(S).multiply(A.makeTranslation(x, r, 0)).multiply(B.makeRotationZ(-this.giros[i])).multiply(A.makeTranslation(-x, -r, 0));
    }
  }
  corpo(m, dt, v, vf, chao, rol) {
    const e = this.e, g = this.g, s = g.assento, pe = g.pedal, pu = g.punho, O = this.ossos, dir = m.cmd?.dir ?? 0, Q = m.p.quadri, curva = Q ? limitar(Math.abs(m.inclina ?? 0) * 1.1, 0, 1) : limitar(Math.abs(m.rol) * 1.6, 0, 1), terreno = m.impacto; if (Q) rol = m.rol * .6 - (m.inclina ?? 0) * .62; /* no quadriciclo quem se joga para dentro da curva é o piloto */ /* em pé nas retas, saltos e buracos; sentado nas curvas e na arrancada */
    const emPe = m.noAr ? 1 : v < 3 ? 0 : Q ? limitar(passoSuave(v, 8, 14) * .45 * (1 - curva) + terreno * 1.2, 0, 1) : limitar(passoSuave(v, 5, 9) * (1 - curva * 1.15) + terreno, 0, 1) * (vf < 8 && m.gas > .8 ? .35 : 1); e.sobe = suave(e.sobe, emPe, m.noAr ? 9 : 5, dt); const peso = m.peso ?? m.cmd?.corpo ?? 0; e.px = suave(e.px, limitar(peso, -1, 1) * .15 - (m.noAr ? limitar(m.arf, -.5, .5) * .12 : 0) + (m.cmd?.freio > .3 ? -.08 : 0), 7, dt);
    /* pernas como mola: o corpo desce no pouso e flutua na saída do salto */
    const ay = limitar((m.vy - e.vyA) / dt, -120, 160); e.vyA = m.vy; for (let i = 0; i < 2; i++) { e.vq += (-150 * e.q - 15 * e.vq - ay * .62) * dt / 2; e.q = limitar(e.q + e.vq * dt / 2, -.24, .09); } e.rol = suave(e.rol, rol, 7, dt); e.olha = suave(e.olha, limitar(-(m.curva ?? 0) * 7 * passoSuave(v, 1, 6) - dir * .25, -.8, .8), 6, dt); const pre = (m.carga ?? 0) * .13, S = passoSuave(e.sobe, 0, 1), q = e.q * (.35 + .65 * S);
    const px = mistura(s[0], pe[0] - .25, S) + e.px, py = Math.max(s[1] + .055, mistura(s[1] + .085, pe[1] + .73, S) + q - pre * S), pz = -e.rol * (Q ? .26 : .1) * (1 - S * .4);
    /* pé de dentro sai da pedaleira nas curvas sentadas */
    const quer = !Q && !m.p.cvt && !m.noAr && curva > .5 && v < 17 && v > 2.5 && e.sobe < .5 ? 1 : 0; if (quer && e.perna < .05) e.lado = m.rol > 0 ? 1 : -1; e.perna = suave(e.perna, quer, 6, dt); const fora = l => { const k = e.lado === l ? e.perna : 0, par = l < 0 ? e.para : 0, w = pe[2] - .005; let x = pe[0], y = pe[1], z = w; if (k > .001) { x = mistura(x, pe[0] + .47, k); y = mistura(y, .3 + .12 * Math.sin(k * Math.PI), k); z = mistura(z, .46, k); } if (par > .001) { x = mistura(x, pe[0] + .06, par); y = mistura(y, .02, par); z = mistura(z, .33, par); } return [x, y, z * l]; };
    /* mãos acompanham o guidão */
    const E = this.md.eixo, ax = this.md.ax, cg = Math.cos(e.guia), sg = Math.sin(e.guia), mao = l => { const R = this._r ??= new T.Vector3(), a = this._x ??= new T.Vector3(); a.set(ax[0], ax[1], 0); R.set(pu[0] - E[0], pu[1] - E[1], pu[2] * l).applyAxisAngle(a, e.guia); return [R.x + E[0], R.y + E[1], R.z]; };
    /* manobra: mistura a pose dela com a posição de pilotagem */
    const tr = m.truque, kq = tr?.pose ? passoSuave(tr.k, 0, 1) : 0, gira = m.gira ? 1 : 0; e.gira = suave(e.gira ?? 0, gira, 10, dt); const lev = e.lev = suave(e.lev ?? 0, gira ? (m.gira.eixo === 'arf' ? -.5 * m.gira.s : 0) : m.arf, gira ? 9 : 30, dt), hz = [1, -.1 - lev * .75, e.olha * .9], cr = -e.rol * .55, alvo = { pelve: [px, py, pz], maoE: mao(-1), maoD: mao(1), peE: fora(-1), peD: fora(1), topo: [0, 1, cr], olha: hz }; if (kq > .001) this.pose(alvo, tr, kq, pu, s, pe); else e.pdx = e.pdy = 0; e.soE = alvo.livreE ?? 0; e.soD = alvo.livreD ?? 0; const J = esqueleto({ ...alvo, alcance: mistura(.5, .43, S), torceZ: -e.rol * .32 * (1 - S * .3), ombros: e.guia * .5, torce: -e.rol * .3, cotovelo: mistura(-.3, .42, S), joelho: .22 + .3 * (1 - S), ponta: -.06 - lev * .15, corcunda: S }, this.pisc ??= piscina());
    { const Pn = this.mp.u.uPano.value, s = passoSuave(v, 2, 26); Pn.x = (Pn.x + dt * (7 + v * 1.9)) % 628.3; Pn.y = (this.solta3 ?? .004) * s; }
    this.J = J; for (let i = 6; i < 22; i++) O[i].copy(this.C).multiply(J.ossos[i]).multiply(this.inv[i]);
  }
  pose(a, tr, k, pu, s, pe) { const antes = a.pelve;
    const p = POSES[tr.pose](pu, s, pe, passoSuave(tr.evol ?? 0, 0, 1)), vai = (x, y, t = k) => x.map((v, i) => mistura(v, y[i], t)), arco = Math.sin(k * Math.PI), sobe = (q, l) => { q[1] += (p.arco ?? 0) * arco; q[2] += (p.abre ?? 0) * arco * l; return q; }; a.pelve = vai(a.pelve, p.pelve); a.peE = sobe(vai(a.peE, p.peE), -1); a.peD = sobe(vai(a.peD, p.peD), 1);
    if (p.maoE) { a.livreE = k * (p.kE ?? 1); a.maoE = vai(a.maoE, p.maoE); } if (p.maoD) { a.livreD = k * (p.kD ?? 1); a.maoD = vai(a.maoD, p.maoD, k * (p.kD ?? 1)); } a.olha = vai(a.olha, p.olha); if (p.topo) a.topo = vai(a.topo, p.topo); a.k = k; a.dirP = p.dir; a.poloJ = p.poloJ; a.poloC = p.poloC; a.cabeca = p.cabeca; a.pePlano = p.normal; this.e.pdx = a.pelve[0] - antes[0]; this.e.pdy = a.pelve[1] - antes[1];
  }
  /* boneco caído: ossos vêm direto dos pontos simulados, já no mundo */
  boneco(b) { for (let i = 6; i < 22; i++) this.ossos[i].copy(b[i]).multiply(this.inv[i]); }

  /* escolhe o detalhe pela distância; some se estiver fora da vista ou atrás de um morro. vez = ordem de proximidade entre as motos */
  escolher(camera, chao, det, forca, vez = 0) {
    const o = camera.position, c = this.C.elements, d = Math.hypot(c[12] - o.x, c[13] - o.y, c[14] - o.z), M = this.motor, F = chao?.fru, esf = this.esf; esf.center.set(c[12], c[13] + .9, c[14]); if (!this.solto) this.esfP.center.copy(esf.center); let ve = true; if (F && !forca) ve = (!M.corteVisao || F.intersectsSphere(esf)) && !(M.corteOclusao && d > 25 && chao.oculto(c[12], c[14], 1.7, c[13] + 2)); this.visto = ve;
    const f = 50 / camera.fov, l = !M.usarLod || forca ? 0 : d < (this.jogador ? 16 : 7.5) * det * f && vez < 4 ? 0 : d < 26 * det * f ? 1 : 2, i = Math.max(0, this.lods.indexOf(l)), n = this.lods.length - 1; this.lod = l; this.nTela = i; this.nSombra = M.usarLod ? Math.min(n, this.jogador ? 1 : 2) : 0; this.nLonge = M.usarLod ? n : 0; const some = !ve && d > 14;
    /* rival colado na câmera fica pontilhado até sumir, para não tapar a pista */
    const perto = this.jogador || forca ? 1 : passoSuave(d, ...(camera.userData.some ?? [1.5, 3.1])); for (const k of [this.mm, this.mp]) k.u.uSome.value = perto; for (const x of [this.moto[0], this.pil[0]]) { x.visible = !some; x.frustumCulled = M.corteVisao; } if (this.semPiloto) this.pil[0].visible = false; return ve ? 1 : 0;
  }
  liberar() { this.cabine?.liberar(); this.cabine = null; for (const k of [this.mm, this.mp]) { k.m.dispose(); k.d.dispose(); } }
}
