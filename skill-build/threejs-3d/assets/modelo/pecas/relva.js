/* Capim em volta da câmera: uma chamada de desenho para milhares de tufos.
   Os tufos nunca andam pelo processador; o shader os reposiciona numa janela que acompanha a câmera, sempre no mesmo lugar do mundo. */
import * as THREE from 'three';
import { vestir, acabamento } from './materiais.js';
import { sorteio } from './motor.js';

/* onde: expressão GLSL de 0 a 1 que diz onde nasce. À mão: _w (x e z no mundo), _y (altura do chão), _sobe (0 plano, 1 parede), _n(vec2) (ruído) */
export function criarRelva(motor, { terreno, quantos = 16000, raio = 25, alto = .5, cor = '#6f7d38', ponta = '#b3b56c', onde = '1.', semente = 5 }) {
  const S = sorteio(semente), laminas = 5, P = [], N = [], C = [], A = new THREE.Color(cor), B = new THREE.Color(ponta), D = new THREE.Vector3();
  for (let k = 0; k < laminas; k++) {
    const a = k * 2.4 + .4, c = Math.cos(a), s = Math.sin(a), l = .034, b = .02 + k * .035, i = .12 + k * .085; // base larga, ponta caída para fora
    P.push(-s * l + c * b, 0, c * l + s * b, s * l + c * b, 0, -c * l + s * b, c * i, 1 - k * .14, s * i);
    D.set(c * .35, 1, s * .35).normalize(); for (let v = 0; v < 3; v++) { N.push(D.x, D.y, D.z); const t = v === 2 ? B : A, e = v === 2 ? 1 : .62; C.push(t.r * e, t.g * e, t.b * e); } // normal para cima: o capim recebe a mesma luz do chão
  }
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = quantos;
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('sorte', new THREE.InstancedBufferAttribute(Float32Array.from({ length: quantos * 4 }, () => S()), 4));
  const mat = vestir(acabamento.vertices({ side: THREE.DoubleSide, roughness: .9 }), { variacao: .35, escala: .06, nome: 'relva' + onde }), antes = mat.onBeforeCompile;
  const centro = { value: new THREE.Vector2() }, janela = { value: raio };
  mat.onBeforeCompile = (s, r) => {
    antes(s, r); Object.assign(s.uniforms, { uAltura: { value: terreno.textura() }, uCentro: centro, uJanela: janela });
    s.vertexShader = `attribute vec4 sorte; uniform sampler2D uAltura; uniform vec2 uCentro; uniform float uJanela;
      float _hv(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float _n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(_hv(i), _hv(i + vec2(1, 0)), f.x), mix(_hv(i + vec2(0, 1)), _hv(i + vec2(1, 1)), f.x), f.y); }
      float _chao(vec2 p) { return texture2D(uAltura, ((p + ${terreno.meio.toFixed(2)}) / ${terreno.celula.toFixed(3)} + .5) / ${terreno.lado.toFixed(1)}).r; }
      ` + s.vertexShader.replace('#include <begin_vertex>', `
      float _J = uJanela * 2.; vec2 _w = sorte.xy * _J; _w += floor((uCentro - _w) / _J + .5) * _J; // o múltiplo da janela mais perto da câmera
      float _y = _chao(_w), _sobe = 1. - normalize(vec3(_chao(_w - vec2(2., 0.)) - _chao(_w + vec2(2., 0.)), 4., _chao(_w - vec2(0., 2.)) - _chao(_w + vec2(0., 2.)))).y;
      float _d = distance(_w, uCentro) / uJanela, _t = ${alto.toFixed(3)} * (.55 + sorte.z * .9) * step(sorte.w, clamp(${onde}, 0., 1.)) * smoothstep(1., .72, _d);
      float _g = sorte.w * 40.; vec3 transformed = position; transformed.xz = mat2(cos(_g), -sin(_g), sin(_g), cos(_g)) * transformed.xz;
      transformed *= vec3(1.35, 1., 1.35) * _t;
      float _v = uTempo * 1.7 + _w.x * .22 + _w.y * .17; transformed.xz += position.y * position.y * _t * uVento * .22 * vec2(sin(_v) + .5 * sin(_v * 2.7 + sorte.z * 6.), cos(_v * .8));
      transformed += vec3(_w.x, _y - .03, _w.y);`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal *= faceDirection;'); // frente e verso da folha com a mesma luz
  };
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; motor.scene.add(m);
  const qualidade = q => { g.instanceCount = Math.round(quantos * q.densidade); janela.value = raio * (.6 + .4 * q.densidade); }; motor.ao('nivel', qualidade); qualidade(motor.q);
  /* chame a cada quadro; longe do chão o capim nem é desenhado */
  return { malha: m, atualizar() { const c = motor.camera.position; m.visible = c.y - terreno.em(c.x, c.z) < raio * .8; motor.camera.getWorldDirection(D); centro.value.set(c.x + D.x * janela.value * .8, c.z + D.z * janela.value * .8); } };
}
