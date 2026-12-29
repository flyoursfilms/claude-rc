/* Cena mínima: motor, luz, um objeto e o acabamento. Comece por aqui quando nenhum exemplo se parece com o pedido. */
import * as THREE from 'three';
import { criarMotor, suave } from './pecas/motor.js';
import { Acabamento } from './pecas/efeitos.js';
import { criarCeu } from './pecas/ceu.js';
import { caixa, juntar } from './pecas/geometria.js';
import { acabamento } from './pecas/materiais.js';

const motor = criarMotor({ tela: document.getElementById('tela'), fov: 40, longe: 300, chave: 'cena', passo, quadro }), { scene, camera, renderer } = motor;
let objeto, ceu, acabar;

/* regras do mundo: 60 vezes por segundo, em qualquer aparelho */
function passo(dt) { if (objeto) objeto.rotation.y += dt * .4; }
/* câmera, animação e interface: uma vez por quadro desenhado */
function quadro(dt, alfa) { if (!motor.posar()) { camera.position.set(3.4, 2.5, 5); camera.lookAt(0, .75, 0); } }

await motor.carregar([
  ['Montando', () => {
    const chao = new THREE.Mesh(new THREE.CircleGeometry(60, 64).rotateX(-Math.PI / 2), acabamento.plastico('#8f9a86', { roughness: .95 })); chao.receiveShadow = true; scene.add(chao);
    objeto = new THREE.Mesh(juntar([{ g: caixa(1.6, 1, 1.6, .1), em: [0, .5, 0], cor: '#b65a35' }, { g: caixa(1, .7, 1, .08), em: [0, 1.35, 0], gira: [0, .5, 0], cor: '#e3c48c' }]), acabamento.vertices({ roughness: .55 })); objeto.castShadow = objeto.receiveShadow = true; scene.add(objeto);
  }],
  ['Acendendo', () => { ceu = criarCeu(motor, { hora: 15.5, sombra: 'palco', raioSombra: 6, nevoa: .035 }); acabar = new Acabamento(camera); acabar.ajuste.exposicao = ceu.exposicao; renderer.setEffects([acabar]); }],
]);
Object.assign(cena.vistas, { inicio() { cena.olhar(); }, perto() { cena.olhar([2.4, 1.8, 3.2], [0, .9, 0]); } });
cena.estado = () => ({ giro: objeto.rotation.y }); cena.imagem = acabar.ajuste;
