/* Formas: juntar partes num objeto só, torno, chapa recortada, caixa com quina e pedra/copa irregular.
   Quina viva e forma perfeita entregam o "feito no computador"; aqui toda peça tem chanfro ou irregularidade. */
import * as THREE from 'three';

const { toCreasedNormals, mergeVertices } = THREE.Geometrias;

/* Junta partes num objeto só, com a cor gravada nos vértices: o objeto inteiro custa UMA chamada de desenho.
   parte = { g, cor, em:[x,y,z], gira:[x,y,z], escala:n|[x,y,z], base:[y0,y1,força], fixa }
   base = escurece perto do chão; fixa = a cor de cada cópia (povoar) não tinge esta parte, ex.: o tronco. Pede material com vestir(). */
export function juntar(partes, { facetado = false } = {}) {
  const pos = [], nor = [], cor = [], v = new THREE.Vector3(), m = new THREE.Matrix4(), mn = new THREE.Matrix3(), c = new THREE.Color();
  for (const { g, cor: tinta = '#fff', em = [0, 0, 0], gira = [0, 0, 0], escala = 1, base, fixa } of partes) {
    let s = g.index ? g.toNonIndexed() : g.clone();
    if (facetado) { s.deleteAttribute('normal'); s.computeVertexNormals(); }
    m.compose(new THREE.Vector3(...em), new THREE.Quaternion().setFromEuler(new THREE.Euler(...gira)),
      Array.isArray(escala) ? new THREE.Vector3(...escala) : new THREE.Vector3().setScalar(escala));
    mn.getNormalMatrix(m); c.set(tinta);
    const P = s.attributes.position, N = s.attributes.normal, C = s.attributes.color;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z);
      const k = (base ? 1 - base[2] * (1 - THREE.MathUtils.smoothstep(v.y, base[0], base[1])) : 1) * (fixa ? -1 : 1);
      v.fromBufferAttribute(N, i).applyMatrix3(mn).normalize(); nor.push(v.x, v.y, v.z);
      cor.push(c.r * k * (C ? C.getX(i) : 1), c.g * k * (C ? C.getY(i) : 1), c.b * k * (C ? C.getZ(i) : 1));
    }
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  r.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  r.computeBoundingSphere(); r.computeBoundingBox();
  return r;
}

/* Peça torneada (garrafa, lente, copo, roda): perfil = [[raio, altura], ...] de baixo para cima. */
export const torno = (perfil, lados = 64, vinco = 32) =>
  toCreasedNormals(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), lados), vinco * Math.PI / 180);

/* Arredonda os cantos de um perfil de torno antes de girar: é o que faz a borda pegar luz. */
export function arredondar(perfil, raio = .02, passos = 4) {
  const r = [perfil[0]];
  for (let i = 1; i < perfil.length - 1; i++) {
    const [a, b, c] = [perfil[i - 1], perfil[i], perfil[i + 1]];
    const d1 = Math.hypot(a[0] - b[0], a[1] - b[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(raio, d1 * .45, d2 * .45); if (k < 1e-5) { r.push(b); continue; }
    const p = [b[0] + (a[0] - b[0]) * k / d1, b[1] + (a[1] - b[1]) * k / d1], q = [b[0] + (c[0] - b[0]) * k / d2, b[1] + (c[1] - b[1]) * k / d2];
    for (let j = 0; j <= passos; j++) {
      const t = j / passos, u = 1 - t;
      r.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]);
    }
  }
  r.push(perfil.at(-1)); return r;
}

/* Chapa recortada com chanfro: forma = THREE.Shape, [[x,y],...] ou lista de Shape (letras, logotipo em SVG). */
export function chapa(forma, espessura = .2, chanfro = .03, curvas = 10) {
  const f = Array.isArray(forma) && Array.isArray(forma[0]) ? new THREE.Shape(forma.map(p => new THREE.Vector2(...p))) : forma;
  const g = new THREE.ExtrudeGeometry(f, {
    depth: Math.max(.001, espessura - chanfro * 2), bevelEnabled: chanfro > 0, bevelSize: chanfro, bevelThickness: chanfro,
    bevelOffset: -chanfro, bevelSegments: 4, curveSegments: curvas,
  });
  g.translate(0, 0, chanfro - espessura / 2); return toCreasedNormals(g, .6);
}

export const caixa = (l, a, p, raio = Math.min(l, a, p) * .08, passos = 3) => new THREE.RoundedBoxGeometry(l, a, p, passos, raio);
export const cano = (pontos, raio = .05, lados = 10) => {
  const c = new THREE.CatmullRomCurve3(pontos.map(p => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(c, Math.max(8, pontos.length * 8), raio, lados);
};

/* Pedra ou copa: esfera amassada por ondas. O mesmo ponto recebe o mesmo empurrão, então não abre fresta. */
export function amassar(raio = 1, detalhe = 1, forca = .25, semente = 1, achata = 1) {
  let g = new THREE.IcosahedronGeometry(raio, detalhe); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4 * raio); // vértice único: luz contínua, sem facetas
  const p = g.attributes.position, v = new THREE.Vector3(), s = semente * 7.31;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divideScalar(raio);
    const n = Math.sin(v.x * 3.1 + s) * Math.sin(v.y * 2.7 + s * 1.7) + .55 * Math.sin(v.z * 5.3 + s * .6 + v.x * 2.2) + .3 * Math.sin(v.y * 8.7 + v.z * 6.1 + s);
    v.multiplyScalar(raio * (1 + n * forca)); p.setXYZ(i, v.x, v.y * achata, v.z);
  }
  g.computeVertexNormals(); return g;
}

/* Texto em 3D, letra por letra (cada uma pode ser animada sozinha). fonte vem de scripts/letras.cjs; altura = a da letra H, em metros.
   Devolve { largura, letras: [{ letra, x, largura, geometria, formas }] }, com x no centro de cada letra e o texto centrado em zero. */
export function letras(fonte, texto, { altura = 1, espessura = .25, chanfro = .03, espaco = 0, curvas = 8 } = {}) {
  const k = altura / fonte.alta, r = []; let x = 0;
  [...texto.normalize('NFC')].forEach((c, i, T) => {
    const g = fonte.glifos[c]; if (!g) throw new Error(`A letra "${c}" não está em fonte.js: gere de novo com scripts/letras.cjs`);
    if (i) x += ((fonte.pares[T[i - 1] + c] ?? 0) * k) + espaco; const w = g[0] * k;
    if (g[1]) {
      const p = new THREE.ShapePath();
      for (const [, t, v] of g[1].matchAll(/([MLQCZ])([^MLQCZ]*)/g)) { const n = v.trim().split(' ').map(q => q * k); if (t === 'M') p.moveTo(...n); else if (t === 'L') p.lineTo(...n); else if (t === 'Q') p.quadraticCurveTo(...n); else if (t === 'C') p.bezierCurveTo(...n); }
      const formas = p.toShapes(); r.push({ letra: c, x: x + w / 2, largura: w, formas, geometria: chapa(formas, espessura, chanfro, curvas).translate(-w / 2, 0, 0) });
    }
    x += w;
  });
  r.forEach(l => { l.x -= x / 2; }); return { largura: x, letras: r };
}

/* Pontos em colmeia dentro de uma forma, longe da borda: lâmpadas de letreiro, rebites, costura. */
export function preencher(formas, passo = .1, margem = .06) {
  const r = [], dist = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a.x - dx * t, y - a.y - dy * t); };
  for (const f of formas) {
    const { shape, holes } = f.extractPoints(10), linhas = [shape, ...holes], X = shape.map(p => p.x), Y = shape.map(p => p.y); let par = 0;
    for (let y = Math.min(...Y) + margem; y < Math.max(...Y); y += passo * .866, par ^= 1) for (let x = Math.min(...X) + margem + par * passo / 2; x < Math.max(...X); x += passo) {
      let dentro = false, perto = 1e9;
      for (const L of linhas) for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], b = L[j]; perto = Math.min(perto, dist(x, y, a, b)); if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) dentro = !dentro; }
      if (dentro && perto >= margem) r.push([x, y]);
    }
  }
  return r;
}

/* Logotipo em SVG virando 3D. svg = o texto do arquivo. Devolve { largura, partes: [{ cor, formas, geometria }] }, centrado, com a altura pedida.
   Só conta forma preenchida: traço (stroke) precisa ser expandido em contorno no programa de desenho antes. */
export function logotipo(svg, { altura = 1, espessura = .2, chanfro = .02, curvas = 24 } = {}) {
  const lidas = new THREE.SVGLoader().parse(svg).paths.filter(p => p.userData.style.fill !== 'none' && p.userData.style.fillOpacity !== 0).map(p => ({ cor: '#' + p.color.getHexString(), formas: p.toShapes() }));
  const caixa = new THREE.Box2(); for (const { formas } of lidas) for (const f of formas) for (const p of f.extractPoints(curvas).shape) caixa.expandByPoint(p);
  if (caixa.isEmpty()) throw new Error('O SVG não tem forma preenchida: se for só traço, expanda em contorno');
  const t = caixa.getSize(new THREE.Vector2()), c = caixa.getCenter(new THREE.Vector2()), k = altura / t.y, vira = L => L.map(p => new THREE.Vector2((p.x - c.x) * k, (c.y - p.y) * k)); // no SVG o y cresce para baixo
  return { largura: t.x * k, partes: lidas.map(({ cor, formas }) => { const F = formas.map(f => { const { shape, holes } = f.extractPoints(curvas), s = new THREE.Shape(vira(shape)); s.holes = holes.map(h => new THREE.Path(vira(h))); return s; }); return { cor, formas: F, geometria: chapa(F, espessura, chanfro, curvas) }; }) };
}
