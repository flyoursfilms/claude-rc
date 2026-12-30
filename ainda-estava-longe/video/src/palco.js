// Palco 3D: desenha uma cena da skill threejs-3d e passa por um "traço" (cinema, duas cores, tinta, retícula, pintura, anime).
import * as THREE from 'three';
import { Acabamento } from '../skill-3d/efeitos.js';
import { COMUNS } from '../skill-3d/materiais.js';
export const ESTILO = { cinema: 0, duo: 1, tinta: 2, reticula: 3, pintura: 4, anime: 5 };
const FRAG = `
varying vec2 v; uniform sampler2D tCor, tProf; uniform vec2 px; uniform float modo, tempo, perto, longe, forca; uniform vec3 A, B, C;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
vec3 cor(vec2 u) { return pow(max(texture2D(tCor, u).rgb, 0.), vec3(1. / 2.2)); }
float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
float z(vec2 u) { float d = texture2D(tProf, u).x; return perto * longe / (longe - d * (longe - perto)); }
float borda(vec2 u, float e) { vec2 a = px * e; float c = z(u), s = abs(z(u + vec2(a.x, 0.)) + z(u - vec2(a.x, 0.)) - 2. * c) + abs(z(u + vec2(0., a.y)) + z(u - vec2(0., a.y)) - 2. * c);
  float k = smoothstep(.03, .09, s / c) * step(c, 60.); vec3 q = cor(u + a) - cor(u - a), r = cor(u + vec2(a.x, -a.y)) - cor(u + vec2(-a.x, a.y)); return max(k, smoothstep(.22, .5, length(q) + length(r)) * .9); }
vec3 pinta(vec2 u) { vec3 m[4]; float s[4]; float menor = 9., q; vec3 r = vec3(0.);
  for (int k = 0; k < 4; k++) { vec2 d = vec2(k == 0 || k == 2 ? -1. : 1., k < 2 ? -1. : 1.); vec3 a = vec3(0.), b = vec3(0.);
    for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = cor(u + d * vec2(float(i), float(j)) * px * 2.3); a += c; b += c * c; }
    a /= 16.; b = abs(b / 16. - a * a); q = b.r + b.g + b.b; if (q < menor) { menor = q; r = a; } } return r; }
void main() {
  vec2 P = v / px; vec3 c; float passo = floor(tempo * 8.);
  if (modo < .5) c = cor(v);
  else if (modo < 1.5) { float l = lum(cor(v)); l = l * forca + (n(P * .35) - .5) * .05; float k = floor(l * 5. + .5) / 5.; k = mix(k, l, .35); c = k < .5 ? mix(A, B, clamp(k * 2., 0., 1.)) : mix(B, C, clamp(k * 2. - 1., 0., 1.)); c += (h(P + passo) - .5) * .05; }
  else if (modo < 2.5) { vec2 u = v + (vec2(n(P * .018 + passo * 7.), n(P * .018 + 40. + passo * 3.)) - .5) * px * 7.; float l = lum(cor(u)) * forca, e = borda(u, 2.2);
    float r1 = smoothstep(.62, .34, abs(fract((P.x + P.y + n(P * .03) * 9.) / 13.) - .5) * 2.) * smoothstep(.42, .30, l), r2 = smoothstep(.62, .3, abs(fract((P.x - P.y + n(P * .04) * 9.) / 11.) - .5) * 2.) * smoothstep(.2, .1, l);
    vec3 papel = mix(A, C, smoothstep(.62, .72, l)) * (.95 + .07 * n(P * .6)); c = mix(papel, B, clamp(max(e, max(r1, r2) * .8), 0., 1.)); }
  else if (modo < 3.5) { float l = clamp(lum(cor(v)) * forca, 0., 1.); vec2 g = mat2(.7071, .7071, -.7071, .7071) * P / 11.; float d = length(fract(g) - .5), r = sqrt(1. - l) * .72; float k = smoothstep(r + .06, r - .06, d); c = mix(A, B, k); c = mix(c, C, smoothstep(.86, .93, l)); c *= .96 + .06 * n(P * .8); }
  else if (modo < 4.5) { vec2 u = v + (vec2(n(P * .05 + passo), n(P * .05 + 9.)) - .5) * px * 5.; c = pinta(u); c = mix(vec3(lum(c)), c, 1.18); c *= .93 + .14 * n(vec2(P.x * .5, P.y * .07)) * (.6 + .4 * n(P * .4)); }
  else { vec3 q = cor(v); float l = max(lum(q), .001), k = (floor(l * 6.) + smoothstep(.35, .65, fract(l * 6.))) / 6.; c = q * mix(1., k / l, .8); c = mix(vec3(lum(c)), c, 1.2); c = mix(c, A, borda(v, 1.6) * .85); }
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`;
let R, alvo, saida, tri, passe, olho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cw = 0, ch = 0;
export const camera = new THREE.PerspectiveCamera(35, 1, .1, 900);
const acab = new Acabamento(camera, { tom: 'agx' }), padrao = { ...acab.ajuste };
export const iniciar = () => {
  R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  passe = new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries({ tCor: null, tProf: null, px: new THREE.Vector2(), modo: 0, tempo: 0, perto: .1, longe: 900, forca: 1, A: new THREE.Vector3(), B: new THREE.Vector3(), C: new THREE.Vector3() }).map(([k, value]) => [k, { value }])), vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FRAG, depthTest: false, depthWrite: false });
  tri = new THREE.Mesh(g, passe); tri.frustumCulled = false; return R;
};
export const renderizador = () => R;
const tamanho = (w, h) => {
  if (w === cw && h === ch) return; cw = w; ch = h; R.setSize(w, h, false); alvo?.dispose(); saida?.dispose();
  alvo = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType) }); saida = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }); acab.setSize(w, h);
};
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
export const revelar = (cena, w, h, t, { estilo = 'cinema', cores = ['#000000', '#888888', '#ffffff'], forca = 1, ajuste = {} }) => {
  tamanho(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); COMUNS.uTempo.value = t; if (cena.sol) { COMUNS.uSol.value.copy(cena.sol); COMUNS.uCorSol.value.copy(cena.corSol); }
  R.setRenderTarget(alvo); R.clear(); R.render(cena.scene, camera);
  Object.assign(acab.ajuste, padrao, { exposicao: cena.exposicao ?? 1, grao: estilo === 'cinema' ? .03 : 0, vinheta: estilo === 'cinema' ? .35 : .1 }, ajuste); acab.tempo = t; acab.render(R, saida, alvo, 0);
  const U = passe.uniforms; U.tCor.value = saida.texture; U.tProf.value = alvo.depthTexture; U.px.value.set(1 / w, 1 / h); U.modo.value = ESTILO[estilo]; U.tempo.value = t; U.perto.value = camera.near; U.longe.value = camera.far; U.forca.value = forca; ['A', 'B', 'C'].forEach((k, i) => U[k].value.set(...hex(cores[i])));
  R.setRenderTarget(null); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.render(tri, olho); return R.domElement;
};
