#!/usr/bin/env python3
"""Som de "Ainda estava longe": música em crescendo, silêncio antes do "correu", efeitos discretos. uso: python3 gera_som.py"""
import json
D = 51; E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
cortes = [3.35, 6.7, 9.25, 10.98, 12.2, 14.2, 18.0, 20.12, 21.45, 22.75, 25.38, 27.05, 29.15, 31.78, 32.4, 34.5, 36.68, 39.12, 42.02]
e('passagem', cortes, .55, d=.35)
e('batida', [9.8], .8, f=46); e('gota', [round(12.25 + .16 * i, 2) for i in range(12)], .5, f=900)          # vergonha; relógio
e('passagem', [round(14.4 + .36 * i, 2) for i in range(10)], .8, d=.25)                                     # folhas do calendário
e('sino', [round(20.2 + .11 * i, 2) for i in range(9)], .4, nota=96); e('batida', 21.6, .6, f=44)           # moedas; perdeu tudo
e('passagem', 25.95, 1.1, d=.8)                                                                           # página da Bíblia
e('subida', 29.6, .8, ate=30.88); e('batida', 30.95, 1.2, f=48)                                            # correu
e('batida', [round(31.0 + .29 * i, 2) for i in range(9)], .5, f=70)                                         # passos
e('batida', 34.62, .9, f=50); e('brilho', 34.7, .6, d=1.6); e('pedra', 37.95, .7)                             # abraço; peso no chão
e('brilho', 39.6, .7, d=2.2); e('sino', 42.1, .8, nota=[65, 69, 72]); e('sino', 48.5, .9, nota=[65, 72, 77])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0, 1.5], [2.9, 1.5], [3.3, 1.1], [29, 1.15], [30.3, .35], [30.9, .5], [31.3, 1.5], [36.5, 1.35], [42.6, 1.4], [43.6, 2.1], [D, 2.1]], volume_efeitos=.6,
  ambiente=dict(grilos=[[0, 1], [6.5, 1], [7, 0], [D, 0]], vento=[[0, .5], [18, .3], [27, .9], [31, .6], [36, .3], [42, .5], [48, .2], [D, 0]]), efeitos=E, faixa=dict(arquivo='../../../banco-musicas/05-silhueta.m4a', inicio=150)), open('som.json', 'w'), indent=1)
