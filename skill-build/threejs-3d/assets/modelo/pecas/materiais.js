/* Superfícies: texturas geradas por código, acabamentos prontos e a "roupa" comum dos materiais
   (variação de cor pelo mundo, vento e névoa tingida pelo sol). */
import * as THREE from 'three';

/* Valores que todos os materiais vestidos leem: mude aqui uma vez e a cena inteira acompanha. */
export const COMUNS = {
  uTempo: { value: 0 }, uVento: { value: 1 }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uCorSol: { value: new THREE.Color(0, 0, 0) },
};
const RUIDO = `
float _h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float _n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(_h(i), _h(i + vec2(1, 0)), f.x), mix(_h(i + vec2(0, 1)), _h(i + vec2(1, 1)), f.x), f.y); }
float _f(vec2 p) { return _n(p) * .55 + _n(p * 2.07 + 7.) * .3 + _n(p * 4.3 + 3.) * .15; }
float _h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float _n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  return mix(mix(mix(_h3(i), _h3(i + e.yxx), f.x), mix(_h3(i + e.xyx), _h3(i + e.yyx), f.x), f.y), mix(mix(_h3(i + e.xxy), _h3(i + e.yxy), f.x), mix(_h3(i + e.xyy), _h3(i + e.yyy), f.x), f.y), f.z); }
vec3 _v(vec3 p) { return vec3(p.y * .8 + p.z * .6, p.z * .8 - p.y * .6, p.x) * 2.07 + 5.; } // cada camada gira: sem isso o ruído alinha e vira tecido
float _m(vec3 p) { float s = _n3(p) * .55; p = _v(p); s += _n3(p) * .3; return s + _n3(_v(p)) * .15; }
`;

/* Veste um material: chame uma vez por material, antes do primeiro desenho.
   variacao: manchas grandes e pequenas de claro e escuro presas ao mundo (mata a repetição da textura)
   objeto: true prende a variação ao objeto. Use em tudo que anda ou gira, senão a mancha escorrega por cima dele
   vento: quanto a ponta da planta balança, em metros (a base fica parada)
   fragmento: GLSL extra que muda diffuseColor (cor) ou soma em totalEmissiveRadiance (luz própria: brasa, tela, contorno aceso). À mão: vMundo (posição no mundo) e vObj (posição no objeto), em metros, _inc (0 = chão plano, 1 = parede),
              _n(vec2) (ruído simples), _f(vec2) (em três camadas) e _m(vec3) (sem esticar em nenhuma face), todos de 0 a 1
   uniforms: { uFrente: { value: 0 } } valores seus para usar em fragmento e altura; mude uFrente.value a cada quadro (queimar, dissolver, varrer)
   altura: expressão GLSL em metros com as mesmas variáveis; vira relevo fino, sem textura e sem repetir. É calculada três vezes por pixel: curta */
const tipoGLSL = v => typeof v === 'number' ? 'float' : v.isTexture ? 'sampler2D' : v.isColor || v.isVector3 ? 'vec3' : v.isVector2 ? 'vec2' : v.isMatrix3 ? 'mat3' : v.isMatrix4 ? 'mat4' : 'vec4';
export function vestir(mat, { variacao = 0, escala = .03, objeto = false, vento = 0, nevoaSol = true, uniforms = {}, fragmento = '', altura = '', nome = '' } = {}) {
  const meus = Object.entries(uniforms).map(([k, u]) => `uniform ${tipoGLSL(u.value)} ${k};\n`).join('');
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, COMUNS, uniforms);
    s.vertexShader = 'varying vec3 vMundo, vObj; uniform float uTempo, uVento;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 _p = vec4(transformed, 1.), _b = vec4(0., 0., 0., 1.); vObj = position * length(modelMatrix[0].xyz);
      #ifdef USE_INSTANCING
        vObj *= length(instanceMatrix[0].xyz);
        _p = instanceMatrix * _p; _b = instanceMatrix * _b;
      #endif
      ${vento ? `{ vec3 w = (modelMatrix * _b).xyz; float k = max(transformed.y, 0.); k = k / (k + 3.) * ${vento.toFixed(3)} * uVento;
        vec2 o = vec2(sin(uTempo * 1.3 + w.x * .13 + w.z * .09) + .4 * sin(uTempo * 3.1 + w.x + transformed.y), .6 * cos(uTempo * 1.7 + w.z * .17)) * k;
        transformed.xz += o; _p.xz += o; }` : ''}
      vMundo = (modelMatrix * _p).xyz;
      #include <project_vertex>`).replace('#include <color_vertex>', `#include <color_vertex>
      #if defined(USE_COLOR) && defined(USE_INSTANCING_COLOR)
        if (color.r < 0.) vColor.rgb = -color.rgb; // parte "fixa" de juntar(): a cor de cada cópia não a tinge
      #endif`);
    let f = 'varying vec3 vMundo, vObj; uniform vec3 uSol, uCorSol; uniform float uTempo;\n' + meus + RUIDO + s.fragmentShader;
    f = f.replace('#include <color_fragment>', `#include <color_fragment>
      float _inc = 1. - abs((vec4(normalize(vNormal), 0.) * viewMatrix).y);
      ${!variacao ? '' : objeto ? `diffuseColor.rgb *= 1. + ${variacao.toFixed(3)} * ((_m(vObj * ${escala.toFixed(4)}) - .5) * 1.5 + (_m(vObj * ${(escala * 9).toFixed(4)}) - .5) * .8);`
        : `diffuseColor.rgb *= 1. + ${variacao.toFixed(3)} * ((_f(vMundo.xz * ${escala.toFixed(4)}) - .5) * 1.5 + (_n(vMundo.xz * ${(escala * 17).toFixed(4)} + vMundo.y) - .5) * .7);`}
      ${fragmento}`);
    /* a altura é refeita no pixel do lado e no de cima. Derivar o valor pronto (dFdx(altura)) seria mais barato, mas sai em blocos de 2x2 pixels na luz rasante */
    if (altura) f = f.replace('void main() {', `float _alt(vec3 vMundo, vec3 vObj, float _inc) { return ${altura}; }\nvoid main() {`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float _k = 1. / (1. + dot(vViewPosition, vViewPosition) * .00002), _a = _alt(vMundo, vObj, _inc); // de longe o relevo some: evita cintilar
        float _u = (_alt(vMundo + dFdx(vMundo), vObj + dFdx(vObj), _inc) - _a) * _k, _w = (_alt(vMundo + dFdy(vMundo), vObj + dFdy(vObj), _inc) - _a) * _k;
        vec3 _x = dFdx(-vViewPosition), _y = dFdy(-vViewPosition), _r = cross(_y, normal), _s = cross(normal, _x);
        float _d = dot(_x, _r); normal = normalize(abs(_d) * normal - sign(_d) * (_u * _r + _w * _s)); }`);
    if (nevoaSol) f = f.replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        vec3 _d = normalize(vMundo - cameraPosition); float _s = max(dot(_d, uSol), 0.);
        #ifdef FOG_EXP2
          float _k = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth * exp(-max(vMundo.y, 0.) * .004));
        #else
          float _k = smoothstep(fogNear, fogFar, vFogDepth);
        #endif
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor + uCorSol * (pow(_s, 5.) * .22 + pow(_s, 40.) * .3), _k);
      #endif`);
    s.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => ['v', variacao, escala, objeto, vento, nevoaSol, meus, fragmento, altura, nome].join('|');
  return mat;
}

/* ---------- texturas por código, que emendam nas bordas ---------- */
export function ruido(n = 256, celulas = 8, oitavas = 4, semente = 1) {
  const fora = new Float32Array(n * n); let amp = 1, soma = 0, s = semente * 9973 + celulas;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let o = 0; o < oitavas; o++) {
    const c = celulas << o, g = Float32Array.from({ length: c * c }, r);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * c, v = y / n * c, i = u | 0, j = v | 0, a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b);
      const G = (X, Y) => g[(Y % c) * c + X % c];
      fora[y * n + x] += amp * ((G(i, j) * (1 - p) + G(i + 1, j) * p) * (1 - q) + (G(i, j + 1) * (1 - p) + G(i + 1, j + 1) * p) * q);
    }
    soma += amp; amp *= .55;
  }
  return fora.map(v => v / soma);
}
function textura(dados, n, repete, cor = false) {
  const t = new THREE.DataTexture(dados, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repete, repete);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  if (cor) t.colorSpace = THREE.SRGBColorSpace; // só textura de COR é sRGB; relevo e rugosidade são números
  t.needsUpdate = true; return t;
}
/* Relevo miúdo (mapa de normais) a partir de uma altura n x n. */
export function relevo(altura, n, forca = 2, repete = 1) {
  const d = new Uint8Array(n * n * 4), H = (x, y) => altura[((y + n) % n) * n + (x + n) % n];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = (H(x - 1, y) - H(x + 1, y)) * forca, b = (H(x, y - 1) - H(x, y + 1)) * forca, l = Math.hypot(a, b, 1), i = (y * n + x) * 4;
    d[i] = (a / l * .5 + .5) * 255; d[i + 1] = (b / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  return textura(d, n, repete);
}
/* Tons de cinza (rugosidade) ou de cor: f(valor, x, y) devolve 0..1 ou [r, g, b] em 0..1. */
export function mapa(altura, n, f, repete = 1, cor = false) {
  const d = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const v = f(altura[i], i % n, i / n | 0), t = Array.isArray(v) ? v : [v, v, v];
    for (let k = 0; k < 3; k++) d[i * 4 + k] = THREE.MathUtils.clamp(t[k], 0, 1) * 255; d[i * 4 + 3] = 255;
  }
  return textura(d, n, repete, cor);
}
/* Texto ou desenho em 2D (rótulo, placa, tela): desenha(ctx, largura, altura). */
export function desenho(largura, altura, desenha, { cor = true } = {}) {
  const c = document.createElement('canvas'); c.width = largura; c.height = altura; desenha(c.getContext('2d'), largura, altura);
  const t = new THREE.CanvasTexture(c); if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- acabamentos ---------- */
const fina = { get relevo() { return this._r ??= relevo(ruido(256, 48, 3), 256, 1.4, 6); }, get riscos() {
  if (this._s) return this._s; const n = 256, linhas = ruido(n, 64, 2, 5), a = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[y * n + x] = linhas[y * n + 3] * .8 + linhas[y * n + x] * .2;
  return this._s = mapa(a, n, v => .55 + v * .75, 2);
} };
/* A sombra sai pela face da frente. O padrão do three.js usa a de trás, e isso deixa um filete de luz entre o objeto e a sombra dele. */
const frente = o => ({ shadowSide: o?.side === THREE.DoubleSide ? THREE.DoubleSide : THREE.FrontSide, ...o });
/* Valores que se comportam como o material de verdade. A cor é do material, nunca branco ou preto puros. */
export const acabamento = {
  pintura: (cor, o) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: .42, clearcoat: 1, clearcoatRoughness: .05, ...frente(o) }),
  plastico: (cor, o) => new THREE.MeshStandardMaterial({ color: cor, roughness: .45, normalMap: fina.relevo, normalScale: new THREE.Vector2(.12, .12), ...frente(o) }),
  borracha: (cor = '#17181a', o) => new THREE.MeshStandardMaterial({ color: cor, roughness: .82, normalMap: fina.relevo, normalScale: new THREE.Vector2(.35, .35), ...frente(o) }),
  metal: (cor = '#c9ccd1', o) => new THREE.MeshStandardMaterial({ color: cor, metalness: 1, roughness: .28, ...frente(o) }),
  escovado: (cor = '#b9bdc4', o) => new THREE.MeshStandardMaterial({ color: cor, metalness: 1, roughness: .6, roughnessMap: fina.riscos, ...frente(o) }),
  /* Metal preto: metalness baixo. O reflexo do metal vem da cor dele, então preto com metalness 1 não reflete nada e vira um buraco. */
  anodizado: (cor = '#1b1d21', o) => new THREE.MeshPhysicalMaterial({ color: cor, metalness: .15, roughness: .4, specularIntensity: 1, ior: 1.75, normalMap: fina.relevo, normalScale: new THREE.Vector2(.08, .08), ...frente(o) }),
  /* Vidro barato: transparente e muito refletivo. transmission custa a cena inteira de novo; deixe para uma peça só, em "Alto". */
  vidro: (cor = '#dfe9ee', o) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: .02, transparent: true, opacity: .18, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false, ...o }),
  luz: (cor, forca = 4, o) => new THREE.MeshStandardMaterial({ color: '#000', emissive: cor, emissiveIntensity: forca, ...o }),
  /* Objeto feito com juntar(): a cor vem dos vértices. */
  vertices: o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, ...frente(o) }),
};
