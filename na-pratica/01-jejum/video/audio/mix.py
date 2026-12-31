#!/usr/bin/env python3
"""Trilha do estilo "Luz de brasa": violão, ambiência e efeitos nas palavras, tudo gerado por código.

uso: python3 mix.py som.json narracao.mp3 saida.wav
O som.json diz a duração, os acordes, a ambiência e o que toca em cada segundo.
"""
import json, re, subprocess as sp, sys
import numpy as np

cfg = json.load(open(sys.argv[1])); VOZ, SAIDA = sys.argv[2], sys.argv[3]
SR = 44100; D = cfg['dur']; N = int(SR * D); T = np.arange(N) / SR; rng = np.random.default_rng(7)

# ---------- ferramentas
def ler(p, filtro):
    r = sp.run(['ffmpeg', '-v', 'error', '-i', p, '-af', filtro, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(float)
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))
def bp(x, a, b):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (1 / np.sqrt(1 + (f / b) ** 6)) * (1 - 1 / np.sqrt(1 + (f / a) ** 6)), len(x))
def conv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x) + len(h)))); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:len(x)]
def rms(x): return np.sqrt((x ** 2).mean())
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(p): return np.interp(T, [a for a, _ in p], [b for _, b in p]) if p else np.zeros(N)
class Canal:
    def __init__(s): s.x = np.zeros((2, N))
    def por(s, x, t, g=1.0, pan=0.0):
        i = max(0, int(t * SR))
        if i >= N: return
        x = x[:N - i]; a = (pan + 1) * np.pi / 4; s.x[0, i:i + len(x)] += x * g * np.cos(a) * 1.3; s.x[1, i:i + len(x)] += x * g * np.sin(a) * 1.3
def tempo(d): n = int(d * SR); return n, np.arange(n) / SR
def ruido(n): return rng.normal(0, 1, n)

# ---------- violão (corda dedilhada) e cama
CORDAS = {'Am': [45, 52, 57, 60, 64], 'F': [41, 48, 53, 57, 60], 'C': [48, 52, 55, 60, 64], 'G': [43, 50, 55, 59, 62], 'Dm': [50, 57, 62, 65, 69], 'E': [40, 47, 52, 56, 59], 'Em': [40, 47, 52, 55, 59]}
_c = {}
def corda(m, br, dur=3.2):
    if (m, br) in _c: return _c[m, br]
    f = hz(m); n = int(SR / f - .5); b = lp(rng.uniform(-1, 1, n + 1), 900 + 3200 * br); b /= np.abs(b).max()
    M = int(dur * SR); y = np.zeros(M + n + 2); y[:n + 1] = b; g = .9965 if m > 55 else .998; i = n + 1
    while i < M:
        e = min(i + n - 1, M); y[i:e] = g * .5 * (y[i - n - 1:e - n - 1] + y[i - n:e - n]); i = e
    t = np.arange(M) / SR; y = y[:M] * np.exp(-t * .7) + .18 * np.sin(2 * np.pi * f * t) * np.exp(-t * 3); y[-2000:] *= np.linspace(1, 0, 2000)
    _c[m, br] = y / np.abs(y).max(); return _c[m, br]
mus = Canal(); cama = np.zeros(N); C = cfg.get('compasso', 2.44); fim_viol = D - 1.6
for s in cfg['musica']:
    for b, nome in enumerate(s['acordes']):
        c = CORDAS[nome]; t = s['t'] + b * C; ordem = [0, 2, 3, 4, 3, 2, 3, 1] if s.get('dedilhado', True) else [0, None, 2, None, 4, None, 3, None]
        for i, o in enumerate(ordem):
            tt = t + i * C / 8 + rng.normal(0, .006)
            if o is not None and tt < fim_viol: mus.por(corda(c[o], s.get('brilho', .4)), max(0, tt), s['vol'] * (.5 if i else .72) * (.9 + .2 * rng.random()) * .3, -.35 if i % 2 else .3)
        n, q = tempo(C + 1.2); e = np.clip(q, 0, 1) * np.clip((C + 1.2 - q) / 1.2, 0, 1); x = sum(np.sin(2 * np.pi * hz(m) * q * (1 + d) + m) * .12 for m in c[:4] for d in (-.0012, .0013)) * e; i = int(t * SR); j = min(N, i + n)
        if i < N: cama[i:j] += x[:j - i] * s['vol']
mus.x += np.array([cama, np.roll(cama, 331)]) * .055
ir = ruido((2 * int(1.7 * SR))).reshape(2, -1) * np.exp(-np.arange(int(1.7 * SR)) / SR * 3.6); ir = np.array([lp(q, 3200) for q in ir]); ir /= np.sqrt((ir ** 2).sum(1))[:, None]
mus.x = np.array([mus.x[k] + .32 * conv(mus.x[k], ir[k]) for k in (0, 1)])

# música do banco no lugar do violão: "faixa": {"arquivo": caminho, "inicio": segundos}
F = cfg.get('faixa')
if F:
    r = sp.run(['ffmpeg', '-v', 'error', '-ss', str(F.get('inicio', 0)), '-i', F['arquivo'], '-af', 'highpass=f=60,equalizer=f=2500:t=q:w=1:g=-3,acompressor=threshold=-24dB:ratio=2:attack=30:release=400', '-ac', '2', '-ar', str(SR), '-t', str(D), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    q = np.frombuffer(r, np.float32).astype(float).reshape(-1, 2).T; assert q.shape[1] >= N - SR, 'faixa curta demais'; mus.x = np.zeros((2, N)); mus.x[:, :q.shape[1]] = q[:, :N]

# ---------- ambiência
fx = Canal(); A = cfg.get('ambiente', {})
fogo = env(A.get('fogo')); br = bp(ruido(N), 120, 900) * fogo * .024; fx.x += np.array([br, np.roll(br, 900)])
for _ in range(int(8.5 * D)):
    t = rng.uniform(0, D - .5)
    if rng.random() > fogo[int(t * SR)]: continue
    n = int(rng.uniform(.002, .012) * SR); fx.por(bp(ruido(n + 400), 900, 7000)[:n] * np.exp(-np.linspace(0, 6, n)), t, .11 * rng.random() ** 2 + .016, rng.uniform(-.6, .6))
ve = env(A.get('vento')); w = bp(ruido(N), 140, 900); m1, m2 = (.6 + .4 * np.sin(2 * np.pi * T / p + f) for p, f in ((3.7, 0), (4.9, 1.3))); fx.x += np.array([w * m1, np.roll(w, 2200) * m2]) * ve * .05
mar = env(A.get('mar')); w = lp(bp(ruido(N), 90, 1500), 1100); fx.x += np.array([w * (.55 + .45 * np.sin(2 * np.pi * T / 5.1 - 1)), np.roll(w, 2200) * (.55 + .45 * np.sin(2 * np.pi * T / 5.1 - 1.7))]) * mar * .055
c = lp(np.sin(2 * np.pi * 4300 * T) * (np.sin(2 * np.pi * 31 * T) > .2) * (np.sin(2 * np.pi * 1.15 * T) > .35), 6000); gr = env(A.get('grilos')); fx.x += np.array([c * .010, np.roll(c, 14000) * .008]) * gr

# ---------- efeitos presos às palavras. Cada um recebe (t, g, pan, extras do json)
eco = Canal()
def batida(t, g, p, f=68, **k): n, q = tempo(.7); fx.por(np.sin(2 * np.pi * (f * q + 18 * (1 - np.exp(-q * 22)) / 22 * 1.5)) * np.exp(-q * 6.5) + .25 * lp(ruido(n), 500) * np.exp(-q * 28), t, g * .3, p)
def pedra(t, g, p, **k): n, q = tempo(.9); x = np.sin(2 * np.pi * 52 * q) * np.exp(-q * 7) + .9 * lp(ruido(n), 420) * np.exp(-q * 13) + .35 * bp(ruido(n), 700, 3200) * np.exp(-q * 34); fx.por(x, t, g * .27, p); eco.por(x, t, g * .08, p)
def estalo(t, g, p, **k):
    n, q = tempo(.5); fx.por(bp(ruido(n), 500, 6000) * np.exp(-q * 30) + .5 * lp(ruido(n), 600) * np.exp(-q * 14), t, g * .3, p)
    for i in range(9): m, r = tempo(.03); fx.por(bp(ruido(m), 1200, 6500) * np.exp(-r * 160), t + .04 + .035 * i + .02 * rng.random(), g * .16 * (1 - i / 10), rng.uniform(-.5, .5))
def sino(t, g, p, nota=76, **k):
    for i, m in enumerate(nota if isinstance(nota, list) else [nota]):
        n, q = tempo(2.6); f = hz(m); x = sum(a * np.sin(2 * np.pi * f * h * q) * np.exp(-q * d) for h, a, d in [(1, 1, 2.0), (2.01, .4, 3.6), (3.9, .13, 7)]) * np.clip(q / .004, 0, 1); fx.por(x, t + .07 * i, g * .07, p + .25 * (i - 1) * (i > 0)); eco.por(x, t + .07 * i, g * .05, -p)
def passagem(t, g, p, d=.5, **k): n = int(d * SR); q = np.linspace(0, 1, n); fx.por(bp(ruido(n), 300, 3800) * np.sin(np.pi * q ** 1.5) ** 2, t - d * .55, g * .05, p)
def gota(t, g, p, f=520, **k): n, q = tempo(.16); fx.por(np.sin(2 * np.pi * (f * q + f * 3.2 * q ** 2)) * np.exp(-q * 32) * np.clip(q / .003, 0, 1), t, g * .13, p)
def carimbo(t, g, p, **k): batida(t, g * 1.1, p, 50); n, q = tempo(1.5); fx.por((lp(ruido(n), 2600) * np.exp(-q * 5) * .8 + bp(ruido(n), 1500, 8000) * np.exp(-((q - .32) / .26) ** 2) * .4) * np.clip(q / .01, 0, 1), t, g * .2, p)
def rolar(t, g, p, ate=0, cresce=1.0, **k): n, q = tempo(ate - t); u = q / q[-1]; r = 7 + 9 * u * cresce; ph = np.cumsum(r) / SR; x = lp(ruido(n), 210) * (.55 + .45 * np.abs(np.sin(np.pi * ph))) * 1.5 + .22 * bp(ruido(n), 500, 2400) * (np.sin(2 * np.pi * ph) > .86); fx.por(x * (.25 + .75 * u ** 1.4 if cresce else 1) * np.clip(q / .15, 0, 1) * np.clip((ate - t - q) / .06, 0, 1), t, g * .2, p)
def subida(t, g, p, ate=0, **k): n, q = tempo(ate - t); u = q / q[-1]; f = np.cumsum(180 * 2 ** (1.6 * u)) / SR; fx.por((.5 * np.sin(2 * np.pi * f) + .3 * np.sin(2 * np.pi * f * 1.5) + .35 * bp(ruido(n), 700, 5000) * u) * u ** 2 * np.clip((1 - u) / .04, 0, 1), t, g * .07, p)
def brilho(t, g, p, d=1.2, notas=(72, 76, 79, 84, 88), **k):
    for i in range(int(d * 14)): sino(t + d * i / (d * 14) + .02 * rng.random(), g * .3 * (.5 + .5 * rng.random()), rng.uniform(-.6, .6), int(rng.choice(notas)))
def confusao(t, g, p, d=1.1, **k):
    for i in range(int(d * 22)): m, q = tempo(.1); f = rng.uniform(190, 620); fx.por(np.sin(2 * np.pi * f * q + 2.5 * np.sin(2 * np.pi * rng.uniform(4, 13) * q)) * np.sin(np.pi * q / q[-1]) ** 2, t + d * i / (d * 22), g * .06, rng.uniform(-.8, .8))
TIPOS = {f.__name__: f for f in (batida, pedra, estalo, sino, passagem, gota, carimbo, rolar, subida, brilho, confusao)}
for e in cfg['efeitos']:
    k = {a: b for a, b in e.items() if a not in ('tipo', 't', 'g', 'pan')}
    for t in (e['t'] if isinstance(e['t'], list) else [e['t']]): TIPOS[e['tipo']](t, e.get('g', 1), e.get('pan', 0), **k)
fx.x += np.array([conv(eco.x[k], ir[k]) for k in (0, 1)])

# ---------- mistura: a voz abre espaço para ela
V = np.zeros(N); v = ler(VOZ, 'highpass=f=75,equalizer=f=250:t=q:w=1.1:g=-1.5,equalizer=f=3600:t=q:w=1.2:g=2.5,acompressor=threshold=-30dB:ratio=3:attack=8:release=140:makeup=4,alimiter=limit=0.9'); V[:len(v)] = v[:N]
e = lp(np.abs(V), 6); e = np.clip(e / np.percentile(e, 85), 0, 1); duck = 1 - .42 * e
V *= .13 / rms(V[np.abs(V) > .01 * np.abs(V).max()]); mus.x *= .052 / rms(mus.x); fade = np.clip((D - T) / 1.6, 0, 1) * np.clip(T / .05, 0, 1)
MUS = mus.x * duck * env(cfg.get('volume_musica') or [[0, 1], [D, 1]]); FX = fx.x * (.55 + .45 * duck) * .95 * cfg.get('volume_efeitos', 1); out = (V + MUS + FX) * fade; out *= .85 / np.abs(out).max(); bruto = SAIDA + '.bruto.f32'; out.T.astype('<f4').tofile(bruto)

# ---------- volume final: -14 LUFS, pico até -1,3 dB
ent = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', bruto]; r = sp.run(['ffmpeg', '-hide_banner', *ent, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; m = json.loads(re.search(r'\{[^{}]*\}\s*$', r.strip()).group(0))
g = -14 - float(m['input_i']); sp.run(['ffmpeg', '-v', 'error', '-y', *ent, '-af', f'volume={g}dB,aresample=176400,alimiter=limit=0.84:attack=3:release=60:level=disabled,aresample=48000', '-c:a', 'pcm_s16le', SAIDA], check=True)
import os; os.remove(bruto)
def nivel(x, a, b): return 20 * np.log10(rms(x[..., int(a * SR):int(b * SR)]) + 1e-9)
print('nível por trecho (voz / música / efeitos):')
for a in np.arange(0, D - 5, 8): print(f'  {a:4.0f}s  {nivel(V, a, a + 8):6.1f} {nivel(MUS, a, a + 8):6.1f} {nivel(FX, a, a + 8):6.1f}')
