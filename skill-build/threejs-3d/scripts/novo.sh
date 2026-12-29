#!/bin/bash
# Começa um projeto a partir do modelo. Uso: novo.sh DESTINO [jogo|vitrine|letreiro|vazio]
# Copia as peças, a biblioteca e o exemplo mais parecido, já como index.html. "vazio" traz só uma cena mínima.
set -e
AQUI=$(cd "$(dirname "$0")" && pwd); M="$AQUI/../assets/modelo"; D=${1:?diga a pasta de destino}; TIPO=${2:-vazio}
case $TIPO in jogo|vitrine|letreiro|vazio) ;; *) echo "tipo desconhecido: $TIPO (jogo, vitrine, letreiro ou vazio)"; exit 2;; esac
if [ -e "$D" ] && [ -n "$(ls -A "$D" 2>/dev/null)" ]; then echo "$D já existe e não está vazia: escolha outra pasta"; exit 1; fi
mkdir -p "$D/lib" "$D/pecas" "$D/fontes"
cp "$M"/lib/* "$D/lib/"; cp "$M"/pecas/*.js "$D/pecas/"
case $TIPO in
  jogo) cp "$M/index.html" "$M/estilo.css" "$M/jogo.js" "$D/"; cp "$M"/fontes/{,LICENCA-}{shrikhand,rubik}* "$D/fontes/";;
  vitrine) sed 's/vitrine\.js/cena.js/' "$M/vitrine.html" > "$D/index.html"; cp "$M/vitrine.js" "$D/cena.js"; cp "$M"/fontes/{,LICENCA-}barlow* "$D/fontes/";;
  letreiro) sed 's/letreiro\.js/cena.js/' "$M/letreiro.html" > "$D/index.html"; cp "$M/letreiro.js" "$D/cena.js"; cp "$M/fonte.js" "$D/"; rmdir "$D/fontes";;
  vazio) sed 's/vazio\.js/cena.js/' "$M/vazio.html" > "$D/index.html"; cp "$M/vazio.js" "$D/cena.js"; rmdir "$D/fontes";;
esac
echo "projeto em $D:"; (cd "$D" && find . -type f | sort | sed 's/^/  /')
