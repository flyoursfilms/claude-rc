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
  /* o que atravessa uma trilha: raízes, tronco caído, valeta e pedras. Tudo baixo: passa quem chega com a frente leve */
  raizes({ n = 7, h = .075 }) { return { comp: n * 1.4, y: d => h * limitar(Math.sin(d * 4.49 - .6) * .75 + Math.sin(d * 7.3 + 1.3) * .45, 0, 1), dura: true, v: 10.5 }; },
  tronco({ h = .26 }) { return { comp: 2, y: d => h * (.5 - .5 * Math.cos(d / 2 * TAU)) ** .8, dura: true, v: 7.5 }; },
  valeta({ h = .28, comp = 3.4 }) { return { comp, y: d => -h * (.5 - .5 * Math.cos(d / comp * TAU)), dura: true, v: 9 }; },
  pedras({ comp = 12, h = .12 }) { return { comp, y: d => h * limitar(Math.sin(d * 2.9) * .5 + Math.sin(d * 5.3 + 2) * .35 + Math.sin(d * 1.3 + 4) * .4, 0, 1), dura: true, v: 9 }; },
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
function tracar(pontos, alisa, op = {}) {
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
  const { serpe, inicio } = op, perto = (x, z) => { let d = 1e9, m = 0; for (let i = 0; i < r.X.length; i++) { const e = (r.X[i] - x) ** 2 + (r.Z[i] - z) ** 2; if (e < d) { d = e; m = i; } } return m; };
  if (inicio) { // a linha de largada pode ficar no meio de qualquer reta: [aresta, fração]
    const [a, u] = inicio, A = pontos[a], B = pontos[(a + 1) % n], k = perto(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u), roda = v => { const o = new Float32Array(v.length); for (let i = 0; i < v.length; i++) o[i] = v[(i + k) % v.length]; return o; }; r.X = roda(r.X); r.Z = roda(r.Z);
  }
  if (serpe) { // trilha de verdade não é reta: ela desvia das árvores. Perto da largada fica reta
    const [amp, comp] = serpe, K = r.X.length, X = r.X.slice(), Z = r.Z.slice(); for (let i = 0; i < K; i++) { const a = (i + K - 1) % K, b = (i + 1) % K, dx = r.X[b] - r.X[a], dz = r.Z[b] - r.Z[a], l = Math.hypot(dx, dz), s = i * DS, L = K * DS, voltaN = Math.max(3, Math.round(L / comp)), f = s / L * TAU, o = Math.sin(f * voltaN + Math.sin(f * 3) * 1.7) * .62 + Math.sin(f * Math.round(voltaN * 1.7) + 2) * .38, k = passoSuave(Math.min(s, L - s), op.reta ?? 50, (op.reta ?? 50) + 45) * (op.calma?.(r.X[i], r.Z[i]) ?? 1); X[i] -= dz / l * o * amp * k; Z[i] += dx / l * o * amp * k; }
    r = andar([...X].map((x, i) => [x, Z[i]]));
  }
  r.meios = cortes.map(([, a], i) => { const b = cortes[(i + 1) % n][0]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }); return r; // meio de cada reta, para achar onde ela ficou
}

/* passa por todos os pontos [índice, valor] em volta fechada, monótona entre eles (Fritsch–Carlson): ladeira não vira lombada */
function curvaFechada(L, K) {
  const n = L.length, o = new Float32Array(K), d = [], m = []; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; d.push((b[1] - a[1]) / (((b[0] - a[0] + K) % K) || K)); }
  for (let i = 0; i < n; i++) { const p = d[(i + n - 1) % n], q = d[i]; m.push(p * q <= 0 ? 0 : 2 * p * q / (p + q)); }
  for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n], c = ((b[0] - a[0] + K) % K) || K; for (let k = 0; k < c; k++) { const t = k / c, t2 = t * t, t3 = t2 * t; o[(a[0] + k) % K] = a[1] * (2 * t3 - 3 * t2 + 1) + m[i] * c * (t3 - 2 * t2 + t) + b[1] * (3 * t2 - 2 * t3) + m[(i + 1) % n] * c * (t3 - t2); } }
  return o;
}
/* espalha pelo terreno a diferença entre a trilha pedida e o relevo natural: o morro se molda à trilha, sem corte nem aterro */
function moldar(H, X, Z, falta) {
  const M = 128, k = N / M, R = new Float32Array(M * M), W = new Float32Array(M * M); for (let i = 0; i < X.length; i++) { const u = limitar((X[i] + MEIO) / CELULA / k - .5, 0, M - 1), v = limitar((Z[i] + MEIO) / CELULA / k - .5, 0, M - 1), a = Math.round(u), b = Math.round(v), q = b * M + a; R[q] += falta[i]; W[q]++; }
  const preso = new Uint8Array(M * M); for (let q = 0; q < M * M; q++) { const i = q % M, j = q / M | 0; if (W[q]) { R[q] /= W[q]; preso[q] = 1; } else if (Math.min(i, j, M - 1 - i, M - 1 - j) < 2) preso[q] = 1; }
  for (let passo = 64; passo >= 1; passo >>= 1) for (let volta = 0; volta < (passo > 2 ? 40 : 90); volta++) for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const q = j * M + i; if (preso[q]) continue; const a = Math.max(0, i - passo), b = Math.min(M - 1, i + passo), c = Math.max(0, j - passo), d = Math.min(M - 1, j + passo); R[q] += ((R[j * M + a] + R[j * M + b] + R[c * M + i] + R[d * M + i]) / 4 - R[q]) * 1.25; }
  const peso = f => [(1 - f) ** 3 / 6, (3 * f ** 3 - 6 * f * f + 4) / 6, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, f ** 3 / 6], T = new Float32Array(N * M); // curva cúbica: sem degrau entre os quadrados
  for (let i = 0; i < N; i++) { const u = i / k - .5, a = Math.floor(u), w = peso(u - a); for (let j = 0; j < M; j++) { let s = 0; for (let c = 0; c < 4; c++) s += w[c] * R[j * M + limitar(a - 1 + c, 0, M - 1)]; T[j * N + i] = s; } }
  for (let j = 0; j < N; j++) { const v = j / k - .5, b = Math.floor(v), w = peso(v - b); for (let i = 0; i < N; i++) { let s = 0; for (let c = 0; c < 4; c++) s += w[c] * T[limitar(b - 1 + c, 0, M - 1) * N + i]; H[j * N + i] += s; } }
}
/* distância de cada ponto da grade até uma linha quebrada, só dentro do alcance: serve para rio e corrente */
function perfilLinha(pontos, alcance) {
  const D = new Float32Array(N * N).fill(1e9), S = new Float32Array(N * N); let ac = 0;
  for (let k = 0; k < pontos.length - 1; k++) { const [x0, z0] = pontos[k], [x1, z1] = pontos[k + 1], ux = x1 - x0, uz = z1 - z0, L = Math.hypot(ux, uz) || 1e-6, G2 = v => limitar(Math.round((v + MEIO) / CELULA), 0, N - 1); for (let j = G2(Math.min(z0, z1) - alcance); j <= G2(Math.max(z0, z1) + alcance); j++) for (let i = G2(Math.min(x0, x1) - alcance); i <= G2(Math.max(x0, x1) + alcance); i++) { const px = i * CELULA - MEIO - x0, pz = j * CELULA - MEIO - z0, t = limitar((px * ux + pz * uz) / (L * L), 0, 1), d = Math.hypot(px - ux * t, pz - uz * t), q = j * N + i; if (d < D[q] && d < alcance) { D[q] = d; S[q] = ac + t * L; } } ac += L; }
  return { D, S, total: ac };
}
/* arredonda uma linha quebrada (Catmull-Rom) */
export function curvar(P, por = 8) { const o = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let k = 0; k < por; k++) { const t = k / por, f = (a, b, c, d) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); o.push(b.map((_, e) => f(a[e] ?? 0, b[e], c[e], d[e] ?? 0))); } } o.push(P[n - 1]); return o; }

export function criarPista(def) {
  const ond = ondulacao(def.semente ?? 7), { X, Z, total, meios } = tracar(def.tracado, def.alisa ?? 7, { serpe: def.serpe, inicio: def.inicio, reta: def.retaLargada, calma: def.calma }), K = X.length, ds = total / K, trilha = !!def.trilha;
  const DX = new Float32Array(K), DZ = new Float32Array(K), CU = new Float32Array(K);
  for (let i = 0; i < K; i++) { const a = (i + K - 1) % K, b = (i + 1) % K, x = X[b] - X[a], z = Z[b] - Z[a], l = Math.hypot(x, z); DX[i] = x / l; DZ[i] = z / l; }
  for (let i = 0; i < K; i++) { const a = (i + K - 2) % K, b = (i + 2) % K; CU[i] = Math.atan2(DX[a] * DZ[b] - DZ[a] * DX[b], DX[a] * DX[b] + DZ[a] * DZ[b]) / (4 * ds); } // positivo = curva para a direita (+z à direita de +x)
  const cur = suavizar(CU, trilha ? 6 : 8), larguras = new Float32Array(K).fill(def.largura ?? 9.5);
  /* o 4º número de cada esquina é a altura da trilha ali; o 5º, a largura. Entre uma e outra, curva suave sem passar do ponto */
  const ondeFica = (x, z) => { let d = 1e9, m = 0; for (let i = 0; i < K; i++) { const e = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (e < d) { d = e; m = i; } } return m; }, naAresta = (i, u) => { const A = def.tracado[i], B = def.tracado[(i + 1) % def.tracado.length]; return ondeFica(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u); };
  const pelosNos = (k, extra = []) => { const L = def.tracado.map((p, i) => [ondeFica(p[0], p[1]), p[k]]).filter(p => p[1] !== undefined).concat(extra).sort((a, b) => a[0] - b[0]); return L.length > 1 ? curvaFechada(L, K) : null; };
  if (trilha) { const w = pelosNos(4, (def.larguras ?? []).map(([a, u, v]) => [naAresta(a, u), v])); if (w) larguras.set(w); if (def.folga) for (let i = 0; i < K; i++) larguras[i] = Math.max(larguras[i], def.folga); /* veículo largo: o caminho abre até caber */ }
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
  for (const [a, u, o] of def.postas ?? []) { const f = { ...o, ...OBRAS[o.tipo](o) }, s = (naAresta(a, u) * ds - f.comp / 2 + total) % total; obras.push({ ...f, de: s, ate: s + f.comp, reta: -1 }); }
  for (const o of obras) for (let i = 0; i <= Math.ceil(o.comp / ds); i++) { const j = indice(o.de + i * ds), d = i * ds; if (d <= o.comp) { const y = o.y(d); EL[j] = y < 0 ? Math.min(EL[j], y) : Math.max(EL[j], y); } }

  /* ---------- relevo ---------- */
  const H = new Float32Array(N * N), natural = def.relevo(ond); natural.ond = ond;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = natural(i * CELULA - MEIO, j * CELULA - MEIO);
  let base = trilha ? pelosNos(3, (def.alturas ?? []).map(([a, u, v]) => [naAresta(a, u), v])) : null; const naLinha = (x, z) => H[limitar(Math.round((z + MEIO) / CELULA), 0, N - 1) * N + limitar(Math.round((x + MEIO) / CELULA), 0, N - 1)];
  /* a pista segue o morro, mas sem os solavancos dele: média ao longo do traçado */
  if (base) { base = suavizar(base, Math.round(4 / ds)); moldar(H, X, Z, base.map((y, i) => y - naLinha(X[i], Z[i]))); }
  /* rio: leito escavado, praia de um lado, barranco do outro. O que está longe dele fica acima da água */
  const rio = def.rio ? { margem: 7, fundo: .9, vau: .24, ...def.rio, linha: curvar(def.rio.pontos) } : null, linhas = []; let DR = null;
  if (rio) { const { D } = perfilLinha(rio.linha, rio.larg / 2 + rio.margem + 40), nv = def.agua.nivel, m = rio.larg / 2; DR = D; for (const [lx, lz, lr] of rio.lagos ?? []) for (let q = 0; q < N * N; q++) D[q] = Math.min(D[q], Math.max(0, Math.hypot(q % N * CELULA - MEIO - lx, (q / N | 0) * CELULA - MEIO - lz) - lr + rio.larg / 2)); for (let q = 0; q < N * N; q++) { const x = q % N * CELULA - MEIO, z = (q / N | 0) * CELULA - MEIO, d = D[q] + (D[q] < 1e8 ? (ond(x * .06, z * .06, 2) - .5) * rio.larg * .4 : 0), seco = Math.max(H[q], nv + .3 + .06 * Math.min(Math.max(d - m, 0), 30)); if (d > m + rio.margem) { H[q] = seco; continue; } const leito = d < m ? nv - rio.fundo * (1 - (d / m) ** 2) ** .7 : nv + (d - m) * .07; H[q] = mistura(leito, seco, passoSuave(d, m * .9, m + rio.margem)); } }
  /* corrente: a água que desce o morro. Cava uma calha de pedra que só desce, do começo ao fim */
  for (const c of def.correntes ?? []) {
    let P = c.pontos, falta = 0; if (c.naTrilha) { const [a, u, b, v, t] = c.naTrilha, i0 = naAresta(a, u), i1 = naAresta(b, v), n = (i1 - i0 + K) % K; P = []; for (let k = 0; k <= n; k += 8) { const i = (i0 + k) % K; P.push([X[i] - DZ[i] * t, Z[i] + DX[i] * t]); } if (naLinha(...P[0]) < naLinha(...P.at(-1))) P.reverse(); } else P = curvar(P);
    const q = []; for (let i = 0; i < P.length - 1; i++) { const [x0, z0] = P[i], [x1, z1] = P[i + 1], L = Math.hypot(x1 - x0, z1 - z0); while (falta < L) { q.push([x0 + (x1 - x0) * falta / L, z0 + (z1 - z0) * falta / L]); falta += .5; } falta -= L; }
    const l = { ...c, q, larg: c.larg ?? 5, agua: c.agua ?? .08 }; linhas.push(l); if (c.naTrilha) continue;
    let y = Float32Array.from(q, p => naLinha(...p)); for (let i = 1; i < y.length; i++) y[i] = Math.min(y[i], y[i - 1] - .006); if (c.alisa !== 0) y = suavizar(y, c.alisa ?? 2, false); const { D, S } = perfilLinha(q, l.larg / 2 + 3.2), m = l.larg / 2;
    for (let k = 0; k < N * N; k++) { const d = D[k]; if (d > m + 3) continue; const i = limitar(Math.round(S[k] / .5), 0, y.length - 1); H[k] = mistura(y[i] - (c.fundo ?? .25) * Math.max(0, 1 - (d / m) ** 2), H[k], passoSuave(d, m * .85, m + 3)); }
  }
  if (!base) { base = new Float32Array(K); for (let i = 0; i < K; i++) base[i] = naLinha(X[i], Z[i]); base = suavizar(suavizar(base, Math.round((def.alisaMorro ?? 16) / ds)), Math.round(6 / ds)); }
  if (rio) for (let i = 0; i < K; i++) { const q = limitar(Math.round((Z[i] + MEIO) / CELULA), 0, N - 1) * N + limitar(Math.round((X[i] + MEIO) / CELULA), 0, N - 1), d = DR[q]; base[i] = mistura(def.agua.nivel - rio.vau, Math.max(base[i], def.agua.nivel + .25), passoSuave(d, rio.larg * .5 - 1, rio.larg * .5 + 6)); }
  /* laje: a trilha abre em pedra lisa, tombada para o lado que a água corre. Lama: um prato raso no caminho */
  const LJ = new Float32Array(K), TB = new Float32Array(K), lajes = [], lamas = [], doMeio = (i, m) => ((i - m + K * 1.5) % K - K / 2) * ds;
  for (const [a, u, comp, larg, tomba] of def.lajes ?? []) { const m = naAresta(a, u); lajes.push({ s: m * ds, comp, larg }); for (let i = 0; i < K; i++) { const d = Math.abs(doMeio(i, m)), k = 1 - passoSuave(d, comp / 2 - 1.5, comp / 2 + 1.5); if (d < comp / 2 + 10) larguras[i] = Math.max(larguras[i], mistura(larg, larguras[i], passoSuave(d, comp / 2, comp / 2 + 9))); LJ[i] = Math.max(LJ[i], k); TB[i] += (tomba ?? 0) * (1 - passoSuave(d, comp / 2 - 2, comp / 2 + 5)); } }
  for (const [a, u, comp, larg, fundo, t0] of def.lamas ?? []) { const m = naAresta(a, u), y = base[m] - .03; lamas.push({ s: m * ds, m, comp, larg, fundo: fundo ?? .14, t: t0 ?? 0, y }); for (let i = 0; i < K; i++) { const d = Math.abs(doMeio(i, m)); if (d < comp / 2 + 7) base[i] = mistura(y + .03, base[i], passoSuave(d, comp / 2, comp / 2 + 6)); } }
  if (def.agua) { base = suavizar(base.map((y, i) => { const alto = def.agua.nivel + .42; if (!rio) return Math.max(y, alto); const q = limitar(Math.round((Z[i] + MEIO) / CELULA), 0, N - 1) * N + limitar(Math.round((X[i] + MEIO) / CELULA), 0, N - 1); return Math.max(y, mistura(def.agua.nivel - rio.vau, alto, passoSuave(DR[q], rio.larg * .5 - 1, rio.larg * .5 + 6))); }), Math.round(5 / ds)); for (const [f, l] of def.agua.vaus ?? []) for (let i = 0; i < K; i++) { const d = Math.abs(i * ds - f * total); base[i] = mistura(def.agua.nivel - .2, base[i], passoSuave(d, l * .4, l * .5 + 9)); } } // a pista beira a lagoa; no vau ela mergulha um palmo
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
  const miudo = def.miudo ?? .045, barranco = def.barranco ?? 1.5, ombro = def.ombro ?? 7, corte = def.corte ?? ombro, folga = trilha ? .15 : 1.2, canal = trilha ? def.canal ?? .09 : 0, [eb, ec, ba, bb] = trilha ? [.35, 1.5, .15, 1.7] : [-.2, 2.8, .4, 3.4];
  /* altura da faixa em (s, t): morro alisado + obra + barranco da curva + chão batido irregular */
  function faixa(s, t, x, z) {
    const w = lin(larguras, s) / 2, a = Math.abs(t), f = lin(forcaBarranco, s), fora = -t * lin(lado, s); // fora > 0 = lado de fora da curva
    let y = lin(base, s);
    y += lin(EL, s) * (1 - passoSuave(a, w + eb, w + ec)); const laje = lajes.length ? lin(LJ, s) : 0;
    if (f > .01) { const u = limitar((fora / w - .02) / .98, 0, 1); y += f * barranco * (1 - laje) * u ** 1.9 * (fora > w ? 1 - passoSuave(fora, w + ba, w + bb) : 1); }
    if (canal && w < 2.4) { const e = canal * (1 - passoSuave(w, 1.4, 2.4)) * (1 - laje); y += e * ((a < w ? -(1 - (a / w) ** 2) : 0) + .45 * Math.exp(-(((a - w - .14) / .25) ** 2))); } // chão gasto no meio, terra jogada na beira
    if (laje) { const q = s / 2.7 + .35 * Math.sin(t * .7 + s * .21), e = q - Math.floor(q); y += laje * (limitar(t, -w - 2, w + 2) * lin(TB, s) + .075 * (e - passoSuave(e, .78, 1)) + .1 * (ond(x * .45, z * .45, 2) - .5)); }
    const gasto = lin(ondas, s) * (1 - passoSuave(a, w * .55, w)); if (gasto > .01) y += gasto * (def.ondas ?? .075) * Math.sin(s / 1.75 * TAU + Math.sin(t * .9 + s * .05) * 1.2) * (.6 + .8 * ond(x * .3, z * .3, 1));
    /* sulcos: cada linha de passagem cava a sua vala e empurra a terra para os lados. A roda sente */
    if (def.sulcos && a < w + .4) { const n = Math.max(3, Math.round(w * .9)), some = passoSuave(Math.min(s, total - s), 4, 16) * (1 - passoSuave(a, w - .7, w + .4)); let g = 0; for (let j = 0; j < n; j++) { const c = (j - (n - 1) / 2) * 2 * w * .84 / n + (ond(s * .021 + j * 7.3, j * 3.1, 2) - .5) * 2.6, d = Math.abs(t - c) / .46; if (d > 2.6) continue; g += (.38 * Math.exp(-(((d - 1.65) / .5) ** 2)) - Math.exp(-d * d)) * passoSuave(ond(s * .033 + j * 11, 5.5, 1), .22, .6); } y += limitar(g, -1, .5) * def.sulcos * some; }
    return y + miudo * (ond(x * .27, z * .27, 2) - .5) * 2;
  }
  /* mapaC fica só na memória do jogo: laje, lama (fundo), corrente (fundo) e copa das árvores */
  const mapaA = new Uint8Array(N * N * 4), mapaB = new Uint8Array(N * N * 4), mapaC = new Uint8Array(N * N * 4), agua = def.agua ?? null, Hn = H.slice(), pedra = new Float32Array(N * N);
  for (const l of linhas) { const m = l.larg / 2, { D } = perfilLinha(l.q, m + 2.6); for (let q = 0; q < N * N; q++) if (D[q] < m + 2.4) { pedra[q] = Math.max(pedra[q], 1 - passoSuave(D[q], m + .3, m + 2.4)); if (D[q] < m) mapaC[q * 4 + 2] = Math.max(mapaC[q * 4 + 2], l.agua * (1 - (D[q] / m) ** 2) ** .6 / .5 * 255); } }
  for (let q = 0; q < N * N; q++) {
    const i = q % N, j = q / N | 0, x = i * CELULA - MEIO, z = j * CELULA - MEIO; let pista = 0, solto = 0, t = 0, dx = 1, dz = 0, meia = 0;
    if (D1[q] < RAIO) {
      const s = S1[q], w = lin(larguras, s) / 2, a = Math.abs(T1[q]); t = T1[q];
      let y = faixa(s, t, x, z), k = 1 - passoSuave(a, w + folga, w + (Hn[q] > y ? corte : ombro)); meia = w;
      if (D2[q] < RAIO) { // entre duas faixas: cada uma pesa conforme a distância da borda dela
        const s2 = S2[q], w2 = lin(larguras, s2) / 2, a2 = Math.abs(T2[q]), y2 = faixa(s2, T2[q], x, z), k2 = 1 - passoSuave(a2, w2 + folga, w2 + (Hn[q] > y2 ? corte : ombro));
        const p1 = 1 / (.05 + Math.max(0, a - w)) ** 2, p2 = 1 / (.05 + Math.max(0, a2 - w2)) ** 2, m = p2 / (p1 + p2); y = mistura(y, y2, a2 < w2 && a >= w ? 1 : a < w ? 0 : m); k = Math.max(k, k2);
      }
      H[q] = mistura(Hn[q], y, k);
      pista = trilha && w < 3 ? 1 - passoSuave(a + (ond(x * .5, z * .5, 2) - .5) * .4, w - .05, w + .5) : 1 - passoSuave(a + (ond(x * .35, z * .35, 2) - .5) * 1.5, w - .1, w + 1.3);
      solto = pista * limitar(passoSuave(a, w * .45, w) * .8 + lin(forcaBarranco, s) * passoSuave(-t * lin(lado, s), 0, w) * .7 + (ond(x * .12, z * .12, 2) - .45) * .8, 0, 1);
      const n = indice(s); dx = DX[n]; dz = DZ[n]; const laje = lajes.length ? lin(LJ, s) * (1 - passoSuave(a + (ond(x * .4, z * .4, 2) - .5) * 1.6, w - .2, w + 1.5)) : 0; pedra[q] = Math.max(pedra[q], laje); mapaC[q * 4] = laje * 255;
      for (const l of lamas) { const e = Math.hypot(doMeio(s / ds, l.m) / (l.comp / 2), (t - l.t) / (l.larg / 2)) + (ond(x * .8, z * .8, 2) - .5) * .5; if (e < 1.1) { const m = 1 - passoSuave(e, .74, 1.02); H[q] = mistura(H[q], l.y, m); mapaC[q * 4 + 1] = Math.max(mapaC[q * 4 + 1], m * l.fundo / .4 * 255); mapaB[q * 4 + 3] = Math.max(mapaB[q * 4 + 3], (1 - passoSuave(e, .8, 1.08)) * 255); } }
      if (pedra[q] > .02) { pista *= 1 - pedra[q]; solto *= 1 - pedra[q]; }
    }
    mapaA[q * 4] = pista * 255; mapaA[q * 4 + 1] = solto * 255; mapaB[q * 4] = limitar(meia / 8, 0, 1) * 255; // meia largura da pista ali: o chão desenha os sulcos e a borda com ela
     mapaB[q * 4 + 1] = (dx * .5 + .5) * 255; mapaB[q * 4 + 2] = (dz * .5 + .5) * 255;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { // mato: some na pista, na encosta e perto da água
    const q = j * N + i, x = i * CELULA - MEIO, z = j * CELULA - MEIO, a = Math.max(0, i - 2), b = Math.min(N - 1, i + 2), c = Math.max(0, j - 2), d = Math.min(N - 1, j + 2);
    const inc = Math.hypot(H[j * N + b] - H[j * N + a], H[d * N + i] - H[c * N + i]) / (4 * CELULA), perto = D1[q] < RAIO ? Math.abs(T1[q]) - lin(larguras, S1[q]) / 2 : 20;
    let mato = (def.mato ?? 1) * passoSuave(ond(x * .035, z * .035, 3) + (ond(x * .3, z * .3, 2) - .5) * .35, .3, .55) * (trilha ? passoSuave(perto, .1, 1.1) * (1 - pedra[q]) * (1 - passoSuave(inc, .8, 1.3)) : passoSuave(perto, .8, 3.5) * (1 - passoSuave(inc, .45, .8)));
    if (agua) mato *= passoSuave(H[q], agua.nivel + .1, agua.nivel + .7);
    mapaA[q * 4 + 2] = limitar(mato, 0, 1) * 255; mapaA[q * 4 + 3] = Math.max(passoSuave(inc, ...(def.rocha ?? [.5, .95])), pedra[q]) * 255;
    /* poça: onde a pista faz bacia (altura abaixo da média em volta) e o tempo é de chuva */
    let poca = 0; if (def.pocas) { let m = 0; for (const [u, v] of [[-7, 0], [7, 0], [0, -7], [0, 7], [-5, -5], [5, 5], [-5, 5], [5, -5]]) m += H[limitar(j + v, 0, N - 1) * N + limitar(i + u, 0, N - 1)]; const fundo = m / 8 - H[q]; poca = passoSuave(fundo + (ond(x * .16, z * .16, 2) - .5) * .16 * def.pocas, .03, .1) * (1 - passoSuave(inc, .1, .22)) * (1 - passoSuave(perto, 1, 9) * .85); }
    if (def.pocas || !trilha) mapaB[q * 4 + 3] = Math.max(mapaB[q * 4 + 3], poca * (1 - pedra[q]) * 255);
  }

  /* ---------- velocidade ideal ---------- */
  const pega = def.solo?.pista?.mu ?? .95, V = new Float32Array(K).fill(40), saltos = [];
  for (let i = 0; i < K; i++) { const c = Math.abs(cur[i]); V[i] = Math.min(V[i], Math.sqrt(G * (trilha ? pega * .6 + forcaBarranco[i] * .15 : pega * .8 + forcaBarranco[i] * .42) / Math.max(c, .004))); }
  if (trilha) for (let i = 0; i < K; i++) { // caminho estreito, ladeira abaixo, pedra molhada e água pedem calma
    const w = larguras[i], sobe = (base[(i + 8) % K] - base[(i + K - 8) % K]) / (16 * ds); V[i] = Math.min(V[i], mistura(def.vMin ?? 9.5, def.vMax ?? 20, passoSuave(w, .8, 6)), sobe < 0 ? mistura(40, 8, passoSuave(-sobe, .08, .42)) : 40); if (LJ[i] > .1) V[i] = Math.min(V[i], def.vLaje ?? 5.2);
    for (const l of lamas) if (Math.abs(doMeio(i, l.m)) < l.comp / 2 + 2) V[i] = Math.min(V[i], 8.5);
  }
  for (const o of obras) {
    if (o.lancha) {
      const { s, ang, ate, cai } = o.lancha, i = indice(o.de + s), i2 = indice(o.de + s + ate), desce = base[i2] - base[i] + cai, inc = Math.atan((base[(i + 4) % K] - base[(i + K - 8) % K]) / (12 * ds)), a = ang * .9 + inc;
      const v = Math.sqrt(G * ate * ate / (2 * Math.cos(a) ** 2 * Math.max(.6, ate * Math.tan(a) - desce))); saltos.push({ s: o.de + s, ate, v, tipo: o.tipo, de: o.de, fim: o.ate }); for (let k = -6; k <= 1; k++) V[(i + k + K) % K] = Math.min(V[(i + k + K) % K], v);
    } else if (o.dura) for (let d = 0; d < o.comp; d += ds) { const i = indice(o.de + d); V[i] = Math.min(V[i], o.v ?? 13.5); }
  }
  /* no ar não se freia: quem decola precisa chegar na velocidade que a curva depois do pouso aceita */
  const voando = new Uint8Array(K); if (def.novo) for (const o of saltos) for (let d = -2; d < o.ate + 5; d += ds) voando[indice(o.s + d)] = 1;
  const alvo = V.slice(); for (let volta = 0; volta < 2; volta++) for (let k = K - 1; k >= 0; k--) { const n = (k + 1) % K; const freia = trilha ? Math.max(1.5, 3.7 * pega + G * .8 * Math.min(0, (base[(k + 6) % K] - base[k]) / (6 * ds))) : voando[k] ? .9 : 4.6 * pega * (def.novo ? .88 : 1); alvo[k] = Math.min(alvo[k], Math.sqrt(alvo[n] ** 2 + 2 * freia * ds)); }

  const h = (i, j) => H[(j < 0 ? 0 : j >= N ? N - 1 : j) * N + (i < 0 ? 0 : i >= N ? N - 1 : i)];
  /* altura exata da malha desenhada (mesma diagonal dos triângulos): a roda não flutua nem afunda */
  function altura(x, z) {
    const u = (x + MEIO) / CELULA, v = (z + MEIO) / CELULA, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, B = h(i + 1, j), C = h(i, j + 1);
    if (a + b <= 1) { const A = h(i, j); return A + (B - A) * a + (C - A) * b; }
    const D = h(i + 1, j + 1); return D + (C - D) * (1 - a) + (B - D) * (1 - b);
  }
  const pista = {
    def, nome: def.nome, trilha, rio, correntes: linhas, lajes, lamas, mapaC, LJ, total, K, ds, X, Z, DX, DZ, cur, larguras, base, forcaBarranco, lado, retas: daAresta, obras, saltos, V, alvo, H, mapaA, mapaB, altura, natural, agua, S1, T1, D1,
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
    piso(x, z, r = {}) { const i = limitar(Math.round((x + MEIO) / CELULA), 0, N - 1), j = limitar(Math.round((z + MEIO) / CELULA), 0, N - 1), q = (j * N + i) * 4; r.pista = mapaA[q] / 255; r.solto = mapaA[q + 1] / 255; r.mato = mapaA[q + 2] / 255; r.poca = mapaB[q + 3] / 255; r.laje = mapaC[q] / 255; r.lama = mapaC[q + 1] / 637.5; r.corrente = mapaC[q + 2] / 510; r.agua = Math.max(agua ? agua.nivel - H[q / 4] : 0, r.corrente); return r; },
    /* para onde a água corre ali (vetor unitário), ou null */
    fluxo(x, z) { let m = null, d = 1e9; for (const l of linhas) { const q = l.q, a = l.larg / 2 + .5; for (let i = 0; i < q.length - 4; i += 4) { const e = (q[i][0] - x) ** 2 + (q[i][1] - z) ** 2; if (e < d && e < (a + 2) ** 2) { d = e; m = [q[i + 4][0] - q[i][0], q[i + 4][1] - q[i][1]]; } } } if (!m) return null; const k = Math.hypot(...m) || 1; return [m[0] / k, m[1] / k]; },
    /* quanto a lama cede embaixo da roda, em metros (interpolado: a moto entra macia) */
    fundoLama(x, z) { const u = limitar((x + MEIO) / CELULA, 0, N - 1.001), v = limitar((z + MEIO) / CELULA, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, q = (j * N + i) * 4 + 1, p = q + N * 4; return ((mapaC[q] * (1 - a) + mapaC[q + 4] * a) * (1 - b) + (mapaC[p] * (1 - a) + mapaC[p + 4] * a) * b) / 637.5; },
  };
  return pista;
}
export { OBRAS };
