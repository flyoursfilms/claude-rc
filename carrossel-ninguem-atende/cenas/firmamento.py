"""O céu da faixa inteira (7 slides): o dia vira noite e amanhece. uso: python firmamento.py saida.webp [escala]"""
import os
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'carrossel-nao-e-so-cansaco', 'cenas'))
from ceu import fbm, lin, passo, tela  # noqa: E402
# u: topo, alto, baixo, horizonte
CORES = {
    .5: ('#0f467c', '#19599a', '#256a9f', '#7fabbd'), 1: ('#104a80', '#1c5f9f', '#2a6fa3', '#8cb1ba'), 1.5: ('#1a5286', '#326f9b', '#658d9e', '#d0c19c'),
    2: ('#2a5a86', '#527f98', '#b3ab93', '#f0c583'), 2.5: ('#2e3f6b', '#6d5f80', '#cf8a68', '#f8b467'), 3: ('#22264f', '#533d69', '#b05a5c', '#ee8a55'),
    3.5: ('#0e1431', '#1f2150', '#4a3763', '#7d4a64'), 4: ('#050919', '#0a1330', '#13214a', '#22355f'), 4.5: ('#141b40', '#2b3266', '#6b5a86', '#a77888'),
    5: ('#4a5790', '#9a83a8', '#eaa698', '#ffcf9f'), 5.5: ('#4f7db0', '#93aecb', '#eccdb4', '#ffdca6'), 6: ('#2263a0', '#4284b5', '#9fc4d0', '#f0deb9'),
    6.5: ('#175691', '#2a6fa5', '#6ea2be', '#e2d4b3'), 7: ('#114a82', '#1c619c', '#367aa8', '#bfc6b4'), 7.5: ('#114a82', '#1c619c', '#367aa8', '#bdc4b3')}


def faixa(esc=1.0, semente=3):
    L, A = round(7560 * esc), round(1350 * esc)
    Y, X = np.mgrid[0:A, 0:L].astype('f')
    U, V = X / (1080 * esc) + .5, Y / (930 * esc)                    # V = 1 no horizonte
    us = sorted(CORES)
    pos = [0, .38, .76, 1.0]
    v = V + .03 * (fbm(U * 2.4, V * 1.6, 3, 77) - .5)
    from scipy.interpolate import PchipInterpolator
    cols = [[lin(c) for c in CORES[u]] for u in us]
    img = np.zeros((A, L, 3), 'f')
    C = PchipInterpolator(us, np.array(cols))(U[0])                  # (L, 4, 3)
    for i in range(3):
        a = np.clip((v - pos[i]) / (pos[i + 1] - pos[i]), 0, 1)[..., None]
        a = a * a * (3 - 2 * a) * .5 + a * .5
        img = C[None, :, 0] * (1 - a) + C[None, :, 1] * a if i == 0 else img * (1 - a) + C[None, :, i + 1] * a
    for gu, gv, ru, rv, c, f in ((2.50, 1.0, .62, .36, '#ffb35c', .75), (2.50, 1.03, .22, .15, '#ffd890', .8), (5.45, 1.0, .75, .40, '#ffc890', .45), (5.50, 1.03, .24, .16, '#ffe7b8', .7)):
        d = np.hypot((U - gu) / ru, (V - gv) / rv)
        img += (f * np.exp(-d * d * 1.1) * .55)[..., None] * lin(c)
    # nuvens finas: poente e nascente
    for uc, w, c1, c2, s, forca, va, vb in ((2.75, .55, '#ff9a6a', '#7a4a66', 31, .62, .42, .92), (5.15, .62, '#ffd2b0', '#a77f98', 44, .60, .40, .92), (1.45, .5, '#f4efe4', '#a9bfc8', 12, .34, .30, .86), (6.55, .6, '#fbf4e6', '#a9c4d2', 58, .40, .30, .86)):
        e = 2.0
        px, py = U * e, V * e * 4.2 + U * .5
        k = fbm(px * .9 + 9, py * .9, 4, s + 40) - .5
        q = fbm(px + k * 1.2, py + k * .8, 7, s, .55)
        q2 = fbm(px + k * 1.2 + .02, py + k * .8 + .16, 5, s, .55)
        m = np.exp(-((U - uc) / w) ** 2) * passo(va - .2, va + .1, V) * (1 - passo(vb, 1.02, V))
        a = passo(.50, .74, q + .10 * (m - .5)) * m * forca
        so = passo(-.08, .10, q2 - q)[..., None]
        img = img * (1 - a[..., None]) + (lin(c1) * (1 - so) + lin(c2) * so) * a[..., None]
    # noite: estrelas e Via Láctea
    noite = passo(3.28, 3.72, U) * (1 - passo(4.34, 4.80, U))
    alto = passo(1.02, .55, V)
    t = (U - 4) * 1.16 + (V - .42) * .42
    n = (U - 4) * -.55 + (V - .40)
    f1 = fbm(U * 6 + 4, V * 5, 6, 91)
    via = np.exp(-(n / .20) ** 2) * (.35 + 1.1 * f1) * (1 - .75 * passo(.50, .68, fbm(U * 9 + 1, V * 8 + 7, 6, 17)) * np.exp(-(n / .09) ** 2))
    img += (via * noite * alto * .060)[..., None] * lin('#8ea2ff') + (via ** 3 * noite * alto * .05)[..., None] * lin('#ffcfa8')
    rng = np.random.default_rng(semente)
    ce = np.zeros((A, L, 3), 'f')
    N = 5200
    su, sv = rng.uniform(3.25, 4.85, N), rng.uniform(0, 1.0, N)
    dens = np.exp(-(((su - 4) * -.55 + (sv - .40)) / .22) ** 2)
    ok = rng.random(N) < .35 + .65 * dens
    for a, b in zip(su[ok], sv[ok]):
        x, y = int((a - .5) * 1080 * esc), int(b * 930 * esc)
        if not (3 <= x < L - 3 and 3 <= y < A - 3):
            continue
        mag = rng.pareto(1.55) * .10 + .045
        mag = min(mag, 1.7)
        r = (.62 + .55 * min(mag, 1.2)) * max(esc, .5)
        gy, gx = np.mgrid[-3:4, -3:4]
        c = np.array([[1, .92, .82], [.85, .92, 1], [1, 1, 1]][rng.integers(3)])
        ce[y - 3:y + 4, x - 3:x + 4] += (mag * np.exp(-(gx ** 2 + gy ** 2) / (2 * r * r)))[..., None] * c
    img += ce * (noite * alto)[..., None] * .75
    g = np.random.default_rng(1)
    s = tela(np.clip(img, 0, None)) + (g.normal(0, 1, (A, L)) * .0040)[..., None] + (g.random((A, L, 3)) - .5) / 255
    return Image.fromarray((np.clip(s, 0, 1) * 255 + .5).astype('uint8'))


if __name__ == '__main__':
    faixa(float(sys.argv[2]) if len(sys.argv) > 2 else 1.0).save(sys.argv[1], quality=95, method=5)
