/* Acabamento: tudo que acontece com a imagem depois da cena, numa peça só, para renderer.setEffects([...]).
   Brilho (bloom), oclusão de ambiente, foco, curva de tom, cor, vinheta e grão. */
import * as THREE from 'three';

const VERTICE = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const PROFUNDIDADE = `
uniform sampler2D tProf; uniform mat4 uInv;
float prof(vec2 u) { return texture2D(tProf, u).x; }
vec3 naVista(vec2 u, float d) { vec4 p = uInv * vec4(vec3(u, d) * 2. - 1., 1.); return p.xyz / p.w; }
float grade(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;
const passada = (uniforms, fragmento, extra = {}) => new THREE.ShaderMaterial({
  uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
  vertexShader: VERTICE, fragmentShader: 'varying vec2 v;\n' + fragmento, depthTest: false, depthWrite: false, ...extra,
});

/* Curvas de tom: agx = cena realista, estouro suave (sai lavada, por isso já vem com mais contraste e cor);
   aces = contraste de cinema; neutro = cor fiel, para produto e marca. */
const TOM = { agx: 'AgXToneMapping', aces: 'ACESFilmicToneMapping', neutro: 'NeutralToneMapping' };
const COR = { agx: { contraste: 1.16, saturacao: 1.32 }, aces: { contraste: 1.02, saturacao: 1.02 }, neutro: { contraste: 1, saturacao: 1 } };

export class Acabamento {
  constructor(camera, { tom = 'agx', oclusao = false, foco = false } = {}) {
    this.camera = camera; this.enabled = true; this.needsSwap = true;
    this.usarOclusao = oclusao; this.usarFoco = foco;
    /* Ajustes de imagem: mexa aqui, com a tela aberta, antes de mexer nas luzes. */
    this.ajuste = {
      exposicao: 1, brilho: .16, limiar: 1, ...COR[tom], vinheta: .22, grao: .02, aberracao: .0003,
      sombras: new THREE.Color(1, 1, 1), luzes: new THREE.Color(1, 1, 1),
      foco: 10, abertura: 0, desfoqueMaximo: .012, oclusao: 1, raio: .6,
    };
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.malha = new THREE.Mesh(tri); this.malha.frustumCulled = false;
    this.olho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.alvos = {}; this.tempo = 0;

    this.reduz = passada({ t: null, px: new THREE.Vector2(), corte: 0 }, `
      uniform sampler2D t; uniform vec2 px; uniform float corte;
      vec3 p(float x, float y) { return min(texture2D(t, v + px * vec2(x, y)).rgb, vec3(24.)); }
      void main() {
        vec3 c = (p(-.5, -.5) + p(.5, -.5) + p(-.5, .5) + p(.5, .5) + p(-1.5, 0.) + p(1.5, 0.) + p(0., -1.5) + p(0., 1.5)) * .125;
        if (corte > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(corte * .7, corte * 1.6, l); }
        gl_FragColor = vec4(max(c, 0.), 1.);
      }`);
    this.amplia = passada({ t: null, px: new THREE.Vector2() }, `
      uniform sampler2D t; uniform vec2 px;
      void main() {
        vec3 c = vec3(0.);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++)
          c += texture2D(t, v + vec2(x, y) * px).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.);
        gl_FragColor = vec4(c / 16., 1.);
      }`, { blending: THREE.AdditiveBlending, transparent: true });
    this.sombra = passada({ tProf: null, uInv: new THREE.Matrix4(), uProj: new THREE.Matrix4(), px: new THREE.Vector2(), raio: .6 }, PROFUNDIDADE + `
      uniform mat4 uProj; uniform vec2 px; uniform float raio;
      void main() {
        float d = prof(v); if (d >= 1.) { gl_FragColor = vec4(1., 1e4, 0., 1.); return; }
        vec3 p = naVista(v, d);
        vec3 a = naVista(v + vec2(px.x, 0.), prof(v + vec2(px.x, 0.))) - p, b = p - naVista(v - vec2(px.x, 0.), prof(v - vec2(px.x, 0.)));
        vec3 c = naVista(v + vec2(0., px.y), prof(v + vec2(0., px.y))) - p, e = p - naVista(v - vec2(0., px.y), prof(v - vec2(0., px.y)));
        vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(e.z) ? c : e) + 1e-9);
        float r = grade(gl_FragCoord.xy), R = clamp(-p.z * .08, raio * .25, raio * 4.), o = 0.;
        for (int i = 0; i < 14; i++) {
          float t = (float(i) + r) / 14., g = float(i) * 2.39996 + r * 6.2832;
          vec2 q = v + vec2(cos(g), sin(g)) * t * R * vec2(uProj[0][0], uProj[1][1]) * .5 / -p.z;
          vec3 w = naVista(q, prof(q)) - p; float l = dot(w, w);
          o += max(0., dot(w, n) / sqrt(l + 1e-6) - .08) * smoothstep(R * R, 0., l);
        }
        gl_FragColor = vec4(clamp(1. - o * .16, 0., 1.), -p.z, 0., 1.);
      }`);
    this.limpa = passada({ t: null, px: new THREE.Vector2() }, `
      uniform sampler2D t; uniform vec2 px;
      void main() {
        vec4 c = texture2D(t, v); float s = c.r, w = 1.;
        for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
          vec4 q = texture2D(t, v + (vec2(x, y) + .5) * px); float k = exp(-abs(q.g - c.g) * 14. / (1. + c.g * .3)); s += q.r * k; w += k; }
        gl_FragColor = vec4(s / w, c.g, 0., 1.);
      }`);
    this.confusao = passada({ t: null, tProf: null, uInv: new THREE.Matrix4(), foco: 10, abertura: 0 }, PROFUNDIDADE + `
      uniform sampler2D t; uniform float foco, abertura;
      void main() { float z = -naVista(v, min(prof(v), .99999)).z;
        gl_FragColor = vec4(min(texture2D(t, v).rgb, vec3(24.)), clamp(abertura * abs(z - foco) / max(z, .01), 0., 1.)); }`);
    this.desfoca = passada({ t: null, raio: .012, aspecto: 1 }, `
      uniform sampler2D t; uniform float raio, aspecto;
      void main() {
        vec4 c = texture2D(t, v); vec3 s = c.rgb; float w = 1., a = 0.;
        float g0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
        for (int i = 1; i < 34; i++) {
          float r = sqrt(float(i) / 34.), g = float(i) * 2.39996 + g0;
          vec4 q = texture2D(t, v + vec2(cos(g) / aspecto, sin(g)) * r * raio);
          float k = smoothstep(r - .22, r + .08, q.a); s += q.rgb * k; w += k; a += k * q.a; }
        gl_FragColor = vec4(s / w, max(c.a, a / 33.));
      }`);
    this.alisa = passada({ t: null, px: new THREE.Vector2() }, ` // as amostras do foco giram a cada pixel; esta média de 3x3 desfaz o pontilhado
      uniform sampler2D t; uniform vec2 px;
      void main() {
        vec4 c = texture2D(t, v); vec3 s = c.rgb * 2.; float w = 2.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec4 q = texture2D(t, v + vec2(x, y) * px * (1. + c.a)); float k = .15 + q.a; s += q.rgb * k; w += k; }
        gl_FragColor = vec4(s / w, c.a);
      }`);
    this.final = passada({
      tCor: null, tBrilho: null, tSombra: null, tFoco: null, uTempo: 0, exposicao: 1, brilho: .1, contraste: 1, saturacao: 1,
      vinheta: 0, grao: 0, aberracao: 0, oclusao: 0, sombras: new THREE.Color(), luzes: new THREE.Color(), usaFoco: 0,
    }, `
      #include <tonemapping_pars_fragment>
      uniform sampler2D tCor, tBrilho, tSombra, tFoco;
      uniform float uTempo, exposicao, brilho, contraste, saturacao, vinheta, grao, aberracao, oclusao, usaFoco;
      uniform vec3 sombras, luzes;
      float sorte(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        vec2 e = v - .5; float r2 = dot(e, e); vec2 o = e * r2 * aberracao * 8.;
        vec3 c = vec3(texture2D(tCor, v + o).r, texture2D(tCor, v).g, texture2D(tCor, v - o).b);
        if (usaFoco > .5) { vec4 f = texture2D(tFoco, v); c = mix(c, f.rgb, smoothstep(.02, .3, f.a)); }
        if (oclusao > 0.) { float a = texture2D(tSombra, v).r; c *= mix(1., a, oclusao); }
        c += texture2D(tBrilho, v).rgb * brilho;
        c *= exposicao * (1. - vinheta * smoothstep(.06, .6, r2));
        c = clamp(${TOM[tom]}(max(c, 0.)), 0., 1.);
        c = sRGBTransferOETF(vec4(c, 1.)).rgb;                             // daqui em diante, a cor que o olho vê
        float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(l), c, saturacao);
        c = (c - .5) * contraste + .5;
        c *= mix(sombras, luzes, smoothstep(.1, .8, l));
        float n = sorte(gl_FragCoord.xy + fract(uTempo) * 431.) - .5;
        c += n * (grao * (1. - l * .7) + 1. / 255.);                       // o grão também evita faixas no céu
        gl_FragColor = sRGBTransferEOTF(vec4(clamp(c, 0., 1.), 1.));       // o three.js converte de novo na saída
      }`);
  }
  get needsDepthTexture() { return this.usarOclusao || this.usarFoco; }
  setDepthTexture(t) { this.profundidade = t; }
  setSize(w, h) {
    Object.values(this.alvos).forEach(a => a.dispose()); this.alvos = {}; this.w = w; this.h = h;
  }
  alvo(nome, divisor) {
    const w = Math.max(2, Math.round(this.w / divisor)), h = Math.max(2, Math.round(this.h / divisor));
    return this.alvos[nome] ??= new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false });
  }
  rodar(renderer, material, alvo, valores) {
    for (const k in valores) material.uniforms[k].value = valores[k];
    this.malha.material = material; renderer.setRenderTarget(alvo); renderer.render(this.malha, this.olho);
  }
  render(renderer, escrita, leitura, dt) {
    const a = this.ajuste, cam = this.camera, limpar = renderer.autoClear, px = this.px ??= new THREE.Vector2();
    renderer.autoClear = false; this.tempo = (this.tempo + dt) % 61;
    const cor = leitura.texture, inv = cam.projectionMatrixInverse;
    let sombra = null, foco = null;
    if (this.usarOclusao && this.profundidade) {
      const s = this.alvo('s', 2), s2 = this.alvo('s2', 2);
      this.rodar(renderer, this.sombra, s, { tProf: this.profundidade, uInv: inv, uProj: cam.projectionMatrix, px: px.set(1 / this.w, 1 / this.h), raio: a.raio });
      this.rodar(renderer, this.limpa, s2, { t: s.texture, px: px.set(1 / s.width, 1 / s.height) }); sombra = s2.texture;
    }
    if (this.usarFoco && this.profundidade && a.abertura > 0) {
      const f = this.alvo('f', 2), f2 = this.alvo('f2', 2);
      this.rodar(renderer, this.confusao, f, { t: cor, tProf: this.profundidade, uInv: inv, foco: a.foco, abertura: a.abertura });
      this.rodar(renderer, this.desfoca, f2, { t: f.texture, raio: a.desfoqueMaximo, aspecto: this.w / this.h });
      this.rodar(renderer, this.alisa, f, { t: f2.texture, px: px.set(1 / f.width, 1 / f.height) }); foco = f.texture;
    }
    const n = 5; let de = cor, dw = this.w, dh = this.h;
    for (let i = 0; i < n; i++) {
      const b = this.alvo('b' + i, 2 ** (i + 1));
      this.rodar(renderer, this.reduz, b, { t: de, px: px.set(1 / dw, 1 / dh), corte: i ? 0 : a.limiar }); de = b.texture; dw = b.width; dh = b.height;
    }
    for (let i = n - 1; i > 0; i--) {
      const b = this.alvos['b' + i]; this.rodar(renderer, this.amplia, this.alvos['b' + (i - 1)], { t: b.texture, px: px.set(1 / b.width, 1 / b.height) });
    }
    this.rodar(renderer, this.final, escrita, {
      tCor: cor, tBrilho: this.alvos.b0.texture, tSombra: sombra, tFoco: foco, uTempo: this.tempo, exposicao: a.exposicao, brilho: a.brilho,
      contraste: a.contraste, saturacao: a.saturacao, vinheta: a.vinheta, grao: a.grao, aberracao: a.aberracao,
      oclusao: sombra ? a.oclusao : 0, sombras: a.sombras, luzes: a.luzes, usaFoco: foco ? 1 : 0,
    });
    renderer.autoClear = limpar;
  }
  dispose() { this.setSize(1, 1); this.malha.geometry.dispose(); }
}
