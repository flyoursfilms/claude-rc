#!/bin/bash
# Traz uma fonte livre (as do Google Fonts, pelo npm) para o projeto e mostra o CSS. Uso: fonte.sh DESTINO/fontes NOME PESO [PESO ...]
# NOME em minúsculas com hífen: saira-stencil-one, chakra-petch, archivo. PESO: 400, 700 ou 700-italic.
set -e
D=${1:?pasta de destino}; N=${2:?nome da fonte}; shift 2; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p "$D"
npm i --prefix "$T" --no-audit --no-fund --silent "@fontsource/$N" || { echo "não achei @fontsource/$N no npm: confira o nome em fonts.google.com (minúsculas, com hífen)"; exit 1; }
F="$T/node_modules/@fontsource/$N/files"; FAMILIA=$(grep -hom1 "font-family: '[^']*'" "$T/node_modules/@fontsource/$N/index.css" | head -1 | cut -d"'" -f2)
for P in "$@"; do
  E=normal; [[ $P == *-italic ]] && E=italic; W=${P%-italic}; A="$N-latin-$W-$E.woff2"
  [ -f "$F/$A" ] || { echo "sem o peso $P. Há: $(ls "$F" | grep -- "-latin-[0-9]*-.*woff2" | sed 's/.*latin-//; s/.woff2//' | tr '\n' ' ')"; exit 1; }
  cp "$F/$A" "$D/"; echo "@font-face { font-family: '$FAMILIA'; src: url(fontes/$A) format('woff2'); font-weight: $W; font-style: $E; font-display: swap; }"
done
cp "$T/node_modules/@fontsource/$N/LICENSE" "$D/LICENCA-$N.txt" # a licença livre das fontes pede que o texto dela vá junto
echo "/* $FAMILIA: $(head -1 "$T/node_modules/@fontsource/$N/LICENSE") */"
