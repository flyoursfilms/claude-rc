/* Milhares de objetos repetidos (árvores, pedras, postes, casas) com poucas chamadas de desenho:
   uma malha instanciada por tipo e por nível de detalhe, reenchida só com o que está na tela. */
import * as THREE from 'three';

/* tipos: { arvore: { niveis: [perto, medio, longe], troca: [60, 160], some: 600, sombra: true } }
   itens: [{ t: 'arvore', x, y, z, giro, escala, cor? }] */
export function povoar(motor, { tipos, itens, material, celula = 60, terreno = null, raioSombra = 80 }) {
  const quadros = new Map(), piscinas = {}, D = new THREE.Object3D(), corte = new THREE.Frustum(), M = new THREE.Matrix4(), esfera = new THREE.Sphere();
  const conta = {}, branco = new THREE.Color('#fff'), cor = new THREE.Color();
  for (const o of itens) {
    const T = tipos[o.t], g = T.niveis[0]; if (!g.boundingSphere) g.computeBoundingSphere();
    D.position.set(o.x, o.y, o.z); D.rotation.set(0, o.giro ?? 0, 0); D.scale.setScalar(o.escala ?? 1); D.updateMatrix();
    o.m = new Float32Array(D.matrix.elements); o.cor = cor.set(o.cor ?? branco).toArray();
    o.r = (g.boundingSphere.radius + g.boundingSphere.center.length()) * (o.escala ?? 1); o.nivel = 0; conta[o.t] = (conta[o.t] ?? 0) + 1;
    const k = Math.floor(o.x / celula) + '|' + Math.floor(o.z / celula);
    if (!quadros.has(k)) quadros.set(k, { itens: [], x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, baixo: 1e9, alto: -1e9, some: 0, oculto: false });
    const q = quadros.get(k); q.itens.push(o);
    q.x0 = Math.min(q.x0, o.x - o.r); q.x1 = Math.max(q.x1, o.x + o.r); q.z0 = Math.min(q.z0, o.z - o.r); q.z1 = Math.max(q.z1, o.z + o.r);
    q.baixo = Math.min(q.baixo, o.y); q.alto = Math.max(q.alto, o.y + o.r); q.some = Math.max(q.some, T.some);
  }
  const lista = [...quadros.values()];
  for (const q of lista) { q.x = (q.x0 + q.x1) / 2; q.z = (q.z0 + q.z1) / 2; q.y = (q.baixo + q.alto) / 2; q.r = Math.hypot(q.x1 - q.x0, q.z1 - q.z0, q.alto - q.baixo) / 2; }
  for (const t in conta) piscinas[t] = tipos[t].niveis.map((g, i) => {
    const m = new THREE.InstancedMesh(g, tipos[t].material ?? material, conta[t]);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(conta[t] * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false; m.castShadow = i === 0 && !!tipos[t].sombra; m.receiveShadow = true; m.count = 0; motor.scene.add(m); return m;
  });

  const ultimo = new THREE.Vector3(1e9, 0, 0), direcao = new THREE.Vector3(), olhar = new THREE.Vector3(); let volta = 0, sujo = true;
  function atualizar(centro = motor.camera.position) {
    const c = motor.camera, o = c.position; volta++;
    c.updateMatrixWorld(); corte.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); c.getWorldDirection(olhar);
    const cortar = motor.corte !== false, detalhar = motor.detalhe !== false, k = motor.q.alcance;
    const dentro = (x, y, z, r) => corte.intersectsSphere(esfera.set(esfera.center.set(x, y, z), r));
    /* atrás de morro: confere aos poucos, e volta a mostrar mais depressa do que esconde */
    if (terreno) lista.forEach((q, i) => {
      const d = Math.hypot(q.x - o.x, q.z - o.z);
      if (!cortar || d < q.r + 60) { if (q.oculto) { q.oculto = false; sujo = true; } } else if ((volta + i) % (q.oculto ? 4 : 14) === 0) {
        const e = terreno.escondida(o, q); if (e !== q.oculto) { q.oculto = e; sujo = true; }
      }
    });
    /* câmera parada: nada a refazer */
    if (!sujo && o.distanceToSquared(ultimo) < .25 && direcao.dot(olhar) > .99992) return;
    ultimo.copy(o); direcao.copy(olhar); sujo = false;
    const n = {}; for (const t in piscinas) n[t] = piscinas[t].map(() => 0);
    for (const q of lista) {
      const d = Math.hypot(q.x - o.x, q.z - o.z);
      if (q.oculto || d - q.r > q.some * k) continue;
      const perto = Math.hypot(q.x - centro.x, q.z - centro.z) - q.r < raioSombra; // fora da tela ainda projeta sombra
      if (cortar && !perto && !dentro(q.x, q.y, q.z, q.r)) continue;
      for (const b of q.itens) {
        const T = tipos[b.t], e = Math.hypot(b.x - o.x, b.y - o.y, b.z - o.z); if (e > T.some * k) continue;
        if (cortar && !(perto && T.sombra && Math.hypot(b.x - centro.x, b.z - centro.z) < raioSombra) && !dentro(b.x, b.y, b.z, b.r + 1)) continue;
        let v = 0; if (detalhar) while (v < T.niveis.length - 1 && e > T.troca[v] * k * (b.nivel > v ? .94 : 1)) v++; // a folga evita piscar na divisa
        b.nivel = v; const p = piscinas[b.t][v], i = n[b.t][v]++; p.instanceMatrix.array.set(b.m, i * 16); p.instanceColor.array.set(b.cor, i * 3);
      }
    }
    for (const t in piscinas) piscinas[t].forEach((m, v) => {
      m.count = n[t][v]; m.visible = m.count > 0; if (!m.count) return;
      for (const [a, w] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, m.count * w); a.needsUpdate = true; }
    });
  }
  return { atualizar, piscinas, refazer() { sujo = true; }, get desenhados() { return Object.values(piscinas).flat().reduce((s, m) => s + m.count, 0); }, total: itens.length };
}
