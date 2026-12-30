#!/usr/bin/env python3
"""Som de "Quatro vezes": tenso e baixo até a prisão, quase silêncio em "nenhuma explicação", e a música abre quando a luz entra."""
import json
D = 71; E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
e('passagem', [2.1, 4.0, 6.9, 9.15, 10.7, 12.2, 15.5, 18.1, 20.9, 27.0, 28.45, 30.0, 32.7, 35.0, 37.2, 38.7, 41.4, 57.5, 59.3], .5, d=.35)
e('batida', [2.96, 12.24, 18.5], .8, f=44); e('gota', [round(7 + .27 * i, 2) for i in range(8)], .3, f=700)    # chuva na janela
e('rolar', 16.6, .8, ate=18.0, cresce=0); e('batida', 16.65, .9, f=40)                                        # trovão
e('subida', 23.4, .7, ate=24.9); e('pedra', 25.0, 1.1); e('batida', 28.9, .7, f=50); e('pedra', 31.12, .6)      # poço; vendido; preso
e('pedra', 36.3, 1); e('estalo', [37.35, 37.75, 38.15], .3)                                                  # porta; riscos na parede
e('batida', [45.0, 46.4, 47.8], .7, f=42); e('brilho', 49.3, .6, d=2.2)                                       # coração no escuro; luz
for k, n in enumerate((65, 69, 72, 77)): e('sino', round(52.12 + .42 * k, 2), .9, nota=n)                      # quatro vezes
e('sino', 54.6, .8, nota=[65, 72, 77]); e('brilho', 63.6, .5, d=2.4); e('sino', 68.4, .9, nota=[65, 72, 77])
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0, 1.1], [16, 1.2], [25, 1.2], [37, 1.1], [43, .9], [45.2, .3], [48.8, .3], [51, 1.2], [56.5, 1.25], [62, 1.2], [65.8, 1.4], [66.6, 1.8], [D, 1.8]], volume_efeitos=.6,
  ambiente=dict(vento=[[0, .3], [15.4, .4], [15.8, 1], [20.5, 1], [23, .7], [30, .5], [31, .1], [45, .1], [47, .5], [49, .1], [D, 0]], fogo=[[37, 0], [38.7, .5], [45, .5], [45.5, 0], [D, 0]]), efeitos=E, faixa=dict(arquivo='../../../banco-musicas/05-silhueta.m4a', inicio=322)), open('som.json', 'w'), indent=1)
