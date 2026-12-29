#!/bin/bash
# Baixa os dados abertos usados no mapa para a pasta dados/ (uns 50 MB, sem chave de acesso)
set -e
cd "$(dirname "$0")" && mkdir -p dados/dem && cd dados
o(){ python3 -I ../overture.py "$@"; }
o transportation/type=segment geometry,names,subtype,class,road_surface,access_restrictions,connectors roads.json
o buildings/type=building geometry,height,num_floors,class,names bld.json
o places/type=place geometry,names,categories,confidence,addresses places.json
o base/type=water geometry,names,subtype,class water.json
o base/type=land_use geometry,names,subtype,class land.json
o base/type=land_cover geometry,subtype cover.json
o base/type=infrastructure geometry,names,subtype,class infra.json
o divisions/type=division geometry,names,subtype,class,population div.json
for x in $(seq 3189 3193); do for y in $(seq 4497 4504); do
  [ -s dem/${x}_$y.png ] || curl -sf --retry 3 -o dem/${x}_$y.png https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/$x/$y.png
done; done
