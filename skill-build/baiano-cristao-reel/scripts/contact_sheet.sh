#!/usr/bin/env bash
# Renderiza quadros do vídeo em tempos escolhidos e monta uma folha de contato para revisar o layout.
# Uso: contact_sheet.sh <pasta do projeto> <saida.png> <seg1> <seg2> ...
# Dica: use 1 quadro por frase (no meio de cada uma) + os cartões de impacto + o encerramento.
set -euo pipefail
PROJ="${1:?}"; OUT="$(realpath -m "${2:?}")"; shift 2
cd "$PROJ"
BROWSER=""; [ -x /opt/pw-browsers/chromium ] && BROWSER="--browser-executable=/opt/pw-browsers/chromium"
TMP=$(mktemp -d)
for t in "$@"; do
  f=$(python3 -c "print(round($t*30))")
  npx remotion still Reel --frame="$f" "$TMP/f$(printf %05d "$f").png" --scale=0.3 $BROWSER >/dev/null 2>&1 || echo "falhou no quadro $f"
done
N=$(ls "$TMP"/f*.png | wc -l); COLS=5; ROWS=$(( (N + COLS - 1) / COLS ))
ffmpeg -v error -y -pattern_type glob -i "$TMP/f*.png" -vf "drawtext=text='%{n}':x=5:y=5:fontcolor=red:fontsize=22,tile=${COLS}x${ROWS}" -frames:v 1 "$OUT"
echo "folha de contato: $OUT"
