/* Terreno grande em pedaços. Cada pedaço guarda os vértices uma vez e três listas de triângulos (perto, médio, longe):
   trocar de detalhe é só trocar a lista. Pedaço atrás de morro não é desenhado. */
import * as THREE from 'three';

/* Ondulação contínua de -infinito a +infinito, valores de 0 a 1: ondulacao(semente)(x, z, oitavas). */
export function ondulacao(semente = 1) {
  const sorte = (i, j) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + semente * 10133) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const uma = (x, z) => {
    const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b);
    return (sorte(i, j) * (1 - p) + sorte(i + 1, j) * p) * (1 - q) + (sorte(i, j + 1) * (1 - p) + sorte(i + 1, j + 1) * p) * q;
  };
  return (x, z, oitavas = 4) => { let v = 0, a = .5, soma = 0; for (let o = 0; o < oitavas; o++) { v += a * uma(x + o * 17.3, z - o * 9.1); soma += a; a *= .5; x *= 2.03; z *= 2.03; } return v / soma; };
}

export function criarTerreno(motor, { tamanho = 1400, celula = 5, porPedaco = 28, altura, cor, material, saia = 6 }) {
  const lados = Math.ceil(tamanho / celula / porPedaco), n = lados * porPedaco, M = n + 1, meio = n * celula / 2;
  const H = new Float32Array(M * M), grupo = new THREE.Group(), pedacos = [];
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = altura(i * celula - meio, j * celula - meio);
  const h = (i, j) => H[Math.min(n, Math.max(0, j)) * M + Math.min(n, Math.max(0, i))];
  let topo = -1e9; for (const v of H) if (v > topo) topo = v;

  /* Altura exata da malha (mesma diagonal dos triângulos): objeto apoiado aqui não flutua nem afunda. */
  function em(x, z) {
    const u = (x + meio) / celula, v = (z + meio) / celula, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const B = h(i + 1, j), C = h(i, j + 1);
    if (a + b <= 1) { const A = h(i, j); return A + (B - A) * a + (C - A) * b; }
    const D = h(i + 1, j + 1); return D + (C - D) * (1 - a) + (B - D) * (1 - b);
  }
  const normal = (x, z, alvo = new THREE.Vector3()) =>
    alvo.set(em(x - celula, z) - em(x + celula, z), celula * 2, em(x, z - celula) - em(x, z + celula)).normalize();

  /* listas de triângulos com passo 1, 2 e 4, e uma "saia" na borda que tapa a fresta entre detalhes diferentes */
  const p = porPedaco, L = p + 1, base = L * L, listas = [1, 2, 4].map(s => {
    const t = [];
    for (let y = 0; y < p; y += s) for (let x = 0; x < p; x += s) {
      const a = y * L + x, b = a + s, c = a + s * L, d = c + s; t.push(a, c, b, b, c, d);
    }
    for (let k = 0; k < p; k += s) for (let lado = 0; lado < 4; lado++) {
      const topoV = q => [q, p * L + q, q * L, q * L + p][lado], a = topoV(k), b = topoV(k + s), c = base + lado * L + k, d = c + s;
      if (lado === 0 || lado === 3) t.push(a, b, c, b, d, c); else t.push(a, c, b, b, c, d);
    }
    return new THREE.BufferAttribute(new Uint16Array(t), 1);
  });
  const tinta = new THREE.Color(), nv = new THREE.Vector3();
  for (let pj = 0; pj < lados; pj++) for (let pi = 0; pi < lados; pi++) {
    const T = base + 4 * L, P = new Float32Array(T * 3), N = new Float32Array(T * 3), C = new Float32Array(T * 3);
    let alto = -1e9, baixo = 1e9;
    const por = (k, i, j, desce) => {
      const x = i * celula - meio, z = j * celula - meio, y = h(i, j);
      nv.set(h(i - 1, j) - h(i + 1, j), celula * 2, h(i, j - 1) - h(i, j + 1)).normalize();
      cor(x, z, y, 1 - nv.y, tinta);
      P.set([x, y - desce, z], k * 3); N.set([nv.x, nv.y, nv.z], k * 3); C.set([tinta.r, tinta.g, tinta.b], k * 3);
      alto = Math.max(alto, y); baixo = Math.min(baixo, y);
    };
    for (let y = 0; y <= p; y++) for (let x = 0; x <= p; x++) por(y * L + x, pi * p + x, pj * p + y, 0);
    for (let k = 0; k <= p; k++) {
      por(base + k, pi * p + k, pj * p, saia); por(base + L + k, pi * p + k, pj * p + p, saia);
      por(base + 2 * L + k, pi * p, pj * p + k, saia); por(base + 3 * L + k, pi * p + p, pj * p + k, saia);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setIndex(listas[0]); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material); m.receiveShadow = m.castShadow = true; m.matrixAutoUpdate = false;
    const x0 = pi * p * celula - meio, z0 = pj * p * celula - meio, w = p * celula;
    pedacos.push({ m, x0, z0, x1: x0 + w, z1: z0 + w, alto, x: x0 + w / 2, z: z0 + w / 2, r: w * .71 }); grupo.add(m);
  }
  motor.scene.add(grupo);

  /* O relevo cobre a linha entre o olho e o ponto? */
  function cobre(olho, x, y, z) {
    const dx = x - olho.x, dz = z - olho.z, D = Math.hypot(dx, dz), sobe = (y - olho.y) / (D || 1);
    for (let s = 12; s < D - 8; s += Math.min(16, 7 + s * .02)) {
      const linha = olho.y + sobe * s; if (linha > topo + 3) return false;
      if (em(olho.x + dx * s / D, olho.z + dz * s / D) > linha + 2.5) return true;
    }
    return false;
  }
  /* Uma caixa está escondida quando o topo dela some em toda a base (testa uma malha de pontos). */
  function escondida(olho, c, alto = c.alto) {
    if (olho.x > c.x0 - 10 && olho.x < c.x1 + 10 && olho.z > c.z0 - 10 && olho.z < c.z1 + 10) return false;
    const k = Math.max(2, Math.ceil((c.x1 - c.x0) / 24));
    for (let i = 0; i <= k; i++) for (let j = 0; j <= k; j++)
      if (!cobre(olho, c.x0 + (c.x1 - c.x0) * i / k, alto, c.z0 + (c.z1 - c.z0) * j / k)) return false;
    return true;
  }
  /* as mesmas alturas como textura, para a água e o capim lerem no shader */
  let foto = null;
  function textura() {
    if (foto) return foto;
    foto = new THREE.DataTexture(Float32Array.from(H), M, M, THREE.RedFormat, THREE.FloatType);
    if (motor.renderer.extensions.has('OES_texture_float_linear')) foto.magFilter = foto.minFilter = THREE.LinearFilter;
    foto.needsUpdate = true; return foto;
  }
  let volta = 0;
  function atualizar() {
    const o = motor.camera.position, a = motor.q.alcance; volta++;
    pedacos.forEach((c, i) => {
      const d = Math.max(0, Math.hypot(c.x - o.x, c.z - o.z) - c.r);
      const k = motor.detalhe === false ? 0 : d > 420 * a ? 2 : d > 170 * a ? 1 : 0;
      if (c.m.geometry.index !== listas[k]) c.m.geometry.index = listas[k];
      if (motor.corte === false || d < 60) c.m.visible = true;
      else if (atualizar.ja === undefined || (volta + i) % (c.m.visible ? 10 : 4) === 0) c.m.visible = !escondida(o, c); // reaparecer é mais urgente que sumir
    });
    atualizar.ja = 1;
  }
  return { grupo, em, normal, cobre, escondida, textura, atualizar, meio, celula, lado: M, topo };
}
