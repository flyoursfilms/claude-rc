/* Abertura de Reel, 5 s: o nome em ferro escuro sobre dois degraus; o fogo passa por ele e as letras acendem no limão da marca. Tudo depende só de t. */
import * as THREE from 'three';
import { criarMotor, limitar, sorteio } from './pecas/motor.js';
import { Acabamento } from './pecas/efeitos.js';
import { criarEstudio } from './pecas/estudio.js';
import { criarParticulas, criarCampo } from './pecas/particulas.js';
import { letras, caixa, amassar } from './pecas/geometria.js';
import { acabamento, vestir, COMUNS } from './pecas/materiais.js';
import { criarSom } from './pecas/som.js';
import { fonte } from './fonte.js';

const DURACAO = 5, OLIVA = '#3a4326', LIMAO = '#ddff00', motor = criarMotor({ tela: document.getElementById('tela'), fov: 24, horizontalMinimo: 21, perto: 1, longe: 60, chave: 'abertura', passo, quadro });
const { scene, camera, renderer } = motor, { lerp } = THREE.MathUtils, S = sorteio(21);
const entre = (t, a, b) => limitar((t - a) / (b - a), 0, 1), solta = k => 1 - (1 - k) ** 3, mole = k => k * k * (3 - 2 * k);
/* o fogo anda da esquerda para a direita: primeiro "O Baiano", depois "Cristão" */
const FOGO = [[.3, 1.35], [1.05, 2.05]], BATE = 2.05, X0 = -2.1, X1 = 2.3, frente = (l, t) => lerp(X0, X1, entre(t, ...FOGO[l]) ** .85), uFrente = { value: new THREE.Vector2(X0, X0) }, uCalor = { value: 1 }, uBrilho = { value: -9 };
const ALTO = [.88, 0], FUNDO = [-.72, 0]; let estudio, acabar, chama, facho, faisca, fumaca, campo, tm, solto = [0, 0], poeira = 0, bateu = false, largura = 1; const som = criarSom({ volume: .7 }); const nome = new THREE.Group();

function montar() {
  const ate = `(vMundo.y > ${(ALTO[0] - .06).toFixed(2)} ? uFrente.x : uFrente.y)`, queima = `
    float _q = ${ate} - vMundo.x + (_m(vMundo * vec3(2.6, 3.4, 2.6)) - .5) * .95, _ja = smoothstep(-.02, .1, _q), _p = max(_q, 0.);
    diffuseColor.rgb = mix(vec3(.035, .037, .027), diffuseColor.rgb, _ja);
    totalEmissiveRadiance += vec3(9., 4.2, 1.1) * exp(-pow(_q / .055, 2.)) + vec3(3.4, .75, .08) * _ja * exp(-_p * 3.4) * (.45 + 1.1 * _m(vMundo * 8.)) + vec3(.9, .13, .01) * (1. - _ja) * exp(min(_q, 0.) * 3.2);
    totalEmissiveRadiance += diffuseColor.rgb * _ja * (1. - exp(-_p * 2.6)) * (LUZ + .9 * exp(-pow((vMundo.x + vMundo.y * .45 - uBrilho) / .17, 2.)));`;
  const rosto = vestir(acabamento.pintura(LIMAO, { roughness: .5, clearcoatRoughness: .18 }), { uniforms: { uFrente, uBrilho }, fragmento: queima.replace('LUZ', '.42'), nome: 'rosto' }), lado = vestir(acabamento.plastico('#8fa30a', { roughness: .5 }), { uniforms: { uFrente, uBrilho }, fragmento: queima.replace('LUZ', '.06'), nome: 'lado' });
  const base = Math.max(...['O Baiano', 'Cristão'].map(p => letras(fonte, p, { espaco: -.014 }).largura)), altura = 3.36 / base;
  ['O Baiano', 'Cristão'].forEach((p, l) => {
    const w = letras(fonte, p, { altura, espessura: .36, chanfro: .02, curvas: 14, espaco: -.014 * altura }); if (l) largura = w.largura;
    w.letras.forEach(q => { const m = new THREE.Mesh(q.geometria, [rosto, lado]); m.position.set(q.x + w.largura / 2 - 1.68, ALTO[l] + .012, FUNDO[l]); m.castShadow = m.receiveShadow = true; nome.add(m); });
  });
  tm = new THREE.Mesh(letras(fonte, '™', { altura: altura * .62, espessura: .12, chanfro: .008 }).letras[0].geometria, [acabamento.luz(LIMAO, .8), lado]); tm.position.set(largura - 1.68 + .27, altura * .5, .02); nome.add(tm); scene.add(nome);
  /* dois degraus de pedra e o chão de terra */
  const pedra = vestir(new THREE.MeshStandardMaterial({ color: '#4a4c36', roughness: .93 }), { altura: '_m(vMundo * 2.1) * .07 + _m(vMundo * 11.) * .012', fragmento: 'diffuseColor.rgb *= .62 + .7 * _m(vMundo * 1.3);' });
  for (const [w, h, d, x, y, z] of [[14, .88, 3.4, 0, .44, -2.08], [14, .8, 1.4, 0, -.4, -.05]]) { const m = new THREE.Mesh(caixa(w, h, d, .05), pedra); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); }
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 20).rotateX(-Math.PI / 2), pedra); chao.position.set(0, -.78, 6); chao.receiveShadow = true; scene.add(chao);
  /* brasas espalhadas no pé do degrau */
  const brasa = vestir(new THREE.MeshStandardMaterial({ color: '#17140f', roughness: .95 }), { uniforms: { uCalor }, fragmento: 'float _b = smoothstep(.47, .74, _m(vMundo * 7. + vec3(0., -uTempo * .22, uTempo * .1))); totalEmissiveRadiance += mix(vec3(.9, .11, .004), vec3(2.3, .82, .08), _b * _b) * _b * uCalor;', nome: 'brasa' });
  const n = 620, B = new THREE.InstancedMesh(amassar(.1, 1, .3, 3, .9), brasa, n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const u = S(), z = .75 + u * u * 4.6, k = S(.45, 1.35) * (1 - u * .35); d.position.set(S(-3.6, 3.6), -.74 + k * .05 + (1 - u) * S(0, .2), z); d.rotation.set(S(0, 6), S(0, 6), S(0, 6)); d.scale.set(k * S(.8, 1.5), k * .75, k); d.updateMatrix(); B.setMatrixAt(i, d.matrix); }
  B.castShadow = true; B.receiveShadow = true; scene.add(B);
  chama = [-1.5, 1.3].map((x, i) => { const l = new THREE.PointLight('#ff7a24', 0, 9, 1.7); l.position.set(x, -.25, 2 + i * .3); scene.add(l); return l; });
  /* a luz do alto: um facho atrás do nome, que abre na batida */
  facho = new THREE.Mesh(new THREE.PlaneGeometry(7, 9), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, uTempo: COMUNS.uTempo }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 v; uniform float k, uTempo; void main() { float x = (v.x - .5) / mix(.3, .07, v.y), r = .82 + .18 * sin(x * 7. + uTempo * .5) * sin(x * 3.1 - uTempo * .3); gl_FragColor = vec4(vec3(1., .95, .4) * exp(-x * x * 1.7) * smoothstep(0., .3, v.y) * (.4 + .6 * v.y) * r * k, 1.); }' })); facho.position.set(0, 5.1, -1.1); facho.renderOrder = 2; scene.add(facho);
}

function passo(dt) {
  if (!faisca) return; const t = motor.tempo;
  for (const l of [0, 1]) { // faíscas nascem na borda do fogo
    const k = entre(t, ...FOGO[l]); if (k <= 0 || k >= 1) continue; solto[l] += dt * 330; const n = Math.floor(solto[l]); solto[l] -= n;
    if (n) faisca.soltar({ em: [frente(l, t), ALTO[l] + S(.05, .75), FUNDO[l] + .3], n, raio: .1, vel: [-.5, .7, .5], forca: [.1, .9], tamanho: [.035, .008], vida: [.5, 1.5], cores: ['#ffd27a', '#ff9a35', '#ff6a1c'] });
  }
  poeira += dt * (34 + 30 * entre(t, 2, 3)); const n = Math.floor(poeira); poeira -= n; for (let i = 0; i < n; i++) faisca.soltar({ em: [S(-2.6, 2.6), -.6, S(1, 2.4)], n: 1, vel: [0, .55, -.1], forca: [.05, .3], tamanho: [.026, .008], vida: [1.4, 3.2], cores: ['#ffb35c', '#ff7a24'] });
  if (S() < dt * 13) som.estalo({ grave: 6500, dura: .02 + S() * .03, forca: .12 + S() * .3 }); // a brasa estala
  if (S() < dt * 9) fumaca.soltar({ em: [S(-2.4, 2.4), -.5, S(1, 2)], n: 1, vel: [0, .3, -.1], forca: [.02, .1], tamanho: [.5, 2.1], vida: [2, 3.4], cores: ['#6b4a24'], opaco: .1, giro: .4 });
  if (!bateu && t >= BATE) { bateu = true; som.estalo({ grave: 420, dura: 1.3, forca: 1.6 }); som.nota(58, { dura: 1.5, forca: .8, desliza: .75 }); [146.83, 220, 293.66, 369.99, 587.33].forEach((f, i) => som.nota(f, { dura: 2.9 - i * .2, forca: .13, atraso: i * .035 })); for (let i = 0; i < 26; i++) faisca.soltar({ em: [S(-1.7, 1.7), S(0, 1) > .5 ? .06 : 1.08, .25], n: 7, raio: .08, vel: [0, 1.5, .8], forca: [.4, 2], tamanho: [.045, .008], vida: [.5, 1.7], cores: ['#fff0b0', '#ffd27a', '#ff9a35'] }); }
}
function quadro() {
  if (!acabar) return; const t = motor.tempo, treme = Math.max(0, t - BATE), bate = treme > 0 ? Math.exp(-treme * 6) : 0, fogo = .82 + .12 * Math.sin(t * 11.3) + .08 * Math.sin(t * 23.7 + 1);
  COMUNS.uTempo.value = t; uFrente.value.set(frente(0, t) + (t > FOGO[0][1] ? (t - FOGO[0][1]) * 1.6 : 0), frente(1, t) + (t > FOGO[1][1] ? (t - FOGO[1][1]) * 1.6 : 0)); // depois de passar, a brasa das letras vai esfriando
  uBrilho.value = lerp(-2.6, 3.4, mole(entre(t, 3.1, 4.3))); // um brilho corre pelo nome no fim
  const aceso = solta(entre(t, BATE - .1, BATE + .5)); uCalor.value = .75 + .3 * fogo + bate; chama.forEach((l, i) => { l.intensity = (10 + 3 * i) * fogo * (1 + bate * 1.4) * (1 - .74 * aceso); });
  campo.uniforms.uOpaco.value = .75 * aceso; facho.material.uniforms.k.value = .36 * aceso + .35 * bate; scene.environmentIntensity = .34 + .36 * aceso; estudio.sol.intensity = .7 + 2.1 * aceso; estudio.uFundo.uCor.value.set(OLIVA).multiplyScalar(.45 + .7 * aceso);
  tm.scale.setScalar(Math.max(.001, solta(entre(t, BATE + .12, BATE + .42)))); tm.visible = t > BATE + .12;
  if (!motor.posar()) {
    const k = mole(entre(t, 0, 2.5)), s = bate * .035; camera.position.set(lerp(-2.7, .35, k) + entre(t, 2.5, 5) * .35 + Math.sin(t * 71) * s, lerp(.05, 1.35, k) + Math.cos(t * 63) * s, lerp(8.9, 11.2, k) - .6 * mole(entre(t, 2.3, 5.4)));
    camera.up.set(0, 1, 0); camera.lookAt(lerp(-.2, .02, k), lerp(.8, .74, k) + Math.sin(t * 57) * s * .6, -.4);
  }
  const passa = l => Math.sin(Math.PI * entre(t, FOGO[l][0] - .15, FOGO[l][1] + .2)); som.continuo('brasa', { forca: .16 + bate * .2, tom: 380 }); som.continuo('fogo', { forca: .85 * passa(0) ** 1.5, tom: 500 + 1500 * entre(t, ...FOGO[0]) }); som.continuo('fogo2', { forca: 1.1 * passa(1) ** 1.5, tom: 420 + 1700 * entre(t, ...FOGO[1]) });
  acabar.ajuste.foco = camera.position.distanceTo(nome.position) + .1; acabar.ajuste.brilho = .16 + bate * .12;
}
await motor.carregar([['Acendendo', montar], ['Acendendo', () => {
  estudio = criarEstudio(motor, { fundo: OLIVA, ambiente: .4, principal: [-1.1, 7, 3.6], forca: 1, corPrincipal: '#fff0d8', raio: 4.2, contato: null }); estudio.piso.visible = false; scene.fog = new THREE.FogExp2('#1d2312', .035);
  faisca = criarParticulas(motor, { quantas: 1500, gravidade: .5, arrasto: 1.1, brilho: 5 }); fumaca = criarParticulas(motor, { tipo: 'fumaca', quantas: 60, gravidade: .25 });
  campo = criarCampo(motor, { quantas: 900, caixa: [9, 13, 32], velocidade: [.06, -.1, .03], tamanho: .013, risco: 0, balanca: .12, cor: '#ffeeb0', soma: true });
  acabar = new Acabamento(camera, { tom: 'neutro', foco: true }); Object.assign(acabar.ajuste, { exposicao: 1.05, limiar: 1.15, vinheta: .3, grao: .016, abertura: .32, desfoqueMaximo: .012 }); renderer.setEffects([acabar]);
}]]);
const zera = () => { motor.tempo = 0; solto = [0, 0]; poeira = 0; bateu = false; faisca.limpar(); fumaca.limpar(); }; cena.comecar = zera; addEventListener('pointerdown', () => { if (!motor.manual) zera(); });
cena.duracao = DURACAO; cena.imagem = acabar.ajuste; cena.estado = () => ({ t: motor.tempo }); const ir = t => () => { zera(); cena.passo(Math.round(t * 60)); };
Object.assign(cena.vistas, { inicio: ir(.05), pega: ir(.75), meio: ir(1.3), corre: ir(1.75), bate: ir(2.15), brilho: ir(3.7), fim: ir(4.8) });
