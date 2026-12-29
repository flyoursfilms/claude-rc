/* Céu por hora do dia: cúpula, sol com sombra, luz ambiente tirada do próprio céu e névoa na cor do horizonte.
   As quatro coisas saem da mesma paleta; é isso que faz objeto e fundo parecerem do mesmo lugar. */
import * as THREE from 'three';
import { COMUNS } from './materiais.js';

/* hora, zênite, horizonte, chão, cor do sol, força do sol, luz ambiente, exposição */
const HORAS = [
  [0, '#050a1c', '#101a33', '#07090f', '#8fb0ff', .55, .9, 1.5],
  [5, '#0c1738', '#3b3a5c', '#0d0f17', '#8fb0ff', .5, .9, 1.4],
  [6, '#3a5a94', '#f0a274', '#2b2a2e', '#ff9d5c', 2.2, .9, 1.1],
  [7.5, '#3f7cc4', '#e9d3b4', '#4b4a40', '#ffd9a8', 3.6, .95, 1],
  [12, '#2a6cc0', '#bcd9ee', '#5a5a4c', '#fff4e2', 4.4, 1, .92],
  [16, '#2f6fbd', '#d9d6c4', '#57523f', '#ffe3b4', 4, 1, .96],
  [17.4, '#3d64a4', '#f3b27c', '#4a3a30', '#ffb068', 3.3, .95, 1.04],
  [18.2, '#2c3f7a', '#e8805a', '#2a2228', '#ff7a45', 1.7, .95, 1.2],
  [19, '#121c42', '#5d4468', '#12121b', '#9db4ff', .5, .9, 1.4],
  [24, '#050a1c', '#101a33', '#07090f', '#8fb0ff', .55, .9, 1.5],
];
const FRAG = `
varying vec3 vDir; uniform vec3 uZen, uHor, uChao, uSol, uCor; uniform float uDisco, uNuvem, uTempo, uNoite, uFoto;
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n1(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float f5(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n1(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
void main() {
  vec3 r = normalize(vDir); float h = max(r.y, 0.), s = max(dot(r, uSol), 0.);
  vec3 c = mix(uHor, uZen, 1. - pow(1. - h, 3.2));
  c += uCor * (pow(s, 5.) * .1 + pow(s, 40.) * .22 + pow(s, 400.) * .5);
  if (uNoite > 0. && r.y > 0.) { vec2 g = r.xz / (r.y + .35) * 70.; float e = h1(floor(g)); vec2 q = fract(g) - .5;
    c += uNoite * step(.985, e) * smoothstep(.22, 0., length(q)) * (.5 + .5 * sin(uTempo * 2. + e * 900.)) * 1.4 * smoothstep(0., .25, r.y); }
  if (uNuvem > 0. && r.y > .01) {
    vec2 p = r.xz / (r.y + .14) * 1.15 + uTempo * .004; float d = f5(p + f5(p * .7) * .6);
    float k = smoothstep(1. - uNuvem * .72, 1.12 - uNuvem * .42, d) * smoothstep(.02, .22, r.y);
    float luz = clamp(.62 + (d - f5(p + uSol.xz * .22)) * 2.6, 0., 1.);
    vec3 nv = mix(mix(uHor, uZen, .45) * .82, uHor * .55 + uCor * .2 + .06 * (1. - uNoite), luz) + uCor * pow(s, 8.) * .22;
    c = mix(c, nv, k * .92); }
  // embaixo do horizonte: na tela é névoa (o mundo acaba e ninguém vê a borda); na foto da luz ambiente é chão escuro
  c = mix(c, mix(uHor * .92, uChao, uFoto), smoothstep(.0, -.09, r.y));
  c += uDisco * uCor * smoothstep(.99945, .9997, s) * 9.;
  // luz ambiente: menos azul que o céu visto (nuvem, poeira e chão devolvem luz neutra) e um rebote quente vindo de baixo; sem isto a sombra sai azul-tinta
  if (uFoto > 0.) { c = mix(vec3(dot(c, vec3(.3, .52, .18))), c, .42) + uCor * smoothstep(.05, -.5, r.y) * .1; }
  gl_FragColor = vec4(c, 1.);
}`;

export function criarCeu(motor, { hora = 16, nuvens = .45, nevoa = .0016, sombra = 'cena', raioSombra = 30, SunLight = THREE.SunLight } = {}) {
  const { renderer, scene, camera } = motor, U = {
    uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uChao: { value: new THREE.Color() }, uSol: COMUNS.uSol, uCor: { value: new THREE.Color() },
    uDisco: { value: 1 }, uNuvem: { value: nuvens }, uTempo: COMUNS.uTempo, uNoite: { value: 0 }, uFoto: { value: 0 },
  };
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false, fragmentShader: FRAG,
    // sempre no fundo da profundidade: só pinta os pixels que nenhum objeto cobriu
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.); gl_Position = p.xyww; }',
  }));
  cupula.frustumCulled = false; cupula.renderOrder = 999; scene.add(cupula);

  /* 'cena' = mundo aberto (duas cascatas que seguem a câmera); 'palco' = cena pequena (uma caixa em volta do alvo) */
  const aberta = sombra === 'cena';
  const sol = aberta ? new SunLight('#fff', 1) : new THREE.DirectionalLight('#fff', 1);
  sol.castShadow = true; sol.shadow.bias = -.0004; sol.shadow.normalBias = .12; sol.shadow.radius = 2.2;
  scene.add(sol); if (!aberta) scene.add(sol.target);
  const fonte = new THREE.PMREMGenerator(renderer), cenaCeu = new THREE.Scene(); let alvoAmbiente = null;
  scene.fog = new THREE.FogExp2('#fff', nevoa);

  const ceu = { sol, cupula, uniforms: U, hora, ajusteExposicao: 1, exposicao: 1, noite: 0, mudar, qualidade };
  const c1 = new THREE.Color(), dir = new THREE.Vector3();
  function mudar(h = ceu.hora) {
    ceu.hora = h = ((h % 24) + 24) % 24;
    let i = 0; while (HORAS[i + 1][0] <= h) i++;
    const A = HORAS[i], B = HORAS[i + 1], t = (h - A[0]) / (B[0] - A[0]);
    const cor = (k, alvo) => alvo.set(A[k]).lerp(c1.set(B[k]), t), num = k => A[k] + (B[k] - A[k]) * t;
    cor(1, U.uZen.value); cor(2, U.uHor.value); cor(3, U.uChao.value); cor(4, sol.color); sol.intensity = num(5);
    ceu.noite = U.uNoite.value = THREE.MathUtils.clamp(h < 12 ? (6 - h) / 1.2 : (h - 18.1) / 1.1, 0, 1);
    // No Brasil o sol passa pelo norte (-z): nasce no leste (+x) e se põe no oeste. À noite a luz é a da lua.
    const a = (h - 6) / 12 * Math.PI, dia = h > 5.6 && h < 18.6;
    if (dia) dir.set(Math.cos(a), Math.max(Math.sin(a), .07) * 1.05, -.42 * Math.sin(a) - .18); else dir.set(-.45, .62, -.5);
    COMUNS.uSol.value.copy(dir.normalize());
    U.uCor.value.copy(sol.color).multiplyScalar(dia ? Math.min(1.6, sol.intensity * .5) : .12); COMUNS.uCorSol.value.copy(U.uCor.value);
    scene.fog.color.copy(U.uHor.value).lerp(U.uZen.value, .12);
    // a luz ambiente é uma foto do céu, sem o disco (o disco já é a luz direta)
    U.uDisco.value = 0; U.uFoto.value = 1; cenaCeu.add(cupula); const novo = fonte.fromScene(cenaCeu, 0, .1, 100, { size: 128 }); scene.add(cupula); U.uDisco.value = dia ? 1 : .25; U.uFoto.value = 0;
    alvoAmbiente?.dispose(); alvoAmbiente = novo; scene.environment = novo.texture; scene.environmentIntensity = num(6);
    ceu.exposicao = num(7) * ceu.ajusteExposicao;
    if (aberta) sol.position.copy(dir); else sol.position.copy(sol.target.position).addScaledVector(dir, raioSombra * 3);
  }
  function qualidade(q) {
    const s = sol.shadow; s.mapSize.set(q.sombra, q.sombra);
    if (aberta) s.camera.far = raioSombra * 8 * q.alcanceSombra;
    else { Object.assign(s.camera, { left: -raioSombra, right: raioSombra, top: raioSombra, bottom: -raioSombra, near: .5, far: raioSombra * 6 }); s.camera.updateProjectionMatrix(); s.normalBias = raioSombra * 2 / q.sombra * 1.8; } // folga de quase 2 pixels da sombra: menos risca o objeto, mais descola a sombra dele
    s.map?.dispose(); s.map = null; s.needsUpdate = true;
  }
  motor.ao('nivel', qualidade); motor.ao('restaurar', () => { alvoAmbiente = null; mudar(); });
  qualidade(motor.q); mudar(hora);
  return ceu;
}
