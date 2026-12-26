# Carrossel em 3D: como a faixa funciona

1. Faixa e medidas · 2. O projeto · 3. Camadas do HTML · 4. Ambientes · 5. Peças prontas · 6. Luz e neblina · 7. O que cruza as emendas

## 1. Faixa e medidas
Uma câmera panorâmica só, parada no meio da cena. Cada slide é uma fatia de 24° da volta, por isso o objeto cortado num slide continua exato no outro. Nunca troque a câmera entre slides.
- `u` é o lugar na faixa: 1 = centro do slide 1, 1.5 = emenda entre 1 e 2. `r` é a distância em metros.
- Pense em pixels e converta: `pix(k, x)` → u; `alt_pix(y, r)` → altura; `tam_pix(px, r)` → tamanho em metros.
- `poe(objs, u, r)` apoia no chão, de frente para a câmera; com `z=alt_pix(y, r)` fica no ar. No exemplo, `P(k, x, y, r)` e `G(k, x, r)` dão pontos no ar e no chão.
- Horizonte em y 930. Na mata, o chão aparece em y ≈ 1130 com r 13, e sai do quadro com r menor que 9: o que está no chão fica em r 12 a 14; o que flutua ou pende, em r 8 a 11.

## 2. O projeto
| Arquivo | O que é |
|---|---|
| `cenas/cenas.py` | `AR` e `LUZ` por slide, listas de árvores e moitas, `caminho()` do fio, uma função por objeto, `LUGARES` (de que u até que u cada função aparece) |
| `carrossel.html` | os textos: `data-x`/`data-y` = canto da maiúscula, `data-w` = largura da linha, `data-f` = tamanho |
| `luzes.json` | de onde saem os feixes de luz (apague se não quiser) |

`LUGARES` precisa cobrir 0,72 slide para cada lado do objeto, porque cada render leva 240 px de sobra para fundir a luz com o vizinho. Objeto que some na emenda quase sempre é isso.
`marca(objs, 2)` = passa na frente do texto. `marca(objs, 1)` = na frente e no verde-limão exato da marca (o filme do Blender desbota o limão; a costura recolore).

## 3. Camadas do HTML, de trás para a frente
cenário (`data-cena`) → feixes (`data-raios`) → `.sombra` → palavra gigante → `data-frente` (só o que cobre a letra) → frase que precisa ser lida inteira → rodapé e grão.
A palavra gigante pode ser meio tapada (até uns 60% por letra); a frase explicativa, nunca. Limão só na palavra do slide e no botão.
Com céu à parte (deserto), ponha `<img src="imagens/ceuN.webp">` antes da cena.

## 4. Ambientes
- **`floresta.py`**: `mata(k, neblina, troncos, ...)` monta chão com trilha, pinheiros, samambaias, capim, ramos e fundo fechado. `clareira(u, r)` abre espaço.
- **`deserto.py`**: `terreno(u0, u1, q, m_areia())`, dunas em `DUNAS`, pegadas em `PASSO_R`, `monte()` para areia no pé dos objetos. Céu em `firmamento.py saida.webp` (salve como `render/previa/ceu.webp` ou `render/final/ceu.webp`). Coluna de fogo em `fogo.py` (uns 3 min).
- **`blocos.py`** ("formato lego"): mundo de blocos de montar, leve (rascunho dos 7 em 1 min). `placas` chão com pinos, `muro(celulas, ...)` parede com letras embutidas (`texto(palavra)`), `morros`, `arvore`, `nuvem`, `astro`, `espalha` entulho, `estampa` palavra num bloco, `boneco(M, roupa, jeito, bracos, ajoelha)`, `raposa`. O fundo sai transparente: o céu é um degradê em CSS (`.ceu`). Não use o logo nem o nome da marca LEGO na arte, e mantenha o boneco de cabeça quadrada, que é desenho próprio. `GLIFOS` só tem as letras já usadas: desenhe as que faltarem em 7 × 7.
- **Colina**: `mundo.Morro`, `mundo.grama` (câmera própria, fora da faixa contínua).

**Ambiente novo** (mar, montanha, cidade, caverna...): crie `motor3d/<nome>.py` começando com `import panorama as pan; from panorama import *`. Escreva `altura(x, y, fino=True)` com o relevo em numpy e faça `pan.altura = altura`; faça o terreno em leque a partir da câmera (copie `terreno`) e espalhe detalhes com `espalha`, que usa malhas compartilhadas e por isso é leve. Realismo vem de três coisas: detalhe fino perto, neblina que apaga o longe e luz com direção.

## 5. Peças prontas (não refaça)
| Arquivo | Peças |
|---|---|
| `pecas_mata.py` | `fio(pontos)` barbante torcido, `folha_figueira`, `agulha`, `tabua(palavra)` placa pintada, `lampiao`, `tunica`, `fatia` de tronco, `m_tora` (madeira para letras), `escada`, `cogumelo`, `cordao` de lã |
| `pecas3d.py` | `letra(ch, alt, fundo, material)`, `m_gesso`, `fone` e `fio_mola`, `sandalia`, `pao_trancado`, `calendario`, `folha_solta(palavra)`, `antena`, `barraca`, `mana` |
| `objetos.py` | `livro(capa)`, `cama`, `porta`, `cadeira`, `pedra`, `haltere`, `balao`, `jarro`, `copo`, `pao`, e as bases `caixa`, `placa`, `torno`, `tubo`, `m_madeira`, `m_tecido`, `m_pintado`, `m_ferro` |
| `tecidos.py` | pano com simulação (edredom, toalha) |
| `lua.py` | lua cheia com fundo transparente |

Toda peça nasce de frente para -Y, com a base em z = 0 (o lampião nasce centrado no globo). Capa do e-book: `motor/marca/capa-guia.jpg`.
Teste de uma peça: `limpa()`, crie a peça, `mundo.luz(...)`, `mundo.camera(pos, alvo, fov)`, `mundo.render(arquivo, 520, 16, alt=520)`: uns 5 segundos.

## 6. Luz e neblina
`luz(k, (horizonte, meio, topo), chao, forca, *sois)`: `az` é visto do slide: 0 atrás da câmera, 90 à direita, 180 contraluz. Use dois sóis: um de trás, que recorta, e um da frente (az -30 a -45), que mostra o objeto. Só contraluz deixa o objeto preto.
`Neblina`: `perto` e `longe` são as cores do ar; é ela que dá o clima do slide. Mude aos poucos de um slide para o outro.

## 7. O que cruza as emendas
Planeje as 6 antes de modelar e escreva numa linha: "1|2 folha e fio, 2|3 agulha, 3|4 tronco e galho...". Elemento de curiosidade na borda direita em todos, menos no último.
