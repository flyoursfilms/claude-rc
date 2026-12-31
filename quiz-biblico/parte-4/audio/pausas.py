#!/usr/bin/env python3
"""Abre a contagem entre cada pergunta e a resposta e escreve os tempos do vídeo. Rodar em parte-4/: python3 audio/pausas.py
Lê audio/narracao.mp3 e palavras.json (tempos do áudio bruto); escreve video/audio/narracao-quiz.mp3, video/palavras.json e video/tempos.json."""
import json, re, subprocess as sp
import numpy as np
SR = 44100; PAUSA = 2.1; ORD = 'Primeira: Segunda: Terceira: Quarta: Quinta: Sexta: Sétima: Oitava: Nona: A'.split()
W = json.load(open('palavras.json', encoding='utf8')); T = [w['text'] for w in W]
ini = [T.index(o) for o in ORD[:9]] + [max(i for i, w in enumerate(T[:-1]) if w == 'A' and T[i + 1] == 'última')]
perg = [next(i for i in range(q, len(T)) if T[i].endswith('?')) for q in ini]
x = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', 'audio/narracao.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
n = int(.02 * SR); f = int(.008 * SR); partes = []; ant = 0; cortes = []
for p in perg:
    i0, i1 = int((W[p]['end'] - .15) * SR), int((W[p + 1]['start'] + .12) * SR); I = range(i0, i1, n // 4)
    c = I[int(np.argmin([np.abs(x[i:i + n]).mean() for i in I]))] + n // 2
    seg = x[ant:c].copy(); seg[-f:] *= np.linspace(1, 0, f); seg[:f] *= np.linspace(0, 1, f); partes += [seg, np.zeros(int(PAUSA * SR), np.float32)]; ant = c; cortes.append(c / SR)
    print(f'{T[p]:>12} corte {c / SR:.2f}  nível {20 * np.log10(np.abs(x[c - n:c + n]).max() + 1e-6):.0f} dB')
fim = x[ant:].copy(); fim[:f] *= np.linspace(0, 1, f); partes.append(fim)
sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', 'video/audio/narracao-quiz.mp3'], input=np.concatenate(partes).astype(np.float32).tobytes(), check=True)
for i, w in enumerate(W):
    k = sum(i > p for p in perg); w['start'] = round(max(w['start'], cortes[k - 1] if k else 0) + k * PAUSA, 3); w['end'] = round((min(w['end'], cortes[k]) if i in perg else w['end']) + k * PAUSA, 3)
t = lambda a, b=0: next(W[i]['start'] for i in range(b, len(T)) if T[i:i + len(a.split())] == a.split())
q0 = [W[i]['start'] for i in ini]
for i, nome in ((0, 'fácil.'), (3, 'intermediário.'), (7, 'difícil.')): q0[i] = W[T.index(nome) - 1]['start']   # o nível abre junto com a pergunta
fala = W[-1]['end']
json.dump(dict(P=PAUSA, Q=q0, C=[round(c + i * PAUSA, 3) for i, c in enumerate(cortes)], como=t('Como tu'), quantas=t('Quantas tu'), manda=t('Manda pra'), guia=t('E se quer'), fala=fala, dur=round(min(89.9, fala + 3.5), 2)), open('video/tempos.json', 'w'), indent=1)
json.dump(W, open('video/palavras.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(open('video/tempos.json').read())
