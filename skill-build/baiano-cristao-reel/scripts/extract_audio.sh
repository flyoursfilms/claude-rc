#!/usr/bin/env bash
# Separa o áudio de um vídeo (ou converte um áudio) para o projeto.
# Uso: extract_audio.sh <arquivo de vídeo ou áudio> <pasta do projeto> [pasta de trabalho]
# Gera: <projeto>/public/audio.wav (estéreo 44,1 kHz, usado no vídeo)
#       <trabalho>/audio16k.wav     (mono 16 kHz, usado na transcrição)
#       <trabalho>/input_sheet.jpg  (só se a entrada for vídeo: miniaturas para conferir legendas na tela)
set -euo pipefail
IN="${1:?arquivo de entrada}"; PROJ="${2:?pasta do projeto}"; WORK="${3:-$PROJ/.work}"
mkdir -p "$PROJ/public" "$WORK"

# vídeo de verdade = tem stream de vídeo que não é só capa de álbum
HAS_VIDEO=no
if ffprobe -v error -select_streams v -show_entries stream_disposition=attached_pic -of csv=p=0 "$IN" | grep -q '^0'; then HAS_VIDEO=yes; fi

ffmpeg -v error -y -i "$IN" -vn -ac 2 -ar 44100 "$PROJ/public/audio.wav"
ffmpeg -v error -y -i "$IN" -vn -ac 1 -ar 16000 "$WORK/audio16k.wav"

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$PROJ/public/audio.wav")
echo "entrada_tem_video=$HAS_VIDEO"
echo "audio_seconds=$DUR"
python3 -I -c "
d=float('$DUR')
print('OUTRO_START sugerido =', round(d+0.4,1))
if d>90: print('AVISO: mais de 90 s; Reels longos perdem retenção. Confirme com o usuário se quer cortar.')
"
if [ "$HAS_VIDEO" = yes ]; then
  ffmpeg -v error -y -i "$IN" -vf "fps=1/5,scale=240:-1,tile=6x2" -frames:v 1 "$WORK/input_sheet.jpg" || true
  echo "miniaturas: $WORK/input_sheet.jpg  (olhe para ver se o vídeo já tem legendas na tela e conferir a transcrição)"
fi
