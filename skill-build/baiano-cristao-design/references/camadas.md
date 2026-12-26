# Carrossel em camadas com ilustrações do Lovable

Use quando ele pedir imagens (Lovable), um estilo ilustrado (Lego, mangá épico no clima de Vinland Saga, semi-realista) ou "camadas/folhas".
Exemplo completo: `carrossel-luxuria-camadas/` no repositório; os scripts estão em `camadas/`.

## Folhas
Cada elemento é uma folha inteira de 1080 x 1350, transparente onde não há nada. De baixo para cima: fundo, sombra de cima, clarão, linhas de mangá, palavra gigante, sombra do chão, elemento que atravessa, personagem, livro, brasas, desfoque de frente, sombra de baixo, texto, botão, assinatura, grão.
Entregue: PNG juntos, `folhas/sNN/*.png` e um PSD por slide (`psd.py`, precisa de psd-tools).

## Lovable
- Um pedido só, com todas as peças numeradas, o mesmo estilo e o mesmo personagem original descrito uma vez. Peça "PNG com fundo transparente de verdade, sem texto, sem chão, sem corte".
- Na primeira vez, 12 peças saíram com alpha correto por 1 crédito. Confira o alpha mesmo assim.
- Estilo de um desenho famoso é só referência de clima: personagem sempre original.
- Sem imagens sexuais: o tema se conta com corrente, armadilha, postura e luz.
- O texto é sempre montado em HTML, nunca gerado dentro da imagem.

## Faixa
Um elemento atravessa os cortes (corrente do 1 ao 6, depois um caminho de luz do 6 ao 12). O fundo vem da cena 3D sem objetos (`motor3d/`), desfocado.

## Formato "brincadeira" (já deu resultado no perfil dele)
Curiosidade, brincadeira com prenda (compartilhar), versículo, card do desafio de 28 dias. Arte em tela cheia, um estilo por slide, cavaleiro original fixo, texto em perspectiva. Exemplo: `carrossel-brincadeira/`.

## Foto com pessoa na paleta do perfil (padrão atual para arte com pessoa)
Exemplo: `carrossel-chegada/`. Ele reprovou o preto e branco com grão forte de `carrossel-frente/`: saiu da paleta e o grão ficou exagerado.
- Paleta dentro da própria foto: oliva escuro, creme, brasa, sem azul; a jaqueta limão se repete em todos os slides.
- Grão quase invisível (alfa até 12 de 255). Visual minimalista: uma frase creme, uma palavra gigante limão atrás da pessoa, versículo pequeno embaixo.
- Gente humanizada, com rosto e emoção. Cena original, sem copiar as referências dele.
- Sem crédito no Lovable, o gerador de imagem do Canva funciona: gere em 4:5, junte as fotos num design e exporte em JPG para baixar em tamanho cheio.

## Estilo "foto granulada" (só se ele pedir)
Exemplo: `carrossel-frente/`. O pedido dele é pegar o FORMATO e criar uma ideia nova, nunca repetir a frase do post de referência.
- Foto realista de grande angular, rosto coberto (capacete, visor), céu limpo. Um pedido no Lovable; recorte local com rembg/BiRefNet, uma foto por processo (falta memória com várias).
- Ordem: foto, texto, pessoa recortada, grão por cima de tudo. O texto passa por trás da pessoa, mas nenhuma letra necessária some.
- Letra neogrotesca bem colada, linhas quase encostando, contraste enorme de tamanho, degradê que some. Deforme com `camadas/letra.py` (contorno real num quadrilátero), nunca com rotateY do CSS: ele achou feio.
- Primeiros slides em preto e branco, cor entrando depois. Rastro de cópias da pessoa, assinatura pequena escondida na cena.
- A prenda da brincadeira usa a mecânica do carrossel (ex.: "quem voltar um slide...").
