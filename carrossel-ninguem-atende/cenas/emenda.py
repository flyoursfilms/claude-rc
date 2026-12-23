"""Costura os 7 slides numa faixa só e corta de volta. uso: python emenda.py pasta-dos-renders ceu.webp fogo.png pasta-de-saida
Perto de cada divisa a luz de um slide se funde na do outro, então o objeto cortado continua igual do outro lado."""
import os
import sys
import numpy as np
from PIL import Image
L, A, M, N = 1080, 1350, 240, 7


def lin(s):
    return np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4)


def srgb(c):
    return np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)


def costura(pasta):
    faixa = np.zeros((A, L * N + 2 * M, 4), 'f')
    for k in range(1, N + 1):
        im = Image.open(os.path.join(pasta, f'cena{k}.webp')).convert('RGBA').resize((L + 2 * M, A), Image.LANCZOS)
        a = np.asarray(im).astype('f') / 255
        a = np.concatenate([lin(a[..., :3]) * a[..., 3:], a[..., 3:]], -1)
        x = np.arange(L + 2 * M, dtype='f')
        e = np.clip(x / (2 * M), 0, 1) if k > 1 else np.ones_like(x)
        d = np.clip((L + 2 * M - 1 - x) / (2 * M), 0, 1) if k < N else np.ones_like(x)
        w = (e * e * (3 - 2 * e)) * (d * d * (3 - 2 * d))
        faixa[:, (k - 1) * L:(k - 1) * L + L + 2 * M] += a * w[None, :, None]
    faixa = faixa[:, M:M + L * N]
    faixa[..., :3] = srgb(faixa[..., :3] / np.clip(faixa[..., 3:], 1e-4, None))
    return (np.clip(faixa, 0, 1) * 255 + .5).astype('uint8')


if __name__ == '__main__':
    pasta, ceu, fogo, sai = sys.argv[1:5]
    os.makedirs(sai, exist_ok=True)
    c = Image.open(ceu).convert('RGB').resize((L * N, A), Image.LANCZOS)
    f = Image.fromarray(costura(pasta))
    for k in range(N):
        cx = (k * L, 0, k * L + L, A)
        c.crop(cx).save(os.path.join(sai, f'ceu{k + 1}.webp'), quality=93, method=5)
        f.crop(cx).save(os.path.join(sai, f'cena{k + 1}.webp'), quality=92, method=5)
    Image.open(fogo).convert('RGB').save(os.path.join(sai, 'fogo.webp'), quality=92, method=5)
