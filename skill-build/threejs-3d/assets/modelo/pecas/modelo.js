/* Modelo pronto em .glb: carrega, põe no tamanho certo com o pé no chão e liga as animações que vierem nele. */
import * as THREE from 'three';

/* const nave = await carregarModelo('./modelos/nave.glb', { maior: 4 }); scene.add(nave.raiz); no quadro: nave.atualizar(dt)
   altura ou maior = tamanho final em metros (na vertical ou no lado mais comprido); giro = radianos, para a frente ficar em -z */
export async function carregarModelo(url, { altura = 0, maior = 0, giro = 0, sombra = true, preparar = null } = {}) {
  const leitor = new THREE.GLTFLoader(); preparar?.(leitor); // ex.: l => l.setMeshoptDecoder(THREE.MeshoptDecoder)
  const { scene: dentro, animations } = await leitor.loadAsync(url), raiz = new THREE.Group(), caixa = new THREE.Box3(), t = new THREE.Vector3(), c = new THREE.Vector3();
  dentro.rotation.y += giro; dentro.updateMatrixWorld(true); caixa.setFromObject(dentro, true).getSize(t);
  const k = altura ? altura / t.y : maior ? maior / Math.max(t.x, t.y, t.z) : 1; dentro.scale.multiplyScalar(k); dentro.updateMatrixWorld(true); caixa.setFromObject(dentro, true).getCenter(c);
  dentro.position.x -= c.x; dentro.position.z -= c.z; dentro.position.y -= caixa.min.y; raiz.add(dentro);
  let pecas = 0, tri = 0; dentro.traverse(o => { if (!o.isMesh) return; pecas++; const g = o.geometry; tri += (g.index ?? g.attributes.position).count / 3; o.castShadow = o.receiveShadow = sombra; if (o.isSkinnedMesh) o.frustumCulled = false; for (const m of [].concat(o.material)) if (m.map) m.map.anisotropy = 8; });
  const mixer = new THREE.AnimationMixer(dentro), acoes = Object.fromEntries(animations.map(a => [a.name, mixer.clipAction(a)])); let agora = null;
  return {
    raiz, acoes, mixer, tamanho: t.multiplyScalar(k), pecas, triangulos: Math.round(tri), // pecas = chamadas de desenho que ele custa
    tocar(nome, mistura = .25) { const a = acoes[nome]; if (!a) throw new Error(`não há a animação "${nome}"; há: ${Object.keys(acoes)}`); if (a === agora) return; a.reset().fadeIn(mistura).play(); agora?.fadeOut(mistura); agora = a; },
    atualizar(dt) { mixer.update(dt); },
  };
}
