"""Céus desenhados por código: degradê, nuvens e grão. uso: python ceu.py pasta/ [largura]"""
import os
import sys
import numpy as np
from PIL import Image


def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def tela(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def ruido2(x, y, s):
    r = np.random.default_rng(s).random((256, 256)).astype('f')
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = (x - xi).astype('f'), (y - yi).astype('f')
    u, v = u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10)
    g = lambda a, b: r[a & 255, b & 255]
    return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v


def fbm(x, y, o, s, g=.52):
    t, a, r = 0, 1.0, 0
    for i in range(o):
        c, k = np.cos(i * 1.1), np.sin(i * 1.1)  # gira cada oitava para não formar grade
        r = r + a * ruido2((x * c - y * k) * 2 ** i + 31 * i, (x * k + y * c) * 2 ** i + 17 * i, s + i)
        t += a
        a *= g
    return r / t


def passo(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ceu(L, cores, nuvens=None, brilho=None, grao=.0045, semente=1):
    """cores: [(altura 0=topo a 1=base, '#hex')]. nuvens: lista de camadas. brilho: (x, y, raio, cor, força)."""
    A = round(L * 1.25)
    Y, X = np.mgrid[0:A, 0:L].astype('f')
    X, Y = X / L, Y / L  # x de 0 a 1, y de 0 a 1.25
    v = Y / 1.25 + .012 * (fbm(X * 1.5, Y * 1.5, 3, 77) - .5)
    img = np.stack([np.interp(v, [p for p, _ in cores], [lin(c)[k] for _, c in cores]) for k in range(3)], -1)
    if brilho:
        bx, by, br, bc, bf = brilho
        d = np.hypot(X - bx, (Y - by) * 1.15) / br
        img = img + (bf * np.exp(-d * 2.2))[..., None] * lin(bc)
    for n in nuvens or []:
        e, sol = n['escala'], n.get('sol', (.6, -.8))
        px, py = X * e, Y * e * n.get('achata', 1.7)

        def dens(dx=0, dy=0):
            x, y = px + dx + n.get('x', 0), py + dy + n.get('y', 0)
            w = fbm(x * .9 + 9, y * .9, 4, n['s'] + 40) - .5
            q = fbm(x + w * n.get('torce', 1.1), y + w * .7, 8, n['s'], n.get('rug', .54))
            m = fbm(x * .33 + 3, y * .33 + 7, 2, n['s'] + 90)
            q = q + (m - .5) * n.get('grupos', .5)
            if n.get('faixa'):
                a, b, c, d = n['faixa']
                q = q - .5 * (1 - passo(a, b, Y / 1.25) * (1 - passo(c, d, Y / 1.25)))
            if n.get('lados'):  # deixa o meio livre para o texto
                q = q - n['lados'] * np.exp(-((X - .5) / n.get('vao', .27)) ** 4)
            return q
        q = dens()
        a = passo(n['corte'], n['corte'] + n['maciez'], q)
        sombra = passo(-.10, .16, dens(sol[0] * .16, sol[1] * .16) - q + (q - n['corte']) * .55)
        c = lin(n['luz']) * (1 - sombra[..., None]) + lin(n['sombra']) * sombra[..., None]
        a = (a * n.get('forca', .9))[..., None]
        img = img * (1 - a) + c * a
    g = np.random.default_rng(semente)
    r = g.normal(0, 1, (A, L))
    r = (r + np.roll(r, 1, 0) + np.roll(r, 1, 1)) / 1.7
    s = tela(img) + (r * grao)[..., None] + (g.random((A, L, 3)) - .5) / 255
    return Image.fromarray((np.clip(s, 0, 1) * 255 + .5).astype('uint8'))


CEUS = {
    '1': dict(cores=[(0, '#2f5c82'), (.3, '#3d6f94'), (.48, '#5788a6'), (.66, '#98b7c4'), (1, '#c3d0d0')],
              nuvens=[dict(escala=4.6, corte=.6, maciez=.19, luz='#f6efe4', sombra='#9db0be', s=19, grupos=.7, forca=.82, faixa=(.05, .3, .75, .9), lados=.13)]),
    '2': dict(cores=[(0, '#8b968f'), (.3, '#a9b1a6'), (.55, '#c8cbbc'), (.75, '#dcdac6'), (1, '#e0dcc6')],
              nuvens=[dict(escala=2.0, corte=.36, maciez=.42, luz='#d3d6ca', sombra='#8a958e', s=5, grupos=.35, forca=.55, achata=2.6),
                      dict(escala=3.4, corte=.52, maciez=.3, luz='#dedfd2', sombra='#98a29a', s=8, grupos=.5, forca=.45, achata=3.0)]),
    '3': dict(cores=[(0, '#1f5a86'), (.4, '#2b6a97'), (.75, '#4d88ad'), (1, '#6fa0bd')]),
    '4': dict(cores=[(0, '#22628f'), (.4, '#33759f'), (.72, '#5590b1'), (1, '#8fb8cb')],
              nuvens=[dict(escala=2.2, corte=.6, maciez=.2, luz='#f7f1e6', sombra='#b3c2cb', s=27, grupos=.8, forca=.8, faixa=(.3, .5, .8, .95), lados=.4, vao=.40)]),
    '5': dict(cores=[(0, '#0f1c22'), (.35, '#1b2f35'), (.58, '#3a4a45'), (.72, '#7d6a4b'), (.82, '#b9824c'), (1, '#c98f55')],
              nuvens=[dict(escala=2.0, corte=.5, maciez=.3, luz='#c98a5a', sombra='#26363a', s=31, grupos=.6, forca=.55, achata=4.2, faixa=(.2, .5, .85, 1), sol=(0, .9))]),
    '6': dict(cores=[(0, '#a9b8ab'), (.28, '#cfcaa6'), (.5, '#ecd092'), (.68, '#f6d596'), (1, '#f9deaa')], brilho=(.72, .80, .36, '#ffd694', .55),
              nuvens=[dict(escala=1.9, corte=.52, maciez=.28, luz='#fff0cc', sombra='#c9ab7c', s=44, grupos=.6, forca=.6, achata=4.4, faixa=(.05, .3, .7, .9), sol=(.2, .9))]),
    '7': dict(cores=[(0, '#1d2f3a'), (.25, '#3b5560'), (.48, '#7f8b7d'), (.66, '#e0b070'), (1, '#f4c98a')], brilho=(.5, .86, .42, '#ffcf87', .7),
              nuvens=[dict(escala=2.1, corte=.5, maciez=.3, luz='#ffd9a0', sombra='#6a6a62', s=52, grupos=.6, forca=.55, achata=4.6, faixa=(.15, .4, .75, .95), sol=(0, .9))]),
}

if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    L = int(sys.argv[2]) if len(sys.argv) > 2 else 1080
    for k in (sys.argv[3].split(',') if len(sys.argv) > 3 else CEUS):
        ceu(L, **CEUS[k]).save(os.path.join(sys.argv[1], f'ceu{k}.webp'), quality=95, method=5)
    g = np.random.default_rng(5).normal(0, 1, (675, 540))  # grão de filme, por cima do céu e da cena
    g = (g + .6 * np.roll(g, 1, 0) + .6 * np.roll(g, 1, 1)) / 1.31
    Image.fromarray(np.clip(128 + g * 34, 0, 255).astype('uint8')).save(os.path.join(sys.argv[1], 'grao.webp'), quality=95, method=5)
