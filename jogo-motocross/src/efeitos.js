/* Poeira, barro, respingo, chuva, marcas de pneu e água. Tudo calculado na placa de vídeo: o processador só diz onde e quando nasce. */
import * as T from '../lib/three.js';
import { GLSL_ALTURA } from './chao.js';
import { sorteio, limitar } from './util.js';

const QUADRO = new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]);
/* ---------- partículas: um anel de instâncias; cada uma sabe sozinha onde está a cada instante ---------- */
export class Particulas {
  constructor(motor, comum, chao, visual, sol, corSol, max = 2600) {
    this.motor = motor; this.max = max; this.i = 0; this.tempo = 0; this.r = sorteio(77); this.visual = visual; const g = this.geo = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.aP = at('aP', 4); this.aV = at('aV', 4); this.aK = at('aK', 4); this.aC = at('aC', 4); for (let i = 0; i < max; i++) this.aP.array[i * 4 + 3] = -99; g.instanceCount = max;
    this.u = { uAltura: { value: chao.tAltura }, uTempo: { value: 0 }, uSol: { value: sol }, uCorSol: { value: corSol }, uAmb: { value: new T.Color(.5, .5, .5) }, uRuido: comum.uRuido, uVento: comum.uVento };
    /* tipo: 0 poeira, 1 torrão, 2 gota, 3 faísca/fumaça clara */
    this.mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `uniform float uTempo; uniform vec2 uVento; ${GLSL_ALTURA}
      attribute vec4 aP, aV, aK, aC; varying vec2 vU; varying vec4 vC; varying float vVida, vTipo, vSem, vPerto; varying vec3 vW;
      void main(){ float t = uTempo - aP.w, d = aK.x, k = t / d; vTipo = aK.z; vVida = k; vSem = aK.w; vU = position.xy; vC = aC;
        if (t < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        float arr = aV.w, f = arr > .01 ? (1. - exp(-arr * t)) / arr : t; vec3 p = aP.xyz + aV.xyz * f; float tam = aK.y;
        if (vTipo < .5) { p.y += .25 * t; p.xz += uVento * t * .5; tam *= .35 + 1.15 * sqrt(k); } else if (vTipo > 2.5) { p.y += .5 * t; tam *= .4 + k; } else p.y -= 4.9 * t * t * (vTipo > 1.5 ? .92 : 1.);
        float h = alturaEm(p.xz); if (vTipo > .5 && vTipo < 2.5 && p.y < h) { if (vTipo > 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; } p.y = h + tam * .3; }
        vec4 mv = viewMatrix * vec4(p, 1.); vPerto = smoothstep(.25, 1.6, -mv.z); vec2 q = position.xy; float a = aK.w * 6.28 + (vTipo < .5 ? t * (aK.w - .5) * 1.2 : vTipo < 1.5 ? t * 9. : 0.); float c = cos(a), s = sin(a);
        if (vTipo > 1.5 && vTipo < 2.5) { vec3 vv = mat3(viewMatrix) * (aV.xyz * exp(-arr * t) - vec3(0., 9.8 * t, 0.)); vec2 e = normalize(vv.xy + 1e-4); float es = 1. + min(2.2, length(vv.xy) * .16); q = e * q.y * es + vec2(-e.y, e.x) * q.x * .55; } else q = mat2(c, s, -s, c) * q;
        mv.xy += q * tam; vW = (inverse(viewMatrix) * mv).xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uRuido; uniform vec3 uSol, uCorSol, uAmb; ${GLSL_ALTURA} varying vec2 vU; varying vec4 vC; varying float vVida, vTipo, vSem, vPerto; varying vec3 vW;
      void main(){ float r = dot(vU, vU); if (r > 1.) discard; vec3 V = normalize(vW - cameraPosition); float cs = dot(V, uSol), tras = pow(max(0., cs), 6.); vec3 c; float a;
        if (vTipo < .5 || vTipo > 2.5) { vec4 n = texture2D(uRuido, vU * .16 + vec2(vSem * 7.3, vSem * 3.1)); float m = n.r * .6 + n.g * .5, m2 = texture2D(uRuido, vU * .42 + vec2(vSem * 3.7, vSem * 5.9) + vVida * .05).r; a = smoothstep(1., .0, r + (m - .55) * 1.35 + (m2 - .5) * .7); a *= smoothstep(0., .07, vVida) * pow(1. - vVida, 1.5) * vC.a * smoothstep(-.02, .5, vW.y - alturaEm(vW.xz)) * vPerto; if (a < .004) discard; float lum = .5 + .5 * dot(normalize(vec3(vU, .7)).xy, vec2(.2, .6)); c = vC.rgb * (uAmb * (.62 + .4 * lum) + uCorSol * (.15 * lum + .42 * tras + .05)) * (.72 + .5 * m2); }
        else if (vTipo < 1.5) { float n = texture2D(uRuido, vU * .3 + vSem).r; if (r > .45 + .6 * n) discard; float l = clamp(.55 + dot(vU, vec2(.2, .55)), .2, 1.2); c = vC.rgb * (uAmb * .9 + uCorSol * .3 * l) * (.7 + .6 * n); a = vC.a * smoothstep(1., .85, vVida); }
        else { a = smoothstep(1., .3, r) * vC.a * (1. - vVida) * vPerto; c = mix(vC.rgb, vec3(1.), .25) * (uAmb * .9 + uCorSol * (.1 + 1.1 * tras)); }
        gl_FragColor = vec4(c, a); }` });
    this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 950; this.malha.name = 'particulas'; this.malha.layers.set(1);
    const e = visual.ceu, amb = (e.ambiente ?? 1) * (visual.noite ? .012 : .24); this.u.uAmb.value.setRGB(...(visual.nevoa?.cor ?? [.5, .5, .5])).multiplyScalar(amb * (visual.noite ? 14 : 2.6)); this.ini = 0; this.novos = 0;
  }
  nasce(x, y, z, vx, vy, vz, { tipo = 0, vida = 1, tam = .3, arr = 1.6, cor = [.5, .3, .2], a = .5 } = {}) {
    const i = this.i, p = this.aP.array, v = this.aV.array, k = this.aK.array, c = this.aC.array; p[i * 4] = x; p[i * 4 + 1] = y; p[i * 4 + 2] = z; p[i * 4 + 3] = this.tempo; v[i * 4] = vx; v[i * 4 + 1] = vy; v[i * 4 + 2] = vz; v[i * 4 + 3] = arr; k[i * 4] = vida; k[i * 4 + 1] = tam; k[i * 4 + 2] = tipo; k[i * 4 + 3] = this.r(); c[i * 4] = cor[0]; c[i * 4 + 1] = cor[1]; c[i * 4 + 2] = cor[2]; c[i * 4 + 3] = a;
    this.i = (i + 1) % this.max; this.novos++;
  }
  avancar(dt) { this.tempo += dt; this.u.uTempo.value = this.tempo; if (this.tempo > 3000) { this.tempo -= 2900; for (let i = 0; i < this.max; i++) this.aP.array[i * 4 + 3] -= 2900; this.novos = this.max; } }
  enviar() { if (!this.novos) return; const n = Math.min(this.novos, this.max), de = (this.i - n + this.max) % this.max; for (const a of [this.aP, this.aV, this.aK, this.aC]) { a.clearUpdateRanges(); if (de + n <= this.max) a.addUpdateRange(de * 4, n * 4); else { a.addUpdateRange(de * 4, (this.max - de) * 4); a.addUpdateRange(0, (de + n - this.max) * 4); } a.needsUpdate = true; } this.novos = 0; }
  liberar() { this.geo.dispose(); this.mat.dispose(); }
}

/* ---------- chuva: riscos em volta da câmera, que dão a volta quando saem da caixa ---------- */
export class Chuva {
  constructor(comum, forca, qtd) {
    const n = Math.round(2600 * forca * qtd), g = this.geo = new T.InstancedBufferGeometry(), r = sorteio(9), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aR', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.u = { uTempo: comum.uTempo, uOlho: { value: new T.Vector3() }, uVel: { value: new T.Vector3() }, uVento: comum.uVento };
    this.mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aR; uniform float uTempo; uniform vec3 uOlho, uVel; uniform vec2 uVento; varying float vA; varying vec2 vU; void main(){ vec3 cx = vec3(22., 13., 22.), v = vec3(uVento.x * 1.4, -9.5 - 3. * aR.w, uVento.y * 1.4); vec3 p = mod(aR.xyz * cx + v * uTempo - uOlho, cx) - cx * .5 + uOlho; vec3 rel = (v - uVel) * .022; vec4 A = viewMatrix * vec4(p, 1.), B = viewMatrix * vec4(p + rel, 1.); vec2 d = normalize(B.xy / -B.z - A.xy / -A.z + 1e-5); vec4 q = mix(A, B, position.y); float z = max(.3, -q.z); q.xy += vec2(-d.y, d.x) * position.x * (.0016 + .0011 * z); vU = position.xy; vA = smoothstep(.5, 1.6, z) * (1. - smoothstep(8., 11., z)); gl_Position = projectionMatrix * q; }`, fragmentShader: `varying float vA; varying vec2 vU; void main(){ gl_FragColor = vec4(vec3(.62, .68, .72), vA * .26 * (1. - vU.x * vU.x) * smoothstep(0., .3, vU.y)); }` });
    this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 960; this.malha.layers.set(1); this.antes = new T.Vector3();
  }
  avancar(camera, dt) { const o = camera.position; if (dt > 0) this.u.uVel.value.subVectors(o, this.antes).divideScalar(dt).clampLength(0, 45); this.antes.copy(o); this.u.uOlho.value.copy(o); }
  liberar() { this.geo.dispose(); this.mat.dispose(); }
}

/* ---------- marcas de pneu: fitas com o desenho do cravo, coladas no chão ---------- */
export class Marcas {
  constructor(motor, chao, cor, trilhas, max = 700) {
    this.max = max; this.tr = trilhas; const n = this.n = max * trilhas, V = n * 2, g = this.geo = new T.BufferGeometry(); this.p = new Float32Array(V * 3); this.a = new Float32Array(V * 3); const ix = []; for (let t = 0; t < trilhas; t++) for (let i = 0; i < max; i++) { const a = (t * max + i) * 2, b = (t * max + (i + 1) % max) * 2; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aM', new T.BufferAttribute(this.a, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(ix); this.k = new Int32Array(trilhas); this.ult = [...Array(trilhas)].map(() => ({ x: 1e9, z: 1e9, d: 0, viva: false }));
    this.mat = new T.MeshStandardMaterial({ color: new T.Color(...cor), roughness: .95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); this.u = { uAltura: { value: chao.tAltura } };
    this.mat.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = `attribute vec3 aM; varying vec3 vM; ${GLSL_ALTURA}\n` + s.vertexShader.replace('#include <beginnormal_vertex>', 'float e = .3; vec3 objectNormal = normalize(vec3(alturaEm(position.xz - vec2(e, 0.)) - alturaEm(position.xz + vec2(e, 0.)), 2. * e, alturaEm(position.xz - vec2(0., e)) - alturaEm(position.xz + vec2(0., e))));').replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x, alturaEm(position.xz) + .014, position.z); vM = aM;'); s.fragmentShader = 'varying vec3 vM;\n' + s.fragmentShader.replace('#include <color_fragment>', `float lx = vM.x * 2. - 1., f = fract(vM.y * 11.), cravo = smoothstep(.12, .24, f) * smoothstep(.72, .6, f) * max(smoothstep(.34, .28, abs(lx)) , smoothstep(.42, .5, abs(lx)) * smoothstep(1., .84, abs(lx)) * step(.36, abs(fract(vM.y * 11. + .25) - .5) * 1.6)); diffuseColor.a = clamp(vM.z, 0., 1.) * (smoothstep(1., .7, abs(lx)) * .34 + cravo * .5); diffuseColor.rgb *= 1. - cravo * .5;`); };
    this.mat.customProgramCacheKey = () => 'marcas'; this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.receiveShadow = true; this.malha.renderOrder = 5; this.malha.layers.set(1); this.muda = null;
  }
  /* chamada a cada passo com a posição de contato; forca 0 = roda no ar, a fita termina */
  risca(t, x, z, forca, larg = .1) {
    const u = this.ult[t]; if (forca <= .02) { if (u.viva) { this.zera(t); u.viva = false; } u.x = 1e9; return; } if (u.x > 1e8) { u.x = x; u.z = z; return; } const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz); if (d < .22) return; if (d > 3) { this.zera(t); u.x = x; u.z = z; u.viva = false; return; }
    u.d += d; const i = this.k[t], q = (t * this.max + i) * 2, px = -dz / d * larg * .5, pz = dx / d * larg * .5, P = this.p, A = this.a; P[q * 3] = x - px; P[q * 3 + 2] = z - pz; P[q * 3 + 3] = x + px; P[q * 3 + 5] = z + pz; const f = u.viva ? forca : 0; A[q * 3] = 0; A[q * 3 + 1] = u.d; A[q * 3 + 2] = f; A[q * 3 + 3] = 1; A[q * 3 + 4] = u.d; A[q * 3 + 5] = f; const pr = (t * this.max + (i + 1) % this.max) * 2; A[pr * 3 + 2] = A[pr * 3 + 5] = 0; for (let k = 0; k < 3; k++) { P[pr * 3 + k] = P[q * 3 + k]; P[pr * 3 + 3 + k] = P[q * 3 + 3 + k]; }
    this.toca(q); this.toca(pr); this.k[t] = (i + 1) % this.max; u.x = x; u.z = z; u.viva = true;
  }
  zera(t) { const q = (t * this.max + (this.k[t] - 1 + this.max) % this.max) * 2; this.a[q * 3 + 2] = this.a[q * 3 + 5] = 0; this.toca(q); }
  toca(q) { (this.muda ??= []).push(q); }
  enviar() { if (!this.muda) return; const p = this.geo.attributes.position, a = this.geo.attributes.aM; p.clearUpdateRanges(); a.clearUpdateRanges(); for (const q of this.muda.length > 60 ? [] : this.muda) { p.addUpdateRange(q * 3, 6); a.addUpdateRange(q * 3, 6); } p.needsUpdate = a.needsUpdate = true; this.muda = null; }
  liberar() { this.geo.dispose(); this.mat.dispose(); }
}

/* ---------- lagoas: espelho do céu e das dunas, fundo que some com a profundidade, espuma na beira ---------- */
export class Agua {
  constructor(motor, comum, chao, nivel, visual, sol, corSol) {
    this.nivel = nivel; this.u = { uAltura: { value: chao.tAltura }, uRuido: comum.uRuido, uTempo: comum.uTempo, uReflexo: comum.uReflexo, uTemReflexo: comum.uTemReflexo, uTela: comum.uTela, uSol: { value: sol }, uCorSol: { value: corSol }, uAgua: { value: new T.Color(.012, .07, .075) }, uCeu: { value: new T.Color(...(visual.nevoa?.cor ?? [.5, .6, .7])) }, uOndas: { value: [...Array(6)].map(() => new T.Vector4(0, 0, -99, 0)) } }; this.io = 0;
    this.mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }', fragmentShader: `uniform sampler2D uRuido, uReflexo; uniform float uTempo, uTemReflexo; uniform vec2 uTela; uniform vec3 uSol, uCorSol, uAgua, uCeu; uniform vec4 uOndas[6]; ${GLSL_ALTURA} varying vec3 vW;
      void main(){ float fundo = vW.y - alturaEm(vW.xz); if (fundo < -.02) discard; vec3 V = cameraPosition - vW; float dist = length(V); V /= dist; float lod = smoothstep(120., 10., dist);
        vec2 a = texture2D(uRuido, vW.xz * .043 + uTempo * vec2(.011, .007)).rg + texture2D(uRuido, vW.zx * .12 - uTempo * vec2(.017, .012)).gb * .6 + texture2D(uRuido, vW.xz * .41 + uTempo * vec2(.03, -.02)).br * .35; vec2 g = (a - vec2(.975)) * mix(.05, .16, lod) * smoothstep(0., .5, fundo + .12);
        for (int i = 0; i < 6; i++) { vec4 o = uOndas[i]; float t = uTempo - o.z; if (t > 0. && t < 3.) { vec2 d = vW.xz - o.xy; float r = length(d) + .01, w = r - t * 2.6; g += d / r * cos(w * 5.) * exp(-w * w * 1.6) * (1. - t / 3.) * o.w * .5; } }
        vec3 n = normalize(vec3(g.x, 1., g.y)); float ct = max(dot(n, V), 0.), f = .02 + .98 * pow(1. - ct, 5.); vec3 R = reflect(-V, n); vec3 r = mix(uCeu * .8, uCeu * 1.25, clamp(R.y * 1.6, 0., 1.)); if (uTemReflexo > .5) { vec2 q = gl_FragCoord.xy / uTela + n.xz * vec2(.32, .32) * (.4 + .6 * lod); r = texture2D(uReflexo, clamp(q, .002, .998)).rgb; }
        float ab = 1. - exp(-max(fundo, 0.) * 1.5); vec3 raso = vec3(.10, .19, .15), ag = mix(raso, uAgua, 1. - exp(-max(fundo, 0.) * .9)) * (uCorSol * .13 + uCeu * .5); float brilho = pow(max(dot(R, uSol), 0.), 700.) * 60. + pow(max(dot(R, uSol), 0.), 90.) * .5;
        /* beira: língua fina de espuma que vai e volta, quebrada pelo ruído */
        float es = texture2D(uRuido, vW.xz * .55 + uTempo * .02).r, onda = .012 + .012 * sin(uTempo * 1.1 + vW.x * .35 + vW.z * .22), beira = smoothstep(.022, .0, abs(fundo - onda)) * smoothstep(.42, .62, es) * lod;
        vec3 c = mix(ag, r, f) + uCorSol * brilho * f * 6.; float al = clamp(max(ab * .9, f) , 0., 1.) * smoothstep(-.005, .06, fundo); c = mix(c, uCeu * .8 + uCorSol * .12, beira * .7); al = max(al, beira * .55); gl_FragColor = vec4(c, al); }` });
    this.malha = new T.Mesh(new T.PlaneGeometry(620, 620, 1, 1).rotateX(-Math.PI / 2), this.mat); this.malha.position.y = nivel; this.malha.renderOrder = 910; this.malha.layers.set(1); this.malha.name = 'agua';
  }
  onda(x, z, f, t) { this.u.uOndas.value[this.io].set(x, z, t, f); this.io = (this.io + 1) % 6; }
  liberar() { this.malha.geometry.dispose(); this.mat.dispose(); }
}
