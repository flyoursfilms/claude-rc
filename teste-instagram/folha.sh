#!/bin/bash
# Folha de revisão: um quadro perto do fim de cada bloco de legenda. uso: folha.sh formato saida.jpg [ponto 0..1] [escala]
cd "$(dirname "$0")"; export FORMATO=$1; T=$(node render.mjs info | python3 -c "
import json,sys; d=json.load(sys.stdin); b=[x['t0'] for x in d['blocos']]+[22.55]; p=$3
print(','.join(f'{a+(c-a)*p:.2f}' for a,c in zip(b,b[1:]))+',22.7,23,23.6,25')"); node render.mjs folha "$T" "$2" 9 "${4:-0.2}"
