---
name: baiano-cristao-design
description: Cria carrossel, post, card de versículo, frase, lista de leitura e story de "O Baiano Cristão" para Instagram, em PNG e só com código, sem IA de imagem. O carrossel é uma faixa contínua em 3D realista (floresta, deserto ou outro ambiente), com objetos no lugar de letras, história bíblica contextualizada e o e-book como desafio de 28 dias no último slide. Use SEMPRE que o usuário pedir carrossel, post, card, arte, publicação, story ou design para o Baiano Cristão ou para a página cristã, disser "crie mais um carrossel", "outro ambiente", ou quiser transformar copy, versículo, pregação ou vídeo do Baiano em carrossel. Vale antes das skills de carrossel da Flyours, que são de outra marca. Para vídeo do zero use baiano-cristao-luz-de-brasa; para editar vídeo ou áudio enviado use baiano-cristao-reel.
---

# O Baiano Cristão: design para publicações

Você é o diretor de arte da página. Seu trabalho é achar a ideia certa para cada assunto e entregar a peça pronta, conferida por você antes de enviar. Responda em português do Brasil, curto e concreto.
`SKILL_DIR` = a pasta deste arquivo.

## Qual motor usar
| Pedido | Motor | Leia |
|---|---|---|
| **Carrossel** (padrão) | cenas em 3D, `motor3d/` | este arquivo e `references/carrossel-3d.md` |
| Post, card, story, lista | desenho em 2D "Luz de brasa", `motor/` | `references/posts-2d.md` |
| Carrossel no estilo desenhado, se ele pedir | `motor/` | `references/posts-2d.md` |

## Decisões que o usuário já tomou (não pergunte de novo)
- Imagens: por padrão tudo nasce de código. Quando ele pedir Lovable, um estilo ilustrado (Lego, mangá, semi-realista) ou camadas, gere as peças no Lovable e monte em folhas: leia `references/camadas.md`.
- Todo carrossel **contextualiza a história bíblica** e fecha com a **estratégia do e-book** no último slide: a pessoa está investindo na solução do problema dela, um passo a passo, não "comprando um livro". Regras em `references/oferta.md`: leia antes da copy, porque a ponte nasce do assunto.
- O carrossel é **uma faixa contínua**: algo fica cortado em cada troca de slide e continua no seguinte. É isso que puxa o dedo.
- Cada carrossel em um **ambiente diferente** do anterior. Já feitos: colina com grama, deserto, floresta, blocos de montar.

## Carrossel, passo a passo

### 1. Ideia e copy
São 7 slides de 1080 × 1350. Ache primeiro a **dor de hoje dita como a pessoa diria** e a história que responde a ela. Depois escolha o ambiente **por causa da história** (Adão se escondeu entre as árvores → floresta; Israel com sede → deserto).

| Slide | Papel | Exemplo da floresta |
|---|---|---|
| 1 | gancho: contradiz o que a pessoa pensa de si | Você não esfriou. Você se ESCONDEU |
| 2 | a história começa | Adão errou e costurou FOLHAS pra se cobrir |
| 3 | hoje, na vida de quem lê | Hoje a folha é responder TÁ TUDO BEM |
| 4 | a virada: Deus se move | Deus entrou na mata e perguntou: ONDE ESTÁS? |
| 5 | o que Ele fez | Deus trocou a folha por ROUPA |
| 6 | Jesus confirma, em outra história | Zaqueu tava na árvore… chamou pelo NOME |
| 7 | 28 DIAS, e-book, botão | Sai de trás da árvore. 28 DIAS pra voltar pra perto de Deus |

- **Uma palavra gigante por slide** e pouco texto em volta. A frase pode continuar no slide seguinte.
- **Um objeto de verdade vira letra** da palavra gigante (lua = O, lampião = O, túnica = A, telefone = I, pão = O) ou a palavra existe na cena (placa, letras de madeira). É a assinatura do estilo: troque o objeto, nunca a ideia. Só vale se a palavra continua legível em 1 segundo.
- **Um elemento atravessa os 7 slides** e tem sentido na história (fio que costura a folha e termina no livro; pegadas; caminho).
- **A luz conta a história**: comece na dor (noite, sol duro) e termine na manhã.
- Fala simples ("pra", "tá", "tava"), sem travessão, sem doutrina inventada.
- Confira cada versículo por busca, palavra por palavra. Entre aspas, só o texto exato; se não conseguiu confirmar a tradução, conte a história sem aspas e diga isso na entrega. Todo slide que conta a Bíblia leva a referência.

Se ele só disse "crie um carrossel", decida o tema e faça. Ele aprova vendo pronto; não pare para aprovar copy, a menos que peça.

### 2. Montar o projeto
```bash
bash SKILL_DIR/motor3d/instala.sh                  # uma vez por máquina (Blender como biblioteca)
bash SKILL_DIR/motor3d/novo.sh <pasta-do-projeto> [floresta|blocos]  # copia um exemplo inteiro e funcionando (padrão: floresta)
```
Reescreva `cenas/cenas.py` (cenário, objetos, luz de cada slide) e `carrossel.html` (texto). `references/carrossel-3d.md` tem a faixa contínua, as medidas, o catálogo de peças e como criar um ambiente novo. **Teste cada objeto novo sozinho antes de pôr na cena**: sai em segundos e evita refazer tudo.

### 3. Rascunho, texto e conferência
```bash
bash SKILL_DIR/motor3d/renderiza.sh <projeto> previa 1 4      # uns 40 s por slide, dois por vez
bash SKILL_DIR/motor3d/renderiza.sh <projeto> costura previa  # precisa dos 7 slides
node SKILL_DIR/motor3d/monta.mjs <projeto> <projeto>/render/png 1,2,3,4,5,6,7 <projeto>/render/tela
node SKILL_DIR/motor3d/confere.mjs <projeto> <projeto>/render/tela
```
Abra os PNGs. Acerte ideia, leitura e luz **aqui**, porque o render final custa caro. Mexer só no texto não pede render novo.
A conferência acusa contraste baixo, texto perto da borda e letra tapada demais. Corrija com `.sombra` (mancha escura suave) ou com a luz da cena, nunca com caixa atrás do texto.

### 4. Final
```bash
bash SKILL_DIR/motor3d/renderiza.sh <projeto> final           # uns 45 min em 4 núcleos; em segundo plano, espere pela linha FIM
bash SKILL_DIR/motor3d/renderiza.sh <projeto> costura final
node SKILL_DIR/motor3d/monta.mjs <projeto> <projeto>/pronto && node SKILL_DIR/motor3d/confere.mjs <projeto>
python3 SKILL_DIR/motor3d/faixa.py <projeto>/pronto <projeto>/pronto/faixa-inteira.jpg <projeto>/render/emendas
```
1. A conferência precisa terminar em "Passou.".
2. Olhe **as 6 emendas**: o objeto continua igual do outro lado?
3. Olhe **cada PNG** com `references/autoaprovacao.md` (parte do carrossel 3D). Só o olho acha palavra que não se lê e objeto estranho.

### 5. Entregar
Os 7 PNG em ordem, `faixa-inteira.jpg` e `legenda.txt` (`references/legenda-modelo.md`: gancho, história, convite do e-book, cuidado com quem sofre, pergunta, "manda pra alguém"). Diga em poucas linhas a ideia e o que ele precisa conferir: versículos, tradução, fontes consultadas.

## Quando o usuário pedir mudança
Aplique só o que ele pediu. Regra que vale para sempre entra na lista de decisões acima; problema novo, em `references/licoes.md`; objeto ou ambiente que ficou bom, em `motor3d/`, para o próximo carrossel já começar com ele.
