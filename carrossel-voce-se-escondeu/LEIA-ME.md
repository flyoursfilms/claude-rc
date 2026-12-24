# Carrossel "Você não esfriou. Você se escondeu."

7 slides de 1080 × 1350 px, feitos só com código (nenhuma imagem de IA). É uma faixa contínua: uma floresta que começa de noite e termina de manhã. Um fio verde-limão atravessa tudo e termina no e-book.

| Slide | Ideia | O que cruza para o próximo |
|---|---|---|
| 1 | Você não esfriou. Você se ESCONDEU (a lua é o "O") | folha e fio |
| 2 | Adão errou e costurou FOLHAS pra se cobrir · Gênesis 3:7 | agulha e tronco |
| 3 | Hoje a folha é responder TÁ TUDO BEM | tronco e galho |
| 4 | Deus entrou na mata e perguntou: ONDE ESTÁS? (o lampião é o "O") · Gênesis 3:9 | tronco e fio |
| 5 | Deus trocou a folha por ROUPA (a túnica é o "A") · Gênesis 3:21 | árvore com escada |
| 6 | Jesus chamou Zaqueu pelo NOME (a fatia de tronco é o "O") · Lucas 19:5 | tronco e fio |
| 7 | Sai de trás da árvore. 28 DIAS: o e-book como passo a passo | fim |

- `pronto/`: os 7 PNG para postar, a faixa inteira e a legenda.
- `carrossel.html`: os textos. `cenas/cenas.py`: a cena. `imagens/`: cenário já costurado.

O motor fica na skill `../skill-build/baiano-cristao-design/motor3d/`:
```bash
M=../skill-build/baiano-cristao-design/motor3d
node $M/monta.mjs . pronto        # refaz os PNG depois de trocar um texto
node $M/confere.mjs .             # confere contraste, margens e letras tapadas
bash $M/instala.sh && bash $M/renderiza.sh . final && bash $M/renderiza.sh . costura final   # refaz as cenas
```
