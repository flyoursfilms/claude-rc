/* Espaço: nebulosa e estrelas em volta, sol com sombra e luz ambiente tirada da própria nebulosa. Também faz planeta com atmosfera e anel.
   A nebulosa é pintada uma vez num cubo; por quadro só se lê o cubo e se pontilham as estrelas. */
import * as THREE from 'three';
import { COMUNS } from './materiais.js';

const RUIDO3 = `
float h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y), mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + e.yyy), f.x), f.y), f.z); }
float f3(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n3(p); p = p * 2.03 + 7.7; a *= .5; } return s; }`;

/* cores: [vazio, nuvem, brilho]; sol = direção de onde vem a luz; nebulosa = 0 a 1, quanto cobre */
export function criarEspaco(motor, { cores = ['#05070f', '#4a2a4e', '#e0703a'], sol = [-.55, .4, -.75], corSol = '#fff0dc', forca = 3.6, ambiente = 1, nebulosa = .55, estrelas = 1, semente = 1, raioSombra = 12, resolucao = 512 } = {}) {
  const { scene, renderer } = motor, dir = new THREE.Vector3(...sol).normalize(), U = { uA: { value: new THREE.Color(cores[0]) }, uB: { value: new THREE.Color(cores[1]) }, uC: { value: new THREE.Color(cores[2]) }, uSol: { value: dir }, uCorSol: { value: new THREE.Color(corSol) }, uCobre: { value: nebulosa }, uSem: { value: semente * 13.7 } };
  const pinta = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 d; uniform vec3 uA, uB, uC, uSol, uCorSol; uniform float uCobre, uSem;${RUIDO3}
    void main() { vec3 r = normalize(d), p = r * 1.7 + uSem; p += (vec3(f3(p + 3.1), f3(p + 9.2), f3(p + 5.7)) - .5) * 1.5; // dobra o ruído sobre ele mesmo: vira filamento
      float n = f3(p * 1.3), k = smoothstep(.78 - uCobre * .5, 1.02 - uCobre * .42, n), s = max(dot(r, uSol), 0.), veio = pow(1. - abs(f3(p * 2.4 + 4.) * 2. - 1.), 5.);
      vec3 c = uA + uB * k * .55; c += uC * k * k * (.12 + .75 * pow(s, 3.)) + uC * veio * k * .35; c *= 1. - .75 * smoothstep(.5, .75, f3(p * 1.9 + 20.)) * k; // faixas escuras de poeira
      gl_FragColor = vec4(c + uCorSol * (pow(s, 60.) * .25 + pow(s, 9.) * .06), 1.); }` }));
  const alvo = new THREE.WebGLCubeRenderTarget(resolucao, { type: THREE.HalfFloatType }), cuboCam = new THREE.CubeCamera(.1, 10, alvo), palco = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(renderer); palco.add(pinta); let luz = null;
  const V = { uCubo: { value: alvo.texture }, uSol: U.uSol, uCorSol: U.uCorSol, uEst: { value: estrelas }, uTempo: COMUNS.uTempo };
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({ uniforms: V, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: `varying vec3 d; uniform samplerCube uCubo; uniform vec3 uSol, uCorSol; uniform float uEst, uTempo;${RUIDO3}
    vec3 ponto(vec3 r, float esc, float raro, float t) { vec3 p = r * esc, i = floor(p), f = fract(p) - .5; float h = h3(i); vec3 o = (vec3(h3(i + 3.3), h3(i + 6.1), h3(i + 9.7)) - .5) * .5; return mix(vec3(1., .82, .66), vec3(.72, .84, 1.), h3(i + 1.7)) * step(raro, h) * smoothstep(t, 0., length(f - o)) * (.35 + 1.6 * pow(h3(i + 5.), 6.)); }
    void main() { vec3 r = normalize(d), c = textureCube(uCubo, vec3(-r.x, r.yz)).rgb; float s = max(dot(r, uSol), 0.);
      c += uEst * (ponto(r, 130., .94, .17) * .9 + ponto(r, 48., .965, .075) * 2.4) * (1. - .5 * smoothstep(.1, .6, c.r));
      gl_FragColor = vec4(c + uCorSol * (smoothstep(.9994, .99975, s) * 14. + pow(s, 900.) * 1.2 + pow(s, 160.) * .3), 1.); }` }));
  cupula.frustumCulled = false; cupula.renderOrder = 999; scene.add(cupula); COMUNS.uSol.value.copy(dir);
  const fotografar = () => { cuboCam.update(renderer, palco); luz?.dispose(); luz = pmrem.fromCubemap(alvo.texture); scene.environment = luz.texture; scene.environmentIntensity = ambiente; }; fotografar(); motor.ao('restaurar', () => { luz = null; fotografar(); });
  const l = new THREE.DirectionalLight(corSol, forca); l.position.copy(dir).multiplyScalar(raioSombra * 3); l.castShadow = true; l.shadow.bias = -.0004; l.shadow.radius = 2; scene.add(l, l.target);
  const qualidade = q => { const s = l.shadow; s.mapSize.set(q.sombra, q.sombra); Object.assign(s.camera, { left: -raioSombra, right: raioSombra, top: raioSombra, bottom: -raioSombra, near: .5, far: raioSombra * 6 }); s.camera.updateProjectionMatrix(); s.normalBias = raioSombra * 2 / q.sombra * 1.8; s.map?.dispose(); s.map = null; s.needsUpdate = true; }; motor.ao('nivel', qualidade); qualidade(motor.q);
  return { sol: l, direcao: dir, cupula, uniforms: U, fotografar };
}

/* Planeta: faixas de gás ou manchas de rocha, noite do lado oposto ao sol, atmosfera na borda e anel opcional ([raio de dentro, de fora] em raios do planeta). */
export function criarPlaneta({ raio = 100, cores = ['#d9a066', '#8a4b3a', '#f2dcb0'], faixas = 9, atmosfera = '#ffb37a', anel = null, corAnel = '#d8b48a', direcao = new THREE.Vector3(-.55, .4, -.75), semente = 2 } = {}) {
  const g = new THREE.Group(), sol = { value: direcao.clone().normalize() }, V = 'varying vec3 o, m, n; void main() { o = position; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); m = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
  g.add(new THREE.Mesh(new THREE.SphereGeometry(raio, 96, 64), new THREE.ShaderMaterial({ uniforms: { uA: { value: new THREE.Color(cores[0]) }, uB: { value: new THREE.Color(cores[1]) }, uC: { value: new THREE.Color(cores[2]) }, uAt: { value: new THREE.Color(atmosfera) }, uSol: sol }, vertexShader: V, fragmentShader: `varying vec3 o, m, n; uniform vec3 uA, uB, uC, uAt, uSol;${RUIDO3}
    void main() { vec3 p = o / ${raio.toFixed(1)}, N = normalize(n), v = normalize(cameraPosition - m); float t = f3(p * vec3(3.2, 9., 3.2) + ${semente.toFixed(1)}), y = ${faixas ? `p.y * ${faixas.toFixed(1)} + (t - .5) * 1.6` : 't * 5.'}, a = n3(vec3(y * 1.3, ${semente.toFixed(1)}, y * .4)), b = smoothstep(.45, .75, n3(vec3(y * 2.9 + 8., 2., 5.)));
      vec3 c = mix(mix(uB, uA, smoothstep(.25, .75, a)), uC, b * .7) * (.8 + .4 * t); float l = dot(N, uSol), luz = smoothstep(-.12, .55, l), borda = pow(1. - max(dot(N, v), 0.), 3.);
      gl_FragColor = vec4(c * (luz * 1.25 + .012) + uAt * borda * smoothstep(-.25, .5, l) * .9, 1.); }` })));
  if (anel) { const [a, b] = anel, r = new THREE.Mesh(new THREE.RingGeometry(raio * a, raio * b, 160, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { uCor: { value: new THREE.Color(corAnel) }, uSol: sol, uCentro: { value: g.position } }, vertexShader: V, fragmentShader: `varying vec3 o, m, n; uniform vec3 uCor, uSol, uCentro;${RUIDO3}
    void main() { float r = length(o.xz) / ${raio.toFixed(1)}, k = (r - ${a.toFixed(3)}) / ${(b - a).toFixed(3)}, f = n3(vec3(r * 42., 1., 3.)) * .6 + n3(vec3(r * 130., 7., 2.)) * .4; vec3 q = m - uCentro; float ao = dot(q, uSol), d = length(q - uSol * ao);
      float s = ao < 0. ? smoothstep(${(raio * .96).toFixed(1)}, ${(raio * 1.04).toFixed(1)}, d) : 1.; gl_FragColor = vec4(uCor * (.35 + .9 * f) * (.06 + .94 * s), smoothstep(0., .04, k) * smoothstep(1., .93, k) * smoothstep(.18, .5, f) * .9); }` })); r.renderOrder = 1; g.add(r); } // a sombra do planeta corta o anel
  return g;
}
