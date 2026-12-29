/* Personagem articulado, sem arquivo de modelo nem de animação: um esqueleto, uma malha só (uma chamada de desenho)
   e um passo calculado pela distância andada, para o pé não patinar. Frente = -z. */
import * as THREE from 'three';
import { juntar, amassar } from './geometria.js';
import { acabamento } from './materiais.js';
import { suave } from './motor.js';

/* osso: [nome, pai, x, y, z] em metros, para 1,70 m de altura. E = esquerda dele, D = direita */
const OSSOS = [
  ['quadril', null, 0, .92, 0], ['tronco', 'quadril', 0, .1, 0], ['peito', 'tronco', 0, .2, 0], ['cabeca', 'peito', 0, .29, 0],
  ['bracoE', 'peito', -.178, .195, 0], ['antebracoE', 'bracoE', 0, -.27, 0], ['bracoD', 'peito', .178, .195, 0], ['antebracoD', 'bracoD', 0, -.27, 0],
  ['coxaE', 'quadril', -.088, -.03, 0], ['canelaE', 'coxaE', 0, -.42, 0], ['peE', 'canelaE', 0, -.41, 0], ['coxaD', 'quadril', .088, -.03, 0], ['canelaD', 'coxaD', 0, -.42, 0], ['peD', 'canelaD', 0, -.41, 0],
];
const bola = (r, x = 1, y = 1, z = 1, lados = 14) => new THREE.SphereGeometry(r, lados, Math.round(lados * .7)).scale(x, y, z);
/* tubo de raio variável: [[raio, altura], ...] de baixo para cima, com anéis suficientes para dobrar no joelho e no cotovelo */
const tubo = (perfil, aneis = 18, lados = 12) => new THREE.LatheGeometry(new THREE.SplineCurve(perfil.map(p => new THREE.Vector2(...p))).getPoints(aneis).map(p => (p.x = Math.max(0, p.x), p)), lados);

export function criarBoneco({ altura = 1.7, pele = '#a9704c', cabelo = '#241812', camisa = '#e2572b', calca = '#2d3a55', sapato = '#f0e9dc', extra = [] } = {}) {
  const dono = {}, ossos = OSSOS.map(([n, p, x, y, z]) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); if (p) dono[p].add(b); return dono[n] = b; }), P = [];
  /* por(osso, parte): a parte segue o osso; parte.dobra = [outro osso, y inicial, y final] passa aos poucos para o outro */
  const por = (osso, ...partes) => partes.forEach(p => P.push([osso, p]));
  por('quadril', { g: bola(.142, 1, .8, .66), em: [0, -.02, 0], cor: calca });
  por('tronco', { g: tubo([[0, -.12], [.13, -.128], [.15, -.118], [.15, 0], [.148, .12], [.166, .26], [.172, .33], [.14, .42], [.06, .465], [0, .47]], 24, 20).scale(1, 1, .69), cor: camisa, dobra: ['peito', .1, .28] });
  por('peito', { g: new THREE.CapsuleGeometry(.057, .25, 6, 14).rotateZ(Math.PI / 2), em: [0, .192, 0], cor: camisa }, { g: new THREE.CylinderGeometry(.047, .056, .14, 14), em: [0, .29, .004], cor: pele });
  por('cabeca', { g: bola(.106, .92, 1.12, 1, 20), em: [0, .132, 0], cor: pele }, { g: bola(.082, .9, .86, .98, 16), em: [0, .078, -.02], cor: pele }, { g: amassar(.114, 3, .045, 3).scale(.98, 1.02, 1.06), em: [0, .168, .02], cor: cabelo },
    { g: bola(.015, .8, 1.05, 1.1, 10), em: [0, .105, -.107], cor: pele }, { g: new THREE.TorusGeometry(.03, .0032, 6, 14, 1.3).rotateZ(-Math.PI / 2 - .65).rotateX(.18), em: [0, .088, -.0985], cor: '#6b2f25' },
    ...[1, -1].flatMap(l => [{ g: bola(.0125, .82, 1.15, .5, 8), em: [l * .038, .134, -.1015], gira: [0, -l * .33, 0], cor: '#17110f' }, { g: bola(.0036, 1, 1, 1, 5), em: [l * .038 + .004, .1395, -.1075], cor: '#fff' },
      { g: new THREE.CapsuleGeometry(.0042, .024, 3, 6).rotateZ(Math.PI / 2), em: [l * .039, .1585, -.1005], gira: [0, -l * .35, l * -.12], cor: cabelo }, { g: bola(.022, .5, 1, .8, 10), em: [l * .098, .118, .004], cor: pele }]));
  for (const [l, s] of [['E', -1], ['D', 1]]) {
    por('braco' + l, { g: tubo([[0, -.52], [.026, -.51], [.031, -.48], [.041, -.36], [.04, -.27], [.045, -.16], [.05, -.04], [0, .02]]), cor: pele, dobra: ['antebraco' + l, -.21, -.33] },
      { g: tubo([[.05, -.172], [.063, -.176], [.064, -.16], [.064, -.05], [.059, .02], [.034, .053], [0, .06]], 12, 14), cor: camisa });
    por('antebraco' + l, { g: bola(.042, .6, 1.2, .95, 14), em: [0, -.292, -.004], cor: pele }, { g: bola(.018, .75, 1.7, .8, 8), em: [-s * .012, -.275, -.038], gira: [.5, 0, 0], cor: pele });
    por('coxa' + l, { g: tubo([[0, -.79], [.05, -.795], [.055, -.78], [.05, -.7], [.06, -.55], [.061, -.42], [.078, -.22], [.088, -.05], [.06, .06], [0, .08]], 24, 14).scale(1, 1, .97), cor: calca, dobra: ['canela' + l, -.34, -.5] });
    por('pe' + l, { g: bola(.055, .84, .76, 1.8, 14), em: [0, -.026, -.046], cor: sapato }, { g: bola(.05, .94, .32, 2.06, 12), em: [0, -.061, -.05], cor: '#3a3533' });
  }
  extra.forEach(([osso, parte]) => por(osso, parte)); // chapéu, mochila, prancha: [['cabeca', { g, em, cor }], ...]
  const raiz = new THREE.Group(), corpo = new THREE.Group(); corpo.add(dono.quadril); raiz.add(corpo); raiz.updateMatrixWorld(true);
  const geos = P.map(([o, p]) => {
    const g = juntar([p]), n = g.attributes.position.count, Y = g.attributes.position, i = ossos.indexOf(dono[o]), j = p.dobra ? ossos.indexOf(dono[p.dobra[0]]) : 0, I = new Uint16Array(n * 4), W = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) { const w = p.dobra ? (q => q * q * (3 - 2 * q))(THREE.MathUtils.clamp((Y.getY(k) - p.dobra[1]) / (p.dobra[2] - p.dobra[1]), 0, 1)) : 0; I.set([i, j], k * 4); W.set([1 - w, w], k * 4); }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return g.applyMatrix4(dono[o].matrixWorld);
  });
  const malha = new THREE.SkinnedMesh(THREE.Geometrias.mergeGeometries(geos), acabamento.vertices({ roughness: .75 })); malha.castShadow = malha.receiveShadow = true; malha.frustumCulled = false; corpo.add(malha); malha.bind(new THREE.Skeleton(ossos)); raiz.scale.setScalar(altura / 1.7);

  const J = dono, s = { fase: 0, v: 0, ar: 0, curva: 0, tempo: 0 }, sen = Math.sin, cos = Math.cos, max = Math.max;
  /* chame a cada quadro. velocidade em m/s; noChao falso = pose de salto; curva de -1 a 1 inclina o corpo.
     Para um gesto (acenar, apontar), gire o osso DEPOIS desta chamada: boneco.ossos.bracoD.rotation.z = 2.4 */
  function animar(dt, { velocidade = 0, noChao = true, curva = 0 } = {}) {
    s.v = suave(s.v, velocidade / (altura / 1.7), 9, dt); s.ar = suave(s.ar, noChao ? 0 : 1, 12, dt); s.curva = suave(s.curva, curva, 7, dt); s.tempo += dt;
    const v = Math.abs(s.v), corre = THREE.MathUtils.smoothstep(v, 2, 5), anda = THREE.MathUtils.smoothstep(v, .05, 1), passada = 1.25 + corre * (.9 + v * .16); // metros a cada dois passos
    s.fase += s.v * dt / passada * 6.2832; const f = s.fase, chao = 1 - s.ar, respira = sen(s.tempo * 1.9);
    const coxa = a => anda * ((.42 + corre * .38) * sen(a) + corre * .16), joelho = a => -anda * ((.12 + .1 * corre) + (.62 + corre * 1.05) * max(0, cos(a + .25 - corre * .2)) ** 1.4);
    for (const [l, a, d] of [['E', f, -1], ['D', f + Math.PI, 1]]) {
      J['coxa' + l].rotation.set(coxa(a) * chao + s.ar * (d > 0 ? .95 : .15), 0, d * .03 + s.ar * d * .08); J['canela' + l].rotation.x = joelho(a) * chao - s.ar * (d > 0 ? 1.25 : .7);
      J['pe' + l].rotation.x = -(J['coxa' + l].rotation.x + J['canela' + l].rotation.x) * (.75 - corre * .35) - anda * .3 * max(0, -sen(a)) - s.ar * .4;
      const b = a + Math.PI; J['braco' + l].rotation.set(anda * (.36 + corre * .4) * sen(b) * chao + s.ar * .5, 0, d * (.1 + corre * .1 + s.ar * 1.05)); J['antebraco' + l].rotation.x = .16 + anda * .18 + corre * (1.05 + .3 * sen(b)) + s.ar * .5;
    }
    J.quadril.position.y = .92 - (.012 + corre * .03) * anda - .035 * anda * cos(f * 2) * (.4 + corre * .6) * chao; J.quadril.rotation.set(0, anda * .1 * sen(f), anda * .035 * cos(f));
    J.tronco.rotation.set(-(.03 * anda + .13 * corre) + respira * .006, -anda * .1 * sen(f), 0); J.peito.rotation.set(respira * .01 - corre * .05, -anda * .1 * sen(f), 0); J.cabeca.rotation.set(.03 * anda + .15 * corre, anda * .1 * sen(f), -s.curva * .12);
    corpo.rotation.z = -s.curva * (.06 + corre * .2);
  }
  animar(0); return { raiz, malha, ossos: dono, animar };
}
