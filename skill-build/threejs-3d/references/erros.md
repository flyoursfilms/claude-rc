# Erros que já aconteceram, com a causa e o conserto

Procure aqui pelo que se vê. Quase todos apareceram em projeto de verdade feito com estas peças.

Índice: [não abre](#não-abre) · [tela preta ou cor errada](#tela-preta-ou-cor-errada) · [coisa que some, pisca ou cintila](#coisa-que-some-pisca-ou-cintila) · [sombra](#sombra) · [movimento](#movimento) · [celular](#celular) · [interface](#interface) · [só quebra depois de um tempo](#só-quebra-depois-de-um-tempo) · [testes que enganam](#testes-que-enganam)

## Não abre

- **Dois cliques no `index.html` e fica na tela de carga.** Módulo de JavaScript não carrega por `file://`. Abra com um servidor (`python3 -m http.server`) ou entregue o arquivo único do `unir.cjs`.
- **`Failed to resolve module specifier "three"`.** Falta o importmap, ou ele está depois do primeiro `<script type="module">`.
- **Nome repetido entre arquivos em `<script>` comum.** `const cena` em dois arquivos derruba o segundo inteiro, sem aviso claro. Com módulos isso não acontece.
- **Página dentro de outra (artifact, iframe):** script, imagem ou `fetch` de outro site é bloqueado em silêncio. Leve tudo junto.
- **`localStorage` dá exceção** em aba privada ou página embutida. Use `memoria.ler` e `memoria.gravar`.
- **Fonte aparece errada na textura:** o canvas desenhou antes de a fonte chegar. `await document.fonts.load('600 40px "Nome"')` antes de `desenho(...)`.

## Tela preta ou cor errada

- **Preto total de repente, no meio do jogo:** um `NaN` chegou na câmera. As fontes comuns são dividir por `Math.hypot(...)` igual a zero, `normalize()` de vetor nulo, `Math.acos` de 1,0000001 e `x ** 0.5` de número negativo. Divida por `(d || 1)`, e `maratona.cjs` aponta o campo.
- **Preto só em cima de um material:** textura com `needsUpdate` sem imagem, ou metal sem `scene.environment`.
- **Tudo lavado:** textura de cor sem `SRGBColorSpace`, ou cor convertida duas vezes num shader próprio.
- **Pontos brancos estourando no brilho:** um pixel com valor absurdo (reflexo de sol). Corte com `min(c, vec3(24.))` antes de borrar.
- **Depois de trocar de aba no Android a cena volta sem texturas:** o contexto da placa se perdeu. O three.js recria quase tudo, menos o que foi desenhado em alvo (foto do céu, sombra de contato) e textura cuja imagem você descartou para poupar memória. Refaça em `motor.ao('restaurar', fn)`.

## Coisa que some, pisca ou cintila

- **Objeto some no canto da tela:** `frustumCulled` com vértice deslocado no shader, ou esfera calculada antes de mexer na geometria. Chame `computeBoundingSphere()` ou desligue o corte daquele objeto.
- **Objetos instanciados somem todos juntos:** a `InstancedMesh` é cortada pela esfera do conjunto. `frustumCulled = false` e corte por conta própria (`povoar`).
- **Superfícies piscando uma na outra (z-fighting):** `near` pequeno demais. `perto: .1` com `longe: 5000` não funciona; suba o `near` antes de qualquer outra coisa. Decalque: `polygonOffset`.
- **Troca de detalhe piscando:** falta folga entre ir e voltar.
- **Chão cintilando ao longe:** textura sem mipmap, sem anisotropia, ou relevo de shader que não some com a distância.
- **Transparente na frente some com o de trás:** transparente não grava profundidade e é ordenado por objeto. `renderOrder` e `depthWrite: false`.
- **A textura escorrega por cima do objeto que anda ou gira:** a variação de `vestir` é presa ao mundo. `objeto: true`.
- **Relevo de shader em quadradinhos de 2 × 2 pixels na luz rasante:** normal tirada com `dFdx(altura)`. Calcule a altura três vezes (no ponto, no pixel do lado e no de cima), como faz `vestir({ altura })`.
- **Poeira ou chuva só perto da lente:** a caixa de `criarCampo` é medida a partir da câmera e não chega no assunto. Aumente o fundo da caixa.
- **Uma linha do texto sai borrada:** está em outra profundidade e fora do foco. Aproxime os planos ou feche a `abertura`.
- **Efeito de shader sumiu depois de trocar a versão:** o trecho `#include` mudou de nome, e `replace` não reclama quando não acha.

## Sombra

- **Fio de luz entre o objeto e a sombra:** `shadowSide: THREE.FrontSide`.
- **Riscos na face iluminada:** `normalBias` de uns 2 pixels do mapa de sombra.
- **Sombra serrilhada de beiral ou chapa fina:** `shadowSide: THREE.DoubleSide` nesse material.
- **Sombra some quando a câmera vira:** o objeto fora da tela foi cortado e parou de projetar. Mantenha os que estão a menos de `raioSombra`.
- **Sombra de contato fica do lado errado:** na foto de baixo para cima o eixo vira; `estudio.js` já corrige.

## Movimento

- **Treme em tela de 120 Hz:** o objeto é desenhado na posição do último passo. Use `Corpo` e `mostrar(alfa)`.
- **Rápido num aparelho, lento no outro:** conta sem `dt`, ou `* 0.1` no lugar de `suave`.
- **Trava e nunca mais volta:** o passo fixo acumulou atraso e cada quadro ficou mais caro que o anterior. O motor limita o atraso a 0,1 s; não tire esse limite.
- **Atravessa parede em alta velocidade:** anda mais que o próprio tamanho por passo. Divida o passo.
- **O pé patina:** a animação corre pelo relógio, não pela distância andada.
- **Quem cai renasce batendo:** o ponto de volta olha para um obstáculo. Teste direções e escolha a livre (`renascer()`).

## Celular

- **Arrasta e a página rola, ou o toque morre no meio:** falta `touch-action: none` no elemento. Se a página **precisa** rolar (produto dentro de um site), use `touch-action: pan-y` e gire só com o arrasto lateral.
- **O carro acelera sozinho:** o dedo saiu da tela ou o sistema cancelou o toque. Trate `pointercancel` e `blur`.
- **Só um botão por vez funciona:** está usando `click` ou evento de mouse. Use `pointerdown` com `setPointerCapture` e guarde o `pointerId`.
- **Segurar o botão abre menu ou seleciona texto:** `user-select: none`, `-webkit-touch-callout: none` e `contextmenu` com `preventDefault`.
- **Sem som:** o áudio só começa dentro de um toque. No iPhone, a chave de silencioso também cala.
- **Título cortado com o celular deitado:** a altura cai para 320 a 390 px. Tamanho em `clamp(..., Nvh, ...)` e teste em `deitado` e `pequeno`.
- **O texto por cima da cena engole o arrasto:** `pointer-events: none` no bloco de texto, `auto` só nos botões.
- **Botão sob o entalhe ou a barra de baixo:** `viewport-fit=cover` com `env(safe-area-inset-*)`.
- **Esquenta e fica lento após alguns minutos:** densidade alta demais. O motor baixa a nitidez sozinho; deixe o nível Leve como padrão.

## Interface

- **`hidden` não esconde:** qualquer `display` no CSS vence. `[hidden] { display: none !important; }`.
- **O texto da página sumiu:** a cena `fixed` foi pintada por cima. `z-index` no bloco de texto (`ver.cjs` acusa "escondido atrás da cena").
- **Placar aparece por baixo do menu:** a troca de tela não passa por uma função só.
- **Espaço aciona o botão que ficou com foco:** tire o foco (`blur()`) ao começar, ou ignore a tecla quando o alvo é um botão.
- **Texto treme quando o número muda:** `font-variant-numeric: tabular-nums`.
- **Etiqueta presa a um ponto 3D aparece quando ele está atrás da câmera:** confira `z` depois de `project()`; acima de 1, esconda.

## Só quebra depois de um tempo

- **Memória crescendo:** objeto criado por tiro ou por fase, sem `dispose()`. Reuse.
- **Engasgo a cada poucos segundos:** `new` dentro do quadro.
- **Engasgo na primeira explosão:** material compilado na hora. Deixe um exemplar na cena durante a carga.
- **Cor de cada cópia tingindo o que não devia** (tronco verde): marque a parte com `fixa: true` em `juntar`.

## Testes que enganam

- **Quadros por segundo medidos no Chromium de teste não valem nada:** o desenho é por software.
- **`renderer.info` zera a cada passada.** O motor soma o quadro inteiro; use `cena.medir()`.
- **Dois dedos no Chromium de teste:** para soltar só um, o `touchEnd` leva o dedo que **sai**, não os que ficam. Com a lista errada, o teste acusa um botão preso que não existe (`toque.cjs` já faz certo).
- **Foto pega a transição de CSS pela metade.** `ver.cjs` termina as animações antes de fotografar.
- **A interface cobre a foto da cena.** `cena.olhar(posição, alvo)` prende a câmera e esconde a interface.
- **"O piloto não termina" pode ser defeito do jogo.** Foi assim que apareceu a queda sem fim: trate como pista.
- **Comparar duas fotos com capim, água ou grão ligados sempre dá diferença.** Congele o tempo (`cena.manual(true)`).
