#!/usr/bin/env python3
"""Abre a contagem de 3 s entre cada pergunta e a resposta. uso: python3 pausas.py bruta.mp3 saida.mp3
Os cortes caem no silêncio mais fundo entre o fim da pergunta e o começo da resposta."""
import subprocess as sp, sys
import numpy as np
SR = 44100; PAUSA = 2.4
# (fim da pergunta, começo da resposta) pelos tempos das palavras do áudio bruto
Q = [(7.74, 8.19), (12.37, 12.52), (16.00, 16.52), (21.79, 22.15), (26.11, 26.62), (29.61, 29.93), (36.37, 36.60), (41.36, 41.91), (44.99, 45.38), (50.02, 50.36)]
x = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
n = int(.02 * SR); partes = []; ant = 0; cortes = []
for a, b in Q:
    i0, i1 = int((a - .15) * SR), int((b + .12) * SR); e = [np.abs(x[i:i + n]).mean() for i in range(i0, i1, n // 4)]; c = i0 + int(np.argmin(e)) * (n // 4) + n // 2
    seg = x[ant:c].copy(); f = int(.008 * SR); seg[-f:] *= np.linspace(1, 0, f); seg[:f] *= np.linspace(0, 1, f); partes += [seg, np.zeros(int(PAUSA * SR), np.float32)]; ant = c; cortes.append(c / SR)
fim = x[ant:].copy(); fim[:int(.008 * SR)] *= np.linspace(0, 1, int(.008 * SR)); partes.append(fim)
sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', sys.argv[2]], input=np.concatenate(partes).astype(np.float32).tobytes(), check=True)
import json; json.dump([round(c, 3) for c in cortes], open('parte-2/audio/cortes.json', 'w')); print('cortes:', [round(c, 2) for c in cortes])
