/* Uma pista montada: céu, chão, árvores, cenário, água, chuva, partículas, marcas de pneu e o que dá para bater. */
import * as T from '../lib/three.js';
import { criarPista } from './pista.js';
import { pistaPorId } from './pistas.js';
import { VISUAIS } from './visuais.js';
import { Ceu } from './ceu.js';
import { Chao, carregarCamadas } from './chao.js';
import { carregarFlora, Flora } from './flora.js';
import { Cenario } from './cenario.js';
import { Particulas, Chuva, Marcas, Agua } from './efeitos.js';
import { limitar, passoSuave, sorteio, TAU } from './util.js';

const TERRA = {
  barro: { cor: [.64, .36, .21], q: .95, torrao: [.27, .1, .045], lama: [.17, .062, .024], suja: .00042, marca: [.075, .03, .014] }, arena: { cor: [.42, .33, .25], q: .5, torrao: [.15, .1, .065], lama: [.11, .07, .042], suja: .00035, marca: [.05, .035, .022] },
  dunas: { cor: [.84, .73, .54], q: .75, torrao: [.66, .55, .38], lama: [.46, .37, .24], suja: .00026, marca: [.3, .24, .16] }, mata: { cor: [.3, .25, .2], q: .06, torrao: [.09, .055, .03], lama: [.085, .05, .026], suja: .0008, marca: [.03, .02, .012], molhado: .8 }, pedreira: { cor: [.74, .65, .52], q: 1.2, torrao: [.4, .33, .24], lama: [.36, .29, .2], suja: .0004, marca: [.17, .14, .1] },
};
const folga = () => new Promise(r => setTimeout(r, 0));
export class Palco {
  constructor(motor, id) { this.motor = motor; this.id = id; this.cena = new T.Scene(); this.r = sorteio(91); this.terra = TERRA[id]; this.motos = []; }
  async carregar(aviso = () => {}) {
    const M = this.motor, V = this.V = VISUAIS[this.id], cm = M.comum; aviso(.04, 'Abrindo a pista'); await folga(); const P = this.pista = criarPista(pistaPorId(this.id)); this.pi = P; aviso(.16, 'Molhando a terra'); await folga();
    this.ceu = new Ceu(M, this.cena); let n = 0; const mais = p => p.then(r => { aviso(.16 + .1 * ++n, ['Molhando a terra', 'Acendendo o céu', 'Plantando as árvores'][n % 3]); return r; }); const [cam] = await Promise.all([mais(carregarCamadas(V.camadas, M.n.textura)), mais(this.ceu.carregar(this.id, V.ceu)), mais(carregarFlora()), document.fonts?.load('600 40px "Barlow Condensed"')]);
    const corSol = this.corSol = this.ceu.luz.color.clone().multiplyScalar(this.ceu.luz.intensity); await folga(); const chao = this.chao = new Chao(M, P, V, cm); chao.u.uCor.value = cam.cor; chao.u.uRel.value = cam.rel; this.cena.add(chao.grupo); aviso(.55, 'Plantando as árvores'); await folga();
    this.comCena(() => { this.flora = new Flora(M, P, V, cm, this.ceu.luz); }); this.cena.add(this.flora.grupo); aviso(.74, 'Montando o paddock'); await folga(); this.cen = new Cenario(M, P, V, cm, chao); this.cena.add(this.cen.grupo); aviso(.88, 'Chamando a torcida'); await folga();
    if (P.agua) { this.agua = new Agua(M, cm, chao, P.agua.nivel, V, this.ceu.sol, corSol); this.cena.add(this.agua.malha); this.flora.grupo.traverse(o => { if (o.isMesh && !/capim|^sombra/.test(o.name)) o.layers.enable(3); }); this.areasAgua(); } if (V.chuva) { this.chuva = new Chuva(cm, V.chuva, M.n.particulas); this.cena.add(this.chuva.malha); }
    this.part = new Particulas(M, cm, chao, V, this.ceu.sol, corSol, Math.round(2600 * M.n.particulas)); this.cena.add(this.part.malha); this.marcas = new Marcas(M, chao, this.terra.marca, 10); this.cena.add(this.marcas.malha);
    this.grade = new Map(); for (const o of [...this.flora.obst, ...this.cen.obst]) { const R = o.reta ? Math.hypot(o.reta[0] - o.reta[2], o.reta[1] - o.reta[3]) / 2 + .6 : o.r + .6; for (let i = Math.floor((o.x - R) / 8); i <= Math.floor((o.x + R) / 8); i++) for (let j = Math.floor((o.z - R) / 8); j <= Math.floor((o.z + R) / 8); j++) { const k = i * 4096 + j; let l = this.grade.get(k); if (!l) this.grade.set(k, l = []); l.push(o); } o.y = P.altura(o.x, o.z); }
    let piso = 1e9; for (const y of P.base) piso = Math.min(piso, y); this.pisoNevoa = piso; this.corLama = new T.Color(...this.terra.lama); aviso(1, 'Pronto'); return this;
  }
  /* a flora fotografa os impostores com a luz desta cena */
  comCena(f) { const a = this.motor.cena; this.motor.cena = this.cena; try { f(); } finally { this.motor.cena = a; } }
  usar() { const M = this.motor; M.cena = this.cena; M.sombra(this.ceu.luz); M.imagem.estilo(this.V, this.ceu.sol, this.corSol); M.imagem.ar.uPiso.value = this.pisoNevoa; M.planoAgua = this.agua ? this.agua.nivel : null; M.reflexoVisivel = true; M.imagem.corte = true; }
  areasAgua() { const P = this.pista, n = P.agua.nivel; this.lagos = []; for (let x = -240; x < 240; x += 24) for (let z = -240; z < 240; z += 24) { let tem = false; for (let i = 0; i <= 4 && !tem; i++) for (let j = 0; j <= 4; j++) if (P.altura(x + i * 6, z + j * 6) < n - .05) { tem = true; break; } if (tem) this.lagos.push(new T.Box3(new T.Vector3(x, n - .3, z), new T.Vector3(x + 24, n + .3, z + 24))); } }
  /* antes de desenhar: escolhe o que aparece e em que nível */
  escolher(camera, dt) {
    const M = this.motor, d = M.detalhe * M.detalheExtra; this.chao.enviar(); this.chao.escolher(camera, d, M.n.alcance); this.flora.escolher(camera, this.chao, d); this.cen.escolher(camera, this.chao, d); let v = 0; const o = camera.position; this.fila = [...this.motos].sort((a, b) => a.esf.center.distanceToSquared(o) - b.esf.center.distanceToSquared(o)); this.fila.forEach((m, i) => { v += m.escolher(camera, this.chao, d, false, m.dono ? 0 : i); }); this.motosVistas = v; this.chuva?.avancar(camera, dt); this.part.enviar(); this.marcas.enviar();
    if (this.agua) { const F = this.chao.fru, o = camera.position; M.reflexoVisivel = this.lagos.some(b => F.intersectsBox(b) && !(M.corteOclusao && this.chao.oculto((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, 17, b.max.y + .4)) && Math.hypot((b.min.x + b.max.x) / 2 - o.x, (b.min.z + b.max.z) / 2 - o.z) < 190); }
  }
  /* o que a moto bate: troncos, faixas, fardos, pórtico */
  bater(m) { const l = this.grade.get(Math.floor(m.x / 8) * 4096 + Math.floor(m.z / 8)); if (!l) return 0; let pior = 0; for (const o of l) { let ox = o.x, oz = o.z, r = o.r; if (o.reta) { const [a, b, c, d] = o.reta, dx = c - a, dz = d - b, t = limitar(((m.x - a) * dx + (m.z - b) * dz) / (dx * dx + dz * dz), 0, 1); ox = a + dx * t; oz = b + dz * t; r = .12; } const X = m.x - ox, Z = m.z - oz, D = Math.hypot(X, Z), R = r + .42; if (D > R || m.y - m.p.h > o.y + o.alto) continue; pior = Math.max(pior, m.bater(X / (D || 1), Z / (D || 1), R - D, { duro: o.mole ? 1 - o.mole : 1 })); } return pior; }
  /* poeira, torrões e respingos de uma moto; q = quanto desenhar (cai com a distância) */
  rastro(c, dt, q) {
    const m = c.moto, t = this.terra, p = this.part, r = this.r, v = m.v, w = m.T, D = m.D, pi = m.piso ?? {}, cx = Math.cos(m.rumo), cz = -Math.sin(m.rumo), molha = (pi.agua ?? 0) > .03 || (pi.poca ?? 0) > .35; if (m.caida || q <= 0) return; c.em ??= { p: 0, t: 0, a: 0 }; const e = c.em;
    if (w.chao && v > 1.5) {
      const gira = m.patina * m.gas, lado = Math.min(1, Math.abs(m.lateral) / 13) * passoSuave(v, 5, 12), solto = .5 + .8 * (pi.solto ?? 0), nx = m.x - cx * m.p.lr, nz = m.z - cz * m.p.lr, y = this.pista.altura(nx, nz);
      e.p += dt * q * t.q * (v * .62 + gira * 34 + lado * 24); while (e.p > 1) { e.p--; const b = r() - .5; p.nasce(nx + b * .3, y + .08 + .12 * r(), nz + (r() - .5) * .3, m.vx * .22 - cx * (1 + 3 * gira) * r() + cz * b * 1.6, .35 + .9 * r() + gira * 1.2, m.vz * .22 - cz * (1 + 3 * gira) * r() - cx * b * 1.6, { tipo: 0, vida: .8 + 1.1 * r() + .5 * lado, tam: .32 + .5 * r() + .35 * gira, arr: 2.4, cor: t.cor, a: (.13 + .17 * r()) * (.55 + .7 * Math.max(gira, lado)) }); }
      e.t += dt * q * (gira * 62 + lado * 26) * solto; while (e.t > 1) { e.t--; const f = 3.5 + 7.5 * r() * (.4 + gira), l = (r() - .5) * 2.6 + Math.sign(m.lateral) * lado * -2.2; p.nasce(nx, y + .1, nz, m.vx * .55 - cx * f + cz * -l, 1.6 + 4.2 * r() * (.5 + gira), m.vz * .55 - cz * f + cx * l, { tipo: 1, vida: .7 + .6 * r(), tam: .012 + .034 * r() * r(), arr: .3, cor: t.torrao, a: 1 }); }
      if (molha && v > 3) { const fu = limitar((pi.agua ?? 0) * 1.6 + (pi.poca ?? 0) * .4, .2, 1); e.a += dt * q * (v * 9 * fu); while (e.a > 1) { e.a--; const s = r() > .5 ? 1 : -1, f = 1 + 3.4 * r(), k = r() > .5 ? 1 : 0, X = k ? m.x + cx * m.p.lf : nx, Z = k ? m.z + cz * m.p.lf : nz; if (r() > .22) p.nasce(X, y + .1, Z, m.vx * .5 - cz * s * f, 1.5 + 3.6 * r() * (.4 + v * .04), m.vz * .5 + cx * s * f, { tipo: 2, vida: .5 + .5 * r(), tam: .012 + .03 * r(), arr: .4, cor: this.agua ? [.75, .85, .9] : [.5, .42, .34], a: .8 }); else p.nasce(X, y + .15, Z, m.vx * .4 - cz * s * f * .5, .8 + r(), m.vz * .4 + cx * s * f * .5, { tipo: 3, vida: .5 + .4 * r(), tam: .3 + .3 * r(), arr: 2, cor: [.8, .84, .86], a: .16 }); } if (this.agua && (pi.agua ?? 0) > .05 && (c.onda = (c.onda ?? 0) - dt) < 0) { c.onda = .22; this.agua.onda(m.x, m.z, .5, this.motor.comum.uTempo.value); } }
    }
    const tr = c.trilha; if (tr !== undefined && q > .3) { const f = .35 + .45 * Math.min(1, w.N / 1600) + .3 * m.patina; this.marcas.risca(tr, m.x - cx * m.p.lr, m.z - cz * m.p.lr, w.chao && !molha && !(pi.agua > .02) ? f : 0, .12); if (c.jogador) this.marcas.risca(tr + 1, m.x + cx * m.p.lf, m.z + cz * m.p.lf, D.chao && !molha && !(pi.agua > .02) ? f * .8 : 0, .085); }
    if (c.jogador && w.chao && (c.sulco = (c.sulco ?? 0) + v * dt * (.3 + m.patina * 2 + Math.min(1, Math.abs(m.lateral) / 10))) > 1.1) { c.sulco = 0; this.chao.afundar(m.x - cx * m.p.lr, m.z - cz * m.p.lr, .004 + .008 * m.patina + .003 * Math.min(1, Math.abs(m.lateral) / 10)); } // a pista fica marcada volta após volta
    c.sujo = Math.min(.92, (c.sujo ?? .04) + v * dt * t.suja * (w.chao ? 1 : 0) * (1 + (pi.solto ?? 0) + 3 * (pi.poca ?? 0) + (pi.pista < .5 ? 1.2 : 0))); if ((pi.agua ?? 0) > .2) c.sujo = Math.max(.12, c.sujo - dt * .12);
  }
  estouro(m, f, molhado) { const t = this.terra, p = this.part, r = this.r, n = Math.round(6 + 16 * f), y = this.pista.altura(m.x, m.z); for (let i = 0; i < n; i++) { const a = r() * TAU, s = 1.2 + 3 * r() * (.4 + f); p.nasce(m.x + Math.cos(a) * .4, y + .1, m.z + Math.sin(a) * .4, m.vx * .35 + Math.cos(a) * s, .5 + 1.3 * r() * f, m.vz * .35 + Math.sin(a) * s, { tipo: 0, vida: .8 + .9 * r(), tam: .4 + .5 * r(), arr: 2.6, cor: t.cor, a: (.1 + .16 * r()) * Math.min(1, t.q + .15) * (.25 + .75 * f) }); if (i & 1) p.nasce(m.x, y + .1, m.z, m.vx * .5 + Math.cos(a) * s * 1.4, 1.5 + 3 * r() * f, m.vz * .5 + Math.sin(a) * s * 1.4, { tipo: molhado ? 2 : 1, vida: .7 + .5 * r(), tam: .015 + .03 * r(), arr: .3, cor: t.torrao, a: 1 }); } }
  restaurar() { const H = this.pista.H, o = this.chao.original; if (!o) return; for (let i = 0; i < H.length; i++) if (H[i] !== o[i]) { H[i] = o[i]; const x = i % 1024, z = i >> 10, s = this.chao.sujo ??= { i0: 1e9, j0: 1e9, i1: -1, j1: -1 }; s.i0 = Math.min(s.i0, x); s.i1 = Math.max(s.i1, x); s.j0 = Math.min(s.j0, z); s.j1 = Math.max(s.j1, z); } if (this.chao.sujo) { this.chao.sujo = null; this.chao.tAltura.needsUpdate = true; this.chao.normais(0, 0, 1023, 1023); this.chao.tMacro.needsUpdate = true; } }
  liberar() { for (const o of [this.chao, this.flora, this.cen, this.agua, this.chuva, this.part, this.marcas, this.ceu]) o?.liberar(); this.cena.clear(); }
}
