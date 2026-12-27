#!/usr/bin/env python3
"""Escreve o som.json do quiz, parte 3: faixa do banco, tique da contagem e efeito de cada resposta. uso: python3 gera_som.py"""
import json
D, P = 88.95, 2.4
Q = [4.49, 12.34, 18.93, 25.5, 33.58, 40.22, 48.36, 55.57, 63.16, 70.05]; CT = [8.84, 15.48, 22.1, 30.07, 36.81, 43.09, 52.01, 59.93, 66.78, 74.46]
E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
e('gota', [round(.2+.07*i, 2) for i in range(10)], .5, f=420); e('batida', 3.9, 1, f=50); e('sino', 3.95, .9, nota=[72,76,79])
for i, (q, c) in enumerate(zip(Q, CT)):
    e('passagem', q, 1); e('gota', q+.1, .7, f=360)
    for k in range(3): e('gota', round(c+k*P/3, 3), 1.5, f=700+90*k); e('batida', round(c+k*P/3, 3), .55, f=62); e('gota', round(c+(k+.5)*P/3, 3), .7, f=520)
    e('subida', c+P-.8, .6, ate=c+P-.03); e('batida', c+P, 1, f=48); e('sino', c+P+.02, 1.2, nota=[72,76,79,84] if i % 2 else [72,77,81,84]); e('brilho', c+P+.05, .7, d=.7)
e('gota', [46.46, 80.19, 81.72], .9, f=300); e('estalo', [79.15, 80.15], .8); e('brilho', 79.20, .9, d=1.6); e('sino', 85.85, 1, nota=[65,69,72]); e('sino', 86.55, 1, nota=[72,77,81])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0,1.05],[85.65,1.05],[86.15,1.5],[D,1.5]], volume_efeitos=.6, ambiente=dict(fogo=[[0,.3],[85.35,.3],[85.95,.9],[D-.6,.9],[D,0]]), efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/04-reverie.m4a', inicio=10)), open('som.json','w'), indent=1)
