/* Imagem final. A cena é desenhada em luz real (HDR) e passa por: oclusão de ambiente + luz volumétrica (meia resolução),
   névoa de altura com dispersão, desfoque de movimento, brilho (bloom), curva de filme, correção de cor, vinheta, grão e lama na lente. */
import * as T from '../lib/three.js';
import { FAROL } from './farol.js';

const V = /* glsl */`in vec3 position; out vec2 uv; void main(){ uv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const COMUM = /* glsl */`precision highp float; precision highp int; precision highp sampler2DShadow; in vec2 uv; out vec4 sai; uniform vec2 uE, uLim, uF, uLimF;
/* a cena ocupa só um pedaço da imagem (motor.escala): toda leitura passa por aqui */
#define LE(t, q) texture(t, min(q, uLim) * uE)
#define LF(t, q) texture(t, min(q, uLimF) * uF)
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }`;
const PROF = /* glsl */`uniform highp sampler2D uProf; uniform vec2 uCorte; uniform mat4 uInvP, uInvV; uniform vec3 uOlho;
float metros(float z){ return uCorte.x * uCorte.y / (uCorte.y - z * (uCorte.y - uCorte.x)); }
vec3 daVista(vec2 q, float z){ vec4 p = uInvP * vec4(vec3(q, z) * 2. - 1., 1.); return p.xyz / p.w; }`;

/* meia resolução: rgb = luz espalhada no ar com sombra, a = oclusão de ambiente */
const MEIA = COMUM + PROF + /* glsl */`
uniform vec2 uPx; uniform float uProj, uTempo, uDens, uPiso, uAlt, uG; uniform vec3 uSol, uCorSol; uniform sampler2D uRuido;
#if VOLUME
uniform highp sampler2DShadow uSombra; uniform mat4 uMS[2]; uniform vec4 uCasc[2]; uniform mat4 uVista;
float claro(vec3 p){ float d = -(uVista * vec4(p, 1.)).z; int i = d < uCasc[0].y ? 0 : 1; if (d > uCasc[1].y) return 1.; vec4 q = uMS[i] * vec4(p, 1.); return texture(uSombra, vec3(q.xy, q.z - .0015)); }
#if FAROIS
uniform vec4 uFarP[4], uFarD[4]; uniform vec3 uFarC; uniform float uFarV;
#if FAROIS > 1
uniform highp sampler2DShadow uSomF; uniform mat4 uMF;
#endif
/* luz dos faróis que este ponto do ar manda para o olho: mais forte com o farol de frente, recortada pelos troncos no farol de quem joga */
float noAr(vec3 p, vec3 rd){ float s = 0.; for (int i = 0; i < 4; i++) { if (uFarP[i].w <= 0.) continue; vec3 d = p - uFarP[i].xyz; float l = length(d) + .001; d /= l; float f = uFarP[i].w * smoothstep(uFarD[i].w, uFarD[i].w + .2, dot(d, uFarD[i].xyz)) / (1. + .035 * l * l) * (.5 + 1.1 * pow(max(dot(d, -rd), 0.), 6.)); if (f < .0004) continue;
#if FAROIS > 1
  if (i == 0) { vec4 q = uMF * vec4(p, 1.); q.xyz /= q.w; if (q.w > 0. && q.z < 1. && max(abs(q.x - .5), abs(q.y - .5)) < .5) f *= texture(uSomF, vec3(q.xy, q.z - .0012)); }
#endif
  s += f; } return s; }
#endif
#endif
void main(){ float z = LE(uProf, uv).r; vec3 P = daVista(uv, min(z, .999999)); float n = ign(gl_FragCoord.xy + fract(uTempo * .0) * 5.); sai = vec4(0., 0., 0., 1.);
#if AO
  if (z < 1. && -P.z < 140.) { vec2 t = uPx; vec3 dx1 = daVista(uv + vec2(t.x, 0.), LE(uProf, uv + vec2(t.x, 0.)).r) - P, dx2 = P - daVista(uv - vec2(t.x, 0.), LE(uProf, uv - vec2(t.x, 0.)).r), dy1 = daVista(uv + vec2(0., t.y), LE(uProf, uv + vec2(0., t.y)).r) - P, dy2 = P - daVista(uv - vec2(0., t.y), LE(uProf, uv - vec2(0., t.y)).r);
    vec3 N = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2)); float s = 0., raio = .85, rt = min(.16, raio * uProj / -P.z); 
    for (int i = 0; i < AO; i++) { float a = (float(i) + n) / float(AO), g = 6.2831853 * (a * 3. + n); vec2 q = uv + vec2(cos(g) * uPx.x / uPx.y, sin(g)) * a * rt; float zq = LE(uProf, q).r; vec3 v = daVista(q, zq) - P; float vv = dot(v, v), vn = dot(v, N) - .012 - .0015 * -P.z, f = max(raio * raio - vv, 0.); s += f * f * f * max(vn / (vv + .02), 0.); }
    float ao = max(0., 1. - s * 5. / (pow(raio, 6.) * float(AO)) * raio); sai.a = mix(1., pow(ao, 1.15), smoothstep(140., 60., -P.z) * mix(.42, 1., smoothstep(.8, 2.2, -P.z))); }
#endif
#if VOLUME
  { vec3 W = (uInvV * vec4(P, 1.)).xyz, rd = W - uOlho; float L = length(rd); rd /= L; float fim = min(L, 130.), t0 = 0.; vec3 soma = vec3(0.); float somaF = 0.; float c = dot(rd, uSol), fase = mix((1. - uG * uG) / pow(1. + uG * uG - 2. * uG * c, 1.5), 1., .32) * .0796, T = 1.;
    for (int i = 0; i < VOLUME; i++) { float a = (float(i) + n) / float(VOLUME), t = fim * a * a, dt = fim * 2. * a / float(VOLUME); vec3 p = uOlho + rd * t; float d = uDens * exp(-max(p.y - uPiso, 0.) / uAlt) * (.55 + .9 * texture(uRuido, p.xz * .017 + vec2(uTempo * .006, p.y * .02)).r); float e = d * dt; soma += claro(p) * T * e * vec3(1.);
#if FAROIS
      somaF += noAr(p, rd) * T * e;
#endif
      T *= exp(-e); }
    sai.rgb = soma * fase * uCorSol;
#if FAROIS
    sai.rgb += somaF * uFarC * uFarV;
#endif
  }
#endif
}`;
/* borra sem passar por cima de bordas de objetos */
const BORRA = COMUM + PROF + /* glsl */`uniform sampler2D uTex; uniform vec2 uDir; void main(){ float z0 = metros(LE(uProf, uv).r); vec4 s = LE(uTex, uv) * .2; float w = .2; for (int i = 1; i <= 3; i++) for (int k = -1; k <= 1; k += 2) { vec2 q = uv + uDir * float(i * k); float z = metros(LE(uProf, q).r), g = exp(-float(i * i) * .16) * max(0., 1. - abs(z - z0) / (z0 * .06 + .1)) * .2; s += LE(uTex, q) * g; w += g; } sai = s / w; }`;

const COMPOE = COMUM + PROF + /* glsl */`uniform sampler2D uCena, uMeia; uniform vec2 uPxM; uniform vec3 uSol, uCorSol, uNevoa; uniform float uDens, uPiso, uAlt, uG, uForcaAO, uLongeD; uniform vec4 uBase;
void main(){ vec3 c = LE(uCena, uv).rgb; float z = LE(uProf, uv).r, zm = metros(z);
#if MEIA_LIGADA
  vec4 m = vec4(0.); float w = 1e-4; vec2 b = floor(uv / uPxM - .5) * uPxM + uPxM * .5, f = (uv - b) / uPxM; for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { vec2 q = b + vec2(i, j) * uPxM; float g = (i == 0 ? 1. - f.x : f.x) * (j == 0 ? 1. - f.y : f.y), d = abs(metros(LE(uProf, q).r) - zm) / (zm * .05 + .08); g *= 1. / (1. + d * d * 40.) + .0001; m += LE(uMeia, q) * g; w += g; } m /= w;
  float lum = dot(c, vec3(.3, .6, .1)); if (z < 1.) c *= mix(1., m.a, uForcaAO * mix(1., .6, smoothstep(.25, 1.2, lum)));
#endif
  vec3 P = daVista(uv, min(z, .9999999)), W = (uInvV * vec4(P, 1.)).xyz, rd = W - uOlho; float L = length(rd); rd /= L; if (z >= 1.) L = uLongeD;
  /* névoa que fica no vale: integral exata da densidade com a altura; azul se espalha mais que vermelho */
  float y0 = max(uOlho.y - uPiso, 0.), ky = rd.y / uAlt, od = uDens * exp(-y0 / uAlt) * (abs(ky) < 1e-4 ? L : (1. - exp(-clamp(L * ky, -20., 60.))) / ky); od = min(od, 24.); vec3 Tr = exp(-od * vec3(.82, 1., 1.28)); float co = dot(rd, uSol), mie = (1. - uG * uG) / pow(1. + uG * uG - 2. * uG * co, 1.5) * .0796;
  vec3 luz = uNevoa * (.85 + .15 * co * co)
#if VOLUME
    ; c = c * Tr + luz * (1. - Tr) + uCorSol * mie * .55 * max(vec3(0.), 1. - Tr) * smoothstep(60., 220., L) + m.rgb;
#else
    + uCorSol * mie * .8; c = c * Tr + luz * (1. - Tr);
#endif
  sai = vec4(max(c, 0.), 1.); }`;
const DESCE = COMUM + /* glsl */`uniform sampler2D uTex; uniform vec2 uPx; uniform float uPrimeira; vec3 l(vec2 o){ vec3 c = min(LE(uTex, uv + o * uPx).rgb, vec3(24.)); return uPrimeira > .5 ? c / (1. + max(c.r, max(c.g, c.b)) * .25) : c; } void main(){ vec3 c = l(vec2(0.)) * .25 + (l(vec2(-1., -1.)) + l(vec2(1., -1.)) + l(vec2(-1., 1.)) + l(vec2(1.))) * .125 + (l(vec2(-2., 0.)) + l(vec2(2., 0.)) + l(vec2(0., 2.)) + l(vec2(0., -2.))) * .0625; sai = vec4(c, 1.); }`;
const SOBE = COMUM + /* glsl */`uniform sampler2D uTex, uMais; uniform vec2 uPx; uniform float uPeso; void main(){ vec3 c = vec3(0.); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) c += LE(uTex, uv + vec2(i, j) * uPx).rgb * (i == 0 ? 2. : 1.) * (j == 0 ? 2. : 1.); sai = vec4(LF(uMais, uv).rgb + c / 16. * uPeso, 1.); }`;

const FINAL = COMUM + PROF + /* glsl */`uniform sampler2D uTex, uBloom, uRuido, uManchas; uniform vec2 uPx; uniform mat4 uVPant; uniform mat4 uMotoInv[6], uMotoAnt[6]; uniform int uMotos; uniform float uLuar, uBorra, uExpo, uBrilho, uVinheta, uGrao, uTempo, uLama, uPingos, uAberra, uEsmaece; uniform vec3 uSombraC, uMeioC, uAltaC; uniform float uSat, uContraste, uVel;
vec3 aces(vec3 v){ v = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * v; vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .432951) + .238081; return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * (a / b), 0., 1.); }
vec3 le(vec2 q){ return LE(uTex, q).rgb; }
void main(){ vec2 q = uv; float suja = 0.;
#if LENTE
  if (uLama > .01 || uPingos > .01) { vec2 r = vec2(uPx.y / uPx.x, 1.); vec2 mch = texture(uManchas, uv * r * .5625).rg; suja = mch.r * smoothstep(mch.g, mch.g + .12, uLama);
    if (uPingos > .01) { for (int k = 0; k < 2; k++) { vec2 g = uv * r * (k == 0 ? 7. : 13.), c = floor(g), f = fract(g) - .5; float h = fract(sin(dot(c + float(k) * 9., vec2(41.3, 289.1))) * 43758.5), t = fract(uTempo * (.07 + h * .1) + h * 7.); vec2 o = f - (vec2(fract(h * 13.), fract(h * 57.)) - .5) * .6 + vec2(0., t * .1); float d = length(o * vec2(1., .8)), s = smoothstep(.2 * (1. - t) + .03, .0, d) * step(h, uPingos * .5); q -= o * s * .16; } } }
#endif
  vec3 c = le(q); 
#if BORRAO
  if (uBorra > .001) { float z = LE(uProf, q).r; vec3 P = daVista(q, min(z, .9999999)); vec4 W = uInvV * vec4(P, 1.); vec4 A = W; bool naMoto = false; for (int i = 0; i < BORRAO; i++) { if (i >= uMotos) break; vec3 l = (uMotoInv[i] * W).xyz; if (abs(l.x) < 1.35 && abs(l.z) < .62 && l.y > .02 && l.y < 2.2) { A = uMotoAnt[i] * vec4(l, 1.); naMoto = true; break; } }
    vec4 h = uVPant * A; vec2 v = (uv - (h.xy / h.w * .5 + .5)) * uBorra; float m = length(v * vec2(uPx.y / uPx.x, 1.)); if (naMoto) v *= .5; v *= min(1., .055 / max(m, 1e-5)); if (m > uPx.y * .7) { float n = ign(gl_FragCoord.xy) - .5, zm = metros(z), w = 1.; for (int i = 0; i < 8; i++) { vec2 s = q + v * ((float(i) + .5 + n) / 8. - .5); float zs = metros(LE(uProf, s).r), g = zs < zm - .6 - zm * .05 ? .06 : 1.; c += le(s) * g; w += g; } c /= w; } }
#endif
  vec3 b = LF(uBloom, uv).rgb; b = b / max(vec3(.02), 1. - min(b * .0, .9)); c = mix(c, b, uBrilho); c += b * suja * .25; c = mix(c, vec3(.07, .046, .029) * (.35 + dot(b, vec3(1.1))), suja * .78);
  c *= uExpo; { float lu = dot(c, vec3(.25, .6, .15)); c = mix(c, lu * vec3(.62, .92, 1.5), uLuar * smoothstep(.22, .0, lu)); } /* no escuro o olho perde a cor: sobra um cinza azulado */ vec2 e = uv - .5; c *= mix(1., smoothstep(.95, .28, length(e * vec2(1.05, .95))), uVinheta); c = aces(c);
  /* correção de cor: sombras, meios e altas cada uma com sua tinta */
  float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat); c = mix(vec3(.42), c, uContraste); c = max(c, 0.); c = pow(c, 1. / max(uMeioC, vec3(.2))); c += uSombraC * (1. - smoothstep(0., .45, l)); c *= mix(vec3(1.), uAltaC, smoothstep(.35, 1., l)); c = clamp(c, 0., 1.);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); float g = fract(sin(dot(gl_FragCoord.xy + fract(uTempo) * 61.7, vec2(12.9898, 78.233))) * 43758.5453) - .5; c += g * (uGrao * (1. - l * .6) + .004); sai = vec4(c * uEsmaece, 1.); }`;

/* respingos de lama na lente: R = mancha macia (fora de foco), G = a partir de quanta lama ela aparece. As de fora vêm primeiro, o centro fica livre por mais tempo */
function texturaManchas() {
  const N = 256, d = new Uint8Array(N * N * 4); let h = 91; const r = () => (h = (h * 16807) % 2147483647) / 2147483647, L = [];
  for (let k = 0; k < 74;) { const x = r(), y = r(), fora = Math.hypot(x - .5, y - .5); if (r() > .06 + fora * 1.5) continue; const R = 2.2 + 11 * r() ** 2.6, q = .05 + .95 * k / 74; L.push([x * N, y * N, R, q, r() * 6.3]); for (let i = r() * 5 | 0; i > 0; i--) { const a = r() * 6.3, e = R * (1.2 + r()); L.push([x * N + Math.cos(a) * e, y * N + Math.sin(a) * e, R * (.12 + .2 * r()) + .7, q, r() * 6.3]); } k++; }
  for (const [x, y, R, q, f] of L) for (let j = -Math.ceil(R * 1.5); j <= R * 1.5; j++) for (let i = -Math.ceil(R * 1.5); i <= R * 1.5; i++) { const a = Math.atan2(j, i), raio = R * (1 + .2 * Math.sin(a * 3 + f) + .12 * Math.sin(a * 5 + f * 2)), e = Math.hypot(i, j) / raio, v = e >= 1 ? 0 : e < .3 ? 1 : (t => t * t * (3 - 2 * t))((1 - e) / .7), o = (((y + j | 0) + N) % N * N + ((x + i | 0) + N) % N) * 4; if (v * 255 > d[o]) { d[o] = v * 255; d[o + 1] = q * 255; } }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

export class Imagem {
  constructor(motor, comum) {
    this.motor = motor; this.cam = new T.Camera(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.boundingSphere = new T.Sphere(new T.Vector3(), 9); this.quadro = new T.Mesh(g); this.quadro.frustumCulled = false; this.cenaQ = new T.Scene(); this.cenaQ.add(this.quadro); this.cenaQ.matrixWorldAutoUpdate = false;
    const v2 = () => ({ value: new T.Vector2() }), prof = this.prof = { uProf: { value: null }, uCorte: v2(), uInvP: { value: new T.Matrix4() }, uInvV: { value: new T.Matrix4() }, uOlho: { value: new T.Vector3() }, uE: v2(), uLim: v2() }, ar = this.ar = { uSol: { value: new T.Vector3(0, 1, 0) }, uCorSol: { value: new T.Color(1, 1, 1) }, uDens: { value: .002 }, uPiso: { value: 0 }, uAlt: { value: 30 }, uG: { value: .72 }, uTempo: comum.uTempo, uRuido: comum.uRuido, uNevoa: { value: new T.Color(.5, .6, .7) } };
    const mat = (f, u, d = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V, fragmentShader: f, uniforms: u, defines: d, depthTest: false, depthWrite: false, blending: T.NoBlending });
    this.mMeia = mat(MEIA, { ...prof, ...ar, uPx: v2(), uProj: { value: 1 }, uSombra: { value: null }, uMS: { value: [new T.Matrix4(), new T.Matrix4()] }, uCasc: { value: [new T.Vector4(), new T.Vector4()] }, uVista: { value: new T.Matrix4() }, ...FAROL, uFarV: { value: .17 }, uSomF: { value: null }, uMF: { value: new T.Matrix4() } }, { AO: 10, VOLUME: 18, FAROIS: 0 });
    this.mBorra = mat(BORRA, { ...prof, uTex: { value: null }, uDir: v2() }); this.mCompoe = mat(COMPOE, { ...prof, ...ar, uCena: { value: null }, uMeia: { value: null }, uPxM: v2(), uForcaAO: { value: 1 }, uLongeD: { value: 3500 }, uBase: { value: new T.Vector4() } }, { MEIA_LIGADA: 1, VOLUME: 18 });
    this.mDesce = mat(DESCE, { uE: v2(), uLim: v2(), uTex: { value: null }, uPx: v2(), uPrimeira: { value: 0 } }); this.mSobe = mat(SOBE, { uE: v2(), uLim: v2(), uF: v2(), uLimF: v2(), uTex: { value: null }, uMais: { value: null }, uPx: v2(), uPeso: { value: 1 } });
    const m6 = () => ({ value: [...Array(6)].map(() => new T.Matrix4()) }); this.mFinal = mat(FINAL, { ...prof, uF: v2(), uLimF: v2(), uTex: { value: null }, uBloom: { value: null }, uRuido: comum.uRuido, uManchas: { value: texturaManchas() }, uPx: v2(), uVPant: { value: new T.Matrix4() }, uMotoInv: m6(), uMotoAnt: m6(), uMotos: { value: 0 }, uBorra: { value: 0 }, uLuar: { value: 0 }, uExpo: { value: 1 }, uBrilho: { value: .12 }, uVinheta: { value: .5 }, uGrao: { value: .03 }, uTempo: comum.uTempo, uLama: { value: 0 }, uPingos: { value: 0 }, uAberra: { value: 0 }, uEsmaece: { value: 1 }, uSombraC: { value: new T.Vector3() }, uMeioC: { value: new T.Vector3(1, 1, 1) }, uAltaC: { value: new T.Vector3(1, 1, 1) }, uSat: { value: 1 }, uContraste: { value: 1 }, uVel: { value: 0 } }, { BORRAO: 6, LENTE: 1 });
    this.ligado = { ao: true, volume: true, borrao: true, bloom: true, cor: true, lente: true }; this.vpAnt = new T.Matrix4(); this.vp = new T.Matrix4(); this.motos = []; this.passes = 0;
  }
  tamanho(w, h, n) {
    const leve = !!n.compacto && this.motor.renderer.extensions.has('EXT_color_buffer_float'); if (this.w === w && this.h === h && this.msaa === n.msaa && this.leve === leve) return; this.soltar(); this.w = w; this.h = h; this.msaa = n.msaa; this.leve = leve; /* compacto: 4 bytes por pixel em vez de 8, sem canal alfa; no celular a memória é o gargalo */ const tipo = leve ? { type: T.UnsignedInt101111Type, format: T.RGBFormat } : {}, op = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }, alvo = (a, b, o = {}) => new T.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), { ...op, ...o });
    const p = new T.DepthTexture(w, h, T.UnsignedIntType); p.minFilter = p.magFilter = T.NearestFilter; this.cena = alvo(w, h, { depthBuffer: true, depthTexture: p, samples: n.msaa, ...tipo }); this.comp = alvo(w, h, tipo); const mw = Math.ceil(w / 2), mh = Math.ceil(h / 2); this.meiaA = alvo(mw, mh); this.meiaB = alvo(mw, mh); this.bl = []; let a = mw, b = mh; for (let i = 0; i < 6 && b > 8; i++) { this.bl.push([alvo(a, b, tipo), alvo(a, b, tipo)]); a = Math.ceil(a / 2); b = Math.ceil(b / 2); }
  }
  /* usa só uma parte de cada imagem: e = 1 é tudo */
  escala(e) { this.e = e; for (const t of [this.cena, this.comp, this.meiaA, this.meiaB, ...this.bl.flat()]) t.viewport.set(0, 0, Math.max(1, Math.round(t.width * e)), Math.max(1, Math.round(t.height * e))); this.parte(this.prof.uE, this.prof.uLim, this.cena); }
  parte(u, l, t) { const a = t.viewport.z, b = t.viewport.w; u.value.set(a / t.width, b / t.height); if (this.e < 1) l.value.set(1 - 1 / a, 1 - 1 / b); else l.value.set(9, 9); }
  /* deixa prontos os programas destes níveis: cair de nível no meio da corrida não para para compilar */
  aquecer(niveis) { const a = this.quente ??= new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); for (const n of niveis) { this.configurar(n); for (const m of [this.mMeia, this.mBorra, this.mCompoe, this.mDesce, this.mSobe, this.mFinal]) this.passe(m, a); } this.motor.renderer.setRenderTarget(null); this.configurar(this.motor.n); }
  soltar() { for (const t of [this.cena, this.comp, this.meiaA, this.meiaB, ...(this.bl ?? []).flat()]) t?.dispose(); this.cena?.depthTexture?.dispose(); }
  definir(m, d) { let muda = false; for (const k in d) if (m.defines[k] !== d[k]) { m.defines[k] = d[k]; muda = true; } if (muda) m.needsUpdate = true; }
  configurar(n) { // liga e desliga cada efeito sem recriar nada
    const L = this.ligado, ao = L.ao ? n.ao : 0, vo = L.volume ? n.volume : 0; this.definir(this.mMeia, { AO: ao, VOLUME: vo, FAROIS: this.noite ? n.volume > 12 ? 2 : 1 : 0 }); this.definir(this.mCompoe, { MEIA_LIGADA: ao || vo ? 1 : 0, VOLUME: vo }); this.definir(this.mFinal, { BORRAO: L.borrao ? n.borrao : 0, LENTE: L.lente ? 1 : 0 }); this.usaMeia = !!(ao || vo); this.temVolume = !!vo; }
  passe(m, alvo) { const g = this.motor.renderer; this.quadro.material = m; g.setRenderTarget(alvo); g.render(this.cenaQ, this.cam); this.passes++; }
  /* visual da pista: névoa, exposição e correção de cor */
  estilo(v, sol, corSol) {
    const a = this.ar, n = v.nevoa ?? {}, c = v.cor ?? {}, f = this.mFinal.uniforms, on = this.ligado.cor; this.noite = !!v.farois; this.configurar(this.motor.n); a.uSol.value.copy(sol); a.uCorSol.value.copy(corSol).multiplyScalar(n.sol ?? 1); a.uNevoa.value.setRGB(...(n.cor ?? [.5, .6, .7])); a.uDens.value = n.dens ?? .002; a.uPiso.value = n.piso ?? 0; a.uAlt.value = n.alt ?? 30; a.uG.value = n.g ?? .72;
    f.uExpo.value = v.expo ?? 1; f.uLuar.value = v.luar ?? 0; f.uSat.value = on ? c.sat ?? 1.05 : 1; f.uContraste.value = on ? c.contraste ?? 1.06 : 1; f.uSombraC.value.set(...(on ? c.sombra ?? [0, 0, 0] : [0, 0, 0])); f.uMeioC.value.set(...(on ? c.meio ?? [1, 1, 1] : [1, 1, 1])); f.uAltaC.value.set(...(on ? c.alta ?? [1, 1, 1] : [1, 1, 1])); f.uVinheta.value = on ? v.vinheta ?? .55 : 0; f.uGrao.value = v.grao ?? .013; f.uBrilho.value = this.ligado.bloom ? v.brilho ?? .1 : 0; f.uPingos.value = v.pingos ?? 0;
  }
  desenhar(cena, camera, dt, saida = null) {
    const g = this.motor.renderer, W = this.w * this.e, H = this.h * this.e, p = this.prof, F = this.mFinal.uniforms; this.passes = 0; g.setRenderTarget(this.cena); g.render(cena, camera); this.infoCena = { chamadas: g.info.render.calls, triangulos: g.info.render.triangles };
    p.uProf.value = this.cena.depthTexture; p.uCorte.value.set(camera.near, camera.far); p.uInvP.value.copy(camera.projectionMatrixInverse); p.uInvV.value.copy(camera.matrixWorld); p.uOlho.value.setFromMatrixPosition(camera.matrixWorld); const auto = g.shadowMap.autoUpdate; g.shadowMap.autoUpdate = false;
    if (this.usaMeia) {
      const m = this.mMeia, u = m.uniforms, w = this.meiaA.viewport.z, h = this.meiaA.viewport.w; u.uPx.value.set(1 / w, 1 / h); u.uProj.value = camera.projectionMatrix.elements[5] * .5; const s = this.sol?.shadow; if (this.temVolume && s?.map?.depthTexture) { u.uSombra.value = s.map.depthTexture; u.uVista.value.copy(camera.matrixWorldInverse); for (let i = 0; i < 2; i++) { u.uMS.value[i].copy(s.getMatrix(i)); u.uCasc.value[i].copy(s._cascadeData[i]); } } const fs = this.motor.farol?.shadow; if (m.defines.FAROIS > 1) { if (fs?.map?.depthTexture) { u.uSomF.value = fs.map.depthTexture; u.uMF.value.copy(fs.matrix); } else this.definir(m, { FAROIS: 1 }); }
      this.passe(m, this.meiaA); const b = this.mBorra.uniforms; b.uTex.value = this.meiaA.texture; b.uDir.value.set(1.4 / w, 0); this.passe(this.mBorra, this.meiaB); b.uTex.value = this.meiaB.texture; b.uDir.value.set(0, 1.4 / h); this.passe(this.mBorra, this.meiaA); this.mCompoe.uniforms.uMeia.value = this.meiaA.texture; this.mCompoe.uniforms.uPxM.value.set(1 / w, 1 / h);
    }
    this.mCompoe.uniforms.uCena.value = this.cena.texture; this.passe(this.mCompoe, this.comp);
    const d = this.mDesce.uniforms, s = this.mSobe.uniforms, bl = this.bl; let de = this.comp; if (this.ligado.bloom) { for (let i = 0; i < bl.length; i++) { d.uTex.value = de.texture; d.uPx.value.set(1 / de.viewport.z, 1 / de.viewport.w); this.parte(d.uE, d.uLim, de); d.uPrimeira.value = i ? 0 : 1; this.passe(this.mDesce, bl[i][0]); de = bl[i][0]; } for (let i = bl.length - 2; i >= 0; i--) { s.uTex.value = de.texture; s.uMais.value = bl[i][0].texture; s.uPx.value.set(1 / de.viewport.z, 1 / de.viewport.w); this.parte(s.uE, s.uLim, de); this.parte(s.uF, s.uLimF, bl[i][0]); s.uPeso.value = .9; this.passe(this.mSobe, bl[i][1]); de = bl[i][1]; } F.uBloom.value = de.texture; this.parte(F.uF, F.uLimF, de); F.uBrilho.value = Math.min(F.uBrilho.value, .4); }
    this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); F.uTex.value = this.comp.texture; F.uPx.value.set(1 / W, 1 / H); F.uVPant.value.copy(this.corte ? this.vp : this.vpAnt); this.corte = false; F.uBorra.value = this.ligado.borrao ? .62 * Math.min(1.5, (1 / 60) / Math.max(dt, 1 / 240)) : 0; const n = Math.min(6, this.motos.length); F.uMotos.value = n; for (let i = 0; i < n; i++) { F.uMotoInv.value[i].copy(this.motos[i].agora).invert(); F.uMotoAnt.value[i].copy(this.motos[i].antes); }
    this.passe(this.mFinal, saida); this.vpAnt.copy(this.vp); g.shadowMap.autoUpdate = auto; g.setRenderTarget(null);
  }
}

/* reflexo planar: a cena vista por uma câmera espelhada no plano da água (ou do piso da garagem) */
export class Reflexo {
  constructor(motor) { this.motor = motor; this.v = [...Array(6)].map(() => new T.Vector3()); this.q = [new T.Vector4(), new T.Vector4()]; this.cam = new T.PerspectiveCamera(); this.cam.layers.enable(0); this.cam.layers.enable(3); this.alvo = null; this.plano = new T.Plane(); }
  tamanho(w, h) { if (this.alvo?.width === w && this.alvo.height === h) return; this.alvo?.dispose(); this.alvo = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 0, generateMipmaps: false }); }
  desenhar(cena, camera, y) {
    const c = this.cam, g = this.motor.renderer, e = camera.matrixWorld.elements, [o, f, no, pt] = this.v; if (e[13] < y + .02) return false;
    o.set(e[12], 2 * y - e[13], e[14]); f.set(-e[8], e[9], -e[10]); c.position.copy(o); c.up.set(e[4], -e[5], e[6]).negate(); c.lookAt(f.add(o)); c.near = camera.near; c.far = camera.far; c.updateMatrixWorld(); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    /* corta tudo que está abaixo do plano (projeção oblíqua) */
    const pl = this.plano.setFromNormalAndCoplanarPoint(no.set(0, 1, 0), pt.set(0, y - .03, 0)).applyMatrix4(c.matrixWorldInverse), k = this.q[0].set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), m = c.projectionMatrix.elements, q = this.q[1].set((Math.sign(k.x) + m[8]) / m[0], (Math.sign(k.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); k.multiplyScalar(2 / k.dot(q)); m[2] = k.x; m[6] = k.y; m[10] = k.z + 1; m[14] = k.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const auto = g.shadowMap.autoUpdate; g.shadowMap.autoUpdate = false; const a = g.getRenderTarget(); g.setRenderTarget(this.alvo); g.render(cena, c); g.setRenderTarget(a); g.shadowMap.autoUpdate = auto; return true;
  }
}
