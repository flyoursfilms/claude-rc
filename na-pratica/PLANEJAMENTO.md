# Foco da página: dois formatos

1. **Mesa em 3D** (nome na tela a partir do episódio 2: "Fé na Mesa"; o episódio 1 saiu como "Na Prática").
2. **Prova da Bíblia** (quiz em níveis, `quiz-biblico/`).

## Fórmula da mesa
Gancho que incomoda → o versículo no pergaminho → três passos, cada um com um objeto → o guia → os três passos na tela para salvar + uma pergunta. De 60 a 70 s.
Assinatura: mesa de madeira vista de cima, jogo americano oliva, vela, fichas 1-2-3. Muda só o objeto principal.

## O guia (e-book) na mesa (proposta)
O livro, com a capa original, fica fechado no canto da mesa desde o começo. Depois do passo 3 ele vem para o centro, abre e mostra o exercício real daquele tema. A pessoa leva uma amostra e sabe o que vai encontrar. Sem preço, sem urgência, sem promessa.

## Episódios
| Nº | Tema | Objeto na mesa | Base | O guia traz |
|---|---|---|---|---|
| 1 | O jejum (pronto) | prato que quebra | Is 58, Mt 6:16-18 | cap. 4, Jejum Espiritual |
| 2 | Você lê e esquece. Faz assim (pronto) | espelho e Bíblia | Tg 1:23-24, Sl 119:11 | cap. 2, Meditação Bíblica |
| 3 | Como orar quando faltam palavras | cadeira vazia | Mt 6:6-13 | cap. 1, Oração de Entrega |
| 4 | Como vencer a tentação | pão e pedras | Mt 4:1-11 | cap. 4, Diário de Batalha |
| 5 | Como fazer um devocional | café e relógio | Mc 1:35, Sl 1:2 | plano, semana 2 |
| 6 | Pensamento ruim que não sai | água suja e água limpa | Rm 12:2 | cap. 2, Limpeza da Mente |
| 7 | Como vestir a armadura de Deus | as peças, uma a uma | Ef 6:10-18 | cap. 6, Oração de Revestimento |
| 8 | Como perdoar quem não pediu perdão | conta rasgada | Mt 18:21-35 | cap. 5, Lista de Frutos (paz, mansidão) |

## Peças prontas do episódio 2 (`02-le-e-esquece/video/src/mesa.js`)
Bíblia que abre e fecha com texto real (Tiago 1 e Salmo 119, ACF) e palavras que se soltam da página; marca-texto; espelho com reflexo, névoa e "?"; celular com conversa, áudio e mensagem; caixa de coração com rolinho; guia com a capa original que abre no exercício do capítulo 2.
Para renderizar em outro ambiente: `capa-guia.jpg` (página 1 do e-book), `audio/narracao.mp3` e `banco-musicas/02-jardim.m4a` ficam fora do repositório. Música usada: 02-jardim, a partir de 8 s.

## Especial de 1º de janeiro: "O ano muda. E você?" (`especial-2027/`)
Filho pródigo (Lc 15:17-20, ACF): a data não mudou a vida dele, a decisão mudou. Ideia de imagem: a folha de 2026 cai, a de 2027 aparece e a mesa continua igual, até a pessoa decidir levantar. Guia: plano de 4 semanas. Narração gravada (53 s).
Vídeo pronto em `especial-2027/video/`. Peças novas em `src/pecas.js`, para reaproveitar: calendário com folhas que se soltam (`calendario`), bonecos de madeira (`gente`: tu, amiga, filho, pai), vale com estrada e casa, cama, relógio, balança, porco, moedas, lista de promessas, confete e "2027" em 3D. No espelho: chapéu de festa e cara de sono. O guia abre no Plano de Continuidade (4 semanas). Música: 03-tempestade, a partir de 6 s.
