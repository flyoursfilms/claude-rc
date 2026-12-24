#!/bin/bash
# Começa um carrossel novo a partir do exemplo da floresta. uso: bash novo.sh pasta-do-projeto
set -e
AQUI=$(cd "$(dirname "$0")" && pwd)
[ -n "$1" ] || { echo 'uso: bash novo.sh pasta-do-projeto'; exit 1; }
[ -e "$1" ] && { echo "$1 já existe: escolha outra pasta"; exit 1; }
mkdir -p "$(dirname "$1")"; cp -r "$AQUI/../exemplos/floresta-voce-se-escondeu" "$1"
mkdir -p "$1/pronto"; mv "$1/legenda.txt" "$1/pronto/legenda.txt"; printf 'render/\n__pycache__/\n' > "$1/.gitignore"
echo "Criado: $1 (texto em carrossel.html, cena em cenas/cenas.py)"
