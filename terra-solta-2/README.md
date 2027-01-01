# Terra Solta 2

Jogo de motocross 3D para navegador (computador e celular), feito em three.js, sem instalar nada. São 23 motos, 4 quadriciclos, 14 pistas, dia e noite, visão de dentro do capacete, rivais, som próprio para cada motor e quatro níveis de imagem.

## O que mudou em relação ao primeiro

- **Três mundos novos** (`src/pistas.js`, `src/visuais.js`): Vale das Sequoias, Vale Florido e Noite de Natal (enfeites em `src/natal.js`, neve em `src/efeitos.js`, árvores e flores em `src/plantas2.js`), com os maiores saltos do jogo.
- **Sulcos fundos** no relevo (`sulcos` em `src/pista.js`) e no sombreador do chão (`FUNDO` em `src/chao.js`).
- **Whip mais fundo e scrub** (`src/fisica.js`): segurar a direção no ar deita a moto, que volta sozinha perto do chão com a ajuda ligada; virar na beira da rampa troca altura por velocidade.
- **Replay de cinema** (`src/replay.js`): grava os últimos 3 minutos, escolhe os melhores momentos e corta entre beira de pista, perseguição, drone e vista aérea, com câmera lenta nos dois maiores saltos. Abre na pausa e no fim da prova.
- **Câmera de drone** ao vivo, tecido da roupa ao vento, moletons, sons de interface gravados e opção de tela limpa.

## Como abrir

Sirva a pasta por HTTP e abra `index.html` (os módulos não carregam por `file://`):

```
cd terra-solta-2 && python3 -m http.server 8000
```

## Duas versões

`index.html` é a pública. `python3 faz-dev.py` cria `dev/index.html`, a do desenvolvedor: todas as fases, motos, pistas e peças abertas, moedas cheias e progresso guardado à parte. Na página do desenvolvedor esse arquivo entra como `index.html`; todo o resto é igual.

## Como jogar

| | Teclado | Celular | Controle |
|---|---|---|---|
| Guiar | Setas ou A e D | arrastar o dedo esquerdo | alavanca esquerda |
| Gás e freio | Setas ou W e S | botões à direita | gatilhos |
| Impulso no salto | Espaço: segure na subida, solte na crista | botão Impulso | botão A |
| Empinar | F: segure para andar na roda de trás, solte para baixar | botão Empinar (o polegar escorrega do gás para ele) | X ou RB |
| Peso para trás e para a frente | Q e E | arrastar para baixo e para cima | alavanca direita |
| Câmera, olhar para trás, voltar à pista | C, V, R | botão da câmera | Y, LB, B |
| Pausa e som | Esc e M | botão de pausa | Start |

"Tela cheia" fica no topo do menu e na pausa; o jogo lembra a escolha e volta para ela ao correr. Onde o aparelho não permite (iPhone), um aviso explica.

"Ajuda ligada" segura a empinada no ponto certo (sem ajuda, o gás levanta, o freio baixa e quem passa do equilíbrio cai de costas), alinha o pouso, acompanha a pista quando o guidão está solto e freia um pouco na entrada da curva. Na trilha estreita, um toque curto desloca a moto dentro do caminho e as motos fortes entregam menos potência. Na lama e na pedra molhada ela solta a mão: ali o controle é do piloto. "Desligada" deixa quase tudo por conta do piloto.

Provas: corrida com 7 rivais (5 no nível Leve, 4 nas trilhas), relógio e treino livre.

## Carreira, loja e manobras

- **Manobras** (`src/truques.js`, poses em `src/poses.js`): no ar o botão Impulso vira **Manobra** e o Empinar vira **Radical**; a direção escolhe qual. No teclado, Espaço e F com as setas, ou 1 a 9 e 0. Só vale se fechar antes do pouso e sem cair. Juntar manobras no mesmo salto multiplica, repetir vale menos. Os valores em pontos são escolha deste jogo.
- **Pontuação final da prova**: pontos do lugar (1º 1.000, 2º 800, 3º 600, resto 0) mais as manobras.
- **Ranking** (`src/carreira.js`): com rivais médios, +25, +22 e +20 para o pódio; do 4º em diante não pontua e perde de 4 a 12. Fáceis valem metade, difíceis valem mais.
- **Fases**: seis, abertas por estrelas (até três por pista), com motos divididas por potência. Cada moto tem preço em moedas do próprio jogo. Não há pagamento real.
- **Loja e cofre** (`src/oficina.js`, `src/itens.js`): 80 peças entre capacetes, óculos, roupas, luvas, botas, objetos, pintura, aros e bancos. Só aparência. A pintura do veículo fica em `src/pinta.js`.
- O progresso fica salvo no navegador do aparelho.

## Pistas

Todas têm a opção de noite em "Hora", com farol na moto, lanterna, luar e recorde separado. A Arena já é noturna.

| Pista | Volta | O que tem |
|---|---|---|
| Vale das Sequoias | 2 voltas | troncos de quase 50 m, areia clara, sol rasteiro e sulcos fundos |
| Vale Florido | 2 voltas | campo de flores no fim da tarde e os maiores saltos |
| Noite de Natal | 2 voltas | neve, aurora, pinheiros enfeitados, gnomos e quebra-nozes |
| Barro Vermelho | 2 voltas | fim de tarde, terra batida e mesas generosas |
| Arena Noturna | 4 voltas | supercross no estádio |
| Dunas e Lagoas | 2 voltas | areia funda, coqueiros e um vau de 24 m |
| Mata Atlântica | 2 voltas | chuva, lama e poças |
| Pedreira | 2 voltas | rocha, pó e os maiores saltos |
| Trilha do Pinhal | 1,5 km | floresta de pinheiros em volta toda, raízes, troncos e subida de 35% |
| Encosta da Serra | 1,4 km | trilha de um palmo no morro: barranco de um lado, vale do outro |
| Cachoeira da Laje | 1,4 km | queda de 14 m, duas travessias sobre pedra molhada |
| Rio do Barro | 1,8 km | dois trechos dentro do rio, um deles com 130 m, e oito poças de lama |
| Subida do Monte | 1,5 km | noventa metros de subida, rampa de 41% e descida de 47% |
| Deserto do Pó | 2 voltas | reta longa, saltos e poeira que esconde quem vem atrás |

**Pedra molhada:** até uns 20 km/h a moto passa; acima disso a traseira escapa. **Lama:** até uns 25 km/h passa e perde embalo; a 35 escapa; acima disso costuma jogar a moto para fora da trilha. Quem chega rápido demais recebe um aviso na tela.

**Primeira pessoa (tecla C):** braços, luvas, guidão, manetes, cabos e painel que funciona. Cada moto tem o painel do seu tipo: cristal líquido, tela colorida, redondo ou de ponteiro.

## Motos

As motos de rua entram modificadas para a terra: suspensão mais longa, roda dianteira maior, pneu com cravos, guidão alto, protetor de motor e escape alto. O curso da tabela já é o da versão adaptada.

| Moto | Classe | Motor | cv | Nm | Peso | Curso |
|---|---|---|---|---|---|---|
| Honda Tornado 300 | Trail | 294 cc, 1 cil. | 24,8 | 26,9 | 153 kg | 25 cm |
| Honda XRE 300 | Trail | 292 cc, 1 cil. | 26,1 | 27,6 | 156 kg | 25 cm |
| CFMOTO Ibex 450 | Trail | 450 cc, 2 cil. | 44,6 | 44 | 188 kg | 22 cm |
| Honda Africa Twin 1100 | Big trail | 1084 cc, 2 cil. | 102 | 112 | 231 kg | 24 cm |
| BMW R 1250 GS | Big trail | 1254 cc, 2 cil. | 136 | 143 | 249 kg | 21 cm |
| Yamaha Ténéré 700 | Big trail | 689 cc, 2 cil. | 73,4 | 68 | 205 kg | 24 cm |
| Yamaha Lander 250 | Trail | 249 cc, 1 cil. | 20,9 | 20,5 | 155 kg | 24 cm |
| Ducati DesertX | Big trail | 937 cc, 2 cil. | 110 | 92 | 223 kg | 24 cm |
| Honda CRF 450R | Cross | 450 cc, 1 cil. | 56 | 50 | 113 kg | 31 cm |
| KTM 450 SX-F | Cross | 450 cc, 1 cil. | 63 | 50 | 109 kg | 31 cm |
| Honda Bros 160 | Urbana adaptada | 163 cc, 1 cil. | 14,7 | 15,7 | 134 kg | 21 cm |
| Royal Enfield Himalayan 450 | Trail | 452 cc, 1 cil. | 40 | 40 | 196 kg | 22 cm |
| Triumph Tiger 900 Rally | Big trail | 888 cc, 3 cil. | 108 | 90 | 228 kg | 24 cm |
| Honda CB 1000R | Naked adaptada | 998 cc, 4 cil. | 145 | 104 | 208 kg | 26 cm |
| Honda CG 160 Titan | Urbana adaptada | 163 cc, 1 cil. | 14,7 | 14 | 124 kg | 22 cm |
| Honda Biz 125 | Urbana adaptada | 124 cc, 1 cil. | 9,5 | 10,2 | 101 kg | 18 cm |
| Yamaha MT-03 | Naked adaptada | 321 cc, 2 cil. | 42 | 29,6 | 165 kg | 25 cm |
| Yamaha MT-07 | Naked adaptada | 689 cc, 2 cil. | 73,4 | 67 | 180 kg | 26 cm |
| Yamaha MT-09 | Naked adaptada | 890 cc, 3 cil. | 119 | 93 | 190 kg | 27 cm |
| Honda Pop 110i | Urbana adaptada | 110 cc, 1 cil. | 8,4 | 9,3 | 90 kg | 17 cm |
| Harley-Davidson Sportster 883 | Custom adaptada | 883 cc, 2 cil. | 50 | 72,9 | 256 kg | 23 cm |
| Ducati Panigale V4 | Esportiva adaptada | 1103 cc, 4 cil. | 216 | 121 | 191 kg | 25 cm |
| Yamaha NMAX 160 | Scooter adaptada | 155 cc, 1 cil. | 15,1 | 13,7 | 129 kg | 15 cm |

A Panigale e a CB 1000R têm controle eletrônico de tração (`teto`, em `src/motos.js`), que desliga quando a ajuda está desligada.

## Quadriciclos

| Quadriciclo | Tração | Motor | cv | Nm | Peso |
|---|---|---|---|---|---|
| Honda FourTrax 420 | 4x4 | 420 cc, 1 cil. | 26,9 | 33,3 | 266 kg |
| Polaris Scrambler XP 1000 S | 4x4 | 952 cc, 2 cil. | 90 | 97 (estimado) | 428 kg |
| Can-Am Outlander X mr 1000R | 4x4 | 999 cc, 2 cil. | 102 | 93,5 | 474 kg |
| Yamaha Banshee 350 | traseira | 347 cc, 2 cil. 2 tempos | 36 | 31 | 188 kg |

O fabricante não informa o torque do Scrambler: o número é estimativa.

A física deles (`src/quadri.js`) tem quatro rodas com contato próprio: o corpo pende para fora na curva, as rodas de dentro levantam e ele capota de lado se passar do limite. As trilhas mais estreitas que 2,6 m abrem para 2,6 m só quando o veículo escolhido é um quadriciclo, com recorde separado; para as motos continuam iguais.

**Em espera, até chegar a folha de 12 ângulos de cada um:** Kawasaki Z900, BMW S 1000 RR, Yamaha YFZ450R, Yamaha Raptor 700R, Can-Am Renegade X xc 1000R, CFMOTO CForce 1000. A lista fica em `EM_ESPERA`, em `src/motos.js`, e aparece no fim da fila de motos na garagem. Para liberar uma delas: gere a folha de ângulos, escreva a ficha e o `visual` em `MOTOS` e refaça `motos/cartela.webp`.

## Imagem

| Recurso | Onde está | Como funciona |
|---|---|---|
| Frustum culling | `motor.js`, `chao.js`, `flora.js`, `modelo.js` | corte por objeto e por bloco na câmera, em cada cascata de sombra e no reflexo |
| Occlusion culling | `chao.js`, `flora.js` | linha do horizonte do relevo: o que está atrás do morro não é desenhado |
| LOD | `chao.js`, `flora.js`, `modelo.js` | relevo em níveis contínuos; árvores em duas malhas e uma figura plana; motos e pilotos em três malhas |
| Ruído procedural | `util.js`, `pista.js`, `material3d.js` | relevo, mistura de solos, desgaste, lama e vento |
| Normais, rugosidade e altura | `texturas/`, `chao.js` | solos com relevo, rugosidade e mistura pela altura |
| Oclusão de ambiente | `imagem.js` | calculada na tela, com filtro que respeita as bordas |
| Céu HDRI | `ceu/`, `ceu.js` | fotos de céu em alta faixa de luz, que iluminam e refletem na cena |
| Sombra suave | `motor.js` | sol com duas cascatas e filtro |
| Reflexo planar | `motor.js`, `efeitos.js`, `garagem.js` | lagoas, rio, poças e piso da garagem; no espelho as árvores usam a malha simples |
| Água | `agua.js` | correnteza que segue o rio, queda que se solta da pedra, esteira e leque de água que cresce com a velocidade |
| Faróis | `farol.js` | facho com sombra, brilho no molhado e luz no ar |
| Cabine | `cabine.js`, `painel.js`, `luva.js` | mãos, guidão e painel da primeira pessoa |
| Dispersão e luz volumétrica | `imagem.js` | névoa com direção do sol e feixes marchados pela sombra |
| Partículas | `efeitos.js`, `palco.js` | poeira, torrões, respingos, lama, névoa da queda, chuva e marcas de pneu; o sulco também afunda o chão |
| Desfoque de movimento | `imagem.js` | pela velocidade de cada ponto; as motos têm desfoque próprio |
| Correção de cor | `imagem.js`, `visuais.js` | sombras, meios e altas ajustados por pista |

Dez deles têm chave em Ajustes, para comparar com e sem: oclusão de ambiente, luz volumétrica, desfoque, brilho, correção de cor, lama e pingos na lente, reflexo, corte fora da vista, corte atrás dos morros e detalhe por distância. "Mostrar contagens" exibe quanto está sendo desenhado.

### Sem engasgos no celular

- **Tudo pronto antes da largada.** Atrás da tela de carregamento o jogo compila os materiais, desenha a cena duas vezes com tudo visível (`motor.aquecer`) e mede alguns quadros da vista real (`motor.ensaiar`) para já começar na nitidez que o aparelho aguenta.
- **Nitidez em cinco degraus, sem recriar nada.** Os alvos de desenho ficam no tamanho cheio e só muda a parte usada (`motor.escala`). Um degrau que falhou duas vezes não é tentado de novo na mesma pista.
- **Menos memória por ponto** nos níveis Leve e Médio: cor em R11G11B10 no lugar de 16 bits por canal, quando o aparelho permite.
- **Menos dados por quadro.** Plantas, pedras, chão e faróis enviam só os itens visíveis (`envia` em `util.js`).
- **Menos lixo para o navegador recolher.** Física, piloto, flora e cenário reaproveitam listas e vetores.
- **Painel da primeira pessoa** menor e 8 vezes por segundo no Leve e no Médio; grama e relevo da sombra mais leves.

## Som

Nada é gravado. `som-motor.worklet.js` calcula cada explosão do motor a partir da ordem de ignição, do número de cilindros, do comprimento do escape e do giro. Por isso o boxer da GS, o bicilíndrico de 270 graus da Ténéré, o tricilíndrico da MT-09 e o monocilíndrico da CRF soam diferentes.

## Testes

`window.cena` expõe o jogo para testes: `cena.manual(true)`, `cena.passo(n)`, `cena.desenhar(dt)`, `cena.robo(true)`, `cena.estado()`, `cena.medir()`. Na URL, `?nivel=0` a `3` fixa a qualidade e `?so` não carrega a pista antes da hora.

O jogo foi testado em navegador sem placa de vídeo, que confere imagem, regras, toque, som e memória, mas não mede quadros por segundo. A fluidez em aparelho real ainda precisa ser vista.

## Créditos e licenças

- [three.js](https://threejs.org) (MIT) e [ez-tree](https://github.com/dgreenheck/ez-tree) (MIT), licenças em `lib/`.
- Céus e solos da [Poly Haven](https://polyhaven.com) (CC0): Autumn Field, Kloofendal 48d Partly Cloudy, Kloppenheim 06, Overcast Soil, Qwantani Moon Noon, Sunflowers e Belfast Sunset, nas versões "puresky", mais Syferfontein 18d Clear.
- Folha de flores (`texturas/flores.webp`) gerada por IA no vidIQ para este jogo. Fotos do menu e da abertura: capturas do próprio jogo.
- Sons de interface (`src/sons.js`): biblioteca SoundWeaver (MIT).
- Letra Barlow Condensed (OFL), licença em `fontes/`.
- As marcas citadas pertencem aos seus donos. O jogo não é oficial nem tem ligação com os fabricantes, e não usa os logotipos deles. Os anunciantes das placas são inventados.

## Referências de jogos

- [MX Bikes](https://www.allkeyshop.com/blog/best-motocross-games-top-v/), citado como o mais fiel na física. Daqui vieram o peso do piloto separado do guidão e a pilotagem sem ajuda.
- MXGP 26 ([Gematsu](https://www.gematsu.com/2026/07/mxgp-26-the-official-game-announced-for-ps5-xbox-series-and-pc), [Traxion](https://traxion.gg/mxgp-26-review/), [GameSpew](https://www.gamespew.com/2026/09/mxgp-26-the-official-game-review/)). Daqui vieram a pista que se deforma com as passadas e as ajudas que podem ser desligadas.
- Som: a ordem de ignição de cada motor segue [Motorcycle Mojo](https://motorcyclemojo.com/2014/09/crankshafts-and-firing-orders/) e [Cycle World](https://www.cycleworld.com/pleasure-motorcycle-sounds).

## Imagens do Lovable

O Lovable gerou 20 imagens de perfil, uma por moto, antes de acabarem os créditos. A prévia do projeto exige login, então elas ainda não puderam ser baixadas: os modelos 3D foram feitos pelas fichas técnicas. Falta comparar cada modelo com a imagem dele.

## Fontes das fichas

Tornado: [Motonline](https://motonline.com.br/guia-de-motos/honda/xr-300l-tornado-flex), [La Moto](https://lamoto.com.ar/motos/honda-xr300l-tornado/). XRE e Lander: [Motonline](https://motonline.com.br/noticia/comparativo-honda-xre-300-e-yamaha-lander-250/). Ibex 450: [Motorcycle.com](https://www.motorcycle.com/specs/cfmoto/on-off-road/2026/ibex/450/detail.html). Africa Twin: [Honda](https://powersports.honda.com/motorcycle/adventure/africa-twin/2024/features), [Bennetts](https://www.bennetts.co.uk/bikesocial/reviews/bikes/honda/crf1100l-africa-twin-2024-review). R 1250 GS: [Ultimate Specs](https://www.ultimatespecs.com/motorcycles-specs/bmw/bmw-r-1250-gs-2023). Ténéré 700 e DesertX: [1000PS](https://www.1000ps.com/en-gb/comparison/241959/yamaha-tenere-700-2019-vs-ducati-desertx-2022). CRF 450R: [Honda](https://powersports.honda.com/motorcycle/motocross/crf450r/2025/crf450r). Himalayan: [ZigWheels](https://www.zigwheels.com/bike-comparison/royal-enfield-himalayan-vs-triumph-2027-tiger-1200). Tiger 900: [BikeJunction](https://bikes.tractorjunction.com/en/compare-bikes/triumph-tiger-900-2024-vs-royal-enfield-himalayan-450). CG e Bros: [Motonline](https://motonline.com.br/guia-de-motos/honda/cg-160-titan). Biz: [Garagem 360](https://garagem360.com.br/honda-biz-125-es-2025). Pop: [Motonline](https://motonline.com.br/guia-de-motos/honda/pop-110i-es). MT-03 e MT-07: [Yamaha](https://cdn2.yamaha-motor.eu/prod/product-assets/2022/MT320/Factsheets/2022-MT320_pt-PT.pdf), [Yamaha](https://cdn2.yamaha-motor.eu/prod/product-assets/2020/MT07/Factsheets/2020-MT07_pt-PT.pdf). CB 1000R: [SoyMotero](https://soymotero.net/motos/honda/cb1000r-2020/).

Sportster 883: [webBikeWorld](https://www.webbikeworld.com/harley-davidson-iron-883/), [Harley-Davidson](https://www.h-dmediakit.com/assets/documents/my21-spec/7q2RV2pyM7a7bDmM/iron-883.pdf). Panigale V4: [Motofichas](https://www.motofichas.com/marcas/ducati/panigale-v4), [Motor Show](https://motorshow.com.br/ducati-panigale-v4-2025). NMAX 160: [Motoo](https://www.motoo.com.br/yamaha-nmax-160-2025-oficial-lancamento-preco-fotos/), [Moto Agora](https://www.motoragora.com.br/nmax-160-2025/). FourTrax 420: [Moto Agora](https://www.motoragora.com.br/honda-trx-420-fourtrax-2023/), [Garagem360](https://garagem360.com.br/honda-quadriciclo-trx-420-potencia-tracao-e-desempenho-para-qualquer-terreno/). Scrambler XP 1000 S: [Polaris](https://www.polaris.com/en-us/off-road/sportsman/2026/models/scrambler-xp-1000-s/scrambler-xp-1000-s-matte-cascades-green-specs/). Outlander X mr: [Can-Am](https://can-am.brp.com/off-road/gb/en/models/all-terrain-vehicles/outlander.html), [1000PS](https://www.1000ps.com/en-gb/model/8999/can-am-outlander-x-mr-1000r). Banshee 350: [Wikipedia](https://en.wikipedia.org/wiki/Yamaha_Banshee_350), [Off-Roading Pro](https://offroadingpro.com/yamaha-banshee-350/).

Vieram de conhecimento geral, sem fonte conferida: KTM 450 SX-F, MT-09, entre-eixos de Tiger, Africa Twin e CB 1000R, e torque de R 1250 GS, CB 1000R e Africa Twin.
