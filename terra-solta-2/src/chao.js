/* Chão: relevo de 512 m com blocos que ganham detalhe perto da câmera (LOD contínuo), corte por campo de visão e por oclusão
   (morro na frente esconde o que está atrás), cinco materiais fotografados misturados pela altura, sulcos, poças e barro que afunda. */
import * as T from '../lib/three.js';
import { N, CELULA, LADO, MEIO } from './pista.js';
import { limitar, passoSuave, dist2, dist3, envia } from './util.js';

const Q = 32, NIVEIS_LOD = 5, meia = T.DataUtils.toHalfFloat;
export const GLSL_ALTURA = /* glsl */`
uniform highp sampler2D uAltura;
float alturaNo(ivec2 c){ return texelFetch(uAltura, clamp(c, ivec2(0), ivec2(${N - 1})), 0).r; }
float alturaEm(vec2 p){ vec2 g = (p + ${MEIO.toFixed(3)}) * ${(1 / CELULA).toFixed(1)}, i = floor(g), f = g - i; ivec2 c = ivec2(i); float B = alturaNo(c + ivec2(1, 0)), C = alturaNo(c + ivec2(0, 1));
  if (f.x + f.y <= 1.) { float A = alturaNo(c); return A + (B - A) * f.x + (C - A) * f.y; } float D = alturaNo(c + ivec2(1)); return D + (C - D) * (1. - f.x) + (B - D) * (1. - f.y); }`;

/* junta as fotos de cada camada em duas pilhas de textura: cor+altura e normal+rugosidade+oclusão */
export async function carregarCamadas(nomes, lado = 1024) {
  const abre = async (url, l) => { const r = await fetch(url); if (!r.ok) throw new Error('não abriu ' + url); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); const c = document.createElement('canvas'); c.width = c.height = l; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, l, l); b.close(); return x.getImageData(0, 0, l, l).data; };
  const px = lado * lado * 4, cor = new Uint8Array(px * nomes.length), rel = new Uint8Array(px * nomes.length);
  await Promise.all(nomes.map(async (n, i) => {
    const [a, b, c] = await Promise.all([abre(`texturas/${n}_cor.jpg`, lado), abre(`texturas/${n}_rel.jpg`, lado), abre(`texturas/${n}_alt.jpg`, lado)]), o = i * px;
    for (let k = 0; k < px; k += 4) { cor[o + k] = a[k]; cor[o + k + 1] = a[k + 1]; cor[o + k + 2] = a[k + 2]; cor[o + k + 3] = c[k]; rel[o + k] = b[k]; rel[o + k + 1] = b[k + 1]; rel[o + k + 2] = b[k + 2]; rel[o + k + 3] = c[k + 1]; }
  }));
  const pilha = (d, cs) => { const t = new T.DataArrayTexture(d, lado, lado, nomes.length); t.format = T.RGBAFormat; t.colorSpace = cs; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; }; return t; };
  return { cor: pilha(cor, T.SRGBColorSpace), rel: pilha(rel, T.NoColorSpace) };
}

/* farol rente ao chão: terra solta e capim devolvem mais luz de lado do que uma superfície lisa devolveria */
export const RASANTE = k => `
#if defined( RASO ) && RASO && NUM_SPOT_LIGHTS > 0
#undef RE_Direct
#define RE_Direct( a, b, c, d, e, f, g ) RE_Direct_Physical( a, b, normalize( c + a.direction * ${k} ), d, e, f, g )
#endif
#include <lights_fragment_begin>`;

export class Chao {
  constructor(motor, pista, visual, comum) {
    this.motor = motor; this.pista = pista; const H = pista.H, px = N * N; this.grupo = new T.Group(); this.grupo.name = 'chao';
    this.tAltura = new T.DataTexture(H, N, N, T.RedFormat, T.FloatType); this.tAltura.needsUpdate = true;
    /* relevo largo: normal, oclusão das baixadas e curvatura */
    this.macro = new Uint16Array(px * 4); this.oclusao = this.calcularOclusao(H); this.normais(0, 0, N - 1, N - 1); this.tMacro = new T.DataTexture(this.macro, N, N, T.RGBAFormat, T.HalfFloatType); this.tMacro.minFilter = T.LinearMipmapLinearFilter; this.tMacro.magFilter = T.LinearFilter; this.tMacro.generateMipmaps = true; this.tMacro.needsUpdate = true;
    const mapa = d => { const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }; this.tA = mapa(pista.mapaA); this.tB = mapa(pista.mapaB);
    const faixa = new Float32Array(px * 2); for (let q = 0; q < px; q++) { faixa[q * 2] = pista.S1[q]; faixa[q * 2 + 1] = pista.D1[q] < 1e8 ? pista.T1[q] : 99; } this.tFaixa = new T.DataTexture(faixa, N, N, T.RGFormat, T.FloatType); this.tFaixa.needsUpdate = true;
    this.visual = visual; this.sujo = null;
    this.u = { uSolC: { value: new T.Vector3(0, 1, 0) }, uCorFlor: { value: (visual.florChao ?? [[0, 0, 0], [0, 0, 0], [0, 0, 0]]).map(c => new T.Color(...c)) }, uAltura: { value: this.tAltura }, uMacro: { value: this.tMacro }, uMapaA: { value: this.tA }, uMapaB: { value: this.tB }, uFaixa: { value: this.tFaixa }, uCor: { value: null }, uRel: { value: null }, uRuido: comum.uRuido, uTempo: comum.uTempo, uOlho: { value: new T.Vector3() }, uAlcance: { value: new Float32Array(8) }, uEscala: { value: visual.escala ?? [.33, .4, .42, .4, .22] }, uTom: { value: (visual.tom ?? [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]]).map(c => new T.Color(...c)) }, uMolhado: { value: visual.molhado ?? 0 }, uLargura: { value: pista.def.largura / 2 }, uCorLama: { value: new T.Color(...(visual.lama ?? [.12, .065, .03])) }, uPedra: { value: visual.pedraMolhada ?? 0 }, uCopa: { value: new T.Vector3(0, 60, 90) }, uSulco: { value: visual.sulco ?? 1 }, uReflexo: comum.uReflexo, uTemReflexo: comum.uTemReflexo, uTela: comum.uTela, uChuva: { value: visual.chuva ?? 0 }, uNivelAgua: { value: pista.agua?.nivel ?? -999 } };
    this.geometria(); this.piramide(); this.material(); this.longe(visual); this.maxNos = 700;
  }
  calcularOclusao(H) { // baixada fica mais escura que crista: compara com a média em volta, em duas escalas
    const M = 256, k = N / M, m = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) s += H[(j * k + b) * N + i * k + a]; m[j * M + i] = s / (k * k); }
    const borra = (v, r) => { const t = new Float32Array(M * M), o = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0; for (let a = -r; a <= r; a++) s += v[j * M + limitar(i + a, 0, M - 1)]; t[j * M + i] = s / (2 * r + 1); } for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0; for (let a = -r; a <= r; a++) s += t[limitar(j + a, 0, M - 1) * M + i]; o[j * M + i] = s / (2 * r + 1); } return o; };
    const a = borra(m, 2), b = borra(m, 7), o = new Float32Array(M * M); for (let i = 0; i < M * M; i++) o[i] = limitar(1 - Math.max(0, a[i] - m[i]) * .5 - Math.max(0, b[i] - m[i]) * .13, .35, 1); return { d: o, M, k };
  }
  normais(i0, j0, i1, j1) { // recalcula um retângulo: usado na carga e quando o chão afunda
    const H = this.pista.H, m = this.macro, { d, M, k } = this.oclusao;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), c = Math.max(0, j - 1), e = Math.min(N - 1, j + 1), nx = (H[j * N + a] - H[j * N + b]) / ((b - a) * CELULA), nz = (H[c * N + i] - H[e * N + i]) / ((e - c) * CELULA), l = 1 / Math.hypot(nx, 1, nz), q = (j * N + i) * 4;
      const u = Math.min(M - 1.001, i / k), v = Math.min(M - 1.001, j / k), x = u | 0, y = v | 0, f = u - x, g = v - y, o = (d[y * M + x] * (1 - f) + d[y * M + x + 1] * f) * (1 - g) + (d[(y + 1) * M + x] * (1 - f) + d[(y + 1) * M + x + 1] * f) * g;
      m[q] = meia(nx * l); m[q + 1] = meia(nz * l); m[q + 2] = meia(o); m[q + 3] = meia(limitar((H[j * N + a] + H[j * N + b] + H[c * N + i] + H[e * N + i]) / 4 - H[j * N + i], -.5, .5));
    }
  }
  /* embaixo das copas chega menos luz do céu: a mesma oclusão das baixadas guarda isso */
  copas(copa) { const { d, M } = this.oclusao; for (let i = 0; i < M * M; i++) d[i] *= 1 - .6 * copa[i]; this.normais(0, 0, N - 1, N - 1); this.tMacro.needsUpdate = true; }
  geometria() {
    const v = [], idx = [], id = (i, j) => j * (Q + 1) + i; for (let j = 0; j <= Q; j++) for (let i = 0; i <= Q; i++) v.push(i, 0, j);
    for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); idx.push(a, c, b, b, c, d); }
    const saia = (lista, vira) => { let ant = -1; for (const [i, j] of lista) { const n = v.length / 3; v.push(i, -1, j); if (ant >= 0) { const [pi, pj] = lista[lista.indexOf(lista.find(p => p[0] === i && p[1] === j)) - 1], a = id(pi, pj), b = id(i, j); vira ? idx.push(a, b, ant, b, n, ant) : idx.push(a, ant, b, b, ant, n); } ant = n; } };
    const L = [...Array(Q + 1).keys()]; saia(L.map(i => [i, 0]), true); saia(L.map(i => [i, Q]), false); saia(L.map(j => [0, j]), false); saia(L.map(j => [Q, j]), true); // saia: tampa qualquer fresta entre níveis
    /* segunda faixa: a mesma grade com metade dos pontos, para o reflexo e a sombra de longe */
    this.fTudo = [0, idx.length]; { const L2 = L.filter(i => i % 2 === 0), pares = (lista, vira) => { for (let k = 1; k < lista.length; k++) { const [pi, pj] = lista[k - 1], [i, j] = lista[k], a = id(pi, pj), b = id(i, j), n0 = v.length / 3; v.push(pi, -1, pj, i, -1, j); vira ? idx.push(a, b, n0, b, n0 + 1, n0) : idx.push(a, n0, b, b, n0, n0 + 1); } }; for (let j = 0; j < Q; j += 2) for (let i = 0; i < Q; i += 2) { const a = id(i, j), b = id(i + 2, j), c = id(i, j + 2), d = id(i + 2, j + 2); idx.push(a, c, b, b, c, d); } pares(L2.map(i => [i, 0]), true); pares(L2.map(i => [i, Q]), false); pares(L2.map(j => [0, j]), false); pares(L2.map(j => [Q, j]), true); this.fMeia = [this.fTudo[1], idx.length - this.fTudo[1]]; }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(v.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx); this.nos = new T.InstancedBufferAttribute(new Float32Array(700 * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute('aNo', this.nos); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); g.setDrawRange(...this.fTudo); this.geo = g;
  }
  piramide() { // altura mínima e máxima de cada bloco, do menor ao maior
    const H = this.pista.H; this.pir = []; for (let l = 0; l < NIVEIS_LOD; l++) { const n = N / Q >> l, mi = new Float32Array(n * n).fill(1e9), ma = new Float32Array(n * n).fill(-1e9); if (!l) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let b = 0; b <= Q; b++) for (let a = 0; a <= Q; a++) { const h = H[Math.min(N - 1, j * Q + b) * N + Math.min(N - 1, i * Q + a)], q = j * n + i; if (h < mi[q]) mi[q] = h; if (h > ma[q]) ma[q] = h; } else { const p = this.pir[l - 1]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = j * n + i, r = (j * 2 + b) * p.n + i * 2 + a; mi[q] = Math.min(mi[q], p.mi[r]); ma[q] = Math.max(ma[q], p.ma[r]); } } this.pir.push({ n, mi, ma }); }
  }

  /* escolhe os blocos do quadro: LOD pela distância, corte pelo campo de visão, depois pela linha do horizonte */
  escolher(camera, detalhe, alcanceSombra) {
    const o = camera.position, F = (this.fru ??= new T.Frustum()).setFromProjectionMatrix((this.mvp ??= new T.Matrix4()).multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), cx = (this.cx ??= new T.Box3()), alc = this.u.uAlcance.value; this.u.uOlho.value.copy(o);
    for (let l = 0; l < 8; l++) alc[l] = 16 * 2 ** l * 2.1 * detalhe; const ver = this.listaV ??= [], Fs = this.motor.cascatas(camera), S = this.sombras, poca = this.pocaV ??= []; ver.length = 0; let fora = 0; for (const z of S) z.n = 0;
    const visita = (l, i, j) => {
      const p = this.pir[l], q = j * p.n + i, lado = 16 * 2 ** l, x0 = i * lado - MEIO, z0 = j * lado - MEIO, y0 = p.mi[q], y1 = p.ma[q], dx = Math.max(x0 - o.x, 0, o.x - x0 - lado), dz = Math.max(z0 - o.z, 0, o.z - z0 - lado), dy = Math.max(y0 - o.y, 0, o.y - y1), d = dist3(dx, dy, dz);
      if (l > 0 && d < alc[l - 1]) { for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) visita(l - 1, i * 2 + a, j * 2 + b); return; }
      cx.min.set(x0, y0 - .5, z0); cx.max.set(x0 + lado, y1 + .3, z0 + lado); for (let q = 0; q < Fs.length; q++) { const z = S[q]; if (z && z.n < 300 && (q < 2 || d < 60) && Fs[q].intersectsBox(cx)) { const A = z.a.array, e = z.n++ * 4; A[e] = x0; A[e + 1] = z0; A[e + 2] = lado; A[e + 3] = l; } } if (!this.motor.corteVisao || F.intersectsBox(cx)) { const e = poca[ver.length] ??= {}; e.x0 = x0; e.z0 = z0; e.lado = lado; e.l = l; e.y0 = y0; e.y1 = y1; e.d = d; ver.push(e); } else fora++;
    };
    const R = this.pir[NIVEIS_LOD - 1].n; for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) visita(NIVEIS_LOD - 1, i, j); ver.sort((a, b) => a.d - b.d);
    /* oclusão: cada bloco sobe a linha do horizonte por direção; quem fica inteiro abaixo dela não é desenhado */
    const hz = this.horizonte ??= { n: 256, v: new Float32Array(256), d: new Float32Array(256) }; hz.v.fill(-9); hz.d.fill(1e9); hz.o = o.clone?.() ?? o; let ocultos = 0, k = 0; const a = this.nos.array;
    for (const n of ver) {
      if (n.d > 24 && this.motor.corteOclusao && this.oculto(n.x0 + n.lado / 2, n.z0 + n.lado / 2, n.lado * .71, n.y1 + .4)) { ocultos++; continue; }
      if (k < 700) { a[k * 4] = n.x0; a[k * 4 + 1] = n.z0; a[k * 4 + 2] = n.lado; a[k * 4 + 3] = n.l; k++; }
      if (n.d > 6) this.erguer(n);
    }
    this.nVis = k; envia(this.nos, k); this.geo.instanceCount = k; for (const z of S) envia(z.a, z.n); const ct = this.contagem ??= {}; ct.blocos = k; ct.foraDaVista = fora; ct.ocultos = ocultos; return ct;
  }
  erguer(n) { // o bloco é maciço até a altura mínima dele: nada baixo atrás aparece
    const { v, d, n: B, o } = this.horizonte, cx = n.x0 + n.lado / 2 - o.x, cz = n.z0 + n.lado / 2 - o.z, dc = dist2(cx, cz), dentro = n.lado * .5; if (dc < dentro * 1.6) return; const longe = dc + dentro, sobe = (n.y0 - o.y) / (n.y0 > o.y ? longe : dc - dentro * .2 > 1 ? dc + dentro : longe), meio = Math.atan2(cz, cx), ab = Math.asin(Math.min(1, dentro / dc)) * .96, i0 = Math.ceil((meio - ab) / 6.2831853 * B), i1 = Math.floor((meio + ab) / 6.2831853 * B);
    for (let i = i0; i < i1; i++) { const q = (i % B + B) % B; if (sobe > v[q]) { v[q] = sobe; d[q] = longe; } }
  }
  /* está inteiro atrás de um morro? (centro, raio no chão, topo) */
  oculto(x, z, raio, topo) {
    const h = this.horizonte; if (!h?.o) return false; const { v, d, n: B, o } = h, cx = x - o.x, cz = z - o.z, dc = dist2(cx, cz); if (dc < raio * 1.5 + 10) return false; const perto = dc - raio, sobe = (topo - o.y) / (topo > o.y ? perto : dc + raio), meio = Math.atan2(cz, cx), ab = Math.asin(Math.min(1, raio / dc)), i0 = Math.floor((meio - ab) / 6.2831853 * B), i1 = Math.ceil((meio + ab) / 6.2831853 * B);
    for (let i = i0; i <= i1; i++) { const q = (i % B + B) % B; if (sobe > v[q] - .002 || d[q] > perto) return false; } return true;
  }

  material() {
    const u = this.u, vert = /* glsl */`attribute vec4 aNo; ${GLSL_ALTURA} uniform vec3 uOlho; uniform float uAlcance[8]; varying vec3 vMundo; varying float vNivel;
      vec3 pontoChao(){ int l = int(aNo.w + .5); vec2 g = position.xz, impar = fract(g * .5) * 2.; vec2 p = aNo.xy + g / ${Q}. * aNo.z; float h0 = alturaEm(p), d = distance(uOlho, vec3(p.x, h0, p.y)), k = clamp((d / uAlcance[l] - .72) / .24, 0., 1.);
        if (k > 0.) { p = aNo.xy + (g - impar * k) / ${Q}. * aNo.z; h0 = alturaEm(p); } vNivel = float(l) + k; return vec3(p.x, h0 + position.y * (.15 + aNo.z * .012), p.y); }`;
    const aplica = s => { Object.assign(s.uniforms, u); s.vertexShader = vert + '\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = pontoChao(); vMundo = transformed;'); };
    const m = this.mat = new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }); m.defines = { ...m.defines, CHAO: 1, TRILHA: this.pista.trilha ? 1 : 0, VENTO: this.visual.vento ? 1 : 0, FUNDO: this.visual.fundo ? 1 : 0, FLOR: this.visual.florChao ? 1 : 0, RASO: this.visual.farois ? 1 : 0 }; this.ajustes = { SULCOS: 1, VARIA: 1, REFLETE: 1 }; Object.assign(m.defines, this.ajustes);
    m.onBeforeCompile = s => { aplica(s); s.fragmentShader = CHAO_PARS + '\n' + s.fragmentShader.replace('#include <map_fragment>', CHAO_COR).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = pChao.rug;').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(pChao.nor, 0.)).xyz);').replace('#include <lights_fragment_begin>', RASANTE(.34)).replace('#include <aomap_fragment>', /* glsl */`{ float o = pChao.ao; reflectedLight.indirectDiffuse *= o; reflectedLight.indirectSpecular *= o * o; reflectedLight.directDiffuse *= mix(1., o, .25 + uCopa.x * smoothstep(uCopa.y, uCopa.z, distance(vMundo, uOlho))); float se = mix(1., .22, pChao.seco); reflectedLight.directSpecular *= se; reflectedLight.indirectSpecular *= mix(1., .45, pChao.seco); }
        #if REFLETE
          if (uTemReflexo > .5 && pChao.agua > .02) { vec2 q = gl_FragCoord.xy / uTela + pChao.nor.xz * .045; vec3 r = texture2D(uReflexo, vec2(q.x, q.y)).rgb; float f = .03 + .97 * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 5.); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, r * f, pChao.agua * .9); }
        #endif`); };
    m.customProgramCacheKey = () => 'chao' + JSON.stringify(m.defines);
    const malha = this.malha = new T.Mesh(this.geo, m); malha.frustumCulled = false; malha.receiveShadow = true; malha.name = 'relevo'; malha.onBeforeRender = (r, c, cam) => { const f = cam === this.motor.reflexo.cam ? this.fMeia : this.fTudo; this.geo.setDrawRange(f[0], f[1]); };
    /* sombra: uma malha por cascata, só com os blocos que ela enxerga; a de longe usa meia grade, um palmo mais baixa para não manchar */
    const dep = new T.MeshDepthMaterial({ depthPacking: T.BasicDepthPacking }); dep.onBeforeCompile = aplica; dep.side = T.DoubleSide;
    this.sombras = (this.visual.farois ? [0, 1, 2] : [0, 1]).map(k => { const g = new T.InstancedBufferGeometry(); g.index = this.geo.index; for (const n of ['position', 'normal']) g.setAttribute(n, this.geo.attributes[n]); const z = { n: 0, a: new T.InstancedBufferAttribute(new Float32Array(300 * 4), 4).setUsage(T.DynamicDrawUsage) }; g.setAttribute('aNo', z.a); g.instanceCount = 0; g.boundingSphere = this.geo.boundingSphere; const e = new T.Mesh(g, m); e.layers.set(4); e.frustumCulled = false; e.castShadow = true; e.customDepthMaterial = dep; e.name = 'sombraRelevo'; e.position.y = [-.012, -.07, -.16][k]; e.onBeforeShadow = (r, o, c, cs) => { g.instanceCount = this.motor.qualCascata(cs) === k ? z.n : 0; const f = k || this.motor.nivel < 2 ? this.fMeia : this.fTudo; g.setDrawRange(f[0], f[1]); }; this.grupo.add(e); z.g = g; return z; });
    this.grupo.add(malha);
  }
  /* montanhas ao longe: anéis quadrados que continuam o relevo até 2,4 km */
  longe(visual) {
    const L = 192, dist = [252, 262, 280, 305, 340, 390, 460, 560, 700, 880, 1120, 1450, 1900, 2500], pos = [], peso = [], nor = [], idx = [], nat = this.pista.natural, mont = visual.montanhas ?? 1; const alt = (x, z) => { const r = Math.max(Math.abs(x), Math.abs(z)); if (r <= MEIO) return this.pista.altura(x, z) - .5; const k = passoSuave(r, 270, 1300); return nat(x * (1 - k * .35), z * (1 - k * .35)) + mont * k * (60 + 170 * nat.ond(x * .0011 + 7, z * .0011 + 3, 4) ** 1.6 * 2 + 50 * nat.ond(x * .006, z * .006, 3)); };
    for (const d of dist) for (let i = 0; i <= L; i++) { const a = i / L * 4, s = Math.floor(a) % 4, f = (a - Math.floor(a)) * 2 - 1, [x, z] = s === 0 ? [f, -1] : s === 1 ? [1, f] : s === 2 ? [-f, 1] : [-1, -f], X = x * d, Z = z * d, e = Math.max(3, d * .012), y = alt(X, Z), nx = alt(X - e, Z) - alt(X + e, Z), nz = alt(X, Z - e) - alt(X, Z + e), l = Math.hypot(nx, 2 * e, nz); pos.push(X, y, Z); nor.push(nx / l, 2 * e / l, nz / l); const inc = Math.hypot(nx, nz) / (2 * e), v = nat.ond(X * .01, Z * .01, 3); peso.push(limitar((visual.verdeLonge ?? 1) * passoSuave(v, .3, .55) * (1 - passoSuave(inc, .5, .9)), 0, 1), passoSuave(inc, .5, 1)); }
    for (let r = 0; r < dist.length - 1; r++) for (let i = 0; i < L; i++) { const a = r * (L + 1) + i, b = a + L + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aPeso', new T.Float32BufferAttribute(peso, 2)); g.setIndex(idx); const u = this.u, m = new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide }); u.uMata ??= { value: new T.Color(...(visual.corMata ?? [.05, .075, .03])) }; u.uDensa ??= { value: visual.mataLonge ?? 0 };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute vec2 aPeso; varying vec2 vPeso; varying vec3 vMundo;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; vMundo = position; vPeso = aPeso;'); s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray uCor; uniform sampler2D uRuido; uniform float uEscala[5]; uniform vec3 uTom[5], uMata; uniform float uDensa; varying vec2 vPeso; varying vec3 vMundo;\n` + s.fragmentShader.replace('#include <map_fragment>', /* glsl */`{ vec2 p = vMundo.xz; float r = texture2D(uRuido, p * .0021).r, r2 = texture2D(uRuido, p * .013).g, r3 = texture2D(uRuido, p * .05).b; vec3 b = texture(uCor, vec3(p * uEscala[0] * .13, 0.)).rgb * uTom[0], v = texture(uCor, vec3(p * uEscala[3] * .13, 3.)).rgb * uTom[3], k = texture(uCor, vec3(vec2(p.x + p.y, vMundo.y) * uEscala[4] * .16, 4.)).rgb * uTom[4];
        vec3 c = mix(mix(b, v, vPeso.x), k, vPeso.y); float copa = smoothstep(.42, .6, r * .6 + r2 * .55 + uDensa * .35 - vPeso.y * .4); c = mix(c, uMata * (.45 + 1.3 * r3) , copa * min(1., uDensa + .35 * vPeso.x)); diffuseColor.rgb = c * (.75 + .5 * r2); }`); };
    this.serra = new T.Mesh(g, m); this.serra.frustumCulled = false; this.serra.name = 'serra'; this.grupo.add(this.serra);
  }

  /* o pneu afunda e empurra o barro para os lados. fundo em metros; o piso de trabalho não passa de 14 cm */
  afundar(x, z, fundo, raio = .42) {
    const H = this.pista.H, u = (x + MEIO) / CELULA, v = (z + MEIO) / CELULA, r = Math.ceil(raio * 2.2 / CELULA), ci = Math.round(u), cj = Math.round(v); this.original ??= H.slice(); if (ci < r + 2 || cj < r + 2 || ci > N - r - 3 || cj > N - r - 3) return;
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { const d = Math.hypot(i - u, j - v) * CELULA / raio, q = j * N + i, f = d < 1 ? -(1 - d * d) : d < 2.1 ? .34 * (1 - Math.abs(d - 1.5) / .6) : 0; if (f) { const o = this.original[q]; H[q] = limitar(H[q] + f * fundo, o - .14, o + .07); } }
    const s = this.sujo ??= { i0: 1e9, j0: 1e9, i1: -1, j1: -1 }; s.i0 = Math.min(s.i0, ci - r - 1); s.j0 = Math.min(s.j0, cj - r - 1); s.i1 = Math.max(s.i1, ci + r + 1); s.j1 = Math.max(s.j1, cj + r + 1);
  }
  /* envia à placa de vídeo só o retângulo que mudou */
  enviar() {
    const s = this.sujo; if (!s) return; const area = (s.i1 - s.i0) * (s.j1 - s.j0); this.sujo = null; const g = this.motor.renderer, gl = g.getContext(), w = s.i1 - s.i0 + 1, h = s.j1 - s.j0 + 1; if (area > 90000) return; this.normais(s.i0, s.j0, s.i1, s.j1);
    const a = new Float32Array(w * h), b = new Uint16Array(w * h * 4), H = this.pista.H; for (let j = 0; j < h; j++) { const o = (s.j0 + j) * N + s.i0; a.set(H.subarray(o, o + w), j * w); b.set(this.macro.subarray(o * 4, (o + w) * 4), j * w * 4); }
    const envia = (tex, fmt, tipo, d) => { const id = g.properties.get(tex).__webglTexture; if (!id) return; g.state.activeTexture(gl.TEXTURE0); g.state.bindTexture(gl.TEXTURE_2D, id); g.state.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); g.state.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.state.pixelStorei(gl.UNPACK_ALIGNMENT, 4); g.state.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.texSubImage2D(gl.TEXTURE_2D, 0, s.i0, s.j0, w, h, fmt, tipo, d); }; envia(this.tAltura, gl.RED, gl.FLOAT, a); envia(this.tMacro, gl.RGBA, gl.HALF_FLOAT, b);
  }
  liberar() { for (const t of [this.tAltura, this.tMacro, this.tA, this.tB, this.tFaixa, this.u.uCor.value, this.u.uRel.value]) t?.dispose(); this.geo.dispose(); this.mat.dispose(); this.serra.geometry.dispose(); this.serra.material.dispose(); }
}

const CHAO_PARS = /* glsl */`
precision highp sampler2DArray;
uniform highp sampler2D uAltura, uFaixa; uniform sampler2D uMacro, uMapaA, uMapaB, uRuido, uReflexo; uniform sampler2DArray uCor, uRel; uniform vec3 uSolC, uCorFlor[3]; uniform float uEscala[5]; uniform vec3 uTom[5]; uniform vec3 uOlho; uniform vec3 uCorLama, uCopa; uniform float uPedra, uMolhado, uLargura, uSulco, uTempo, uTemReflexo, uChuva, uNivelAgua; uniform vec2 uTela;
varying vec3 vMundo; varying float vNivel;
struct PChao { vec3 cor; vec3 nor; float rug, ao, agua, seco; } pChao;
/* duas leituras deslocadas por ruído: a foto não aparece repetida */
void camada(int i, vec2 uv, float k, out vec4 c, out vec4 r){ float f = float(i);
  #if VARIA
    float l = k * 7., a = floor(l), t = fract(l); vec2 o1 = sin(vec2(3., 7.) * a), o2 = sin(vec2(3., 7.) * (a + 1.)), dx = dFdx(uv), dy = dFdy(uv); vec4 c1 = textureGrad(uCor, vec3(uv + o1, f), dx, dy), c2 = textureGrad(uCor, vec3(uv + o2, f), dx, dy); float m = smoothstep(.25, .75, t - .25 * (c1.a - c2.a)); c = mix(c1, c2, m); r = m < .5 ? textureGrad(uRel, vec3(uv + o1, f), dx, dy) : textureGrad(uRel, vec3(uv + o2, f), dx, dy);
  #else
    c = texture(uCor, vec3(uv, f)); r = texture(uRel, vec3(uv, f));
  #endif
  c.rgb *= uTom[i]; }
void junta(int i, vec2 uv, float k, float w, inout vec4 C, inout vec4 R){ if (w < .015) return; vec4 c, r; camada(i, uv, k, c, r); float m = smoothstep(.38, .62, w + (c.a - C.a) * .42 * smoothstep(0., .2, w) * smoothstep(1., .8, w)); C = mix(C, c, m); R = mix(R, r, m); }
vec2 faixaEm(vec2 p){ vec2 g = (p + ${MEIO.toFixed(3)}) * ${(1 / CELULA).toFixed(1)}, i = floor(g), f = g - i; ivec2 c = clamp(ivec2(i), ivec2(0), ivec2(${N - 2})); vec2 a = texelFetch(uFaixa, c, 0).rg, b = texelFetch(uFaixa, c + ivec2(1, 0), 0).rg, d = texelFetch(uFaixa, c + ivec2(0, 1), 0).rg, e = texelFetch(uFaixa, c + ivec2(1), 0).rg; if (abs(a.x - e.x) > 4. || abs(b.x - d.x) > 4.) return a; return mix(mix(a, b, f.x), mix(d, e, f.x), f.y); }`;

const CHAO_COR = /* glsl */`{
  vec2 p = vMundo.xz, uvT = p / ${LADO.toFixed(1)} + .5; vec4 A = texture2D(uMapaA, uvT), B = texture2D(uMapaB, uvT), M = texture2D(uMacro, uvT), z1 = texture2D(uRuido, p * .013), z2 = texture2D(uRuido, p * .11); float dist = distance(vMundo, uOlho);
  vec3 nM = vec3(M.x, sqrt(max(.04, 1. - dot(M.xy, M.xy))), M.y); float k = z1.r;
  #if TRILHA
  /* trilha estreita: a borda é calculada pela distância até o meio dela, não lida do mapa (que tem meio metro por ponto) */
  vec2 st = vec2(0., 99.); float meiaL = max(B.r * 8., .3);
  if (dist < 95. && B.r > .01) { st = faixaEm(p); float e = abs(st.y) - meiaL + (z2.r - .5) * .42 + (texture2D(uRuido, p * .63).g - .5) * .3, d = smoothstep(95., 60., dist) * smoothstep(4., 3., meiaL), dentro = (1. - smoothstep(-.1, .2, e)) * (1. - A.a); A.r = mix(A.r, dentro, d); A.b *= 1. - (1. - smoothstep(-.05, .45, e)) * d; A.g = max(A.g, smoothstep(-.42, -.06, e) * (1. - smoothstep(.12, .5, e)) * (1. - A.a) * .8 * d); }
  #endif
  vec4 C, R; camada(0, p * uEscala[0], k, C, R);
  if (A.a > .02) { vec2 q = nM.y > .8 ? p : abs(nM.x) > abs(nM.z) ? vec2(p.y, vMundo.y) : vec2(p.x, vMundo.y); junta(4, q * uEscala[4], z1.g, A.a * smoothstep(.0, .25, A.a + (z2.r - .5) * .4), C, R); }
  junta(3, p * uEscala[3], z1.g, clamp(A.b * 1.25 + (z2.g - .5) * .5 * step(.02, A.b), 0., 1.), C, R);
  junta(1, p * uEscala[1], z1.b, A.r, C, R); junta(2, p * uEscala[2], k, clamp(A.g * 1.15 + (z2.b - .5) * .6 * step(.03, A.g), 0., 1.), C, R);
  C.rgb *= mix(.72, 1.28, z1.b * .6 + z2.r * .4); vec2 nD = R.xy * 2. - 1.; float ao = mix(1., R.a, .85), rug = R.b, sulco = 0., umido = uMolhado;
  #if SULCOS
  if (A.r > .05 && dist < 90.) {
    #if TRILHA
    float meiaW = meiaL;
    #else
    vec2 st = faixaEm(p); float meiaW = uLargura;
    #endif
    vec2 dir = normalize(B.gb * 2. - 1. + 1e-4), lat = vec2(-dir.y, dir.x); float some = smoothstep(90., 45., dist) * A.r * uSulco, incl = 0.;
    #if FUNDO
    /* sulcos fundos: muitas passadas quase paralelas, garganta escura e a parede do lado do sol fazendo sombra dentro */
    float ladoSol = dot(normalize(uSolC.xz + 1e-4), lat), comprida = clamp(length(uSolC.xz) / max(uSolC.y, .1) * .42, .25, 1.15), sombra = 0.;
    for (int j = 0; j < 9; j++) { float fj = float(j), c = (fj - 4.) / 4.5 * meiaW * .92 + (texture2D(uRuido, vec2(st.x * .0042 + fj * .37, fj * .173 + .1)).r - .5) * meiaW * .9, forca = smoothstep(.2, .46, texture2D(uRuido, vec2(st.x * .0065 + fj * .21, fj * .31)).g), l = .12 + .1 * fract(fj * .618), x = (st.y - c + (z2.r - .5) * .07) / l, g = exp(-x * x * x * x * .8 - x * x * .35) * forca;
      sombra = max(sombra, g * smoothstep(-.75, .55, x * ladoSol) * abs(ladoSol)); sulco = max(sulco, g); incl += 3.1 * x * g - 1.5 * (exp(-(x - 2.) * (x - 2.) * 1.6) * (x - 2.) - exp(-(x + 2.) * (x + 2.) * 1.6) * (x + 2.)) * forca; }
    incl = clamp(incl, -1.25, 1.25); C.rgb *= 1. - sombra * comprida * .26 * some; ao *= 1. - sulco * .1 * some;
    #else
    for (int j = 0; j < 6; j++) { float fj = float(j);
      #if TRILHA
      if (fj > .5 + meiaW * 1.5) break; float c = (texture2D(uRuido, vec2(st.x * .0082 + fj * .37, fj * .173 + .1)).r - .5) * meiaW * 1.7,
      #else
      float c = (fj - 2.5) / 3. * meiaW * .8 + (texture2D(uRuido, vec2(st.x * .0062 + fj * .37, fj * .173 + .1)).r - .5) * meiaW * 1.25,
      #endif
      forca = smoothstep(.35, .62, texture2D(uRuido, vec2(st.x * .009 + fj * .21, fj * .31)).g), l = .085 + .04 * fract(fj * .618), x = (st.y - c) / l, g = exp(-x * x) * forca; sulco = max(sulco, g); incl += 2. * x * g * forca - 1.1 * (exp(-(x - 1.9) * (x - 1.9) * 2.) * (x - 1.9) - exp(-(x + 1.9) * (x + 1.9) * 2.) * (x + 1.9)) * forca; }
    #endif
    float garra = sin(st.x * 52. + sin(st.y * 40.) * .5) * sulco * smoothstep(26., 8., dist); nD += (lat * incl * .5 + dir * garra * .35) * some * vec2(1., -1.); ao *= 1. - sulco * (FUNDO == 1 ? .14 : .3) * some; C.rgb *= 1. - sulco * .1 * some; rug = mix(rug, rug * .82, sulco * some); C.a = mix(C.a, C.a * .3, sulco * some); }
  #endif
  #if FLOR
  /* de longe os canteiros viram mancha de cor no morro */
  { float mf = smoothstep(.36, .7, texture2D(uRuido, p * .0068 + .3).g) * smoothstep(.34, .66, texture2D(uRuido, p * .41 + .13 * texture2D(uRuido, p * .053).rg).g * .6 + texture2D(uRuido, p * .047).r * .4) * A.b * (1. - A.r) * smoothstep(16., 52., dist); float cf = texture2D(uRuido, p * .0047).r; cf += (z2.r - .5) * .1; C.rgb = mix(C.rgb, mix(mix(uCorFlor[0], uCorFlor[1], smoothstep(.41, .47, cf)), uCorFlor[2], smoothstep(.55, .61, cf)), mf * .72); }
  #endif
  /* umidade e poças: a água ocupa primeiro o que é fundo */
  float poca = B.a, fundo = clamp(M.a * 2.2, -.3, .3), agua = smoothstep(.42, .6, poca * 1.05 + (.5 - C.a) * .5 + fundo * .3 - .12) * step(.02, poca) * step(.5, uMolhado + .5); float beira = vMundo.y - uNivelAgua; umido = max(umido, smoothstep(.55, .02, beira));
  #if TRILHA
  /* lama: cobre o chão com uma pasta escura e lisa, com água parada nos rasgos */
  float lama = smoothstep(.16, .6, B.a + (z2.g - .5) * .34 + (C.a - .5) * -.18); agua = lama * smoothstep(.5, .6, z2.a * .55 + (.5 - C.a) * .35 + .28 + sulco * .1); umido = max(umido, uPedra * smoothstep(.1, .7, A.a));
  #endif
  umido = max(umido * (.75 + .5 * z2.a), agua);
  float lum = dot(C.rgb, vec3(.3, .6, .1)); C.rgb = mix(C.rgb, mix(vec3(lum), C.rgb, 1.25) * .42, clamp(umido, 0., 1.)); rug = mix(max(rug, .84), max(.24, rug * .52), clamp(umido, 0., 1.) * .9); pChao.seco = 1. - clamp(umido, 0., 1.);
  #if TRILHA
  C.rgb = mix(C.rgb, uCorLama * (.62 + .75 * C.a) * (.85 + .3 * z1.g), lama * .9); rug = mix(rug, .2 + .3 * C.a, lama); nD *= 1. - lama * .25; pChao.seco *= 1. - lama;
  #endif
  #if VENTO
  /* areia que corre rente ao chão, em línguas compridas no sentido do vento */
  { float vu = dot(p, vec2(.958, .287)), vv = dot(p, vec2(-.287, .958)), l1 = texture2D(uRuido, vec2(vu * .013 - uTempo * .075, vv * .085 + z1.r * .25)).r, l2 = texture2D(uRuido, vec2(vu * .041 - uTempo * .2, vv * .26 + .3)).g, areia = smoothstep(.5, .78, l1 * .62 + l2 * .5) * (.25 + .9 * z1.b) * smoothstep(170., 90., dist); C.rgb = mix(C.rgb, vec3(.66, .45, .26), min(.62, areia * .6)); nD *= 1. - .6 * areia; rug = mix(rug, .97, areia); }
  #endif
  float perto = smoothstep(70., 18., dist); vec3 nor = normalize(nM + vec3(nD.x, 0., -nD.y) * mix(.45, 1.05, perto) * (1. - agua * .96));
  if (agua > .01) { vec2 o = vec2(0.); if (uChuva > .01) for (int j = 0; j < 2; j++) { vec2 g = p * (2.6 + float(j) * 1.7) + float(j) * 7.3, c = floor(g), f = fract(g) - .5; float h = fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5), t = fract(uTempo * 1.6 + h); vec2 e = f - (vec2(fract(h * 17.), fract(h * 31.)) - .5) * .5; float d = length(e); o += e / max(d, .02) * sin((d - t * .5) * 48.) * exp(-abs(d - t * .5) * 22.) * (1. - t); }
    o += (texture2D(uRuido, p * .35 + uTempo * .02).rg - .5) * .08; nor = normalize(mix(nor, normalize(vec3(o.x * .35, 1., o.y * .35)), agua)); C.rgb = mix(C.rgb, C.rgb * .55, agua); rug = mix(rug, .05, agua); ao = mix(ao, 1., agua); }
  pChao.cor = C.rgb; pChao.nor = nor; pChao.rug = clamp(rug, .04, 1.); pChao.ao = ao * M.b; pChao.agua = agua; diffuseColor.rgb = C.rgb; }`;
