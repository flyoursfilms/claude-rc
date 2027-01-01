#!/usr/bin/env python3
"""Som de "O ano muda. E você?" (Fé na Mesa, especial 2027): música de esperança baixa, efeito em cada objeto que se mexe. uso: python3 gera_som.py"""
import json
D = 57.4; E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
def folha(t, g=.9): e('passagem', t, g, d=.5); e('estalo', round(t + .08, 2), .3 * g)
def fogo(t, g=.8): e('batida', t, g, f=44); e('estalo', [round(t + .12 + .07 * k, 2) for k in range(5)], .3 * g); e('brilho', round(t + .05, 2), .45 * g, d=.9)
def passos(a, b, d=.35, g=.45): e('batida', [round(a + d * k, 2) for k in range(int((b - a) / d) + 1)], g, f=78)
e('passagem', [1.24, 8.0, 15.2, 16.3, 17.3, 19.5, 23.2, 30.3, 31.5, 41.6, 44.7], .45, d=.35)
fogo(.05, .5); folha(.35, 1.1); e('gota', [1.95, 2.25], .6, f=340)                                     # 2026 cai; "não"
e('estalo', [2.95, 3.1, 3.25], .45); e('sino', [3.36, 3.7], .8, nota=[60, 67, 72])                       # relógio: meia-noite
fogo(3.96, .8); fogo(4.22, .9); fogo(4.44, .7); fogo(4.64, .7)                                          # fogos
e('batida', 5.16, .8, f=60); e('brilho', 5.2, .5, d=.9)                                                 # abraço
e('estalo', [round(5.9 + .07 * k, 2) for k in range(12)], .25)                                          # escreve promessas
e('passagem', 7.35, .7, d=.4); e('gota', 7.62, .7, f=420)                                               # acorda
for t in (9.68, 10.02, 10.38): folha(t, .8)
e('gota', [10.45, 10.65], .5, f=340); e('estalo', [12.04, 12.12, 12.2], .5); e('batida', 12.28, .8, f=58)  # número vira
e('passagem', 12.9, .9, d=.6); e('gota', 13.42, .8, f=560); e('brilho', 13.4, .5, d=.9)                 # Bíblia abre; filho aparece
e('sino', [round(14.3 + .09 * k, 2) for k in range(7)], .28, nota=91); e('estalo', [14.34, 14.5, 14.63, 14.8, 14.95], .35)   # moedas
e('gota', [16.45, 16.7, 16.95], .5, f=210)                                                              # porco
e('estalo', [17.5, 18.0, 18.5], .4); e('batida', [18.82, 18.94], .8, f=62)                              # X
e('passagem', 19.9, .6, d=.6); e('passagem', 21.1, 1, d=.9); e('brilho', 23.5, .7, d=1.2); e('sino', 23.85, .4, nota=77)   # marca-texto; pergaminho; luz na casa
e('subida', 24.35, .6, ate=24.9); e('passagem', 24.9, .8, d=.4); e('batida', 25.28, 1, f=50); e('sino', 25.3, .5, nota=[65, 72])
for k in range(4): folha(round(25.96 + .23 * k, 2), .6)
e('passagem', 27.1, .5, d=.3); e('batida', 27.45, .5, f=80); e('gota', 28.45, .5, f=330)                # data não pesa
e('subida', 28.7, .7, ate=29.24); e('batida', 29.27, 1.4, f=42); e('sino', 29.35, .9, nota=[65, 69, 72, 77]); e('passagem', 29.3, .8, d=.5)   # decisão
e('batida', 30.42, .5, f=70); e('brilho', 30.7, .6, d=1.1); passos(31.55, 32.9, .39, .3); passos(33.0, 33.8, .2, .6)   # porta; filho anda; pai corre
e('batida', 34.05, .9, f=52); e('brilho', 34.05, .9, d=1.4); e('sino', 34.1, .7, nota=[65, 72, 77])     # abraço do pai
e('batida', [35.34, 35.44], .7, f=62); folha(35.68); folha(36.88); folha(37.8, 1.1); e('sino', 38.2, .6, nota=[65, 72])   # seg, fev, 2028 caem; hoje
e('passagem', 39.25, .7, d=.5); e('gota', 39.85, .8, f=640)                                             # círculo
e('passagem', 40.28, .8, d=.4); e('batida', 40.72, .9, f=54); e('brilho', 40.75, .6, d=1); passos(41.7, 43.0, .35, .35); e('brilho', 41.7, .5, d=1.3)
e('passagem', 43.2, .8, d=.5); e('batida', 43.56, .6, f=64); e('passagem', 44.75, .7, d=.5); e('gota', [45.3, 45.47, 45.64, 45.81], .7, f=620)   # guia; 4 semanas
e('passagem', 46.45, .7, d=.4); e('gota', 46.7, .8, f=560)
e('subida', 47.1, .6, ate=47.55); e('gota', [47.6, 47.75, 47.9, 48.05], .7, f=480)
for t, g in ((47.52, .8), (47.87, .9), (48.22, .7), (48.47, .8), (48.72, .8)): fogo(t, g)
e('sino', 48.1, .8, nota=[65, 69, 72, 77]); e('passagem', 49.8, .4, d=.4); e('brilho', 50.2, .8, d=1.4); e('sino', 50.3, .5, nota=[69, 77])   # sorriso
e('passagem', 51.35, .8, d=.4); e('batida', 51.62, .5, f=72); e('estalo', [round(52.2 + .08 * k, 2) for k in range(10)], .25); e('gota', 52.95, .9, f=600)
e('sino', 54.85, .9, nota=[65, 72, 77])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)],
  volume_musica=[[0, 1.1], [1.2, .9], [2.8, 1.1], [6.7, 1.0], [12.6, 1], [14.2, .8], [18.7, .8], [21, 1], [24.7, 1], [25.2, 1.25], [26.8, 1], [28.6, .8], [29.3, 1.3], [33.8, 1.2], [34.1, 1.4], [34.6, 1], [47.3, 1.1], [47.6, 1.35], [49.1, 1.2], [53.2, 1.2], [54.6, 1.7], [D, 1.7]], volume_efeitos=.6,
  ambiente=dict(fogo=[[0, .4], [12, .35], [14, .4], [47, .3], [54, .4], [D, 0]]), efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/03-tempestade.m4a', inicio=6)), open('som.json', 'w'), indent=1)
