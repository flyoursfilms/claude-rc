/* Lago ou mar: ondas pequenas por código, cor pela profundidade, espuma na margem e reflexo do céu. */
import * as THREE from 'three';
import { vestir } from './materiais.js';

export function criarAgua(motor, { nivel = 0, tamanho = 1000, x = 0, z = 0, terreno = null, funda = '#0b3a46', rasa = '#4f8a78', espuma = .55 }) {
  const mat = new THREE.MeshStandardMaterial({ color: funda, roughness: .07, metalness: 0, transparent: true, envMapIntensity: 1.25 });
  vestir(mat, { fragmento: `
    float _fundo = 9.;
    ${terreno ? `{ vec2 u = (vMundo.xz + ${terreno.meio.toFixed(2)}) / ${terreno.celula.toFixed(3)}; _fundo = ${nivel.toFixed(3)} - texture2D(uAltura, (u + .5) / ${terreno.lado.toFixed(1)}).r; }` : ''}
    diffuseColor.rgb = mix(uRasa, diffuseColor.rgb, 1. - exp(-max(_fundo, 0.) * .55));
    diffuseColor.a = smoothstep(-.05, .8, _fundo) * .55 + .43;
    float _on = _n(vMundo.xz * .55 + uTempo * vec2(.35, .2)) * _n(vMundo.xz * 1.3 - uTempo * .3);
    float _es = ${espuma.toFixed(2)} * smoothstep(.9, .0, _fundo + (_on - .3) * 1.1 + .22 * sin(uTempo * .9 + vMundo.x * .2 + vMundo.z * .13)) * step(-.02, _fundo);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .86, .84), _es); diffuseColor.a = max(diffuseColor.a, _es);` });
  const antes = mat.onBeforeCompile;
  mat.onBeforeCompile = (s, r) => {
    antes(s, r); s.uniforms.uAltura = { value: terreno?.textura() ?? null }; s.uniforms.uRasa = { value: new THREE.Color(rasa) };
    s.fragmentShader = 'uniform sampler2D uAltura; uniform vec3 uRasa;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 q = vMundo.xz; float L = length(vMundo - cameraPosition), f = 1. / (1. + L * .012); // longe a onda some: evita cintilar
        vec2 d = (vec2(_n(q * .9 + uTempo * .8), _n(q * .9 + 31. - uTempo * .7)) - .5) * .16 + (vec2(_n(q * 3.1 - uTempo * 1.4), _n(q * 3.1 + 17. + uTempo * 1.2)) - .5) * .1;
        normal = normalize(normal + (viewMatrix * vec4(d.x, 0., d.y, 0.)).xyz * f); }`);
  };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tamanho, tamanho).rotateX(-Math.PI / 2), mat);
  m.position.set(x, nivel, z); m.receiveShadow = true; m.renderOrder = 2; motor.scene.add(m);
  return m;
}
