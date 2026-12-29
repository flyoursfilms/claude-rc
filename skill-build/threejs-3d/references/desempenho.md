# Desempenho: rodar liso no celular

Leia antes de encher a cena, e de novo se o `ver.cjs` passar do orçamento.

Índice: [orçamento](#orçamento) · [o que pesa](#o-que-pesa-em-ordem) · [cortes](#cortes) · [provar que o corte não muda a imagem](#provar-que-o-corte-não-muda-a-imagem) · [pixels](#pixels) · [memória e engasgo](#memória-e-engasgo) · [números reais](#números-reais) · [o que não dá para medir aqui](#o-que-não-dá-para-medir-aqui)

## Orçamento

Alvo: celular intermediário, 60 quadros por segundo, sem esquentar.

| | Leve (celular) | Médio (notebook) | Alto |
|---|---|---|---|
| Chamadas de desenho | até 100–150 | até 250 | até 400 |
| Triângulos | até 150–250 mil | até 500 mil | até 1,5 milhão |
| Densidade de pixel | 1 | 1,5 | 2 |
| Luz com sombra | 1 | 1 | 1 ou 2 |
| Oclusão de ambiente | não | não | sim |
| Texturas | 1024 no máximo | 2048 | 2048 |

São tetos práticos, não leis. Contam **todas** as passadas: sombra desenha a cena de novo, e as duas cascatas do `SunLight` desenham duas vezes. `cena.medir()` soma tudo (o `motor.js` desliga o `info.autoReset` por isso).

"Leve" é o padrão em tela de toque. O nível muda o custo do desenho, **nunca as regras do jogo**.

## O que pesa, em ordem

1. **Chamadas de desenho.** Cada objeto com cada material é uma chamada. Milhares de objetos pequenos matam o processador antes da placa de vídeo.
2. **Pixels desenhados várias vezes** (transparência, fumaça, capim, efeitos em tela cheia, densidade 3 no celular).
3. **Sombra.** É a cena desenhada de novo.
4. **Triângulos.** Só depois disso.

## Cortes

Do mais barato de fazer ao mais trabalhoso:

- **Juntar o que é fixo.** `juntar([...])` transforma um objeto de vinte partes em uma chamada, com a cor gravada nos vértices.
- **Repetido vira instância.** `povoar(...)`: uma malha por tipo e por nível de detalhe, reenchida só com o que está na tela.
- **Fora do campo de visão.** O three.js já corta objeto por objeto, mas não instância por instância nem o que foi juntado num bloco gigante. Por isso `povoar` e `criarTerreno` dividem o mundo em quadros.
  - Shader que desloca vértice (vento, água, janela do capim) quebra o corte automático: ponha `frustumCulled = false` ou aumente a esfera.
  - Objeto fora da tela **ainda projeta sombra** dentro dela: guarde uma folga (`raioSombra`).
- **Nível de detalhe** com folga de uns 6% na troca, para não piscar na divisa. Longe, a árvore pode ser um cruzado de quatro triângulos.
- **Atrás do morro ou do prédio.** `terreno.escondida(...)` testa se o relevo cobre a caixa. Em cidade, o que funcionou foi um horizonte de oclusão: percorrer as quadras da mais perto para a mais longe guardando, por ângulo, a altura já tampada.
  - Reaparecer tem de ser mais rápido que sumir, senão o objeto pula na tela.
- **Capim:** `criarRelva` é uma chamada só; o shader reposiciona os tufos em volta da câmera.
- **Congele o que não anda:** `objeto.matrixAutoUpdate = false`.

## Provar que o corte não muda a imagem

`node scripts/corte.cjs PASTA --vistas a,b` fotografa cada vista com e sem os cortes e compara pixel a pixel. Passa com até 0,03% de diferença. Rode sempre que mexer em corte ou detalhe: objeto que some no canto da tela é o defeito mais fácil de criar e o mais difícil de notar.

## Pixels

- Limite a densidade (`NIVEIS[].dpr`). Celular com densidade 3 desenha 9 pixels onde 1 bastava.
- O `motor.js` baixa a nitidez sozinho quando o aparelho não acompanha, e **volta atrás se baixar não ajudou** (aí o limite é o processador ou a economia de bateria).
- Efeito em tela cheia custa por pixel: junte vários numa passada só. É por isso que `efeitos.js` é uma peça, e não dez.
- `transmission`, reflexo planar e espelho desenham a cena de novo. Um de cada vez, e só no Alto.

## Memória e engasgo

- **Compile antes de abrir.** `renderer.compileAsync` durante a carga; senão o primeiro tiro ou a primeira explosão engasga. Objeto que só aparece depois precisa estar na cena nessa hora.
- **Nada de `new` dentro do quadro.** `new THREE.Vector3()` sessenta vezes por segundo vira engasgo do coletor de lixo. Crie fora e reuse.
- **Reuse objetos** (tiros, faíscas, inimigos): lista de tamanho fixo, liga e desliga.
- **Um material por aparência**, não por objeto. Mudar cor por objeto: `instanceColor` ou cor nos vértices.
- `dispose()` em geometria, material, textura e alvo que saem de cena. `maratona.cjs` acusa se algo acumula.
- Textura grande demora para subir: carregue na abertura, não no meio do jogo.

## Números reais

Do jogo de mundo aberto que deu origem a esta skill, uma cidade de 9 × 9 km com 67 mil prédios, no nível Leve:

| | Antes | Depois |
|---|---|---|
| Chamadas | 257 a 466 | 90 a 155 |
| Triângulos | 489 mil a 1,05 milhão | 90 a 160 mil |

O que mais rendeu, nessa ordem: juntar as casas de cada quadra numa malha só; horizonte de oclusão; relevo em placas com nível de detalhe; sombra só perto.

Os exemplos desta skill: `index.html` (voo no cânion) fica em 74 a 94 chamadas e 77 a 94 mil triângulos no Leve; `vitrine.html`, 56 chamadas; `letreiro.html`, até 77.

## O que não dá para medir aqui

O Chromium dos testes desenha com o processador. Serve para ver a imagem e contar chamadas e triângulos. **Não serve para medir quadros por segundo**, nem para dizer que "roda a 60 no celular". Diga à pessoa o que foi medido e peça para ela testar no aparelho dela. `cena.medir()` no console do celular dá os números de lá.
