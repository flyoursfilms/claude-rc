# O que já deu errado, e como resolver

**Leitura**
- Galho e tronco cobriram a frase de cima → a frase vai depois de `data-frente`; só a palavra gigante fica atrás.
- Texto claro sobre neblina ou areia clara → `.sombra` radial que some antes da borda do slide, ou cenário mais escuro ali. Os feixes de luz ficam atrás das letras, senão lavam a cor.
- Letra encostando em objeto, acento tocando a linha de cima → reposicione; a conferência não vê isso.
- Clarão cortado na borda do slide → repita o mesmo `.clarao` no vizinho, com `left` 1080 px menor.

**Objetos**
- Objeto pequeno ou escuro demais no primeiro rascunho → maior, material mais claro, sol mais frontal.
- Sombra de objeto (ou de ramo) riscando outro → `visible_shadow = False` nele.
- Letra 3D com buraco em P ou Ã → contornos sobrepostos da fonte; `ttf()` já corrige com skia-pathops. Letra com acento: a altura vem do H.
- Prego, corda ou mofo em cima de palavra pintada → tire do caminho da letra.

**Cor**
- Limão desbotado → `marca(objs, 1)`. Neblina com brilho laranja em cima de roxo vira marrom → brilho fraco na neblina e a luz quente no `.clarao` do HTML.

**Blocos de montar**
- Letra rente ao muro some → faça saltar uns 0,8 pino (terceiro valor da célula). A sombra dela é que dá leitura.
- Personagem com menos de 350 px de altura some no entulho: ponha em r 12 e aumente a escala, em vez de aproximar da câmera (perto, o pé cai em cima da legenda).
- O tom sorteado do bloco vem do nome do objeto, que é a posição: não renomeie, senão a emenda pisca.

**Tempo e máquina**
- Dois renders por vez e nunca mais que isso em 4 núcleos. 20 amostras com o limpador de ruído bastam; 64 não mudaram nada que se veja.
- O fogo do Blender (Mantaflow) quebra no módulo `bpy` → use `fogo.py`.
- Degrau no terreno → cada crista é um máximo entre vizinhos, não o ponto mais próximo.
- Não edite `motor3d/` nem `cenas.py` com um render na fila: o próximo slide sai diferente.
- Comando com `cat` sem entrada fica esperando para sempre; em segundo plano use `< /dev/null`.
