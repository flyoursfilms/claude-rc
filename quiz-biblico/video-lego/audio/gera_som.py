#!/usr/bin/env python3
"""Escreve o som.json do quiz em blocos (com troca de nível): faixa do banco, tique da contagem e efeito de cada resposta. uso: python3 gera_som.py"""
import json
D, P = 85.2, 2.8
Q = [3.68,9.6,15.76,24.88,31.12,37.96,46.48,53.4,59.92,67.34]; CT = [5.94,12.13,18.73,27.51,34.02,40.74,49.82,56.17,63.41,71.82]
E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
e('gota', [round(.2+.07*i, 2) for i in range(10)], .5, f=420); e('batida', 2.9, 1, f=50); e('sino', 2.95, .9, nota=[72,76,79])
for i, (q, c) in enumerate(zip(Q, CT)):
    e('passagem', q, 1); e('gota', q+.1, .7, f=360)
    for k in range(3): e('gota', round(c+k*P/3, 3), 1.5, f=700+90*k); e('batida', round(c+k*P/3, 3), .55, f=62); e('gota', round(c+(k+.5)*P/3, 3), .7, f=520)
    e('subida', c+P-.8, .6, ate=c+P-.03); e('batida', c+P, 1, f=48); e('sino', c+P+.02, 1.2, nota=[72,76,79,84] if i % 2 else [72,77,81,84]); e('brilho', c+P+.05, .7, d=.7)
e('gota', [22.55,44.4,76.7], .9, f=300); e('estalo', [78.0,79.0,80.1], .8); e('brilho', 78.05, .9, d=2.4); e('sino', 81.6, 1, nota=[65,69,72]); e('sino', 82.3, 1, nota=[72,77,81])
for n, i in enumerate([0, 4, 7]):  # troca de nível: cada um mais grave e mais forte
    e('carimbo', Q[i]+.3, .9+.25*n); e('batida', Q[i]+.32, 1+.2*n, f=52-6*n); e('subida', Q[i]-.5, .5+.2*n, ate=Q[i]+.28); e('sino', Q[i]+.34, .8, nota=[[72,76,79],[69,72,76],[57,60,64]][n])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0,1],[81.3,1],[81.9,1.5],[D,1.5]], ambiente=dict(fogo=[[0,.3],[81,.3],[81.6,.9],[84.6,.9],[D,0]]), efeitos=E, faixa=dict(arquivo='../../../banco-musicas/05-silhueta.m4a', inicio=32)), open('som.json','w'), indent=1)
