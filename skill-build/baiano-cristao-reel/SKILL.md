---
name: baiano-cristao-reel
description: Cria o Reels vertical (9:16) no formato aprovado do perfil "O Baiano Cristão" a partir de um vídeo ou de um áudio enviado pelo usuário - separa o áudio, transcreve, e monta em Remotion o vídeo com legendas cinéticas sincronizadas, uma ilustração animada por frase, cartões de impacto, transições, câmera dinâmica, efeitos sonoros e uma mudança visual a cada segundo, na paleta oliva + verde-limão + laranja de destaque; entrega também a capa do Reels e a legenda do post. Use SEMPRE que o usuário enviar um vídeo, pregação, corte, pedaço de culto, áudio ou mensagem e pedir para editar, "fazer a edição", "no formato aprovado", "no mesmo formato do último", "montar o reels", "motion design", "usando esse áudio", ou mencionar Baiano Cristão, página cristã, Reels, capa ou legenda para esse conteúdo, mesmo que não cite a skill pelo nome.
---

# Reels "O Baiano Cristão" (formato aprovado)

O usuário já aprovou um formato depois de várias rodadas de ajuste. Seu trabalho é **reproduzir esse formato fielmente com um novo áudio**,
não reinventá-lo. Todo o visual, movimento, som e paleta estão prontos em `assets/template/` (projeto Remotion).
Para cada vídeo novo muda só **um arquivo de conteúdo** (`src/content.ts`): as frases com os tempos, a ilustração de cada frase e o texto da capa.

Leia `references/formato-aprovado.md` uma vez antes de começar: ele explica o que o usuário pediu (retenção, algo diferente a cada
segundo, ilustrações, laranja como destaque) e **por que** cada regra existe, para você saber o que preservar.

Responda ao usuário em português do Brasil, de forma curta e concreta.

`SKILL_DIR` abaixo = a pasta que contém este SKILL.md.

## Entradas e saídas
- **Entrada**: um vídeo (o áudio é separado) **ou** um áudio. O vídeo original não aparece no resultado; só o áudio dele
  (a menos que o usuário peça para incluir imagens do vídeo).
- **Entregas** (sempre as três, é o pacote aprovado): `reel.mp4` (1080×1920), `capa-reels.png` (+ prévia do grid 4:5) e `legenda-reels.txt`.
- Cada vídeo vive em um **projeto novo** (não sobrescreva vídeos anteriores do usuário).

## Fluxo

### 1. Criar o projeto
```bash
bash SKILL_DIR/scripts/new_project.sh /home/user/reel-<assunto-curto>
```
Copia o modelo e instala as dependências (~1 min). Se a pasta de trabalho da sessão for outra, use-a.

### 2. Separar o áudio
```bash
bash SKILL_DIR/scripts/extract_audio.sh <arquivo> <pasta-do-projeto>
```
Gera `public/audio.wav` (usado no vídeo) e `.work/audio16k.wav` (transcrição) e imprime a duração e o `OUTRO_START` sugerido
(duração + 0,4 s). Se a entrada for vídeo, gera `.work/input_sheet.jpg`: **olhe essa imagem**: vídeos de pregação costumam já ter
legendas e palavras-chave na tela, que servem para conferir a transcrição. Se passar de 90 s, avise o usuário (retenção cai) e pergunte se quer cortar.

### 3. Transcrever com tempo por palavra
```bash
MODEL=$(bash SKILL_DIR/scripts/setup_whisper.sh | sed -n 's/^MODEL=//p')
python3 SKILL_DIR/scripts/transcribe.py "$MODEL" <projeto>/.work/audio16k.wav <projeto>/.work/words.json pt
```
O `setup_whisper.sh` instala o faster-whisper e obtém o modelo `small`; se o Hugging Face estiver bloqueado (acontece em
ambientes em nuvem), monta o mesmo modelo por pacotes npm. A primeira execução baixa ~250 MB; depois fica em cache.

O reconhecimento erra palavras (já errou "abandona os resultados", "Deus na sua"). **Confira o texto** contra: as legendas da
miniatura do vídeo, o contexto teológico/lógico da frase e, se houver dúvida real, **liste os trechos incertos ao usuário no final**
("aos 24 s entendi X; confirme"). Corrija o texto à mão, mas **mantenha os tempos** de `words.json`. Não invente fala que não está no áudio.

### 4. Escrever `src/content.ts` (a parte criativa)
Gere um rascunho e depois revise-o de verdade:
```bash
python3 SKILL_DIR/scripts/draft_phrases.py <projeto>/.work/words.json <audio_seconds> <projeto>/src/content.ts
```
O rascunho segmenta em frases curtas, marca uma palavra de destaque e sugere ilustrações. Revise assim (o formato depende destas decisões):

- **Frases curtas**: ≤ ~2 s e ≤ 6 palavras. Divida frases longas nas pausas do orador. Cada palavra do `text` precisa de um
  tempo em `times` (o `parseWords` lança erro se o número não bater).
- **Destaque `*palavra*`**: 1 (no máx. 2) por frase, a palavra que carrega o sentido. Use `~palavra~` (riscada) para negações
  do tipo "não é ~religioso~".
- **Cartões de impacto** (`style: "hero"`): **4 a 6 por vídeo**, nas palavras de maior peso (tema central, clímax, a virada). Frase
  de uma a três palavras. `bg: "lime"` para luz/Deus/graça; padrão `orange` para tensão, alerta, verdade dura. Distribua ao
  longo do vídeo, não todos juntos.
- **Ilustração por frase** (`icon`): escolha em `references/icones.md` a que **exemplifica** a frase, sem repetir a mesma em
  frases vizinhas. Se faltar uma boa, crie nova em `src/icons.tsx` (receita no próprio catálogo) e registre no `ICON_MAP`.
- **`OUTRO_START`** = duração do áudio + 0,4 s (a duração total é calculada sozinha: + 3,5 s de encerramento).
- **`COVER`**: escreva o texto da capa (passo 7).

Não altere paleta, fontes, efeitos, sons nem o encerramento: já foram aprovados. Se o usuário pedir uma mudança, aplique só aquela.


### Fotos do próprio vídeo (humanização) — quando a entrada for vídeo com pessoas
O usuário pediu "usar algumas imagens do próprio vídeo para humanizar". Em frases normais (não hero) o campo `photo: "pXX.jpg"`
troca a ilustração por uma moldura com foto (borda limão, sombra laranja, zoom lento, ilustração em selo no canto). Use em ~1 de cada 3 frases.
1. `pip install "opencv-python-headless<5"` (a versão 5 não tem CascadeClassifier).
2. Marque as frases com `photo: "p<índice>.jpg"` e rode `python3 SKILL_DIR/scripts/extract_photos.py <video> <projeto> face` (rosto do orador no instante da frase;
   frases sem rosto detectado perdem o campo sozinhas) ou `... broll` (quadro do próprio vídeo, recorte largo com `photoAspect`, para vídeos de cenas/imagens).
3. **Olhe as fotos**: vídeos com legendas queimadas deixam letras nas bordas; use fator menor (4º argumento, ex. 1.5) ou apague o `photo` daquelas frases. Descarte quadros de desenho/animação.
4. Fotos ficam em `public/photos/`. Capa e encerramento não mudam.

### 5. Revisar o layout antes de renderizar
```bash
cd <projeto> && npx tsc --noEmit
bash SKILL_DIR/scripts/contact_sheet.sh <projeto> <projeto>/.work/sheet.png <seg> <seg> ...
```
Use um tempo no meio de cada frase, cada cartão de impacto e o encerramento (OUTRO_START + 1,5). Abra `sheet.png` e procure:
texto que sai da tela ou quebra feio (palavras muito longas em `hero` — reduza o texto), ilustração que não combina,
ilustração repetida, frases coladas demais. Corrija e repita até ficar limpo. A cada ~1 s deve haver algo novo; se um trecho
tiver pausa longa do orador (> 2 s) sem palavras, os efeitos de fundo e a câmera continuam sozinhos, o que é suficiente.

### 6. Renderizar
```bash
bash SKILL_DIR/scripts/render.sh <projeto> <projeto>/out/reel.mp4
```
Leva de 4 a 10 min para ~1 min de vídeo: rode em primeiro plano com `timeout` alto (600000) ou em segundo plano e aguarde.
O script já aplica o limitador de áudio (pico ≈ −0,9 dB) e imprime duração/tamanho: confira que a duração ≈ `OUTRO_START + 3,5 s`.

### 7. Capa do Reels
Edite `COVER` em `content.ts`: `line1` + `line2` formam o gancho em 2 linhas (curto! `line2` aparece na caixa laranja, ≤ ~12 caracteres
fica melhor; é a frase mais provocativa do vídeo, em pergunta ou afirmação), `stamp` (carimbo, 1 palavra: REPROVADO, ATENÇÃO, VERDADE…),
`sub` + `subAccent` (subtítulo curto) e `cta`. Depois:
```bash
bash SKILL_DIR/scripts/render_cover.sh <projeto>
```
**Abra `out/capa-reels.png`**: confirme que nada quebra de linha nem encosta nas bordas, e olhe a prévia 4:5 (é como aparece no grid do perfil).

### 8. Legenda
Siga `references/legenda-modelo.md` (gancho, desenvolvimento, versículo com referência certa, pergunta, CTAs, hashtags).
Salve em `<projeto>/out/legenda-reels.txt`.

### 9. Entregar
Envie ao usuário (SendUserFile, `display: "render"` quando fizer sentido): o mp4, a capa e a prévia do grid. Cole a legenda na resposta.
Termine com: o que foi feito em 3-5 linhas, **os trechos de transcrição de que você não tem certeza**, o @ do perfil que você assumiu
na legenda (peça confirmação) e o caminho dos arquivos. Ofereça só ajustes concretos (trocar uma ilustração, mudar o gancho da capa, outra proporção).

## Problemas conhecidos
- **Chromium**: em ambientes em nuvem o Remotion usa `/opt/pw-browsers/chromium` (os scripts já detectam). Não rode `playwright install`.
- **Sem acesso ao Hugging Face**: o `setup_whisper.sh` já cai para o caminho via npm. Se `pip install faster-whisper` reclamar de ambiente gerenciado, o script tenta `--break-system-packages`.
- **`rm -rf $VAR/*` é bloqueado** pela segurança do ambiente; use caminhos literais ou `"${VAR:?}"`.
- **Áudio com música/sem fala**: a transcrição sai vazia ou ruim. Avise o usuário e peça o texto ou um áudio com fala.
- **Idioma diferente de português**: passe o código do idioma ao `transcribe.py` (4º argumento) e mantenha o texto na tela no idioma do áudio.
- Os efeitos sonoros (`public/sfx`) e a fonte (`public/fonts`) já vêm no modelo; não precisa baixar nada além do modelo de fala.
