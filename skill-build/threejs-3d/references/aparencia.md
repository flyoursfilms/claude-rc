# Aparência: por que uma cena parece "feita no computador" e como sair disso

Leia antes de montar a primeira cena e de novo quando a foto sair sem graça.

Índice: [o ciclo](#o-ciclo) · [luz](#luz) · [cor e tom](#cor-e-tom) · [material](#material) · [forma](#forma) · [sombra e contato](#sombra-e-contato) · [profundidade e névoa](#profundidade-e-névoa) · [distribuição](#distribuição) · [câmera](#câmera) · [diagnóstico rápido](#diagnóstico-rápido)

## O ciclo

A imagem melhora olhando, não planejando. O ciclo que funciona:

1. `node scripts/ver.cjs PASTA --vistas ...` e abra a `folha.png`.
2. Escreva as **três piores coisas** da foto, em ordem de quanto incomodam. Não a lista toda: três.
3. Conserte só essas e fotografe de novo.

Três a cinco voltas costumam bastar. Quem tenta consertar tudo de uma vez não sabe qual mudança ajudou.

Os números que o `ver.cjs` imprime são um alarme, não a meta. Uma imagem bem exposta costuma ter luz média de 0,30 a 0,55, menos de 3% estourado, menos de 8% de preto e diferença grande entre p5 e p95. Uma cena noturna ou um letreiro no escuro foge disso de propósito, e tudo bem.

## Luz

É 70% do resultado. Três coisas resolvem quase tudo:

- **Luz ambiente vinda do cenário.** `scene.environment` faz todo material refletir alguma coisa. Sem ele, metal e verniz ficam cinza-morto. `criarCeu` fotografa o próprio céu; `criarEstudio` fotografa caixas de luz. Não use `AmbientLight` para "clarear": ela achata tudo por igual.
- **Uma luz principal que manda.** O lado iluminado deve ficar de 3 a 5 vezes mais claro que o da sombra. Se estiver tudo igual, baixe `environmentIntensity` antes de subir o sol.
- **Direção.** Luz de lado ou por trás desenha a forma. Luz na mesma direção da câmera apaga o volume (é o flash do celular).

Hora do dia, com `criarCeu`: 7 a 8 h e 16 a 17 h são as mais bonitas; meio-dia achata; 17,4 a 18 h dá silhueta e névoa dourada.

Produto (`criarEstudio`): o que se vê no metal e no vidro é o **desenho das caixas de luz refletidas**. Uma faixa estreita e forte de um lado, uma placa larga e suave do outro e um contraluz atrás. Mexa em `luzes` antes de mexer no material.

## Cor e tom

- **Cor de material nunca é pura.** Nada de `#ffffff`, `#000000` ou `#ff0000`. Tinta branca real fica perto de `#d8d4cc`; preto de `#1a1b1e`. Cor muito saturada estoura no sol e parece plástico.
- **Uma cor manda, uma acompanha, uma briga.** Decida a paleta antes: 60% de uma família, 30% de outra, 10% de destaque. O destaque é onde o olho vai: use no que importa (a argola, o anel da lente, o botão).
- **Curva de tom conforme o uso** (`new Acabamento(camera, { tom })`):
  - `agx`: cena realista, estouro suave. Sai lavada por natureza, por isso a peça já põe contraste e cor por cima.
  - `aces`: contraste de cinema, puxa vermelho para laranja.
  - `neutro`: a cor na tela é a cor pedida. Produto e marca.
- **Exposição** é o primeiro botão (`cena.imagem.exposicao`). Depois contraste. Só então as luzes.
- **Efeito com parcimônia.** Brilho (bloom) de 0,07 a 0,2; vinheta até 0,3; grão até 0,025; aberração quase nada. Se dá para apontar o efeito, passou do ponto.
- **Textura de cor é sRGB; relevo e rugosidade não são.** Errar isso deixa a cor lavada ou o relevo torto. As funções de `materiais.js` já marcam certo.

## Material

Os prontos estão em `acabamento` (`materiais.js`). O que cada um precisa para convencer:

| Superfície | Segredo |
|---|---|
| Pintura de carro, capacete | verniz por cima (`clearcoat`) e ambiente com algo para refletir |
| Plástico | relevo miúdo; liso demais parece bolha de sabão |
| Borracha | rugosidade alta (0,8) e cor nunca preta |
| Metal | `metalness: 1`, a cor é a cor do reflexo; precisa de ambiente contrastado |
| Metal preto | **metalness baixo** (0,15): com 1, o preto não reflete nada e vira um buraco |
| Vidro | transparente, muito reflexo, sem sombra. `transmission` redesenha a cena inteira: uma peça só, no nível Alto |
| Pele, tecido | rugosidade 0,75 ou mais, nada de verniz |
| Chão, rocha, mato | variação grande e pequena (`vestir`, abaixo) |

`vestir(material, {...})` é o que tira a cara de textura repetida:

- `variacao` + `escala`: manchas de claro e escuro presas ao mundo. Em coisa que anda ou gira, `objeto: true` prende ao objeto.
- `fragmento`: GLSL que mexe em `diffuseColor` usando a posição no mundo. Bom para faixas de rocha, areia que vira mato, umidade na base da parede.
- `altura`: relevo por fórmula, em metros, sem textura.
- `vento`: a ponta balança, a base não.
- `uniforms`: valores seus, que mudam a cada quadro (queimar, dissolver, varrer: `receitas.md`).

Detalhe fino em penhasco e parede se faz no fragmento (por pixel). Cor por vértice é grossa demais para isso: borra.

## Forma

- **Nada tem quina viva.** A borda chanfrada pega um fio de luz, e esse fio é metade do realismo. `caixa`, `chapa`, `torno(arredondar(...))` já chanfram.
- **Nada orgânico é perfeito.** Pedra e copa de árvore saem de `amassar`. Esfera e cone puros gritam "exercício de 3D".
- **Escala verdadeira.** Porta de 2,1 m, degrau de 0,17 m, carro de 4,3 m. Se a escala está certa, luz, névoa, câmera e física se acertam sozinhas. Produto pequeno: trabalhe com o objeto em 1 ou 2 unidades e anote a escala no topo do arquivo.
- **Três tamanhos de detalhe:** a silhueta (grande), as divisões (médio), parafuso, costura, marcação (miúdo). O que falta quase sempre é o miúdo. Texto gravado (`desenho`) conta como miúdo e vale ouro.

## Sombra e contato

Objeto sem sombra de contato flutua, por mais bonito que seja.

- Produto: `criarEstudio({ contato: {...} })` faz a mancha escura embaixo; chame `estudio.contato()` quando a forma mudar.
- Cena: sombra do sol + `oclusao: true` no nível Alto. No Leve, escureça a base dos objetos com `base: [y0, y1, força]` em `juntar`: é de graça.
- **Fio de luz entre o objeto e a sombra dele:** `shadowSide: THREE.FrontSide` no material (os de `acabamento` já vêm assim). O padrão do three.js usa a face de trás.
- **Riscos na superfície iluminada:** `normalBias` pequeno demais para o tamanho da caixa de sombra. Regra: uns 2 pixels do mapa de sombra, em metros.
- Sombra com serrilhado: a caixa de sombra é grande demais para o que aparece. Aperte `raioSombra`.
- Sombra azul-tinta: a luz ambiente está azul demais. `ceu.js` já neutraliza; se fizer o seu céu, misture um pouco de cinza e um rebote quente vindo de baixo.

## Profundidade e névoa

A névoa tem de ser **da cor do horizonte**, senão aparece uma faixa. `criarCeu` cuida disso, e ainda a tinge na direção do sol.

Monte em três planos: algo perto e escuro na borda da imagem, o assunto no meio, o fundo claro e azulado. Só isso já dá tamanho ao mundo.

O mundo nunca pode mostrar a borda: ou a névoa a esconde, ou há morro na frente.

## Distribuição

- Árvore, pedra e capim nascem **em grupos**, com vazios entre eles. Distribuição uniforme parece pomar. Use `ondulacao` como mapa de "aqui nasce".
- Varie giro, escala (0,7 a 1,4) e cor (`cor` por item em `povoar`).
- Regra de lugar: palmeira perto da água, pedra ao pé do paredão, nada nascendo na parede. O olho percebe quando não há motivo.

## Câmera

- **Lente:** 24 a 35 graus para produto e retrato (achata, elegante); 50 a 60 para jogo; acima de 70 distorce. Na vertical do celular, `horizontalMinimo` abre a lente até caber o assunto.
- Câmera baixa engrandece; de cima, explica.
- O assunto a um terço da tela, não no centro, quando houver texto. `camera.setViewOffset` desloca o objeto sem entortar a perspectiva (veja `vitrine.js`).
- Movimento sempre com `suave(...)`: nada começa nem para de repente.

## Diagnóstico rápido

| O que se vê | Quase sempre é |
|---|---|
| Tudo cinza e chapado | sem `scene.environment`, ou ambiente forte demais |
| Lavado, sem cor | curva `agx` sem contraste por cima; exposição alta |
| Plástico em tudo | rugosidade igual em tudo; cor saturada demais |
| Objeto flutua | falta sombra de contato |
| Preto virou buraco | metal preto com `metalness: 1`, ou cor `#000` |
| Faixa no horizonte | névoa de cor diferente do céu |
| Chão repetido como azulejo | textura sem `variacao` |
| Penhasco borrado | cor por vértice; leve o desenho para `fragmento` |
| Cintila de longe | detalhe fino demais: apague com a distância; textura sem mipmap |
| Pontos coloridos na borda | aberração alta |
| Parece maquete | escala errada, ou desfoque forte demais numa cena grande |
| Parece brinquedo | nada miúdo, quinas vivas, cor pura |
