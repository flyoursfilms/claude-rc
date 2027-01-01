/* Água parada e corrente: lagoa e rio (espelho, cor da água, correnteza, esteira das motos, espuma) e a cachoeira, que desce por cima da pedra. */
import * as T from '../lib/three.js';
import { GLSL_ALTURA } from './chao.js';
import { GLSL_FAROL, FAROL } from './farol.js';
import { limitar, passoSuave, sorteio } from './util.js';

const LADO = 512;
/* mapa da correnteza: para onde a água do rio anda em cada ponto (rg = direção, b = força) */
function mapaFluxo(rio) {
  const n = 128, d = new Uint8Array(n * n * 4), L = rio?.linha; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + .5) / n * LADO - LADO / 2, z = (j + .5) / n * LADO - LADO / 2, q = (j * n + i) * 4; let m = 1e9, dx = 0, dz = 0; if (L) for (let k = 0; k < L.length - 1; k++) { const [x0, z0] = L[k], ax = L[k + 1][0] - x0, az = L[k + 1][1] - z0, l2 = ax * ax + az * az || 1, t = limitar(((x - x0) * ax + (z - z0) * az) / l2, 0, 1), e = (x0 + ax * t - x) ** 2 + (z0 + az * t - z) ** 2; if (e < m) { m = e; const l = Math.sqrt(l2); dx = ax / l; dz = az / l; } }
    const f = L ? 1 - .75 * passoSuave(Math.sqrt(m), rio.larg * .15, rio.larg * .75) : 0; let calmo = f; for (const [lx, lz, lr] of rio?.lagos ?? []) calmo *= passoSuave(Math.hypot(x - lx, z - lz), lr * .6, lr * 1.3); d[q] = 127.5 + 127.5 * dx * calmo; d[q + 1] = 127.5 + 127.5 * dz * calmo; d[q + 2] = 255 * calmo; d[q + 3] = 255;
  }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

export class Agua {
  constructor(motor, comum, chao, pista, visual, sol, corSol) {
    const a = visual.agua ?? {}, corre = !!pista.rio, fim = pista.correntes?.find(c => !c.naTrilha)?.q.at(-1); this.nivel = pista.agua.nivel; this.fluxo = corre ? mapaFluxo(pista.rio) : null; this.io = 0;
    this.u = { uAltura: { value: chao.tAltura }, uRuido: comum.uRuido, uTempo: comum.uTempo, uReflexo: comum.uReflexo, uTemReflexo: comum.uTemReflexo, uTela: comum.uTela, uSol: { value: sol }, uCorSol: { value: corSol }, uAgua: { value: new T.Color(...(a.cor ?? [.012, .07, .075])) }, uRaso: { value: new T.Color(...(a.raso ?? [.10, .19, .15])) }, uTurva: { value: a.turva ?? 0 }, uCeu: { value: new T.Color(...(visual.nevoa?.cor ?? [.5, .6, .7])).multiplyScalar(a.luz ?? 1) }, uOndas: { value: [...Array(6)].map(() => new T.Vector4(0, 0, -99, 0)) }, uBarco: { value: [...Array(4)].map(() => new T.Vector4(1e4, 1e4, 1, 0)) }, uBarcoF: { value: [0, 0, 0, 0] }, uCai: { value: new T.Vector3(...(fim ? [...fim, 5.5] : [1e5, 1e5, 1])) }, ...FAROL };
    if (corre) this.u.uFluxo = { value: this.fluxo };
    this.mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, defines: corre ? { FLUXO: 1 } : {}, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }', fragmentShader: `uniform sampler2D uRuido, uReflexo; uniform float uTempo, uTemReflexo, uTurva; uniform vec2 uTela; uniform vec3 uSol, uCorSol, uAgua, uRaso, uCeu, uCai; uniform vec4 uOndas[6], uBarco[4]; uniform float uBarcoF[4]; ${GLSL_ALTURA} ${GLSL_FAROL} varying vec3 vW;
      #ifdef FLUXO
      uniform sampler2D uFluxo;
      #endif
      vec2 onda3(vec2 p){ return texture2D(uRuido, p * .043 + uTempo * vec2(.011, .007)).rg + texture2D(uRuido, p.yx * .12 - uTempo * vec2(.017, .012)).gb * .6 + texture2D(uRuido, p * .41 + uTempo * vec2(.03, -.02)).br * .35; }
      void main(){ float fundo = vW.y - alturaEm(vW.xz); if (fundo < -.02) discard; vec3 V = cameraPosition - vW; float dist = length(V); V /= dist; float lod = smoothstep(120., 10., dist), espuma = 0., es = texture2D(uRuido, vW.xz * .55 + uTempo * .02).r;
        vec2 a = vec2(0.); float forte = 0.;
        #ifdef FLUXO
        vec3 fl = texture2D(uFluxo, vW.xz / ${LADO}. + .5).rgb; vec2 di = fl.rg * 2. - 1.; forte = fl.b; float f0 = fract(uTempo * .2), f1 = fract(uTempo * .2 + .5), w1 = abs(f0 * 2. - 1.); vec2 p0 = vW.xz - di * 6.5 * f0, p1 = vW.xz - di * 6.5 * f1 + 17.3; a = mix(onda3(p0), onda3(p1), w1); vec2 lado = vec2(-di.y, di.x); mat2 R2 = mat2(di + 1e-4, lado); es = mix(texture2D(uRuido, (p0 * R2) * vec2(.16, .62)).r, texture2D(uRuido, (p1 * R2) * vec2(.16, .62)).r, w1);
        espuma += forte * smoothstep(.70, .86, es) * smoothstep(.34, .05, fundo) * .5 * lod;
        #else
        a = onda3(vW.xz);
        #endif
        vec2 g = (a - vec2(.975)) * mix(.05, .16, lod) * smoothstep(0., .5, fundo + .12) * (1. + .5 * forte);
        for (int i = 0; i < 6; i++) { vec4 o = uOndas[i]; float t = uTempo - o.z; if (t > 0. && t < 3.) { vec2 d = vW.xz - o.xy; float r = length(d) + .01, w = r - t * 2.6; g += d / r * cos(w * 5.) * exp(-w * w * 1.6) * (1. - t / 3.) * o.w * .5; } }
        /* esteira em V atrás de cada moto e o rastro branco no meio */
        for (int i = 0; i < 4; i++) { float fo = uBarcoF[i]; if (fo < .01) continue; vec4 b = uBarco[i]; vec2 d = vW.xz - b.xy; float ao = -dot(d, b.zw), la = dot(d, vec2(-b.w, b.z)), al = abs(la); if (ao < -1.6 || ao > 15. || al > 8.) continue; float at = max(ao, 0.), c = al - at * .4 - .32, cr = exp(-c * c * 4.5) * exp(-at * .15) * fo * smoothstep(-1.1, .3, ao); g += vec2(-b.w, b.z) * sign(la) * cos(c * 4.2) * cr * .95 - b.zw * sin(c * 4.2) * cr * .35; espuma += cr * smoothstep(.3, .75, es) * .95 + smoothstep(.55 + .13 * at, .05, al) * exp(-at * .24) * fo * smoothstep(-.6, .2, ao) * smoothstep(.2, .7, es + .2 * fo); }
        { vec2 d = vW.xz - uCai.xy; float r = length(d) + .01, q = smoothstep(uCai.z, 0., r); espuma += q * q * smoothstep(.25, .7, texture2D(uRuido, d / r * .22 + d * .28 - d / r * uTempo * .16).g + .35 * q) * 1.3; g += d / r * cos(r * 5. - uTempo * 7.) * .16 * smoothstep(uCai.z * 2.6, uCai.z * .4, r) * step(r, 60.); }
        vec3 n = normalize(vec3(g.x, 1., g.y)); float ct = max(dot(n, V), 0.), f = .02 + .98 * pow(1. - ct, 5.); vec3 R = reflect(-V, n); vec3 r = mix(uCeu * .8, uCeu * 1.25, clamp(R.y * 1.6, 0., 1.)); if (uTemReflexo > .5) { vec2 q = gl_FragCoord.xy / uTela + n.xz * vec2(.32, .32) * (.4 + .6 * lod); r = texture2D(uReflexo, clamp(q, .002, .998)).rgb; }
        float ab = 1. - exp(-max(fundo, 0.) * mix(1.5, 11., uTurva)), far = farol(vW); vec3 luz = uCorSol * .13 + uCeu * .5 + FAR_COR * far * .16, ag = mix(uRaso, uAgua, 1. - exp(-max(fundo, 0.) * mix(.9, 1.6, uTurva))) * luz; float brilho = pow(max(dot(R, uSol), 0.), 700.) * 60. + pow(max(dot(R, uSol), 0.), 90.) * .5;
        /* beira: língua fina de espuma que vai e volta, quebrada pelo ruído */
        float onda = .012 + .012 * sin(uTempo * 1.1 + vW.x * .35 + vW.z * .22), beira = smoothstep(.03, .0, abs(fundo - onda)) * smoothstep(.36, .8, es * .6 + .5 * texture2D(uRuido, vW.xz * 1.7 - uTempo * .03).g) * lod * mix(.45, 1., step(.02, forte));
        vec3 c = mix(ag, r, f) + uCorSol * brilho * f * 6. + FAR_COR * farolBrilho(vW, R) * f * 5.; float al = clamp(max(ab * mix(.9, .97, uTurva), f) , 0., 1.) * smoothstep(-.005, .06, fundo); vec3 br = mix(vec3(1.), uRaso * 2.2 + .25, uTurva * .75) * (uCeu * .8 + uCorSol * .12 + FAR_COR * far * .22); c = mix(c, br, beira * .7); al = max(al, beira * .55); espuma = clamp(espuma, 0., .92) * smoothstep(-.01, .03, fundo); c = mix(c, br, espuma); al = max(al, espuma); gl_FragColor = vec4(c, al); }` });
    this.malha = new T.Mesh(new T.PlaneGeometry(620, 620, 1, 1).rotateX(-Math.PI / 2), this.mat); this.malha.position.y = this.nivel; this.malha.renderOrder = 910; this.malha.layers.set(1); this.malha.name = 'agua';
  }
  onda(x, z, f, t) { this.u.uOndas.value[this.io].set(x, z, t, f); this.io = (this.io + 1) % 6; }
  /* esteira: quem está na água agora, do mais perto para o mais longe */
  barcos(L) { for (let i = 0; i < 4; i++) { const b = L[i]; if (!b) { this.u.uBarcoF.value[i] *= .9; continue; } this.u.uBarco.value[i].set(b.x, b.z, b.dx, b.dz); this.u.uBarcoF.value[i] = b.f; } }
  liberar() { this.malha.geometry.dispose(); this.mat.dispose(); this.fluxo?.dispose(); }
}

/* ---------- água que desce: fita que acompanha a pedra e, onde o chão some, cai em cortina ---------- */
const G = 9.81;
/* perfil do meio da corrente a cada 10 cm: altura da água, tempo de viagem e onde ela está solta no ar */
function perfil(P, c) {
  const q = c.q, n = q.length, em = s => { const f = limitar(s / .5, 0, n - 1.001), i = f | 0, u = f - i; return [q[i][0] + (q[i + 1][0] - q[i][0]) * u, q[i][1] + (q[i + 1][1] - q[i][1]) * u]; }, total = (n - 1) * .5, passo = .1, L = [], quedas = [], nivel = P.agua?.nivel ?? -1e9;
  let y = P.altura(...em(0)) + c.agua, tau = 0, voo = null, arco = 0; for (let s = 0; s <= total; s += passo) {
    const [x, z] = em(s), chao = Math.max(P.altura(x, z) + (c.naTrilha ? .012 : c.agua), nivel - .02), a = y; let v; if (!voo && c.queda && s < total - 1) { const [xf, zf] = em(s + .8); if (P.altura(xf, zf) < chao - 1.15) voo = { s, y: chao, x, z, v: 2.4 }; }
    if (voo) { y = voo.y - G / 2 * ((s - voo.s) / voo.v) ** 2; v = Math.sqrt(voo.v ** 2 + 2 * G * Math.max(0, voo.y - y)); if (y <= chao && s > voo.s + .05) { if (voo.y - chao > .8) quedas.push({ x, y: chao, z, h: voo.y - chao, topo: [voo.x, voo.y, voo.z], s }); voo = null; y = chao; } } else { y = L.length ? a + (chao - a) * .6 : chao; v = 1.15 + 5.2 * Math.sqrt(Math.max(0, (a - y) / passo)); }
    const d = L.length ? Math.hypot(passo, y - a) : 0; arco += d; tau += d / v; const [xa, za] = em(Math.max(0, s - .6)), [xb, zb] = em(Math.min(total, s + .6)), l = Math.hypot(xb - xa, zb - za) || 1; L.push({ s, x, z, y, tau, arco, voo: !!voo, cai: voo ? voo.y - y : 0, dx: (xb - xa) / l, dz: (zb - za) / l, incl: L.length ? limitar((a - y) / passo, 0, 3) : 0 });
  }
  return { L, quedas };
}
export class Corrente {
  constructor(motor, comum, chao, pista, visual, c, k) {
    this.grupo = new T.Group(); this.c = c; const { L, quedas } = perfil(pista, c), s = sorteio(17 + k), pos = [], at = [], ix = []; this.quedas = quedas; this.linha = L;
    /* camada 0 = a corrente inteira; 1 e 2 = véus só na queda, um pouco à frente */
    const fita = (camada) => {
      let ant = -9, col = 14, linha = -1, desde = 0; const semente = camada * 3.7 + k, sai = camada * .26; for (let i = 0; i < L.length; i++) {
        const pe = camada && !L[i].voo && L[i - 1]?.voo, p = pe ? { ...L[i - 1], y: L[i].y - .5, arco: ant + 1 } : L[i]; if (camada && !p.voo) { linha = -1; continue; } const fino = p.voo || p.incl > .6; if (p.arco - ant < (fino ? .42 : .5) && i < L.length - 1) continue; ant = p.arco; for (const q of quedas) if (p.s >= q.s) desde = p.s - q.s; const m = c.larg / 2 * (camada ? .62 + .2 * camada : 1) * (p.voo ? .74 + .05 * Math.min(4, p.cai) : 1), pouso = quedas.length && !p.voo ? Math.exp(-Math.abs(desde) * .42) * (desde > 0 || p.s > quedas[0].s ? 1 : 0) : 0, degrau = c.naTrilha ? .16 + .5 * p.incl : 0, br = p.voo ? limitar(.62 + p.cai * .06, 0, 1) : limitar(.2 + degrau + p.incl * .62 + pouso, 0, 1), base = pos.length / 3;
        for (let j = 0; j <= col; j++) { const t = j / col * 2 - 1, o = t * m, x0 = p.x - p.dz * o, z0 = p.z + p.dx * o, puxa = p.voo ? sai * (1 + .3 * p.cai) - .5 * t * t + .12 * Math.sin(t * 9 + semente) : 0, x = x0 + p.dx * puxa, z = z0 + p.dz * puxa, h = pista.altura(x, z), y = p.voo ? p.y - .1 * camada : c.naTrilha ? h + .012 + c.agua * .35 * (1 - t * t) : Math.max(p.y, h + .012); pos.push(x, y, z); const de = c.naTrilha ? .34 * passoSuave(Math.sin(p.s * 1.25 + Math.sin(p.s * .41) * 2.3 + Math.sin(t * 2.6 + p.s * .2) * 1.3), .25, .95) : 0; at.push(p.tau + semente * 5, o + semente * 11, Math.min(.98, br + de), t); }
        if (linha >= 0) for (let j = 0; j < col; j++) { const a = linha + j, b = base + j; ix.push(a, b, a + 1, a + 1, b, b + 1); } linha = base;
      }
    };
    fita(0); if (quedas.length) { fita(1); fita(2); } const g = this.geo = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(at, 4)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere();
    this.u = { uTempo: comum.uTempo, uRuido: comum.uRuido, uAltura: { value: chao.tAltura }, uTurva: { value: new T.Color(...(visual.agua?.queda ?? [.92, .95, .95])) } };
    this.mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .2, metalness: 0, transparent: true, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.1 }); this.mat.customProgramCacheKey = () => 'corrente'; this.mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.u); sh.vertexShader = 'attribute vec4 aF; varying vec4 vF; varying vec3 vPm; uniform float uTempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; vF = aF; transformed += normal * (.05 * sin(aF.y * 3.1 + uTempo * 5.) + .035 * sin(aF.x * 9. - uTempo * 9.)) * smoothstep(.5, 1., aF.z); vPm = transformed;');
      sh.fragmentShader = `varying vec4 vF; varying vec3 vPm; uniform float uTempo; uniform sampler2D uRuido; uniform vec3 uTurva; ${GLSL_ALTURA}\n` + sh.fragmentShader.replace('#include <color_fragment>', `
        /* o desenho anda no tempo de viagem da água: onde ela corre mais, estica sozinho */
        float tq = vF.x - uTempo, br = vF.z; vec4 n1 = texture2D(uRuido, vec2(vF.y * .17, tq * .23)), n2 = texture2D(uRuido, vec2(vF.y * .52 + .3, tq * .61 + .4)), n3 = texture2D(uRuido, vec2(vF.y * 1.5, tq * 1.7)); float cai = smoothstep(.45, .75, br), m = n1.r * .5 + n2.g * .42 + n3.b * .2, fio = texture2D(uRuido, vec2(vF.y * .43 + .1, tq * .17)).r * .4 + texture2D(uRuido, vec2(vF.y * 1.27, tq * .42)).g * .38 + texture2D(uRuido, vec2(vF.y * 3.3, tq * 1.05)).b * .34; m = mix(m, fio, cai); float esp = smoothstep(mix(.74, .34, br), mix(1., .74, br), m);
        float bd = 1. - abs(vF.w), beira = smoothstep(0., .3, bd + (n2.r - .5) * .42 * smoothstep(1., .3, bd)), fd = vPm.y - alturaEm(vPm.xz), raso = mix(smoothstep(.002, .05, fd), 1., smoothstep(.55, .7, br)) * mix(1., smoothstep(-.05, .95, fd), step(20., vF.y)); /* os véus somem na névoa do pé */
        diffuseColor.rgb = mix(uTurva * vec3(.1, .13, .13), uTurva, esp); diffuseColor.a = mix(.3 + .5 * smoothstep(.02, .3, fd) * (1. - cai) - .14 * cai, .93, esp) * beira * raso; if (diffuseColor.a < .01) discard;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.12, .75, esp);').replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(n2.r - .5, 0., n3.g - .5, 0.)).xyz * mix(.5, .9, br));');
    };
    const malha = this.malha = new T.Mesh(g, this.mat); malha.receiveShadow = true; malha.renderOrder = 905; malha.layers.set(1); malha.name = 'corrente'; this.grupo.add(malha); this.r = s; this.e = 0; this.g = 0;
  }
  /* névoa e pingos no pé da queda e nas pedras; só perto de quem vê */
  vapor(part, olho, dt, q) {
    const r = this.r; for (const c of this.quedas) { const d = Math.hypot(c.x - olho.x, c.y - olho.y, c.z - olho.z); if (d > 130) continue; const w = this.c.larg * .42, L = this.linha[0], k = this.linha.find(p => p.s >= c.s) ?? L;
      this.e += dt * 9 * q; while (this.e > 1) { this.e--; const o = (r() * 2 - 1) * w, a = r() * 2.4; part.nasce(c.x - k.dz * o + k.dx * a, c.y + .4 + r(), c.z + k.dx * o + k.dz * a, k.dx * (.6 + 1.8 * r()) + (r() - .5), .5 + 1.5 * r(), k.dz * (.6 + 1.8 * r()) + (r() - .5), { tipo: 3, vida: 2.8 + 2.4 * r(), tam: 1.4 + 2 * r(), arr: .55, cor: [.8, .85, .86], a: .05 + .07 * r() }); }
      if (d < 55) { this.g += dt * 95 * q; while (this.g > 1) { this.g--; const o = (r() * 2 - 1) * w * 1.1; part.nasce(c.x - k.dz * o, c.y + .1, c.z + k.dx * o, k.dx * (.5 + 3 * r()) + (r() - .5) * 3, 1 + 3.6 * r(), k.dz * (.5 + 3 * r()) + (r() - .5) * 3, { tipo: r() > .4 ? 2 : 4, vida: .5 + .6 * r(), tam: .02 + .16 * r() * r(), arr: .5, cor: [.86, .9, .9], a: .7 }); } } }
  }
  liberar() { this.geo.dispose(); this.mat.dispose(); }
}

/* ---------- leque: a cortina de água que cada roda abre para os dois lados. Cada pedaço guarda onde e com que força saiu; o voo é conta da placa de vídeo ---------- */
export class Cortina {
  constructor(part, max = 900) {
    const g = this.geo = new T.InstancedBufferGeometry(), J = 10, p = [], ix = []; for (let j = 0; j <= J; j++) { p.push(0, j / J, 0, 1, j / J, 0); if (j < J) { const a = j * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); this.max = max; this.i = 0; this.muda = new Set(); this.part = part;
    const at = n => { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.a = ['aA', 'aB', 'aC', 'aD'].map(at); for (let i = 0; i < max; i++) this.a[0].array[i * 4 + 3] = this.a[2].array[i * 4 + 3] = -99; g.instanceCount = max;
    part.u.uDentro ??= { value: 0 }; /* 1 = visto de dentro do capacete: a água da roda da frente acompanha a moto e aparece dos lados do guidão */
    this.mat = new T.ShaderMaterial({ uniforms: part.u, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `uniform float uTempo, uDentro; uniform sampler2D uRuido; ${GLSL_FAROL} attribute vec4 aA, aB, aC, aD; varying vec3 vW; varying vec4 vD; varying vec2 vL;
      void main(){ float e = position.x, u = position.y; vec4 P = mix(aA, aC, e), G = mix(aB, aD, e); float f = G.z, vida = .42 + .95 * f, t = uTempo - P.w, k = abs(aB.w), s = sign(aB.w); if (aC.w < -50. || uTempo - aC.w > vida || max(aB.z, aD.z) < .03) { gl_Position = vec4(2., 2., 2., 1.); return; }
        float sem = P.w + k * 3.1 + s * 5.3, n = texture2D(uRuido, vec2(sem * .83, u * .11 + k * .37)).r, n2 = texture2D(uRuido, vec2(sem * 2.9, .7 + k * .2)).g, v = length(G.xy); vec2 d = G.xy / max(v, .1), l = vec2(-d.y, d.x) * s; bool fr = k < 1.5;
        float ab = (fr ? 1. : .55) * (.7 + 3.1 * f) * (1.2 - .82 * u) * (.66 + .68 * n), al = (fr ? 1. : .82) * (.9 + 7.6 * f) * (.05 + .95 * pow(u, 1.15)) * (.55 + .9 * n2), q = (1. - exp(-.4 * t)) / .4; vec3 p = P.xyz; if (fr) ab += uDentro * (1.1 + 1.6 * f); p.xz += (d * v * (.48 + .16 * u + (fr ? .23 * uDentro : 0.)) + l * ab) * q + l * (.1 + .12 * uDentro); p.y = max(p.y - .02, p.y + al * q - 4.75 * t * t);
        vW = p; vD = vec4(u, t / vida, f, sem); vec4 mv = viewMatrix * vec4(p, 1.); vL = vec2(smoothstep(mix(.35, .2, uDentro), mix(2.2, .75, uDentro), -mv.z) * mix(1., smoothstep(.22, .75, abs(mv.x) / max(-mv.z, .1)), uDentro), farol(p)); /* de dentro, o caminho à frente fica livre */ gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uRuido; uniform vec3 uSol, uCorSol, uAmb, uFarC, uClara; varying vec3 vW; varying vec4 vD; varying vec2 vL;
      void main(){ float u = vD.x, id = vD.y, f = vD.z; vec2 q = vec2(vD.w * 1.9, u * .5 - id * .3); float g1 = texture2D(uRuido, q).r, g2 = texture2D(uRuido, q * vec2(2.6, 2.1) + .3).g, g3 = texture2D(uRuido, q * vec2(8., 5.) + .7).b, g4 = texture2D(uRuido, q * vec2(21., 15.) + .2).r, m = g1 * .52 + g2 * .4 + g3 * .3, corta = .2 + .56 * id + .42 * u * u * (1.3 - .6 * f), s = m - corta, corpo = smoothstep(0., .34, s), grao = smoothstep(.5, .64, g4 + s * 1.1), a = (corpo * .62 + grao * smoothstep(-.1, .1, s) * .4) * (.5 + .42 * f) * smoothstep(0., .05, id) * smoothstep(1., .7, id) * smoothstep(1., .72, u + (g2 - .5) * .5) * vL.x * smoothstep(.03, .12, f); if (a < .008) discard;
        float tras = pow(max(0., dot(normalize(vW - cameraPosition), uSol)), 5.); vec3 c = uClara * (uAmb * (.55 + .5 * m) + uCorSol * (.03 + .13 * g2 * g3 * 2. + .5 * tras) + uFarC * vL.y * .5) * (.55 + .6 * g3 + .35 * grao); gl_FragColor = vec4(c, a); }` });
    this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 945; this.malha.layers.set(1); this.malha.name = 'leque';
  }
  poe(k, i, x, y, z, t, vx, vz, f, w) { const a = this.a[k].array, b = this.a[k + 1].array; a[i * 4] = x; a[i * 4 + 1] = y; a[i * 4 + 2] = z; a[i * 4 + 3] = t; b[i * 4] = vx; b[i * 4 + 1] = vz; b[i * 4 + 2] = f; b[i * 4 + 3] = w; this.muda.add(i); }
  /* chamada a cada passo: rodas = [[x, z] da frente, [x, z] de trás]; com quatro rodas cada item traz a da direita e a da esquerda: [x, z, x, z]. f = 0 encerra a cortina */
  abre(c, rodas, y, vx, vz, f, dt) {
    const t = this.part.tempo, X = (r, s) => rodas[r][s < 0 && rodas[r].length > 2 ? 2 : 0], Z = (r, s) => rodas[r][s < 0 && rodas[r].length > 2 ? 3 : 1]; let e = c.cortina; if (f < .03) { if (e) c.cortina = null; return; }
    if (e && Math.hypot(e.x - rodas[0][0], e.z - rodas[0][1]) > 3) e = null; if (!e) e = c.cortina = { t: 9, ids: null }; e.t += dt; const fim = () => e.ids.forEach((i, n) => { const r = n >> 1, s = n & 1 ? -1 : 1; this.poe(2, i, X(r, s), y, Z(r, s), t, vx, vz, f, s * (r + 1)); }); if (e.ids) fim(); if (e.t > .042) { const ids = []; for (let r = 0; r < 2; r++) for (const s of [1, -1]) { const i = this.i; this.i = (i + 1) % this.max; this.poe(0, i, X(r, s), y, Z(r, s), t, vx, vz, e.ids ? f : 0, s * (r + 1)); ids.push(i); } e.ids = ids; e.t = 0; fim(); }
    e.x = rodas[0][0]; e.z = rodas[0][1];
  }
  enviar() { if (!this.muda.size) return; const L = [...this.muda].sort((a, b) => a - b), F = []; for (const i of L) { const u = F.at(-1); if (u && i <= u[1] + 4) u[1] = i; else F.push([i, i]); } for (const a of this.a) { a.clearUpdateRanges(); for (const [p, q] of F) a.addUpdateRange(p * 4, (q - p + 1) * 4); a.needsUpdate = true; } this.muda.clear(); }
  volta(d) { for (const k of [0, 2]) for (let i = 0; i < this.max; i++) this.a[k].array[i * 4 + 3] -= d; for (let i = 0; i < this.max; i++) this.muda.add(i); }
  liberar() { this.geo.dispose(); this.mat.dispose(); }
}
