# Jogo: regras, controles, câmera e fim de partida

Leia quando houver algo para jogar. O exemplo completo é `assets/modelo/jogo.js` (voo de asa-delta).

Índice: [ordem](#ordem-de-construção) · [passo fixo](#passo-fixo) · [estados](#estados) · [controles](#controles) · [câmera](#câmera) · [colisão](#colisão) · [personagem](#personagem) · [reaparecer](#reaparecer) · [resposta](#resposta-ao-jogador) · [tela](#tela) · [piloto automático](#piloto-automático) · [antes de entregar](#antes-de-entregar)

## Ordem de construção

1. **Cubo jogável.** Movimento, câmera e objetivo com formas simples. Se não for gostoso com cubos, não vai ser com textura.
2. **Uma partida inteira:** começo, meio, fim, recomeço.
3. **Piloto automático** que termina essa partida (abaixo).
4. **Aparência** (`aparencia.md`).
5. **Conteúdo:** fases, inimigos, prêmios.

Inverter essa ordem é o erro mais caro: fica bonito e não tem jogo.

## Passo fixo

O `motor.js` chama `passo(dt)` sempre com 1/60 s e `quadro(dt, alfa)` uma vez por imagem desenhada.

- **Regra do jogo só em `passo`.** Posição, colisão, tempo, pontos. Assim o jogo é igual em tela de 60, 90 ou 120 Hz.
- **Câmera, animação e interface em `quadro`.**
- Objeto que anda usa `Corpo`: `corpo.antes()` no começo do passo, mexa em `corpo.p` e `corpo.q`, e `corpo.mostrar(alfa)` no quadro. Sem isso o movimento treme em tela de 120 Hz.
- Suavizar é sempre `suave(de, ate, rapidez, dt)`. `x += (alvo - x) * 0.1` depende da taxa de quadros.
- Sorteio com `sorteio(semente)`: o mesmo mundo sempre, e um erro pode ser repetido.

## Estados

Um só lugar diz em que tela o jogo está: `abertura → jogando → pausa → fim`. Cada troca de tela passa por uma função (`telas(modo)` no exemplo), que liga e desliga interface e controles juntos. Placar aparecendo sob o menu de pausa e botão que atravessa o menu nascem de não ter essa função.

- Pausa também quando a aba perde o foco (`visibilitychange`).
- Em pausa, `motor.pausado = true`: a imagem continua, as regras param.
- Todo fim tem um botão grande de jogar de novo, que não recarrega a página.

## Controles

`criarControles({ area, manche })` junta teclado, toque e controle de videogame. O jogo lê `c.x`, `c.y` (de -1 a 1) e `c.apertado('acao')`.

No celular:

- O manche **nasce onde o dedo encostar**. Posição fixa erra o polegar de metade das pessoas.
- Botão com `data-acao="turbo"` no HTML já funciona, com vários dedos ao mesmo tempo.
- Alvo de 44 × 44 px no mínimo; ação principal com 64 ou mais, no canto de baixo, do lado do polegar.
- `touch-action: none` na tela do jogo e nos botões, senão o navegador rola ou dá zoom e cancela o toque no meio.
- Trate `pointercancel` igual a `pointerup`, senão o carro acelera sozinho para sempre.
- Mostre só os controles do aparelho: tecla no computador, dedo no celular.
- Aceleração automática só se a pessoa pedir. Quem joga quer o botão.

Sensação: resposta em até 100 ms; subida rápida e volta mais lenta; curva suave perto do centro do manche (já embutida).

## Câmera

- **Terceira pessoa:** ponto atrás e acima, seguindo com `suave`; olhe um pouco **à frente** do personagem, não para ele. Rapidez da posição entre 4 e 8; do olhar, maior.
- **Nunca atravesse parede ou chão:** teste a altura do terreno no ponto da câmera e suba.
- Velocidade: abra a lente de 5 a 12 graus e afaste um pouco. É o que dá sensação de rapidez.
- Batida: tremor curto que morre em 0,3 s. Respeite `prefers-reduced-motion`.
- Primeira pessoa no computador: `requestPointerLock` só depois de um clique, e o cursor volta no `Escape`.
- Em pé, o celular é estreito: `horizontalMinimo` abre a lente até caber o assunto.

`if (!motor.posar()) moverCamera(dt);` deixa os testes prenderem a câmera sem brigar com o jogo.

## Colisão

Quase nenhum jogo destes precisa de motor de física.

- **Chão:** `terreno.em(x, z)` dá a altura exata.
- **Contra objetos:** círculo ou cápsula em volta do jogador contra círculos e caixas. Guarde os objetos numa grade (`Map` com chave `"x|z"`) e teste só as nove casas em volta.
- **Empurre para fora** pela menor distância e **anule só a velocidade contra a parede**; o resto desliza. Zerar tudo gruda.
- **Rápido demais atravessa:** se anda mais que o próprio raio por passo, divida o passo ou teste a linha entre a posição velha e a nova.
- `Math.hypot(...)` pode dar zero: `/ (d || 1)`. Um `NaN` contamina posição, câmera e tela inteira.
- A caixa de colisão do jogador é menor que o desenho dele; a do prêmio, maior. O jogador sente como justo.

Física de verdade (pilha de caixas, corda, veículo com suspensão): `@dimforge/rapier3d-compat` ou `cannon-es`, pelo npm, com o mesmo passo fixo.

## Personagem

`criarBoneco({ camisa, calca, pele, cabelo, extra })` dá um personagem com esqueleto, que anda, corre e pula pela velocidade que você passar em `animar(dt, { velocidade, noChao, curva })`. O pé não patina porque a passada é calculada pela distância.

Gesto: gire o osso depois de `animar`, por exemplo `boneco.ossos.bracoD.rotation.z = 2.4`. Acessório: `extra: [['cabeca', { g, em, cor }]]`.

Modelo pronto em `.glb`: veja `receitas.md`.

Pulo gostoso: gravidade maior na descida (1,6×), pulo mais curto se soltar o botão cedo, 0,1 s de tolerância depois de sair da beirada e 0,1 s de memória do botão antes de tocar o chão.

## Reaparecer

Quem cai volta **num lugar livre, virado para um caminho livre**. O exemplo voltava de frente para o paredão e batia de novo, para sempre: só apareceu na maratona. Antes de devolver o jogador, teste algumas direções e escolha a mais aberta (`renascer()` em `jogo.js`). Dê 1 a 2 s de proteção.

Volte ao último ponto bom, não ao começo.

## Resposta ao jogador

Cada ação responde em três canais: imagem, som e movimento da câmera. Pegar a argola: brilho que abre, nota que sobe a cada acerto seguido, leve puxão na lente. Sem resposta, parece quebrado.

`criarSom()` gera tudo na hora, sem arquivos: `nota`, `estalo`, `continuo` (vento, motor). O som só pode começar depois do primeiro toque; a peça já espera por isso. Tenha botão de mudo. O mesmo som entra no vídeo gravado por `gravar.cjs`.

Vibração curta (`navigator.vibrate?.(20)`) em batida, só no Android.

## Tela

- Número que muda: `font-variant-numeric: tabular-nums`, senão o placar dança.
- Escreva no DOM **só quando o valor muda**; escrever todo quadro custa caro.
- Interface nas bordas, com `env(safe-area-inset-*)`. O meio é do jogo.
- Teste em 390×844, 844×390 e 568×320. Título grande costuma cortar na altura de 320 a 390.
- `[hidden] { display: none !important; }`: qualquer `display: flex` no CSS vence o atributo `hidden`.
- Ensine jogando: uma frase curta no momento certo ("Siga os urubus"), não uma tela de instruções.
- Dificuldade: os primeiros 30 segundos têm de dar certo para qualquer um.

## Piloto automático

`cena.robo = liga => {...}` põe um piloto que joga com os mesmos controles da pessoa (devolve `{ x, y, acao }` em `controles.robo`). Vale o esforço: é ele que prova que a partida **tem fim**, e que mil quedas não travam o jogo.

```js
cena.comecar = comecar; // a mesma função do botão
cena.robo = liga => { controles.robo = liga ? pilotar : null; };
cena.estado = () => ({ modo, pontos, x: jogador.p.x, y: jogador.p.y, z: jogador.p.z }); // modo vira 'fim' quando a partida acaba
```

`node scripts/maratona.cjs PASTA --segundos 600` joga dez minutos em menos de um. Quando `modo` vira `'fim'`, ele recomeça e lista as partidas: é onde aparece o que só falha na segunda (contador que não zera, objeto que não volta). Olhe os números: o piloto chegou? Em quanto tempo? Quantas quedas? Se o piloto não termina, desconfie do jogo antes de desconfiar do piloto. `--caos` aperta tudo ao acaso e acha outro tipo de erro.

## Antes de entregar

- [ ] A partida começa, termina e recomeça sem recarregar.
- [ ] `maratona.cjs` passou, com piloto e com `--caos`.
- [ ] `ver.cjs --telas mesa,celular,deitado` sem botão coberto, pequeno ou cortado.
- [ ] `toque.cjs` passou: dois dedos, botão que solta, página que não rola.
- [ ] Som só depois do toque, com botão de mudo.
- [ ] Pausa ao trocar de aba.
- [ ] Orçamento do Leve respeitado (`desempenho.md`).
