/* Replay de cinema: grava o que cada corredor fez, escolhe os melhores momentos e filma com câmeras de beira de pista, perseguição, drone e vista aérea.
   Regras do corte: a câmera fica sempre do mesmo lado da pista dentro de um salto, o plano fechado é guardado para o auge do voo e o último plano se afasta. */
import * as T from '../lib/three.js';
import { limitar, mistura, passoSuave, suave, giroCurto, TAU } from './util.js';
const HZ = 30, CAB = HZ * 200, V = T.Vector3, v1 = new V(), v2 = new V();
const DIRETO = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'arf', 'rol', 'rumo', 'curva', 'rpm', 'gas', 'patina', 'lateral', 'impacto', 'inclina', 'carga', 'peso', 'ar'], GIROS = new Set(['arf', 'rol', 'rumo']), ND = DIRETO.length, F = ND + 30;
const alvoDe = o => new V(o.x, o.y + .55, o.z);

export class Fita {
  constructor(corredores) { this.k = corredores; this.n = 0; this.t = 0; this.falta = 0; this.d = corredores.map(() => new Float32Array(CAB * F)); this.q = corredores.map(() => new Map()); this.s = corredores.map(() => []); this.casos = []; this.poses = [null]; }
  get ini() { return Math.max(0, this.n - CAB + 2) / HZ; } get fim() { return (this.n - 1) / HZ; }
  grava(dt) {
    this.t += dt; if ((this.falta -= dt) > 0) return; this.falta += 1 / HZ; const i = this.n % CAB;
    this.k.forEach((k, c) => { const m = k.moto, D = this.d[c]; let o = i * F; for (const n of DIRETO) D[o++] = m[n] ?? 0; const r = m.rodas, pi = m.piso ?? {}, tr = m.truque, L = r ? [r[0], r[1], r[2], r[3]] : [m.D, m.T];
      D[o++] = (m.noAr ? 1 : 0) | (m.D.chao ? 2 : 0) | (m.T.chao ? 4 : 0) | (m.caida ? 8 : 0) | (m.boneco ? 16 : 0); D[o++] = m.T.N ?? 0; D[o++] = pi.lama ?? 0; D[o++] = pi.agua ?? 0; D[o++] = pi.poca ?? 0; D[o++] = pi.solto ?? 0; D[o++] = m.cmd.dir; D[o++] = m.cmd.corpo; D[o++] = m.cmd.freio; let p = this.poses.indexOf(tr?.pose ?? null); if (p < 0) p = this.poses.push(tr.pose) - 1; D[o++] = p; D[o++] = tr?.k ?? 0; D[o++] = tr?.evol ?? 0; D[o++] = m.gira ? (m.gira.eixo === 'arf' ? 1 : 2) * m.gira.s : 0; D[o++] = k.s;
      for (const R of L) { D[o++] = R.c; D[o++] = R.w; D[o++] = R.chao ? 1 : 0; }
      if (m.boneco && m.caida?.M) { const a = new Float32Array(272); m.caida.M.toArray(a, 0); for (let j = 0; j < 16; j++) m.boneco[j + 6].toArray(a, 16 + j * 16); this.q[c].set(this.n, a); } });
    if (this.n % 600 === 0) for (const q of this.q) for (const n of q.keys()) if (n < this.n - CAB) q.delete(n); this.n++;
  }
  caso(tipo, k, d = {}) { const c = this.k.indexOf(k); if (c >= 0) this.casos.push({ tipo, c, t: this.t, ...d }); if (this.casos.length > 400) this.casos.splice(0, 100); }
  /* estado de um corredor no instante t, escrito num fantasma que herda a ficha da moto de verdade */
  le(c, t, g) {
    const x = limitar(t * HZ, Math.max(0, this.n - CAB + 1), this.n - 1.001), i = Math.floor(x), a = x - i, D = this.d[c], A = (i % CAB) * F, B = ((i + 1) % CAB) * F, pulo = Math.abs(D[A] - D[B]) + Math.abs(D[A + 2] - D[B + 2]) > 3.5, u = pulo ? 0 : a; g.pulou = pulo || g.i > i + 1 || g.i < i - 3; g.i = i;
    for (let j = 0; j < ND; j++) { const n = DIRETO[j], p = D[A + j], q = D[B + j]; g[n] = GIROS.has(n) ? p + giroCurto(q - p) * u : mistura(p, q, u); } let o = A + ND; const f = D[o++]; g.noAr = !!(f & 1); g.D.chao = !!(f & 2); g.T.chao = !!(f & 4); g.T.N = D[o++]; const pi = g.piso; pi.lama = D[o++]; pi.agua = D[o++]; pi.poca = D[o++]; pi.solto = D[o++]; g.cmd.dir = D[o++]; g.cmd.corpo = D[o++]; g.cmd.freio = D[o++]; g.truque.pose = this.poses[D[o++]] ?? null; const ev = o; g.truque.k = mistura(D[ev], D[ev - A + B], u); g.truque.evol = mistura(D[ev + 1], D[ev + 1 - A + B], u); const gi = D[ev + 2]; g.gira = gi ? { eixo: Math.abs(gi) === 1 ? 'arf' : 'rumo', s: Math.sign(gi) } : null; g.s = D[ev + 3]; o = ev + 4;
    for (const R of g.rodas ?? [g.D, g.T]) { R.c = mistura(D[o], D[o - A + B], u); R.w = D[o + 1]; R.chao = !!D[o + 2]; o += 3; }
    const q = this.q[c], b = (f & 16) && (q.get(i)), b2 = b && q.get(i + 1); if (b) { const lê = (M, j) => { for (let e = 0; e < 16; e++) M.elements[e] = mistura(b[j + e], (b2 ?? b)[j + e], u); }; lê(g.cM, 0); for (let j = 0; j < 16; j++) lê(g.bo[j + 6], 16 + j * 16); g.caida = g.ca; g.ca.M = g.cM; g.boneco = g.bo; } else { g.caida = f & 8 ? g.ca : null; g.ca.M = null; g.boneco = null; } return g;
  }
  onde(c, t) { const x = Math.round(limitar(t * HZ, Math.max(0, this.n - CAB + 1), this.n - 1)) % CAB * F, D = this.d[c]; return { x: D[x], y: D[x + 1], z: D[x + 2], vx: D[x + 3], vz: D[x + 5], rumo: D[x + 8], s: D[x + ND + 13] }; }
  fantasma(c) { const m = this.k[c].moto, g = Object.create(m); const R = () => ({ c: 0, w: 0, chao: false, N: 0 }); g.D = R(); g.T = R(); g.rodas = m.rodas ? [R(), R(), R(), R()] : undefined; g.cmd = { dir: 0, corpo: 0, freio: 0, gas: 0 }; g.piso = {}; g.truque = { pose: null, k: 0, evol: 0 }; g.cM = new T.Matrix4(); g.bo = [...Array(24)].map(() => new T.Matrix4()); g.ca = { motivo: '', M: null, t: 1 }; g.eventos = []; g.i = -9; return g; }
}

/* roteiro: largada, até quatro momentos da pessoa, um tombo se houve, e a chegada */
export function roteiro(fita, eu) {
  const a = fita.ini + .1, b = fita.fim - .1, L = [], C = fita.casos.filter(x => x.c === eu && x.t > a && x.t < b), põe = (de, ate, tipo, peso, texto = '', d = {}) => { de = Math.max(a, de); ate = Math.min(b, ate); if (ate - de > 1) L.push({ de, ate, tipo, peso, texto, ...d }); };
  const larga = C.find(x => x.tipo === 'largada'); if (larga) põe(larga.t - .7, larga.t + 3.6, 'largada', 1e6, 'Largada'); const fim = C.find(x => x.tipo === 'chegada'); if (fim) põe(fim.t - 3.4, Math.max(fim.t + 1.2, Math.min(b, fim.t + 2.4)), 'chegada', 1e6, fim.texto ?? 'Chegada');
  for (const x of C) { if (x.tipo === 'pouso' && x.voo > .7) { const p = C.find(y => y.tipo === 'pontos' && Math.abs(y.t - x.t) < .12); põe(x.t - x.voo - 1.35, x.t + 1.05, 'salto', x.dist * 9 + (p ? p.pontos : 0), p ? p.nome : `Salto de ${Math.round(x.dist)} m`, { sai: x.t - x.voo, cai: x.t, pontos: p?.pontos ?? 0 }); } else if (x.tipo === 'pontos' && /Empin|Derrap|RL/.test(x.nome)) põe(x.t - 3.4, x.t + .5, 'chao', x.pontos * .8, x.nome, { pontos: x.pontos }); else if (x.tipo === 'queda') põe(x.t - 1.8, x.t + 2, 'queda', 190, 'Tombo'); }
  const bons = L.filter(x => x.peso < 1e6).sort((x, y) => y.peso - x.peso), escolhidos = L.filter(x => x.peso >= 1e6); let quedas = 0; for (const x of bons) { if (escolhidos.length >= 7) break; if (x.tipo === 'queda' && quedas++) continue; if (escolhidos.some(y => x.de < y.ate + .2 && x.ate > y.de - .2)) continue; escolhidos.push(x); } const tops = escolhidos.filter(x => x.tipo === 'salto').sort((x, y) => y.peso - x.peso).slice(0, 2); for (const x of tops) x.lento = true;
  return escolhidos.sort((x, y) => x.de - y.de);
}

/* diretor: decide o plano de cada trecho e move a câmera */
export class Diretor {
  constructor(camera, palco, fita, eu) { this.c = camera; this.palco = palco; this.P = palco.pista; this.fita = fita; this.eu = eu; this.cenas = roteiro(fita, eu); this.i = -1; this.t = 0; this.vez = 0; this.a = new V(); this.p = new V(); this.fov = 40; this.fecha = palco.id === 'sequoias' || palco.pista.trilha; this.tampa = palco.flora.itens.filter(i => i.alto > 3.2).concat(palco.cen.obst.filter(o => o.alto > 2 && !o.mole).map(o => ({ x: o.x, z: o.z, raio: o.r, alto: o.alto }))).map(i => ({ x: i.x, z: i.z, r: /sequoia/.test(i.e ?? '') ? 1.6 * i.k : Math.min(3.4, (i.raio ?? 1) * .8) })); this.proxima(); }
  get cena() { return this.cenas[this.i]; } get acabou() { return this.i >= this.cenas.length; }
  get total() { return this.cenas.reduce((s, c) => s + c.ate - c.de, 0); }
  proxima() { this.i++; const C = this.cena; if (!C) return; this.t = C.de; this.lado = this.vez++ & 1 ? 1 : -1; this.planos = this.decupa(C); this.n = -1; this.corte = true; }
  decupa(C) {
    const o = t => this.fita.onde(this.eu, t); if (C.tipo === 'largada') return [{ de: C.de, tipo: 'grua' }, { de: C.de + 2.3, tipo: 'drone' }]; if (C.tipo === 'chegada') return [{ de: C.de, tipo: 'frente' }, { de: C.de + 1.9, tipo: 'aerea' }]; if (C.tipo === 'queda' || C.tipo === 'chao') return [{ de: C.de, tipo: C.tipo === 'chao' ? 'lado' : 'perto' }, { de: C.de + 1.5, tipo: 'beira', em: o(C.tipo === 'chao' ? C.ate - .6 : C.de + 2) }];
    const voo = C.cai - C.sai, pares = [['perto', 'beira'], ['frente', 'baixo'], ['lado', 'drone'], ['drone', 'beira'], ['frente', 'lado']]; const [A, B] = pares[this.i % pares.length]; return [{ de: C.de, tipo: A }, { de: C.sai - (B === 'beira' || B === 'baixo' ? .32 : .1), tipo: B, em: o(C.sai + voo * (B === 'baixo' ? .18 : .78)) }];
  }
  limpo(x, z, t0, t1) { let n = 0; for (let t = t0; t <= t1; t += .22) { const m = this.fita.onde(this.eu, t), dx = m.x - x, dz = m.z - z, D = Math.hypot(dx, dz) || 1; for (const o of this.tampa) { const u = ((o.x - x) * dx + (o.z - z) * dz) / (D * D); if (u < -.02 || u > .97) continue; const d = Math.hypot(x + dx * u - o.x, z + dz * u - o.z); if (d < o.r) n++; } const y0 = this.P.altura(x, z) + .7, y1 = m.y + .6; for (const u of [.08, .2, .35, .5, .65, .8]) if (this.P.altura(x + dx * u, z + dz * u) > y0 + (y1 - y0) * u - .08) { n += 1.5; break; } } return n; }
  /* câmera que corre junto não cabe no meio do pelotão: com rival no lugar dela, o plano vira drone */
  pelotao(Q, ate) { for (let t = Q.de; t <= ate; t += .2) { const m = this.fita.onde(this.eu, t), a = this.fita.onde(this.eu, t + .1), dx = a.x - m.x, dz = a.z - m.z, D = Math.hypot(dx, dz) || 1, fx = dx / D, fz = dz / D, mx = m.x, mz = m.z, l = this.lado, [f, w] = Q.tipo === 'frente' ? [6, 1.5 * l] : Q.tipo === 'perto' ? [-3.3, .9 * l] : [0, 4.7 * l], x = mx + fx * f - fz * w, z = mz + fz * f + fx * w; for (let k = 0; k < this.fita.k.length; k++) { if (k === this.eu) continue; const o = this.fita.onde(k, t); for (const u of [1, .55]) if (Math.hypot(o.x - mx - (x - mx) * u, o.z - mz - (z - mz) * u) < 2.3) return true; } } return false; }
  posto(em, baixo, C, de, ate) { let melhor = null; for (const l of [this.lado, -this.lado]) for (const ds of baixo ? [7, 3, 11, 0] : [5, 0, 10, -5, 15]) for (const f of [1.4, 3.4, -.5]) { const s = (em.s + ds + this.P.total) % this.P.total, w = this.P.lin(this.P.larguras, s) / 2, q = this.P.ponto(s, l * (w + f)), pena = this.limpo(q.x, q.z, de, ate - .2) + (l === this.lado ? 0 : .6) + Math.abs(ds - 5) * .02 + (f < 0 ? .8 : 0); if (!melhor || pena < melhor.pena) melhor = { pena, x: q.x, z: q.z, y: this.P.altura(q.x, q.z) + (baixo ? .32 : .75 + .5 * (this.vez % 2)) }; } return melhor; }
  /* devolve a velocidade do tempo; muda a câmera para o instante atual */
  quadro(g, dt) {
    const C = this.cena, c = this.c, P = this.P; let j = this.planos.length - 1; while (j > 0 && this.t < this.planos[j].de) j--; if (j !== this.n) { this.n = j; this.corte = true; } const Q = this.planos[j], novo = this.corte, prox = this.planos[j + 1]?.de ?? C.ate; if (novo && /frente|perto|lado/.test(Q.tipo) && this.pelotao(Q, prox)) Q.tipo = 'drone'; if (novo && /beira|baixo/.test(Q.tipo)) { Q.ponto ??= this.posto(Q.em ?? g, Q.tipo === 'baixo', C, Q.de, prox); if (Q.ponto.pena > 3.2) Q.tipo = 'drone'; } const u = limitar((this.t - Q.de) / Math.max(.1, prox - Q.de), 0, 1), v = g.v; this.corte = false;
    const s = g.s, t = P.projetar(g.x, g.z, s).t, w = P.lin(P.larguras, s) / 2, rumoV = v > 2 ? Math.atan2(-g.vz, g.vx) : g.rumo, chao = (x, z) => P.altura(x, z), alvo = alvoDe(g); let pos = this.p, fov = 42, k = 9, fixa = false, rol = 0;
    if (novo) this.rv = rumoV; else this.rv += giroCurto(rumoV - this.rv) * (1 - Math.exp(-4 * dt)); const fx = Math.cos(this.rv), fz = -Math.sin(this.rv), em = (f, l, a) => v1.set(g.x + fx * f - fz * l, g.y + a, g.z + fz * f + fx * l);
    if (Q.tipo === 'grua') { const a = P.ponto((P.total + 15 + 3 * u) % P.total, this.lado * 2.2 * (1 - u)); v1.set(a.x, chao(a.x, a.z) + mistura(.45, 4.2, passoSuave(u, .1, 1)), a.z); fov = mistura(38, 52, u); alvo.y += .1; }
    else if (Q.tipo === 'frente') { em(mistura(5.4, 6.8, u), this.lado * 1.5, .5); fov = 46; k = 12; }
    else if (Q.tipo === 'perto') { em(-3.3, this.lado * .9, .55); fov = 62; k = 12; alvo.add(v2.set(fx * 1.6, .1, fz * 1.6)); }
    else if (Q.tipo === 'lado') { const l = this.lado * limitar(4.7, 2, 9); em(mistura(-1.6, 1.8, u), l, .35); fov = 44; k = 12; }
    else if (Q.tipo === 'drone') { const a = mistura(-.5, .9, passoSuave(u, 0, 1)) * this.lado, d = mistura(8.5, 7, u); em(-Math.cos(a) * d, Math.sin(a) * d, mistura(4.4, 2.6, u)); fov = 50; k = 5; rol = -Math.sin(a) * .1; }
    else if (Q.tipo === 'aerea') { const alto = this.fecha ? mistura(3.4, 9, passoSuave(u, 0, 1)) : mistura(4, 34, u * u * (3 - 2 * u)); em(-mistura(7, this.fecha ? 11 : 17, u), this.lado * 2.5, alto); fov = mistura(50, 44, u); k = 4; }
    else { const b = Q.ponto; v1.set(b.x, b.y, b.z); fixa = true; const d = Math.hypot(g.x - b.x, g.y - b.y, g.z - b.z); fov = limitar(2 * Math.atan((Q.tipo === 'baixo' ? 2.5 : 1.95) / Math.max(d, 1.8)) * 57.3, 13, 78); }
    const agua = P.agua ? P.agua.nivel : -1e9; if (!fixa) v1.y = Math.max(v1.y, agua + .5); if (novo || fixa) pos.copy(v1); else pos.lerp(v1, 1 - Math.exp(-k * dt)); if (!fixa) pos.y = Math.max(pos.y, chao(pos.x, pos.z) + .38);
    if (novo) { this.a.copy(alvo); this.fov = fov; } else { const f = 1 - Math.exp(-(fixa ? 13 : 16) * dt); this.a.lerp(alvo, f); this.fov = suave(this.fov, fov, fixa ? 7 : 4, dt); }
    c.position.copy(pos); c.up.set(0, 1, 0); c.lookAt(this.a); if (rol) c.rotateZ(rol); /* mão do operador: um balanço quase invisível */ const h = this.t * 2.1; c.rotateX(Math.sin(h * 1.3) * .0022); c.rotateY(Math.sin(h + 1) * .0026); c.fov = this.fov; c.updateProjectionMatrix(); c.userData.some = [.3, .9];
    let vel = 1; if (C.lento) { const a = C.sai + .1, b = C.cai - .08; vel = mistura(1, .34, passoSuave(this.t, a - .12, a + .12) * (1 - passoSuave(this.t, b - .22, b))); } else if (C.tipo === 'chegada') vel = mistura(1, .55, passoSuave(this.t, C.ate - 1.9, C.ate - 1.2)); this.t += dt * vel; this.fimCena = this.t >= C.ate; return { novo, vel };
  }
}
