#!/bin/bash
# Cria um projeto novo no estilo "Luz de brasa".
# uso: novo_projeto.sh /home/user/<assunto-curto>
set -e; AQUI="$(cd "$(dirname "$0")/.." && pwd)"; [ -n "$1" ] || { echo "uso: novo_projeto.sh <pasta-nova>"; exit 1; }
[ -e "$1" ] && { echo "a pasta $1 já existe; use outro nome (nunca sobrescreva um vídeo anterior)"; exit 1; }
mkdir -p "$(dirname "$1")"; cp -r "$AQUI/assets/template" "$1"; cd "$1"; chmod +x render.sh; npm install --no-audit --no-fund --silent; mkdir -p out originais
echo "projeto criado em $1"
