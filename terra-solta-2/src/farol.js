/* Faróis à noite. Quem é iluminado por material comum (chão, árvores, motos) recebe a luz de verdade; poeira, água, chuva e névoa, que
   têm conta própria, leem os mesmos faróis por estes vetores: posição + força, direção + abertura do facho. */
import * as T from '../lib/three.js';
import { envia, giroCurto, limitar, passoSuave, suave } from './util.js';

export const FAROL = { uFarP: { value: [...Array(4)].map(() => new T.Vector4(0, -1e4, 0, 0)) }, uFarD: { value: [...Array(4)].map(() => new T.Vector4(1, 0, 0, .9)) }, uFarC: { value: new T.Color(0, 0, 0) } };
export const GLSL_FAROL = /* glsl */`
uniform vec4 uFarP[4], uFarD[4]; uniform vec3 uFarC;
#define FAR_COR uFarC
float farol(vec3 p){ float s = 0.; for (int i = 0; i < 4; i++) { if (uFarP[i].w <= 0.) continue; vec3 d = p - uFarP[i].xyz; float l = length(d) + .001; s += uFarP[i].w * smoothstep(uFarD[i].w, mix(uFarD[i].w, 1., .7), dot(d / l, uFarD[i].xyz)) / (1. + .03 * l * l); } return s; }
float farolBrilho(vec3 p, vec3 R){ float s = 0.; for (int i = 0; i < 4; i++) { if (uFarP[i].w <= 0.) continue; vec3 d = uFarP[i].xyz - p; float l = length(d) + .001; d /= l; s += uFarP[i].w * pow(max(dot(R, d), 0.), 260.) * smoothstep(uFarD[i].w - .05, uFarD[i].w + .1, -dot(d, uFarD[i].xyz)) / (1. + .01 * l * l); } return s; }
`;

const ABRE = .86, BAIXA = .05; // meia abertura do facho e quanto ele aponta para baixo (radianos)
let desenho = null;
/* o desenho do facho: miolo forte junto do horizonte, corte macio em cima e pouca luz no chão logo à frente, que está perto e estouraria */
function facho(N = 256) {
  if (desenho) return desenho; const d = new Uint8Array(N * N * 4), tg = Math.tan(ABRE), g = (x, s) => Math.exp(-(x / s) * (x / s));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + .5) / N * 2 - 1) * tg, y = ((j + .5) / N * 2 - 1) * tg, desce = BAIXA - y, lado = .5 * g(x, .42) + .5 * g(x, .95);
    const v = desce > .05 ? (desce / .05) ** -1.05 * passoSuave(desce, 1.05, .3) : desce > 0 ? 1 : .62 * Math.exp(desce / .09) + .38 * Math.exp(desce / .55), miolo = .45 * g(x, .2) * g(desce - .035, .06);
    const borda = passoSuave(Math.hypot(x, y) / tg, 1, .5), c = Math.sqrt(limitar((v * lado * .72 + miolo) * borda, 0, 1)) * 255, o = (j * N + i) * 4; d[o] = c; d[o + 1] = c; d[o + 2] = c; d[o + 3] = 255;
  }
  desenho = new T.DataTexture(d, N, N); desenho.colorSpace = T.SRGBColorSpace; desenho.magFilter = desenho.minFilter = T.LinearFilter; desenho.needsUpdate = true; return desenho;
}

/* o clarão de cada farol e lanterna visto de frente: é por ele que se enxerga um rival de longe no escuro */
const MAX = 24;
class Clarao {
  constructor() {
    const g = this.geo = new T.InstancedBufferGeometry(), at = n => { const a = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }; g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.p = at('aP'); this.c = at('aL'); this.n = g.instanceCount = 0;
    this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec4 aP, aL; varying vec2 vU; varying vec4 vL; void main(){ vU = position.xy; vL = aL; vec4 m = viewMatrix * vec4(aP.xyz, 1.); m.xyz -= normalize(m.xyz) * .3; m.xy += vU * aP.w; gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec2 vU; varying vec4 vL; void main(){ float r = length(vU); if (r > 1.) discard; float b = 1. - r, risco = exp(-abs(vU.y) * 34.) * exp(-abs(vU.x) * 3.2) * vL.a; gl_FragColor = vec4(vL.rgb * (exp(-r * r * 90.) * 3. + exp(-r * r * 14.) * .42 + b * b * b * .11 + risco * .5 * b), 1.); }' });
    this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 970; this.malha.layers.set(1); this.malha.name = 'clarao';
  }
  zera() { this.n = 0; }
  mais(x, y, z, tam, r, g, b, risco) { if (this.n >= MAX) return; const i = this.n++ * 4; this.p.array.set([x, y, z, tam], i); this.c.array.set([r, g, b, risco], i); }
  envia() { this.geo.instanceCount = this.n; this.malha.visible = this.n > 0; envia(this.p, this.n); envia(this.c, this.n); }
}

export class Farois {
  /* um holofote com sombra para quem joga; os rivais mais próximos dividem os outros */
  constructor(motor, cena, forca = 1) {
    const n = motor.nivel, cor = this.cor = new T.Color(1, .955, .87), L = this.meu = new T.SpotLight(cor, 560 * forca, 130, ABRE, .35, 1.35), s = L.shadow; this.motor = motor; this.cena = cena; L.map = facho(); L.castShadow = n > 0; L.layers.enableAll(); s.mapSize.setScalar([512, 768, 1024, 1536][n]); s.camera.near = .8; s.camera.layers.enable(4); s.bias = -.0009; s.normalBias = .035; s.radius = 1.7; cena.add(L, L.target);
    this.outros = Array.from({ length: [1, 2, 3, 3][n] }, () => { const l = new T.SpotLight(cor, 0, 60, .6, 1, 1.35); l.layers.enableAll(); cena.add(l, l.target); return { l, m: null, k: 0 }; }); this.v = [...Array(3)].map(() => new T.Vector3()); this.r = this.a = 0; this.antes = new T.Vector3(1e5, 0, 0); this.clarao = new Clarao(); cena.add(this.clarao.malha);
  }
  usar() { this.motor.farol = this.meu; FAROL.uFarC.value.copy(this.cor).multiplyScalar(5.2); }
  static apaga(motor) { motor.farol = null; FAROL.uFarC.value.setRGB(0, 0, 0); for (const p of FAROL.uFarP.value) p.w = 0; }
  /* onde fica a lâmpada desta moto, no mundo */
  lampada(m, p) { const [x, y, o] = m.g.farol; return p.set(x, y, 0).applyMatrix4(m.ossos[o]); }
  quadro(motos, camera, dt) {
    const [p, d, up] = this.v, eu = motos.find(m => m.dono), L = this.meu, o = camera.position; if (eu) {
      const c = eu.C.elements, rumo = Math.atan2(-c[2], c[0]), arf = Math.asin(limitar(c[1], -1, 1)); this.lampada(eu, p); const pulou = p.distanceToSquared(this.antes) > 30, e = eu.e, alvo = rumo + e.guia * .35 - e.olha * .42; this.antes.copy(p); up.set(c[4], c[5], c[6]);
      if (pulou || eu.solto) { this.r = rumo; this.a = arf; } else { this.r += giroCurto(alvo - this.r) * (1 - Math.exp(-9 * dt)); this.a = suave(this.a, arf, 8, dt); }
      if (eu.solto) d.set(c[0], c[1], c[2]); else { const a = this.a - BAIXA; d.set(Math.cos(this.r) * Math.cos(a), Math.sin(a), -Math.sin(this.r) * Math.cos(a)); p.addScaledVector(up, .42); }
      p.addScaledVector(d, .06); L.position.copy(p); L.target.position.copy(p).add(d); L.shadow.camera.up.copy(up.y > .2 ? up : up.set(0, 1, 0)); L.updateMatrixWorld(); L.target.updateMatrixWorld(); if (L.castShadow) L.shadow.updateMatrices(L); this.escreve(0, p, d, 1, ABRE * .92);
    }
    /* rivais: quem está mais perto fica com um holofote; a troca é suave para a luz não piscar */
    const fila = motos.filter(m => m !== eu).map(m => ({ m, d: Math.hypot(m.C.elements[12] - o.x, m.C.elements[13] - o.y, m.C.elements[14] - o.z) })).sort((a, b) => a.d - b.d), n = this.outros.length, serve = fila.slice(0, n).filter(f => f.d < 80).map(f => f.m), folga = fila.slice(0, n + 1).filter(f => f.d < 90).map(f => f.m);
    this.outros.forEach((s, i) => {
      if (s.m && !folga.includes(s.m)) { s.k = Math.max(0, s.k - dt * 5); if (!s.k) s.m = null; } if (!s.m) { const m = serve.find(m => !this.outros.some(x => x.m === m)); if (m) { s.m = m; s.k = 0; } } if (!s.m) { s.l.intensity = 0; FAROL.uFarP.value[i + 1].w = 0; return; } if (folga.includes(s.m)) s.k = Math.min(1, s.k + dt * 4);
      const m = s.m, c = m.C.elements; this.lampada(m, p); d.set(c[0], c[1] - .06, c[2]).normalize(); p.addScaledVector(d, .42); s.l.position.copy(p); s.l.target.position.copy(p).add(d); s.l.intensity = 85 * s.k; this.escreve(i + 1, p, d, s.k * .8, .5);
    }); for (let i = n + 1; i < 4; i++) FAROL.uFarP.value[i].w = 0;
    const B = this.clarao; B.zera(); for (const m of motos) {
      const c = m.C.elements, x = c[12] - o.x, y = c[13] + .9 - o.y, z = c[14] - o.z, D = Math.hypot(x, y, z); if (D > 170 || m.solto) continue; const f = -(x * c[0] + y * c[1] + z * c[2]) / D, some = Math.exp(-D * .012), longe = 1 + D * .035;
      if (f > .12) { this.lampada(m, p); const k = (f - .12) ** 1.6 * 2.3 * some; B.mais(p.x + c[0] * .06, p.y + c[1] * .06, p.z + c[2] * .06, .42 * longe, k, k * .94, k * .82, f * f); }
      else if (f < -.1 && m.g.tras) { p.set(m.g.tras[0], m.g.tras[1], 0).applyMatrix4(m.C); const k = (-f) * (.13 + 1.1 * m.mm.u.uFreio.value) * some; B.mais(p.x, p.y, p.z, .17 * longe, k, k * .07, k * .03, .2); }
    } B.envia();
  }
  escreve(i, p, d, k, abre) { FAROL.uFarP.value[i].set(p.x, p.y, p.z, k); FAROL.uFarD.value[i].set(d.x, d.y, d.z, Math.cos(abre)); }
  liberar() { if (this.motor.farol === this.meu) Farois.apaga(this.motor); this.cena.remove(this.clarao.malha); this.clarao.geo.dispose(); this.clarao.mat.dispose(); for (const l of [this.meu, ...this.outros.map(s => s.l)]) { this.cena.remove(l, l.target); l.dispose(); } }
}
