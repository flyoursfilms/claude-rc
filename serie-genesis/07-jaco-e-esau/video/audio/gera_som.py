#!/usr/bin/env python3
"""som.json do bloco 2, episódio 3 (Jacó e Esaú). uso: python3 gera_som.py"""
import json
D = 86
def faixa(*L):
    P = [[0, 0]]
    for a, b, n in L: P += [[max(a-.15, .01), 0], [a+.15, n], [b-.15, n*.9], [b+.15, 0]]
    return P + [[D, 0]]
amb = dict(fogo=faixa((20.9,28,.6),(37,48.3,.4),(72.4,77.5,.6),(82.6,85.6,.95)), vento=faixa((48.6,54.1,.7),(63.2,67.8,.5)), grilos=faixa((.1,3.8,.5),(10.4,17.4,.4),(54.3,63,.5),(77.8,82.3,.4)))
E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
def sino(t, nota, g=.8): e('sino', t, g, nota=nota)
A, G = [69,72,76], [72,77,81,84]
e('passagem', [3.9,10.3,17.5,23.1,28.1,36.9,41.0,48.4,52.9,60.1,63.1,67.85,72.3,77.6], 1)
e('batida',.06,1.2,f=44); e('subida',.55,.6,ate=2.4); e('batida',2.45,1.3,f=42); sino(2.5,G,1)
e('carimbo',4.2,.6); e('batida',5.58,1.1,f=44); e('batida',5.9,1.3,f=40); sino(5.95,G,1.1); e('gota',6.6,.7,f=380); e('carimbo',8.06,.7); e('batida',8.9,.9,f=52); sino(8.95,[76,81],.8)
e('brilho',11.1,.8,d=1.2); e('gota',[12.3,14.0],.9,f=380); e('gota',16.2,.8,f=300)
e('gota',20.15,.7,f=280); e('estalo',[21.2,21.9,22.4],.9); e('gota',23.65,.7,f=360); e('carimbo',25.15,.6); e('batida',26.15,1.2,f=46); sino(26.6,A,1)
e('gota',28.9,.7,f=320); e('subida',30.4,.6,ate=31.1); e('batida',31.15,1.5,f=38); e('gota',32.2,.7,f=340); e('gota',[33.75,34.45,35.1],.9,f=420); e('carimbo',36.1,.7)
e('gota',38.85,.6,f=260); sino(39.7,A,.8); e('estalo',42.3,.6); e('gota',43.95,.7,f=300); e('batida',45.25,1.3,f=40); e('carimbo',46.1,.7); e('brilho',47.4,1,d=1.3); sino(47.45,G,1.1)
e('batida',49.2,1,f=46); e('batida',50.15,.9,f=50); e('batida',51.75,1.6,f=36)
e('passagem',54.2,.7); e('gota',55.9,.7,f=240); e('subida',57.3,1,ate=59.2); e('brilho',58.1,1,d=1.6); sino(59.3,G,1.1)
e('brilho',60.3,.9,d=1.5); sino(61.8,[65,69,72],1.1); e('batida',62.1,1.3,f=42); sino(62.15,G,1.3)
e('batida',63.2,1,f=46); e('gota',64.4,.8,f=300); e('brilho',65.4,.8,d=1.3); sino(66.9,G,1.1)
e('batida',68.1,1.1,f=46); e('gota',69.1,.8,f=380); e('carimbo',70.95,.7)
e('gota',[73.0,73.3,73.6,73.9,74.2],.6,f=420); e('subida',74.3,.6,ate=74.8); sino(74.9,[65,69,72],.9); e('brilho',74.9,.7,d=1.2); e('gota',75.9,.7,f=420)
e('batida',79.0,.9,f=46); e('pedra',[79.5,80.1],.8); e('batida',81.5,1.4,f=38); sino(81.55,G,1.1); sino(83.7,[65,69,72],1); sino(84.4,[72,77,81],1)
json.dump(dict(dur=D, compasso=2.44, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0,1.2],[82.3,1.2],[83,1.6],[D,1.6]], volume_efeitos=.6, ambiente=amb, efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/03-tempestade.m4a', inicio=40)), open('som.json','w'), indent=1)
