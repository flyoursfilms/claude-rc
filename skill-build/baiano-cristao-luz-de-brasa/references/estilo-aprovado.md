# Estilo "Luz de brasa": regras e motivos

Escolhido pelo usuário entre três opções testadas com a mesma narração ("As brasas de Pedro") e confirmado no vídeo da Torre de Babel.

## A ideia
O fogo é a luz da cena e o fio da história. Tudo é escuro e quieto em volta; o que importa está perto da brasa. Por isso a brasa fica sempre no mesmo lugar
(`FX, FY`): as cenas emendam uma na outra e o vídeo parece um plano só.

## Imagem
- **Cores**: oliva escuro `#10140b` / `#2b331f`, creme `#f6efdc`, verde-limão `#ddff00` só para destaque, laranja `#ff7a1f` e `#ffc46b` para fogo. Nada de azul.
- **Luz**: pessoas e objetos são silhuetas escuras com luz laranja do lado do fogo e um fio dourado no contorno. `fig()` e `lit()` já fazem isso.
  Objeto desenhado sem `lit()` parece colado na cena.
- **Deus** aparece só como **luz do alto** (`raio()`), nunca como figura, mão ou rosto. Jesus pode aparecer como personagem, com respeito e sem rosto detalhado.
- **Luz sem estourar**: `raio()` até ~0.6 sobre cena iluminada, até ~0.8 sobre cena escura. Branco chapado perde o desenho.
- **Grão e vinheta** leves, já no motor.

## Legenda
- **No máximo 3 palavras por vez, em uma linha** (pedido do usuário: texto grande cansa). O motor divide sozinho; use ` | ` para forçar uma quebra.
- Cada palavra entra quando é falada. Palavra solta ("e", "de", "que") espera a seguinte.
- Fica em cima (y ≈ 345) e a referência bíblica logo abaixo, pequena. Nada importante entre y 210 e 430.
- Destaque em limão: 1 a 3 palavras por frase, as que carregam o sentido.
- **O primeiro quadro já tem o gancho escrito e a cena completa**: é a miniatura e o que segura o dedo.

## Área segura
Ação principal entre y 480 e 1600. Os 20% de baixo e a faixa da direita ficam atrás dos botões do app. A capa é um arquivo 9:16 (1080×1920), mas título, selo e desenho principal ficam no miolo 4:5 (y 285 a 1635), que é o que aparece na grade do Instagram (pedido do dono da página).

## Movimento
- Câmera sempre viva, devagar; cortes secos só quando a cena muda de assunto (`cortes`).
- Uma cena a cada 3 a 7 s e algo novo a cada segundo. Um foco por vez: quando algo se move, o resto fica quieto.
- Peso: antecipação antes de ação forte, poeira e faísca no impacto, tempo de parada para ler.
- Tudo calculado a partir de `t`. Assim qualquer quadro sai igual em qualquer render.

## Som
- Violão calmo, cama suave, fogo, grilos e vento. Tudo gerado por código: sem crédito e sem problema de direito autoral.
- Efeito só em palavra importante. A voz fica ~8 dB acima da música. Final em −14 LUFS, pico até −1 dB.
- Sem voz invertida, sem susto, sem música épica.

## Texto na cena
Pouco e com função: palavra gravada no tijolo, rótulo curto, versículo no pergaminho, hebraico ou grego com tradução. Confira a palavra original em fonte confiável.

## Encerramento
Brasas se acendendo em fila enquanto a última frase é dita, depois **O BAIANO / CRISTÃO™** e a referência do dia. Igual em todos os vídeos (`encerramento()`).

## O que já deu errado (não repita)
- Dedo apontado para cima parecia gesto ofensivo de longe → mão aberta.
- Fogo ao pé da cruz parecia a cruz queimando → só faíscas.
- Roupa moderna virava "saia" → use `MOD` em pé, que já desenha as pernas.
- Faixa escura atrás da legenda com borda visível → o motor usa um degradê longo.
- Palavras flutuando sobre rostos, cartão cobrindo cabeça → suba o texto ou desça as pessoas.
- Clarão forte no meio de uma fusão vira um disco cinza → apague a luz antes da fusão e acenda a nova logo depois dela.
