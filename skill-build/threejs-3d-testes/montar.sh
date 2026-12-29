#!/bin/bash
# Projetos feitos para testar a skill threejs-3d. Aqui fica só o que é de cada um; biblioteca e peças vêm da skill.
# Uso: bash montar.sh raspao|quintal|abertura-o-baiano-cristao DESTINO
#   raspao                      jogo de nave que ganha impulso passando rente às pedras de gelo (celular)
#   quintal                     garrafa térmica de café girando no topo de um site que rola, em três cores
#   abertura-o-baiano-cristao   abertura de Reel, 5 s, com som: node ../threejs-3d/scripts/gravar.cjs DESTINO index.html saida.mp4
set -e
AQUI=$(cd "$(dirname "$0")" && pwd); P=${1:?diga o projeto}; D=${2:?diga a pasta de destino}
[ -d "$AQUI/$P" ] || { echo "não há o projeto $P. Há: $(cd "$AQUI" && echo */)"; exit 1; }
[ -e "$D" ] && [ -n "$(ls -A "$D" 2>/dev/null)" ] && { echo "$D já existe e não está vazia: escolha outra pasta"; exit 1; }
mkdir -p "$D"; cp -r "$AQUI/../threejs-3d/assets/modelo/lib" "$AQUI/../threejs-3d/assets/modelo/pecas" "$AQUI/$P/." "$D/"
echo "pronto em $D. Para ver: cd $D && python3 -m http.server"
