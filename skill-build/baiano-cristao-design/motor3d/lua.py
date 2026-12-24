"""Lua cheia feita por código, fundo transparente. uso: python lua.py saida.webp [lado]"""
import os
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ceu import fbm  # noqa: E402
n = int(sys.argv[2]) if len(sys.argv) > 2 else 700
y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1
r = np.hypot(x, y) / .985
z = np.sqrt(np.clip(1 - r ** 2, 0, 1))
rng = np.random.default_rng(4)
sx, sy = x / (.55 + .45 * z), y / (.55 + .45 * z)
mar = np.clip((fbm(sx * 1.5 + 7, sy * 1.5 + 2, 5, 9) - .46) * 6.5, 0, 1)
h = fbm(sx * 7, sy * 7, 5, 3) * .06
raios = np.zeros_like(x)
for i in range(210):
    a, d, t = rng.uniform(0, 6.28), rng.random() ** .5 * 1.2, .012 + .11 * rng.random() ** 5
    q = np.hypot(sx - d * np.cos(a), sy - d * np.sin(a)) / t
    h += t * (.7 * np.exp(-((q - 1) / .17) ** 2) - .85 * (q < 1) * (1 - q ** 4))
    if i in (3, 40, 77):                                                      # crateras novas, com riscos claros
        th = np.arctan2(sy - d * np.sin(a), sx - d * np.cos(a))
        raios += np.exp(-np.hypot(sx - d * np.cos(a), sy - d * np.sin(a)) / .30) * (.45 + .55 * np.cos(th * 11 + i) ** 8)
    mar = np.clip(mar - .30 * np.exp(-(q / 1.7) ** 2) * (t > .055), 0, 1)
gy, gx = np.gradient(h, 2 / n)
l = np.clip(.93 - .36 * mar - .016 * gx - .016 * gy + (fbm(sx * 22, sy * 22, 3, 5) - .5) * .12 + .14 * np.clip(raios, 0, 1), .3, 1.05) * (.80 + .20 * z)
c = np.clip(l[..., None] * np.array([1.0, .985, .93]) + mar[..., None] * np.array([-.02, 0, .03]), 0, 1)
a = np.clip((1 - r) * n * .5, 0, 1)
Image.fromarray((np.concatenate([c, a[..., None]], -1) * 255 + .5).astype('uint8')).save(sys.argv[1], quality=94, method=6)
