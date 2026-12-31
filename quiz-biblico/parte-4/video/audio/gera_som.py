#!/usr/bin/env python3
"""Escreve o som.json do quiz, parte 4 (tempos vêm do ../tempos.json): faixa do banco, tique da contagem e efeito de cada resposta. uso: python3 gera_som.py"""
import json
T = json.load(open('../tempos.json')); D, P, Q, CT = T['dur'], T['P'], T['Q'], T['C']; F = T['fala']
E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
e('gota', [round(.2+.07*i, 2) for i in range(10)], .5, f=420); e('batida', 5.2, 1, f=50); e('sino', 5.25, .9, nota=[72,76,79])
for i, (q, c) in enumerate(zip(Q, CT)):
    e('passagem', q, 1); e('gota', q+.1, .7, f=360)
    for k in range(3): e('gota', round(c+k*P/3, 3), 1.5, f=700+90*k); e('batida', round(c+k*P/3, 3), .55, f=62); e('gota', round(c+(k+.5)*P/3, 3), .7, f=520)
    e('subida', c+P-.8, .6, ate=c+P-.03); e('batida', c+P, 1, f=48); e('sino', c+P+.02, 1.2, nota=[72,76,79,84] if i % 2 else [72,77,81,84]); e('brilho', c+P+.05, .7, d=.7)
e('gota', [T['como'], T['manda'], T['guia']], .9, f=300); e('estalo', [T['quantas']+.1, T['quantas']+1.1], .8); e('brilho', T['quantas']+.15, .9, d=1.6); e('sino', F+.2, 1, nota=[65,69,72]); e('sino', F+.9, 1, nota=[72,77,81])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0,1.05],[F,1.05],[F+.5,1.5],[D,1.5]], volume_efeitos=.6, ambiente=dict(fogo=[[0,.3],[F-.3,.3],[F+.3,.9],[D-.6,.9],[D,0]]), efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/02-jardim.m4a', inicio=20)), open('som.json','w'), indent=1)
