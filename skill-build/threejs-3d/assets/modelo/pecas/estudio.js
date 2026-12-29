/* Estúdio de foto: caixas de luz que aparecem no reflexo, fundo sem quina e sombra de contato.
   Produto bonito é reflexo bem desenhado: o metal mostra as caixas de luz, não a cor dele. */
import * as THREE from 'three';

/* luzes: [{ em:[x,y,z], tamanho:[larg,alt], forca, cor }] em volta do objeto (que fica na origem); placas pretas (forca 0) recortam o reflexo */
export const LUZES = {
  produto: [
    { em: [-4, 3.2, 3.4], tamanho: [3.4, 4.4], forca: 7 }, { em: [5, 2.2, .6], tamanho: [.7, 5], forca: 15 }, { em: [0, 6, -.4], tamanho: [6, 1.5], forca: 6 },
    { em: [2.6, 1, 5.5], tamanho: [1.5, 2.4], forca: 1.6 }, { em: [-3.6, 1.4, -4.6], tamanho: [.6, 4], forca: 10 },
  ],
  dramatica: [
    { em: [-5, 2.6, -1.6], tamanho: [.8, 5.5], forca: 20 }, { em: [5, 1.6, -2.4], tamanho: [.6, 5], forca: 13 }, { em: [0, 5.6, 1.5], tamanho: [4.5, .7], forca: 8 }, { em: [-2, 1, 6], tamanho: [2.2, 1.1], forca: .8 },
  ],
};

export function criarEstudio(motor, {
  luzes = LUZES.produto, fundo = '#d9d3c7', chao = 0, ambiente = .35, principal = [-3.2, 5.2, 3.6], forca = 2.6, corPrincipal = '#fff5e8', raio = 2.2, contato = { largura: 3, alto: .8, forca: .75 },
} = {}) {
  const { renderer, scene } = motor, sala = new THREE.Scene(), pmrem = new THREE.PMREMGenerator(renderer), cor = new THREE.Color(fundo); let foto = null;
  const parede = new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16), new THREE.MeshBasicMaterial({ color: cor.clone().multiplyScalar(ambiente), side: THREE.BackSide })); sala.add(parede);
  const placas = luzes.map(({ em, tamanho, forca: f, cor: c = '#fff' }) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(...tamanho), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), side: THREE.DoubleSide })); m.position.set(...em); m.lookAt(0, .4, 0); sala.add(m); return m;
  });
  const fotografar = () => { foto?.dispose(); foto = pmrem.fromScene(sala, .012, .1, 40, { size: 256 }); scene.environment = foto.texture; };
  fotografar(); motor.ao('restaurar', () => { foto = null; fotografar(); fazerContato(); });

  /* fundo em degradê: mais claro atrás do objeto, como o papel fotográfico sob a luz */
  const uFundo = { uCor: { value: cor }, uFoco: { value: new THREE.Vector2(.5, .56) } };
  const fundoM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: uFundo, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: 'varying vec2 v; uniform vec3 uCor; uniform vec2 uFoco; void main() { gl_FragColor = vec4(uCor * mix(1.12, .5, smoothstep(.05, .95, length((v - uFoco) * vec2(1., .85)))), 1.); }' }));
  fundoM.frustumCulled = false; fundoM.renderOrder = -1; scene.add(fundoM);

  const sol = new THREE.DirectionalLight(corPrincipal, forca); sol.position.set(...principal); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: .5, far: 16 }); sol.shadow.bias = -.0003; sol.shadow.radius = 7; scene.add(sol);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .2 })); piso.position.y = chao; piso.receiveShadow = true; scene.add(piso);

  /* Sombra de contato: uma foto de baixo para cima, borrada. É o que faz o objeto pesar no chão em vez de flutuar. */
  let fazerContato = () => {}, tapete = null;
  if (contato) {
    const { largura, alto, forca: fc } = contato, n = 256, cam = new THREE.OrthographicCamera(-largura / 2, largura / 2, largura / 2, -largura / 2, 0, alto); cam.position.y = chao - .001; cam.rotation.x = Math.PI / 2;
    const A = new THREE.WebGLRenderTarget(n, n), B = new THREE.WebGLRenderTarget(n, n), escuro = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float h; void main() { vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); h = p.z * .5 + .5; gl_Position = p; }', fragmentShader: 'varying float h; void main() { float k = 1. - h; gl_FragColor = vec4(0., 0., 0., k * k); }' });
    const borra = new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 d; void main() { float a = 0., w = 0.; for (int i = -8; i <= 8; i++) { float k = exp(-float(i * i) / 26.); a += texture2D(t, v + d * float(i)).a * k; w += k; } gl_FragColor = vec4(0., 0., 0., a / w); }' });
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), borra), palco = new THREE.Scene(), olho = new THREE.Camera(); tela.frustumCulled = false; palco.add(tela);
    tapete = new THREE.Mesh(new THREE.PlaneGeometry(largura, largura).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: A.texture, transparent: true, opacity: fc, depthWrite: false, color: '#000' })); tapete.material.map.repeat.set(1, -1); tapete.material.map.offset.set(0, 1); A.texture.wrapT = THREE.RepeatWrapping;
    tapete.position.y = chao + .002; tapete.renderOrder = 1; scene.add(tapete);
    /* chame de novo se o objeto mudar de forma ou de lugar (é barato, mas não precisa ser a cada quadro) */
    fazerContato = () => {
      const antes = scene.overrideMaterial, some = [piso, tapete, fundoM].map(m => [m, m.visible]), claro = renderer.getClearAlpha(), c0 = renderer.getClearColor(new THREE.Color()), auto = renderer.shadowMap.autoUpdate; some.forEach(([m]) => { m.visible = false; });
      scene.overrideMaterial = escuro; renderer.shadowMap.autoUpdate = false; renderer.setClearColor('#000', 0); renderer.setRenderTarget(A); renderer.clear(); renderer.render(scene, cam); scene.overrideMaterial = antes; some.forEach(([m, v]) => { m.visible = v; });
      for (const s of [2.2, 1.1]) { borra.uniforms.t.value = A.texture; borra.uniforms.d.value.set(s / n, 0); renderer.setRenderTarget(B); renderer.clear(); renderer.render(palco, olho); borra.uniforms.t.value = B.texture; borra.uniforms.d.value.set(0, s / n); renderer.setRenderTarget(A); renderer.clear(); renderer.render(palco, olho); }
      renderer.setRenderTarget(null); renderer.setClearColor(c0, claro); renderer.shadowMap.autoUpdate = auto;
    };
  }
  const qualidade = q => { sol.shadow.mapSize.set(q.sombra, q.sombra); sol.shadow.normalBias = raio * 2 / q.sombra * 2.5; sol.shadow.map?.dispose(); sol.shadow.map = null; sol.shadow.needsUpdate = true; }; motor.ao('nivel', qualidade); qualidade(motor.q);
  return { sol, piso, placas, fotografar, get tapete() { return tapete; }, contato: () => fazerContato(), fundo(c) { cor.set(c); parede.material.color.copy(cor).multiplyScalar(ambiente); fotografar(); }, uFundo };
}
