# claude-rc

Vídeos e artes da página **O Baiano Cristão**, feitos por código.

| Pasta | O que tem |
|---|---|
| `piloto-brasas/` | "As duas fogueiras de Pedro": roteiro, tempos das palavras, mixagem (`audio/mix.py`) e arte do perfil |
| `piloto-brasas/video/` | Versão vertical (1080×1920) nos estilos A (luz de brasa), B (desenho animado) e C (miniatura 3D) |
| `piloto-brasas/video-h/` | Versão horizontal (1920×1080) dos mesmos três estilos |
| `baiano-cristao-reel/`, `baiano-cristao-reel-2/` | Primeiros Reels em Remotion |
| `reel-v1/` a `reel-v6/` | Lote de 6 Reels em Remotion |
| `skill-build/` | Skills `baiano-cristao-reel` (edita vídeo ou áudio enviado; `skill-test/` é o teste dela), `baiano-cristao-luz-de-brasa` (cria e valida vídeo do zero no estilo A) e `threejs-3d` (jogo, produto, nome e vídeo em 3D com three.js: modelo pronto, peças e testes). `threejs-3d-testes/` tem os três projetos feitos para prová-la: jogo de nave, garrafa térmica num site e a abertura de Reel com o nome da página; `montar.sh` junta cada um com a biblioteca |
| `torre-de-babel/`, `entrega-torre-de-babel/` | Vídeo vertical da Torre de Babel no estilo A: código, trilha, capa e legenda |
| `serie-genesis/01-sete-dias/`, `entrega-sete-dias/` | Série Gênesis, vídeo 1 (Os 7 dias da criação) no estilo A: código, trilha, capa e legenda |
| `serie-genesis/02-adao-e-eva/`, `entrega-adao-e-eva/` | Série Gênesis, vídeo 2 (O pecado de Adão e Eva) no estilo A. Os desenhos novos estão em `video/src/eden.js`; o motor vem do vídeo 1 |
| `serie-genesis/03-caim-e-abel/`, `entrega-caim-e-abel/` | Bíblia sem Arrodeio, episódio 3 (Caim e Abel) no estilo A. Peças novas em `video/src/campo.js`: selo da série e cartões que mostram as capas e cenas dos episódios já postados; motor e desenhos vêm dos vídeos 1 e 2 |
| `serie-genesis/04-noe/`, `entrega-noe/` | Bíblia sem Arrodeio, episódio 4 (Noé) no estilo A; arca, arco-íris e projeto desenhados em `video/src/video.js`; trilha do banco em `video/audio/` |
| `natal/`, `entrega-natal/` | "Por que 25 de dezembro?" (Natal), vídeo avulso no estilo A. Peças novas em `video/src/natal.js`: folhinha, manjedoura, presépio, templo romano, moeda do Sol Invicto, roda dos meses, anjo; sons em `audio/gera_som.py` |
| `nascimento/`, `entrega-nascimento/` | "O Rei que não teve um quarto" (nascimento de Jesus), estilo A; reaproveita as peças de `natal/video/src/natal.js` |
| `serie-genesis/PLANEJAMENTO.md` | Plano da série em blocos, da criação ao Apocalipse |
| `serie-genesis/05-abraao/`, `entrega-abraao/` | Bíblia sem Arrodeio, bloco 2, episódio 1 (Abraão): estilo A, com o guia do perfil (capa original, `livro/livro.js`) animado na tela |
| `serie-genesis/06-isaque/`, `entrega-isaque/` | Bíblia sem Arrodeio, bloco 2, episódio 2 (Isaque no altar): estilo A, com o guia do perfil (capa original, `livro/livro.js`) animado na tela |
| `serie-genesis/07-jaco-e-esau/`, `entrega-jaco-e-esau/` | Bíblia sem Arrodeio, bloco 2, episódio 3 (Jacó e Esaú) |
| `remotion-cinematico/` | Modelo em Remotion: fundo em shader, parallax, feixe de luz, partículas e legendas por palavra (`src/transcript.json`); exemplo com o Abraão |
| `livro/` | Livrinho animado do guia (`livro.js`), usado em qualquer vídeo; regras em `skill-build/.../references/livro.md` |
| `quiz-biblico/`, `entrega-quiz-biblico/` | "Prova da Bíblia": quiz de 10 perguntas com lista, contagem de 3 s e apresentador baiano desenhado em `video/src/video.js`; `audio/pausas.py` abre a contagem na narração. `video-lego/`: versão aprovada em bloquinhos 3D, com níveis fácil, intermediário e difícil (`src/blocos.js`). `parte-2/` e `parte-3/`: quizzes no formato em bloquinhos. `video-anime/`: teste de estilo |
| `teste-instagram/`, `entrega-teste-5-formatos/` | Reels de teste: uma narração em 5 formatos (1 luz de brasa, 2 letra gigante, 3 desenho animado, 4 miniatura 3D, 5 quiz), cada um com sua trilha (`audio/trilhas.py`) |
| `entrega*/` | Capas, legendas e artes de perfil prontas |
| `marca/` | Logo original |
| `jogo-corrida/` | Jogo "Corrida na Orla": corrida arcade no navegador, com 30 carros, num arquivo só (`index.html`, é só abrir) |
| `jogo-mundo-aberto/` | Jogo "Rota Livre": mundo aberto em 3D (three.js, incluído em `lib/`), com 135 carros, oficina e dois mapas à escolha: a ilha e a cidade real de Teixeira de Freitas. `cidades.js` e `base.js` (escolha do mapa e base comum), `grafico.js` (efeitos de imagem), `mundo.js` (ilha, estradas, céu), `teixeira.js` (ruas, casas, praças e corridas da cidade), `teixeira-cena.js` (desenho leve da cidade: relevo em placas, casas numa chamada só, oclusão por horizonte), `teixeira-dados.js` (dados do mapa, gerado por `mapa-teixeira/`), `carros.js` e `catalogo.js` (lista de carros), `carroceria.js` (modelos, rodas, pintura), `fisica.js` (chassi, pneus, pisos, ajudas, danos, telemetria), `cabine.js` (câmeras e interior), `visao.js` (frustum/occlusion culling e LOD), `oficina.js` (peças, ajuste, garagem), `som.js`, `jogo.js` (corridas, mapa, telas). Abrir `index.html` |
| `mapa-teixeira/` | Scripts que geram o mapa real de Teixeira de Freitas a partir de dados abertos (OpenStreetMap, Overture Maps, relevo SRTM), com os créditos e como refazer |

## Renderizar o piloto

Precisa de Node 22, ffmpeg e Playwright com Chromium.

```bash
cd piloto-brasas/video && npm install
```

```bash
cd piloto-brasas/video-h && ln -sfn ../video/node_modules node_modules
```

```bash
node render.mjs sheet A "1,20,40" previa.jpg 3 0.3
```

```bash
node render.mjs video A out/A.mp4
```

Rode um render por vez em cada pasta: todos gravam o mesmo `bundle.js`.

## Renderizar o teste de 5 formatos

O número escolhe o formato (1 a 5); a narração é sempre a mesma. Usa os pacotes de `piloto-brasas/video`.

```bash
cd teste-instagram && ln -sfn ../piloto-brasas/video/node_modules node_modules && mkdir -p out
```

```bash
python3 audio/trilhas.py 3 audio/narracao.mp3 out/trilha-3.wav
```

```bash
FORMATO=3 ./render.sh out/3-desenho-animado.mp4 out/trilha-3.wav
```

## Renderizar a série Gênesis

Cada vídeo tem `video/render.sh`. Do vídeo 2 em diante, os pacotes e o motor vêm de `01-sete-dias/video`. O vídeo 3 também usa os desenhos do vídeo 2.

```bash
cd serie-genesis/01-sete-dias/video && npm install
```

```bash
cd serie-genesis/02-adao-e-eva/video && ln -sfn ../../01-sete-dias/video/node_modules node_modules
```

```bash
(cd audio && python3 mix.py som.json ../../audio/narracao-adao-e-eva.mp3 mix.wav) && ./render.sh out/adao-e-eva-9x16.mp4 audio/mix.wav
```

## Reels em Remotion

`npm install` e depois `npx remotion studio` dentro da pasta.

## O que não está aqui

Vídeos prontos, áudios (narração e efeitos), fotos tiradas dos vídeos e a análise dos vídeos de referência. Sem os áudios, as imagens renderizam, mas a mixagem e os Reels em Remotion não.
