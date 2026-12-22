#!/usr/bin/env bash
# Renderiza a capa do Reels (1080x1920) e uma prévia do recorte 4:5 do grid do perfil.
# Uso: render_cover.sh <pasta do projeto>
set -euo pipefail
cd "${1:?pasta do projeto}"; mkdir -p out
BROWSER=""; [ -x /opt/pw-browsers/chromium ] && BROWSER="--browser-executable=/opt/pw-browsers/chromium"
npx remotion still CapaReels out/capa-reels.png $BROWSER --image-format=png >/dev/null 2>&1
ffmpeg -v error -y -i out/capa-reels.png -vf "crop=1080:1350:0:285" out/capa-reels-grid-4x5-preview.png
echo "out/capa-reels.png  out/capa-reels-grid-4x5-preview.png"
