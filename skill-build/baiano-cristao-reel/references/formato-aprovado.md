# Formato aprovado — "O Baiano Cristão" (Reels, 9:16)

Este é o formato que o usuário aprovou depois de várias rodadas de ajustes. O projeto-modelo em `assets/template/`
já implementa tudo abaixo; este arquivo explica **o que importa preservar e por quê**, para você não "melhorar"
o que já foi aprovado e para saber o que pode variar.

## Princípios que o usuário pediu (não negociáveis)
1. **Retenção acima de tudo**: nada fica parado. A cada ~1 segundo algo diferente acontece na tela
   (novo efeito de fundo, nova palavra, nova ilustração, novo movimento de câmera, novos brilhos nas laterais).
2. **Ilustrações animadas** que exemplificam o que está sendo dito (uma por frase), não só texto.
3. **Transições cativantes** entre as frases, variadas, com efeito sonoro suave.
4. **Dinamização com motion effects**: câmera viva, zoom nas palavras-chave, tremor nos cartões de impacto.
5. Tudo feito em **código (Remotion)**, a partir do **áudio** do material enviado.

## Especificação técnica
- 1080×1920, 30 fps, h264 (crf 18), áudio AAC 192k com limitador (pico ≈ −0,9 dB).
- Duração = fala + ~0,4 s + encerramento de 3,5 s (`OUTRO_START` em `content.ts`; a duração total é calculada sozinha).
- Fonte: Inter Tight (800/900), já em `public/fonts/`.
- Sem CSS `transition`/`animation`: tudo por `useCurrentFrame()` + `interpolate()` (senão não renderiza).

## Paleta
| Papel | Cor | Uso |
|---|---|---|
| Verde-oliva | `#39432A` (fundo), `#2B331F` (escuro) | Fundo e vinheta |
| Verde-limão | `#DDFF00` (+ `#9DB01C` apagado) | Logo, ilustrações (traço principal), sublinhados, cartão "luz/Deus" |
| **Laranja** | `#FF7A1F` | **Destaque**: palavras-chave, caixas, detalhes das ilustrações, barras, progresso, botão final, cartões de impacto |
| Creme | `#F3F6E4` | Texto normal |
O laranja foi adicionado a pedido do usuário "para destaque e melhorar o design". Mantenha o equilíbrio: oliva dominante,
laranja pontual, limão como cor da marca. Não introduza outras cores.

## Estrutura de uma frase
- Frases curtas, **≤ ~2 s e ≤ 6 palavras** (exceção: pausas longas do orador podem esticar até ~2,4 s).
- Cada palavra aparece no instante em que é falada (tempos do transcript).
- `*palavra*` = destaque laranja. Em frases alternadas vira **caixa laranja** (texto escuro) e nas outras fica **laranja com sublinhado limão**.
- `~palavra~` = riscada por uma linha laranja animada (para negações do tipo "não é ~religioso~").
- **Cartões de impacto (`style: "hero"`)**: a tela inteira vira laranja (ou limão, `bg: "lime"`), texto gigante em caixa de
  verde-oliva com o destaque em limão, câmera treme. Use **4 a 6 por vídeo**, nas palavras de maior peso emocional
  (a ideia central, o clímax, o título do tema). Limão fica bem para "luz / Deus / graça"; laranja para tensão/alerta.
- Ilustração: uma por frase (`icon: "Nome"`). Em cartões de impacto ela vira marca-d'água translúcida atrás do texto.

## O que muda automaticamente a cada segundo (já implementado no template)
- Efeito de fundo (8 famílias em ordem embaralhada) e brilho alternando limão/laranja.
- Brilhos/anéis/cruzes/triângulos nas laterais, em posições novas.
- Movimento de câmera (aproximação, deslize, inclinação) em rodízio.
Além disso: 6 jeitos de a frase entrar, 4 transições por cima (faixa, flash, círculo, persiana), 5 jeitos de as palavras entrarem.

## Som
- Whoosh nas transições (volume 0,45), pop em cada frase (0,25), batida grave nos cartões de impacto (0,7), conquista no encerramento (0,4).
- Arquivos em `public/sfx/` (da biblioteca SoundWeaver). Não use síntese em tempo de execução.

## Encerramento (3,5 s)
Círculo que abre, raios laranja girando, cruz desenhada, logo "O Baiano Cristão™" revelada por máscara,
slogan "Conteúdo Cristão | Parcerias com Igrejas", linha laranja e botão laranja "SIGA • COMPARTILHE • ORE".

## Identidade (não alterar)
Logo/lockup no topo: "O Baiano Cristão™" + "CONTEÚDO CRISTÃO | PARCERIAS COM IGREJAS".

## Capa do Reels
1080×1920 com todo o conteúdo importante dentro da faixa central 1080×1350 (recorte 4:5 do grid do perfil).
Estrutura: logo → carimbo → gancho em 2 linhas (linha 2 em caixa laranja) → subtítulo → botão limão.
O gancho vem da frase mais forte/provocativa do vídeo, em forma de pergunta ou afirmação curta.
Texto vem de `COVER` em `content.ts`.
