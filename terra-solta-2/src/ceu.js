/* Céu HDRI fotografado: a mesma foto pinta o fundo, ilumina a cena por todos os lados (IBL) e diz de onde vem o sol. */
import * as T from '../lib/three.js';

const carregador = new T.TextureLoader();
export const textura = (url, op = {}) => new Promise((ok, erro) => carregador.load(url, t => { Object.assign(t, op); t.needsUpdate = true; ok(t); }, undefined, () => erro(new Error('não abriu ' + url))));

/* ruído procedural: quatro canais que se repetem sem emenda, usados por todos os shaders */
export function texturaRuido(lado = 256, semente = 3) {
  let s = semente * 7919 + 1; const sorte = () => (s = (s * 16807) % 2147483647) / 2147483647, d = new Uint8Array(lado * lado * 4);
  for (let c = 0; c < 4; c++) {
    const soma = new Float32Array(lado * lado); let peso = 0;
    for (let o = 0, n = [4, 8, 16, 64][c]; o < 5 && n <= lado / 2; o++, n *= 2) {
      const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = sorte(); const a = .55 ** o; peso += a;
      for (let j = 0; j < lado; j++) { const v = j / lado * n, j0 = v | 0, fv = v - j0, kv = fv * fv * (3 - 2 * fv), j1 = (j0 + 1) % n; for (let i = 0; i < lado; i++) { const u = i / lado * n, i0 = u | 0, fu = u - i0, ku = fu * fu * (3 - 2 * fu), i1 = (i0 + 1) % n; const x = g[j0 * n + i0] + (g[j0 * n + i1] - g[j0 * n + i0]) * ku, y = g[j1 * n + i0] + (g[j1 * n + i1] - g[j1 * n + i0]) * ku; soma[j * lado + i] += (x + (y - x) * kv) * a; } }
    }
    let lo = 1e9, hi = -1e9; for (const v of soma) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < soma.length; i++) d[i * 4 + c] = (soma[i] - lo) / (hi - lo) * 255;
  }
  const t = new T.DataTexture(d, lado, lado, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export class Ceu {
  constructor(motor, cena) {
    this.motor = motor; this.cena = cena ?? motor.cena; this.sol = new T.Vector3(0, 1, 0);
    this.u = { uBase: { value: null }, uGanho: { value: null }, uCorte: { value: .54 }, uK: { value: 6 }, uGiro: { value: 0 }, uForca: { value: 1 }, uChao: { value: new T.Color() }, uTinta: { value: new T.Color(1, 1, 1) }, uTeto: { value: 60 }, uEstrelas: { value: 0 }, uAurora: { value: 0 }, uTempo: motor.comum.uTempo, uRuido: motor.comum.uRuido };
    const vert = /* glsl */`varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = vec4(p.xy, p.w * .9999995, p.w); }`;
    const frag = /* glsl */`uniform sampler2D uBase, uGanho; uniform float uCorte, uK, uGiro, uForca, uTeto, uEstrelas, uAurora, uTempo; uniform sampler2D uRuido; uniform vec3 uChao, uTinta; varying vec3 vDir;
      /* estrelas: um ponto por casa de uma grade em volta do céu, com brilho e cor sorteados */
      vec3 estrelas(vec3 d, float k, float raro){ vec3 p = d * k, c = floor(p), h = fract(sin(vec3(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)))) * 43758.5453); float px = max(length(fwidth(d)), .0006), r = length((p - c - .5 - (h - .5) * .7) / k), m = pow(fract(h.x * 91.7 + h.y * 13.3), raro); return mix(vec3(1., .82, .66), vec3(.7, .84, 1.), h.z) * m * smoothstep(px * (.75 + .9 * m), 0., r); }
      void main(){ vec3 d = normalize(vDir); float v = acos(clamp(d.y, -1., 1.)) / 3.14159265, u = fract((atan(d.z, d.x) - uGiro) / 6.2831853); vec2 p = vec2(u, 1. - min(v / uCorte, .998));
        vec3 c = textureLod(uBase, p, 0.).rgb * exp2(textureLod(uGanho, p, 0.).r * uK); c = min(c, vec3(uTeto)) * uForca * uTinta;
        if (uEstrelas > 0. && d.y > 0.) { float al = smoothstep(.02, .4, d.y), via = exp(-pow(dot(d, normalize(vec3(.62, .34, -.7))) * 3.4, 2.)); c += uEstrelas * al * (estrelas(d, 46., 13.) * 2.6 + estrelas(d, 105., 9.) * (.3 + 1.1 * via) + vec3(.55, .62, .85) * via * .008); }
        /* aurora: três cortinas que ondulam devagar, verdes embaixo e roxas em cima */
        if (uAurora > 0. && d.y > .06) { vec2 q = d.xz / (d.y + .22); vec3 a = vec3(0.); for (int i = 0; i < 3; i++) { float fi = float(i), t = uTempo * .006, onda = (textureLod(uRuido, vec2(q.x * .09 + t + fi * .31, fi * .27 + t * .6), 0.).r - .5) * 2.4, e = q.y * .9 - onda - (fi - 1.) * 1.15 + .9, raio = .45 + .75 * textureLod(uRuido, vec2(q.x * .55 + onda * .2, fi * .4 + t * 2.), 0.).g; float corpo = e > 0. ? exp(-e * 2.1) : exp(e * 11.); a += mix(vec3(.16, 1., .5), vec3(.62, .22, .95), smoothstep(.0, 1.1, e)) * corpo * raio; } c += a * uAurora * smoothstep(.06, .24, d.y) * .55; }
        c = mix(c, uChao, smoothstep(uCorte - .035, uCorte + .01, v)); gl_FragColor = vec4(c, 1.); }`;
    this.mat = new T.ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag, side: T.BackSide, depthWrite: false, toneMapped: false });
    this.malha = new T.Mesh(new T.IcosahedronGeometry(10, 3), this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 900; this.malha.name = 'ceu';
    this.luz = new T.SunLight(0xffffff, 3); this.luz.castShadow = true; this.luz.shadow.camera.near = 1;
  }
  async carregar(id, c) {
    const [d, base, ganho] = await Promise.all([fetch(`ceu/${id}.json`).then(r => r.json()), textura(`ceu/${id}.jpg`, { colorSpace: T.SRGBColorSpace, wrapS: T.RepeatWrapping, generateMipmaps: false, minFilter: T.LinearFilter }), textura(`ceu/${id}-ganho.jpg`, { wrapS: T.RepeatWrapping, generateMipmaps: false, minFilter: T.LinearFilter })]);
    this.u.uBase.value?.dispose(); this.u.uGanho.value?.dispose(); this.dados = d; const u = this.u; u.uBase.value = base; u.uGanho.value = ganho; u.uCorte.value = d.corte; u.uK.value = d.ganho; u.uForca.value = c.ceu ?? 1; u.uTinta.value.setRGB(...(c.tinta ?? [1, 1, 1]));
    const az = (c.azimute ?? 40) * Math.PI / 180, al = (c.altura ?? 90 - d.v * 180) * Math.PI / 180; u.uGiro.value = az - d.u * 2 * Math.PI; this.sol.set(Math.cos(az) * Math.cos(al), Math.sin(al), Math.sin(az) * Math.cos(al));
    this.luz.position.copy(this.sol); this.luz.color.setRGB(...(c.cor ?? [1, .95, .88])); this.luz.intensity = c.sol ?? 3; u.uChao.value.setRGB(...(c.rebate ?? [.12, .09, .06]));
    /* luz de todos os lados: a foto sem o disco do sol, que já é a luz direta */
    const g = this.motor.renderer, pm = new T.PMREMGenerator(g), s = new T.Scene(); u.uTeto.value = c.tetoIbl ?? 5; u.uEstrelas.value = u.uAurora.value = 0; s.add(this.malha); this.alvo?.dispose(); this.alvo = pm.fromScene(s, .01, .1, 100); s.remove(this.malha); u.uTeto.value = 60; u.uEstrelas.value = c.estrelas ?? 0; u.uAurora.value = c.aurora ?? 0; pm.dispose(); u.uChao.value.multiplyScalar(.8);
    const cena = this.cena; cena.environment = this.alvo.texture; cena.environmentIntensity = c.ambiente ?? 1; cena.add(this.malha, this.luz); return this;
  }
  liberar() { this.u.uBase.value?.dispose(); this.u.uGanho.value?.dispose(); this.alvo?.dispose(); this.malha.geometry.dispose(); this.mat.dispose(); this.luz.dispose?.(); }
}
