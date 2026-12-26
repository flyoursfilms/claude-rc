# claude-rc

Vídeos e artes da página **O Baiano Cristão**, feitos por código.

| Pasta | O que tem |
|---|---|
| `piloto-brasas/` | "As duas fogueiras de Pedro": roteiro, tempos das palavras, mixagem (`audio/mix.py`) e arte do perfil |
| `piloto-brasas/video/` | Versão vertical (1080×1920) nos estilos A (luz de brasa), B (desenho animado) e C (miniatura 3D) |
| `piloto-brasas/video-h/` | Versão horizontal (1920×1080) dos mesmos três estilos |
| `baiano-cristao-reel/`, `baiano-cristao-reel-2/` | Primeiros Reels em Remotion |
| `reel-v1/` a `reel-v6/` | Lote de 6 Reels em Remotion |
| `skill-build/` | Skills `baiano-cristao-reel` (edita vídeo ou áudio enviado; `skill-test/` é o teste dela) e `baiano-cristao-luz-de-brasa` (cria e valida vídeo do zero no estilo A) |
| `skill-build/baiano-cristao-design/`, `entrega-design/` | Skill de design: carrossel contínuo em 3D por código (`motor3d/`) e post, card e story em 2D (`motor/`). O arquivo para instalar é `entrega-design/baiano-cristao-design.skill` |
| `carrossel-nao-e-so-cansaco/` | Carrossel com cenas em 3D feitas por código, sem IA de imagem. Slides e legenda em `pronto/`; `LEIA-ME.md` mostra como mudar o texto ou uma cena |
| `carrossel-ninguem-atende/` | Carrossel contínuo no deserto, do meio-dia à manhã seguinte, em 3D por código. Slides, faixa inteira e legenda em `pronto/`; `LEIA-ME.md` mostra como mudar |
| `carrossel-voce-se-escondeu/` | Carrossel contínuo na floresta, da noite à manhã, em 3D por código. Slides, faixa inteira e legenda em `pronto/` |
| `carrossel-voce-desmontou/` | Carrossel em blocos de montar: Neemias e o muro, em 3D por código. Slides, faixa inteira e legenda em `pronto/` |
| `torre-de-babel/`, `entrega-torre-de-babel/` | Vídeo vertical da Torre de Babel no estilo A: código, trilha, capa e legenda |
| `entrega*/` | Capas, legendas e artes de perfil prontas |
| `marca/` | Logo original |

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

## Reels em Remotion

`npm install` e depois `npx remotion studio` dentro da pasta.

## O que não está aqui

Vídeos prontos, áudios (narração e efeitos), fotos tiradas dos vídeos e a análise dos vídeos de referência. Sem os áudios, as imagens renderizam, mas a mixagem e os Reels em Remotion não.
