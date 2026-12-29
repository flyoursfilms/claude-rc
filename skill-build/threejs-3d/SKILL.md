---
name: threejs-3d
description: Cria, conserta e deixa bonita qualquer coisa em 3D que roda no navegador e no celular com three.js - jogo 3D, mundo aberto, corrida, nave, personagem, produto girando no site, nome ou logotipo em 3D, abertura de Reel em 3D (grava MP4 9:16), cenário, terreno, cidade, partículas. Traz biblioteca, peças prontas (luz, céu, materiais, efeitos, terreno, água, capim, boneco, controles de toque, som) e testes que fotografam a cena, jogam sozinhos e medem o peso. Use sempre que a pessoa quiser algo em 3D para ver, girar, jogar ou gravar, mesmo sem citar three.js ("faz um joguinho 3D", "quero esse produto girando", "meu nome em 3D pro vídeo"), e também quando uma cena three.js ou WebGL estiver feia, travando, preta ou com erro. Não serve para peça de impressão 3D, CAD, Blender nem para imagem 3D gerada por IA.
compatibility: Node 18 ou mais novo. Os testes usam Playwright com Chromium; gravar vídeo usa ffmpeg. Sem eles a skill ainda monta a cena, mas ela precisa ser conferida à mão.
---

# 3D no navegador com three.js

O resultado se julga em três coisas: **é bonito na primeira olhada, responde ao dedo e não trava no celular**. Código que "roda" e ninguém olhou costuma falhar nas três. Por isso o trabalho aqui é um ciclo curto de montar, fotografar, olhar e consertar.

`S` abaixo é a pasta desta skill (onde está este arquivo).

## Caminho

### 1. Entender o pedido em uma frase

Escreva para si: o que se vê, o que a pessoa faz, em que tela, como acaba. Pergunte só o que muda o projeto inteiro e não dá para supor (por exemplo, qual é o produto e se há foto dele). O resto, decida e conte depois. Se ela pediu jogo, o padrão é: celular primeiro, uma partida de poucos minutos, com fim.

### 2. Começar do modelo mais parecido

```bash
bash S/scripts/novo.sh DESTINO jogo|vitrine|letreiro|vazio
```

| Pedido | Modelo | O que já vem |
|---|---|---|
| Jogo, mundo, passeio, simulação | `jogo` | terreno, mata, água, céu, toque e teclado, som, pausa, piloto automático |
| Produto, objeto, site, configurador | `vitrine` | estúdio de luz, giro com o dedo, troca de cor, abrir em partes, notas |
| Nome, frase, logotipo, abertura de vídeo | `letreiro` | letras em 3D, foco de câmera, animação que grava igual sempre |
| Nada parecido | `vazio` | motor, luz, um objeto e o acabamento |

O modelo vem com biblioteca e peças, sem instalar nada e sem depender de internet. Letra nova para os textos: `bash S/scripts/fonte.sh DESTINO/fontes caprasimo 400` copia a fonte livre e mostra o CSS. **Troque o conteúdo de verdade**: tema, cores, nome, formas. Entregar a asa-delta ou a lente de exemplo com outro título é o erro mais fácil aqui, e a pessoa percebe.

### 3. Montar

Primeiro funciona com formas simples; depois fica bonito; depois ganha conteúdo. Leia a referência da vez, não todas:

- [references/aparencia.md](references/aparencia.md): luz, cor, material, forma, câmera. **Leia antes da primeira cena.**
- [references/jogo.md](references/jogo.md): passo fixo, estados, controles, colisão, personagem, piloto. Quando houver algo para jogar.
- [references/receitas.md](references/receitas.md): site que rola, vídeo com som, logotipo, `.glb`, partículas, chuva, espaço, toque em objeto, cidade real, React.
- [references/desempenho.md](references/desempenho.md): orçamento e cortes. Antes de encher a cena.
- [references/erros.md](references/erros.md): do sintoma à causa. Quando algo der errado.
- [references/versao.md](references/versao.md): three.js r188. Antes de copiar exemplo da internet ou mexer em projeto antigo; o que se lembra de cor sobre three.js costuma estar velho.

### 4. Olhar

```bash
node S/scripts/ver.cjs DESTINO --telas mesa,celular,deitado
```

Abra a `folha.png` que ele gera e **olhe de verdade**. Anote as três piores coisas, conserte, fotografe de novo. Três a cinco voltas. Ele também aponta exceção, botão pequeno ou coberto, texto cortado e o custo de cada vista; tudo isso tem de sair limpo.

Cadastre as vistas que importam em `cena.vistas` (abertura, meio do jogo, perto do detalhe, menu), senão ele só fotografa o começo.

### 5. Provar

- Jogo: `node S/scripts/maratona.cjs DESTINO --segundos 600`, e de novo com `--caos`. Dez minutos de jogo em menos de um, uma partida atrás da outra. O piloto tem de chegar ao fim.
- Mundo grande: `node S/scripts/corte.cjs DESTINO --vistas a,b` prova que a economia não apaga nada que aparece.
- Toque: `node S/scripts/toque.cjs DESTINO`. Em jogo, um dedo guia e o outro aperta cada botão; em produto num site, de lado gira e para cima a página rola. Clique de mouse não prova nada disso.
- Peso no nível Leve: até umas 150 chamadas e 250 mil triângulos.

### 6. Entregar

- Para abrir com dois cliques: `node S/scripts/unir.cjs DESTINO index.html saida.html` (um arquivo só). A pasta solta **não abre** com dois cliques, porque módulo não carrega por `file://`.
- Vídeo: `node S/scripts/gravar.cjs DESTINO index.html saida.mp4`. Sai com o som da própria cena. Faça uma prévia pequena antes da versão final. Com `--robo` ele grava o jogo com o piloto jogando.
- Outros destinos (site, artifact, React): fim de `receitas.md`.

Conte em poucas linhas o que ela pode fazer na cena, o que foi testado e o que não foi. **Os testes daqui não medem quadros por segundo** (o desenho é por software) e não são um celular de verdade: não diga que "roda a 60"; peça para ela abrir no aparelho e contar.

## As peças

Módulos pequenos em `pecas/`, cada um com o próprio comentário de uso. **Leia a peça antes de chamar uma função dela**: a ordem dos argumentos não se adivinha. Mude-a à vontade no projeto.

| Peça | Para quê |
|---|---|
| `motor.js` | renderizador, níveis Leve/Médio/Alto, passo fixo, nitidez automática, carga, `window.cena` dos testes |
| `efeitos.js` | `Acabamento`: brilho, foco, oclusão, curva de tom, cor, vinheta, grão, numa passada |
| `ceu.js` | céu por hora do dia; sol, luz ambiente e névoa saem dele |
| `espaco.js` | céu de espaço com nebulosa e estrelas; planeta com atmosfera e anel |
| `estudio.js` | luz de estúdio para produto, com sombra de contato |
| `materiais.js` | `acabamento` (pintura, metal, vidro...), `vestir` (variação, relevo, vento, queimar e dissolver), textura por código |
| `geometria.js` | `juntar`, `torno`, `chapa`, `caixa`, `cano`, `amassar`, `letras`, `logotipo` |
| `terreno.js` · `agua.js` · `relva.js` | relevo com nível de detalhe, água, capim |
| `povoar.js` | milhares de objetos repetidos com poucas chamadas |
| `boneco.js` | personagem que anda, corre e pula |
| `modelo.js` | `.glb` no tamanho certo, com animação |
| `particulas.js` | faísca, fogo, fumaça, confete; `criarCampo` para chuva, neve, poeira e velocidade |
| `controles.js` | teclado, toque e controle de videogame juntos; `aoTocar` para objeto |
| `som.js` | efeitos e som contínuo sem arquivos; o mesmo som entra no vídeo |

O contrato entre elas é pequeno: `criarMotor({ tela, passo, quadro })` devolve `motor`; `passo(dt)` são as regras (sempre 1/60 s) e `quadro(dt)` é câmera, animação e interface; `await motor.carregar([[texto, função], ...])` monta tudo; `renderer.setEffects([new Acabamento(camera)])` fecha a imagem.

O que os testes esperam de cada projeto:

```js
Object.assign(cena.vistas, { inicio() { cena.olhar(); }, perto() { cena.olhar([2, 1.5, 3], [0, 1, 0]); } }); // olhar() sem nada solta a câmera
cena.estado = () => ({ modo, pontos, x, y, z }); // só números e textos: é onde o teste procura NaN. modo 'fim' faz a maratona recomeçar
cena.comecar = comecar;                          // a mesma função do botão de começar
cena.robo = liga => { controles.robo = liga ? pilotar : null; }; // jogo
cena.duracao = 6;                                // vídeo, em segundos
```

## O que separa o bom do genérico

- **Uma ideia forte.** "Asa-delta que segue urubus para subir" é um jogo; "voar pegando moedas" não é nada. Tire a ideia do assunto da pessoa.
- **Luz antes de detalhe.** Uma caixa bem iluminada ganha de um modelo rico no escuro.
- **Nada de quina viva, cor pura nem distribuição uniforme.**
- **Poucos efeitos, bem dosados.** Se dá para apontar o efeito, passou do ponto.
- **Texto curto, na língua da pessoa, com a letra escolhida para o tema.** As fontes vão junto no projeto; confira acento e cedilha.
- **Cada ação responde** em imagem, som e câmera.

## Limites a respeitar

- Modelo, música, fonte, foto e marca: só o que a pessoa enviou ou o que tem licença livre clara, com a origem anotada no projeto.
- Dados de mapa exigem crédito na tela (`receitas.md`).
- Marca e modelo de carro reais: o nome pode aparecer quando a pessoa pede, mas não copie logotipo nem diga que é oficial.
- Sem Playwright ou ffmpeg na máquina, monte a cena assim mesmo, sirva com `python3 -m http.server` e diga que ninguém viu a imagem ainda.
