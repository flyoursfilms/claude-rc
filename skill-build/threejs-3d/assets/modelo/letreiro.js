/* Abertura em 3D para vídeo. Tudo depende só de t (o tempo): o mesmo t dá sempre a mesma imagem, então scripts/gravar.cjs grava quadro a quadro. */
import * as THREE from 'three';
import { criarMotor, limitar, sorteio } from './pecas/motor.js';
import { Acabamento } from './pecas/efeitos.js';
import { criarEstudio, LUZES } from './pecas/estudio.js';
import { letras, preencher } from './pecas/geometria.js';
import { acabamento, vestir } from './pecas/materiais.js';
import { fonte } from './fonte.js';

const DURACAO = 6, motor = criarMotor({ tela: document.getElementById('tela'), fov: 27, horizontalMinimo: 20, perto: 1, longe: 60, chave: 'letreiro', quadro });
const { scene, camera, renderer } = motor, S = sorteio(7), { lerp } = THREE.MathUtils;
const entre = (t, a, b) => limitar((t - a) / (b - a), 0, 1), solta = k => 1 - (1 - k) ** 3, mole = k => k * k * (3 - 2 * k), batida = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // passa do ponto e volta
const LARGURA = 3.3, linhas = []; let estudio, acabar, luz, lampadas, brilhos;

/* as três palavras com a mesma largura, uma em cima da outra, cada uma num plano de profundidade */
function palavra(texto, y, z, frente, lado, espessura) {
  const base = letras(fonte, texto).largura, altura = LARGURA / base, w = letras(fonte, texto, { altura, espessura, chanfro: .022, curvas: 12 }), g = new THREE.Group(); g.position.set(0, y, z);
  w.letras.forEach(l => { const m = new THREE.Mesh(l.geometria, [frente, lado]); m.position.x = l.x; m.castShadow = m.receiveShadow = true; m.userData = l; g.add(m); });
  scene.add(g); linhas.push(g); return { g, altura };
}
function montar() {
  const creme = acabamento.pintura('#fff1d6', { roughness: .46 }), escuro = acabamento.plastico('#3a1712'), vinho = acabamento.pintura('#5c1410');
  const luzP = palavra('LUZ', .82, -.5, vinho, escuro, .3); palavra('CÂMERA', -.53, .1, creme, escuro, .34); palavra('AÇÃO', -2.42, .55, creme, escuro, .5);
  /* lâmpadas dentro das letras de LUZ */
  const pontos = luzP.g.children.flatMap(m => preencher(m.userData.formas, .118, .075).map(([x, y]) => [x - m.userData.largura / 2 + m.position.x, y])).sort((a, b) => a[0] - b[0] + (b[1] - a[1]) * .25);
  lampadas = new THREE.InstancedMesh(new THREE.SphereGeometry(.034, 14, 10), new THREE.MeshBasicMaterial(), pontos.length); const d = new THREE.Object3D();
  pontos.forEach(([x, y], i) => { d.position.set(x, y, .17); d.updateMatrix(); lampadas.setMatrixAt(i, d.matrix); }); brilhos = pontos.map((_, i) => [i / pontos.length, S(), S()]); luzP.g.add(lampadas);
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), vestir(new THREE.MeshStandardMaterial({ color: '#c33d17', roughness: .92 }), { altura: '_f(vMundo.xy * 2.3) * .05 + _n(vMundo.xy * 19.) * .006', fragmento: 'diffuseColor.rgb *= .88 + .24 * _f(vMundo.xy * .7);' }));
  parede.position.z = -1.25; parede.receiveShadow = true; scene.add(parede);
  luz = new THREE.SpotLight('#ffdcae', 0, 0, .52, .75, 0); luz.position.set(-4.2, 5.4, 8); luz.target.position.set(0, -.3, -1); luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.radius = 5; luz.shadow.bias = -.0004; luz.shadow.normalBias = .02; Object.assign(luz.shadow.camera, { near: 4, far: 18 }); scene.add(luz, luz.target);
}

const quente = new THREE.Color('#ffb04a'), cor = new THREE.Color(), alvo = new THREE.Vector3();
function quadro() {
  if (!acabar) return; const t = Math.min(motor.tempo, DURACAO) + .26; // o primeiro quadro vira a capa do vídeo: já abre piscando, com o cenário à meia-luz, nunca no preto
  /* LUZ: as lâmpadas acendem da esquerda para a direita, com duas falhas; a parede acende junto */
  const pisca = t < .62 ? t < .35 || (t > .47 && t < .53) ? .6 : 0 : 1, sobe = solta(entre(t, .62, 1.5));
  brilhos.forEach(([ordem, a, b], i) => { const k = pisca === 1 ? mole(entre(t, .62 + ordem * .5, .74 + ordem * .5)) : pisca * (a > .45), v = .05 + k * (5.2 + 1.6 * Math.sin(t * (9 + b * 5) + a * 6.3)) * (1 - .35 * entre(t, 2, 3)); lampadas.setColorAt(i, cor.copy(quente).multiplyScalar(v)); }); lampadas.instanceColor.needsUpdate = true;
  luz.intensity = .55 + 3.6 * sobe + .5 * pisca; scene.environmentIntensity = .12 + .54 * sobe;
  /* CÂMERA: já está em cena, fora de foco; o foco sai de LUZ, passa do ponto e volta */
  const [L, C, A] = linhas; C.scale.setScalar(lerp(.93, 1, solta(entre(t, 1.3, 2.7))));
  const camera0 = lerp(13.6, 12.5, mole(entre(t, 0, 3.1))) - .55 * solta(entre(t, 3.1, DURACAO)), tremor = Math.exp(-Math.max(0, t - 3.62) * 7) * (t > 3.62) * .05;
  if (!motor.posar()) { camera.position.set(lerp(1.7, -.5, mole(entre(t, .2, 5.6))) + Math.sin(t * 61) * tremor, lerp(-1, -.2, mole(entre(t, 0, 4))) + Math.cos(t * 53) * tremor, camera0); camera.up.set(0, 1, 0); camera.lookAt(-.04, -.42 + Math.sin(t * 47) * tremor * .5, -.2); }
  const ate = g => camera.position.distanceTo(alvo.set(0, g.position.y + .4, g.position.z)), puxa = batida(entre(t, 1.55, 2.35)), todos = mole(entre(t, 3.3, 4.1));
  acabar.ajuste.foco = lerp(lerp(ate(L), ate(C), t < 1.55 ? 0 : puxa), ate(C), todos); acabar.ajuste.abertura = lerp(4.6, .8, todos);
  /* AÇÃO: cada letra vem de trás da câmera, girando, e bate no lugar */
  A.children.forEach((m, i) => { const k = entre(t, 3 + i * .1, 3.34 + i * .1), b = batida(solta(k)); m.visible = k > 0; m.position.z = lerp(7.5, 0, b); m.position.x = m.userData.x * lerp(2.3, 1, b); m.rotation.set(lerp(-1.1, 0, b), lerp((i - 1.5) * .9, 0, b), lerp((i - 1.5) * -.35, 0, b)); });
}
await motor.carregar([['Acendendo', montar], ['Acendendo', () => {
  estudio = criarEstudio(motor, { luzes: LUZES.dramatica, fundo: '#8c2c12', ambiente: .5, forca: 0, contato: null }); estudio.sol.castShadow = false; estudio.piso.visible = false;
  acabar = new Acabamento(camera, { tom: 'agx', foco: true }); Object.assign(acabar.ajuste, { exposicao: 1.2, brilho: .3, limiar: 1.1, vinheta: .4, grao: .022, desfoqueMaximo: .02 }); renderer.setEffects([acabar]);
}]]);
motor.tempo = 0; addEventListener('pointerdown', () => { if (!motor.manual) motor.tempo = 0; });
cena.duracao = DURACAO; cena.imagem = acabar.ajuste; cena.estado = () => ({ t: motor.tempo }); const ir = t => () => { motor.tempo = t; };
Object.assign(cena.vistas, { inicio: ir(0), luz: ir(1.1), foco: ir(1.8), camera: ir(2.55), acao: ir(3.06), fim: ir(5.6) });
