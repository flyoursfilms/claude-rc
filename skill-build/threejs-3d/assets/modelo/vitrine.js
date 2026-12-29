/* Vitrine de produto: gira, troca de cor e abre em partes. Escala da cena: 1 unidade = 10 cm. */
import * as THREE from 'three';
import { criarMotor, suave, sorteio } from './pecas/motor.js';
import { Acabamento } from './pecas/efeitos.js';
import { criarEstudio } from './pecas/estudio.js';
import { torno, arredondar, juntar } from './pecas/geometria.js';
import { acabamento, desenho } from './pecas/materiais.js';

const $ = id => document.getElementById(id), TAU = Math.PI * 2, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const motor = criarMotor({ tela: $('tela'), fov: 24, horizontalMinimo: 24, perto: .5, longe: 60, chave: 'vitrine', quadro });
const { scene, camera, renderer } = motor;
const CORES = [['Âmbar', '#c8641c'], ['Mata', '#2f6b4a'], ['Prata', '#b9bcc2']];
let estudio, acabar, giro, aberto = 0, querAberto = 0, sujo = 9; const lente = new THREE.Group(), partes = [], notas = []; let anel;

/* cada parte guarda de onde sai e quanto sobe quando a lente abre */
function parte(sobe, ...malhas) { const g = new THREE.Group(); for (const m of malhas) { m.castShadow = m.receiveShadow = true; g.add(m); } g.userData.sobe = sobe; lente.add(g); partes.push(g); return g; }
const peca = (perfil, material, borda = .014, lados = 128) => new THREE.Mesh(torno(arredondar(perfil, borda), lados), material);
/* dentes e estrias: caixinhas em volta de um cilindro, juntas num objeto só */
function dentes(n, raio, y, alto, largo, fundo, material, topo = 1) {
  const caixa = new THREE.BoxGeometry(largo, alto, fundo), p = caixa.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setX(i, p.getX(i) * topo); caixa.computeVertexNormals();
  return new THREE.Mesh(juntar(Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return { g: caixa, em: [Math.sin(a) * raio, y, Math.cos(a) * raio], gira: [0, a, 0] }; })), material);
}
/* gravação: texto desenhado numa faixa e enrolado no anel */
function gravar(raio, y, alto, marcas, tinta = '#f0ead9') {
  const W = 4096, H = Math.round(W * alto / (raio * TAU)), t = desenho(W, H, c => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [texto, onde, cor = tinta, y = .42, tam = .5] of marcas) { c.fillStyle = cor; c.font = `600 ${H * tam}px "Barlow Condensed"`; if (texto === '|') c.fillRect(onde * W - 3, H * .74, 6, H * .26); else c.fillText(texto, onde * W, H * y); }
  });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(raio + .0015, raio + .0015, alto, 128, 1, true), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = y; return m;
}
const escala = (itens, passo, inicio = .08, cor) => itens.flatMap((t, i) => [[t, inicio + i * passo, cor], ['|', inicio + i * passo, cor]]);
function vidro(raio, bojo, cor, em) {
  const g = new THREE.SphereGeometry(1, 64, 24, 0, TAU, 0, Math.PI / 2); g.scale(raio, bojo, raio);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#07090c', roughness: .015, metalness: 0, transparent: true, opacity: .3, specularColor: cor, specularIntensity: 1, ior: 2.1, envMapIntensity: 1.5, clearcoat: .6, clearcoatRoughness: .01, depthWrite: false }));
  m.position.y = em; m.castShadow = false; m.renderOrder = 3; return m;
}
function montar() {
  const preto = acabamento.anodizado('#1c1d20'), escuro = acabamento.anodizado('#121315', { roughness: .56 }), borracha = acabamento.borracha('#141517'), aco = acabamento.escovado('#a9acb2'), interno = new THREE.MeshStandardMaterial({ color: '#08090a', roughness: .78, side: THREE.DoubleSide });
  anel = acabamento.metal(CORES[0][1], { roughness: .3 });
  parte(0, peca([[.33, 0], [.5, 0], [.5, .05], [.47, .05], [.47, .1], [.545, .1], [.545, .15], [.33, .15], [.33, 0]], aco, .008), dentes(3, .48, .03, .035, .22, .07, aco));
  parte(.16, peca([[.36, .15], [.585, .15], [.6, .19], [.6, .42], [.36, .42], [.36, .15]], preto), gravar(.6, .3, .13, [['ORLA 50', .1, undefined, .5, .62], ['T1.5', .19, '#e08a3c', .5, .62], ['N.º 0427', .6, undefined, .5, .5]]));
  parte(.36, peca([[.4, .425], [.625, .425], [.625, .635], [.4, .635], [.4, .425]], escuro), dentes(72, .625, .465, .07, .03, .022, escuro, .6), gravar(.625, .57, .12, escala(['1.5', '2', '2.8', '4', '5.6', '8', '11', '16', '22'], .05)));
  /* íris: onze lâminas, cada uma um pouco por cima da outra */
  const lamina = new THREE.Shape(); lamina.moveTo(.18, -.03); lamina.absarc(0, 0, .4, -.1, .95, false); lamina.quadraticCurveTo(.2, .2, .18, -.03);
  const iris = new THREE.Mesh(juntar(Array.from({ length: 11 }, (_, i) => ({ g: new THREE.ShapeGeometry(lamina, 10).rotateX(-Math.PI / 2).rotateZ(.018), gira: [0, i / 11 * TAU, 0], cor: '#fff' }))), new THREE.MeshStandardMaterial({ color: '#34373c', metalness: .8, roughness: .4, side: THREE.DoubleSide })); iris.position.y = .7;
  parte(.7, iris, peca([[.385, .66], [.43, .66], [.43, .74], [.385, .74], [.385, .66]], aco, .006), vidro(.36, .1, '#ff9a4a', .72));
  parte(1.02, peca([[.44, .64], [.66, .64], [.66, 1.12], [.44, 1.12], [.44, .64]], preto), dentes(96, .672, .75, .15, .021, .035, preto, .45), dentes(110, .658, .93, .1, .022, .016, borracha, .8), gravar(.66, 1.055, .11, [...escala(['0,45', '0,5', '0,6', '0,7', '0,8', '1', '1,2', '1,5', '2', '3', '5', '∞'], .055, .04, '#e0a03c'), ['m', .72, '#e0a03c']]));
  parte(1.2, peca([[.5, 1.122], [.672, 1.122], [.672, 1.162], [.5, 1.162], [.5, 1.122]], anel, .012));
  parte(1.5, vidro(.46, .16, '#7a5cff', 1.16), peca([[.46, 1.12], [.495, 1.12], [.495, 1.2], [.46, 1.2], [.46, 1.12]], aco, .006));
  const nome = desenho(1024, 1024, c => { c.fillStyle = '#0d0e10'; c.fillRect(0, 0, 1024, 1024); c.translate(512, 512); c.fillStyle = '#ece5d4'; c.font = '600 58px "Barlow Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'ORLA 50 mm  T1.5'].forEach((l, i, T) => { c.save(); c.rotate((i - T.length / 2) * .108); c.fillText(l, 0, -430); c.restore(); }); [...'feita para o sol da Bahia'].forEach((l, i, T) => { c.save(); c.rotate(Math.PI + (T.length / 2 - i) * -.072); c.font = '500 44px "Barlow Condensed"'; c.fillText(l, 0, -430); c.restore(); }); });
  const placa = new THREE.Mesh(new THREE.RingGeometry(.5, .66, 96, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: nome, roughness: .55 })); placa.position.y = 1.47;
  parte(1.95, peca([[.62, 1.165], [.672, 1.165], [.7, 1.2], [.735, 1.5], [.735, 1.56], [.7, 1.575], [.69, 1.5], [.665, 1.468], [.5, 1.462], [.49, 1.3], [.62, 1.17]], preto, .01), placa);
  parte(2.5, vidro(.5, .19, '#5fd0a8', 1.32), peca([[.47, 1.3], [.5, 1.3], [.5, 1.4], [.49, 1.4], [.47, 1.3]], escuro, .004));
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(.44, .33, 1.2, 64, 1, true), interno); tubo.position.y = .7; tubo.userData.some = true; lente.add(tubo); partes.tubo = tubo;
  scene.add(lente);
}
/* notas: presas a um ponto da peça; só aparecem com a lente aberta */
const NOTAS = [[4, [.72, .84, 0], 'Anel com dentes', 'Passo de 0,8: encaixa qualquer follow focus'], [3, [.44, .7, 0], 'Onze lâminas', 'O desfoque continua redondo até T4'], [8, [.52, 1.4, 0], 'Vidro frontal', 'Tratamento verde contra reflexo']];

const vista = { a: .62, e: .36, d: 7.4, va: 0, dedos: new Map(), ultimo: -9, pinca: 0 }, foco = new THREE.Vector3();
function girar() { // arrastar gira; dois dedos ou a roda aproximam
  const t = $('tela'), solta = e => { vista.dedos.delete(e.pointerId); vista.ultimo = motor.tempo; };
  t.addEventListener('pointerdown', e => { t.setPointerCapture(e.pointerId); vista.dedos.set(e.pointerId, [e.clientX, e.clientY]); vista.va = 0; });
  t.addEventListener('pointermove', e => {
    const d = vista.dedos.get(e.pointerId); if (!d) return; const dx = e.clientX - d[0], dy = e.clientY - d[1]; d[0] = e.clientX; d[1] = e.clientY; vista.ultimo = motor.tempo;
    if (vista.dedos.size === 1) { vista.a -= dx * .008; vista.va = -dx * .008 * 60; vista.e = THREE.MathUtils.clamp(vista.e + dy * .006, .06, 1.35); }
    else { const [p, q] = [...vista.dedos.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (vista.pinca) vista.d = THREE.MathUtils.clamp(vista.d * vista.pinca / l, 5, 12); vista.pinca = l; }
  });
  for (const n of ['pointerup', 'pointercancel']) t.addEventListener(n, e => { solta(e); vista.pinca = 0; });
  t.addEventListener('wheel', e => { e.preventDefault(); vista.d = THREE.MathUtils.clamp(vista.d * Math.exp(e.deltaY * .001), 5, 12); vista.ultimo = motor.tempo; }, { passive: false });
}
const P = new THREE.Vector3();
function quadro(dt) {
  if (!estudio) return;
  aberto = suave(aberto, querAberto, 4.2, dt); if (Math.abs(aberto - querAberto) < .001) aberto = querAberto; else sujo = 9;
  partes.forEach((g, i) => { const k = THREE.MathUtils.smoothstep(aberto * 1.5 - (partes.length - 1 - i) * .055, 0, 1); g.position.y = g.userData.sobe * k; }); partes.tubo.visible = aberto < .05;
  if (sujo) { sujo--; estudio.contato(); }
  if (!vista.dedos.size) { vista.va *= Math.exp(-3 * dt); vista.a += vista.va * dt; if (!calmo && motor.tempo - vista.ultimo > 2.5) vista.a += dt * .22; }
  const alto = motor.altura > motor.largura, k = aberto, d = vista.d * (1 + k * .62) * (alto ? 1.12 : 1);
  if (!motor.posar()) {
    foco.set(0, .74 + k * 1.24, 0); camera.position.set(Math.sin(vista.a) * Math.cos(vista.e) * d, foco.y + Math.sin(vista.e) * d, Math.cos(vista.a) * Math.cos(vista.e) * d); camera.position.y = Math.max(.12, camera.position.y); camera.up.set(0, 1, 0); camera.lookAt(foco);
    camera.setViewOffset(motor.largura, motor.altura, alto ? motor.largura * .1 * k : -motor.largura * .17, alto ? motor.altura * .17 : 0, motor.largura, motor.altura); // o produto fica fora do texto
  }
  NOTAS.forEach(([i, p], n) => { // a nota acompanha a borda direita da peça, de qualquer ângulo
    if (!n) camera.updateMatrixWorld(); P.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize().multiplyScalar(p[0]); P.y = p[1] + partes[i].position.y; P.project(camera);
    notas[n].style.transform = `translate(${(P.x + 1) * motor.largura / 2 + (alto ? 32 : 56)}px, ${(1 - P.y) * motor.altura / 2 - 11}px)`; notas[n].classList.toggle('vivo', aberto > .85 && !motor.fixa);
  });
}
function abrir(v) { querAberto = v ? 1 : 0; $('abrir').textContent = v ? 'Fechar a lente' : 'Abrir a lente'; $('abrir').setAttribute('aria-pressed', !!v); }
$('abrir').onclick = () => abrir(!querAberto);
const pintar = i => { anel.color.set(CORES[i][1]); [...$('cores').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); };
CORES.forEach(([n, c], i) => { const b = document.createElement('button'); b.style.setProperty('--c', c); b.innerHTML = '<i></i>'; b.append(n); b.onclick = () => pintar(i); $('cores').append(b); });
NOTAS.forEach(([, , t, s]) => { const d = document.createElement('p'), b = document.createElement('b'), r = document.createElement('span'); d.className = 'nota'; b.textContent = t; r.textContent = s; d.append(b, r); document.body.insertBefore(d, $('carga')); notas.push(d); });

await motor.carregar([
  ['Montando a lente', async () => { await Promise.all([500, 600].map(p => document.fonts.load(`${p} 40px "Barlow Condensed"`, 'Orla 50 ∞'))); montar(); }],
  ['Acendendo o estúdio', () => {
    estudio = criarEstudio(motor, { fundo: '#cfc7b8', contato: { largura: 3.4, alto: .7, forca: .8 } });
    acabar = new Acabamento(camera, { tom: 'neutro' }); Object.assign(acabar.ajuste, { exposicao: 1.02, brilho: .07, limiar: 1.5, vinheta: .06, grao: .008, aberracao: 0 }); renderer.setEffects([acabar]);
  }],
]);
girar(); pintar(0);
Object.assign(cena.vistas, {
  fechada() { cena.olhar(); abrir(0); aberto = 0; vista.a = .62; vista.e = .36; vista.d = 7.4; }, aberta() { cena.vistas.fechada(); abrir(1); aberto = 1; vista.e = .2; },
  perto() { cena.vistas.fechada(); cena.olhar([2.1, 1.75, 2.6], [.1, .98, 0]); }, cima() { cena.vistas.fechada(); cena.olhar([1.1, 4.6, 2.3], [0, 1.2, 0]); },
});
cena.estado = () => ({ aberto, a: vista.a, e: vista.e, d: vista.d }); cena.imagem = acabar.ajuste;
