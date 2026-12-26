#!/usr/bin/env python3
"""Escreve o som.json do bloco 2, episódio 1 (Abraão): faixa do banco, ambiência e efeitos nas palavras. uso: python3 gera_som.py"""
import json
D, C = 84.0, 2.44
def faixa(*L):
    P = [[0, 0]]
    for a, b, n in L: P += [[max(a-.15, .01), 0], [a+.15, n], [b-.15, n*.9], [b+.15, 0]]
    return P + [[D, 0]]
amb = dict(fogo=faixa((14,17.4,.8),(68,74.9,.6),(80.6,83.6,.95)), vento=faixa((0.1,5,.5),(21.3,26.4,.6),(33.2,38.4,.35),(77.9,80.3,.6)), grilos=faixa((11.5,13.8,.5),(33.2,38.4,.6),(46.5,51.6,.5),(55,58.2,.4)))
E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
def sino(t, nota, g=.8): e('sino', t, g, nota=nota)
e('passagem', [5.2,11.4,14.0,17.6,21.2,26.6,29.1,33.1,38.6,46.4,51.8,54.9,58.4,64.6,68.0,75.0,77.8], 1)
e('batida',.08,1.1,f=44); e('carimbo',.1,.7); e('gota',[2.4,2.9,3.4],.5,f=300); e('batida',4.0,1,f=48); e('gota',3.98,.8,f=420)
e('gota',[5.4,5.53,5.66,5.79],.6,f=420); e('subida',6.6,.7,ate=7.2); e('batida',7.22,1.4,f=40); sino(7.25,[72,76,79,84],1.2); e('carimbo',7.9,.8); e('gota',8.6,.7,f=380); e('carimbo',9.4,.7); e('batida',10.1,.9,f=52); sino(10.15,[76,81],.8)
e('carimbo',12.7,.8); sino(12.75,[69,72,76],.9); e('pedra',[14.15,14.45,14.75],.6); e('carimbo',15.2,.7); e('gota',16.3,.6,f=300)
e('brilho',18.1,.8,d=1.2); e('batida',19.72,1.4,f=40); sino(19.75,[72,77,81,84],1.2); e('gota',20.3,.6,f=360)
e('gota',21.25,.8,f=420); e('carimbo',22.6,.7); e('gota',24.6,.8,f=300); e('subida',24.9,.7,ate=25.6); sino(25.62,[72,76,79,84],1.1)
e('carimbo',27.0,.7); e('gota',[round(27.9+.1*i,2) for i in range(11)],.35,f=560); sino(28.15,[72,77,81],1); e('batida',29.25,.9,f=50); e('batida',32.0,.8,f=46)
e('gota',[round(33.3+.1*i,2) for i in range(9)],.4,f=260); e('brilho',36.35,.9,d=1.6); e('gota',[round(36.4+.12*i,2) for i in range(10)],.3,f=700); e('batida',37.82,1.2,f=44); sino(37.85,[72,76,79,84],1.2)
e('gota',[round(38.8+.25*i,2) for i in range(5)],.5,f=600); e('passagem',40.3,.7); e('carimbo',41.9,.7); sino(42.65,[72,76],.7); e('estalo',[43.95,44.2],1); e('pedra',43.97,.9); e('batida',45.0,1,f=46)
e('gota',[round(46.55+.09*i,2) for i in range(10)],.3,f=240); e('carimbo',48.2,.7); e('estalo',48.7,.8); e('subida',48.5,.8,ate=49.3); e('batida',49.3,1.5,f=40); sino(49.32,[72,77,81,84],1.3); e('brilho',49.4,.8,d=1); e('gota',50.2,.6,f=360)
e('carimbo',52.9,.6); e('gota',[54.0,54.25,54.5],.8,f=480); e('brilho',55.1,.8,d=1.3); e('batida',56.2,1,f=48); sino(57.2,[69,72,76],.9)
e('gota',[round(58.5+.12*i,2) for i in range(12)],.3,f=300); e('subida',60.3,.7,ate=61.35); e('batida',61.38,1.3,f=42); sino(61.4,[72,77,81,84],1.3); e('brilho',61.45,.8,d=1.2); e('gota',[63.9,64.05,64.2],.8,f=520); sino(63.95,[76,79,84],1)
e('carimbo',64.9,.6); e('batida',67.2,.9,f=50); sino(67.3,[72,76,79],.9)
e('subida',69.4,.6,ate=69.95); sino(70.35,[65,69,72],.9); e('brilho',70.0,.7,d=1.2); e('gota',[72.0,72.6],.7,f=420)
e('carimbo',75.3,.7); e('batida',76.3,1,f=46); sino(76.32,[72,76,79],.9); e('gota',[78.0,78.5],.4,f=180); e('gota',79.0,.7,f=360); e('batida',79.8,1.3,f=42); sino(79.82,[72,77,81,84],1.2)
sino(81.8,[65,69,72],1); sino(82.5,[72,77,81],1)
json.dump(dict(dur=D, compasso=C, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0,1.55],[80.4,1.55],[81,2.1],[D,2.1]], volume_efeitos=.6, ambiente=amb, efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/04-reverie.m4a', inicio=0)), open('som.json','w'), indent=1)
