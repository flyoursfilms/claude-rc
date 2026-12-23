# Carrossel "Você ora e ninguém atende"

7 slides de 1080 × 1350 px, feitos só com código (nenhuma imagem de IA). Os 7 slides são uma faixa contínua: uma caminhada pelo deserto que começa ao meio-dia, passa pela noite e termina na manhã seguinte.

| Slide | Ideia | O que cruza para o próximo |
|---|---|---|
| 1 | Você ora e NINGUÉM atende (o telefone é o "I") | antena parabólica |
| 2 | Aí você pensa que Deus SUMIU · Êxodo 17:7 | jarro de barro |
| 3 | 40 ANOS no deserto e nem a sandália gastou · Deuteronômio 29:5 | tenda do acampamento |
| 4 | De noite, Deus estava ALI (a coluna de fogo é o "I") · Êxodo 13:22 | outra tenda |
| 5 | De manhã, tinha PÃO (o pão é o "O") · Êxodo 16:4 | folha "ONTEM" |
| 6 | Nunca pro mês inteiro. Só pra HOJE · Mateus 6:11 | folha "AMANHÃ" |
| 7 | Deus não desligou. 28 DIAS pra voltar a falar com Ele: o e-book como passo a passo | fim |

## Pastas
- `pronto/`: os 7 PNG para postar, a faixa inteira (`faixa-inteira.jpg`) e a legenda.
- `carrossel.html` e `carrossel.css`: os textos. Dá para trocar qualquer frase aqui.
- `imagens/`: céu e cena 3D de cada slide, já costurados.
- `cenas/`: o código das cenas em 3D.

## Trocar só o texto
```bash
node monta.mjs pronto        # refaz os 7 PNG (precisa do Playwright)
node confere.mjs             # confere contraste, margens e letras tapadas
```

## Refazer as cenas
Precisa de Python 3.11 com `bpy==4.5.18 numpy scipy pillow fonttools brotli skia-pathops`. Usa também peças de `../carrossel-nao-e-so-cansaco/cenas/`.
```bash
cd cenas
for k in 1 2 3 4 5 6 7; do python cenas.py $k render/cena$k.webp 1 64 1; done
python firmamento.py render/ceu.webp
python fogo.py render/fogo.png 90
python emenda.py render render/ceu.webp render/fogo.png ../imagens
```
