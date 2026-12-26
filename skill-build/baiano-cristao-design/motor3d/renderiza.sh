#!/bin/bash
# Renderiza cenas e costura a faixa.
# uso: bash renderiza.sh projeto previa [slides...]    rascunho em render/previa  (uns 40 s por slide)
#      bash renderiza.sh projeto final  [slides...]    versão boa em render/final (uns 45 min os 7, em 4 núcleos: rode em segundo plano e espere pelo FIM)
#      bash renderiza.sh projeto costura previa|final  só costura de novo: previa -> render/tela, final -> imagens/
AQUI=$(cd "$(dirname "$0")" && pwd); P=$(cd "$1" && pwd) || exit 1; M=$2; shift 2
PY=${BAIANO3D:-$HOME/.baiano3d}/bin/python; [ -x "$PY" ] || { echo 'Rode antes: bash instala.sh'; exit 1; }
export PYTHONPATH="$AQUI:$P/cenas" PYTHONDONTWRITEBYTECODE=1
if [ "$M" = costura ]; then
  O=$P/render/tela; [ "$1" = final ] && O=$P/imagens
  L=(); [ -f "$P/luzes.json" ] && L=("$P/luzes.json")
  exec "$PY" "$AQUI/costura.py" "$P/render/$1" "$O" "${L[@]}"
fi
A=(.3 8 .4); [ "$M" = final ] && A=(1 20 1)
D=$P/render/$M; mkdir -p "$D"; [ $# -gt 0 ] || set -- $(seq 1 "$(grep -c '<section' "$P/carrossel.html")")
um() { nice -n 10 "$PY" "$P/cenas/cenas.py" "$1" "$D/cena$1.png" "${A[@]}" > "$D/cena$1.log" 2>&1 && grep PRONTO "$D/cena$1.log" || { echo "ERRO no slide $1:"; grep -E 'Error|line ' "$D/cena$1.log" | tail -5; }; }
for k in "$@"; do um "$k" & while [ "$(jobs -rp | wc -l)" -ge 2 ]; do sleep 1; done; done; wait   # dois por vez: mais que isso só briga por processador
echo FIM
