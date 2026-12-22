#!/usr/bin/env bash
# Renderiza o vídeo final (1080x1920, h264) e limita os picos de áudio para não estourar.
# Uso: render.sh <pasta do projeto> <arquivo de saída .mp4>
set -euo pipefail
PROJ="${1:?pasta do projeto}"; OUT="$(realpath -m "${2:?arquivo de saída}")"
cd "$PROJ"; mkdir -p out
BROWSER=""; [ -x /opt/pw-browsers/chromium ] && BROWSER="--browser-executable=/opt/pw-browsers/chromium"
npx tsc --noEmit
RAW="out/_raw.mp4"
npx remotion render Reel "$RAW" $BROWSER --concurrency="${CONCURRENCY:-4}" --crf=18 2>&1 | grep -vE "memory|CGroup|meminfo|docker|lower amount" | tail -4
mkdir -p "$(dirname "$OUT")"
ffmpeg -v error -y -i "$RAW" -c:v copy -af "alimiter=limit=0.89:level=false" -c:a aac -b:a 192k "$OUT"
rm -f "${RAW:?}"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height -of compact "$OUT"
ffmpeg -i "$OUT" -af volumedetect -f null - 2>&1 | grep -E "mean_vol|max_vol"
