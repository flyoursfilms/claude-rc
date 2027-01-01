/* Física da moto. Corpo rígido no plano da moto (altura, avanço, empino) com duas suspensões de verdade, motor com marchas,
   roda traseira que patina, atrito com limite, e o equilíbrio do piloto por cima. Só números: não conhece o desenho.
   Eixos do corpo: x = frente, y = cima, z = direita. Ângulos: rumo (giro para a esquerda > 0), arf (frente sobe > 0), rol (deita à direita > 0). */
import { limitar, mistura, passoSuave, suave, giroCurto, TAU } from './util.js';

const G = 9.81, SUB = 4, RPM = 60 / TAU;
/* contas que se repetem centenas de vezes por quadro escrevem sempre nas mesmas listas: nada vira lixo de memória */
const FT = new Float64Array(4), TG = new Float64Array(3), VP = new Float64Array(3), FM = {};
const mola = (R, u, k, cam, curso, p, carga) => { if (!u) return; const vel = limitar(R.vel, -6, 9); let F = k * Math.min(R.c, curso) + cam * (vel > 0 ? vel * .8 / (1 + .14 * vel) : vel * 1.05 / (1 - .5 * vel)); if (R.c > curso * .86) F += k * 5.5 * (R.c - curso * .86); if (carga > 0) F *= 1 - .22 * carga; R.N = limitar(F, 0, p.m * G * 9) / u; };
const tang = (R, cr, sr) => { const e = R.nx * cr - R.nz * sr, x = cr - R.nx * e, y = -R.ny * e, z = -sr - R.nz * e, l = 1 / Math.sqrt(x * x + y * y + z * z); TG[0] = x * l; TG[1] = y * l; TG[2] = z * l; return TG; };
const vPonto = (m, R, cr, sr) => { const rx = R.x - m.x, rz = R.z - m.z, ry = R.y - m.y, ao = rx * cr - rz * sr; VP[0] = m.vx - m.wa * ry * cr + m.wr * rz; VP[1] = m.vy + m.wa * ao; VP[2] = m.vz + m.wa * ry * sr - m.wr * rx; return VP; };
/* FT junta força (x, y, z) e torque */
const aplica = (m, R, r, F, d, cr, sr) => { const a = F * d[0], b = F * d[1], c = F * d[2]; FT[0] += a; FT[1] += b; FT[2] += c; const ao = (R.x - m.x) * cr - (R.z - m.z) * sr, ry = R.y - m.y - r * .98; FT[3] += ao * b - ry * (a * cr - c * sr); };
const normal = (m, R, cr, sr) => { FT[0] += R.N * R.nx; FT[1] += R.N * R.ny; FT[2] += R.N * R.nz; const ao = (R.x - m.x) * cr - (R.z - m.z) * sr, ry = R.y - m.y; FT[3] += ao * R.N * R.ny - ry * R.N * (R.nx * cr - R.nz * sr); };
const AMOSTRAS = [-.86, -.62, -.34, 0, .34, .62, .86]; // pontos da roda conferidos contra o chão: ela sobe na quina, não atravessa

/* ---------- da ficha da moto para os números da física ---------- */
export function preparar(f) {
  const cv = f.cv, wP = f.rpmPot / RPM, Pmax = cv * 735.5, tPot = Pmax / wP, tMax = Math.max(f.nm, tPot * 1.02), lim = f.corte;
  /* curva de torque passando pelos dois pontos da ficha (torque máximo e potência máxima) */
  const curva = [[0, .42 * tMax], [.16 * lim, .6 * tMax], [f.rpmTorque * .62, .86 * tMax], [f.rpmTorque, tMax], [f.rpmPot, tPot], [Math.max(lim, f.rpmPot * 1.04), tPot * .8]].sort((a, b) => a[0] - b[0]);
  const torque = rpm => { let i = 1; while (i < curva.length - 1 && curva[i][0] < rpm) i++; const [a, u] = curva[i - 1], [b, v] = curva[i], t = passoSuave(rpm, a, b); return u + (v - u) * t; };
  const rr = f.rodaT / 2, n = f.marchas ?? 5, v1 = (f.v1 ?? 42) / 3.6, vn = f.vmax / 3.6, rel = []; // velocidade no corte de cada marcha, em progressão
  for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0, v = v1 * (vn / v1) ** (k ** .86); rel.push(lim / RPM / (v / rr)); }
  /* automática (scooter e quadriciclos com correia): uma marcha só, que muda de relação sem degrau e mantém o motor na rotação que o gás pede */
  const cvt = f.cvt ? { min: lim / RPM / (vn / rr), max: f.rpmPot / RPM / (v1 / rr), anda: f.rpmTorque * .74, puxa: f.rpmPot * .98 } : null; if (cvt) rel.splice(0, 9, cvt.max);
  const m = f.peso + 82, L = f.entre, h = f.cg ?? .72, lr = L * (f.divide ?? .47), lf = L - lr, curso = f.curso ?? .26, curD = f.cursoD ?? curso, afunda = .32;
  const pesoD = m * G * lr / L, pesoT = m * G * lf / L, kD = pesoD / (curD * afunda), kT = pesoT / (curso * afunda), z = f.amorte ?? .4;
  /* quadriciclo: meia bitola de cada eixo, inércia de rolagem, pneu mole e o quanto ele aguenta de curva antes de erguer as rodas de dentro */
  const Q = f.quadri, quadri = Q ? { q4: Q.tracao === 4, bD: Q.bitolaD / 2, bT: Q.bitolaT / 2, meia: Math.max(Q.bitolaD, Q.bitolaT) / 2 + .13, rigido: !!Q.eixo, Ix: m * .125, kP: m * G / 4 / .026, cP: .55 * Math.sqrt(m * G / 4 / .026 * m / 4), folgaP: .026, barra: Q.barra ?? 0, tomba: (Math.min(Q.bitolaD, Q.bitolaT) / 2 + 82 / m * .2) / h, forte: m / 285 } : null;
  return {
    cvt, quadri, raio: Q ? 3 : 2.6, ritmo: Q ? .96 * Math.sqrt(Math.min(1, quadri.tomba * .88)) : 1, lameiro: f.lameiro ?? 1, f, torque, rel, lim, lenta: f.lenta ?? lim * .15, m, I: m * (.27 + .05 * (L - 1.4)), L, h, lr, lf, rd: f.rodaD / 2, rt: rr, curD, curT: curso, x0D: curD * afunda, x0T: curso * afunda, kD, kT,
    cD: 2 * z * Math.sqrt(kD * m * lr / L), cT: 2 * z * Math.sqrt(kT * m * lf / L), Je: .0045 * (f.cc / 250) ** .75 * Math.max(1, (f.cil ?? 1) * .62), Jr: .62 + .1 * (f.peso - 110) / 50, arraste: f.arraste ?? .42, agil: f.agil ?? 1, trator: f.trator ?? 1, teto: f.teto ?? 0,
  };
}

export class Moto {
  constructor(ficha, pista) {
    this.trocar(ficha); this.pista = pista; this.piso = {}; this.pisoD = {};
    this.assistencia = 1; // 1 = ajuda a pousar e a não empinar; 0 = simulação
    this.cmd = { gas: 0, freio: 0, dir: 0, corpo: 0, pulo: 0, empina: 0, marcha: 0 }; // corpo: -1 = peso atrás, 1 = peso na frente; empina: botão de empinar
    this.D = { c: 0, N: 0, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, chao: true, giro: 0, w: 0, seco: 0 }; this.T = { ...this.D };
    this.mu = 1; this.rola = .02; this.curva = 0; this.eventos = []; this.colocar(0, 0, 0);
  }
  trocar(ficha) { this.ficha = ficha; this.p = preparar(ficha); }
  /* põe a moto em (x, z) apontada para o rumo, parada ou andando, já apoiada nas molas */
  colocar(x, z, rumo, v = 0) {
    const p = this.p; Object.assign(this, { x, z, rumo, vx: Math.cos(rumo) * v, vy: 0, vz: -Math.sin(rumo) * v, wa: 0, wr: 0, wl: 0, rol: 0, marcha: v > 6 && p.rel.length > 1 ? 2 : 1, g: p.cvt ? limitar(p.cvt.anda / RPM / Math.max(v / p.rt, .5), p.cvt.min, p.cvt.max) : 0, troca: 0, rpm: p.lenta, gas: 0, ar: 0, noAr: false, lat: 0, patina: 0, carga: 0, whip: 0, impacto: 0, caida: null, puxa: 0, empurra: 0, afunda: 1, liso: 0, naLama: 0, solta: 0, fora: 0, tempoAr: 0, girado: 0, vs: 0, vento: 0, lateral: 0, saiuEm: null, dist: 0, alvoE: null, tE: 0, baixa: 0, roda1: null, alvoS: null, tS: 0, baixaS: 0, rodaF: null, gira: null });
    const f = [Math.cos(rumo), -Math.sin(rumo)], hd = this.pista.altura(x + f[0] * p.lf, z + f[1] * p.lf), ht = this.pista.altura(x - f[0] * p.lr, z - f[1] * p.lr);
    this.arf = Math.atan2(hd - ht, p.L); this.y = (hd * p.lr + ht * p.lf) / p.L + p.h * Math.cos(this.arf);
    this.D.w = v / p.rd; this.T.w = v / p.rt; this.D.c = p.x0D; this.T.c = p.x0T; this.D.N = this.T.N = 0; if (v) this.vy = v * Math.sin(this.arf); return this;
  }
  get v() { return Math.hypot(this.vx, this.vy, this.vz); }
  /* o que o painel mostra: ponto morto, D na automática ou o número da marcha */
  get letra() { return this.rpm < this.p.lenta * 1.05 && this.v < .5 ? 'N' : this.p.cvt ? 'D' : String(this.marcha); }
  /* curva mais fechada possível nesta velocidade: raio do guidão no devagar, aderência (ou o limite de capotar) no rápido */
  kMax(v) { const p = this.p; return Math.min(1 / p.raio, G * (p.quadri ? Math.min(this.mu, this.limite4) : this.mu) * 1.06 / Math.max(v * v, 9)); }
  get limite4() { return this.p.quadri.tomba * (this.assistencia >= 1 ? .84 : .92); }
  /* velocidade para a frente da moto, m/s */
  get frente() { return this.vx * Math.cos(this.rumo) - this.vz * Math.sin(this.rumo); }

  passo(dt) { this.eventos.length = 0; if (this.caida) return; const n = dt / SUB; this.antes(dt); for (let i = 0; i < SUB && !this.caida; i++) this.sub(n); this.depois(dt); }

  /* decisões tomadas uma vez por quadro: marcha, piso, direção pedida */
  antes(dt) {
    const p = this.p, c = this.cmd, P = this.pista.piso(this.x, this.z, this.piso), S = this.pista.def.solo ?? { pista: { mu: 1, rola: .02 }, fora: { mu: .8, rola: .05 } };
    this.mu = mistura(S.fora.mu, S.pista.mu, P.pista) * (1 - .1 * P.solto) * (P.poca > .4 ? .82 : 1); this.rola = mistura(S.fora.rola, S.pista.rola, P.pista) + P.solto * .012 + P.poca * .03 + Math.min(P.agua, .8) * .5;
    if (this.pista.trilha) this.terreno(P, dt);
    const v = Math.max(0, this.frente), alvoGas = limitar(c.gas, 0, 1); this.gas = suave(this.gas, alvoGas, alvoGas > this.gas ? 16 : 22, dt);
    /* câmbio automático: sobe perto do corte, desce antes de o motor morrer; no ar não troca */
    this.troca = Math.max(0, this.troca - dt); this.desdeTroca = (this.desdeTroca ?? 9) + dt; const rpmDe = g => Math.max(v, this.T.chao && this.patina < .35 ? this.T.w * p.rt : 0) / p.rt * p.rel[g - 1] * RPM;
    if (p.cvt) this.g = suave(this.g, limitar(mistura(p.cvt.anda, p.cvt.puxa, passoSuave(this.gas, .05, .8)) / RPM / Math.max(this.T.w, .5), p.cvt.min, p.cvt.max), 7, dt);
    else if (!this.troca && !this.noAr) {
      if (this.marcha < p.rel.length && rpmDe(this.marcha) > p.lim * (this.gas > .5 ? .955 : .8)) { this.marcha++; this.troca = .1; this.desdeTroca = 0; this.eventos.push({ tipo: 'marcha', sobe: true }); }
      else if (this.marcha > 1 && this.desdeTroca > (this.gas > .5 ? .7 : .22) && rpmDe(this.marcha - 1) < p.lim * (this.gas > .6 ? .8 : .56)) { this.marcha--; this.troca = .08; this.desdeTroca = 0; this.eventos.push({ tipo: 'marcha', sobe: false }); }
    }
    /* quanto a curva pode fechar: guidão no devagar, aderência e barranco no rápido */
    const s = limitar(c.dir, -1, 1), n = this.D.chao ? this.D : this.T, rx = Math.sin(this.rumo), rz = Math.cos(this.rumo), banca = limitar((n.nx * rx + n.nz * rz) / Math.max(.4, n.ny) * Math.sign(s || 1), -.5, 1.1); // barranco que segura a moto na curva
    const mc = p.quadri ? Math.min(this.mu, this.limite4) : this.mu, aMax = G * limitar((mc * .93 + banca) / Math.max(.4, 1 - mc * .8 * Math.max(0, banca)), .35, 1.75), kMax = Math.min(1 / p.raio, aMax * 1.06 / Math.max(v * v, 9)); this.curva = -s * kMax * p.agil ** .3 + this.puxa; // rumo positivo = esquerda
    this.preparo(dt); this.empinar(dt);
  }
  /* empinar: o ângulo que o piloto procura quando puxa o guidão. Com ajuda ele para antes do ponto de equilíbrio e segura; peso para trás sobe mais, freio baixa.
     Sem ajuda não há ponto seguro: o gás levanta, o freio de trás baixa, e quem passa do equilíbrio cai de costas */
  empinar(dt) {
    const p = this.p, c = this.cmd, v = this.frente, sobe = this.T.chao ? Math.atan(this.T.sobe ?? 0) : 0, eq = Math.atan2(p.lr, p.h), tinha = this.alvoE; this.baixa = Math.max(0, this.baixa - dt); this.tE = tinha === null ? 0 : this.tE + dt;
    if (c.empina && !this.noAr && (this.T.chao || tinha !== null) && (v > 1.6 || this.gas > .25)) {
      if (this.assistencia >= 1) this.alvoE = limitar(Math.max(sobe + .2, Math.min(eq * mistura(.86, .62, passoSuave(v, 14, 32)) - c.corpo * .2 - limitar(c.freio, 0, 1) * .5, sobe + .8)), sobe + .1, eq + .06);
      else this.alvoE = (tinha ?? Math.max(this.arf, sobe + .34)) + dt * (this.gas * .56 - limitar(c.freio, 0, 1) * 1.9 - c.corpo * .8 - .22);
    } else { if (tinha !== null) this.baixa = 1.3; this.alvoE = null; }
    /* RL: peso todo na frente e freio. A traseira sobe e para num ponto seguro; sem ajuda ela continua subindo enquanto a pessoa segura */
    const S = this.D.chao ? Math.atan(this.D.sobe ?? 0) : 0; if (!p.quadri && !p.cvt && this.alvoE === null && c.corpo > .55 && c.freio > .45 && this.D.chao && v > (this.alvoS === null ? 6.5 : 2.2) && v < 24 && Math.abs(this.lateral) < 5) { this.tS = this.alvoS === null ? 0 : this.tS + dt; this.alvoS = S - Math.min(.62, .2 + this.tS * .9) - (this.assistencia >= 1 ? 0 : Math.max(0, this.tS - .8) * .5); } else { if (this.alvoS !== null) this.baixaS = 1; this.alvoS = null; } this.baixaS = Math.max(0, this.baixaS - dt);
  }
  /* pedra molhada, lama e correnteza. Devagar e reto passa; rápido, virando ou freando forte, a moto escorrega */
  terreno(P, dt) {
    const p = this.p, v = Math.max(0, this.frente), liso = P.laje, lama = Math.min(1, P.lama / .16), t = (this.relogio = (this.relogio ?? 0) + dt); this.puxa = 0; this.empurra = 0; this.liso = liso; this.naLama = lama; this.afunda = mistura(1, .5, passoSuave(v, 4, 13));
    if (P.agua > .05) this.rola += P.agua * Math.max(0, v - 6) * .02;
    if (liso > .05) { const mu = mistura(.62, .3, passoSuave(v, 3.2, 10.5)); this.mu = mistura(this.mu, mu, liso); this.puxa += (Math.sin(t * 7.3) + Math.sin(t * 11.9 + 1)) * .012 * liso * passoSuave(v, 3.5, 9); }
    if (lama > .04) { this.mu = mistura(this.mu, Math.min(this.mu, mistura(.56, .32, passoSuave(v, 5.5, 11.5)) * p.lameiro), lama); this.rola = Math.min(.2, this.rola + lama * (.085 + .075 * (1 - passoSuave(v, 1.4, 5)) + .07 * passoSuave(v, 7, 12))); this.puxa += (Math.sin(t * 5.1 + .7) * .5 + Math.sin(t * 8.7) * .3 + Math.sin(t * 2.6 + 2) * .45) * .17 * lama * passoSuave(v, 4.8, 10.5); }
    if (P.corrente > .015) this.empurra = Math.min(1, P.corrente / .1) * 1.15; // m/s² no sentido da água
  }
  /* pulo: segurar comprime a suspensão; soltar na crista da rampa joga a moto para cima */
  preparo(dt) {
    const c = this.cmd, chao = this.D.chao || this.T.chao;
    if (c.pulo && chao) this.carga = Math.min(1, this.carga + dt * 2.6);
    else if (this.carga > 0) { if (!c.pulo && chao && this.carga > .15) { const f = this.carga * 1.75; this.vy += f; this.wa += .18 * f; this.eventos.push({ tipo: 'pulo', forca: this.carga }); } this.carga = 0; }
  }

  /* contato de uma roda: quanto a mola precisa encolher para o disco não entrar no chão */
  roda(R, lx, r, curso, x0, dt) {
    const p = this.p, ca = Math.cos(this.arf), sa = Math.sin(this.arf), cr = Math.cos(this.rumo), sr = Math.sin(this.rumo), ly = -p.h + r - x0, A = this.pista.lamas?.length ? this.naRoda ??= (x, z) => this.chaoRoda(x, z) : this.pista.altura;
    const ao = lx * ca - ly * sa, alto = lx * sa + ly * ca, bx = this.x + cr * ao, bz = this.z - sr * ao, by = this.y + alto; let fundo = -1e9, qual = 0;
    for (const k of AMOSTRAS) { const d = k * r, e = A(bx + cr * d, bz - sr * d) - by + r * Math.sqrt(1 - k * k); if (e > fundo) { fundo = e; qual = d; } }
    R.x = bx; R.y = by; R.z = bz;
    if (fundo <= 0) { R.vel = 0; R.c = Math.max(0, R.c - 4 * dt); R.N = 0; R.chao = false; return 0; }
    const px = bx + cr * qual, pz = bz - sr * qual, e = .32, sf = (A(px + cr * e, pz - sr * e) - A(px - cr * e, pz + sr * e)) / (2 * e), sl = (A(px + sr * e, pz + cr * e) - A(px - sr * e, pz - cr * e)) / (2 * e), l = 1 / Math.sqrt(1 + sf * sf + sl * sl);
    R.nx = (-sf * cr - sl * sr) * l; R.ny = l; R.nz = (sf * sr - sl * cr) * l; R.sobe = sf; R.lado = sl;
    const un = Math.max(.42, -sa * cr * R.nx + ca * R.ny + sa * sr * R.nz), c = fundo * R.ny / un, vel = (c - R.c) / dt; R.c = c; R.chao = true; R.dentro = Math.max(0, c - curso); R.vel = vel; return un;
  }

  /* altura em que a roda se apoia: na lama ela afunda; o resto é o próprio chão */
  chaoRoda(x, z) { const P = this.pista; return P.altura(x, z) - P.fundoLama(x, z) * this.afunda; }

  /* motor, embreagem e o torque que chega na roda de tração */
  motor(dt) {
    const p = this.p, c = this.cmd, D = this.D, T = this.T;
    const g = p.cvt ? this.g : p.rel[this.marcha - 1], freio = limitar(c.freio, 0, 1), rpmRoda = T.w * g * RPM, embreia = p.lim * (.3 + .3 * this.gas); let tm;
    if (this.troca > 0) tm = -p.torque(rpmRoda) * .05;
    else if (rpmRoda < embreia) tm = p.torque(embreia) * this.gas * .95; // embreagem patinando na arrancada
    else tm = rpmRoda > p.lim ? -.25 * p.torque(p.lim) : p.torque(rpmRoda) * this.gas - (1 - this.gas) * p.torque(p.lim) * (.05 + .13 * rpmRoda / p.lim);
    const sobeT = T.chao ? Math.atan(T.sobe ?? 0) : this.arf, empina = this.arf - sobeT, folga = this.alvoE !== null ? this.alvoE - sobeT + .12 : c.corpo < -.3 ? .5 : .05; if (this.assistencia && T.chao && D.N < 250 && tm > 0) tm *= limitar(1.1 - this.assistencia * (Math.max(0, empina - folga) * 6 + (this.alvoE === null ? Math.max(0, this.wa) * .42 : 0)), .04, 1); // embreagem dosada: a frente sobe um palmo, não vira
    const rpmAlvo = Math.max(p.lenta, this.troca > 0 ? rpmRoda * .92 : rpmRoda < embreia ? mistura(p.lenta, embreia, passoSuave(this.gas, 0, .4)) : rpmRoda); this.rpm = suave(this.rpm, Math.min(rpmAlvo, p.lim * 1.02), 38, dt); this.cortando = rpmRoda > p.lim;
    FM.tm = tm; FM.g = g; FM.freio = freio; FM.empina = empina; FM.folga = folga; FM.sobeT = sobeT; FM.J = p.Jr + p.Je * g * g * (this.troca > 0 ? 0 : 1); FM.torqueRoda = Math.min(tm * g * .9, p.teto && this.assistencia >= .5 ? p.teto * p.m * G * p.rt : 1e9); return FM; // teto: controle eletrônico de tração, em g
  }

  sub(dt) {
    const p = this.p, c = this.cmd, D = this.D, T = this.T, cr = Math.cos(this.rumo), sr = Math.sin(this.rumo);
    const uD = this.roda(D, p.lf, p.rd, p.curD, p.x0D, dt), uT = this.roda(T, -p.lr, p.rt, p.curT, p.x0T, dt); FT[0] = 0; FT[1] = -p.m * G; FT[2] = 0; FT[3] = 0;
    mola(D, uD, p.kD, p.cD, p.curD, p, this.carga); mola(T, uT, p.kT, p.cT, p.curT, p, this.carga); if (T.chao) T.N += limitar(T.forca ?? 0, 0, 4000) * .42 * p.h / p.L; // a corrente puxa a balança para baixo: a traseira não senta na arrancada

    const { tm, g, freio, empina, folga, sobeT, J, torqueRoda } = this.motor(dt);

    let freioT = freio * 330 * (this.noAr ? .8 : 1) + this.rola * T.N * p.rt * .6; this.patina = 0; if (this.assistencia && T.chao && !D.chao) freioT += limitar((empina - (this.alvoE !== null ? folga + .15 : c.corpo < -.3 ? .62 : .2)) * 4 + (this.alvoE === null ? this.wa * .3 : 0), 0, 1) * 900 * Math.min(1, this.assistencia * 1.6); // toque no freio de trás: a frente desce
    if (T.chao && T.N > 0) {
      normal(this, T, cr, sr); const d = tang(T, cr, sr), vp = vPonto(this, T, cr, sr), vl = vp[0] * d[0] + vp[1] * d[1] + vp[2] * d[2], mu = this.mu * p.trator * 1.08, base = Math.max(Math.abs(vl), 2.4);
      const esc = (T.w * p.rt - vl) / base, k = .13, curva = esc / (Math.abs(esc) + k) * (1 + k), lateralUso = Math.min(.8, Math.abs(this.lateral) / (G * mu)), disp = mu * T.N * Math.sqrt(1 - lateralUso ** 2 * .55); // o que a curva usa falta para acelerar
      const F = disp * limitar(curva, -1, 1), dF = disp * k * (1 + k) / (Math.abs(esc) + k) ** 2 * p.rt / base, tf = -Math.sign(T.w) * Math.min(freioT, Math.abs(T.w) * J / dt + 900);
      const dw = dt * (torqueRoda + tf - F * p.rt) / (J + dt * dF * p.rt), novo = T.w + dw; T.w = freio > .1 && T.w * novo < 0 ? 0 : novo; aplica(this, T, p.rt, F, d, cr, sr); this.patina = limitar((Math.abs(esc) - .12) * 1.4, 0, 1) * passoSuave(T.N, 0, 500); T.forca = F;
    } else { // no ar: girar ou travar a roda empurra o corpo para o lado oposto. É assim que o piloto acerta a frente
      const tf = -Math.sign(T.w) * freioT, antes = T.w; T.w += dt * (torqueRoda + tf) / J; if (freio > .1 && antes * T.w < 0) T.w = 0; FT[3] += limitar(p.Jr * 1.55 * (T.w - antes) / dt, -170, 150);
    }
    if (D.chao && D.N > 0) {
      normal(this, D, cr, sr); const d = tang(D, cr, sr), vp = vPonto(this, D, cr, sr), vl = vp[0] * d[0] + vp[1] * d[1] + vp[2] * d[2]; D.w = vl / p.rd;
      let F = -Math.sign(vl) * Math.min(this.rola * D.N + freio * 520 / p.rd * (this.assistencia ? limitar(1 + (this.arf - Math.atan(D.sobe)) * 6, .15, 1) : 1), this.mu * 1.05 * D.N, Math.abs(vl) * p.m * .45 / dt); aplica(this, D, p.rd, F, d, cr, sr);
    } else D.w *= 1 - .15 * dt;
    let fx = FT[0], fy = FT[1], fz = FT[2], torque = FT[3];

    /* empinando: os braços e a embreagem dão o giro que falta para a frente chegar ao ângulo e parar nele. Ao soltar, a frente desce macia */
    if (T.chao && (this.alvoE !== null || (this.baixa > 0 && !D.chao && this.assistencia))) { const cai = this.alvoE !== null && this.alvoE > Math.atan2(p.lr, p.h) + .3, wq = this.alvoE !== null ? limitar((this.alvoE - this.arf) * 3.4, -1.8, Math.min(1.9, .5 + this.tE * 5)) : -1.5, teto = p.m * G * p.lr * 1.7; if (!cai) torque += limitar(p.I * (wq - this.wa) * 24 - torque, this.alvoE === null ? 0 : -teto, teto); }

    if (D.chao && (this.alvoS !== null || (this.baixaS > 0 && !T.chao))) { const wq = this.alvoS !== null ? limitar((this.alvoS - this.arf) * 5, -2.2, 1.6) : 1.5; torque += limitar(p.I * (wq - this.wa) * 26 - torque, -p.m * G * p.lf * 1.9, p.m * G * p.lf * 1.5); }
    /* aderência lateral: puxa a velocidade para onde a moto aponta, até o limite do chão */
    const N = this.Nm = suave(this.Nm ?? 0, D.N + T.N, 22, dt), vlat = this.vx * sr + this.vz * cr, chao = D.chao || T.chao, vf = this.frente;
    if (chao) {
      const solta = 1 - .42 * this.patina * passoSuave(this.gas, .3, .9) - .3 * passoSuave(freio, .5, 1) * (T.chao ? 1 : 0), lim = this.mu * 1.12 * N * solta, F = limitar(-vlat * p.m * 13, -lim, lim), en = (D.chao ? D : T), e = en.nx * sr + en.nz * cr;
      fx += F * (sr - en.nx * e); fy += F * -en.ny * e; fz += F * (cr - en.nz * e);
      const apoio = passoSuave(N, 0, p.m * G * .5) * (D.chao ? 1 : this.alvoE !== null ? (this.assistencia < 1 ? .72 : 1.15) : .35), escapa = -Math.sign(this.curva) * 0 + this.curva * vf * .5 * this.patina, alvo = this.curva * Math.max(vf, 0) + escapa; // patinando, a traseira escorrega e fecha a curva
      this.wr = suave(this.wr, alvo, 8.5 * p.agil * (.12 + .88 * apoio) * (1 - .42 * (this.naLama ?? 0)), dt); // na lama a moto demora a obedecer
    }
    if (this.empurra && chao) { const l = this.pista.fluxo(this.x, this.z); if (l) { fx += l[0] * this.empurra * p.m; fz += l[1] * this.empurra * p.m; } }
    const ar = .5 * 1.2 * p.arraste * 1.5 * this.v; fx -= ar * this.vx; fy -= ar * this.vy * .4; fz -= ar * this.vz;
    /* peso do piloto para a frente ou para trás; coice da traseira: com ajuda, ele segura jogando o corpo para trás */
    const frenteBaixa = this.assistencia && chao ? Math.max(0, Math.atan((D.chao ? D : T).sobe ?? 0) - this.arf - .14) : 0;
    const corpo = this.alvoE !== null ? 0 : limitar(c.corpo + (this.assistencia && chao ? limitar(this.gas * .5 * passoSuave(12 - vf, 0, 8) + empina * 1.5, 0, .9) * (c.corpo < -.3 ? 0 : 1) - Math.min(1, frenteBaixa * 2.4) : 0), -1, 1); this.peso = this.alvoE !== null ? -.85 : corpo; if (frenteBaixa && this.wa < 0) torque -= this.wa * p.I * 16 * Math.min(1, this.assistencia * 1.4) * Math.min(1, frenteBaixa * 5); if (chao) torque -= corpo * 82 * G * .27 * passoSuave(N, 0, p.m * G); else this.noVoo(dt, corpo);
    if (this.noAr === false) torque -= this.wa * 24;

    this.vx += fx / p.m * dt; this.vy += fy / p.m * dt; this.vz += fz / p.m * dt; this.wa += torque / p.I * dt; this.wa = limitar(this.wa, this.gira ? -9 : -7, this.gira ? 9 : 7); if (this.assistencia >= 1 && this.wa > 0 && (this.alvoE !== null || T.chao)) this.wa = Math.min(this.wa, Math.max(.15, ((this.alvoE ?? sobeT + .5) + .25 - this.arf) * 9)); // um buraco não joga a frente para além do ponto seguro
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; this.arf += this.wa * dt; this.rumo += this.wr * dt;
    /* fim de curso: o que sobrou vira pancada, não mola */
    const fundo = Math.max(D.chao ? D.dentro : 0, T.chao ? T.dentro : 0); if (fundo > .02) { const R = (D.chao ? D.dentro : 0) > (T.chao ? T.dentro : 0) ? D : T, vn = this.vx * R.nx + this.vy * R.ny + this.vz * R.nz; if (vn < 0) { this.vx -= vn * R.nx * .5; this.vy -= vn * R.ny * .5; this.vz -= vn * R.nz * .5; } this.y += (fundo - .02) * .35; }

    /* inclinação: a que equilibra a curva; no ar, a do whip */
    const ac = chao ? limitar(-this.wr * vf, -24, 24) : 0; this.lateral = suave(this.lateral, ac, 14, dt);
    const alvoRol = chao ? Math.atan(this.lateral / G) * 1.02 + limitar(c.dir, -1, 1) * .16 * passoSuave(vf, 1, 5) : this.whip * .95; const k = chao ? 95 : this.volta < 1 ? 80 : 46, z = chao ? 17 : this.volta < 1 ? 16 : 11, solto = chao ? 1.05 : 1.36;
    this.wl += ((limitar(alvoRol, -solto, solto) - this.rol) * k - this.wl * z) * dt; this.rol += this.wl * dt;

    this.voou(chao, dt);
  }
  /* conta o tempo sem tocar o chão: vira salto e, na volta, pouso */
  voou(chao, dt) {
    const D = this.D, T = this.T; const estava = this.noAr; if (chao) this.rampa = Math.max(D.chao ? D.sobe ?? 0 : 0, T.chao ? T.sobe ?? 0 : 0, (this.rampa ?? 0) - dt * 1.6); else if (!this.ar) this.raspar(); if (chao) { if (this.ar > .1) this.pousar(D.chao && T.chao ? 'as duas' : D.chao ? 'frente' : 'tras'); this.ar = 0; this.noAr = false; } else { this.ar += dt; if (this.ar > .1) this.noAr = true; if (!estava && this.noAr) { this.saiuEm = { x: this.x, y: this.y, z: this.z, v: this.v, rumo: Math.atan2(-this.vz, this.vx), arf: this.arf }; this.eventos.push({ tipo: 'salto', v: this.v }); } }
  }
  /* scrub: quem deita a moto na beira da rampa troca altura por velocidade e já sai de lado */
  raspar() {
    const c = this.cmd, d = c.cru ?? c.dir, h = Math.hypot(this.vx, this.vz); if (this.p.quadri || this.caida || this.gira || Math.abs(d) < .55 || !(this.rampa > .2) || h < 9 || this.vy < 2.2 || this.tempoChao() < .5) return;
    const vy = this.vy * .8, k = Math.sqrt(h * h + this.vy * this.vy - vy * vy) / h; this.vy = vy; this.vx *= k; this.vz *= k; this.whip = Math.sign(d) * .75; this.wl += Math.sign(d) * 2.4; this.scrub = 1; this.eventos.push({ tipo: 'scrub', v: this.v });
  }
  /* quanto falta para tocar o chão, e com que inclinação ele espera a moto */
  tempoChao(passo = .05) { const A = this.pista.altura, h = this.p.h; let t = passo; for (; t < 3; t += passo) if (this.y + this.vy * t - 4.9 * t * t - h < A(this.x + this.vx * t, this.z + this.vz * t)) break; return t; }
  inclinaPouso(t) { const vh = Math.hypot(this.vx, this.vz), A = this.pista.altura, cx = this.x + this.vx * t, cz = this.z + this.vz * t, u = 1 / (vh || 1), e = 1.1; return Math.atan((A(cx + this.vx * u * e, cz + this.vz * u * e) - A(cx - this.vx * u * e, cz - this.vz * u * e)) / (2 * e)); }
  /* volta completa no ar: para trás (arf, +1), para a frente (arf, -1) ou de lado (rumo, ±1). Só começa se der tempo de fechar */
  girar(eixo, s) { if (!this.noAr || this.gira || this.caida) return false; const T = this.tempoChao(), rumoV = Math.atan2(-this.vz, this.vx), falta = eixo === 'arf' ? Math.abs(s * TAU + limitar(this.inclinaPouso(T), -.6, .5) - this.arf) : TAU; if (falta / Math.max(.05, T - .2) > (eixo === 'arf' ? 8.4 : 8.8)) return false; this.gira = { eixo, s, falta: eixo === 'arf' ? 0 : s * TAU + giroCurto(rumoV - this.rumo), t: 0 }; return true; }
  rodopio(dt) {
    const g = this.gira, a = this.assistencia >= 1, T = this.tempoChao(), segura = a || this.cmd.segura; g.t += dt; const fim = () => { this.eventos.push({ tipo: 'giro', eixo: g.eixo, s: g.s }); this.gira = null; };
    if (g.eixo === 'arf') { const falta = g.s * TAU + (T < 2.9 ? limitar(this.inclinaPouso(T), -.6, .5) : 0) + .04 - this.arf; this.wa = suave(this.wa, segura ? limitar(a ? falta / Math.max(.09, T - .2) : g.s * 7, -9, 9) : g.s * 2, 13, dt); if (falta * g.s < .3) { this.arf -= g.s * TAU; fim(); } }
    else { this.wr = suave(this.wr, segura ? limitar(a ? g.falta / Math.max(.09, T - .2) : g.s * 7, -9.4, 9.4) : g.s * 2, 13, dt); g.falta -= this.wr * dt; if (g.falta * g.s < .22) fim(); }
  }
  /* no ar: peso do corpo gira a moto; direção dá o whip; a ajuda alinha com a descida que vem */
  noVoo(dt, corpo) {
    if (this.gira) { this.rodopio(dt); if (!this.gira || this.gira.eixo === 'arf') { this.whip = suave(this.whip, 0, 4, dt); if (this.gira) return; } }
    const p = this.p, c = this.cmd, puxa = c.empina ? 1 : 0; if (puxa && !this.assistencia) corpo = Math.min(corpo, -.55); const dir = limitar(c.dir, -1, 1), Ta = this.tempoChao(.08), volta = this.assistencia >= .5 ? passoSuave(Ta, .3, .66) : 1, quer = dir * (p.quadri ? .8 : .8 + .58 * passoSuave(Ta, .35, .9)) * volta; this.volta = volta; /* quanto mais alto, mais fundo; com ajuda a moto endireita sozinha perto do chão */ this.whip = suave(this.whip, this.gira ? -this.gira.s * .5 : quer, Math.abs(quer) < Math.abs(this.whip) ? 6.2 : 4.2, dt); const v = Math.atan2(-this.vz, this.vx), alvo = v - this.whip * .62; if (!this.gira) this.wr = suave(this.wr, limitar(giroCurto(alvo - this.rumo) * 5, -3, 3), 7, dt);
    let a = -corpo * 5.2; const mexe = Math.abs(corpo) + Math.abs(c.gas > .9 || c.freio > .1 ? .35 : 0);
    if (this.assistencia) { // onde vou cair? inclina para a moto pousar com as duas rodas na descida
      const vh = Math.hypot(this.vx, this.vz), A = this.pista.altura; let t = .1; for (; t < 2.4; t += .1) if (this.y + this.vy * t - 4.9 * t * t - p.h < A(this.x + this.vx * t, this.z + this.vz * t)) break;
      const cx = this.x + this.vx * t, cz = this.z + this.vz * t, u = 1 / (vh || 1), e = 1.1, inc = Math.atan((A(cx + this.vx * u * e, cz + this.vz * u * e) - A(cx - this.vx * u * e, cz - this.vz * u * e)) / (2 * e)), quer = limitar(inc + .05 + .42 * puxa, -.7, .6 + .15 * puxa), k = this.assistencia * limitar(1.25 - mexe, .25, 1) * limitar(1.2 / Math.max(t, .16), 1, 5);
      a += limitar((quer - this.arf) * 9 * k - this.wa * 4.2 * Math.sqrt(k), -16, 16); }
    this.wa += a * dt; this.wa *= 1 - .7 * dt;
  }
  /* pouso: quem chega torto demais cai; quem chega bem só sente a suspensão */
  pousar(roda) {
    this.arf = giroCurto(this.arf); const aberta = this.gira && this.gira.eixo === 'arf' && Math.abs(this.arf) > (this.assistencia >= 1 ? 1.45 : 1); if (this.gira && this.assistencia >= 1 && !aberta) this.arf = limitar(this.arf, -.7, .9); if (this.gira) { if (!aberta && this.gira.eixo === 'arf') this.eventos.push({ tipo: 'giro', eixo: 'arf', s: this.gira.s }); this.gira = null; }
    const D = this.D, T = this.T, R = D.chao ? D : T, vn = -(this.vx * R.nx + this.vy * R.ny + this.vz * R.nz), sobe = Math.atan(R.sobe ?? 0), erroA = this.arf - sobe, erroR = giroCurto(this.rumo - Math.atan2(-this.vz, this.vx)), a = this.assistencia, voo = this.ar;
    const s = this.saiuEm, dist = s ? Math.hypot(this.x - s.x, this.z - s.z) : 0; this.whip = 0; this.eventos.push({ tipo: 'pouso', vn, roda, voo, dist, erroA, erroR }); this.impacto = Math.max(this.impacto, limitar((vn - 1.2) / 8, 0, 1)); this.ultimoPouso = { voo, dist, vn, erroA };
    if (aberta) return this.cair('não fechou a volta');
    if (voo < .28) return;
    if (erroA < -(.78 + .22 * a) || erroA > 1.05 + .15 * a) return this.cair(erroA < 0 ? 'mergulhou de frente' : 'empinou demais');
    if (Math.abs(erroR) > .85 + .3 * a && this.v > 6) return this.cair('pousou de lado');
    if (vn > 12.5 + 2.5 * a) return this.cair('pousou forte demais');
    if (a) { this.wa *= .55; this.rumo -= erroR * .35 * a; }
  }
  depois(dt) {
    const p = this.p; this.impacto = Math.max(0, this.impacto - dt * 2.2); this.dist += this.v * dt;
    /* quanto andou só na roda de trás */
    const uma = this.T.chao && !this.D.chao && !this.noAr && this.arf - Math.atan(this.T.sobe ?? 0) > .2; if (uma) { const r = this.roda1 ??= { dist: 0, t: 0, falta: 0 }; r.dist += this.v * dt; r.t += dt; r.falta = 0; } else if (this.roda1 && (this.roda1.falta += dt) > .14) { if (this.roda1.t > .7 && this.roda1.dist > 4 && !this.noAr) this.eventos.push({ tipo: 'empinada', dist: this.roda1.dist, t: this.roda1.t }); this.roda1 = null; }
    const T = this.T.chao ? this.T : this.D, sobe = this.T.chao || this.D.chao ? Math.atan(T.sobe ?? 0) : null; if (sobe !== null) { if (this.arf - sobe > 1.25) return this.cair('empinou demais'); if (this.arf - sobe < -1.05) return this.cair('capotou para a frente'); }
    if (this.noAr && this.gira && Math.abs(giroCurto(this.arf)) > 1.4 && this.y - this.pista.altura(this.x, this.z) < (this.assistencia >= 1 ? .5 : .7)) return this.cair('não fechou a volta');
    /* quanto andou só na roda da frente */
    if (this.D.chao && !this.T.chao && !this.noAr && this.alvoS !== null) { const r = this.rodaF ??= { dist: 0, t: 0, falta: 0 }; r.dist += this.v * dt; r.t += dt; r.falta = 0; } else if (this.rodaF && (this.rodaF.falta += dt) > .14) { if (this.rodaF.t > .45 && !this.noAr) this.eventos.push({ tipo: 'rl', dist: this.rodaF.dist, t: this.rodaF.t }); this.rodaF = null; }
    /* a frente foi embora: ângulo de escorregada grande por tempo demais em piso liso */
    if ((this.liso > .4 || this.naLama > .4) && this.T.chao && !p.quadri) { const vl = Math.abs(this.vx * Math.sin(this.rumo) + this.vz * Math.cos(this.rumo)), vf = Math.max(1, this.frente); this.solta = vf > 4 && vl / vf > .34 ? this.solta + dt : Math.max(0, this.solta - dt * 2); if (this.solta > .22 + .3 * this.assistencia) return this.cair(this.liso > .4 ? 'escorregou na pedra molhada' : 'escorregou na lama'); } else this.solta = 0;
    if (this.y - this.pista.altura(this.x, this.z) < p.h * .32) { this.y = this.pista.altura(this.x, this.z) + p.h * .5; this.vy = Math.max(0, this.vy); }
    if (!isFinite(this.x + this.y + this.z + this.arf + this.rumo)) this.cair('erro');
  }
  /* batida em algo parado ou em outra moto: (nx, nz) aponta para fora do obstáculo */
  bater(nx, nz, fundo, { duro = 1, vx = 0, vz = 0 } = {}) {
    this.x += nx * fundo; this.z += nz * fundo; const vn = (this.vx - vx) * nx + (this.vz - vz) * nz; if (vn >= 0) return 0; const f = -vn; const solta = 1 + .25 * duro; this.vx -= vn * nx * solta; this.vz -= vn * nz * solta;
    const lado = nx * Math.sin(this.rumo) + nz * Math.cos(this.rumo); this.wl += lado * limitar(f, 0, 6) * .9; this.wr += limitar(-(nx * Math.cos(this.rumo) - nz * Math.sin(this.rumo)) * lado * f * .35, -2.5, 2.5); this.impacto = Math.max(this.impacto, limitar(f / 9, 0, 1)); this.eventos.push({ tipo: 'batida', forca: f, duro });
    if (duro > .8 && f > 7.5 + 2 * this.assistencia) this.cair('bateu'); return f;
  }
  cair(motivo) { if (this.caida) return; this.caida = { motivo, t: 0, v: this.v }; this.eventos.push({ tipo: 'queda', motivo }); }
}

/* na trilha, moto pesada pede mais calma */
const jeito = agil => limitar(.8 + .2 * agil, .82, 1.03), naAreia = agil => limitar(.5 + .5 * agil, .88, 1); // moto pesada pede mais calma na trilha e na areia funda
/* quadriciclo na trilha: não entra mais rápido do que consegue virar com as quatro rodas no chão */
export const calma4 = (m, s, v, folga = .5) => { const P = m.pista; if (!m.p.quadri || !P.trilha) return 99; const g = G * Math.min(m.mu, m.limite4) * folga, y0 = P.base[P.indice(s)]; let q = 9801; for (let k = 1; k < 27; k += 1.5) { const i = P.indice(s + k), freia = limitar(4.2 + G * (P.base[i] - y0) / k, .5, 4.2); q = Math.min(q, g / Math.max(.02, Math.abs(P.cur[i])) + 2 * freia * Math.max(0, k - v * .45)); } return Math.sqrt(q); }; // na descida o freio segura menos: começa antes
/* ajuda de pilotagem do jogador: guidão solto acompanha a pista, e quem chega rápido demais na curva ganha um pouco de freio */
export function conduzir(m, s, t, forca = 1) {
  const P = m.pista, c = m.cmd, v = Math.max(0, m.frente), corpo = m.p.quadri ? m.p.quadri.meia + .1 : .5, w = P.trilha ? Math.max(0, P.lin(P.larguras, s) / 2 - corpo) : P.def.largura / 2 - .9 - corpo; if (m.noAr || v < 2.5 || !forca) return;
  /* na trilha, a largura que vale é a menor dos próximos metros: o funil é visto antes de chegar */ const larg = P.trilha ? Math.min(P.lin(P.larguras, s), P.lin(P.larguras, s + 7), P.lin(P.larguras, s + 14)) : 0, wq = P.trilha ? Math.max(0, larg / 2 - corpo) : w, q = P.ponto(s + (P.trilha ? 2.6 + v * .36 : 4 + v * .5), limitar(t * (P.trilha ? .7 : .92), -wq, wq)), dx = q.x - m.x, dz = q.z - m.z, erro = giroCurto(Math.atan2(-dz, dx) - m.rumo), kMax = m.kMax(v), quer = limitar(-2 * Math.sin(erro) / Math.max(3, Math.hypot(dx, dz)) / kMax, -1, 1), d = c.dir;
  /* na lama e na pedra molhada a ajuda solta a mão: quem segura a moto é o piloto */ const mao = forca * (1 - .75 * limitar(m.naLama ?? 0, 0, 1) - .4 * limitar(m.liso ?? 0, 0, 1) * (1 - limitar(m.naLama ?? 0, 0, 1)));
  const livre = d + quer * .62 * mao * (1 - Math.abs(d) * (d * quer < 0 ? .35 : .5));
  /* na trilha estreita o toque desloca a moto dentro do caminho em vez de virar tudo: quem não vira ainda sai na curva, quem vira na hora certa fica no trilho */
  const fio = P.trilha ? mao * (.4 + .6 * passoSuave(larg, 4.6, 2.2)) * passoSuave(Math.abs(t), w + 3.2, w + 1.4) : 0; c.dir = limitar(mistura(livre, quer * .42 + d * (.22 + (d * quer > 0 ? .65 : .3) * Math.abs(quer)), Math.min(1, fio)), -1, 1);
  /* modo trilha das motos potentes: entrega menos motor no caminho estreito e alivia quando a frente sai do chão, senão ela não vira */ if (P.trilha && larg < 3.2 && c.gas > 0) c.gas *= limitar(.24 * m.p.m / m.p.f.cv, .45, 1) * (!m.D.chao && m.gas > .3 && m.T.chao && !c.empina ? .4 : 1);
  /* escapou da trilha estreita: a ajuda segura a velocidade para dar tempo de voltar */ const escapou = P.trilha && larg < 3 && Math.abs(t) < 14 ? Math.abs(t) - P.lin(P.larguras, s) / 2 : 0;
  const alvo = Math.min(escapou > .4 ? mistura(7.6, 4.8, passoSuave(escapou, .4, 1.8)) : 99, calma4(m, s, v) * 1.08, P.alvo[P.indice(s + v * .3)] * 1.06 * m.p.ritmo * (P.trilha ? jeito(m.p.agil) * mistura(1, limitar(.6 + .4 * m.p.agil, .88, 1), passoSuave(larg, 3, 1.6)) : P.def.areia ? naAreia(m.p.agil) : 1)), f = limitar((v - alvo) * (P.trilha ? .36 : .2), 0, .8) * forca; if (f > 0) { c.gas *= 1 - Math.min(1, f * 2.2); c.freio = Math.max(c.freio, f * .8); }
}

/* ---------- piloto automático: rivais, tela de abertura e testes ----------
   nivel 0..1 muda a coragem, não a física. faixa = lado preferido da pista, em metros */
export class Automatico {
  constructor(moto, { nivel = .85, faixa = 0, sorte = () => .5 } = {}) { Object.assign(this, { m: moto, nivel, faixa, sorte, s: null, t: 0, travado: 0, desvia: 0, humor: 0, fatores: new Map() }); }
  comando(dt) {
    const m = this.m, P = m.pista, c = m.cmd; let r = P.projetar(m.x, m.z, this.s); const pulou = this.s === null ? 0 : ((r.s - this.s) % P.total + P.total * 1.5) % P.total - P.total / 2; if (Math.abs(pulou) < 4) { this.s = r.s; this.t = r.t; } else r = { s: this.s, t: this.t }; /* saiu largo e caiu perto da faixa ao lado: volta para a dele, não corta caminho */ const v = Math.max(0, m.frente), w = P.lin(P.larguras, r.s) / 2, meia = m.p.quadri ? m.p.quadri.meia : .4, borda = P.trilha ? Math.max(.08, w - meia - .15) + (this.abre ?? 0) : w - meia - .7;
    /* linha: por fora na entrada, no barranco durante a curva */
    const olha = P.trilha ? 2.8 + v * .36 : 5 + v * .42, a = P.indice(r.s + olha), cu = P.cur[a], adiante = P.cur[P.indice(r.s + olha + 12)], alvoT = limitar(this.faixa * (1 - Math.min(1, Math.abs(cu) * 14)) + limitar(-cu * 26, -.55, .55) * w * (.6 + this.nivel * .3) - limitar(adiante * 8, -.2, .2) * w + this.desvia, -borda, borda);
    const q = P.ponto(r.s + olha, alvoT), rumo = Math.atan2(-(q.z - m.z), q.x - m.x), erro = giroCurto(rumo - m.rumo), kq = 2 * Math.sin(erro) / Math.max(3, Math.hypot(q.x - m.x, q.z - m.z));
    const kMax = m.p.quadri ? m.kMax(v) : Math.min(1 / 2.6, G * m.mu / Math.max(v * v, 9)); c.dir = m.noAr ? 0 : limitar(-kq / kMax, -1, 1);
    /* velocidade: a do perfil da pista, com a coragem do piloto; na rampa, a que chega à descida */
    let alvo = P.alvo[P.indice(r.s + v * .12)] * (.7 + .3 * this.nivel) * m.p.ritmo * (P.trilha ? jeito(m.p.agil) : P.def.areia ? naAreia(m.p.agil) : 1) + this.humor; const salto = P.saltos.find(j => { const d = (j.s + 2.5 - r.s + P.total) % P.total; return d < 36.5; }); this.salto = salto; const virando = Math.abs(P.cur[P.indice(r.s + v * .35)]) > .035; // na curva manda a curva; o salto vem depois
    if (salto && !virando) { const d = Math.max(0, (salto.s + 2.5 - r.s + P.total) % P.total - 2.5), k = this.fatores.get(salto) ?? 1.04, quer = salto.v * k, chega = Math.sqrt(v * v + 2 * this.forca(v) * Math.max(0, d - .5)); if (chega < quer * .86 && salto.tipo !== 'mesa') alvo = Math.min(alvo, 7.2); else if (this.nivel < .42) alvo = salto.tipo === 'mesa' ? Math.min(alvo, quer * .85) : Math.min(alvo, 7.6); /* iniciante não arrisca o salto inteiro */ else alvo = d < 14 ? quer : Math.max(Math.min(alvo, 30), quer); }
    alvo = Math.min(alvo, calma4(m, r.s, v)); if (this.limite < alvo) alvo = this.limite; if (Math.abs(pulou) >= 4 || Math.abs(erro) > 1.1) alvo = Math.min(alvo, 4.2); if (P.trilha && Math.abs(r.t) > w + 1) alvo = Math.min(alvo, 5.4); const e = alvo - v; /* motor muito forte: abre só o que o pneu aguenta, e menos ainda no meio da curva ou com a frente subindo */ const bruta = m.p.f.cv / m.p.m; c.gas = m.noAr ? .25 : limitar(e * .55 + .25, 0, limitar(.42 / bruta, .35, 1)) * (1 - limitar((bruta - .45) * 3, 0, .9) * Math.max(Math.min(1, Math.abs(m.lateral) / 8), m.T.chao ? limitar((m.arf - Math.atan(m.T.sobe ?? 0) - .08) * 7, 0, 1.1) : 0)); c.freio = e < -1 ? limitar(-e * .28, 0, 1) : 0; if (Math.abs(erro) > .7 && v > 7) { c.gas *= .3; c.freio = Math.max(c.freio, .4); } c.corpo = 0; c.pulo = 0; c.empina = 0;
    if (m.noAr) { c.freio = 0; if (this.salto0 === undefined && salto === undefined) this.salto0 = this.ultimo; } else if (salto) this.ultimo = salto;
    for (const ev of m.eventos) if (ev.tipo === 'pouso' && this.ultimo && ev.voo > .35) { const j = this.ultimo, onde = (r.s - j.s + P.total) % P.total, k = this.fatores.get(j) ?? 1.04; if (onde < 60) this.fatores.set(j, limitar(k * Math.sqrt(limitar(j.ate / Math.max(onde, 3), .8, 1.25)) ** .7, .75, 1.35)); } // aprende o salto a cada volta
    this.travado = v < 1.2 && !m.caida ? this.travado + dt : 0; return c;
  }
  forca(v) { const m = this.m, p = m.p, P = p.f.cv * 735.5 * .72; return Math.max(1, Math.min(G * m.mu * .62, P / Math.max(v, 4) / p.m) - 1); }
}
