/* Térmica: exemplo de jogo montado com as peças. Troque o mundo, o veículo e as regras; o resto já funciona. */
import * as THREE from 'three';
import { criarMotor, Corpo, NIVEIS, sorteio, suave, limitar, memoria } from './pecas/motor.js';
import { Acabamento } from './pecas/efeitos.js';
import { criarCeu } from './pecas/ceu.js';
import { criarTerreno, ondulacao } from './pecas/terreno.js';
import { criarAgua } from './pecas/agua.js';
import { povoar } from './pecas/povoar.js';
import { criarRelva } from './pecas/relva.js';
import { juntar, amassar, cano } from './pecas/geometria.js';
import { vestir, acabamento, COMUNS } from './pecas/materiais.js';
import { criarControles } from './pecas/controles.js';
import { criarSom } from './pecas/som.js';

const $ = id => document.getElementById(id), { smoothstep, lerp } = THREE.MathUtils, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const motor = criarMotor({ tela: $('tela'), fov: 58, horizontalMinimo: 50, perto: .4, longe: 1700, chave: 'termica', passo, quadro });
const { scene, camera, renderer } = motor;
const som = criarSom(), controles = criarControles({ area: $('toque'), manche: $('manche'), livre: () => modo === 'voando' && !motor.pausado });
let modo = 'carregando', ceu, terreno, mata, relva, acabar, fixaSombra = V();

/* ---------- o mundo: chapadas em volta de um rio que abre num lago ---------- */
const N = ondulacao(11), S = sorteio(4);
const rio = x => 105 * Math.sin(x * .0052 + .6) + 38 * Math.sin(x * .013);
function altura(x, z) {
  const d = Math.abs(z - rio(x)), largura = 24 + 74 * Math.exp(-(((x + 30) / 140) ** 2)), beira = Math.max(Math.abs(x), Math.abs(z));
  const m = N(x * .0036, z * .0036, 4) + .05 * (N(x * .045, z * .045, 2) - .5) + .3 * smoothstep(beira, 470, 640) - .2 * (1 - smoothstep(d, 30, 210));
  let h = 4 + 12 * N(x * .009, z * .009, 4);
  h += 82 * smoothstep(m, .535, .585) + 50 * smoothstep(m, .64, .675) + 9 * N(x * .02, z * .02, 3) * smoothstep(m, .54, .6);
  return lerp(h, -7, 1 - smoothstep(d + 8 * N(x * .03, z * .03, 2), largura * .45, largura * 1.25));
}
const TINTA = Object.fromEntries(Object.entries({ areia: '#c9a877', mata: '#47662a', campo: '#8b9145', rocha: '#a85a37', topo: '#8f8f4a' }).map(([k, v]) => [k, new THREE.Color(v)]));
function corDoChao(x, z, y, inclina, c) {
  const n = N(x * .013, z * .013, 3);
  c.copy(TINTA.mata).lerp(TINTA.campo, smoothstep(n, .42, .66)).lerp(TINTA.topo, smoothstep(y, 60, 90) * .8);
  c.lerp(TINTA.rocha, smoothstep(inclina, .16, .34)); c.lerp(TINTA.areia, 1 - smoothstep(y, .8, 3.4));
}
/* Camadas do arenito e escorridos da chuva: feitos por pixel, porque a malha (5 m) é grossa demais para desenhar isso. */
const ROCHA = {
  fragmento: `{ float q = smoothstep(.14, .34, _inc), y = vMundo.y + _f(vMundo.xz * .02) * 14.;
    float camada = _n(vec2(y * .34, 3.)) * .5 + _n(vec2(y * 1.1, 9.)) * .32 + _n(vec2(y * 3.7, 5.)) * .18, escorre = _f(vec2(dot(vMundo.xz, vec2(.21, .27)), y * .012) * 1.6);
    vec3 r = mix(diffuseColor.rgb * vec3(.5, .42, .42), diffuseColor.rgb * vec3(1.45, 1.55, 1.6), smoothstep(.25, .75, camada));
    diffuseColor.rgb = mix(diffuseColor.rgb, r * mix(1., .62, smoothstep(.55, .75, escorre)), q);
    diffuseColor.rgb *= 1. + (1. - q) * (_n(vMundo.xz * 1.7) * _n(vMundo.xz * .6) - .25) * .5; }`,
  altura: `mix(_n(vMundo.xz * 1.7) * .1, _n(vec2((vMundo.y + _f(vMundo.xz * .02) * 14.) * 1.1, 9.)) * .8 + _f(vMundo.xz * .35 + vMundo.y * .11) * 1.1, smoothstep(.14, .34, _inc))`,
};

/* ---------- vegetação: três versões de cada planta, da mais rica à mais simples ---------- */
function plantas() {
  const copa = (r, d, s, em, cor, a = .82) => ({ g: amassar(r, d, .13, s, a), em, cor, base: [em[1] - r, em[1] + r * .7, .55] });
  const tronco = (r, h, l) => ({ g: new THREE.CylinderGeometry(r * .6, r, h, l, 1, true), em: [0, h / 2 - .3, 0], cor: '#6e5a48', fixa: true });
  const palma = (n, l) => {
    const p = []; for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + (i % 2) * .2, c = Math.cos(a), s = Math.sin(a), P = (r, y, o) => [c * r - s * o, 8.6 + y, s * r + c * o], cai = i % 2 ? .4 : 0;
      const A = P(0, 0, 0), B = P(1.5, .75 - cai, l), C = P(1.5, .75 - cai, -l), D = P(3, -.7 - cai, 0); p.push(...A, ...B, ...C, ...B, ...D, ...C);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
    const n2 = g.attributes.normal; for (let i = 0; i < n2.count; i++) if (n2.getY(i) < 0) n2.setXYZ(i, -n2.getX(i), -n2.getY(i), -n2.getZ(i)); return g;
  };
  return {
    arvore: { troca: [90, 230], some: 760, sombra: true, niveis: [
      juntar([tronco(.34, 3.4, 6), copa(2.3, 2, 1, [0, 4.9, 0], '#e8efd8'), copa(1.7, 2, 2, [1.6, 4.1, .5], '#d3dec0'), copa(1.6, 1, 3, [-1.4, 4.2, -.7], '#c8d5b2'), copa(1.3, 1, 4, [.2, 6.4, .3], '#fbfff0')]),
      juntar([tronco(.36, 3.2, 3), copa(2.5, 0, 1, [0, 4.8, 0], '#dfe8cc'), copa(1.9, 0, 2, [1.3, 4.3, .2], '#cfdab9')]),
      juntar([copa(2.9, 0, 1, [0, 4.1, 0], '#d6e0c2', .95)])] },
    palmeira: { troca: [90, 220], some: 640, sombra: true, niveis: [
      juntar([{ ...tronco(.24, 9, 7) }, { g: palma(13, .42), cor: '#dbe6c0', base: [7, 9.4, .5] }, { g: amassar(.6, 0, .1, 2), em: [0, 8.4, 0], cor: '#8a7a4a' }]),
      juntar([{ ...tronco(.24, 9, 4) }, { g: palma(8, .55), cor: '#d3dfb8' }]), juntar([{ ...tronco(.26, 9, 3) }, { g: palma(5, .8), cor: '#cbd8ae' }])] },
    arbusto: { troca: [55, 120], some: 260, sombra: false, niveis: [juntar([copa(.95, 1, 5, [0, .45, 0], '#e2e8cc'), copa(.7, 1, 6, [.8, .3, .3], '#cfd8b4')]), juntar([copa(1.1, 0, 5, [0, .4, 0], '#d6deba')])] },
    pedra: { troca: [80, 200], some: 420, sombra: true, material: vestir(acabamento.vertices({ roughness: .95 }), { variacao: .25, escala: .4 }), niveis: [
      juntar([{ g: amassar(1.5, 1, .22, 7, .7), em: [0, .4, 0], cor: '#857a6c', base: [-.4, 1, .5] }], { facetado: true }), juntar([{ g: amassar(1.6, 0, .2, 7, .7), em: [0, .4, 0], cor: '#7d7265' }], { facetado: true })] },
  };
}
/* Manchas pequenas de claro e escuro na copa: de perto lembram folhas, de longe tiram a cara de bola lisa. */
const FOLHAS = 'diffuseColor.rgb *= .72 + .56 * _n(vec2(vMundo.x + vMundo.y * .7, vMundo.z - vMundo.y * .6) * 2.6) * (.6 + .8 * _n(vMundo.xz * 6.3 + vMundo.y * 5.));';
/* A mata nasce em manchas: um centro e a turma em volta. Espalhar árvore por igual parece pomar, não mato. */
function semear() {
  const itens = []; const verdes = ['#6f9a3f', '#5b8a3a', '#7fa548', '#4f7a35', '#8aa84f'];
  for (let i = 0; i < 620; i++) {
    const cx = S(-640, 640), cz = S(-640, 640), beira = Math.abs(cz - rio(cx)), turma = beira < 170 ? S(8, 24) : S(3, 13), raio = S(9, 30);
    for (let j = 0; j < turma; j++) {
    const a = S(0, 6.283), r = raio * Math.sqrt(S()), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = terreno.em(x, z), sobe = 1 - terreno.normal(x, z).y; if (y < 1.6 || sobe > .2) continue;
    const alto = y > 62; let t = alto ? (S() < .55 ? 'arbusto' : S() < .3 ? 'pedra' : 'arvore') : r > raio * .8 ? (S() < .75 ? 'arbusto' : 'pedra') : 'arvore';
    if (beira < 130 && y < 12 && S() < .22) t = 'palmeira';
    const cor = t === 'pedra' ? null : t === 'arvore' && S() < .05 ? '#ffc21f' : verdes[S(0, 5) | 0]; // o amarelo é o ipê
    itens.push({ t, x, y: y - .15, z, giro: S(0, 6.283), escala: S(.75, 1.35) * (t === 'arvore' ? 1.25 : 1), cor: cor && new THREE.Color(cor).offsetHSL(S(-.015, .015), 0, S(-.03, .03)).getStyle() });
  } }
  return itens;
}

/* ---------- asa-delta ---------- */
function criarAsa() {
  const g = new THREE.BufferGeometry(), nu = 26, nv = 6, p = [], c = [], t = [], cor = new THREE.Color();
  const faixas = ['#fff1d6', '#ffb52e', '#ff6a2b', '#d93a4f', '#7c2a55'];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu * 2 - 1, a = Math.abs(u), v = j / nv, frente = -1.7 + a * 3, tras = 1.2 - .25 * a + .75 * a * a;
    p.push(u * 5.1, .14 * Math.sin(Math.PI * Math.min(1, v * 1.2)) * (1.25 - a) - .28 * a * a + .1 * Math.cos(u * 26) * v * .25, lerp(frente, tras, v));
    cor.set(faixas[Math.min(4, a * 5.2 | 0)]); c.push(cor.r, cor.g, cor.b);
    if (i < nu && j < nv) { const k = i * (nv + 1) + j; t.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(t); g.computeVertexNormals();
  const vela = new THREE.Mesh(g, acabamento.vertices({ side: THREE.DoubleSide, roughness: .55 }));
  const T = (a, b, r = .022, cor = '#c9ced6') => ({ g: cano([a, a.map((v, i) => (v + b[i]) / 2), b], r, 6), cor });
  const corpo = juntar([
    T([0, 0, -1.7], [0, .02, 1.5], .035), T([0, .05, -1.68], [5.05, -.24, 1.3], .035), T([0, .05, -1.68], [-5.05, -.24, 1.3], .035),
    T([0, 0, -.3], [.66, -1.45, -.8]), T([0, 0, -.3], [-.66, -1.45, -.8]), T([-.66, -1.45, -.8], [.66, -1.45, -.8], .026, '#2a2d33'), T([0, 0, -.2], [0, .95, -.2], .025),
    ...[[.66, 1], [-.66, -1]].flatMap(([x, l]) => [T([x, -1.45, -.8], [l * 3.3, -.1, .4], .007), T([x, -1.45, -.8], [0, 0, -1.7], .007), T([0, .95, -.2], [l * 3.3, -.05, .4], .006)]), T([0, .95, -.2], [0, 0, 1.45], .006),
    { g: new THREE.CapsuleGeometry(.23, 1.25, 6, 14), gira: [Math.PI / 2 + .06, 0, 0], em: [0, -1.02, .25], cor: '#24405c' }, { g: new THREE.CapsuleGeometry(.235, .3, 4, 14), gira: [Math.PI / 2 + .06, 0, 0], em: [0, -1, -.12], cor: '#ff6a2b' },
    { g: new THREE.SphereGeometry(.19, 18, 12), em: [0, -.92, -.78], cor: '#fff1d6' }, { g: new THREE.SphereGeometry(.17, 14, 8), em: [0, -.95, -.84], cor: '#1a1c22' },
    ...[1, -1].map(l => ({ g: cano([[l * .2, -1.02, -.42], [l * .42, -1.22, -.55], [l * .4, -1.43, -.79]], .055, 8), cor: '#24405c' })), T([0, 0, -.05], [0, -.85, .05], .012, '#ff6a2b'),
  ]);
  const estrutura = new THREE.Mesh(corpo, acabamento.vertices({ roughness: .5, metalness: .1 })), asa = new THREE.Group();
  for (const m of [vela, estrutura]) { m.castShadow = m.receiveShadow = true; asa.add(m); }
  scene.add(asa); return asa;
}

/* ---------- argolas, térmicas e urubus ---------- */
const ARGOLAS = [[-150, 62, 40], [-310, 88, -60], [-420, 120, -250], [-215, 150, -330], [-20, 118, -250], [150, 64, -130], [330, 96, -245], [445, 128, -40], [330, 74, 130], [120, 46, 175], [-60, 104, 330], [-330, 132, 300]];
const TERMICAS = [[-250, 40], [-60, -190], [280, -60], [90, 270], [-380, 170]];
let argolas, pontos, urubus, faiscas; const feitas = new Set();
function criarObjetivos() {
  argolas = new THREE.InstancedMesh(new THREE.TorusGeometry(10, .5, 10, 56), new THREE.MeshBasicMaterial(), ARGOLAS.length); argolas.frustumCulled = false;
  const d = new THREE.Object3D();
  ARGOLAS.forEach(([x, y, z], i) => { const [a, , b] = ARGOLAS[(i + 1) % 12], [c, , e] = ARGOLAS[(i + 11) % 12]; ARGOLAS[i][3] = Math.atan2(a - c, b - e); d.position.set(x, y, z); d.rotation.set(0, ARGOLAS[i][3], 0); d.updateMatrix(); argolas.setMatrixAt(i, d.matrix); });
  pintarArgolas(); scene.add(argolas);
  const n = 70, P = [], F = []; TERMICAS.forEach(([x, z]) => { const y = terreno.em(x, z); for (let i = 0; i < n; i++) { P.push(x, y, z); F.push(S(), S(6, 26), S(0, 6.28)); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('f', new THREE.Float32BufferAttribute(F, 3));
  pontos = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTempo: COMUNS.uTempo, uCor: { value: new THREE.Color('#ffdf9a') }, uH: { value: 900 } },
    vertexShader: 'attribute vec3 f; uniform float uTempo, uH; varying float a; void main() { float k = fract(f.x + uTempo * .055), g = f.z + uTempo * .5 + k * 5.; vec3 p = position + vec3(cos(g) * f.y * (1. - k * .35), k * 200., sin(g) * f.y * (1. - k * .35)); vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(uH * .42 / -m.z, 1.5, 9.); a = smoothstep(0., .12, k) * smoothstep(1., .7, k) * smoothstep(620., 260., -m.z); }',
    fragmentShader: 'uniform vec3 uCor; varying float a; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(uCor * 1.15, a * smoothstep(.5, .1, d) * .75); }' }));
  pontos.frustumCulled = false; scene.add(pontos);
  const u = new THREE.BufferGeometry(); // urubu planando: corpo e duas asas em V aberto
  u.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.5, .9, .16, -.12, 0, 0, .28, .9, .16, -.12, 1.9, .34, .16, .75, .1, .3, .9, .16, -.12, .75, .1, .3, 0, 0, .28, 0, 0, -.5, 0, 0, .28, -.9, .16, -.12, -.9, .16, -.12, -.75, .1, .3, -1.9, .34, .16, -.9, .16, -.12, 0, 0, .28, -.75, .1, .3, 0, .02, .2, .2, 0, .75, -.2, 0, .75], 3)); u.computeVertexNormals();
  urubus = new THREE.InstancedMesh(u, new THREE.MeshStandardMaterial({ color: '#17151a', roughness: .8, side: THREE.DoubleSide }), 20); urubus.frustumCulled = false; scene.add(urubus);
  faiscas = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(360), 3)), new THREE.PointsMaterial({ color: new THREE.Color('#ffc24a').multiplyScalar(4), size: 1.1, transparent: true, depthWrite: false })); faiscas.frustumCulled = false; faiscas.visible = false; faiscas.v = new Float32Array(360); scene.add(faiscas);
}
function pintarArgolas() { const viva = new THREE.Color('#ff9a3c').multiplyScalar(2.6), feita = new THREE.Color('#6b4a4a').multiplyScalar(.5); ARGOLAS.forEach((_, i) => argolas.setColorAt(i, feitas.has(i) ? feita : viva)); argolas.instanceColor.needsUpdate = true; }

/* ---------- voo ---------- */
const voo = { v: 18, rumo: 0, arf: -.06, rol: 0, sobe: 0, tempo: 0, quedas: 0 }, volta = { p: V(-40, 120, 120), rumo: 1.2 }; let asa, corpo, giraRobo = 1;
const frente = (r = voo.rumo) => V(-Math.sin(r), 0, -Math.cos(r)), giro = new THREE.Euler(0, 0, 0, 'YXZ');
const termica = p => TERMICAS.reduce((s, [x, z]) => s + 11 * Math.exp(-(((p.x - x) ** 2 + (p.z - z) ** 2) / 44 ** 2)), 0) * smoothstep(225 - p.y, 0, 40);
function voar(dt, x, y) {
  corpo.antes();
  voo.rol = suave(voo.rol, x * .95, 2.8, dt);
  let mira = -.06 + y * (y > 0 ? .36 : .46); if (voo.v < 12.5) mira = Math.min(mira, -.22); // devagar demais: o bico cai sozinho
  voo.arf = suave(voo.arf, mira, 2.3, dt);
  voo.rumo -= 9.8 * Math.tan(voo.rol) / Math.max(voo.v, 13) * dt;
  voo.v = limitar(voo.v + (-9.8 * Math.sin(voo.arf) - .0023 * voo.v ** 2 * (1 + .5 * voo.rol ** 2)) * dt, 8, 52);
  voo.sobe = voo.v * Math.sin(voo.arf) - .35 + termica(corpo.p);
  corpo.p.addScaledVector(frente(), voo.v * Math.cos(voo.arf) * dt); corpo.p.y += voo.sobe * dt;
  corpo.q.setFromEuler(giro.set(voo.arf, voo.rumo, -voo.rol));
}
function passo(dt) {
  controles.ler(dt); COMUNS.uTempo.value += dt; if (controles.tocou('pausa')) pausar(true);
  if (modo === 'abertura') { voar(dt, -.52, .06 + limitar((118 - corpo.p.y) * .02, -.25, .2)); return; }
  if (modo !== 'voando') return;
  const antes = corpo.p.clone(); voar(dt, controles.x, controles.y); voo.tempo += dt;
  const p = corpo.p, beira = Math.max(Math.abs(p.x), Math.abs(p.z));
  if (beira > 610) { const r = Math.atan2(p.x, p.z), d = Math.atan2(Math.sin(r - voo.rumo), Math.cos(r - voo.rumo)); voo.rumo += limitar(d, -1, 1) * 1.6 * dt; if (beira > 650) p.multiplyScalar(650 / beira); recado('Fim do vale'); }
  ARGOLAS.forEach(([x, y, z, g], i) => {
    if (feitas.has(i)) return; const nx = Math.sin(g), nz = Math.cos(g), a = (antes.x - x) * nx + (antes.z - z) * nz, b = (p.x - x) * nx + (p.z - z) * nz;
    if (a * b <= 0 && Math.hypot(p.x - x, p.y - y, p.z - z) < 10.5) pegar(i);
  });
  if (p.y < Math.max(0, terreno.em(p.x, p.z)) + 1.3) pousar();
}
function pegar(i) {
  feitas.add(i); pintarArgolas(); const [x, y, z] = ARGOLAS[i]; volta.p.set(x, y + 6, z); volta.rumo = voo.rumo; voo.v += 5;
  [0, 4, 7].forEach((s, k) => som.nota(440 * 2 ** ((s + feitas.size % 6 * 2) / 12), { atraso: k * .07, dura: .7, forca: .22 }));
  const P = faiscas.geometry.attributes.position; for (let k = 0; k < 120; k++) { const a = k / 120 * 6.283, c = Math.cos(a) * 10, s = Math.sin(a) * 10; P.setXYZ(k, x + c * Math.cos(ARGOLAS[i][3]), y + s, z - c * Math.sin(ARGOLAS[i][3])); faiscas.v.set([c * S(.2, .9), s * S(.2, .9), S(-4, 4)], k * 3); } P.needsUpdate = true; faiscas.visible = true; faiscas.t = 0;
  if (feitas.size === 12) return chegar(); recado(feitas.size === 11 ? 'Falta uma!' : ['Isso!', 'Boa!', 'Linda!', 'Na mosca!'][feitas.size % 4]);
}
/* quanto o relevo invade a rota nos próximos d metros (negativo = caminho livre) */
const morro = (p, r, d) => { let m = -1e9; for (let s = 20; s <= d; s += 20) m = Math.max(m, terreno.em(p.x - Math.sin(r) * s, p.z - Math.cos(r) * s) + 9 + s * .07 - p.y); return m; };
/* Volta sempre com caminho livre: sem isto, quem bate num paredão renasce de cara para ele e cai para sempre. */
function renascer() {
  corpo.p.copy(volta.p); let rumo = volta.rumo;
  for (let sobe = 0; sobe < 6; sobe++) { const k = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6].find(k => morro(corpo.p, volta.rumo + k * .52, 180) < 0); if (k !== undefined) { rumo += k * .52; break; } corpo.p.y += 20; }
  Object.assign(voo, { v: 20, rumo, arf: 0, rol: 0 }); corpo.q.setFromEuler(giro.set(0, voo.rumo, 0)); corpo.antes(); cam.rumo = voo.rumo; cam.arf = 0;
}
function pousar() { voo.quedas++; som.estalo({ grave: 700 }); recado(corpo.p.y < 2.5 ? 'Na água! De volta ao ar' : 'Pousou! De volta ao ar'); voo.tempo += 5; renascer(); }

/* ---------- câmera, painel e telas ---------- */
const cam = { rumo: 0, arf: 0, rol: 0 }; let relogio = 0;
function moverCamera(dt) {
  const p = asa.position; let abre = 58;
  if (modo === 'abertura') { // a asa fica à direita do título (ou acima dele, no celular em pé)
    const a = motor.tempo * .07 + 2.2, w = motor.largura, h = motor.altura, em_pe = w < h;
    camera.position.set(p.x + Math.sin(a) * 15, p.y + 3.4, p.z + Math.cos(a) * 15); camera.up.set(0, 1, 0); camera.lookAt(p.x, p.y - .4, p.z);
    camera.setViewOffset(w, h, em_pe ? 0 : -w * .2, em_pe ? h * .22 : 0, w, h); return;
  }
  if (camera.view) camera.clearViewOffset();
  cam.rumo = suave(cam.rumo, voo.rumo, 3.4, dt); cam.arf = suave(cam.arf, voo.arf, 2.6, dt); cam.rol = suave(cam.rol, voo.rol, 3, dt);
  const f = frente(cam.rumo), longe = 9.6 + voo.v * .05; camera.position.copy(p).addScaledVector(f, -longe * Math.cos(cam.arf)); camera.position.y += 2.7 - Math.sin(cam.arf) * longe * .9;
  camera.position.y = Math.max(camera.position.y, Math.max(0, terreno.em(camera.position.x, camera.position.z)) + 1.6);
  camera.up.set(0, 1, 0); camera.lookAt(p.x + f.x * 16, p.y + 1.1 + Math.sin(cam.arf) * 12, p.z + f.z * 16); camera.rotateZ(-cam.rol * .32); abre += smoothstep(voo.v, 18, 48) * 16; motor.lente(abre);
}
function quadro(dt, alfa) {
  if (!asa) return; corpo.mostrar(alfa); if (!motor.posar()) moverCamera(dt); else if (camera.view) camera.clearViewOffset();
  const d = quadro.d ??= new THREE.Object3D();
  for (let i = 0; i < 20; i++) { const [x, z] = TERMICAS[i % 5], a = COMUNS.uTempo.value * (.32 + (i % 3) * .04) + i * 2.1, r = 17 + (i * 7) % 15, y = terreno.em(x, z) + 60 + (i * 37) % 95; d.position.set(x + Math.cos(a) * r, y + Math.sin(a * .7) * 4, z + Math.sin(a) * r); d.rotation.set(0, -a + Math.PI, .32, 'YXZ'); d.scale.setScalar(1.25); d.updateMatrix(); urubus.setMatrixAt(i, d.matrix); } urubus.instanceMatrix.needsUpdate = true;
  if (faiscas.visible) { faiscas.t += dt; const P = faiscas.geometry.attributes.position, q = Math.exp(-dt * 1.5); for (let i = 0; i < 360; i++) { P.array[i] += faiscas.v[i] * dt; faiscas.v[i] *= q; } P.needsUpdate = true; faiscas.material.opacity = Math.max(0, 1 - faiscas.t / 1.3); faiscas.visible = faiscas.t < 1.3; }
  terreno.atualizar(); relva.atualizar(); mata.atualizar(motor.fixa ? camera.position : asa.position);
  pontos.material.uniforms.uH.value = renderer.domElement.height;
  if (modo === 'voando') { som.continuo('vento', { forca: motor.pausado ? 0 : .04 + (voo.v / 52) ** 2 * .5, tom: 260 + voo.v * 22 }); painel(dt); }
}
const alvo2 = V();
function painel(dt) {
  let perto = -1, dm = 1e9; ARGOLAS.forEach(([x, y, z], i) => { if (!feitas.has(i)) { const d = asa.position.distanceTo(alvo2.set(x, y, z)); if (d < dm) { dm = d; perto = i; } } });
  if (perto >= 0) { // aponta a argola mais próxima; fora da tela, a seta encosta na borda
    alvo2.set(...ARGOLAS[perto].slice(0, 3)).applyMatrix4(camera.matrixWorldInverse); const atras = alvo2.z > 0; alvo2.applyMatrix4(camera.projectionMatrix); let x = alvo2.x, y = alvo2.y + .02; if (atras) { x = -x * 9; y = -y * 9; }
    const fora = Math.max(Math.abs(x) / .86, y > 0 ? y / .7 : -y / .42), k = fora > 1 ? 1 / fora : 1, w = motor.largura, h = motor.altura; $('alvo').style.transform = `translate(${(x * k + 1) * w / 2}px, ${(1 - y * k) * h / 2 - (k < 1 ? 0 : 46)}px) translate(-50%, -50%)`;
    $('alvo').style.setProperty('--a', k < 1 ? `${Math.atan2(-y, x) * 57.3 - 90}deg` : '0deg');
  }
  if ((relogio += dt) < .1) return; relogio = 0; const t = voo.tempo, chao = Math.max(0, terreno.em(corpo.p.x, corpo.p.z));
  $('n-argolas').textContent = feitas.size; $('tempo').textContent = `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`; $('altura').textContent = Math.round(corpo.p.y - chao); $('velocidade').textContent = Math.round(voo.v * 3.6);
  $('subida').textContent = voo.sobe.toFixed(1).replace('.', ',').replace('-', '−'); $('vario').classList.toggle('sobe', voo.sobe > .4); $('alvo').lastElementChild.textContent = Math.round(dm) + ' m';
}
function recado(t) { const r = $('recado'); if (r.textContent !== t || !r.classList.contains('vivo')) r.textContent = t; r.classList.add('vivo'); clearTimeout(recado.t); recado.t = setTimeout(() => r.classList.remove('vivo'), 1500); }
function telas(m) { modo = m; $('abertura').hidden = m !== 'abertura'; $('painel').hidden = m !== 'voando'; $('menu').hidden = true; controles.soltarTudo(); }
function comecar() { feitas.clear(); pintarArgolas(); volta.p.set(-20, 105, 150); volta.rumo = 1.15; voo.tempo = voo.quedas = 0; telas('voando'); motor.pausado = false; renascer(); recado('Siga os urubus'); }
function pausar(v) { if (modo !== 'voando' || v === motor.pausado) return; motor.pausado = v; $('menu').hidden = !v; $('painel').hidden = v; controles.soltarTudo(); if (v) { $('menu-titulo').textContent = 'Pausa'; $('menu-texto').textContent = `${feitas.size} de 12 argolas.`; $('continuar').hidden = false; $('continuar').focus(); } }
function chegar() { const m = memoria.ler('termica-melhor', 0), t = voo.tempo, f = v => `${v / 60 | 0} min ${String(v % 60 | 0).padStart(2, '0')} s`, novo = !m || t < m; if (novo) memoria.gravar('termica-melhor', t); telas('fim'); motor.pausado = true; $('menu').hidden = false; $('menu-titulo').textContent = 'Completo!'; $('menu-texto').textContent = `As 12 argolas em ${f(t)}. ${novo ? 'É o seu melhor voo.' : `Seu melhor é ${f(m)}.`}`; $('continuar').hidden = true; $('recomecar').focus(); }
$('voar').onclick = comecar; $('continuar').onclick = () => pausar(false); $('recomecar').onclick = comecar;
$('mudo').onclick = e => { som.silenciar(!som.mudo); e.target.textContent = som.mudo ? 'Som desligado' : 'Som ligado'; e.target.setAttribute('aria-pressed', som.mudo); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(true); });
addEventListener('keydown', e => { if (motor.pausado && !$('continuar').hidden && (e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { e.stopImmediatePropagation(); pausar(false); } }, true);
NIVEIS.forEach((n, i) => { const b = document.createElement('button'); b.textContent = n.nome; b.onclick = () => { motor.mudarNivel(i); marcar(); }; $('niveis').append(b); });
const marcar = () => [...$('niveis').children].forEach((b, i) => b.setAttribute('aria-pressed', i === motor.nivel)); marcar();

/* ---------- montagem ---------- */
await motor.carregar([
  ['Levantando as chapadas', () => { terreno = criarTerreno(motor, { tamanho: 1400, celula: 5, altura, cor: corDoChao, material: vestir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), { variacao: .3, escala: .05, ...ROCHA }) }); }],
  ['Plantando a mata', () => { mata = povoar(motor, { tipos: plantas(), itens: semear(), terreno, material: vestir(acabamento.vertices(), { vento: .5, variacao: .1, escala: .08, fragmento: FOLHAS }) }); }],
  ['Enchendo o rio', () => { criarAgua(motor, { terreno, tamanho: 1400 }); relva = criarRelva(motor, { terreno, onde: 'step(1.8, _y) * step(_y, 58.) * step(_sobe, .16) * smoothstep(.25, .6, _n(_w * .11))' }); }],
  ['Montando a asa', () => { asa = criarAsa(); asa.position.set(-215, 118, 40); corpo = new Corpo(asa); criarObjetivos(); }],
  ['Esperando o fim da tarde', () => {
    ceu = criarCeu(motor, { hora: 17, nuvens: .5, nevoa: .00115, raioSombra: 34 });
    acabar = new Acabamento(camera, { oclusao: motor.q.oclusao }); renderer.setEffects([acabar]);
    const imagem = () => { acabar.usarOclusao = motor.q.oclusao; renderer.setEffects([acabar]); Object.assign(acabar.ajuste, { exposicao: ceu.exposicao, raio: 1.6 }); acabar.ajuste.sombras.set('#f1f0ff'); acabar.ajuste.luzes.set('#fff6ea'); };
    motor.ao('nivel', imagem); imagem();
  }],
]);
telas('abertura'); $('voar').focus({ preventScroll: true });

/* ---------- para os testes: vistas, estado e um piloto automático que termina o jogo ---------- */
Object.assign(cena.vistas, {
  abertura() { cena.olhar(); }, vale() { cena.olhar([-330, 74, 150], [60, 26, -40]); }, paredao() { cena.olhar([-20, 46, -60], [-200, 62, -260]); },
  lago() { cena.olhar([70, 5, 70], [-90, 12, -10]); }, chao() { cena.olhar([-120, terreno.em(-120, 160) + 2.2, 160], [-40, 14, 60]); }, alto() { cena.olhar([20, 240, 420], [0, 20, -60]); },
  voo() { cena.olhar(); if (modo !== 'voando') comecar(); pausar(false); }, pausa() { cena.vistas.voo(); pausar(true); },
});
cena.estado = () => ({ modo, x: corpo.p.x, y: corpo.p.y, z: corpo.p.z, v: voo.v, rumo: voo.rumo, arf: voo.arf, rol: voo.rol, argolas: feitas.size, tempo: voo.tempo, quedas: voo.quedas });
cena.comecar = comecar; cena.imagem = acabar.ajuste; cena.ceu = ceu;
/* Piloto: vai à argola que custa menos; sem altura para chegar, sobe na térmica mais próxima; morro na frente, desvia. */
cena.robo = (liga = true) => {
  let sobe = false;
  controles.robo = !liga ? null : () => {
    const p = corpo.p; let custo = 1e9, a = null;
    ARGOLAS.forEach(([x, y, z], i) => { if (feitas.has(i)) return; const d = Math.hypot(x - p.x, z - p.z), falta = y + d * .085 - p.y, c = d + Math.max(0, falta) * 5; if (c < custo) { custo = c; a = { x, y, z, d, falta }; } });
    if (!a) return {};
    sobe = sobe ? a.falta > -10 && p.y < 205 : a.falta > 3;
    let ax = a.x, az = a.z, y = limitar((Math.atan2(a.y - p.y, Math.max(a.d, 25)) + .06) / .46, -1, .3);
    if (sobe) {
      const T = TERMICAS.reduce((b, t) => { const d = Math.hypot(t[0] - p.x, t[1] - p.z), c = d + Math.max(0, terreno.em(t[0], t[1]) + 14 + d * .085 - p.y) * 30; return c < b.c ? { x: t[0], z: t[1], d, c } : b; }, { c: 1e12 });
      ax = T.x; az = T.z; y = .1; if (T.d < 46) return { x: .78 + (T.d - 16) * .012, y };
    }
    const alvo = Math.atan2(p.x - ax, p.z - az), erro = r => Math.atan2(Math.sin(r - alvo), Math.cos(r - alvo)); let rumo = alvo;
    if (morro(p, alvo, Math.min(140, Math.hypot(ax - p.x, az - p.z) - 14)) > 0) { let m = 1e9; for (let k = -8; k <= 8; k++) { const r = alvo + k * .28, c = Math.max(0, morro(p, r, 140)) * 3 + Math.abs(k) * 4 + Math.abs(Math.atan2(Math.sin(r - voo.rumo), Math.cos(r - voo.rumo))) * 6; if (c < m) { m = c; rumo = r; } } y = Math.max(y, .15); }
    return { x: limitar(Math.atan2(Math.sin(voo.rumo - rumo), Math.cos(voo.rumo - rumo)) * 1.7, -1, 1), y };
  };
};
