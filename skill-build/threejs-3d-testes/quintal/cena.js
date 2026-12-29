/* Garrafa térmica dentro de um site: gira com o dedo de lado, a página continua rolando para cima e para baixo. Escala: 1 unidade = 10 cm. */
import * as THREE from 'three';
import { criarMotor, suave } from './pecas/motor.js';
import { Acabamento } from './pecas/efeitos.js';
import { criarEstudio } from './pecas/estudio.js';
import { criarParticulas } from './pecas/particulas.js';
import { torno, arredondar, chapa, cano, juntar } from './pecas/geometria.js';
import { acabamento, desenho } from './pecas/materiais.js';

const $ = id => document.getElementById(id), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, estilo = document.documentElement.style;
const motor = criarMotor({ tela: $('tela'), fov: 22, horizontalMinimo: 15, perto: .5, longe: 60, chave: 'quintal', passo, quadro }), { scene, camera, renderer } = motor;
/* a cor escolhida manda na garrafa e na página */
const CORES = [
  { nome: 'Cereja', esmalte: '#b1232a', tampa: '#f1e3cb', letra: '#f6e6cb', fundo: '#f0a763', tinta: '#43100f' },
  { nome: 'Folha', esmalte: '#1f5f49', tampa: '#f1e3cb', letra: '#f3e6c4', fundo: '#c6d089', tinta: '#12301f' },
  { nome: 'Leite', esmalte: '#eadfc8', tampa: '#7c371b', letra: '#8f2b1e', fundo: '#d9604a', tinta: '#2f0c08' },
];
let estudio, acabar, vapor, mats, tampa, cor = 0; const garrafa = new THREE.Group(), vista = { a: .16, va: 0, dedo: null, x: 0, ultimo: -9, aberta: 0, quer: 0 };

function rotulo() { // tinta branca sobre transparente: a cor da letra vem do material
  const W = 2048, H = 940;
  return desenho(W, H, c => {
    c.fillStyle = c.strokeStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    for (const x of [W * .25, W * .75]) {
      c.font = '400 184px Caprasimo'; c.fillText('Quintal', x, 452); c.font = '700 40px "DM Sans"'; c.fillText('garrafa térmica', x, 520); c.fillText('de um litro', x, 568); // até uns 110 graus de volta: mais largo que isso nunca se lê inteiro
      c.lineWidth = 17; c.lineCap = 'round'; for (const [d, h] of [[-74, 118], [0, 160], [74, 118]]) { c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, y = 236 - t * h; c.lineTo(x + d + Math.sin(t * 7.2 + d) * 17, y); } c.stroke(); } // três fios de vapor
    }
    for (let i = 0; i < 32; i++) { const x = (i + .5) * W / 32; c.beginPath(); c.arc(x, 800, W / 64 - 5, Math.PI, 0); c.fill(); c.beginPath(); c.arc(x, 826, 9, 0, 7); c.fill(); } c.fillRect(0, 852, W, 20); // barrado de toalha
  });
}
function montar() {
  const peca = (perfil, m, borda = .02) => { const o = new THREE.Mesh(torno(arredondar(perfil, borda), 128), m); o.castShadow = o.receiveShadow = true; return o; };
  const esmalte = acabamento.pintura('#fff', { roughness: .3, clearcoatRoughness: .04 }), claro = acabamento.plastico('#fff', { roughness: .36 }), aco = acabamento.escovado('#b9b6b0', { roughness: .5 }), preto = acabamento.borracha('#1b1716'), miolo = acabamento.plastico('#e9dcc4', { roughness: .5 });
  const letra = new THREE.MeshPhysicalMaterial({ map: rotulo(), transparent: true, roughness: .34, clearcoat: 1, clearcoatRoughness: .05, polygonOffset: true, polygonOffsetFactor: -2 }); mats = { esmalte, claro, letra };
  const corpo = peca([[.2, .06], [.55, .06], [.576, .1], [.576, 2.02], [.555, 2.16], [.47, 2.36], [.405, 2.44], [.405, 2.52], [.2, 2.52]], esmalte, .05), faixa = new THREE.Mesh(new THREE.CylinderGeometry(.5775, .5775, 1.66, 128, 1, true), letra); faixa.position.y = 1.1; faixa.receiveShadow = true; faixa.rotation.y = Math.PI / 2;
  const alca = new THREE.Shape(); alca.moveTo(.5, 2.1); alca.lineTo(.84, 2.1); alca.quadraticCurveTo(1.08, 2.1, 1.08, 1.86); alca.lineTo(1.05, 1.06); alca.quadraticCurveTo(1.04, .8, .8, .72); alca.lineTo(.54, .64); alca.lineTo(.54, .78); alca.lineTo(.74, .85); alca.quadraticCurveTo(.905, .91, .91, 1.1); alca.lineTo(.94, 1.82); alca.quadraticCurveTo(.945, 1.965, .81, 1.965); alca.lineTo(.5, 1.965);
  const punho = new THREE.Mesh(chapa(alca, .2, .045, 24), claro); punho.castShadow = punho.receiveShadow = true;
  garrafa.add(corpo, faixa, punho, peca([[0, 0], [.52, 0], [.585, .03], [.585, .1], [.5, .12]], preto, .015), peca([[.575, 1.95], [.588, 1.955], [.588, 2.05], [.572, 2.055]], aco, .006), peca([[.575, .65], [.588, .655], [.588, .75], [.572, .755]], aco, .006), peca([[.4, 2.45], [.432, 2.455], [.432, 2.51], [.4, 2.52]], aco, .008), peca([[.4, 2.5], [.33, 2.56], [.3, 2.56], [.28, 2.62], [.2, 2.65], [.1, 2.65], [.1, 2.56], [0, 2.56]], miolo, .015));
  const furo = new THREE.Mesh(new THREE.CircleGeometry(.1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#160a06' })); furo.position.y = 2.6; garrafa.add(furo);
  tampa = new THREE.Group(); const asa = new THREE.Mesh(cano([[.4, 2.94, 0], [.55, 2.95, 0], [.62, 2.83, 0], [.55, 2.69, 0], [.41, 2.68, 0]], .034, 14), claro); asa.castShadow = true;
  tampa.add(peca([[0, 2.99], [.31, 2.99], [.352, 2.95], [.39, 2.535], [.428, 2.525], [.442, 2.56], [.405, 3.0], [.35, 3.07], [.12, 3.075], [0, 3.07]], claro, .02), asa); garrafa.add(tampa);
  const rebites = new THREE.Mesh(juntar([-1, 1].flatMap(l => [2, .7].map(y => ({ g: new THREE.SphereGeometry(.024, 12, 8), em: [Math.cos(l * .24) * .588, y, Math.sin(l * .24) * .588] })))), acabamento.metal('#cfcbc3')); garrafa.add(rebites); scene.add(garrafa);
}
function pintar(i) {
  const c = CORES[cor = i]; for (const k of ['fundo', 'tinta', 'esmalte']) estilo.setProperty('--' + k, c[k]); estilo.setProperty('--claro', i === 2 ? '#43100f' : '#fbe9d2');
  mats.esmalte.color.set(c.esmalte); mats.claro.color.set(c.tampa); mats.letra.color.set(c.letra); estudio.fundo(c.fundo); [...$('cores').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
}
function abrir(v) { vista.quer = v ? 1 : 0; $('abrir').textContent = v ? 'Fechar a garrafa' : 'Abrir a garrafa'; $('abrir').setAttribute('aria-pressed', !!v); }

/* de lado gira; para cima e para baixo o navegador fica com o gesto (touch-action: pan-y) e manda pointercancel */
const t = $('tela'), solta = e => { if (e.pointerId === vista.dedo) { vista.dedo = null; vista.ultimo = motor.tempo; } };
t.addEventListener('pointerdown', e => { if (vista.dedo !== null) return; vista.dedo = e.pointerId; vista.x = e.clientX; vista.va = 0; t.setPointerCapture(e.pointerId); });
t.addEventListener('pointermove', e => { if (e.pointerId !== vista.dedo) return; const d = (e.clientX - vista.x) * .009; vista.x = e.clientX; vista.a += d; vista.va = vista.va * .6 + d * 24; });
t.addEventListener('pointerup', solta); t.addEventListener('pointercancel', solta);
t.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); vista.va = d * 2.4; vista.ultimo = motor.tempo; } });

let solto = 0;
function passo(dt) {
  if (!vapor) return; vista.aberta = suave(vista.aberta, vista.quer, 4.5, dt);
  if (vista.dedo === null) { vista.a += vista.va * dt; vista.va *= Math.exp(-2.6 * dt); if (!calmo && motor.tempo - vista.ultimo > 2.5) vista.a += dt * .3; }
  if (vista.aberta > .3 && (solto += dt) > .07) { solto = 0; vapor.soltar({ em: [0, 2.68, 0], n: 1, raio: .06, vel: [0, .55, 0], forca: [.02, .1], tamanho: [.16, .85], vida: [1.6, 2.6], cores: ['#fff6ea'], opaco: .34, giro: .8 }); }
}
function quadro(dt) {
  if (!estudio) return; const k = vista.aberta, emPe = motor.altura > motor.largura, rola = Math.min(1, scrollY / motor.altura);
  garrafa.rotation.y = vista.a; tampa.position.set((emPe ? .42 : -.1) * k, (emPe ? .8 : .62) * k, 0); tampa.rotation.z = .42 * k;
  if (motor.posar()) return;
  const d = emPe ? 11.8 : 11.4; camera.position.set(0, 2.5 + rola * 2.4, d); camera.lookAt(0, 1.62, 0);
  camera.setViewOffset(motor.largura, motor.altura, emPe ? 0 : -motor.largura * (motor.altura < 360 ? .27 : .2), emPe ? -motor.altura * .1 : -motor.altura * .012, motor.largura, motor.altura); // o texto fica livre; a garrafa vai para o lado (ou para baixo, em pé)
}

await motor.carregar([
  ['Passando o café', async () => { await Promise.all([document.fonts.load('400 40px Caprasimo', 'Quintal'), document.fonts.load('700 40px "DM Sans"', 'térmica')]); montar(); }],
  ['Pondo a mesa', () => {
    estudio = criarEstudio(motor, { fundo: CORES[0].fundo, raio: 2.6, forca: 2.3, contato: { largura: 4.4, alto: .7, forca: .7 } }); estudio.contato(); vapor = criarParticulas(motor, { tipo: 'fumaca', quantas: 60, gravidade: .12, arrasto: .5 });
    acabar = new Acabamento(camera, { tom: 'neutro' }); Object.assign(acabar.ajuste, { exposicao: 1, brilho: .06, limiar: 1.6, vinheta: 0, grao: .006, aberracao: 0 }); renderer.setEffects([acabar]);
  }],
]);
CORES.forEach((c, i) => { const b = document.createElement('button'); b.ariaLabel = c.nome; b.style.setProperty('--c', c.esmalte); b.append(document.createElement('i')); b.onclick = () => pintar(i); $('cores').append(b); }); pintar(0); $('abrir').onclick = () => abrir(!vista.quer);
$('barras').innerHTML = [['6 h', 92], ['8 h', 86], ['10 h', 80], ['12 h', 75], ['15 h', 68], ['18 h', 61]].map(([h, g]) => `<div style="--k:${g / 92}"><b>${g}°</b><span>${h}</span></div>`).join('');

const volta = () => { cena.olhar(); scrollTo(0, 0); abrir(0); vista.aberta = 0; vista.a = .16; vista.va = 0; vista.ultimo = motor.tempo + 99; vapor.limpar(); };
Object.assign(cena.vistas, { inicio() { volta(); pintar(0); }, aberta() { volta(); pintar(1); vista.a = -.12; abrir(1); vista.aberta = 1; cena.passo(150); }, leite() { volta(); pintar(2); vista.a = -2.95; }, perto() { volta(); pintar(0); cena.olhar([1.5, 2.9, 4.6], [.1, 1.9, 0]); }, calor() { volta(); pintar(0); scrollTo(0, motor.altura * .92); }, fim() { volta(); scrollTo(0, 1e5); } });
cena.estado = () => ({ a: vista.a, aberta: vista.aberta, cor }); cena.imagem = acabar.ajuste;
