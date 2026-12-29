/* Partículas: criarParticulas para o que nasce num ponto (faísca, fogo, fumaça, confete) e criarCampo para o que enche o ar (chuva, neve, poeira, velocidade).
   Uma chamada de desenho por tipo; quem anda é o shader, não o processador.
   O tempo é o da cena (motor.tempo): pausa congela tudo e a gravação em vídeo sai sempre igual. */
import * as THREE from 'three';
import { sorteio } from './motor.js';

/* tipo: 'luz' (soma, acende o brilho), 'fumaca' (macia, cobre o fundo) ou 'confete' (papel que gira)
   quantas: máximo vivo ao mesmo tempo; passou disso, a mais velha some */
export function criarParticulas(motor, { tipo = 'luz', quantas = 600, gravidade = tipo === 'fumaca' ? .6 : -9.8, arrasto = tipo === 'confete' ? 2.4 : .6, vento = [0, 0, 0], brilho = 4, semente = 9 } = {}) {
  const S = sorteio(semente), g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); g.instanceCount = quantas;
  const novo = nome => { const a = new THREE.InstancedBufferAttribute(new Float32Array(quantas * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, a); return a; };
  const A = novo('aNasce'), B = novo('aVai'), C = novo('aCor'), D = novo('aTam'); A.array.fill(-1e6); // aNasce.w = hora em que nasceu
  const U = { uAgora: { value: 0 }, uGrav: { value: gravidade }, uArrasto: { value: Math.max(.001, arrasto) }, uVento: { value: new THREE.Vector3(...vento) } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: tipo === 'confete', blending: tipo === 'luz' ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aNasce, aVai, aCor, aTam; uniform float uAgora, uGrav, uArrasto; uniform vec3 uVento; varying vec2 v; varying vec4 vCor; varying float vK;
      void main() {
        float t = uAgora - aNasce.w, k = t / aVai.w; v = uv; vK = k; vCor = aCor;
        if (k < 0. || k > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
        float f = (1. - exp(-uArrasto * t)) / uArrasto; // quanto já andou, com o ar freando
        vec3 p = aNasce.xyz + (aVai.xyz - uVento) * f + uVento * t + vec3(0., uGrav, 0.) * (t - f) / uArrasto;
        float lado = mix(aTam.x, aTam.y, k), g = aTam.z * 6.2832 + aTam.w * t; vec2 q = position.xy * lado; q = mat2(cos(g), -sin(g), sin(g), cos(g)) * q;
        ${tipo === 'confete' ? 'float d = cos(t * (4. + aTam.z * 9.) + aTam.z * 40.); q.x *= d; vCor.rgb *= .62 + .38 * abs(d); p.x += sin(t * 2.3 + aTam.z * 20.) * .06;' : ''}
        gl_Position = projectionMatrix * (viewMatrix * vec4(p, 1.) + vec4(q, 0., 0.));
      }`,
    fragmentShader: `varying vec2 v; varying vec4 vCor; varying float vK;
      void main() {
        float r = length(v - .5) * 2., a = ${tipo === 'confete' ? 'smoothstep(1., .92, vK)' : tipo === 'fumaca' ? 'smoothstep(1., .1, r) * smoothstep(0., .12, vK) * (1. - vK) * vCor.a' : 'exp(-r * r * 5.) * smoothstep(1., .7, r) * (1. - vK * vK)'};
        if (a < .004) discard; gl_FragColor = vec4(vCor.rgb * ${tipo === 'luz' ? brilho.toFixed(2) : '1.'}, a);
      }`,
  });
  const malha = new THREE.Mesh(g, mat); malha.frustumCulled = false; malha.renderOrder = 5; malha.onBeforeRender = () => { U.uAgora.value = motor.tempo; }; motor.scene.add(malha);
  const cor = new THREE.Color(); let i = 0;
  /* em = [x, y, z] ou Vector3; raio = espalha o nascimento; vel = [x, y, z] comum a todas; forca = [min, max] para todos os lados
     tamanho = [começo, fim] em metros; vida = [min, max] em segundos; cores = lista para sortear; opaco só vale para fumaça */
  function soltar({ em = [0, 0, 0], n = 20, raio = 0, vel = [0, 0, 0], forca = [1, 4], tamanho = [.12, .02], vida = [.4, 1], cores = ['#ffb35c'], opaco = .5, giro = 3 } = {}) {
    const [x, y, z] = em.isVector3 ? em.toArray() : em, de = i;
    for (let k = 0; k < n; k++, i = (i + 1) % quantas) {
      const u = S(-1, 1), a = S(0, 6.2832), s = Math.sqrt(1 - u * u), dx = s * Math.cos(a), dz = s * Math.sin(a), f = S(...forca), r = raio * Math.cbrt(S()), e = S(.7, 1.3); cor.set(cores[Math.floor(S() * cores.length)]);
      A.array.set([x + dx * r, y + u * r, z + dz * r, motor.tempo], i * 4); B.array.set([vel[0] + dx * f, vel[1] + u * f, vel[2] + dz * f, S(...vida)], i * 4); C.array.set([cor.r, cor.g, cor.b, opaco], i * 4); D.array.set([tamanho[0] * e, tamanho[1] * e, S(), S(-giro, giro)], i * 4);
    }
    for (const a of [A, B, C, D]) { if (de + n <= quantas) a.addUpdateRange(de * 4, n * 4); else a.clearUpdateRanges(), a.addUpdateRange(0, quantas * 4); a.needsUpdate = true; }
  }
  return { malha, soltar, uniforms: U, limpar() { A.array.fill(-1e6); A.clearUpdateRanges(); A.needsUpdate = true; } };
}

/* Campo sem fim em volta da câmera: chuva, neve, poeira no ar, riscos de velocidade. Nada nasce nem morre: quem sai por um lado da caixa entra pelo outro.
   velocidade em m/s (mude campo.velocidade quando quiser); risco = segundos de rastro (0 = bolinha); balanca = vai e vem da neve, em metros; soma = acende (faísca, estrela) */
export function criarCampo(motor, { quantas = 600, caixa = [40, 24, 40], velocidade = [0, -9, 0], tamanho = .03, risco = .05, cor = '#cfe0e6', opaco = .5, balanca = 0, soma = false, semente = 4 } = {}) {
  const S = sorteio(semente), g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); g.instanceCount = quantas;
  g.setAttribute('aOnde', new THREE.InstancedBufferAttribute(Float32Array.from({ length: quantas * 4 }, () => S()), 4));
  const vel = new THREE.Vector3(...velocidade), anda = new THREE.Vector3(), tela = new THREE.Vector2();
  const U = { uCaixa: { value: new THREE.Vector3(...caixa) }, uAnda: { value: anda }, uVel: { value: vel }, uTam: { value: tamanho }, uRisco: { value: risco }, uBal: { value: balanca }, uTempo: { value: 0 }, uAlto: { value: 720 }, uCor: { value: new THREE.Color(cor) }, uOpaco: { value: opaco } };
  const malha = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: soma ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute vec4 aOnde; uniform vec3 uCaixa, uAnda, uVel; uniform float uTam, uRisco, uBal, uTempo, uAlto; varying vec2 v; varying float vA;
      void main() {
        v = uv; vec3 p = aOnde.xyz * uCaixa + uAnda; p.xz += uBal * vec2(sin(uTempo * 1.1 + aOnde.w * 40.), cos(uTempo * .9 + aOnde.w * 30.));
        vec3 r = mod(p - cameraPosition + uCaixa * .5, uCaixa) - uCaixa * .5, a = (viewMatrix * vec4(cameraPosition + r, 1.)).xyz, b = a - (viewMatrix * vec4(uVel * uRisco, 0.)).xyz;
        if (a.z > -.25 || b.z > -.25) { gl_Position = vec4(2., 2., 2., 1.); return; }
        vec2 d = a.xy / -a.z - b.xy / -b.z; float l = length(d); d = l > 1e-5 ? d / l : vec2(0., 1.);
        vec3 c = mix(b, a, uv.y); float w = uTam * (.6 + .8 * aOnde.w), px = 2. * -c.z / (projectionMatrix[1][1] * uAlto), W = max(w, px * 1.3); // nunca mais fino que um pixel: senão pisca
        c.xy += vec2(d.y, -d.x) * (uv.x - .5) * W + d * (uv.y - .5) * W; gl_Position = projectionMatrix * vec4(c, 1.);
        vec3 q = abs(r) / (uCaixa * .5); vA = (1. - smoothstep(.65, 1., max(q.x, max(q.y, q.z)))) * smoothstep(.5, 3., -a.z) * w / W;
      }`,
    fragmentShader: `uniform vec3 uCor; uniform float uOpaco, uRisco; varying vec2 v; varying float vA;
      void main() { float a = uRisco > 0. ? smoothstep(1., .1, abs(v.x - .5) * 2.) * smoothstep(0., .5, v.y) * smoothstep(1., .9, v.y) : smoothstep(1., .3, length(v - .5) * 2.); gl_FragColor = vec4(uCor, a * vA * uOpaco); }`,
  }));
  malha.frustumCulled = false; malha.renderOrder = 4; motor.ao('passo', dt => { anda.addScaledVector(vel, dt); for (const k of ['x', 'y', 'z']) anda[k] %= U.uCaixa.value[k]; }); // no passo, não no desenho: vídeo gravado em partes emenda sem pulo
  malha.onBeforeRender = r => { U.uTempo.value = motor.tempo; U.uAlto.value = r.getDrawingBufferSize(tela).y; };
  motor.scene.add(malha); return { malha, uniforms: U, velocidade: vel };
}
