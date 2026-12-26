#!/bin/bash
# Começa um carrossel novo a partir de um exemplo. uso: bash novo.sh pasta-do-projeto [floresta|blocos]
set -e
AQUI=$(cd "$(dirname "$0")" && pwd)
[ -n "$1" ] || { echo 'uso: bash novo.sh pasta-do-projeto [floresta|blocos]'; exit 1; }
[ -e "$1" ] && { echo "$1 já existe: escolha outra pasta"; exit 1; }
E=$(ls -d "$AQUI/../exemplos/${2:-floresta}-"* 2>/dev/null | head -1); [ -d "$E" ] || { echo "Não há exemplo chamado $2"; exit 1; }
mkdir -p "$(dirname "$1")"; cp -r "$E" "$1"
mkdir -p "$1/pronto"; mv "$1/legenda.txt" "$1/pronto/legenda.txt"; printf 'render/\n__pycache__/\n' > "$1/.gitignore"
echo "Criado: $1 (texto em carrossel.html, cena em cenas/cenas.py)"
