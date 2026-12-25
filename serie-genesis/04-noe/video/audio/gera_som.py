#!/usr/bin/env python3
"""Escreve o som.json do episódio 4 (Noé): faixa do banco, ambiência e efeitos nas palavras. uso: python3 gera_som.py"""
import json
D, C = 82.6, 2.44
musica = [dict(t=0, acordes=['Am'], brilho=.3, vol=.5)]  # o violão sai; quem toca é a faixa do banco
def faixa(*L):
    P = [[0, 0]]
    for a, b, n in L: P += [[max(a-.15, .01), 0], [a+.15, n], [b-.15, n*.9], [b+.15, 0]]
    return P + [[D, 0]]
amb = dict(fogo=faixa((9,11.2,.8),(79.1,82.2,.95)), mar=faixa((0.1,3.2,.3),(20.8,25.4,.6),(43.4,48,.8),(64.8,68,.9)),
           vento=faixa((0.1,3.2,.6),(20.8,25.4,.4),(43.4,48,.7),(64.8,68,.8),(71.3,73.4,.5)), grilos=faixa((13.3,15.5,.5),(75.7,78.8,.6)))
E = []
def e(tipo, t, g=1, **k): E.append(dict(tipo=tipo, t=t, g=g, **k))
def sino(t, nota, g=.8): e('sino', t, g, nota=nota)
e('passagem', [3.3,8.75,13.25,15.65,20.65,25.55,31.6,33.65,38.65,43.25,48.15,55.6,58.75,64.65,68.5,71.2,73.55,75.65,78.95], 1)
e('batida',1.52,1.3,f=42); e('pedra',1.54,.9); e('gota',1.7,.8,f=420); e('carimbo',2.4,.7); e('batida',2.65,.8,f=50)
sino(3.9,[72,76,79],.9); e('brilho',4.3,.5,d=.8); e('gota',[5.3,5.44,5.58],.7,f=380); e('carimbo',6.95,.6); e('batida',7.55,1,f=48); e('brilho',7.6,.6,d=.7)
e('batida',[10.2,10.8],.9,f=44); e('estalo',[9.4,9.9],.6); e('batida',11.25,.8,f=46); e('estalo',11.6,1.1)
sino(14.7,[72,77,81,84],1.1); e('brilho',14.75,.7,d=.9); e('gota',13.55,.7,f=360)
e('rolar',15.75,.4,ate=16.6,cresce=.2); e('gota',[17.7,17.9,18.05],.8,f=420); e('gota',[18.7,19.0,19.3],.8,f=300); e('batida',19.8,.9,f=52); sino(19.82,[76,81],.8)
e('gota',20.8,.8,f=420); e('carimbo',21.65,.8); e('subida',23.3,.6,ate=23.95); e('batida',23.97,1,f=46); sino(24.0,[72,76,79,84],1.1)
e('carimbo',25.75,.7); e('gota',27.15,.7,f=380); e('gota',[round(28.9+.13*i,2) for i in range(14)],.35,f=190); e('carimbo',30.2,.8); sino(30.25,[72,77,81],.9)
e('gota',[31.65,31.9,32.1],.7,f=170); e('gota',[33.9,34.95,35.7,35.95,36.2,36.55,36.8,37.05],.5,f=300); sino(37.65,[72,76,79],.9)
e('subida',39.0,.8,ate=40.9); e('batida',41.05,1.4,f=40); e('pedra',41.07,1); sino(41.9,[72,77,81,84],1.2); e('brilho',41.95,.7,d=.9)
e('estalo',[43.55,44.6],.9); e('gota',[round(43.45+.14*i,2) for i in range(10)],.3,f=600); e('carimbo',45.65,.7); e('gota',[round(45.8+.32*i,2) for i in range(6)],.5,f=420); e('batida',47.65,1,f=48)
e('subida',49.6,.7,ate=50.5); sino(50.55,[69,72,76],1.1); e('brilho',50.6,.8,d=1.4); e('gota',52.65,.6,f=300); e('carimbo',53.15,.7); e('gota',[54.3,54.6,54.9],.5,f=600); e('batida',55.05,1,f=46)
e('brilho',55.8,.8,d=1); sino(57.05,[72,77],.8); e('batida',59.0,.9,f=50); e('subida',60.7,.7,ate=62.3); sino(62.35,[72,76,79],.9); e('subida',62.6,.6,ate=63.35); e('batida',63.42,1.3,f=42); sino(63.45,[72,77,81,84],1.3); e('brilho',63.5,.8,d=1)
e('estalo',65.7,1); e('gota',66.65,.6,f=300); sino(67.95,[65,69,72],1); e('rolar',70.35,.4,ate=71.0,cresce=.2); sino(71.0,[72,76,79,84],1)
e('passagem',71.6,1,d=1); sino(72.6,[76,81],.8); e('carimbo',73.7,.8); e('gota',74.35,.8,f=420); e('batida',74.95,1,f=46); sino(75.0,[72,76,79],.9)
e('gota',[76.8,77.3,77.8,78.3],.45,f=180); e('gota',78.35,.8,f=420); sino(80.3,[65,69,72],1); sino(81.0,[72,77,81],1)
json.dump(dict(dur=D, compasso=C, musica=musica, volume_musica=[[0,1],[78.8,1],[79.4,1.5],[D,1.5]], ambiente=amb, efeitos=E, faixa=dict(arquivo='../../../../banco-musicas/01-solace.m4a', inicio=0)), open('som.json','w'), indent=1)
