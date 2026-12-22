#!/usr/bin/env bash
# Cria um projeto Remotion novo a partir do modelo aprovado e instala as dependências.
# Uso: new_project.sh <pasta nova>
set -euo pipefail
DEST="${1:?pasta de destino}"
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ -e "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ]; then echo "A pasta $DEST já existe e não está vazia." >&2; exit 1; fi
mkdir -p "$DEST"
cp -r "$HERE/../assets/template/." "$DEST/"
cd "$DEST" && npm install --no-audit --no-fund --silent
echo "Projeto pronto em $DEST"
