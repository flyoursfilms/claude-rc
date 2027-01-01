/* Poeira, barro, respingo, chuva e marcas de pneu. Tudo calculado na placa de vídeo: o processador só diz onde e quando nasce. */
import * as T from '../lib/three.js';
import { GLSL_ALTURA } from './chao.js';
import { GLSL_FAROL, FAROL } from './farol.js';
import { sorteio, limitar } from './util.js';

const QUADRO = new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]);
/* ---------- partículas: um anel de instâncias; cada uma sabe sozinha onde está a cada instante ---------- */
export class Particulas {
  constructor(motor, comum, chao, visual, sol, corSol, max = 2600) {
    this.motor = motor; this.max = max; this.i = 0; this.tempo = 0; this.r = sorteio(77); this.visual = visual; const g = this.geo = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.aP = at('aP', 4); this.aV = at('aV', 4); this.aK = at('aK', 4); this.aC = at('aC', 4); for (let i = 0; i < max; i++) this.aP.array[i * 4 + 3] = -99; g.instanceCount = max;
    this.u = { uAltura: { value: chao.tAltura }, uTempo: { value: 0 }, uSol: { value: sol }, uCorSol: { value: corSol }, uAmb: { value: new T.Color(.5, .5, .5) }, uRuido: comum.uRuido, uVento: comum.uVento, ...FAROL };
    /* tipo: 0 poeira, 1 torrão, 2 gota, 3 névoa, 4 lençol de água que se rasga no ar */
    this.mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `uniform float uTempo; uniform vec2 uVento; ${GLSL_ALTURA} ${GLSL_FAROL}
      attribute vec4 aP, aV, aK, aC; varying vec2 vU; varying vec4 vC; varying float vVida, vTipo, vSem, vPerto, vFar; varying vec3 vW;
      void main(){ float t = uTempo - aP.w, d = aK.x, k = t / d; bool gira = aK.z > 4.5; vTipo = gira ? 0. : aK.z; vVida = k; vSem = aK.w; vU = position.xy; vC = aC;
        if (t < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        float arr = aV.w, f = arr > .01 ? (1. - exp(-arr * t)) / arr : t; vec3 p = aP.xyz + aV.xyz * f; float tam = aK.y;
        if (gira) { /* redemoinho: sobe girando e abre com a altura */ float h = aV.y * t, R = aV.x * (.3 + .1 * h + .35 * exp(-h * 1.3)), g = aV.z + t * 7. / (.7 + .12 * h); p = aP.xyz + vec3(cos(g) * R, h, sin(g) * R); p.xz += uVento * t * .55 + vec2(sin(h * .5 + uTempo * .8), cos(h * .42 + uTempo * .6)) * h * .045; tam *= .55 + .1 * h; } else if (vTipo < .5) { p.y += .25 * t; p.xz += uVento * t * .5; tam *= .35 + 1.15 * sqrt(k); } else if (vTipo > 3.5) { p.y -= 4.7 * t * t; tam *= .55 + 1.25 * sqrt(k); } else if (vTipo > 2.5) { p.y += .5 * t; p.xz += uVento * t * .35; tam *= .4 + k; } else p.y -= 4.9 * t * t * (vTipo > 1.5 ? .92 : 1.);
        float h = alturaEm(p.xz); if (vTipo > .5 && vTipo < 2.5 && p.y < h) { if (vTipo > 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; } p.y = h + tam * .3; }
        vec4 mv = viewMatrix * vec4(p, 1.); vPerto = smoothstep(.25, 1.6, -mv.z); vFar = farol(p); vec2 q = position.xy; float a = aK.w * 6.28 + (vTipo < .5 ? t * (aK.w - .5) * 1.2 : vTipo < 1.5 ? t * 9. : 0.); float c = cos(a), s = sin(a);
        if (vTipo > 3.5 || (vTipo > 1.5 && vTipo < 2.5)) { vec3 vv = mat3(viewMatrix) * (aV.xyz * exp(-arr * t) - vec3(0., 9.8 * t, 0.)); vec2 e = normalize(vv.xy + 1e-4); float es = 1. + min(vTipo > 3.5 ? 1.1 : 2.2, length(vv.xy) * .16); q = e * q.y * es + vec2(-e.y, e.x) * q.x * (vTipo > 3.5 ? .8 : .55); } else q = mat2(c, s, -s, c) * q;
        mv.xy += q * tam; vW = (inverse(viewMatrix) * mv).xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uRuido; uniform vec3 uSol, uCorSol, uAmb, uFarC; ${GLSL_ALTURA} varying vec2 vU; varying vec4 vC; varying float vVida, vTipo, vSem, vPerto, vFar; varying vec3 vW;
      void main(){ float r = dot(vU, vU); if (r > 1.) discard; vec3 V = normalize(vW - cameraPosition); float cs = dot(V, uSol), tras = pow(max(0., cs), 6.); vec3 c, fa = uFarC * vFar; float a;
        if (vTipo > 3.5) { vec4 n = texture2D(uRuido, vU * vec2(.21, .1) + vec2(vSem * 7.3, vSem * 3.1) - vec2(0., vVida * .12)); float m2 = texture2D(uRuido, vU * vec2(.62, .27) + vec2(vSem * 2.9, vSem * 6.1)).g, m = n.r * .62 + m2 * .5, corta = mix(.12, .86, vVida * vVida * .55 + vVida * .45); a = smoothstep(corta, corta + .2, m * (1.12 - r * .55)) * smoothstep(1., .55, r) * smoothstep(0., .06, vVida) * vC.a * vPerto * smoothstep(1., .7, vVida); if (a < .006) discard; c = vC.rgb * (uAmb * (.82 + .3 * m2) + uCorSol * (.16 + .75 * tras) + fa * .5) * (.75 + .45 * m); }
        else if (vTipo < .5 || vTipo > 2.5) { vec4 n = texture2D(uRuido, vU * .16 + vec2(vSem * 7.3, vSem * 3.1)); float m = n.r * .6 + n.g * .5, m2 = texture2D(uRuido, vU * .42 + vec2(vSem * 3.7, vSem * 5.9) + vVida * .05).r; a = smoothstep(1., .0, r + (m - .55) * 1.35 + (m2 - .5) * .7); a *= smoothstep(0., .07, vVida) * pow(1. - vVida, 1.5) * vC.a * smoothstep(-.02, .5, vW.y - alturaEm(vW.xz)) * vPerto; if (a < .004) discard; float lum = .5 + .5 * dot(normalize(vec3(vU, .7)).xy, vec2(.2, .6)); c = vC.rgb * (uAmb * (.62 + .4 * lum) + uCorSol * (.15 * lum + .42 * tras + .05) + fa * .42) * (.72 + .5 * m2); }
        else if (vTipo < 1.5) { float n = texture2D(uRuido, vU * .3 + vSem).r; if (r > .45 + .6 * n) discard; float l = clamp(.55 + dot(vU, vec2(.2, .55)), .2, 1.2); c = vC.rgb * (uAmb * .9 + uCorSol * .3 * l + fa * .3) * (.7 + .6 * n); a = vC.a * smoothstep(1., .85, vVida); }
        else { a = smoothstep(1., .3, r) * vC.a * (1. - vVida) * vPerto; c = mix(vC.rgb, vec3(1.), .25) * (uAmb * .9 + uCorSol * (.1 + 1.1 * tras) + fa * .6); }
        gl_FragColor = vec4(c, a); }` });
    this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 950; this.malha.name = 'particulas'; this.malha.layers.set(1);
    const e = visual.ceu, amb = (e.ambiente ?? 1) * (visual.noite ? .012 : .24); this.u.uAmb.value.setRGB(...(visual.nevoa?.cor ?? [.5, .5, .5])).multiplyScalar(amb * (visual.noite ? 14 : 2.6)); this.ini = 0; this.novos = 0;
  }
  nasce(x, y, z, vx, vy, vz, { tipo = 0, vida = 1, tam = .3, arr = 1.6, cor = [.5, .3, .2], a = .5 } = {}) {
    const i = this.i, p = this.aP.array, v = this.aV.array, k = this.aK.array, c = this.aC.array; p[i * 4] = x; p[i * 4 + 1] = y; p[i * 4 + 2] = z; p[i * 4 + 3] = this.tempo; v[i * 4] = vx; v[i * 4 + 1] = vy; v[i * 4 + 2] = vz; v[i * 4 + 3] = arr; k[i * 4] = vida; k[i * 4 + 1] = tam; k[i * 4 + 2] = tipo; k[i * 4 + 3] = this.r(); c[i * 4] = cor[0]; c[i * 4 + 1] = cor[1]; c[i * 4 + 2] = cor[2]; c[i * 4 + 3] = a;
    this.i = (i + 1) % this.max; this.novos++;
  }
  avancar(dt) { this.tempo += dt; this.u.uTempo.value = this.tempo; if (this.tempo > 3000) { this.tempo -= 2900; for (let i = 0; i < this.max; i++) this.aP.array[i * 4 + 3] -= 2900; this.novos = this.max; this.aoVoltar?.(2900); } }
  enviar() { if (!this.novos) return; const n = Math.min(this.novos, this.max), de = (this.i - n + this.max) % this.max; for (const a of [this.aP, this.aV, this.aK, this.aC]) { a.clearUpdateRanges(); if (de + n <= this.max) a.addUpdateRange(de * 4, n * 4); else { a.addUpdateRange(de * 4, (this.max - de) * 4); a.addUpdateRange(0, (de + n - this.max) * 4); } a.needsUpdate = true; } this.novos = 0; }
  liberar() { this.geo.dispose(); this.mat.dispose(); }
}

/* ---------- chuva: riscos em volta da câmera, que dão a volta quando saem da caixa ---------- */
export class Chuva {
  constructor(comum, forca, qtd, noite = false) {
    const n = Math.round(2600 * forca * qtd), g = this.geo = new T.InstancedBufferGeometry(), r = sorteio(9), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aR', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.u = { uTempo: comum.uTempo, uOlho: { value: new T.Vector3() }, uVel: { value: new T.Vector3() }, uVento: comum.uVento, uClaro: { value: noite ? .045 : 1 }, ...FAROL };
    this.mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aR; ${GLSL_FAROL} uniform float uTempo, uClaro; varying vec3 vLuz; uniform vec3 uOlho, uVel; uniform vec2 uVento; varying float vA; varying vec2 vU; void main(){ vec3 cx = vec3(22., 13., 22.), v = vec3(uVento.x * 1.4, -9.5 - 3. * aR.w, uVento.y * 1.4); vec3 p = mod(aR.xyz * cx + v * uTempo - uOlho, cx) - cx * .5 + uOlho; vec3 rel = (v - uVel) * .022; vec4 A = viewMatrix * vec4(p, 1.), B = viewMatrix * vec4(p + rel, 1.); vec2 d = normalize(B.xy / -B.z - A.xy / -A.z + 1e-5); vec4 q = mix(A, B, position.y); float z = max(.3, -q.z); q.xy += vec2(-d.y, d.x) * position.x * (.0016 + .0011 * z); vU = position.xy; vA = smoothstep(.5, 1.6, z) * (1. - smoothstep(8., 11., z)); vLuz = vec3(.62, .68, .72) * uClaro + uFarC * farol(p) * .5; gl_Position = projectionMatrix * q; }`, fragmentShader: `varying float vA; varying vec2 vU; varying vec3 vLuz; void main(){ gl_FragColor = vec4(vLuz, vA * .26 * (1. - vU.x * vU.x) * smoothstep(0., .3, vU.y)); }` });
    this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 960; this.malha.layers.set(1); this.antes = new T.Vector3();
  }
  avancar(camera, dt) { const o = camera.position; if (dt > 0) this.u.uVel.value.subVectors(o, this.antes).divideScalar(dt).clampLength(0, 45); this.antes.copy(o); this.u.uOlho.value.copy(o); }
  liberar() { this.geo.dispose(); this.mat.dispose(); }
}

/* neve: flocos redondos que descem devagar e dançam em volta de quem vê */
export class Neve {
  constructor(comum, forca, qtd, noite = false) {
    const n = Math.round(1900 * forca * Math.max(.45, qtd)), g = this.geo = new T.InstancedBufferGeometry(), r = sorteio(21), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aR', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.u = { uTempo: comum.uTempo, uOlho: { value: new T.Vector3() }, uVel: { value: new T.Vector3() }, uVento: comum.uVento, uClaro: { value: noite ? .1 : .82 }, ...FAROL };
    this.mat = new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 aR; ${GLSL_FAROL} uniform float uTempo, uClaro; uniform vec3 uOlho, uVel; uniform vec2 uVento; varying float vA; varying vec2 vU; varying vec3 vLuz; void main(){ vec3 cx = vec3(30., 17., 30.), v = vec3(uVento.x * .55, -1. - .7 * aR.w, uVento.y * .55); vec3 p = mod(aR.xyz * cx + v * uTempo + vec3(sin(uTempo * (.7 + aR.w) + aR.x * 40.), 0., cos(uTempo * (.6 + aR.y) + aR.z * 40.)) * .35 - uOlho, cx) - cx * .5 + uOlho; vec4 q = viewMatrix * vec4(p, 1.); float z = max(.3, -q.z), r = .011 + .014 * aR.w * aR.w; vec2 a = (mat3(viewMatrix) * ((v - uVel) * .006)).xy, d = length(a) > .0005 ? normalize(a) : vec2(0., 1.); vec2 k = position.x * vec2(-d.y, d.x) * r + position.y * (d * r + a); q.xy += k; vU = position.xy; vA = smoothstep(.6, 2., z) * (1. - smoothstep(11., 15., z)); vLuz = vec3(.9, .94, 1.) * uClaro + uFarC * farol(p) * .5; gl_Position = projectionMatrix * q; }`, fragmentShader: `varying float vA; varying vec2 vU; varying vec3 vLuz; void main(){ gl_FragColor = vec4(vLuz, vA * .8 * smoothstep(1., .25, length(vU))); }` });
    this.malha = new T.Mesh(g, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 960; this.malha.layers.set(1); this.antes = new T.Vector3();
  }
}
Neve.prototype.avancar = Chuva.prototype.avancar; Neve.prototype.liberar = Chuva.prototype.liberar;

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
