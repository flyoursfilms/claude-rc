/* Pista: traçado fechado, relevo do terreno, rampas, curvas com barranco, mapas para o chão e velocidade ideal de cada trecho.
   Só números: roda igual no navegador e nos testes. A definição de cada pista fica em pistas.js. */
import { limitar, mistura, passoSuave, ondulacao, sorteio, TAU, GRAU } from './util.js';

export const N = 1024, CELULA = .5, LADO = N * CELULA, MEIO = (N - 1) * CELULA / 2; // 512 m de lado, um ponto a cada meio metro
const DS = .5, G = 9.81;

/* ---------- obras: cada uma devolve { comp, y(d), lancha? } ----------
   lancha = { s: onde a moto sai do chão, ang, ate: distância ideal do pouso, cai: altura do pouso em relação à saída } */
const arco = (h, ang) => { const R = h / (1 - Math.cos(ang)), a = R * Math.sin(ang); return { a, y: d => R - Math.sqrt(Math.max(0, R * R - d * d)) }; };
const OBRAS = {
  /* mesa: sobe, topo reto, desce. Quem erra pousa em cima, sem castigo */
  mesa({ h = 1.8, ang = 26, topo = 11, desce = 23 }) {
    const r = arco(h, ang * GRAU), b = 1.5 * h / Math.tan(desce * GRAU);
    return { comp: r.a + topo + b, y: d => d < r.a ? r.y(d) : d < r.a + topo ? h : h * (1 - passoSuave(d, r.a + topo, r.a + topo + b)), lancha: { s: r.a, ang: ang * GRAU, ate: topo + b * .42, cai: -h * .38 } };
  },
  /* duplo: rampa, buraco e morro de pouso */
  duplo({ h = 1.7, ang = 28, vao = 12, h2 = h, desce = 24, fundo = .25 }) {
    const r = arco(h, ang * GRAU), b = 1.5 * h2 / Math.tan(desce * GRAU), costas = Math.min(vao * .36, 1.6 * h), frente = Math.min(vao * .42, 1.9 * h2);
    return { comp: r.a + vao + b, y: d => {
      if (d < r.a) return r.y(d); const q = d - r.a;
      if (q > vao) return h2 * (1 - passoSuave(q, vao, vao + b));
      return Math.max(mistura(h, h * fundo, passoSuave(q, .5, costas)), mistura(h2 * fundo, h2, passoSuave(q, vao - frente, vao - .4)));
    }, lancha: { s: r.a, ang: ang * GRAU, ate: vao + b * .36, cai: h2 * .7 - h } };
  },
  triplo({ h = 1.9, ang = 30, vao = 20, meio = 1.1, h2 = 1.9, desce = 24 }) {
    const base = OBRAS.duplo({ h, ang, vao, h2, desce, fundo: .15 }), r = arco(h, ang * GRAU);
    return { ...base, y: d => Math.max(base.y(d), meio * Math.max(0, 1 - ((d - r.a - vao * .52) / 3.2) ** 2)) };
  },
  /* costelas: lombadas curtas em série, atravessadas com a frente leve */
  costelas({ n = 9, passo = 3.6, h = .55 }) { return { comp: n * passo, y: d => h * (.5 - .5 * Math.cos(d / passo * TAU)), dura: true }; },
  rolos({ alturas = [1, 1.2, 1], passo = 8.5 }) { return { comp: alturas.length * passo, y: d => { const i = limitar(Math.floor(d / passo), 0, alturas.length - 1); return alturas[i] * (.5 - .5 * Math.cos((d / passo - i) * TAU)); } }; },
  /* dragão: costelas que crescem e acabam num salto */
  dragao({ n = 4, passo = 4.4, h = 1.8, topo = 6, desce = 24 }) {
    const L = n * passo, b = 1.5 * h / Math.tan(desce * GRAU);
    return { comp: L + topo + b, y: d => d < L ? h * (d / L) * (.62 + .38 * (.5 - .5 * Math.cos((d / passo) * TAU))) + (d > L - 1.5 ? h * .38 * passoSuave(d, L - 1.5, L) * (.5 + .5 * Math.cos((d / passo) * TAU)) : 0) : d < L + topo ? h : h * (1 - passoSuave(d, L + topo, L + topo + b)) };
  },
};

/* ---------- traçado ---------- */
function suavizar(v, raio, fecha = true) { // média com janela triangular
  const n = v.length, f = new Float32Array(n); let soma = 0; const w = []; for (let k = -raio; k <= raio; k++) { w.push(raio + 1 - Math.abs(k)); soma += raio + 1 - Math.abs(k); }
  for (let i = 0; i < n; i++) { let a = 0; for (let k = -raio; k <= raio; k++) { const j = fecha ? (i + k + n * 4) % n : limitar(i + k, 0, n - 1); a += v[j] * w[k + raio]; } f[i] = a / soma; }
  return f;
}
function tracar(pontos, alisa) {
  const n = pontos.length, cru = [], cortes = [];
  for (let i = 0; i < n; i++) { // cada ponto é uma esquina arredondada com o raio pedido: retas de verdade ligadas por arcos
    const A = pontos[(i + n - 1) % n], B = pontos[i], C = pontos[(i + 1) % n], l1 = Math.hypot(B[0] - A[0], B[1] - A[1]), l2 = Math.hypot(C[0] - B[0], C[1] - B[1]);
    const ux = (B[0] - A[0]) / l1, uz = (B[1] - A[1]) / l1, vx = (C[0] - B[0]) / l2, vz = (C[1] - B[1]) / l2, giro = Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz), g = Math.abs(giro);
    if (g < .02) { cru.push([B[0], B[1]]); cortes.push([B, B]); continue; }
    const corta = Math.min((B[2] ?? 12) * Math.tan(g / 2), l1 * .495, l2 * .495), R = corta / Math.tan(g / 2), lado = Math.sign(giro), x0 = B[0] - ux * corta, z0 = B[1] - uz * corta, cx = x0 - uz * R * lado, cz = z0 + ux * R * lado, m = Math.max(3, Math.ceil(R * g / .8));
    for (let k = 0; k <= m; k++) { const a = giro * k / m, dx = x0 - cx, dz = z0 - cz; cru.push([cx + dx * Math.cos(a) - dz * Math.sin(a), cz + dx * Math.sin(a) + dz * Math.cos(a)]); }
    cortes.push([[x0, z0], cru.at(-1)]);
  }
  const andar = L => { // refaz com passo igual
    const m = L.length, ac = [0]; for (let i = 0; i < m; i++) { const p = L[i], q = L[(i + 1) % m]; ac.push(ac[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
    const total = ac[m], K = Math.round(total / DS), X = new Float32Array(K), Z = new Float32Array(K); let j = 0;
    for (let i = 0; i < K; i++) { const alvo = i / K * total; while (ac[j + 1] < alvo) j++; const u = (alvo - ac[j]) / (ac[j + 1] - ac[j] || 1), p = L[j % m], q = L[(j + 1) % m]; X[i] = p[0] + (q[0] - p[0]) * u; Z[i] = p[1] + (q[1] - p[1]) * u; }
    return { X, Z, total };
  };
  let r = andar(cru); if (alisa) { r.X = suavizar(r.X, alisa); r.Z = suavizar(r.Z, alisa); r = andar([...r.X].map((x, i) => [x, r.Z[i]])); }
  r.meios = cortes.map(([, a], i) => { const b = cortes[(i + 1) % n][0]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }); return r; // meio de cada reta, para achar onde ela ficou
}

export function criarPista(def) {
  const ond = ondulacao(def.semente ?? 7), { X, Z, total, meios } = tracar(def.tracado, def.alisa ?? 7), K = X.length, ds = total / K;
  const DX = new Float32Array(K), DZ = new Float32Array(K), CU = new Float32Array(K);
  for (let i = 0; i < K; i++) { const a = (i + K - 1) % K, b = (i + 1) % K, x = X[b] - X[a], z = Z[b] - Z[a], l = Math.hypot(x, z); DX[i] = x / l; DZ[i] = z / l; }
  for (let i = 0; i < K; i++) { const a = (i + K - 2) % K, b = (i + 2) % K; CU[i] = Math.atan2(DX[a] * DZ[b] - DZ[a] * DX[b], DX[a] * DX[b] + DZ[a] * DZ[b]) / (4 * ds); } // positivo = curva para a direita (+z à direita de +x)
  const cur = suavizar(CU, 8), larguras = new Float32Array(K).fill(def.largura ?? 9.5);
  const indice = s => { const i = Math.floor(s / ds) % K; return i < 0 ? i + K : i; };

  /* retas: trechos quase sem curva. As obras de cada reta são distribuídas nela, com espaço para acelerar e frear */
  const reta = new Uint8Array(K), limiar = def.limiarReta ?? .02, retas = []; for (let i = 0; i < K; i++) reta[i] = Math.abs(cur[i]) < limiar ? 1 : 0;
  { let ini = 0; while (reta[ini]) { ini++; if (ini === K) break; } // começa numa curva para não partir uma reta ao meio
    for (let k = 0, a = -1; k <= K; k++) { const i = (ini + k) % K; if (reta[i] && k < K) { if (a < 0) a = k; } else if (a >= 0) { if ((k - a) * ds > 16) retas.push({ de: (ini + a) % K * ds, comp: (k - a) * ds }); a = -1; } } }
  /* a reta número i sai da esquina i: assim as obras de pistas.js batem com o traçado */
  const daAresta = meios.map(([x, z]) => { let d = 1e9, m = 0; for (let i = 0; i < K; i++) { const e = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (e < d) { d = e; m = i * ds; } } return retas.find(r => (m - r.de + total) % total <= r.comp) ?? null; });

  const obras = [], EL = new Float32Array(K);
  (def.obras ?? []).forEach((lista, r) => {
    const R = daAresta[r]; if (!R || !lista?.length) return;
    const feitas = lista.map(o => ({ ...o, ...OBRAS[o.tipo](o) })), entra = lista.entra ?? def.entra ?? 14, sai = lista.sai ?? def.sai ?? 12;
    let livre = R.comp - entra - sai - feitas.reduce((s, f) => s + f.comp, 0); while (livre < 0 && feitas.length > 1) { livre += feitas.pop().comp; }
    if (livre < -8) return; let s = R.de + entra + Math.min(0, livre); const vao = feitas.length > 1 ? Math.max(0, livre) / (feitas.length - 1 + .6) : Math.max(0, livre) * .45; if (feitas.length === 1) s += vao * .6;
    for (const f of feitas) { obras.push({ ...f, de: s, ate: s + f.comp, reta: r }); s += f.comp + vao; }
  });
  for (const o of obras) for (let i = 0; i <= Math.ceil(o.comp / ds); i++) { const j = indice(o.de + i * ds), d = i * ds; if (d <= o.comp) EL[j] = Math.max(EL[j], o.y(d)); }

  /* ---------- relevo ---------- */
  const H = new Float32Array(N * N), natural = def.relevo(ond); natural.ond = ond;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = natural(i * CELULA - MEIO, j * CELULA - MEIO);
  const naLinha = (x, z) => H[limitar(Math.round((z + MEIO) / CELULA), 0, N - 1) * N + limitar(Math.round((x + MEIO) / CELULA), 0, N - 1)];
  /* a pista segue o morro, mas sem os solavancos dele: média ao longo do traçado */
  let base = new Float32Array(K); for (let i = 0; i < K; i++) base[i] = naLinha(X[i], Z[i]); base = suavizar(suavizar(base, Math.round((def.alisaMorro ?? 16) / ds)), Math.round(6 / ds));
  if (def.agua) { base = suavizar(base.map(y => Math.max(y, def.agua.nivel + .42)), Math.round(5 / ds)); for (const [f, l] of def.agua.vaus ?? []) for (let i = 0; i < K; i++) { const d = Math.abs(i * ds - f * total); base[i] = mistura(def.agua.nivel - .2, base[i], passoSuave(d, l * .4, l * .5 + 9)); } } // a pista beira a lagoa; no vau ela mergulha um palmo
  const forcaBarranco = suavizar(Float32Array.from(cur, c => limitar((Math.abs(c) - .016) / .045, 0, 1)), Math.round(5 / ds)), lado = Float32Array.from(suavizar(cur, 14), Math.sign);
  /* ondas de frenagem antes da curva e de aceleração na saída: o chão gasto que se sente na suspensão */
  const onda = new Float32Array(K); for (let i = 0; i < K; i++) { const antes = forcaBarranco[(i + Math.round(14 / ds)) % K], depois = forcaBarranco[(i + K - Math.round(12 / ds)) % K]; onda[i] = limitar(Math.max(antes, depois * .8) - forcaBarranco[i] * .3, 0, 1); }
  const ondas = suavizar(onda, 10);

  const S1 = new Float32Array(N * N).fill(-1), T1 = new Float32Array(N * N), D1 = new Float32Array(N * N).fill(1e9), S2 = new Float32Array(N * N).fill(-1), T2 = new Float32Array(N * N), D2 = new Float32Array(N * N).fill(1e9);
  const RAIO = 17, rc = Math.ceil(RAIO / CELULA);
  for (let k = 0; k < K; k++) { // carimba o traçado na grade: distância lateral t e ao longo s, das duas faixas mais próximas
    const ci = Math.round((X[k] + MEIO) / CELULA), cj = Math.round((Z[k] + MEIO) / CELULA), s = k * ds;
    for (let j = Math.max(0, cj - rc); j <= Math.min(N - 1, cj + rc); j++) for (let i = Math.max(0, ci - rc); i <= Math.min(N - 1, ci + rc); i++) {
      const dx = i * CELULA - MEIO - X[k], dz = j * CELULA - MEIO - Z[k], ao = dx * DX[k] + dz * DZ[k]; if (ao > .8 || ao < -.8) continue; // só o que está ao lado deste ponto
      const t = dz * DX[k] - dx * DZ[k], d = Math.abs(t) + Math.abs(ao) * .01, q = j * N + i; if (d > RAIO) continue;
      const longe = S1[q] < 0 ? 1e9 : Math.min(Math.abs(S1[q] - s), total - Math.abs(S1[q] - s));
      if (d < D1[q]) { if (longe > 24 && D1[q] < D2[q]) { S2[q] = S1[q]; T2[q] = T1[q]; D2[q] = D1[q]; } S1[q] = s + ao; T1[q] = t; D1[q] = d; }
      else if (longe > 24 && d < D2[q]) { S2[q] = s + ao; T2[q] = t; D2[q] = d; }
    }
  }
  const lin = (v, s) => { const u = s / ds, i = Math.floor(u), f = u - i; return v[(i % K + K) % K] * (1 - f) + v[((i + 1) % K + K) % K] * f; };
  const miudo = def.miudo ?? .045, barranco = def.barranco ?? 1.5, ombro = def.ombro ?? 7;
  /* altura da faixa em (s, t): morro alisado + obra + barranco da curva + chão batido irregular */
  function faixa(s, t, x, z) {
    const w = lin(larguras, s) / 2, a = Math.abs(t), f = lin(forcaBarranco, s), fora = -t * lin(lado, s); // fora > 0 = lado de fora da curva
    let y = lin(base, s);
    y += lin(EL, s) * (1 - passoSuave(a, w - .2, w + 2.8));
    if (f > .01) { const u = limitar((fora / w - .02) / .98, 0, 1); y += f * barranco * u ** 1.9 * (fora > w ? 1 - passoSuave(fora, w + .4, w + 3.4) : 1); }
    const gasto = lin(ondas, s) * (1 - passoSuave(a, w * .55, w)); if (gasto > .01) y += gasto * (def.ondas ?? .075) * Math.sin(s / 1.75 * TAU + Math.sin(t * .9 + s * .05) * 1.2) * (.6 + .8 * ond(x * .3, z * .3, 1));
    return y + miudo * (ond(x * .27, z * .27, 2) - .5) * 2;
  }
  const mapaA = new Uint8Array(N * N * 4), mapaB = new Uint8Array(N * N * 4), agua = def.agua ?? null, Hn = H.slice();
  for (let q = 0; q < N * N; q++) {
    const i = q % N, j = q / N | 0, x = i * CELULA - MEIO, z = j * CELULA - MEIO; let pista = 0, solto = 0, t = 0, dx = 1, dz = 0;
    if (D1[q] < RAIO) {
      const s = S1[q], w = lin(larguras, s) / 2, a = Math.abs(T1[q]); t = T1[q];
      let y = faixa(s, t, x, z), k = 1 - passoSuave(a, w + 1.2, w + ombro);
      if (D2[q] < RAIO) { // entre duas faixas: cada uma pesa conforme a distância da borda dela
        const s2 = S2[q], w2 = lin(larguras, s2) / 2, a2 = Math.abs(T2[q]), k2 = 1 - passoSuave(a2, w2 + 1.2, w2 + ombro);
        const p1 = 1 / (.05 + Math.max(0, a - w)) ** 2, p2 = 1 / (.05 + Math.max(0, a2 - w2)) ** 2, y2 = faixa(s2, T2[q], x, z), m = p2 / (p1 + p2); y = mistura(y, y2, a2 < w2 && a >= w ? 1 : a < w ? 0 : m); k = Math.max(k, k2);
      }
      H[q] = mistura(Hn[q], y, k);
      pista = 1 - passoSuave(a + (ond(x * .35, z * .35, 2) - .5) * 1.5, w - .1, w + 1.3);
      solto = pista * limitar(passoSuave(a, w * .45, w) * .8 + lin(forcaBarranco, s) * passoSuave(-t * lin(lado, s), 0, w) * .7 + (ond(x * .12, z * .12, 2) - .45) * .8, 0, 1);
      const n = indice(s); dx = DX[n]; dz = DZ[n];
    }
    mapaA[q * 4] = pista * 255; mapaA[q * 4 + 1] = solto * 255; mapaB[q * 4] = limitar(t / 12 * .5 + .5, 0, 1) * 255; mapaB[q * 4 + 1] = (dx * .5 + .5) * 255; mapaB[q * 4 + 2] = (dz * .5 + .5) * 255;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { // mato: some na pista, na encosta e perto da água
    const q = j * N + i, x = i * CELULA - MEIO, z = j * CELULA - MEIO, a = Math.max(0, i - 2), b = Math.min(N - 1, i + 2), c = Math.max(0, j - 2), d = Math.min(N - 1, j + 2);
    const inc = Math.hypot(H[j * N + b] - H[j * N + a], H[d * N + i] - H[c * N + i]) / (4 * CELULA), perto = D1[q] < RAIO ? Math.abs(T1[q]) - lin(larguras, S1[q]) / 2 : 20;
    let mato = (def.mato ?? 1) * passoSuave(ond(x * .035, z * .035, 3) + (ond(x * .3, z * .3, 2) - .5) * .35, .3, .55) * passoSuave(perto, .8, 3.5) * (1 - passoSuave(inc, .45, .8));
    if (agua) mato *= passoSuave(H[q], agua.nivel + .1, agua.nivel + .7);
    mapaA[q * 4 + 2] = limitar(mato, 0, 1) * 255; mapaA[q * 4 + 3] = passoSuave(inc, .5, .95) * 255;
    /* poça: onde a pista faz bacia (altura abaixo da média em volta) e o tempo é de chuva */
    let poca = 0; if (def.pocas) { let m = 0; for (const [u, v] of [[-7, 0], [7, 0], [0, -7], [0, 7], [-5, -5], [5, 5], [-5, 5], [5, -5]]) m += H[limitar(j + v, 0, N - 1) * N + limitar(i + u, 0, N - 1)]; const fundo = m / 8 - H[q]; poca = passoSuave(fundo + (ond(x * .16, z * .16, 2) - .5) * .16 * def.pocas, .03, .1) * (1 - passoSuave(inc, .1, .22)) * (1 - passoSuave(perto, 1, 9) * .85); }
    mapaB[q * 4 + 3] = poca * 255;
  }

  /* ---------- velocidade ideal ---------- */
  const pega = def.solo?.pista?.mu ?? .95, V = new Float32Array(K).fill(40), saltos = [];
  for (let i = 0; i < K; i++) { const c = Math.abs(cur[i]); V[i] = Math.min(V[i], Math.sqrt(G * (pega * .8 + forcaBarranco[i] * .42) / Math.max(c, .004))); }
  for (const o of obras) {
    if (o.lancha) {
      const { s, ang, ate, cai } = o.lancha, i = indice(o.de + s), i2 = indice(o.de + s + ate), desce = base[i2] - base[i] + cai, inc = Math.atan((base[(i + 4) % K] - base[(i + K - 8) % K]) / (12 * ds)), a = ang * .9 + inc;
      const v = Math.sqrt(G * ate * ate / (2 * Math.cos(a) ** 2 * Math.max(.6, ate * Math.tan(a) - desce))); saltos.push({ s: o.de + s, ate, v, tipo: o.tipo, de: o.de, fim: o.ate }); for (let k = -6; k <= 1; k++) V[(i + k + K) % K] = Math.min(V[(i + k + K) % K], v);
    } else if (o.dura) for (let d = 0; d < o.comp; d += ds) { const i = indice(o.de + d); V[i] = Math.min(V[i], 13.5); }
  }
  const alvo = V.slice(); for (let volta = 0; volta < 2; volta++) for (let k = K - 1; k >= 0; k--) { const n = (k + 1) % K; alvo[k] = Math.min(alvo[k], Math.sqrt(alvo[n] ** 2 + 2 * 4.6 * pega * ds)); }

  const h = (i, j) => H[(j < 0 ? 0 : j >= N ? N - 1 : j) * N + (i < 0 ? 0 : i >= N ? N - 1 : i)];
  /* altura exata da malha desenhada (mesma diagonal dos triângulos): a roda não flutua nem afunda */
  function altura(x, z) {
    const u = (x + MEIO) / CELULA, v = (z + MEIO) / CELULA, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, B = h(i + 1, j), C = h(i, j + 1);
    if (a + b <= 1) { const A = h(i, j); return A + (B - A) * a + (C - A) * b; }
    const D = h(i + 1, j + 1); return D + (C - D) * (1 - a) + (B - D) * (1 - b);
  }
  const pista = {
    def, nome: def.nome, total, K, ds, X, Z, DX, DZ, cur, larguras, base, forcaBarranco, lado, retas: daAresta, obras, saltos, V, alvo, H, mapaA, mapaB, altura, natural, agua, S1, T1, D1,
    indice, lin: (v, s) => lin(v, s),
    ponto(s, t = 0) { const x = lin(X, s), z = lin(Z, s), dx = lin(DX, s), dz = lin(DZ, s), l = Math.hypot(dx, dz); return { x: x - dz / l * t, z: z + dx / l * t, dx: dx / l, dz: dz / l }; }, // t > 0 = direita
    /* onde a moto está na pista: s ao longo, t para o lado (direita positiva). dica = último s, para não pular de faixa num cruzamento */
    projetar(x, z, dica = null) {
      const i = Math.round((x + MEIO) / CELULA), j = Math.round((z + MEIO) / CELULA); let s = -1;
      if (i >= 0 && j >= 0 && i < N && j < N) s = S1[j * N + i];
      const perto = q => { let d = 1e9, m = 0; const c = indice(q); for (let k = -30; k <= 30; k++) { const n = (c + k + K) % K, e = (X[n] - x) ** 2 + (Z[n] - z) ** 2; if (e < d) { d = e; m = n; } } return [m, d]; };
      let m, d;
      if (dica !== null) { [m, d] = perto(dica); if (d > 200 && s >= 0) { const [m2, d2] = perto(s); if (d2 < d * .3) m = m2; } } else if (s >= 0) [m] = perto(s); else { d = 1e9; for (let n = 0; n < K; n += 4) { const e = (X[n] - x) ** 2 + (Z[n] - z) ** 2; if (e < d) { d = e; m = n; } } }
      const ao = (x - X[m]) * DX[m] + (z - Z[m]) * DZ[m]; return { s: (m * ds + ao + total) % total, t: (z - Z[m]) * DX[m] - (x - X[m]) * DZ[m] };
    },
    piso(x, z, r = {}) { const i = limitar(Math.round((x + MEIO) / CELULA), 0, N - 1), j = limitar(Math.round((z + MEIO) / CELULA), 0, N - 1), q = (j * N + i) * 4; r.pista = mapaA[q] / 255; r.solto = mapaA[q + 1] / 255; r.mato = mapaA[q + 2] / 255; r.poca = mapaB[q + 3] / 255; r.agua = agua ? Math.max(0, agua.nivel - H[q / 4]) : 0; return r; },
  };
  return pista;
}
export { OBRAS };
