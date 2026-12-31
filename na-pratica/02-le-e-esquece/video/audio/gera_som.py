#!/usr/bin/env python3
"""Som de "Você lê e esquece" (Fé na Mesa 2): música calma e baixa, efeito em cada objeto que se mexe. uso: python3 gera_som.py"""
import json
D = 58.4; E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
e('passagem', [4.48, 11.1, 15.6, 17.3, 19.02, 25.32, 34.42, 38.46, 42.52, 46.28], .5, d=.35)
e('passagem', [.3, .9, 1.5], .8, d=.8); e('gota', [round(.1 + .17 * k, 2) for k in range(11)], .25, f=900); e('brilho', .5, .35, d=1.4)   # palavras voando
e('passagem', 2.7, .9, d=.6); e('batida', 3.38, .8, f=58); e('gota', 4.9, .9, f=420)                                                  # página, cartão, "?"
e('passagem', [5.95, 36.65], 1, d=.9); e('gota', [7.6, 7.85, 8.1, 8.35], .5, f=600); e('batida', 9.08, 1.1, f=46)                      # pergaminho; ouvir; Bíblia fecha
e('passagem', 9.4, .8, d=.5); e('sino', 9.9, .5, nota=84); e('passagem', 11.45, 1, d=.7); e('passagem', 12.1, .6, d=.8); e('estalo', [12.5, 12.8], .25)   # espelho; vai-se; névoa; dedo
for k in range(3): e('batida', round(14.06 + .22 * k, 2), .8, f=58 + 8 * k); e('gota', round(14.95 + .15 * k, 2), .6, f=480 + 90 * k)
e('batida', [15.96, 20.48, 28.64], .9, f=55); e('brilho', 16.5, .4, d=.7); e('passagem', [17.65, 18.65], .5, d=.5); e('gota', [17.45, 18.6], .7, f=640)   # fichas; marca-texto; 1x 2x
e('gota', [19.05, 19.3, 19.55, 19.8], .6, f=520); e('passagem', 21.3, .9, d=.6); e('batida', 21.6, .9, f=50); e('gota', 22.1, .9, f=380)
e('gota', [23.7, 24.6], .7, f=820); e('gota', [24.25, 25.18], .5, f=560); e('sino', 25.42, .35, nota=88); e('batida', 26.14, 1, f=42); e('estalo', 26.14, .5)   # conversa; gravando; travou
e('passagem', 27.05, .9, d=.6); e('brilho', 27.4, .6, d=1); e('batida', 29.62, 1.1, f=50)                                                # abre de novo; HOJE
e('estalo', [round(30.72 + .075 * k, 3) for k in range(9)], .25); e('passagem', 31.7, .8, d=.35); e('sino', [31.98, 32.08], .4, nota=86)     # digita; envia
e('batida', 33.14, .6, f=62); e('pedra', 33.48, .7); e('estalo', [33.5, 33.63, 33.78], .5)                                             # pão
e('subida', 34.5, .5, ate=35.4); e('brilho', 35.0, .8, d=1.5); e('sino', 35.6, .8, nota=[65, 72, 77])                                   # o rosto volta
e('passagem', 40.7, .7, d=.6); e('batida', 41.08, .5, f=70); e('batida', 41.98, 1.1, f=48); e('sino', 42.02, .8, nota=[65, 69, 72, 77]); e('passagem', 43.4, 1, d=.6)   # rolinho; coração fecha; marcador voa
e('passagem', [44.4, 45.5], .8, d=.6); e('passagem', [46.7, 47.6, 47.95], .4, d=.4); e('brilho', 47.5, .5, d=1); e('batida', 48.98, .6, f=60); e('gota', 48.8, .8, f=560)
for k in range(3): e('gota', round(49.8 + .17 * k, 2), .7, f=520 + 110 * k)
e('estalo', 49.7, .4); e('sino', 55.7, .9, nota=[65, 72, 77])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0, 1.1], [1.9, 1.1], [2.2, .7], [5.6, 1], [11.0, 1], [12.4, .7], [13.6, 1.1], [26.0, 1.05], [26.15, .45], [26.8, 1], [34.4, 1], [35.4, 1.3], [36.6, 1], [41.9, 1.25], [44, 1], [53.4, 1.2], [55.2, 1.7], [D, 1.7]], volume_efeitos=.6,
  ambiente=dict(fogo=[[0, .45], [9, .35], [12, .15], [14, .4], [55, .4], [D, 0]]), efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/02-jardim.m4a', inicio=8)), open('som.json', 'w'), indent=1)
