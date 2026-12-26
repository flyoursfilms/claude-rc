# O guia na copy e na tela

Produto do perfil: e-book **"O Guia Para se tornar uma Pessoa Melhor"** (vencer a vontade da carne e fortalecer o espírito). Fica no link da bio. Entra em toda copy: episódios da série e quiz de níveis.

## Tom
A pessoa precisa sentir ajuda, não venda.
- Uma menção por vídeo, no fim, depois de entregar a história ou a última resposta. Nunca no gancho.
- Ordem: a dor ou o passo que o tema levantou → o guia como companhia → "se fizer sentido pra ti".
- No máximo 2 frases curtas (até uns 8 s). O vídeo inteiro continua até 90 s: corte em outro lugar.
- Proibido: preço, urgência, "compra", "garante já", promessa de resultado, culpa, dizer que substitui a Bíblia ou a igreja.
- Falar só do que o livro tem: reflexões, exercícios práticos, orações, um desafio por capítulo e um plano de 4 semanas.
- Não inventar depoimento nem número de leitores.
- Mudar a frase a cada vídeo. A legenda do post continua com 2 frases.

## Ponte por tema (o que o livro realmente traz)
| Tema do vídeo | Capítulo |
|---|---|
| Abraão, deixar o conforto, chamado | 1, O Chamado à Santidade |
| Daniel, pensamentos, redes sociais | 2, Renovando a Mente |
| Pedro, recomeço depois da queda | 3, Andando em Espírito (e 7) |
| José do Egito, tentação | 4, A Vitória sobre a Carne |
| Noé, paciência, esperar | 5, Cultivando o Fruto do Espírito |
| Davi e Golias, batalhas, medo | 6, A Armadura de Deus |
| Rotina, disciplina, começar de novo | Plano de 4 semanas |

## Na tela
Módulo `livro/livro.js`, função `guiaNaTela(g, t, { entra, sai, canto, foco, fala })`.
- Entra depois do gancho (uns 9 s), pequeno, no canto livre ao lado do título, balançando devagar, com um pulinho a cada 7 s.
- Quando a narração fala dele, cresce e aparece "guia na bio"; depois sai antes da marca.
- Nunca em cima da legenda, de rosto, de resposta ou dos 20% de baixo.
- Usar a capa original do e-book (decisão do usuário): `pdftoppm -f 1 -l 1 -r 150 -jpeg <pdf> capa-guia`, salvar em `video/capa-guia.jpg` e chamar `usarCapa('capa-guia.jpg')`. O arquivo não vai pro repositório. O personagem lembra o de Vinland Saga: já avisado, não repetir o aviso em todo vídeo.
- Não publicar o PDF no repositório.
