# Versão: o que mudou no three.js (r160 a r188)

A skill traz a **r188** (npm 0.188.0, dezembro de 2026) em `assets/modelo/lib/three.js`, já com `OrbitControls`, `RoundedBoxGeometry`, `SunLight`, `GLTFLoader`, `SVGLoader` e `Geometrias` (o `BufferGeometryUtils`) dentro do mesmo arquivo.

Leia esta página quando: um exemplo da internet não funcionar; for mexer num projeto antigo; ou for trocar a versão da biblioteca. O que a memória diz sobre three.js costuma ser de versões anteriores: na dúvida, confira no código da versão (`npm pack three@0.188.0`).

Trocar de versão ou acrescentar um extra:

```bash
scripts/lib.sh PASTA_DO_PROJETO 0.188.0 loaders/EXRLoader.js:EXRLoader
```

Depois da troca, rode `ver.cjs` em todas as vistas: `materiais.js`, `relva.js` e `agua.js` encaixam código em trechos do shader do three.js pelo nome (`#include <color_fragment>` etc.), e se um trecho mudar de nome o efeito **some sem dar erro**.

## O que mais pega

| Exemplo antigo diz | Na r188 |
|---|---|
| `<script src="three.min.js">` | acabou (r161). Só módulo: `import * as THREE from 'three'` com importmap ou empacotador |
| `three/examples/jsm/...` | funciona, mas o caminho atual é `three/addons/...` |
| `renderer.outputEncoding = sRGBEncoding` | `outputColorSpace = SRGBColorSpace` (já é o padrão) |
| `texture.encoding` | `texture.colorSpace = SRGBColorSpace`, só em textura de cor |
| `PCFSoftShadowMap` | removido (r186); `PCFShadowMap` já é suave |
| `new THREE.Clock()` | `Timer` (r183 avisa). No modelo, use o `dt` que o motor entrega |
| `WebGLMultipleRenderTargets` | `WebGLRenderTarget` com `{ count }` (r162) |
| `TextGeometry({ height })` | `{ depth }` (r163) |
| `CapsuleGeometry(raio, length)` | o segundo valor chama `height` (r176); a ordem é a mesma |
| `RGBELoader` | `HDRLoader` (r180); o antigo ainda existe, mas está de saída |
| `SVGLoader.createShapes(path)` | `path.toShapes()`, sem argumento; ela mesma resolve os furos (r185) |
| `logarithmicDepthBuffer` para superfícies piscando | há também `reversedDepthBuffer: true` (r179), mais barato, onde a placa aceita (`EXT_clip_control`) |
| `EffectComposer` + `RenderPass` + `OutputPass` | ainda existe; aqui se usa `renderer.setEffects([...])` com `outputBufferType: HalfFloatType`, que dá HDR com 4 amostras sem montar nada |
| `SSAOPass`, `SAOPass`, `GTAOPass`, `SSRPass`, `TAARenderPass` | removidos (r188). A oclusão de `efeitos.js` é própria |
| `Water2`, `Refractor`, `GammaCorrectionShader`, `ACESFilmicToneMappingShader` | removidos (r188) |
| WebGL 1 | removido (r163) |

## Mudanças que alteram a imagem sem dar erro

- r163: o `stencil` do renderizador vem desligado. Quem usa máscara precisa pedir.
- r163: a força da luz ambiente é `scene.environmentIntensity`, não mais `material.envMapIntensity` (que segue valendo para `envMap` do próprio material).
- r178: `MultiplyBlending` e `SubtractiveBlending` exigem `premultipliedAlpha: true`.
- r181: materiais muito ásperos ficaram mais claros.
- r183: `RoomEnvironment` e `Sky` mudaram de aparência.
- r184: o sentido de `backgroundRotation` e `environmentRotation` mudou; FBX com Z para cima é convertido sozinho.
- r187: `setViewport` não é multiplicado pela densidade quando há alvo ligado.
- r188: `AmbientLight` e `HemisphereLight` passaram a dar brilho especular; `LightProbe` está de saída.

## Outras trocas de nome

- r165: ordem dos argumentos de `copyTextureToTexture` e `copyFramebufferToTexture`.
- r166: `BatchedMesh` precisa de `addInstance()` depois de `addGeometry()`.
- r168: `DragControls` e `PointerLockControls` com nomes novos; r169: `TransformControls` entra na cena por `getHelper()`.
- r170: mipmaps são gerados sempre que `generateMipmaps` for verdadeiro.
- r171: `three/webgpu` e `three/tsl` são entradas separadas.
- r174: `timer.connect(document)` para pausar com a aba escondida.
- r175: `controls.connect(elemento)` exige o elemento.
- r183: `PostProcessing` virou `RenderPipeline` (só WebGPU).
- r185: `updateWorldMatrix` respeita `matrixWorldNeedsUpdate`.
- r186: `Object3D.dispose()` existe; `toTrianglesDrawMode` altera a geometria recebida.
- `inverseTransformDirection` no GLSL está de saída (r185): use `(vec4(n, 0.) * viewMatrix).xyz`.
- Em shader, `vColor` é `vec4` e o trecho `color_fragment` faz `diffuseColor *= vColor`.

## WebGPU

Existe (`three/webgpu`, materiais com TSL) e está rápido, mas parte dos celulares ainda cai para WebGL 2. As peças daqui são WebGL 2. Só parta para WebGPU se a pessoa pedir ou se a cena depender de cálculo na placa (centenas de milhares de partículas com colisão), e avise do risco.
