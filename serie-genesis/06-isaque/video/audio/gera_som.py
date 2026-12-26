#!/usr/bin/env python3
"""Escreve o som.json do bloco 2, episódio 2 (Isaque): faixa do banco, ambiência e efeitos nas palavras. uso: python3 gera_som.py"""
import json
D, C = 84.5, 2.44
def faixa(*L):
    P = [[0, 0]]
    for a, b, n in L: P += [[max(a-.15, .01), 0], [a+.15, n], [b-.15, n*.9], [b+.15, 0]]
    return P + [[D, 0]]
amb = dict(fogo=faixa((67.6,74.9,.6),(77.9,80.8,.7),(81.1,84.1,.95)), vento=faixa((24.8,31.7,.5),(34.8,39.4,.8),(50.1,62.8,.6)), grilos=faixa((.1,4.6,.5),(11.3,19.9,.5),(63,67.3,.4)))
E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
def sino(t, nota, g=.8): e('sino', t, g, nota=nota)
A3, G4 = [69,72,76], [72,77,81,84]
e('passagem', [4.7,11.2,18.1,24.7,27.6,31.9,34.7,39.5,45.4,50.0,56.0,60.0,62.9,67.5,75.0,77.8], 1)
e('batida',.06,1.2,f=44); e('carimbo',.1,.7); e('gota',[round(2.65+.12*i,2) for i in range(9)],.35,f=300); e('batida',3.65,1,f=48); e('gota',3.62,.6,f=380)
e('carimbo',5.0,.6); e('subida',5.9,.7,ate=6.4); e('batida',6.42,1.1,f=44); e('batida',7.12,1.3,f=40); sino(7.15,[72,76,79,84],1.1); e('gota',7.9,.7,f=380); e('carimbo',9.14,.7); e('batida',10.0,.9,f=52); sino(10.05,[76,81],.8)
e('brilho',11.95,.8,d=1.2); e('batida',12.1,1,f=46); e('gota',[14.05,15.1],.8,f=360); e('batida',16.42,1.4,f=40); sino(16.45,G4,1.2); sino(17.3,[72,76],.8)
e('carimbo',19.1,.7); sino(20.5,A3,.8); e('estalo',21.38,1.2); e('pedra',21.4,.7); e('gota',21.65,.6,f=300); e('gota',[23.2,23.52],.8,f=360); e('gota',23.84,.9,f=460)
e('gota',26.3,.7,f=300); e('batida',27.02,1.2,f=44); sino(27.05,A3,1); e('carimbo',30.1,.6); e('gota',31.3,.9,f=440)
e('brilho',32.7,.8,d=1.3); e('batida',33.47,1,f=48); e('batida',33.8,1.4,f=40); sino(33.85,G4,1.3)
e('pedra',[35.0,35.3,35.65],.9); e('gota',36.3,.6,f=280); e('estalo',[37.15,37.3,37.45],.6); e('subida',38.0,1,ate=38.75); e('batida',38.8,1.2,f=38)
e('brilho',40.2,.9,d=1.4); e('batida',[41.42,42.08],1.2,f=42); e('batida',43.0,1.6,f=38); sino(43.02,G4,1.3); e('estalo',43.42,.8)
e('gota',45.9,.7,f=420); e('estalo',[46.65,47.2,47.6],.6); sino(46.8,A3,1); e('batida',48.72,1.3,f=42); sino(48.75,G4,1.1); e('gota',49.2,.7,f=360)
e('batida',50.37,1.1,f=46); e('gota',[51.65,53.15,54.7],.8,f=360); e('subida',55.2,.7,ate=55.65); e('gota',55.68,.9,f=440)
e('carimbo',56.9,.5); e('batida',57.88,1.5,f=38); sino(57.9,[65,69,72],1.2); e('pedra',59.4,.8); e('batida',61.32,1.4,f=38); sino(61.35,[65,69,72,77],1.2); e('gota',62.0,.6,f=300)
e('carimbo',64.1,.6); e('batida',65.52,1.2,f=42); sino(65.55,A3,1); e('brilho',65.6,.8,d=1.2); sino(66.5,G4,1.2)
e('gota',[68.55,68.79,69.03,69.27,69.51],.6,f=420); e('subida',69.8,.6,ate=70.3); sino(70.4,[65,69,72],.9); e('brilho',70.4,.7,d=1.2); e('gota',[71.5,72.2],.7,f=420)
e('batida',76.62,1.1,f=46); sino(76.65,A3,1); e('carimbo',78.05,.8); e('gota',79.0,.8,f=440); e('batida',80.07,1.3,f=42); sino(80.1,G4,1.1); sino(82.2,[65,69,72],1); sino(82.9,[72,77,81],1)
json.dump(dict(dur=D, compasso=C, musica=[dict(t=0, acordes=['Am'], brilho=.3, vol=.5)], volume_musica=[[0,1.2],[80.9,1.2],[81.5,1.6],[D,1.6]], volume_efeitos=.6, ambiente=amb, efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/02-jardim.m4a', inicio=60)), open('som.json','w'), indent=1)
