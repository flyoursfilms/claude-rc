---
name: baiano-cristao-luz-de-brasa
description: Cria e valida vídeos verticais (9:16) no estilo "Luz de brasa" (estilo A), o visual oficial de "O Baiano Cristão" para conteúdo criado do zero - história bíblica ilustrada em silhuetas iluminadas pelo fogo, tons oliva e laranja, legenda de no máximo 3 palavras por vez, narração na voz do Eduardo, trilha gerada por código, capa e legenda do post. Use SEMPRE que o usuário pedir vídeo sobre um tema, personagem, versículo ou história da Bíblia, "no estilo A", "luz de brasa", "estilo aprovado", "igual ao da Torre de Babel" ou "igual ao das brasas", pedir copy + narração + vídeo para a página cristã, ou pedir para validar, conferir ou aprovar se um vídeo está dentro desse estilo. Para editar um vídeo ou áudio que o usuário mandou (pregação, corte), use a skill baiano-cristao-reel.
---

# Luz de brasa: o estilo oficial de "O Baiano Cristão"

O usuário comparou três estilos e escolheu este. Seu trabalho é **contar uma história nova com o mesmo visual**, não reinventar o visual.
O motor, os personagens, os cenários, o encerramento e a trilha já estão prontos em `assets/template/`. De um vídeo para o outro mudam só:
`src/video.js` (falas, cenas, câmera), `palavras.json` (tempo de cada palavra) e `audio/som.json` (trilha).

Leia `references/estilo-aprovado.md` antes de começar: são as regras e o motivo de cada uma. `references/pecas.md` é o catálogo do que já existe
para desenhar. Responda em português do Brasil, curto e concreto.

`SKILL_DIR` = a pasta deste SKILL.md. Precisa de Node 20+, Python 3 com numpy, ffmpeg e Playwright com Chromium.

## Só validar um vídeo pronto
```bash
python3 SKILL_DIR/scripts/validar.py video.mp4 --folha validacao.jpg [--projeto pasta] [--capa capa.png]
```
Abra a `validacao.jpg` e confira também a lista "o que só o olho confere". Responda com o veredito (aprovado ou não), o que está fora e como corrigir.
O validador foi calibrado com o vídeo aprovado (passa em tudo) e com os dois estilos recusados (reprovados na luz e na paleta).

## Criar um vídeo

### 1. Texto (e esperar o OK)
Escreva a narração e mostre ao usuário **antes de gastar crédito**. Até ~225 palavras (≈ 78 s). Estrutura que funcionou:
gancho com tensão ("Deus olhou pra um povo unido... e separou todo mundo") → o detalhe que muita gente não vê, com o versículo → a virada →
a aplicação na vida de quem assiste → fecho com "Manda pra alguém que...". Fala simples ("pra", "tá"), sem travessão, sem doutrina inventada.
Confira cada versículo palavra por palavra e diga qual tradução usou; não misture traduções dentro das aspas.

### 2. Narração
Sempre a voz **Eduardo** (é a voz do próprio usuário; ache o ID em `voices_list_mine`, no ElevenLabs), modelo `eleven_v4`,
**uma geração por vídeo** (`generations_count: 1`). Só gere depois do texto aprovado. Se der erro do servidor, confira o saldo antes de tentar de novo.
Se o usuário já mandou o áudio, pule esta etapa. A voz é pessoal: não publique o áudio nem o ID em repositório público.

### 3. Projeto e tempo de cada palavra
```bash
bash SKILL_DIR/scripts/novo_projeto.sh /home/user/<assunto>
MODEL=$(bash SKILL_DIR/scripts/setup_whisper.sh | sed -n 's/^MODEL=//p')
python3 SKILL_DIR/scripts/transcribe.py "$MODEL" narracao.mp3 transcricao.json pt
python3 SKILL_DIR/scripts/alinhar.py narracao.txt transcricao.json <projeto>/palavras.json
```
`alinhar.py` usa a grafia do texto aprovado com os tempos do áudio, lista as diferenças (são os pontos para o usuário ouvir) e imprime o rascunho das falas.

**O guia do perfil entra em toda copy** (uma menção de ajuda no fim, livrinho pequeno na tela): siga `references/livro.md`.

### 4. Roteiro visual
Antes de desenhar, escreva para **cada frase** o que aparece e em que palavra acontece. Regras do ritmo: uma cena a cada 3 a 7 s, algo novo a cada segundo,
um foco por vez, e a ação cai na palavra que a nomeia (o carimbo bate em "nome", a linha quebra em "restrição"). Mostre a ideia, não só o personagem falando:
objetos com palavras gravadas, contraste entre duas cenas, o versículo no pergaminho, uma palavra em hebraico ou grego quando ela explica algo.

### 5. `src/video.js`
O modelo já roda com três cenas curtas. O exemplo completo e aprovado, com 19 cenas, está em `assets/exemplo-torre-de-babel/`: **olhe-o antes de inventar uma cena**,
quase tudo que você vai precisar tem um parecido lá. Marque o destaque com `*palavra` e ponha a referência em toda frase com versículo.
Cenas novas usam `lit()` para objetos e `fig()` para pessoas; é isso que dá a mesma luz. Objeto que não existe vai em `src/objetos.js`.

### 6. Trilha: `audio/som.json`
Acordes por trecho, ambiência (fogo, vento, grilos, mar) e efeitos presos às palavras. A música esvazia antes da frase mais forte e abre na virada.
```bash
cd <projeto>/audio && python3 mix.py som.json ../originais/narracao.mp3 mix.wav
```

### 7. Conferir antes de renderizar
```bash
node render.mjs folha "0,1.6,2.6,3.6,5.2" out/a.jpg 5 0.45     # tempos, saída, colunas, escala
```
Veja **todas** as cenas em folhas de ~10 quadros (rode 3 ao mesmo tempo) e corrija até não sobrar defeito. Olhe o meio dos movimentos, não só o começo.
Os defeitos que mais aparecem: algo atrás da legenda, cabeça coberta por cartão ou palavra, mão sem objeto, luz estourada em branco, pessoa cortada na borda.

### 8. Renderizar e validar
```bash
./render.sh <entrega>/video.mp4 audio/mix.wav                  # ~5 min para 80 s
node render.mjs capa reels <entrega>/capa.png
python3 SKILL_DIR/scripts/validar.py <entrega>/video.mp4 --projeto . --capa <entrega>/capa.png --folha out/validacao.jpg
```
Achou um defeito depois do render? Não refaça tudo: `node render.mjs video out/trecho.mp4 37.4 38.2` renderiza só o pedaço, e o ffmpeg troca esses quadros em `out/imagem.mp4`.
Só entregue com **APROVADO**. Um ⚠️ pode ficar se você olhou e tem motivo; um ❌ não.

### 9. Entregar
Três arquivos: vídeo, capa e `legenda.txt` (no máximo 2 frases: introdução e chamada de engajamento; modelo em `references/legenda-modelo.md`). Diga o que o usuário precisa ouvir ou conferir (palavras em dúvida, versículo)
e termine com uma pergunta curta.

## O que não muda sem o usuário pedir
Paleta, fontes, personagens sem rosto detalhado, posição e tamanho da legenda, máximo de 3 palavras, encerramento, −14 LUFS e Deus mostrado só como luz.
Se ele pedir uma mudança, aplique só ela e registre em `references/estilo-aprovado.md`, para valer nos próximos.
