#!/usr/bin/env python3
"""Cinco trilhas para a mesma narração, todas compostas e tocadas por código (sem amostras nem direitos de terceiros).

uso: python3 audio/trilhas.py <1..5> audio/narracao.mp3 saida.wav
1 violão e brasas · 2 beat grave · 3 ukulele alegre · 4 piano e cordas · 5 quiz eletrônico
O compasso (1,716 s) foi escolhido pela fala: as viradas caem em "Sabia que", "surpresa" e "Segue agora".
A voz passa sempre pelo mesmo tratamento, para que só a música mude de um vídeo para o outro.
"""
import json, os, re, subprocess as sp, sys
import numpy as np

QUAL, VOZ, SAIDA = int(sys.argv[1]), sys.argv[2], sys.argv[3]
SR = 44100; D = 25.4; N = int(SR * D); T = np.arange(N) / SR; rng = np.random.default_rng(7)
BAR = 1.716; B = BAR / 4; T0 = 6.08 - 3 * BAR; FIM = T0 + 12.5 * BAR  # último acorde logo depois da última palavra
comp = lambda k, b=0: T0 + k * BAR + b * B

# ---------- ferramentas
def esp(x, f): X = np.fft.rfft(x); return np.fft.irfft(X * f(np.fft.rfftfreq(len(x), 1 / SR)), len(x))
def lp(x, fc): return esp(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** 4))
def hp(x, fc): return esp(x, lambda f: 1 - 1 / np.sqrt(1 + (f / fc) ** 4))
def bp(x, a, b): return esp(x, lambda f: (1 / np.sqrt(1 + (f / b) ** 6)) * (1 - 1 / np.sqrt(1 + (f / a) ** 6)))
def conv(x, h): n = 1 << int(np.ceil(np.log2(len(x) + len(h)))); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]
def rms(x): return np.sqrt((x ** 2).mean() + 1e-15)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(*p): return np.interp(T, [a for a, _ in p], [b for _, b in p])
def q_(d): n = int(d * SR); return n, np.arange(n) / SR
def ru(n): return rng.normal(0, 1, n)
def fecha(x, d=.02): n = min(len(x), int(d * SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x
class Canal:
    def __init__(s): s.x = np.zeros((2, N)); s.r = np.zeros((2, N))
    def por(s, x, t, g=1.0, pan=0.0, eco=0.0):
        i = int(round(t * SR))
        if i < -200 or i >= N: return
        i = max(0, i); x = x[:N - i]; a = (pan + 1) * np.pi / 4
        for k, w in enumerate((np.cos(a), np.sin(a))):
            s.x[k, i:i + len(x)] += x * g * w * 1.3
            if eco: s.r[k, i:i + len(x)] += x * g * eco * w * 1.3
def sala(d, brilho=3200):
    n = int(d * SR); ir = ru(2 * n).reshape(2, -1) * np.exp(-np.arange(n) / SR * 6.2 / d); ir = np.array([lp(q, brilho) for q in ir]); return ir / np.sqrt((ir ** 2).sum(1))[:, None]
memo = {}
def guarda(f):
    def g(*a, **k):
        c = (f.__name__, a, tuple(sorted(k.items())))
        if c not in memo: memo[c] = f(*a, **k)
        return memo[c]
    return g

# ---------- instrumentos
@guarda
def corda(m, br=.4, dur=3.0, abaf=.7):
    f = hz(m); n = int(SR / f - .5); b = lp(rng.uniform(-1, 1, n + 1), 900 + 3200 * br); b /= np.abs(b).max(); M = int(dur * SR); y = np.zeros(M + n + 2); y[:n + 1] = b; g = .9965 if m > 55 else .998; i = n + 1
    while i < M: e = min(i + n - 1, M); y[i:e] = g * .5 * (y[i - n - 1:e - n - 1] + y[i - n:e - n]); i = e
    t = np.arange(M) / SR; y = y[:M] * np.exp(-t * abaf) + .18 * np.sin(2 * np.pi * f * t) * np.exp(-t * 3); return fecha(y / np.abs(y).max(), .05)
@guarda
def piano(m, forca=.6, dur=4.0):
    n, t = q_(dur); f = hz(m); y = np.zeros(n)
    for h in range(1, 13):
        fh = f * h * np.sqrt(1 + .0004 * h * h)
        if fh > 9000: break
        a = h ** -(1.9 - .9 * forca) * (1 if h % 7 else .3); d = (.55 + .012 * (m - 40)) * (1 + .42 * (h - 1)); y += a * sum(np.sin(2 * np.pi * fh * (1 + v) * t + h) for v in (-.0004, .0005)) * (.7 * np.exp(-t * d * 2.2) + .3 * np.exp(-t * d * .6))
    y += .5 * bp(ru(n), 200, 1800) * np.exp(-t * 90) * forca; y *= np.clip(t / .003, 0, 1); return fecha(y / np.abs(y).max(), .4)
@guarda
def cordas(m, dur, br=1500, ata=.5):
    n, t = q_(dur); f = hz(m); y = np.zeros(n)
    for v, p in ((-.0045, 0), (-.0015, 2), (.002, 4), (.005, 1)): fase = 2 * np.pi * np.cumsum(f * (1 + v) * (1 + .003 * np.sin(2 * np.pi * 5.1 * t + p) * np.clip(t - .4, 0, 1))) / SR + p; y += sum(np.sin(h * fase) / h for h in range(1, 14) if h * f < 8000)
    y = lp(y, br) * np.clip(t / ata, 0, 1) ** 1.3 * np.clip((dur - t) / .55, 0, 1); return y / np.abs(y).max()
@guarda
def grave808(m, dur=.9):
    n, t = q_(dur); f = hz(m) * (1 + 1.6 * np.exp(-t * 45)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4 / dur) * np.clip((dur - t) / .06, 0, 1); return np.tanh(2.6 * x) * .8
@guarda
def bumbo(f=52): n, t = q_(.38); return np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(f + 130 * np.exp(-t * 38)) / SR) * np.exp(-t * 10)) + .2 * hp(ru(n), 2500) * np.exp(-t * 260)
@guarda
def caixa(): n, t = q_(.3); return .55 * np.sin(2 * np.pi * np.cumsum(185 + 70 * np.exp(-t * 50)) / SR) * np.exp(-t * 20) + .6 * bp(ru(n), 900, 8500) * np.exp(-t * 17)
@guarda
def palma(): n, t = q_(.28); e = sum(np.exp(-np.clip(t - d, 0, 9) * 190) * (t >= d) for d in (0, .011, .023)) * .6 + np.exp(-np.clip(t - .03, 0, 9) * 24) * (t >= .03); x = bp(ru(n), 850, 3800) * e; return x / np.abs(x).max()
@guarda
def prato(ab=0): n, t = q_(.34 if ab else .07); x = hp(ru(n), 7000) * np.exp(-t * (11 if ab else 70)); return x / np.abs(x).max()
@guarda
def chocalho(): n, t = q_(.09); x = bp(ru(n), 4200, 11000) * np.sin(np.pi * np.clip(t / .09, 0, 1)) ** 2; return x / np.abs(x).max()
@guarda
def tecla(m, dur=1.2, mad=0):  # mad=1: marimba · mad=0: sininho
    n, t = q_(dur); f = hz(m); P = [(1, 1, 7), (3.93, .32, 20), (9.2, .1, 42)] if mad else [(1, 1, 3.4), (2.76, .34, 7), (5.4, .16, 13), (8.9, .06, 20)]; x = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * d) for h, a, d in P if f * h < 15000) * np.clip(t / .002, 0, 1); return fecha(x / np.abs(x).max(), .1)
@guarda
def assobio(m, dur, de=None): n, t = q_(dur); f = hz(m) * (2 ** ((np.exp(-t * 26)) * ((de or m) - m) / 12)) * (1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.clip(t * 4 - .4, 0, 1)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .06 * bp(ru(n), 1500, 5000)) * np.clip(t / .03, 0, 1) * np.clip((dur - t) / .05, 0, 1)
@guarda
def baixo(m, dur=.2, corte=900): n, t = q_(dur); f = hz(m); x = sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * h * f / corte * 4) for h in range(1, 12)); return np.tanh(1.5 * x) * np.clip(t / .004, 0, 1) * np.clip((dur - t) / .03, 0, 1)
@guarda
def tinir(m, dur=.5): n, t = q_(dur); f = hz(m); x = sum(np.sin(2 * np.pi * f * (1 + v) * h * t) / h * np.exp(-t * (5 + h * 2.4)) for h in range(1, 10) for v in (-.003, .003) if f * h < 11000); return fecha(x / np.abs(x).max(), .05) * np.clip(t / .003, 0, 1)

# ---------- efeitos
fx = Canal(); mus = Canal()
def toca(x, t, g, p=0, eco=.15): fx.por(x, t, g, p, eco)
def batida(t, g=1, p=0, f=62): n, q = q_(.8); toca(np.sin(2 * np.pi * np.cumsum(f + 60 * np.exp(-q * 26)) / SR) * np.exp(-q * 6) + .25 * lp(ru(n), 600) * np.exp(-q * 28), t, .3 * g, p, .3)
def pedra(t, g=1, p=0): n, q = q_(.6); toca(np.sin(2 * np.pi * 62 * q) * np.exp(-q * 11) + .9 * lp(ru(n), 480) * np.exp(-q * 16) + .4 * bp(ru(n), 700, 3200) * np.exp(-q * 36), t, .26 * g, p, .3)
def madeira(t, g=1, p=0, f=430): n, q = q_(.22); f *= 1 + .12 * rng.uniform(-1, 1); toca((np.sin(2 * np.pi * f * q) + .6 * np.sin(2 * np.pi * f * 2.43 * q) * np.exp(-q * 30)) * np.exp(-q * 32) + .5 * bp(ru(n), 400, 3000) * np.exp(-q * 90), t, .2 * g, p, .25)
def estalo(t, g=1, p=0):
    n, q = q_(.3); toca(bp(ru(n), 500, 6000) * np.exp(-q * 34), t, .22 * g, p)
    for i in range(8): m, r = q_(.03); toca(bp(ru(m), 1200, 6500) * np.exp(-r * 160), t + .04 + .04 * i + .02 * rng.random(), .13 * g * (1 - i / 10), rng.uniform(-.5, .5))
def sino(t, notas=(76,), g=1, p=0, passo=.07):
    for i, m in enumerate(notas): toca(tecla(m, 1.8), t + passo * i, .1 * g, p + .2 * (i - 1) * (len(notas) > 1), .5)
def brilho(t, g=1, d=1.0, notas=(72, 76, 79, 84, 88, 91)):
    for i in range(int(d * 14)): sino(t + d * i / (d * 14) + .02 * rng.random(), (int(rng.choice(notas)),), g * .4 * (.5 + .5 * rng.random()), rng.uniform(-.7, .7))
def passa(t, g=1, d=.45, a=300, b=4200): n = int(d * SR); q = np.linspace(0, 1, n); toca(bp(ru(n), a, b) * np.sin(np.pi * q ** 1.5) ** 2, t - d * .5, .075 * g, 0, .1)
def pop(t, g=1, p=0, f=520): n, q = q_(.11); toca(np.sin(2 * np.pi * (f * q + f * 4 * q ** 2)) * np.exp(-q * 34) * np.clip(q / .003, 0, 1), t, .17 * g, p, .1)
def tique(t, g=1, p=0, f=2300): n, q = q_(.05); toca(np.sin(2 * np.pi * f * q) * np.exp(-q * 130) + .4 * hp(ru(n), 3000) * np.exp(-q * 300), t, .1 * g, p, .08)
def clique(t, g=1): tique(t, 1.6 * g, 0, 1500); tique(t + .07, 1.0 * g, 0, 2100)
def papel(t, g=1, p=0): n, q = q_(.2); toca(bp(ru(n), 1200, 8000) * np.sin(np.pi * np.clip(q / .2, 0, 1)) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 47 * q)), t - .08, .075 * g, p, .1)
def boing(t, g=1, f=190): n, q = q_(.55); toca(np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * q / .55) * (1 + .22 * np.sin(2 * np.pi * 15 * q) * np.exp(-q * 5))) / SR) * np.exp(-q * 6), t, .17 * g, 0, .1)
def erro(t, g=1): [toca(baixo(m, .14, 2600), t + i * .15, .12 * g, 0, .05) for i, m in enumerate((46, 41))]
def acerto(t, g=1): sino(t, (79, 84), 1.5 * g, 0, .1); sino(t + .2, (88, 91), .8 * g)
def moeda(t, g=1): [toca(baixo(m, d, 9000), t + a, .055 * g, 0, .15) for m, a, d in ((83, 0, .08), (88, .08, .38))]
def sobe(t, ate, g=1): n, q = q_(ate - t); u = q / q[-1]; toca((.4 * np.sin(2 * np.pi * np.cumsum(180 * 2 ** (1.8 * u)) / SR) + .5 * bp(ru(n), 900, 7000) * u) * u ** 2 * np.clip((1 - u) / .03, 0, 1), t, .1 * g, 0, .2)
def desce(t, d=.4, g=1, a=520, b=70): n, q = q_(d); toca(np.sin(2 * np.pi * np.cumsum(a * (b / a) ** (q / d)) / SR) * np.clip((d - q) / .05, 0, 1) * np.clip(q / .01, 0, 1), t, .11 * g, 0, .1)
def crepita(a, g=1, dens=8):
    for _ in range(int(dens * D)):
        t = rng.uniform(0, D - .4)
        if rng.random() < a[int(t * SR)]: n = int(rng.uniform(.002, .012) * SR); fx.por(bp(ru(n + 400), 900, 7000)[:n] * np.exp(-np.linspace(0, 6, n)), t, g * (.1 * rng.random() ** 2 + .015), rng.uniform(-.6, .6))
def chuva(a, g=1): w = bp(ru(N), 700, 7000); fx.x += np.array([w, np.roll(w, 3100)]) * a * .02 * g
def mar(a, g=1): w = lp(bp(ru(N), 90, 1500), 1100); fx.x += np.array([w * (.55 + .45 * np.sin(2 * np.pi * T / 4.3 - 1)), np.roll(w, 2200) * (.55 + .45 * np.sin(2 * np.pi * T / 4.3 - 1.7))]) * a * .05 * g
def serie(som, t, passo, n, *a, **k): [som(t + i * passo, *a, **k) for i in range(n)]

# ---------- as cinco composições
AC = {'Am': (45, 52, 57, 60, 64), 'F': (41, 48, 53, 57, 60), 'C': (48, 52, 55, 60, 64), 'G': (43, 50, 55, 59, 62), 'Dm': (50, 57, 62, 65, 69), 'E': (40, 47, 52, 56, 59), 'Em': (40, 47, 52, 55, 59)}
def violao():
    C = 2.86; P = ['Am', 'Am', 'F', 'Am', 'F', 'C', 'G', 'Am', 'F', 'C']; V = [.75, .8, .8, .9, .9, .8, 1.05, 1.0, 1.1, 1.05]
    for k, (nome, v) in enumerate(zip(P, V)):
        c = AC[nome]; t = 6.08 + (k - 3) * C
        for i, o in enumerate([0, 2, 3, 4, 3, 2, 3, 1]):
            tt = t + i * C / 8 + rng.normal(0, .006)
            if -.01 < tt < FIM - .1: mus.por(corda(c[o], .4), tt, v * (.5 if i else .8) * (.9 + .2 * rng.random()) * .3, -.35 if i % 2 else .3, .32)
        for m in c[:3]: mus.por(cordas(m, C + .8, 700, 1.0), t, .035 * v, 0, .4) if t > 0 else None
    mus.por(corda(45, .5), .02, .26, 0, .3); [mus.por(corda(m, .45), FIM + .035 * i, .26, -.3 + .15 * i, .4) for i, m in enumerate((36, 48, 52, 55, 60, 64))]
    crepita(env((0, 1), (9, .7), (10.6, .2), (13.5, .5), (18, 1), (25.4, 1))); w = bp(ru(N), 120, 900); fx.x += np.array([w, np.roll(w, 900)]) * .018 * env((0, 1), (10.6, .3), (13.6, .6), (25.4, 1)); mar(env((10.5, 0), (10.9, 1), (13.4, 1), (13.7, 0))); chuva(env((10.7, 0), (11, .5), (12.3, .5), (12.6, 0)))
    serie(tique, .05, .6, 3, .7, f=1100); estalo(1.74, 1.1); passa(2.1, 1.0, .8, 200, 2200); papel(3.3, 1); papel(3.62, 1.1, .3); brilho(3.9, .6, 1.2); sino(5.1, (69, 76, 81), .9); passa(5.95); passa(6.6, .5, .9, 800, 5000); madeira(7.6, .9, .3, 240); batida(8.2, 1.1); estalo(8.24, 1); passa(8.9, .8); sobe(8.98, 9.32, .7); brilho(9.3, .7, .9); pedra(9.45, .6, -.3); pedra(10.2, .7, .3); passa(10.72)
    for i in range(12): sino(11.02 + i * .11, (64 + [0, 3, 5, 7, 8, 10, 12, 15, 17, 19, 20, 24][i],), .45, -.6 + .1 * i)
    sino(12.45, (76, 81, 88), 1); [pedra(13.98 + .36 * i, .7, -.4 + .4 * i) for i in range(3)]; batida(14.68, 1.0); brilho(14.7, .6, .6); [pedra(t, .5, p) for t, p in ((15.5, -.4), (15.75, .2), (16.2, -.5), (16.4, 0), (16.6, .5))]; pedra(18.28, 1.0); clique(18.46); batida(18.5, .7); sino(18.56, (72, 76, 79, 84), 1); [pedra(19.55 + .13 * i, .42, -.5 + .2 * i) for i in range(6)]; sobe(20.3, 20.95, .8); batida(20.96, 1.3, 0, 48); brilho(21.55, .7, .9); batida(22.5, 1.0); estalo(22.55, .8)
def beat():
    R = {'a': 33, 'f': 29, 'g': 31, 'e': 28, 'd': 38}; linha = 'aaaafgaafgafg'; mel = {'a': (69, 72, 76, 72), 'f': (69, 72, 77, 72), 'g': (67, 71, 74, 71)}
    for k in range(-1, 13):
        c = linha[max(0, k)]; cheio = k in (3, 4, 5, 6, 8, 9, 10, 11, 12); intro = k in (-1, 0); fim = lambda t: t < FIM - .05 and not 2.0 < t < 2.6 and not 13.75 < t < 14.6
        K = [(0, .95), (1.75, .5), (2.5, .8)] if k % 2 else [(0, .95), (.75, .5), (2.75, .7), (3.5, .5)]
        for b, d in K:
            t = comp(k, b)
            if fim(t) and (cheio or (intro and b == 0)): mus.por(bumbo(), t, .5, 0); mus.por(grave808(R[c] + (12 if b == 3.5 else 0), d * 1.1), t, .42, 0)
        if fim(comp(k, 2)) and k not in (1, 7): mus.por(caixa(), comp(k, 2), .34 if cheio else .2, 0, .12); mus.por(palma(), comp(k, 2), .2, .1, .2)
        for i in range(8):
            t = comp(k, i / 2)
            if fim(t) and k != 1: mus.por(prato(), t, (.13 if i % 2 == 0 else .08), .25)
        if cheio and k % 2 == 0: [mus.por(prato(), comp(k, 3.5 + j / 8), .06 + .02 * j, .1 * j) for j in range(4) if fim(comp(k, 3.5 + j / 8))]
        if cheio and k % 2: mus.por(prato(1), comp(k, 3.5), .08, -.3) if fim(comp(k, 3.5)) else None
        for i, (b, n) in enumerate(((0, 0), (.75, 1), (1.5, 2), (2.25, 1), (3, 3))):
            t = comp(k, b)
            if fim(t): mus.por(tinir(mel[c if c in mel else 'a'][n] - 12, .7), t, .1 if cheio else .15, -.4 if i % 2 else .4, .5)
        if k in (1, 2, 7) or cheio: [mus.por(cordas(m, BAR + .4, 800, .3), comp(k), .035, 0, .4) for m in AC[{'a': 'Am', 'f': 'F', 'g': 'G'}[c]][2:]]
    mus.por(bumbo(44), 0, .6); mus.por(grave808(33, 1.5), 0, .45); mus.por(bumbo(44), FIM, .6); mus.por(grave808(33, 2.6), FIM, .5); mus.por(palma(), FIM, .25, 0, .8); [mus.por(tinir(m, 1.8), FIM + .02 * i, .12, 0, .7) for i, m in enumerate((57, 60, 64, 69))]
    for t in (.92, 1.72, 3.4, 3.94, 4.6, 5.14, 6.54, 6.88, 7.38, 9.92, 11.22, 11.88, 12.52, 14.1, 15.44, 15.9, 18.64, 19.32, 19.68): passa(t, .75, .22, 900, 7000)
    desce(1.95, .5, 1.2, 420, 40); sobe(5.0, 6.06, 1.0); erro(8.2, .8); passa(8.96, .8, .3); brilho(9.32, .7, .5); tique(10.2, 1); serie(tique, 11.3, .09, 11, .6, .2, 1800); batida(12.54, .8); sobe(13.8, 14.62, 1.1); batida(14.66, 1.5, 0, 46); serie(passa, 16.7, .14, 7, .7, .14, 1200, 8000); clique(18.42, 1.1); moeda(18.46, .6); batida(20.94, 1.4, 0, 46); serie(tique, 20.98, .06, 7, .8); desce(21.56, .6, .7, 300, 900); passa(22.5, 1)
def ukulele():
    U = {'C': (67, 60, 64, 72), 'Am': (69, 60, 64, 69), 'F': (69, 60, 65, 69), 'G': (67, 62, 67, 71)}; bx = {'C': (36, 43), 'Am': (45, 40), 'F': (41, 36), 'G': (43, 38)}; P = ['C', 'C', 'F', 'G', 'C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'C', 'Am', 'F']
    M = {3: '76 0 79 0 76 74 72 0', 4: '72 0 76 0 72 69 0 0', 5: '69 0 72 0 77 76 74 72', 6: '74 0 71 0 67 0 0 0', 8: '76 0 79 0 84 0 79 0', 9: '77 76 74 0 72 0 69 0', 10: '72 0 77 0 81 0 79 77', 11: '76 0 79 0 84 0 0 0', 12: '81 0 79 0 76 0 77 0'}
    for k in range(-1, 13):
        c = P[k + 1]; ok = lambda t: t < FIM - .05 and not 1.95 < t < 2.6; leve = k in (1, 7)
        for b, g in ((0, 1), (1, .7), (1.5, .55), (2.5, .6), (3, .75), (3.5, .5)):
            t = comp(k, b)
            if ok(t) and not (k == 7 and b > 1.6): [mus.por(corda(m, .75, 1.1, 3.2), t + (.009 * i if b % 1 == 0 else .007 * (3 - i)), .17 * g, -.25, .15) for i, m in enumerate(U[c])]
        for i, b in enumerate((0, 2)):
            if ok(comp(k, b)): mus.por(corda(bx[c][i], .25, .9, 2.2), comp(k, b), .4, .1)
        for b in (1, 3):
            if ok(comp(k, b)) and not leve: mus.por(palma(), comp(k, b), .2, .3, .2)
        for i in range(8):
            if ok(comp(k, i / 2)) and not leve: mus.por(chocalho(), comp(k, i / 2), .06 if i % 2 else .035, -.5)
        if k in (3, 4, 5, 6, 8, 9, 10, 11, 12):
            for b in (0, 2): mus.por(bumbo(58), comp(k, b), .22) if ok(comp(k, b)) else None
            ns = [int(x) for x in M[k].split()]
            for i, m in enumerate(ns):
                t = comp(k, i / 2)
                if m and ok(t): d = B * .5 * (2 if i < 7 and not ns[i + 1] else 1); mus.por(assobio(m + 12, d * .95, m + 10), t, .05, .25, .4); mus.por(tecla(m + 12, .8), t, .035, -.4, .3)
    [mus.por(corda(m, .8, 2.4, 1.2), FIM + .02 * i, .25, -.2 + .1 * i, .3) for i, m in enumerate((48, 60, 64, 67, 72, 76))]; mus.por(palma(), FIM, .25, 0, .4); mus.por(bumbo(58), FIM, .3); [mus.por(tecla(m, 1.6), FIM + B * (1 + i / 2), .08, .2 * i, .5) for i, m in enumerate((84, 88, 91))]
    passa(2.08, 1.3, .4, 500, 6000); boing(2.22, .9, 150); papel(3.42, 1.1); papel(3.6, .9, .3); [pop(t, .9, p, f) for t, p, f in ((3.8, -.3, 420), (4.0, .3, 480), (4.22, 0, 560), (4.64, -.4, 640), (4.84, .4, 720))]; brilho(5.2, .45, .6); passa(5.98); pop(6.52, 1); [toca(baixo(m, .16, 1500), t, .12) for m, t in ((57, 6.95), (53, 7.18))]; pop(8.2, 1.2, .2, 400); boing(8.24, .7, 260); passa(8.88); brilho(9.16, .6, .5); sino(9.52, (84, 88), .9); serie(tique, 9.84, .055, 8, .8, .4, 700); sino(10.26, (72, 69), .8); passa(10.74); pop(11.17, .8); serie(papel, 11.36, .089, 12, .9, .2); sino(12.46, (79, 84, 88), .9); [pop(13.0 + .06 * i, .7, -.3 + .2 * i, 380 + 90 * i) for i in range(4)]; [pop(13.7 + .22 * i, .9, -.4 + .4 * i, 420 + 80 * i) for i in range(3)]; boing(14.68, 1.1, 230); batida(14.68, .8); passa(15.42)
    for t in np.arange(15.5, 16.5, .11): n, q = q_(.07); toca(bp(ru(n), 2500, 7000) * np.sin(np.pi * q / q[-1]), t, .04, .2)
    [pop(17.0 + .1 * i, .85, -.5 + .16 * i, 380 + 70 * i) for i in range(7)]; passa(18.0); desce(18.12, .28, .9, 260, 720); batida(18.42, .7); moeda(18.42, 1.2); brilho(18.5, .5, .6); clique(19.3, .8); [pop(19.98 + .075 * i, .6, -.5 + .16 * i, 460 + 50 * i) for i in range(7)]; batida(21.06, 1.3, 0, 50); boing(21.32, .5, 240); pop(22.1, 1); pop(22.58, .8, -.2, 420); pop(22.72, .9, .2, 560)
def orquestra():
    P = ['Am', 'Am', 'F', 'G', 'Am', 'F', 'C', 'G', 'Dm', 'F', 'G', 'C', 'G', 'F']; F = [.5, .5, .55, .7, .8, .85, .8, .85, .55, 1, 1.05, 1.15, 1.1, 1.15]; mel = [76, 72, 69, 71, 76, 72, 79, 74, 77, 81, 83, 84, 83, 81]
    for k in range(-1, 13):
        c = AC[P[k + 1]]; v = F[k + 1]; arp = [c[0], c[2], c[3], c[4], c[3] + 12, c[4], c[3], c[2]]
        for i, m in enumerate(arp):
            t = comp(k, i / 2) + rng.normal(0, .004)
            if -.02 < t < FIM - .1 and not (k == 0 and i > 5): mus.por(piano(m, .45), t, .15 * v * (1.25 if i == 0 else .7), -.3 + .6 * i / 7, .35)
        if comp(k) > 0: mus.por(piano(mel[k + 1], .6), comp(k), .15 * v, .2, .5)
        if k in (4, 6, 9, 10, 11) : mus.por(piano(mel[k + 1] - 2 if k != 10 else 79, .5), comp(k, 3), .1 * v, .2, .5)
        if k >= 1:
            d = min(BAR + .7, FIM - comp(k) + .4)
            for m in c[1:4]: mus.por(cordas(m, d, 1300 + 700 * v), comp(k), .06 * v ** 2, -.35 if m % 2 else .35, .5)
            mus.por(cordas(c[0] if c[0] > 42 else c[0] + 12, d, 700), comp(k), .08 * v ** 2, 0, .4)
            if k >= 8: mus.por(cordas(mel[k + 1], d, 2600), comp(k), .035 * v, .3, .6)
    for i, m in enumerate((36, 48, 55, 60, 64, 72, 76)): mus.por(piano(m, .6), FIM + .02 * i, .2, -.3 + .1 * i, .5); mus.por(cordas(m, 2.9, 1700, .15), FIM, .06, .3 * (-1) ** i, .5)
    mus.por(piano(33, .6), .02, .2, 0, .4); [mus.por(np.sin(2 * np.pi * 55 * q_(1.4)[1]) * np.exp(-q_(1.4)[1] * 3.2) + .2 * lp(ru(q_(1.4)[0]), 300) * np.exp(-q_(1.4)[1] * 9), t, .24, 0, .5) for t in (6.08, comp(8), comp(10), FIM)]
    batida(2.28, 1.1); madeira(2.28, 1.4, -.2, 210); [passa(t, 1.0, .55, 200, 3000) for t in (2.62, 5.92, 8.8, 10.65, 13.55, 15.36, 17.95, 19.28, 22.45)]; papel(3.45, 1); papel(3.75, 1, .3); brilho(3.95, .55, 1.0); [madeira(4.62 + .055 * i, .4, -.5 + .16 * i, 520 + 40 * i) for i in range(7)]
    for t in np.arange(6.1, 7.05, .085): toca(chocalho(), t, .05, -.2)
    madeira(7.55, .9, .2, 260); batida(8.23, .7); madeira(8.23, 1.5, .2, 330); sobe(8.86, 9.14, .5); brilho(9.14, .6, .8); madeira(9.55, 1, -.3, 380); sino(10.06, (72, 79), .8, .3); madeira(10.2, 1.1, .3, 320); chuva(env((10.6, 0), (10.9, 1), (12.35, 1), (12.7, 0)), 1.1); mar(env((10.6, 0), (10.9, .8), (13.3, .8), (13.6, 0))); [madeira(12.08 + .1 * i, .85, -.4 + .2 * i, 360 + 45 * i) for i in range(5)]; brilho(12.55, .5, .7); madeira(13.15, .6, -.3); madeira(13.22, .6, .1)
    [madeira(13.88 + .24 * i, .8, -.4 + .4 * i, 300 + 60 * i) for i in range(3)]; sino(14.68, (76, 81, 88), 1); madeira(14.94, 1, -.3); madeira(15.04, 1, .3); [madeira(t + .24, .62, p, 340 + 200 * rng.random()) for t, p in zip((16.0, 16.15, 16.3, 16.55, 16.75, 16.9, 17.0, 17.1, 17.2, 17.3, 17.4, 17.5, 17.6), np.tile((-.4, .3, 0, .5, -.2), 3))]; batida(18.42, .7); clique(18.42, 1.1); sino(18.46, (72, 76, 79, 84), 1); madeira(18.8, .8, 0, 280); [madeira(19.86 + .075 * i, .55, -.5 + .16 * i) for i in range(7)]; [madeira(20.24 + .22 * i, .7, -.4 + .25 * i, 280) for i in range(4)]; [toca(tecla((72, 74, 76, 79, 81, 84, 88)[i], .7, 1), 21.02 + .05 * i, .1, -.5 + .16 * i, .3) for i in range(7)]; brilho(21.4, .5, .8); batida(22.24, .8); madeira(22.24, 1.4, 0, 220); [madeira(22.76 + .045 * i, .4, -.5 + .08 * i) for i in range(12)]; crepita(env((22.3, 0), (22.8, 1), (25.4, 1)), 1, 10)
def quiz():
    P = 'CCCGCCGCAFGCCF'; R = {'C': 36, 'G': 31, 'A': 33, 'F': 29}; H = {'C': (72, 0, 76, 79, 0, 76, 79, 0), 'G': (74, 0, 71, 74, 0, 79, 74, 0), 'A': (72, 0, 76, 81, 0, 76, 72, 0), 'F': (72, 0, 77, 81, 0, 77, 81, 0)}
    for k in range(-1, 13):
        c = P[k + 1]; tens = k in (3, 4, 5, 6, 7); r = R[c] if not tens else (36, 36, 39, 41, 43)[k - 3]; ok = lambda t: t < FIM - .05 and not 1.98 < t < 2.6 and not 14.2 < t < 14.6
        for i in range(8):
            t = comp(k, i / 2)
            if not ok(t): continue
            if tens: mus.por(baixo(r + (0 if i % 4 else 0), .15, 500), t, .24); mus.por(tique_(i), t, .16, .4 if i % 2 else -.4, .15) if i % 2 == 0 else None
            else: mus.por(baixo(r + (12 if i % 2 else 0), .17, 1300), t, .27)
            mus.por(prato(i % 2 and not tens), t, (.08 if i % 2 else .05), .3)
            m = H[c][i]
            if m and not tens: mus.por(tecla(m, .5, 1), t, .2, -.3, .15); mus.por(tinir(m, .3), t, .05, .35, .3)
        for b in range(4):
            if ok(comp(k, b)): mus.por(bumbo(56), comp(k, b), .38 if not tens else .24)
        for b in (1, 3):
            if ok(comp(k, b)) and not tens: mus.por(palma(), comp(k, b), .22, 0, .15)
        if not tens and ok(comp(k)): [mus.por(tinir(m, .22), comp(k, b), .04, .2, .3) for b in (.5, 1.5, 2.5, 3.5) for m in {'C': (60, 64, 67), 'G': (59, 62, 67), 'A': (60, 64, 69), 'F': (60, 65, 69)}[c] if ok(comp(k, b))]
        if k == 7: [mus.por(tinir(60 + i, .2), comp(7, i / 4), .05 + .006 * i, 0, .2) for i in range(12) if ok(comp(7, i / 4))]
    mus.por(bumbo(56), 0, .4); mus.por(baixo(36, .3, 1300), 0, .3); [mus.por(tinir(m, 1.4), FIM, .1, .2, .5) for m in (60, 64, 67, 72)]; [mus.por(tecla(m, 1.2, 1), FIM + B * i / 2, .2, -.3 + .2 * i, .3) for i, m in enumerate((72, 76, 79, 84))]; mus.por(baixo(36, .8, 900), FIM, .35); [mus.por(tecla(m, .7, 1), comp(13, b), .2, -.3, .25) for b, m in ((0, 79), (.5, 76), (1, 79), (1.5, 81), (2.5, 84))]; [mus.por(baixo(m, .2, 1200), comp(13, b), .28) for b, m in ((0, 36), (1, 43), (1.5, 31), (2.5, 36))]; [mus.por(bumbo(56), comp(13, b), .34) for b in (0, 1, 2.5)]; mus.por(palma(), comp(13, 2.5), .24, 0, .5); [mus.por(tinir(m, 1.1), comp(13, 2.5), .09, .2, .6) for m in (60, 64, 67, 76)]; mus.por(bumbo(56), FIM, .45); mus.por(palma(), FIM, .25, 0, .4)
    [toca(baixo(m, .12, 3000), t, .1) for t, m in ((.02, 72), (.68, 72), (1.35, 72))]; desce(2.02, .45, 1, 900, 90); serie(tique, 2.05, .035, 12, .7, 0, 3000); pop(2.72, .9); papel(3.5, 1); papel(3.68, 1, .3); brilho(3.95, .45, .5); [pop(4.32 + .16 * i, .9, -.3 + .3 * i, 440 + 110 * i) for i in range(3)]; pop(5.06, 1, 0, 380); clique(5.66, 1.3); [passa(t + .1, .9, .24, 700, 6000) for t in (2.62, 5.95, 8.86, 10.72, 13.6, 15.4, 17.98, 19.28, 20.86, 22.5)]; [pop(t, .75, 0, f) for t, f in ((6.12, 380), (6.62, 440), (6.76, 500), (6.92, 560))]; clique(8.18, .9); erro(8.22, 1.1); acerto(8.46, .9); pop(9.12, .8, -.3); pop(9.22, .8, .3, 580); clique(9.5); acerto(9.54, .9); pop(10.05, 1, .3, 320); pop(10.86, .7); pop(10.98, .7, 0, 440); [tique(11.26 + .08 * i, .9, -.5 + .08 * i, 900 * 2 ** (i / 12)) for i in range(13)]; acerto(12.32, 1.1); [pop(12.6 + .13 * i, .8, -.3 + .3 * i, 400 + 90 * i) for i in range(3)]; pop(13.68, .9, 0, 330); [pop(14.0 + .16 * i, .8, -.3 + .3 * i, 440 + 110 * i) for i in range(3)]; desce(14.6, .3, 1.1, 280, 1100); batida(14.66, .9); pop(15.46, .9, 0, 360); passa(16.1, 1.1, .35, 500, 7000); sino(16.32, (79, 86), 1.1); [pop(16.76 + .11 * i, .7, -.5 + .14 * i, 380 + 60 * i) for i in range(8)]; pop(18.02, .8); clique(18.44, 1.4); acerto(18.48, 1.2); serie(sino, 18.8, .09, 5, (91,), .6); [pop(19.42 + .12 * i, .7, -.4 + .15 * i, 400 + 50 * i) for i in range(6)]; serie(tique, 20.12, .07, 7, .7); [pop(20.96 + .045 * i, .5, -.4 + .13 * i, 500 + 60 * i) for i in range(7)]; clique(21.6, 1.2); [tique(21.64 + .035 * i, .8, 0, 2600 * 2 ** (-i / 9)) for i in range(14)]; pop(22.12, 1.1); [pop(t, .8, 0, f) for t, f in ((22.6, 360), (22.74, 460), (22.86, 560))]
def tique_(i): return tecla(98 if i % 4 else 93, .12, 1)
[violao, beat, ukulele, orquestra, quiz][QUAL - 1]()
ir = sala([1.7, 1.1, 1.0, 2.6, .8][QUAL - 1], [3200, 4000, 5000, 3400, 5000][QUAL - 1])
for c in (mus, fx): c.x += np.array([conv(c.r[k], ir[k]) for k in (0, 1)])

# ---------- mistura: a voz é a mesma nos cinco e abre espaço para ela
def ler(p, filtro): return np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', p, '-af', filtro, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
V = np.zeros(N); v = ler(VOZ, 'highpass=f=75,equalizer=f=250:t=q:w=1.1:g=-1.5,equalizer=f=3600:t=q:w=1.2:g=2.5,acompressor=threshold=-30dB:ratio=3:attack=8:release=140:makeup=4,alimiter=limit=0.9'); V[:len(v)] = v[:N]
e = lp(np.abs(V), 6); e = np.clip(e / np.percentile(e, 85), 0, 1); V *= .13 / rms(V[np.abs(V) > .01 * np.abs(V).max()])
mus.x = np.array([esp(x, lambda f: 1 - .38 * np.exp(-(np.log2(np.maximum(f, 1) / 2300) / .9) ** 2)) for x in mus.x])  # tira da música um pouco da faixa que dá clareza à fala
corpo = (T > .5) & (T < FIM); mus.x *= [.052, .058, .05, .054, .052][QUAL - 1] / rms(mus.x[:, corpo]); fade = np.clip((D - T) / 1.2, 0, 1)
MUS = mus.x * (1 - .42 * e); ev = np.clip(lp(np.abs(V), 7), 0, 9); ef = np.clip(lp(np.abs(fx.x).mean(0), 14), 1e-6, 9); FX = fx.x * np.clip(lp(np.minimum(1, (.055 * (1 - e) + .008 + .34 * ev) / ef), 18), 0, 1)  # o efeito nunca passa de um terço da voz enquanto há fala
out = (V + MUS + FX) * fade; out *= .85 / np.abs(out).max(); bruto = SAIDA + '.bruto.f32'; out.T.astype('<f4').tofile(bruto)
ent = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', bruto]
def mede(fil): r = sp.run(['ffmpeg', '-hide_banner', *ent, '-af', fil + 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(json.loads(re.search(r'\{[^{}]*\}\s*$', r.strip()).group(0))['input_i'])
lim = lambda g: f'volume={g}dB,aresample=176400,alimiter=limit=0.84:attack=3:release=60:level=disabled,aresample=48000'
g = -14 - mede(''); g += -14 - mede(lim(g) + ','); sp.run(['ffmpeg', '-v', 'error', '-y', *ent, '-af', lim(g), '-c:a', 'pcm_s16le', SAIDA], check=True); os.remove(bruto)
db = lambda x: 20 * np.log10(rms(x)); S = SR // 4; fala = [i for i in range(int(22.3 * 4)) if db(V[i * S:(i + 1) * S]) > -23]
dif = [db(V[i * S:(i + 1) * S]) - db((MUS + FX)[:, i * S:(i + 1) * S]) for i in fala]
print(f'trilha {QUAL}: voz {db(V[corpo]):.1f} dB · música {db(MUS[:, corpo]):.1f} · efeitos {db(FX[:, corpo]):.1f} | voz acima do resto: média {np.mean(dif):.1f} dB, pior trecho {min(dif):.1f} dB em {fala[int(np.argmin(dif))] / 4:.2f}s')
