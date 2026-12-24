# Estilo do motor 2D (posts, cards, stories): regras e motivos

Junta duas skills: o visual de `baiano-cristao-luz-de-brasa` e o método de `design-viral` (hierarquia, virada, profundidade, autoaprovação).
**Quando as duas discordam, vale a marca.** As decisões estão no fim.

## A ideia
O fogo é a única luz. Tudo em volta é escuro e quieto; o que importa está perto da brasa. O texto fica no céu, a história acontece no chão.

## Cor
| Nome | Valor | Uso |
|---|---|---|
| Noite / oliva | `#10140b` `#2b331f` | fundo escuro, texto no papel |
| Creme | `#f6efdc` | texto na noite, fundo claro |
| Limão | `#ddff00` | **só** a palavra da virada e o botão; até 10% da área |
| Brasa | `#ff7a1f` `#ffc46b` | fogo, luz e palavra em grego ou hebraico |

Nada de azul. Na noite o limão é a cor da palavra. **No papel ele vira marca-texto atrás da palavra**, porque limão sobre creme não se lê.

## Letra
Inter Tight em tudo. Título 900, linha leve 600 na metade do tamanho, corpo 600 com 38 px, referência 29 px. Nada abaixo de 28 px.
- Título entre 84 e 150 px. O contraste de peso é "linha leve prepara, linha forte entrega".
- Quebre as linhas você mesmo com `\n`, pelo sentido. Se uma linha não couber, a conferência acusa.
- Caixa normal, sem caixa-alta. Alinhado à esquerda; centrado só em peça simétrica (a cruz).

## Formato e posição
Feed 1080 × 1350, margem de 80 px. Texto de y 92 até ~620, horizonte em y 800, pés e brasa entre y 1090 e 1170, rodapé em y 1264.
Story 1080 × 1920: nada essencial nos 250 de cima e nos 340 de baixo. Entre o texto e a cena cabe a figurinha de pergunta.

## As três assinaturas
1. **Panorama** (`panorama`): o carrossel é um cenário só, cortado em páginas. `dia` diz a claridade de cada página: a luz conta a história junto com o texto. Serra, mar, areia e o fio de fagulhas atravessam o corte e puxam o dedo. Nada pode nascer cortado na borda sem continuar na página vizinha.
2. **Janela em arco** (`janela`): a peça clara é papel, e o papel se abre para uma cena acesa. É o mesmo arco do pátio e da torre.
3. **Progresso em brasas** (`rodape`): cada página acende mais uma brasa. Substitui "02 / 07" e barra de progresso.

## Feed em xadrez
Alterne escura e clara ao publicar. A capa do carrossel é sempre escura.

## Profundidade
Três camadas em toda cena escura: fundo (céu, serra), assunto aceso pelo fogo e fagulha fora de foco cortada pela borda (`desfoque`). Vinheta e grão entram por último (`acabamento`; no panorama, com `emenda: true`).

## Respeito
- **Deus** aparece só como luz do alto (`raio`), nunca como figura, mão ou rosto. Jesus pode aparecer, sem rosto detalhado.
- Na cruz, sem sangue e sem fogo embaixo: só faíscas.
- Mão sempre aberta. Dedo apontado parecia gesto ofensivo.
- Pessoa de hoje é `MOD`; não vista gente da Bíblia com roupa moderna.

## Já deu errado
- Texto claro sobre o clarão do pôr do sol → suba o bloco ou escureça com `apoio`.
- Muro com ponta reta ou torre de castelo parecia colado e medieval → `muro` some no escuro nas bordas.
- Marca-texto cobrindo a perna do "g" da linha de cima → no claro a entrelinha é maior (já no CSS).
- Vinheta redonda no carrossel escurecia cada corte → `emenda: true`.
- Barco cortado na borda sem continuação → objeto inteiro dentro da página.

## O que mudou da design-viral, e por quê
| Lá | Aqui | Motivo |
|---|---|---|
| Fonte de título + corpo + mono | só Inter Tight | fonte aprovada da marca |
| Logo gigante desfocado no fundo | não usa | suja a cena ilustrada |
| @ e site girados nas laterais, cruzinhas, metadados | rodapé com marca e brasas | regra da marca: pouco texto, com função |
| `02 / 07` e barra | brasas acesas | a mesma função, com a cara da página |
| Título em degradê de metal | creme chapado | metal é da Metálica Prime |
| Corpo de 25 a 34 px | 38 px | lê sem esforço no celular |
