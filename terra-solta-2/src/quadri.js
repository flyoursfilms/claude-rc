/* Quadriciclo: quatro contatos no chão, rolagem de verdade e tração em duas ou quatro rodas. Herda da moto o motor, o voo, os pousos e a empinada.
   Ele não deita na curva: o corpo pende para fora e o piloto joga o peso para dentro. Passou do limite, as rodas de dentro sobem e ele capota.
   rodas: 0 e 1 na frente, 2 e 3 atrás; par = esquerda, ímpar = direita. D e T continuam valendo como o eixo da frente e o de trás. */
import { Moto } from './fisica.js';
import { limitar, passoSuave, suave } from './util.js';

const G = 9.81, AMOSTRAS = [-.84, -.5, 0, .5, .84];

export class Quadriciclo extends Moto {
  colocar(x, z, rumo, v = 0) {
    this.rodas ??= [0, 1, 2, 3].map(i => ({ c: 0, e: 0, N: 0, F: 0, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, sobe: 0, lado: 0, dentro: 0, w: 0, chao: true, naFrente: i < 2, l: i & 1 ? 1 : -1 }));
    super.colocar(x, z, rumo, v); const p = this.p, A = this.pista.altura, cr = Math.cos(rumo), sr = Math.sin(rumo), h = (a, b) => A(x + cr * a + sr * b, z - sr * a + cr * b), q = p.quadri;
    const hd = [h(p.lf, -q.bD), h(p.lf, q.bD)], ht = [h(-p.lr, -q.bT), h(-p.lr, q.bT)]; this.arf = Math.atan2((hd[0] + hd[1] - ht[0] - ht[1]) / 2, p.L); this.rol = -Math.atan2(hd[1] - hd[0] + ht[1] - ht[0], 2 * (q.bD + q.bT));
    this.y = ((hd[0] + hd[1]) / 2 * p.lr + (ht[0] + ht[1]) / 2 * p.lf) / p.L + p.h * Math.cos(this.arf) * Math.cos(this.rol); this.inclina = 0; this.cT = p.x0T; this.dT = 0; this.tomba = 0;
    for (const R of this.rodas) { R.c = R.naFrente ? p.x0D : p.x0T; R.e = R.c; R.N = 0; R.w = v / (R.naFrente ? p.rd : p.rt); } return this;
  }

  /* quanto esta roda precisa subir, medida na direção da suspensão, para não entrar no chão. Negativo = ainda há vão */
  vao(R, dt) {
    const p = this.p, q = p.quadri, D = R.naFrente, r = D ? p.rd : p.rt, lx = D ? p.lf : -p.lr, lz = R.l * (D ? q.bD : q.bT), ly = -p.h + r - (D ? p.x0D : p.x0T), ca = Math.cos(this.arf), sa = Math.sin(this.arf), cl = Math.cos(this.rol), sl = Math.sin(this.rol), cr = Math.cos(this.rumo), sr = Math.sin(this.rumo), A = this.pista.lamas?.length ? (x, z) => this.chaoRoda(x, z) : this.pista.altura;
    const y1 = ly * cl - lz * sl, z1 = lz * cl + ly * sl, ao = lx * ca - y1 * sa, bx = this.x + cr * ao + sr * z1, bz = this.z - sr * ao + cr * z1, by = this.y + lx * sa + y1 * ca; let fundo = -1e9, qual = 0;
    for (const k of AMOSTRAS) { const d = k * r, e = A(bx + cr * d, bz - sr * d) - by + r * Math.sqrt(1 - k * k); if (e > fundo) { fundo = e; qual = d; } }
    R.x = bx; R.y = by; R.z = bz; if (fundo < -.25) { R.e = fundo; R.un = 1; return; }
    const px = bx + cr * qual, pz = bz - sr * qual, e = .32, sf = (A(px + cr * e, pz - sr * e) - A(px - cr * e, pz + sr * e)) / (2 * e), sd = (A(px + sr * e, pz + cr * e) - A(px - sr * e, pz - cr * e)) / (2 * e), l = 1 / Math.hypot(1, sf, sd);
    R.nx = (-sf * cr - sd * sr) * l; R.ny = l; R.nz = (sf * sr - sd * cr) * l; R.sobe = sf; R.lado = sd;
    R.un = Math.max(.42, (sr * sl - cr * cl * sa) * R.nx + cl * ca * R.ny + (sr * cl * sa + cr * sl) * R.nz); R.e = fundo * R.ny / R.un;
  }
  mola(c, vel, k, cam, curso) { const p = this.p; vel = limitar(vel, -6, 9); let F = k * Math.min(c, curso) + cam * (vel > 0 ? vel * .8 / (1 + .14 * vel) : vel * 1.05 / (1 - .5 * vel)); if (c > curso * .86) F += k * 5.5 * (c - curso * .86); if (this.carga > 0) F *= 1 - .22 * this.carga; return limitar(F, 0, p.m * G * 9); }
  /* suspensão de um eixo. Independente: cada roda com a sua mola. Rígido: as duas presas numa barra só, com um amortecedor no meio; quem cede para os lados é o pneu */
  eixo(E, R, X, k, cam, curso, rigido, dt) {
    const q = this.p.quadri;
    if (rigido) {
      const alto = Math.max(E.e, R.e), c = Math.max(0, (E.e + R.e) / 2, alto - q.folgaP), dif = R.e - E.e; if (alto <= 0) { this.cT = Math.max(0, this.cT - 4 * dt); E.N = R.N = 0; E.c = R.c = this.cT; E.chao = R.chao = false; this.dT = dif; }
      else { const N = this.mola(c, (c - this.cT) / dt, k, cam, curso), d = q.kP * dif / 2 + q.cP * limitar((dif - this.dT) / dt, -4, 4) / 2; this.cT = c; this.dT = dif; R.N = limitar(N / 2 + d, 0, N); E.N = N - R.N; E.c = R.c = c; for (const r of [E, R]) { r.chao = r.N > 0 && r.e > -.04; r.dentro = Math.max(0, c - curso); if (!r.chao) r.N = 0; } }
    } else for (const r of [E, R]) { if (r.e <= 0) { r.c = Math.max(0, r.c - 4 * dt); r.N = 0; r.chao = false; r.dentro = 0; continue; } r.N = this.mola(r.e, (r.e - r.c) / dt, k / 2, cam / 2, curso); r.c = r.e; r.chao = true; r.dentro = Math.max(0, r.c - curso); }
    if (!rigido && q.barra) { const d = limitar(q.barra * k * (R.c - E.c) / 2, -E.N - R.N, E.N + R.N) * .5; if (R.chao) R.N = Math.max(0, R.N + d); if (E.chao) E.N = Math.max(0, E.N - d); } // barra que amarra um lado ao outro: menos balanço
    /* o eixo visto como uma roda só: é o que o resto do jogo lê */
    const a = E.N + 1e-6, b = R.N + 1e-6, s = a + b; X.N = E.N + R.N; X.chao = E.chao || R.chao; X.c = (E.c + R.c) / 2; X.dentro = Math.max(E.chao ? E.dentro : 0, R.chao ? R.dentro : 0); for (const i of ['x', 'y', 'z']) X[i] = (E[i] + R[i]) / 2; if (X.chao) { for (const i of ['nx', 'ny', 'nz', 'sobe', 'lado']) X[i] = (E[i] * a + R[i] * b) / s; const l = 1 / Math.hypot(X.nx, X.ny, X.nz); X.nx *= l; X.ny *= l; X.nz *= l; }
  }

  sub(dt) {
    const p = this.p, q = p.quadri, c = this.cmd, D = this.D, T = this.T, W = this.rodas, cr = Math.cos(this.rumo), sr = Math.sin(this.rumo); let fx = 0, fy = -p.m * G, fz = 0, tA = 0, tR = 0;
    for (const R of W) this.vao(R, dt); this.eixo(W[0], W[1], D, p.kD, p.cD, p.curD, false, dt); this.eixo(W[2], W[3], T, p.kT, p.cT, p.curT, q.rigido, dt); if (T.chao && q.rigido) { const e = limitar(T.forca ?? 0, 0, 5000) * .3 * p.h / p.L; for (const R of [W[2], W[3]]) if (R.chao) R.N += e / 2; }
    const { freio, empina, folga, sobeT, J, torqueRoda } = this.motor(dt), chao = D.chao || T.chao, vf = this.frente;

    /* força num ponto do corpo: empurra o centro e gira nos dois sentidos */
    const poe = (R, fX, fY, fZ, desce) => { fx += fX; fy += fY; fz += fZ; const dx = R.x - this.x, dz = R.z - this.z, ry = R.y - this.y - desce, ao = dx * cr - dz * sr, la = dx * sr + dz * cr; tA += ao * fY - ry * (fX * cr - fZ * sr); tR += ry * (fX * sr + fZ * cr) - la * fY; };
    const tang = R => { const e = R.nx * cr - R.nz * sr, x = cr - R.nx * e, y = -R.ny * e, z = -sr - R.nz * e, l = 1 / Math.hypot(x, y, z); return [x * l, y * l, z * l]; };
    const anda = (R, d) => { const rx = R.x - this.x, rz = R.z - this.z, ry = R.y - this.y, ao = rx * cr - rz * sr; return (this.vx - this.wa * ry * cr + this.wr * rz) * d[0] + (this.vy + this.wa * ao) * d[1] + (this.vz + this.wa * ry * sr - this.wr * rx) * d[2]; };
    for (const R of W) if (R.N > 0) poe(R, R.N * R.nx, R.N * R.ny, R.N * R.nz, 0);

    /* tração: as rodas ligadas ao motor giram juntas e dividem a força conforme o peso em cima de cada uma */
    /* a traseira aliviou: o piloto solta um pouco o freio, senão o quadriciclo passa por cima da frente */ const alivia = limitar(T.N / (p.m * G * .16), this.assistencia >= 1 ? .06 : .4, 1);
    let trava = freio * (q.q4 ? 860 : 420) * q.forte * (this.noAr ? .6 : alivia) + this.rola * T.N * p.rt * .6; if (this.assistencia && T.chao && !D.chao) trava += limitar((empina - (this.alvoE !== null ? folga + .15 : c.corpo < -.3 ? .62 : .2)) * 4 + (this.alvoE === null ? this.wa * .3 : 0), 0, 1) * 900 * q.forte * Math.min(1, this.assistencia * 1.6);
    const mu = this.mu * p.trator * 1.08, uso = Math.min(.8, Math.abs(this.lateral) / (G * mu)), sobra = Math.sqrt(1 - uso * uso * .55), S = T.w * p.rt, k = .13; let soma = 0, dS = 0, esc = 0, peso = 0; this.patina = 0;
    for (let i = q.q4 ? 0 : 2; i < 4; i++) { const R = W[i]; R.F = 0; if (R.N <= 0) continue; const d = R.d = tang(R), vl = anda(R, d), base = Math.max(Math.abs(vl), 2.4), e = (S - vl) / base, disp = mu * R.N * sobra; R.F = disp * limitar(e / (Math.abs(e) + k) * (1 + k), -1, 1); soma += R.F; dS += disp * k * (1 + k) / (Math.abs(e) + k) ** 2 * p.rt / base; esc += Math.abs(e) * R.N; peso += R.N; }
    const tf = -Math.sign(T.w) * Math.min(trava, peso ? Math.abs(T.w) * J / dt + 1400 * q.forte : trava), antes = T.w;
    if (peso > 0) { const novo = T.w + dt * (torqueRoda + tf - soma * p.rt) / (J + dt * dS * p.rt); T.w = freio > .1 && T.w * novo < 0 ? 0 : novo; for (let i = q.q4 ? 0 : 2; i < 4; i++) { const R = W[i]; if (R.F) poe(R, R.F * R.d[0], R.F * R.d[1], R.F * R.d[2], (R.naFrente ? p.rd : p.rt) * .98); } this.patina = limitar((esc / peso - .12) * 1.4, 0, 1) * passoSuave(peso, 0, 700); T.forca = W[2].F + W[3].F; }
    else { T.w += dt * (torqueRoda + tf) / J; if (freio > .1 && antes * T.w < 0) T.w = 0; tA += limitar(p.Jr * 2.4 * (T.w - antes) / dt, -260, 230); }
    for (const R of [W[0], W[1]]) { // frente: gira com o chão e freia; na 4x4 ela também puxa
      if (R.N > 0) { const d = tang(R), vl = anda(R, d); R.w = vl / p.rd; const F = -Math.sign(vl) * Math.min(this.rola * R.N + freio * (q.q4 ? 60 : 300) * q.forte / p.rd * alivia * (this.assistencia ? limitar(1 + (this.arf - Math.atan(D.sobe)) * 6, .15, 1) : 1), this.mu * 1.05 * R.N * (q.q4 ? .4 : 1), Math.abs(vl) * p.m * .22 / dt); poe(R, F * d[0], F * d[1], F * d[2], p.rd * .98); } else R.w = q.q4 ? T.w * p.rt / p.rd : R.w * (1 - .15 * dt);
    }
    for (const R of [W[2], W[3]]) R.w = T.w; if (q.q4 && D.chao) for (const R of [W[0], W[1]]) R.w += (T.w * p.rt / p.rd - R.w) * this.patina; D.w = (W[0].w + W[1].w) / 2;

    /* empinando: mesmo caminho da moto */
    if (T.chao && (this.alvoE !== null || (this.baixa > 0 && !D.chao && this.assistencia))) { const cai = this.alvoE !== null && this.alvoE > Math.atan2(p.lr, p.h) + .3, wq = this.alvoE !== null ? limitar((this.alvoE - this.arf) * 3.4, -1.8, Math.min(1.9, .5 + this.tE * 5)) : -1.5, teto = p.m * G * p.lr * 1.7; if (!cai) tA += limitar(p.I * (wq - this.wa) * 24 - tA, this.alvoE === null ? 0 : -teto, teto); }

    /* aderência lateral. A força entra no pé do pneu: é ela que faz o corpo pender para fora e ergue as rodas de dentro */
    const N = this.Nm = suave(this.Nm ?? 0, D.N + T.N, 22, dt), vlat = this.vx * sr + this.vz * cr;
    if (chao) {
      const solta = 1 - .5 * this.patina * passoSuave(this.gas, .3, .9) - .3 * passoSuave(freio, .5, 1); let F = limitar(-vlat * p.m * 13, -this.mu * 1.06 * N * solta, this.mu * 1.06 * N * solta);
      const Nd = W[1].N + W[3].N, Ne = W[0].N + W[2].N, dentro = (F > 0 ? Nd : Ne) / Math.max(1, Nd + Ne); this.tomba = suave(this.tomba, passoSuave(dentro, .12, .015), 12, dt); /* com ajuda ele escorrega antes de virar e, se ainda assim pender, o guidão vai para o lado da queda: a roda passa por baixo do peso */
      { const a = limitar(this.assistencia, .74, 1), inc = this.rol + Math.atan((T.chao ? T : D).lado), cai = passoSuave(Math.abs(inc), .15, .38) * a; F *= 1 - .72 * this.tomba * a; F += (Math.sign(inc) * this.mu * N * .62 - F) * cai; }
      const en = D.chao ? D : T, e = en.nx * sr + en.nz * cr; let hy = 0, hs = 0; for (const R of W) { hy += (R.y - (R.naFrente ? p.rd : p.rt)) * R.N; hs += R.N; } hy = hs > 1 ? this.y - hy / hs : p.h; const X = F * (sr - en.nx * e), Y = F * -en.ny * e, Z = F * (cr - en.nz * e); fx += X; fy += Y; fz += Z; tR -= hy * (X * sr + Z * cr);
      const apoio = passoSuave(N, 0, p.m * G * .5) * (D.chao ? 1 : this.alvoE !== null ? (this.assistencia < 1 ? .5 : .95) : .3), alvo = this.curva * Math.max(vf, 0) * (1 + .5 * this.patina); this.wr = suave(this.wr, alvo, 7.2 * p.agil * (.12 + .88 * apoio) * (1 - .3 * (this.naLama ?? 0)), dt);
    } else this.tomba = suave(this.tomba, 0, 4, dt);
    if (this.empurra && chao) { const l = this.pista.fluxo(this.x, this.z); if (l) { fx += l[0] * this.empurra * p.m * .7; fz += l[1] * this.empurra * p.m * .7; } }
    const ar = .5 * 1.2 * p.arraste * 1.5 * this.v; fx -= ar * this.vx; fy -= ar * this.vy * .4; fz -= ar * this.vz;

    /* o piloto: peso para dentro da curva, para a frente na subida, para trás na descida */
    const ac = chao ? limitar(-this.wr * vf, -24, 24) : 0; this.lateral = suave(this.lateral, ac, 14, dt); this.inclina = suave(this.inclina, chao ? limitar(this.lateral / (G * .55) + limitar(c.dir, -1, 1) * .25 * passoSuave(vf, 1, 5), -1, 1) : 0, 6, dt); if (chao) tR += 82 * G * .2 * this.inclina * passoSuave(N, 0, p.m * G);
    const frenteBaixa = this.assistencia && chao ? Math.max(0, Math.atan((D.chao ? D : T).sobe ?? 0) - this.arf - .14) : 0, corpo = this.alvoE !== null ? 0 : limitar(c.corpo + (this.assistencia && chao ? limitar(this.gas * .5 * passoSuave(12 - vf, 0, 8) + empina * 1.5, 0, .9) * (c.corpo < -.3 ? 0 : 1) - Math.min(1, frenteBaixa * 2.4) : 0), -1, 1); this.peso = this.alvoE !== null ? -.85 : corpo;
    if (frenteBaixa && this.wa < 0) tA -= this.wa * p.I * 16 * Math.min(1, this.assistencia * 1.4) * Math.min(1, frenteBaixa * 5); if (chao) tA -= corpo * 82 * G * .27 * passoSuave(N, 0, p.m * G); else this.noVoo(dt, corpo);
    if (!this.noAr) { tA -= this.wa * 30; tR -= this.wl * 26; }

    this.vx += fx / p.m * dt; this.vy += fy / p.m * dt; this.vz += fz / p.m * dt; this.wa = limitar(this.wa + tA / p.I * dt, this.gira ? -9 : -7, this.gira ? 9 : 7); this.wl = limitar(this.wl + tR / q.Ix * dt, -8, 8); if (this.assistencia >= 1 && this.wa > 0 && (this.alvoE !== null || T.chao)) this.wa = Math.min(this.wa, Math.max(.15, ((this.alvoE ?? sobeT + .5) + .25 - this.arf) * 9));
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; this.arf += this.wa * dt; this.rumo += this.wr * dt; this.rol += this.wl * dt;
    const fundo = Math.max(D.chao ? D.dentro : 0, T.chao ? T.dentro : 0); if (fundo > .02) { const R = (D.chao ? D.dentro : 0) > (T.chao ? T.dentro : 0) ? D : T, vn = this.vx * R.nx + this.vy * R.ny + this.vz * R.nz; if (vn < 0) { this.vx -= vn * R.nx * .5; this.vy -= vn * R.ny * .5; this.vz -= vn * R.nz * .5; } this.y += (fundo - .02) * .35; }
    this.voou(chao, dt);
  }
  /* no ar ele quase não vira de lado; a ajuda chega ao chão com as quatro rodas juntas */
  noVoo(dt, corpo) {
    const c = this.cmd, d = limitar(c.dir, -1, 1); c.dir = d * .4; super.noVoo(dt, corpo); c.dir = d; const a = this.assistencia, A = this.pista.altura, sr = Math.sin(this.rumo), cr = Math.cos(this.rumo), t = .25, x = this.x + this.vx * t, z = this.z + this.vz * t, chao = -Math.atan((A(x + sr * .5, z + cr * .5) - A(x - sr * .5, z - cr * .5)));
    this.wl += ((limitar(chao, -.5, .5) + d * .16 - this.rol) * (4 + 22 * a) - this.wl * (1.2 + 6 * a)) * dt;
  }
  depois(dt) {
    super.depois(dt); if (this.caida) return; const X = this.T.chao ? this.T : this.D, inc = this.rol + (X.chao ? Math.atan(X.lado) : 0); if (Math.abs(inc) > (X.chao ? .98 : 1.7)) this.cair('capotou de lado');
    else if (this.assistencia >= 1 && X.chao && Math.abs(inc) > .3) this.wl -= Math.sign(inc) * Math.min(1, (Math.abs(inc) - .3) * 4) * 9 * dt; // com ajuda, o piloto se pendura do lado alto
  }
}

/* escolhe a física pelo número de rodas da ficha */
export const criarFisica = (f, pista) => f.quadri ? new Quadriciclo(f, pista) : new Moto(f, pista);
