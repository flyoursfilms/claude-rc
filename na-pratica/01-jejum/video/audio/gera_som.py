#!/usr/bin/env python3
"""Som de "o jejum" (Na Prática 1): música calma e baixa, efeito em cada objeto que se mexe. uso: python3 gera_som.py"""
import json
D = 68; E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
e('passagem', [7.82, 15.2, 19.82, 25.64, 32.88, 36.52, 42.58, 48.2, 50, 55.2], .5, d=.35)
e('passagem', 1.5, .9, d=.6); e('batida', 1.95, .7, f=44); e('estalo', 4.15, .5)                              # vela apaga; cartão "Tu"
e('passagem', [5.0, 11.3, 12.6, 44.75], 1, d=.9); e('brilho', 11.45, .6, d=1.4)                                # pergaminho; luz
e('sino', [15.6, 15.95], .5, nota=88); e('estalo', [17.15, 17.45, 17.8, 18.1], .5); e('pedra', 18.45, 1.2); e('batida', 18.46, 1, f=46)   # talheres; trinca; quebra
for k in range(3): e('batida', round(22.68 + .22 * k, 2), .8, f=58 + 8 * k); e('gota', round(22.7 + .22 * k, 2), .6, f=420 + 90 * k)
e('batida', [23.72, 29.84, 41.24], .9, f=55); e('estalo', 24.85, .6); e('brilho', 24.9, .9, d=1.5); e('sino', 25.5, .8, nota=[65, 72, 77])  # fichas; emenda de ouro
e('sino', [26.0], .4, nota=90); e('passagem', 27.2, .8, d=.4); e('sino', 27.72, .4, nota=88); e('passagem', 28.25, .7, d=.4)
e('passagem', 30.65, 1, d=.7); e('batida', 31.85, .6, f=60); e('passagem', 32.0, .9, d=.6)                      # prato sai; Bíblia; página
e('gota', [round(33.2 + .35 * k, 2) for k in range(7)], .5, f=950); e('batida', 35.72, 1, f=42)                 # celular; apaga
e('estalo', [round(36.98 + .075 * k, 3) for k in range(9)], .3); e('gota', [38.3, 38.55, 38.9, 39.4], 1, f=520)  # apagando o post; água
e('pedra', 41.7, .7); e('estalo', [41.72, 41.85, 42.0], .5); e('passagem', 43.6, .8, d=.7); e('batida', 44.33, .6, f=62)   # pão
e('gota', 48.8, .8, f=700); e('passagem', 49.25, .7, d=.6); e('gota', [50.6, 51.76, 52.7], .8, f=480); e('sino', 53.6, .5, nota=72)
e('subida', 57.0, .6, ate=57.75); e('brilho', 57.8, 1, d=2.2); e('sino', 58.2, .8, nota=[65, 69, 72, 77])
for k in range(3): e('gota', round(59.1 + .17 * k, 2), .7, f=520 + 110 * k)
e('estalo', 59.02, .4); e('sino', 64.8, .9, nota=[65, 72, 77])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0, 1.05], [1.5, 1.05], [2, .7], [5, 1], [17.5, .95], [18.4, .4], [19.6, .5], [21.5, 1.1], [35.5, 1.1], [35.8, .6], [37.5, 1], [55, .8], [57.6, .9], [58.4, 1.25], [63.2, 1.25], [64.3, 1.7], [D, 1.7]], volume_efeitos=.6,
  ambiente=dict(fogo=[[0, .5], [1.6, .4], [2, .05], [5, .4], [18.4, .2], [21.6, .5], [64, .4], [D, 0]]), efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/01-solace.m4a', inicio=62)), open('som.json', 'w'), indent=1)
