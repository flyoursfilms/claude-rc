#!/bin/bash
# Renderiza o vídeo (o motor usa 4 processos), coloca a trilha e grava o MP4 final.
# uso: FORMATO=1 ./render.sh saida.mp4 trilha.wav   (SO_SOM=1 reaproveita a imagem já renderizada e só troca o som)
set -e; cd "$(dirname "$0")"; mkdir -p out
[ -n "$SO_SOM" ] && [ -f out/imagem-$FORMATO.mp4 ] || node render.mjs video out/imagem-$FORMATO.mp4
DUR=$(node render.mjs info | python3 -c "import json,sys;print(json.load(sys.stdin)['dur'])")
ffmpeg -v error -y -i out/imagem-$FORMATO.mp4 -i "$2" -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -t "$DUR" "$1"
echo "PRONTO: $1"
