# Receitas

Cada uma aponta a peça pronta e o que costuma dar errado. As peças estão em `pecas/` do projeto criado por `novo.sh`.

Índice: [produto girando](#produto-girando) · [produto dentro de um site que rola](#produto-dentro-de-um-site-que-rola) · [cena guiada pela rolagem](#cena-guiada-pela-rolagem) · [nome ou frase em 3D](#nome-ou-frase-em-3d) · [vídeo para Reel](#vídeo-para-reel) · [logotipo em 3D](#logotipo-em-3d) · [modelo .glb](#modelo-pronto-glb) · [partículas](#partículas) · [queimar, dissolver, varrer](#queimar-dissolver-varrer) · [espaço e nave](#espaço-e-nave) · [tocar em objeto](#tocar-em-objeto-e-etiqueta-presa) · [tiros e inimigos](#tiros-e-inimigos) · [mundo com relevo, água e mato](#mundo-com-relevo-água-e-mato) · [cidade ou lugar real](#cidade-ou-lugar-real) · [React, Vite, Next](#react-vite-next) · [entregar](#entregar)

## Produto girando

`novo.sh DESTINO vitrine`. Troque a função `montar()`; o giro, as cores, a abertura em partes e as notas já funcionam.

- Garrafa, lente, copo, pote, roda: `torno(arredondar(perfil, raio))`, com o perfil em `[raio, altura]` de baixo para cima. Meça as proporções numa foto do produto real antes de escrever o perfil.
- Rótulo: `desenho(...)` num cilindro um fio de cabelo maior que a peça (`raio + .0015`). Texto do rótulo com a fonte carregada antes, e o nome em até uns 110 graus de volta: mais largo que isso, nunca se lê inteiro de frente. Desenhe em branco sobre transparente e a cor da letra vem do material.
- Tom `neutro` no acabamento, para a cor da marca sair certa.
- Líquido e vidro: três cascas bastam: vidro de fora, líquido por dentro com `opacity` alta e uma tampa opaca. Só use `transmission` no Alto.
- Invente nome e dados só se a pessoa não deu, e diga que são de exemplo.

## Produto dentro de um site que rola

O canvas da vitrine usa `touch-action: none`, que **trava a rolagem** de quem passa o dedo por cima. Num site com mais seções:

- `touch-action: pan-y` no canvas: subir e descer rola a página, arrastar de lado gira.
- Gire só na horizontal e não prenda a roda do mouse (tire o `wheel` com `preventDefault`, ou exija Ctrl).
- `canvas` com `position: absolute` dentro da seção, não `fixed`, e altura fixa em `svh`. O motor para de desenhar sozinho quando ela sai da tela.
- Texto por cima do canvas com `pointer-events: none` (e `auto` só nos botões), senão o dedo não chega no produto.
- O produto foge do texto com `camera.setViewOffset`: para o lado na tela larga, para baixo no celular em pé. Quando ele abre ou cresce, confira de novo a borda da tela.
- A cor escolhida pode mandar na página inteira: `setProperty('--fundo', cor)` no CSS e `estudio.fundo(cor)` na cena.
- Prove com `toque.cjs`: de lado gira, para cima rola.
- Sem WebGL a página precisa continuar útil: título, texto e botão ficam no HTML, e uma foto (tirada com `ver.cjs`) entra no lugar da cena.

## Cena guiada pela rolagem

Canvas `fixed` no fundo, seções por cima (`main { position: relative; z-index: 1 }`, senão a cena pinta por cima do texto). O progresso é a única entrada:

```js
let alvo = 0, k = 0;
addEventListener('scroll', () => { alvo = scrollY / (document.documentElement.scrollHeight - innerHeight); }, { passive: true });
function quadro(dt) { k = suave(k, alvo, 6, dt); /* câmera, abertura e luz saem de k */ }
```

O `canvas` fica com `pointer-events: none` e a página, sem o `overflow: hidden` do modelo. Três ou quatro posições de câmera, uma por seção, com `smoothstep` entre elas, valem mais que um movimento contínuo.

Para fotografar cada seção: `cena.vistas.meio = () => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2)`. O `toque.cjs` confere que rolar com o dedo mexe na cena.

## Nome ou frase em 3D

`novo.sh DESTINO letreiro`, depois gere as letras da frase:

```bash
node scripts/letras.cjs alfa-slab-one "LUZ, CÂMERA, AÇÃO" DESTINO/fonte.js
```

- A marca já tem letra e cor? Use as dela (`node scripts/letras.cjs caminho/da/fonte.woff2 "NOME" ...`), com tom `neutro` no acabamento.
- Aceita arquivo de fonte da pessoa ou nome de fonte livre do pacote `@fontsource` (as do Google Fonts, com hífen e minúsculas). O script avisa se faltar letra ou acento.
- Fonte grossa segura o 3D. Fina e manuscrita vira arame: aumente a espessura e tire o chanfro.
- `letras(fonte, texto, {...})` devolve letra por letra, para animar cada uma. `preencher(formas, passo, margem)` dá os pontos para lâmpadas, rebites ou flores.
- A letra tem de **fazer** o que a palavra diz (acender, focar, bater, quebrar). Girar por girar cansa.

## Vídeo para Reel

Tudo na cena deve depender só de `motor.tempo`. O mesmo tempo dá sempre a mesma imagem, então dá para gravar quadro a quadro com qualidade cheia numa máquina lenta.

```bash
node scripts/gravar.cjs PASTA index.html saida.mp4 --largura 360 --altura 640 --borrao 1 --fps 15 --nivel 0   # prévia em segundos
node scripts/gravar.cjs PASTA index.html saida.mp4                                                          # final 1080x1920, 30 fps
```

- **Som:** o que a cena toca com `criarSom` (em `passo` ou `quadro`) entra no vídeo, no tempo certo e com volume acertado. `--som trilha.mp3` troca por um arquivo; `--som nao` deixa mudo.
- **Jogo em vídeo:** `--robo --inicio 20 --segundos 15` grava o piloto jogando, a partir do segundo 20.
- A final com `--borrao 4` leva minutos (3 min para 6 s, nesta máquina): deixe rodando ao fundo. Mais de 10 s: `--partes 4` e paciência, ou `--borrao 2`.
- O script grava também uma tira com 8 momentos. **Olhe a tira** antes de entregar.
- `cena.duracao = 6` diz a duração. `cena.comecar()`, se existir, roda antes do primeiro quadro.
- Nada importante nos 250 px de baixo nem nos 120 px da direita: os botões do aplicativo cobrem.
- O primeiro quadro é a capa automática: não comece no preto, e deixe o nome legível nele, mesmo apagado.
- Depois da batida principal ainda faltam segundos: guarde um segundo acontecimento pequeno (um brilho que corre, a luz que abre), senão o fim parece foto.
- Batida da música: ponha os tempos numa lista e leia `motor.tempo` contra ela. Som só com direito de uso.
- `--html` grava também o que estiver em HTML por cima da cena (sem desfoque de movimento).

## Logotipo em 3D

```js
const L = logotipo(await (await fetch('./logo.svg')).text(), { altura: 1.2, espessura: .25 });
L.partes.forEach(p => grupo.add(new THREE.Mesh(p.geometria, acabamento.pintura(p.cor))));
```

- Precisa de forma preenchida. Traço (`stroke`) tem de ser expandido em contorno antes.
- Só há PNG ou JPG? Peça o vetor. Sem ele, trace com o `imagetracerjs` (npm, domínio público) em poucas cores e **mostre o resultado antes de seguir**: logotipo torto é pior que logotipo chapado.
- Não redesenhe a marca de ninguém de memória.

## Modelo pronto (.glb)

```js
const nave = await carregarModelo('./modelos/nave.glb', { maior: 4 });   // 4 m no lado mais comprido, pé no chão, centrada
scene.add(nave.raiz); nave.tocar('voar');                                // e no quadro: nave.atualizar(dt)
```

- `nave.pecas` é quantas chamadas de desenho ele custa; `nave.triangulos`, o peso. Acima de 10 peças ou 50 mil triângulos, emagreça:
  ```bash
  npx @gltf-transform/cli optimize entrada.glb saida.glb --compress quantize --texture-compress webp --texture-size 1024
  ```
  `quantize` dispensa decodificador. Um boneco de 2 MB caiu para 241 KB.
- Frente torta: `giro: Math.PI`. Cor lavada ou preta: falta `scene.environment`.
- **Licença:** use só o que a pessoa enviou ou o que tem licença livre clara (CC0, CC-BY com crédito). Escreva a origem no projeto.
- Muitas cópias do mesmo modelo: junte a malha e use `povoar`.

## Partículas

```js
const faiscas = criarParticulas(motor, { tipo: 'luz', quantas: 400, brilho: 7 });
faiscas.soltar({ em: [0, 1, 0], n: 80, vel: [0, 3, 0], forca: [2, 6], tamanho: [.09, .02], vida: [.4, 1.1], cores: ['#ffd58a'] });
```

| Efeito | tipo | Acerto |
|---|---|---|
| Fogo | `luz`, `gravidade: 0` | 5 a cada 2 passos, `vel: [0, 2.4, 0]`, `tamanho: [.42, .05]`, laranja e amarelo |
| Fumaça | `fumaca` | 1 a cada 2 passos, `tamanho: [.4, 1.7]`, `opaco: .5`, cinza quente |
| Faísca, batida | `luz`, `brilho: 7` | 60 a 100 de uma vez, vida curta |
| Poeira de roda | `fumaca`, `gravidade: .2` | cor do chão, `opaco: .3` |
| Confete | `confete` | 160 de uma vez, `vel: [0, 7, 0]`, `vida: [2, 3.5]` |

Crie na montagem (o material é compilado na carga) e chame `soltar` dentro de `passo`. Fumaça grande perto da câmera pesa: ela cobre a tela várias vezes.

O que enche o ar é outra função, um campo sem fim em volta da câmera:

```js
const chuva = criarCampo(motor, { quantas: 9000, caixa: [26, 16, 26], velocidade: [2, -11, 0], risco: .05, tamanho: .014, cor: '#dfe9ee' });
```

| Efeito | Acerto |
|---|---|
| Chuva | o de cima; a cor é a do céu, clareada |
| Neve | `quantas: 7000`, `caixa: [20, 13, 20]`, `velocidade: [.4, -1.1, .2]`, `risco: 0`, `balanca: .3`, `tamanho: .04`, `opaco: .9` |
| Poeira na luz | `quantas: 900`, `velocidade: [.06, -.1, .03]`, `risco: 0`, `tamanho: .013`, `soma: true` |
| Riscos de velocidade | `velocidade` contrária ao movimento, `risco: .04`, `soma: true`; mude `campo.velocidade` a cada quadro |

A caixa é medida **a partir da câmera**: se o assunto está a 12 m, ela precisa de uns 30 m de fundo para chegar nele. Ficou ralo? Encolha a caixa antes de aumentar `quantas`; cada campo é uma chamada só.

## Queimar, dissolver, varrer

Uma linha que anda pelo objeto e muda o que ficou para trás. `vestir` aceita valores seus:

```js
const uFrente = { value: -2 };
vestir(material, { uniforms: { uFrente }, fragmento: `
  float q = uFrente - vMundo.x + (_m(vMundo * 3.) - .5) * .9;                 // maior que 0: a linha já passou; o ruído rasga a borda
  diffuseColor.rgb = mix(vec3(.035), diffuseColor.rgb, smoothstep(0., .1, q)); // antes, ferro escuro; depois, a cor
  totalEmissiveRadiance += vec3(9., 4., 1.) * exp(-pow(q / .055, 2.));` });    // o fio de fogo
// no quadro: uFrente.value = lerp(-2, 2, k)
```

Para sumir de verdade, `if (q > 0.) discard;` com `side: THREE.DoubleSide` no material (o avesso aparece pelo buraco). A sombra não acompanha o `discard`: desligue `castShadow` no meio do caminho. Solte faíscas em `[uFrente.value, y, z]` e o olho junta as duas coisas.

## Espaço e nave

`novo.sh DESTINO vazio` e troque `criarCeu` por `criarEspaco` + `criarPlaneta` (`espaco.js`).

- Espaço preto não tem forma. Dê uma cor escura à noite (petróleo, vinho), uma luz lateral forte e um planeta grande cortado pela borda.
- Sem ar não há névoa: a profundidade vem de pedras em três tamanhos, das menores e mais escuras ao fundo, e de `criarCampo` passando rápido.
- Pedra que gira: `vestir(..., { objeto: true })`, senão a textura escorrega por cima dela.
- A nave fica parada e o mundo vem até ela; as coordenadas continuam pequenas e nada treme.
- Chama de motor: cone com borda que some no ângulo raso (fresnel), nunca de contorno duro.

## Tocar em objeto e etiqueta presa

```js
aoTocar(motor, [porta, chave], (objeto, ponto) => { if (objeto === porta) abrir(); });
```

Arrastar não conta como toque. Alvo pequeno no celular: ponha um cubo invisível maior em volta (`material.colorWrite = false; material.depthWrite = false`).

Etiqueta em HTML presa a um ponto: `v.copy(ponto).project(camera)`; `x = (v.x + 1) * largura / 2`, `y = (1 - v.y) * altura / 2`; esconda se `v.z > 1`. Veja `NOTAS` em `vitrine.js`.

## Tiros e inimigos

Lista de tamanho fixo, uma `InstancedMesh` por tipo, `vivo` ligado e desligado. Nunca `scene.add` e `remove` no meio do jogo.

```js
const tiros = Array.from({ length: 60 }, () => ({ vivo: false, p: new THREE.Vector3(), v: new THREE.Vector3(), vida: 0 }));
function atirar(p, v) { const t = tiros.find(t => !t.vivo); if (!t) return; t.vivo = true; t.p.copy(p); t.v.copy(v); t.vida = 1.6; }
```

No quadro, escreva só os vivos na matriz e acerte `malha.count`. Colisão por distância ao quadrado; tiro rápido testa o segmento entre a posição velha e a nova.

## Mundo com relevo, água e mato

`novo.sh DESTINO jogo` já traz tudo ligado. A ordem: `criarTerreno` → `povoar` → `criarAgua` → `criarRelva` → `criarCeu`.

- `altura(x, z)` é uma função pura. Comece por uma forma grande (vale, ilha, serra) e some `ondulacao` por cima; ruído puro vira mingau.
- O caminho do jogador se desenha **antes** do relevo: rebaixe o terreno em volta da estrada, do rio, da pista.
- A cor do chão sai de altura, inclinação e distância da água. Mais que quatro cores já confunde.

## Cidade ou lugar real

Dados abertos, sem chave de acesso:

- **Ruas, prédios, água, praças:** Overture Maps, em `s3://overturemaps-us-west-2/release/VERSAO/theme=...`, lido só no recorte com `pyarrow` (filtre por `bbox`). Inclui OpenStreetMap, Microsoft e Google.
- **Relevo:** `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/X/Y.png`; altura = `R * 256 + G + B / 256 - 32768`.

Como fazer:

1. Escolha o centro e converta para metros: `x = (lon - LON) * 111320 * cos(lat)`, `z = -(lat - LAT) * 110700`.
2. Simplifique as linhas (`shapely`, 0,5 a 1 m) e arredonde para 0,1 m. O recorte de 9 × 9 km coube em poucos MB.
3. Suavize o relevo e **assente as ruas nele** antes de gerar o chão.
4. Junte as casas por quadra numa malha só; corte por quadra e por horizonte (`desempenho.md`).
5. Diga à pessoa o que é real (traçado, nomes, posição) e o que é inventado (altura, cor, fachada). Altura de prédio quase nunca existe nos dados.
6. **Crédito obrigatório** na tela: "© colaboradores do OpenStreetMap (ODbL), Overture Maps". O arquivo derivado continua sob a ODbL.

Existe uma cidade completa feita assim no repositório `claude-rc` (pastas `mapa-teixeira/` e `jogo-mundo-aberto/`): se ele estiver à mão, parta dela.

Não use imagem do Google Maps, Google Earth ou Street View: a licença não permite.

## React, Vite, Next

Copie `lib/` e `pecas/` para o projeto e aponte o nome `three` para o arquivo daqui (ele traz os extras que as peças usam):

```js
// vite.config.js
resolve: { alias: { three: path.resolve('src/tres/lib/three.js') } }
```

```jsx
useEffect(() => { const motor = montarCena(ref.current); return () => motor.fim(); }, []);
```

- `motor.fim()` para o laço e solta a memória. Sem isso, cada visita à página deixa uma cena viva.
- No Next, a cena só existe no navegador: `dynamic(() => import('./Cena'), { ssr: false })`.
- No modo estrito do React o efeito roda duas vezes em desenvolvimento; com `fim()` não há problema, desde que o `canvas` seja criado dentro do efeito.
- Já usa `@react-three/fiber`? Fique nele e aproveite daqui só materiais, geometria e referências.

## Entregar

- **Um arquivo que abre com dois cliques:** `node scripts/unir.cjs PASTA index.html saida.html`. Junta código, biblioteca, fontes, imagens, sons e modelos.
- **Hospedar:** a pasta inteira, sem etapa de construção (Netlify, Vercel, GitHub Pages, Hostinger).
- **Página de artifact:** publique a pasta com os arquivos separados. `index.html` com título e descrição, tudo por caminho relativo; tela cheia e som só a partir de um toque; nada de `alert` nem `confirm`.
- **Celular da pessoa:** mande o link, não a pasta.
