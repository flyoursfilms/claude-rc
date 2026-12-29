/* Raspão: atravesse o anel de gelo de um planeta. Passar perto da pedra carrega o impulso; o impulso atravessa pedra.
   Unidade: metro. A nave fica perto de z = 0 e o anel vem na direção dela: assim nada fica longe da origem e a sombra continua fina. */
import * as THREE from 'three';
import { criarMotor, suave, limitar, sorteio, memoria, Corpo, NIVEIS, PASSO } from './pecas/motor.js';
import { Acabamento } from './pecas/efeitos.js';
import { criarEspaco, criarPlaneta } from './pecas/espaco.js';
import { criarControles } from './pecas/controles.js';
import { criarParticulas, criarCampo } from './pecas/particulas.js';
import { criarSom } from './pecas/som.js';
import { juntar, torno, arredondar, chapa, caixa, cano, amassar } from './pecas/geometria.js';
import { acabamento, vestir } from './pecas/materiais.js';

const $ = id => document.getElementById(id), ROTA = 6000, CORREDOR = [12, 7.5], CORES = { nave: '#cf4527', creme: '#e6dcc8', grafite: '#262d30', gelo: '#c9e0e8', po: '#4d5a60' };
const motor = criarMotor({ tela: $('tela'), fov: 58, horizontalMinimo: 50, perto: .3, longe: 9000, chave: 'raspao', passo, quadro }), { scene, camera, renderer } = motor;
const controles = criarControles({ area: $('toque'), manche: $('manche'), livre: () => modo === 'voando' && !motor.pausado }), som = criarSom();
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, S = sorteio(11);
let modo = 'abertura', nave, corpo, espaco, acabar, planeta, estacao, faiscas, cacos, poeira, bocas, malhas;
const voo = { andou: 0, v: 46, vx: 0, vy: 0, energia: .3, queima: 0, casco: 3, protege: 0, tempo: 0, raspoes: 0, quebradas: 0, seguidos: 0, folga: 0, tranco: 0 }, pedras = [];

/* ---------- pedras de gelo ---------- */
function geoPedra(semente, detalhe) { // bloco irregular com crateras; o fundo da cratera junta pó escuro
  const g = amassar(1, detalhe, .2, semente, .84), p = g.attributes.position, s = sorteio(semente * 31), v = new THREE.Vector3(), cor = [], a = new THREE.Color(CORES.gelo), b = new THREE.Color(CORES.po), c = new THREE.Color();
  const C = Array.from({ length: 9 }, () => ({ d: new THREE.Vector3(s(-1, 1), s(-1, 1), s(-1, 1)).normalize(), r: s(.16, .52) }));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const l = v.length(); let k = 0, funda = 0; v.divideScalar(l);
    for (const { d, r } of C) { const t = v.angleTo(d) / r; if (t < 1.35) { const f = Math.max(0, 1 - t * t); k += r * (.09 * Math.exp(-((t - 1) ** 2) * 26) - .24 * f ** .8); funda = Math.max(funda, f); } }
    v.multiplyScalar(l * (1 + k)); p.setXYZ(i, v.x, v.y, v.z); c.copy(a).lerp(b, limitar(funda * .75 + Math.max(0, -v.y) * .22, 0, 1)); cor.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
const TOTAL = 260, JOGO = 96;
function nascer(r, z) {
  const perigo = limitar((voo.andou - z) / ROTA, 0, 1), k = S(); // a dificuldade cresce com o caminho
  if (r.i < JOGO) { r.R = k < .7 ? S(.8, 2) : k < .94 ? S(2.4, 4.6) : S(5.5, 8.5); r.x = (corpo?.p.x ?? 0) * .4 + S(-1, 1) * 20; r.y = (corpo?.p.y ?? 0) * .4 + S(-1, 1) * 13; r.vivo = S() < .42 + perigo * .58 && -z > 40; if (r.R > 5) { const d = Math.hypot(r.x, r.y) || 1; if (d < 11) { r.x *= 11 / d; r.y *= 11 / d; } } }
  else { const a = S(0, 6.283), d = 26 + S() ** 1.8 * 130; r.x = Math.cos(a) * d; r.y = Math.sin(a) * d * .36 - 5; r.R = S(1, 3) + S() ** 6 * 14; r.vivo = true; } // enfeite: fora do alcance da nave, em volta do plano do anel
  r.z = z; r.q.setFromEuler(new THREE.Euler(S(0, 6.28), S(0, 6.28), 0)); r.eixo.set(S(-1, 1), S(-1, 1), S(-1, 1)).normalize(); r.gira = S(-.7, .7) / Math.sqrt(r.R); r.passou = false; r.forma = S(0, 4) | 0;
}
const semear = () => pedras.forEach(r => nascer(r, -S(20, 330)));

/* ---------- nave: nariz para -z ---------- */
function criarNave() {
  const g = new THREE.Group(), T = Math.PI / 2, { nave: V, creme: C, grafite: G } = CORES, dois = f => [-1, 1].flatMap(f), corpoDe = (perfil, r = .06) => torno(arredondar(perfil, r), 40);
  const partes = [
    { g: corpoDe([[0, -2.3], [.46, -2.3], [.66, -1.5], [.7, -.2], [.52, 1.2], [.24, 2.25], [0, 2.6]], .3), gira: [-T, 0, 0], escala: [1.12, 1, .8], cor: V },
    { g: corpoDe([[.69, -.5], [.735, -.42], [.735, -.06], [.7, .02]], .02), gira: [-T, 0, 0], escala: [1.12, 1, .8], cor: C }, { g: corpoDe([[.36, 1.72], [.405, 1.68], [.3, 2.05], [.27, 2.08]], .02), gira: [-T, 0, 0], escala: [1.12, 1, .8], cor: C },
    { g: caixa(.5, .16, 1.5, .05), em: [0, .52, .95], cor: G }, { g: caixa(.26, .1, .8, .03), em: [0, .63, 1.1], cor: C }, { g: cano([[.2, .55, .5], [.24, .95, .62], [.24, 1.3, .82]], .016, 6), cor: G }, { g: caixa(.09, .06, .3, .02), em: [.24, 1.28, .82], cor: V },
    { g: caixa(.62, .3, .7, .1), em: [0, -.5, .5], cor: G }, { g: caixa(.34, .12, .5, .04), em: [0, -.66, .45], cor: C },
    ...dois(l => [
      { g: chapa([[0, -.9], [1.5, .1], [1.75, .75], [1.5, 1.15], [0, .95]].map(([x, z]) => [x * l, -z]), .13, .045), gira: [-T, 0, l * -.12], em: [l * .45, -.08, .35], cor: V },
      { g: chapa([[1.18, .02], [1.62, .36], [1.75, .75], [1.6, 1], [1.18, .98]].map(([x, z]) => [x * l, -z]), .145, .04), gira: [-T, 0, l * -.12], em: [l * .45, -.08, .35], cor: C },
      { g: corpoDe([[.2, -1.35], [.36, -1.3], [.41, -.5], [.4, .5], [.27, 1.02], [.1, 1.2], [0, 1.22]], .08), gira: [-T, 0, 0], em: [l * 1.5, .06, .75], cor: V },
      { g: corpoDe([[.405, -.2], [.44, -.16], [.44, .1], [.405, .14]], .015), gira: [-T, 0, 0], em: [l * 1.5, .06, .75], cor: C }, { g: corpoDe([[.24, -1.62], [.35, -1.66], [.38, -1.32], [.3, -1.2]], .03), gira: [-T, 0, 0], em: [l * 1.5, .06, .75], cor: G },
      { g: chapa([[0, 0], [.95, 0], [1.2, .85], [.8, .85]], .09, .03), gira: [0, -T, l * -.3], em: [l * 1.55, .32, .95], cor: V }, { g: chapa([[.62, .66], [1.14, .66], [1.2, .85], [.8, .85]], .1, .03), gira: [0, -T, l * -.3], em: [l * 1.55, .32, .95], cor: C },
      { g: caixa(.1, .07, .5, .02), em: [l * .58, .22, -.3], gira: [0, l * .12, l * -.5], cor: G }, { g: caixa(.16, .05, .16, .015), em: [l * .95, .06, .7], cor: G },
    ]),
  ];
  const casca = new THREE.Mesh(juntar(partes), vestir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .7, clearcoatRoughness: .22, shadowSide: THREE.FrontSide }), { variacao: .2, escala: 1.1, objeto: true, nome: 'casca',
    fragmento: 'float _l = min(abs(fract(vObj.z * 1.15 + .2) - .5), .25 + abs(fract(vObj.x * 1.3 + .5) - .5)); diffuseColor.rgb *= .62 + .38 * smoothstep(0., .035, _l); diffuseColor.rgb *= 1. - .4 * smoothstep(.5, 2.2, vObj.z) * _m(vObj * vec3(5., 5., 1.2));' })); // emendas das chapas e fuligem na traseira
  const vidro = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16).scale(.37, .34, .82), acabamento.pintura('#122b30', { roughness: .12 })); vidro.position.set(0, .34, -.62);
  casca.castShadow = casca.receiveShadow = vidro.castShadow = true; g.add(casca, vidro);
  bocas = new THREE.Mesh(juntar([...dois(l => [{ g: new THREE.CircleGeometry(.25, 24), em: [l * 1.5, .06, 2.33] }]), { g: new THREE.CircleGeometry(.36, 24), em: [0, 0, 2.31], escala: [1.1, .8, 1] }]), new THREE.MeshBasicMaterial({ color: '#fff' })); g.add(bocas);
  const fogo = new THREE.Mesh(juntar([...dois(l => [{ g: new THREE.ConeGeometry(.24, 1, 20, 6, true).translate(0, .5, 0), gira: [T, 0, 0], em: [l * 1.5, .06, 2.3] }]), { g: new THREE.ConeGeometry(.34, 1.1, 20, 6, true).translate(0, .55, 0), gira: [T, 0, 0], em: [0, 0, 2.3] }]), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uL: { value: 1 }, uT: { value: 0 }, uCor: { value: new THREE.Color('#ff9a5a') } },
    vertexShader: 'varying float k; varying vec3 n, w; uniform float uL, uT; void main() { vec3 p = position; k = max(p.z - 2.3, 0.); p.z += k * (uL - 1.) + sin(uT * 60. + p.x * 9.) * .06 * k; n = normalMatrix * normal; vec4 q = modelViewMatrix * vec4(p, 1.); w = q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: 'varying float k; varying vec3 n, w; uniform vec3 uCor; void main() { float a = pow(max(1. - k, 0.), 1.8) * pow(abs(dot(normalize(n), normalize(w))), 1.7); gl_FragColor = vec4(mix(uCor, vec3(1., .93, .82), a * a) * 4., a * .8); }' })); fogo.renderOrder = 3; g.add(fogo); g.fogo = fogo.material.uniforms;
  return g;
}
/* ---------- estação: um anel com janelas acesas ---------- */
function criarEstacao() {
  const g = new THREE.Group(), R = 62, partes = [{ g: new THREE.TorusGeometry(R, 7, 18, 96), cor: CORES.creme }, { g: new THREE.TorusGeometry(R, 7.35, 10, 96, .5).rotateZ(1), cor: CORES.nave }, { g: new THREE.TorusGeometry(R, 7.35, 10, 96, .5).rotateZ(4.1), cor: CORES.nave }, { g: new THREE.TorusGeometry(R - 13, 1.2, 8, 80), cor: CORES.grafite }], luzes = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = Math.cos(a), s = Math.sin(a); partes.push({ g: caixa(9, 13, 20, 1), em: [c * (R + 6), s * (R + 6), 0], gira: [0, 0, a], cor: i % 3 ? CORES.grafite : CORES.creme }, { g: caixa(14, 2, 2, .3), em: [c * (R - 8), s * (R - 8), 0], gira: [0, 0, a], cor: CORES.grafite }); }
  for (let i = 0; i < 150; i++) { const a = i / 150 * 6.283; if (i % 7) luzes.push({ g: new THREE.BoxGeometry(1.1, 1.5, .3), em: [Math.cos(a) * (R - 1.2), Math.sin(a) * (R - 1.2), 7.05], gira: [0, 0, a] }); if (i % 3 === 0) luzes.push({ g: new THREE.BoxGeometry(.7, .7, .7), em: [Math.cos(a) * (R - 14.4), Math.sin(a) * (R - 14.4), 0], gira: [0, 0, a] }); }
  g.add(new THREE.Mesh(juntar(partes), vestir(acabamento.vertices({ roughness: .6 }), { variacao: .25, escala: .12, objeto: true, nome: 'estacao' })), new THREE.Mesh(juntar(luzes), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(3) }))); return g;
}

/* ---------- regras ---------- */
function passo(dt) {
  if (!corpo) return; controles.ler(dt); corpo.antes(); const jogando = modo === 'voando';
  if (jogando) { if (controles.tocou('pausa')) return pausar(true); voo.tempo += dt; }
  const turbo = voo.queima > 0, alvoV = !jogando ? 26 : (46 + 22 * voo.andou / ROTA) * (turbo ? 2.1 : 1) * (voo.protege > 1.2 ? .55 : 1); voo.v = suave(voo.v, alvoV, turbo ? 4 : 1.8, dt);
  if (jogando) { voo.vx = suave(voo.vx, controles.x * 17, 7.5, dt); voo.vy = suave(voo.vy, controles.y * 13, 7.5, dt); } else { voo.vx = Math.sin(motor.tempo * .5) * 1.1; voo.vy = Math.cos(motor.tempo * .37) * .6; }
  const p = corpo.p; p.x += voo.vx * dt; p.y += voo.vy * dt; ['x', 'y'].forEach((e, i) => { if (Math.abs(p[e]) > CORREDOR[i]) { p[e] = Math.sign(p[e]) * CORREDOR[i]; voo['v' + e] = 0; } });
  corpo.q.setFromEuler(E.set(voo.vy * .022, -voo.vx * .018, -voo.vx * .045, 'YXZ'));
  const anda = voo.v * dt; if (jogando) voo.andou += anda; voo.protege = Math.max(0, voo.protege - dt); voo.tranco = Math.max(0, voo.tranco - dt * 2.4); voo.folga = Math.max(0, voo.folga - dt); if (!voo.folga) voo.seguidos = 0;
  if (jogando && controles.tocou('acao') && voo.energia >= .5 && !turbo) { voo.queima = 1; som.estalo({ grave: 2400, dura: .9, forca: .7 }); som.nota(110, { dura: 1.1, forca: .35, tipo: 'sawtooth', desliza: 3 }); recado('Impulso'); }
  if (turbo) { voo.energia -= dt / 2.6; if (voo.energia <= 0) voo.energia = voo.queima = 0; }
  for (const r of pedras) {
    const antes = r.z; r.z += anda; r.q.multiply(Q.setFromAxisAngle(r.eixo, r.gira * dt)); if (r.z > 26 + r.R) { nascer(r, -S(290, 340)); continue; }
    if (!r.vivo || !jogando || r.i >= JOGO || r.z < -r.R - 3) continue; const dx = r.x - p.x, dy = r.y - p.y, plano = Math.hypot(dx, dy), raio = r.R * .84;
    if (Math.hypot(plano, r.z) < raio + .85 && r.z < raio) { if (turbo) quebrar(r); else if (!voo.protege) { bater(r); if (modo !== 'voando') return; } }
    else if (antes < 0 && r.z >= 0) { const g = plano - raio - .85; if (g < 1.9 && !voo.protege && !turbo) raspar(r, Math.max(0, g), dx / (plano || 1), dy / (plano || 1)); }
  }
  if (jogando && ROTA - voo.andou < 700) for (const r of pedras) if (r.z < -(ROTA - voo.andou) + 90) r.vivo = false; // o anel acaba na porta da estação
  if (jogando && voo.andou >= ROTA) terminar(true);
}
const E = new THREE.Euler(), Q = new THREE.Quaternion(), D = new THREE.Object3D(), alvoCam = new THREE.Vector3();
function raspar(r, g, dx, dy) {
  voo.raspoes++; voo.seguidos = Math.min(12, voo.seguidos + 1); voo.folga = 2.6; const cheio = voo.energia >= .5; voo.energia = Math.min(1, voo.energia + .1 + .12 * (1 - g / 1.9));
  som.nota(330 * 2 ** ((voo.seguidos * 2 - 2) / 12), { dura: .35, forca: .22, tipo: 'triangle' }); som.estalo({ grave: 3200, dura: .22, forca: .35 });
  faiscas.soltar({ em: [corpo.p.x + dx * 1.7, corpo.p.y + dy * .9, -.4], n: 26, vel: [-dx * 3, -dy * 3, voo.v * .55], forca: [1, 7], tamanho: [.11, .02], vida: [.15, .5], cores: ['#ffe3b8', '#ffb070', '#e8f6f6'] });
  recado(!cheio && voo.energia >= .5 ? 'Impulso pronto' : voo.seguidos > 1 ? `Raspão x${voo.seguidos}` : 'Raspão');
}
const cacosDe = (r, n) => cacos.soltar({ em: [r.x, r.y, r.z], n, raio: r.R * .7, vel: [0, 0, voo.v * .35], forca: [2, 9 + r.R * 2], tamanho: [.12 + r.R * .13, .06], vida: [.6, 1.6], cores: ['#d3e2e2', '#a9bcbe', '#7d8a8a', '#eef6f4'] });
function quebrar(r) { r.vivo = false; voo.quebradas++; voo.tranco = Math.min(1, voo.tranco + .3); cacosDe(r, 34); som.estalo({ grave: 700, dura: .5, forca: .7 }); }
function bater(r) {
  voo.casco--; voo.protege = 2; voo.tranco = 1; voo.seguidos = 0; voo.vx = -Math.sign(r.x - corpo.p.x || 1) * 12; r.vivo = false; cacosDe(r, 40); faiscas.soltar({ em: corpo.p, n: 70, vel: [0, 0, 12], forca: [3, 14], tamanho: [.2, .03], vida: [.2, .8], cores: ['#ffd9a0', '#ff8a4a'] });
  som.estalo({ grave: 420, dura: .8, forca: 1 }); som.nota(70, { dura: .6, forca: .5, tipo: 'square', desliza: .5 }); navigator.vibrate?.(40); if (voo.casco <= 0) terminar(false); else recado(voo.casco === 1 ? 'Último casco' : 'Casco atingido');
}

/* ---------- imagem ---------- */
let relogio = 0, lente = 58; const visto = {};
const escrever = (id, v, fn) => { if (visto[id] !== v) { visto[id] = v; fn(v); } }; // só mexe na tela quando o valor muda
function quadro(dt, alfa) {
  if (!nave) return; corpo.mostrar(alfa); const p = nave.position, turbo = voo.queima > 0, atraso = voo.v * PASSO * (1 - alfa), n = malhas.map(() => 0);
  nave.visible = !(voo.protege > 0 && voo.casco > 0 && modo === 'voando' && Math.sin(motor.tempo * 34) > .55);
  for (const r of pedras) { if (!r.vivo) continue; const z = r.z - atraso, k = r.forma * 2 + (z < -34 - r.R * 6 || z > 12 ? 1 : 0); D.position.set(r.x, r.y, z); D.quaternion.copy(r.q); D.scale.setScalar(r.R * limitar((z + 335) / 40, .001, 1)); D.updateMatrix(); malhas[k].setMatrixAt(n[k]++, D.matrix); }
  malhas.forEach((m, i) => { m.count = n[i]; m.visible = n[i] > 0; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n[i] * 16); m.instanceMatrix.needsUpdate = true; });
  const falta = Math.max(0, ROTA - voo.andou); estacao.position.z = -falta - 20; estacao.rotation.z += dt * .05; estacao.visible = falta < 3200 && modo !== 'abertura'; poeira.velocidade.set(0, 0, voo.v);
  nave.fogo.uL.value = suave(nave.fogo.uL.value, turbo ? 4.6 : 1.1 + voo.v * .012, 8, dt); nave.fogo.uT.value = motor.tempo; bocas.material.color.set('#ffc890').multiplyScalar(turbo ? 9 : 4);
  som.continuo('motor', { forca: modo === 'voando' && !motor.pausado ? (turbo ? .3 : .13) : 0, tom: turbo ? 620 : 210 + voo.v * 2 });
  if (modo === 'abertura') planeta.position.set(1150, 330, -5600); else planeta.position.set(-2100, 560, -5200);
  if (!motor.posar()) moverCamera(dt); painel(dt);
}
function moverCamera(dt) {
  const p = nave.position, treme = calmo ? 0 : voo.tranco ** 2 * .35, t = motor.tempo, emPe = motor.altura > motor.largura; camera.up.set(0, 1, 0);
  if (modo === 'abertura') { camera.position.set(p.x - (emPe ? 7.4 : 8.2) + Math.sin(t * .16) * .5, p.y + 1.9, emPe ? 7.4 : 7.6); camera.lookAt(p.x - (emPe ? -.2 : 1.5), p.y + (emPe ? -2.6 : .3), emPe ? 0 : -2.3); lente = 42; }
  else { alvoCam.set(p.x * .8, p.y * .78 + 2.5, 9.4 + (voo.queima ? 2.2 : 0)); if (cortou) { camera.position.copy(alvoCam); cortou = false; } else ['x', 'y', 'z'].forEach(e => { camera.position[e] = suave(camera.position[e], alvoCam[e], 9, dt); });
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z; camera.position.x += Math.sin(t * 91) * treme; camera.position.y += Math.sin(t * 77 + 2) * treme; camera.up.set(-voo.vx * .006, 1, 0); camera.lookAt(p.x * .9, p.y * .86 + .5, -22); camera.position.set(cx + Math.sin(t * 91) * treme, cy + Math.sin(t * 77 + 2) * treme, cz); lente = suave(lente, 58 + (voo.queima ? 17 : 0), 5, dt); }
  motor.lente(lente);
}
let cortou = true;
function painel(dt) {
  if (modo !== 'voando' || (relogio += dt) < .05) return; relogio = 0; const f = Math.max(0, ROTA - voo.andou);
  escrever('falta', (f / 1000).toFixed(1).replace('.', ',') + ' km até a estação', v => { $('falta').textContent = v; $('rota').style.setProperty('--k', 1 - f / ROTA); });
  escrever('casco', voo.casco, v => { $('casco').setAttribute('aria-label', `Casco ${v} de 3`);[...$('casco').children].forEach((e, i) => e.classList.toggle('foi', i >= v)); });
  escrever('energia', Math.round(voo.energia * 50) / 50, v => $('impulso').style.setProperty('--e', v)); escrever('pronto', voo.energia >= .5 || voo.queima > 0, v => $('impulso').classList.toggle('pronto', v));
}
function recado(t) { const r = $('recado'); r.textContent = t; r.classList.add('vivo'); clearTimeout(recado.t); recado.t = setTimeout(() => r.classList.remove('vivo'), 1100); }

/* ---------- telas ---------- */
function telas(m) { modo = m; $('abertura').hidden = m !== 'abertura'; $('painel').hidden = m !== 'voando'; $('menu').hidden = m !== 'fim'; controles.soltarTudo(); }
function comecar() { Object.assign(voo, { andou: 0, v: 40, vx: 0, vy: 0, energia: .3, queima: 0, casco: 3, protege: 0, tempo: 0, raspoes: 0, quebradas: 0, seguidos: 0, folga: 0, tranco: 0 }); corpo.teleportar(new THREE.Vector3(0, 0, 0)); semear(); faiscas.limpar(); cacos.limpar(); cortou = true; motor.pausado = false; telas('voando'); recado('Passe perto do gelo'); }
function menu(titulo, texto, segue) { $('menu').hidden = false; $('painel').hidden = true; $('menu-titulo').textContent = titulo; $('menu-texto').textContent = texto; $('continuar').hidden = !segue; $('recomecar').className = segue ? '' : 'principal'; $(segue ? 'continuar' : 'recomecar').focus({ preventScroll: true }); }
function pausar(v) { if (modo !== 'voando' || v === motor.pausado) return; motor.pausado = v; controles.soltarTudo(); if (v) menu('Pausa', `${voo.raspoes} raspões até aqui.`, true); else { $('menu').hidden = true; $('painel').hidden = false; } }
function terminar(chegou) {
  telas('fim'); const t = `${voo.tempo / 60 | 0} min ${String(voo.tempo % 60 | 0).padStart(2, '0')} s`, m = memoria.ler('raspao-melhor', 0), novo = chegou && voo.raspoes > m; if (novo) memoria.gravar('raspao-melhor', voo.raspoes);
  if (chegou) { [523, 659, 784, 1047].forEach((f, i) => som.nota(f, { atraso: i * .13, dura: .9, forca: .25 })); menu('Chegou', `${voo.raspoes} raspões em ${t}. ${novo ? 'É a sua travessia mais ousada.' : `Seu recorde é ${m}.`}`); }
  else menu('Sem casco', `Faltavam ${((ROTA - voo.andou) / 1000).toFixed(1).replace('.', ',')} km. Solte o impulso quando a parede fechar: ele quebra o gelo.`);
}
$('partir').onclick = comecar; $('continuar').onclick = () => pausar(false); $('recomecar').onclick = comecar; document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(true); });
$('mudo').onclick = e => { som.silenciar(!som.mudo); e.target.textContent = som.mudo ? 'Som desligado' : 'Som ligado'; e.target.setAttribute('aria-pressed', som.mudo); };
addEventListener('keydown', e => { if (motor.pausado && (e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { e.stopImmediatePropagation(); pausar(false); } }, true);
NIVEIS.forEach((n, i) => { const b = document.createElement('button'); b.textContent = n.nome; b.onclick = () => { motor.mudarNivel(i); marcar(); }; $('niveis').append(b); }); const marcar = () => [...$('niveis').children].forEach((b, i) => b.setAttribute('aria-pressed', i === motor.nivel)); marcar();

/* ---------- montagem ---------- */
await motor.carregar([
  ['Abrindo o céu', () => {
    espaco = criarEspaco(motor, { cores: ['#0b2a2c', '#2c6664', '#c98a5a'], sol: [-.62, .42, .5], corSol: '#fff1dc', forca: 4, ambiente: 1.25, nebulosa: .62, semente: 5, raioSombra: 4.5 });
    planeta = criarPlaneta({ raio: 1500, cores: ['#d9b184', '#a9744f', '#f0dfc0'], faixas: 8, atmosfera: '#ffcf9a', anel: [1.35, 2.5], corAnel: '#cfd8d2', direcao: espaco.direcao }); planeta.rotation.set(.16, 0, -.2); scene.add(planeta);
  }],
  ['Quebrando o gelo', () => {
    const mat = vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 }), { variacao: .55, escala: .5, objeto: true, nome: 'gelo', altura: '_m(vObj * 1.6) * .22 + _m(vObj * 6.) * .05' });
    malhas = [1, 2, 3, 4].flatMap(s => [9, 3].map(d => { const m = new THREE.InstancedMesh(geoPedra(s, d), mat, TOTAL); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; }));
    for (let i = 0; i < TOTAL; i++) pedras.push({ i, q: new THREE.Quaternion(), eixo: new THREE.Vector3() }); semear();
  }],
  ['Montando a nave', () => { nave = criarNave(); scene.add(nave); corpo = new Corpo(nave); estacao = criarEstacao(); scene.add(estacao); }],
  ['Aquecendo os motores', () => {
    faiscas = criarParticulas(motor, { tipo: 'luz', quantas: 400, gravidade: 0, brilho: 6 }); cacos = criarParticulas(motor, { tipo: 'confete', quantas: 420, gravidade: 0, arrasto: .5 });
    poeira = criarCampo(motor, { quantas: 420, caixa: [46, 30, 120], tamanho: .035, risco: .035, cor: '#dcebe8', opaco: .55 });
    acabar = new Acabamento(camera); const imagem = () => { renderer.setEffects([acabar]); Object.assign(acabar.ajuste, { exposicao: 1.05, brilho: .15, vinheta: .3 }); acabar.ajuste.sombras.set('#eaf6f4'); acabar.ajuste.luzes.set('#fff8ec'); }; motor.ao('nivel', imagem); imagem();
  }],
]);
telas('abertura'); $('partir').focus({ preventScroll: true });

/* ---------- para os testes ---------- */
const ir = (andou, extra) => { cena.olhar(); comecar(); Object.assign(voo, { andou, v: 60 }, extra); semear(); };
Object.assign(cena.vistas, {
  abertura() { cena.olhar(); }, voo() { ir(1500); }, meio() { ir(3600, { energia: .7 }); }, impulso() { ir(4200, { energia: 1, queima: 1 }); }, chegada() { ir(ROTA - 420); }, porta() { ir(ROTA - 170); }, nave() { ir(900); cena.olhar([3.6, 2.2, 4.6], [0, 0, 0]); }, frente() { ir(900); cena.olhar([-3.4, 1.3, -5.2], [0, 0, 0]); }, pausa() { ir(2000); pausar(true); }, fim() { ir(5000, { raspoes: 23, tempo: 96 }); terminar(true); },
});
cena.estado = () => ({ modo, x: corpo.p.x, y: corpo.p.y, andou: voo.andou, v: voo.v, energia: voo.energia, casco: voo.casco, raspoes: voo.raspoes, quebradas: voo.quebradas, tempo: voo.tempo });
cena.comecar = comecar; cena.imagem = acabar.ajuste;
/* Piloto: olha as pedras que chegam em até 1,3 s e escolhe, numa grade, o lugar mais seguro que dá tempo de alcançar. */
cena.robo = liga => {
  let conta = 0, alvo = [0, 0];
  controles.robo = !liga ? null : () => {
    if (conta++ % 5 === 0) { let menor = 1e9; const p = corpo.p, L = pedras.filter(r => r.vivo && r.i < JOGO && r.z > -voo.v * 1.3 && r.z < r.R + 2);
      for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) { const x = i * 2.8, y = j * 2.3; let c = Math.hypot(x, y) * .12 + Math.hypot(x - p.x, y - p.y) * .1; for (const r of L) { const t = Math.max(.02, -r.z / voo.v), a = 1 - Math.exp(-t * 3.2), g = Math.hypot(p.x + (x - p.x) * a - r.x, p.y + (y - p.y) * a - r.y) - r.R * .84 - .85; if (g < .5) c += (.5 - g) * 30 / (t + .25) + 20 / (t + .2); } if (c < menor) { menor = c; alvo = [x, y]; } } }
    return { x: (alvo[0] - corpo.p.x) * .5, y: (alvo[1] - corpo.p.y) * .5, acao: voo.energia > .95 && conta % 7 === 0 };
  };
};
