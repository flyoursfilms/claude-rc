/* Som de motor por síntese: cada cilindro solta um pulso de pressão no ângulo certo do virabrequim; o pulso corre pelo escape
   (tubo com reflexão), passa pelo silencioso e se mistura com a admissão e o barulho mecânico. Nada é gravado: muda com a rotação e o gás. */
const TAU = Math.PI * 2;
export class MotorSom {
  constructor(taxa) { this.sr = taxa; this.r = 1234567; this.fase = 0; this.rpm = 1400; this.gas = 0; this.linha = new Float32Array(4096); this.w = 0; this.adm = new Float32Array(2048); this.wa = 0; this.lp = 0; this.dc = 0; this.dcx = 0; this.b = [...Array(5)].map(() => ({ x1: 0, x2: 0, y1: 0, y2: 0, c: [1, 0, 0, 0, 0] })); this.cil = []; this.env = 0; this.corta = 0; this.volume = 1; this.estouro = 0; this.ru = 0; this.lin = 0; this.configurar({ ang: [720] }); }
  ruido() { this.r = (this.r * 1664525 + 1013904223) | 0; return this.r / 2147483648; }
  configurar(c) {
    const a = c.ang ?? [720], n = a.length; this.c = { tubo: 1.2, saida: .7, grave: 1, brilho: .8, rouco: .5, volume: 1, corte: 9000, lenta: 1400, cc: 300, ...c }; let soma = 0; this.cil = a.map((g, i) => { const q = { em: soma, forca: 1, atraso: 0, k: 1 - .05 * i, jit: 0, morto: false }; soma += g; return q; }); this.n = n; this.larg = 17 + 9 * Math.min(1.4, (this.c.cc / n) / 450); // cilindro grande esvazia mais devagar
    const cq = 500, L = this.c.tubo; this.dT = Math.max(24, Math.min(4000, Math.round(this.sr * 2 * L / cq))); this.dS = Math.max(8, Math.round(this.sr * 2 * this.c.saida / 430)); this.f0 = cq / (4 * L); this.peak(0, 95 + 35 * (1 - Math.min(1, this.c.grave * .7)), .9, 6 * this.c.grave); this.peak(1, this.f0 * 3.1, 1.6, 4); this.peak(2, 1150 + 500 * this.c.brilho, 1.1, 4.5 * this.c.brilho); this.passaBaixa(3, 3000, .7); this.passaAlta(4, 38, .7);
  }
  /* filtros de segunda ordem */
  coef(i, b0, b1, b2, a0, a1, a2) { const c = this.b[i].c; c[0] = b0 / a0; c[1] = b1 / a0; c[2] = b2 / a0; c[3] = a1 / a0; c[4] = a2 / a0; }
  peak(i, f, q, db) { const A = 10 ** (db / 40), w = TAU * f / this.sr, s = Math.sin(w) / (2 * q), k = Math.cos(w); this.coef(i, 1 + s * A, -2 * k, 1 - s * A, 1 + s / A, -2 * k, 1 - s / A); }
  passaBaixa(i, f, q) { const w = TAU * Math.min(f, this.sr * .45) / this.sr, s = Math.sin(w) / (2 * q), k = Math.cos(w); this.coef(i, (1 - k) / 2, 1 - k, (1 - k) / 2, 1 + s, -2 * k, 1 - s); }
  passaAlta(i, f, q) { const w = TAU * f / this.sr, s = Math.sin(w) / (2 * q), k = Math.cos(w); this.coef(i, (1 + k) / 2, -1 - k, (1 + k) / 2, 1 + s, -2 * k, 1 - s); }
  bi(i, x) { const b = this.b[i], c = b.c, y = c[0] * x + c[1] * b.x1 + c[2] * b.x2 - c[3] * b.y1 - c[4] * b.y2; b.x2 = b.x1; b.x1 = x; b.y2 = b.y1; b.y1 = y; return y; }
  /* preenche "sai" com n amostras; rpm e gas são o alvo deste bloco */
  gera(sai, n, rpm, gas, corta = 0, vol = 1, simples = false) {
    const c = this.c, sr = this.sr, dR = (rpm - this.rpm) / n, dG = (gas - this.gas) / n, L = this.linha, A = this.adm, larg = this.larg, sub = 6, alta = Math.min(1.15, this.rpm / c.corte), fc = (650 + 5200 * c.brilho * (.22 + .78 * this.gas) * (.32 + .68 * alta)); this.passaBaixa(3, fc, .74); const dv = (vol - this.volume) / n; let mec = 0;
    for (let i = 0; i < n; i++) {
      this.rpm += dR; this.gas += dG; this.volume += dv; const g = this.gas, d = this.rpm * 6 / sr, antes = this.fase; let f = antes + d; if (f >= 720) f -= 720; this.fase = f; let p = 0, tur = 0;
      for (let k = 0; k < this.n; k++) {
        const q = this.cil[k]; let e = f - q.em - q.jit; if (e < 0) e += 720; let a = antes - q.em - q.jit; if (a < 0) a += 720;
        if (e < a) { q.forca = (.36 + .64 * g) * (1 + this.ruido() * (.05 + .13 * (1 - alta) * c.rouco)) * q.k; q.morto = corta > .5 && this.ruido() > -.35; q.jit = this.ruido() * (1.2 + 5 * (1 - alta) * (1 - g)); if (g < .12 && alta > .42 && this.ruido() > .86) this.estouro = .55 + .45 * Math.abs(this.ruido()); if (corta > .5 && q.morto && this.ruido() > .1) this.estouro = .5; mec = 1; }
        if (e < 330 && !q.morto) { const x = e / larg, s = (1 - Math.exp(-e / (2.2 + 2.5 * (1 - g)))) * Math.exp(-x), h = e < 200 ? Math.sin(e * .0157) ** 2 : 0; p += q.forca * (s * 1.7 + .2 * h - .12); tur += q.forca * s; } else p -= .12 * q.forca;
      }
      p /= Math.sqrt(this.n) * .95; const nz = this.ruido(); this.ru += (nz - this.ru) * .45; if (this.estouro > .002) { p += this.ru * this.estouro * 1.5; this.estouro *= 1 - 95 / sr; } p += this.ru * tur * (.16 + .34 * c.rouco) * (.4 + .6 * g);
      /* escape: ida e volta no tubo, com a ponta aberta devolvendo a onda invertida e abafada */
      const w = this.w, v1 = L[(w - this.dT + 4096) & 4095], v2 = L[(w - this.dS + 4096) & 4095]; this.lp += (v1 - this.lp) * .42; const y = p - .5 * this.lp + .16 * v2; L[w] = y; this.w = (w + 1) & 4095;
      let s = y + .55 * v2; s = this.bi(0, s); s = this.bi(1, s); s = this.bi(2, s); const forte = 1.15 + 1.5 * g * (.5 + .5 * c.rouco); s = Math.tanh(s * forte * .62); s = this.bi(3, s);
      if (!simples) { /* admissão: ronco de ar que só aparece com o acelerador aberto */
        const ar = (p * .55 + this.ru * .5 * (tur + .25)) * g * g, wa = this.wa, ad = A[(wa - 118 + 2048) & 2047]; const ya = ar + ad * .56; A[wa] = ya; this.wa = (wa + 1) & 2047; this.lin += (ya - this.lin) * .11; s += this.lin * .55 * (.4 + .6 * alta);
        if (mec > .001) { s += nz * mec * mec * .05 * (.5 + alta); mec *= 1 - 900 / sr; } s += Math.sin(f / 720 * TAU * 46) * .008 * alta + Math.sin(f / 720 * TAU * 21) * .008 * alta; }
      s = this.bi(4, s); sai[i] = s * c.volume * this.volume * (.62 + .16 * g + .24 * alta * (.45 + .55 * g));
    }
  }
}
