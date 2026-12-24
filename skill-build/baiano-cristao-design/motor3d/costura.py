"""Costura os slides numa faixa só e corta de volta.
uso: python costura.py pasta-dos-renders pasta-de-saida [luzes.json] [escala]
Lê cena1.png, cena1-m.png... Perto de cada divisa a luz de um slide se funde na do outro, então o objeto cortado continua igual do outro lado.
Se houver ceu.webp na pasta (firmamento.py), ele sai cortado em ceuN.webp.
Sai: cenaN.webp (o cenário), frenteN.webp (só o que passa na frente do texto) e raiosN.webp (feixes de luz, para somar por cima).
luzes.json: [{"u": 1.4, "y": 420, "cor": "#bfe6ff", "forca": .6, "alcance": 1.4, "corte": .25}, ...] = de onde saem os feixes."""
import json
import os
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
L, A, M = 1080, 1350, 240


def lin(s):
    return np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4)


def srgb(c):
    return np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)


def tinge(im, w):
    """Leva o que é verde-limão ao tom exato da marca, guardando a luz do render."""
    y = im[..., :3] @ np.array([.299, .587, .114], 'f')
    t = [0, .24, .45, .63, .77, .90, 1]
    c = np.array([[40, 54, 0], [84, 110, 0], [146, 180, 0], [200, 234, 0], [221, 255, 0], [235, 255, 110], [255, 255, 255]], float) / 255
    n = np.stack([np.interp(y, t, c[:, i]) for i in range(3)], -1)
    return (im[..., :3] * (1 - w[..., None]) + n * w[..., None]).astype('f')


def pesos(k, N):
    x = np.arange(L + 2 * M, dtype='f')
    e = np.clip(x / (2 * M), 0, 1) if k > 1 else np.ones_like(x)
    d = np.clip((L + 2 * M - 1 - x) / (2 * M), 0, 1) if k < N else np.ones_like(x)
    return (e * e * (3 - 2 * e)) * (d * d * (3 - 2 * d))


def costura(pasta, N):
    """Devolve a faixa RGBA (0..1) e a máscara do que fica na frente."""
    faixa, frente = np.zeros((A, L * N + 2 * M, 4), 'f'), np.zeros((A, L * N + 2 * M), 'f')
    for k in range(1, N + 1):
        le = lambda s: np.asarray(Image.open(os.path.join(pasta, f'cena{k}{s}.png')).convert('RGBA').resize((L + 2 * M, A), Image.LANCZOS)).astype('f') / 255
        a, m = le(''), le('-m')
        rgb = lin(tinge(a, m[..., 0] * (m[..., 3] > 0)))
        w = pesos(k, N)[None, :]
        s = slice((k - 1) * L, (k - 1) * L + L + 2 * M)
        faixa[:, s] += np.concatenate([rgb * a[..., 3:], a[..., 3:]], -1) * w[..., None]
        frente[:, s] += m[..., 1] * m[..., 3] * w
    faixa, frente = faixa[:, M:M + L * N], frente[:, M:M + L * N]
    faixa[..., :3] = srgb(faixa[..., :3] / np.clip(faixa[..., 3:], 1e-4, None))
    return np.clip(faixa, 0, 1), np.clip(frente, 0, 1)


def feixes(faixa, luzes):
    """Raios de luz entre as árvores: borra a claridade do fundo em linha reta, para longe de cada fonte. Feito em 1/4 do tamanho."""
    p = np.asarray(Image.fromarray((faixa[..., :3] * 255).astype('uint8')).resize((faixa.shape[1] // 4, A // 4), Image.BOX)).astype('f') / 255
    H, W = p.shape[:2]
    y = lin(p) @ np.array([.2126, .7152, .0722], 'f')
    Y, X = np.mgrid[0:H, 0:W].astype('f')
    sai = np.zeros((H, W, 3), 'f')
    for q in luzes:
        cx, cy, R = (q['u'] - .5) * L / 4, q['y'] / 4, q.get('alcance', 1.4) * L / 4
        b = np.clip(y - q.get('corte', .1), 0, None) * np.exp(-(((X - cx) ** 2 + (Y - cy) ** 2) / (R * .55) ** 2))
        ac, w = np.zeros((H, W), 'f'), 0
        for i in range(72):
            f = 1 - .85 * i / 72
            ac += map_coordinates(b, [cy + (Y - cy) * f, cx + (X - cx) * f], order=1, mode='nearest') * .985 ** i
            w += .985 ** i
        ac = gaussian_filter(ac / w, 1.1) * np.exp(-(((X - cx) ** 2 + (Y - cy) ** 2) / R ** 2))
        c = np.array([int(q['cor'][i:i + 2], 16) / 255 for i in (1, 3, 5)])
        sai += (ac / max(float(np.percentile(ac, 99.8)), 1e-4))[..., None] * c * q['forca']
    return np.clip(sai, 0, 1)


if __name__ == '__main__':
    pasta, sai = sys.argv[1:3]
    N = max([k for k in range(1, 21) if os.path.exists(os.path.join(pasta, f'cena{k}.png'))], default=0)
    falta = [f'cena{k}{s}.png' for k in range(1, N + 1) for s in ('', '-m') if not os.path.exists(os.path.join(pasta, f'cena{k}{s}.png'))]
    if not N or falta:
        sys.exit('Falta renderizar: ' + (', '.join(falta) or 'todos os slides'))
    os.makedirs(sai, exist_ok=True)
    f, m = costura(pasta, N)
    luzes = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else []
    r = Image.fromarray((feixes(f, luzes) * 255 + .5).astype('uint8')).resize((L * N, A), Image.BICUBIC) if luzes else None
    ceu = os.path.join(pasta, 'ceu.webp')
    ceu = Image.open(ceu).convert('RGB').resize((L * N, A), Image.LANCZOS) if os.path.exists(ceu) else None
    c = Image.fromarray(((f if f[..., 3].min() < .99 else f[..., :3]) * 255 + .5).astype('uint8'))   # com céu à parte, o fundo fica transparente
    fr = Image.fromarray((np.concatenate([f[..., :3], m[..., None]], -1) * 255 + .5).astype('uint8'))
    for k in range(N):
        cx = (k * L, 0, k * L + L, A)
        c.crop(cx).save(os.path.join(sai, f'cena{k + 1}.webp'), quality=92, method=4)
        fr.crop(cx).save(os.path.join(sai, f'frente{k + 1}.webp'), quality=92, method=4)
        if ceu:
            ceu.crop(cx).save(os.path.join(sai, f'ceu{k + 1}.webp'), quality=93, method=4)
        if r:
            r.crop(cx).save(os.path.join(sai, f'raios{k + 1}.webp'), quality=88, method=4)
    print('COSTURADO', N, 'slides')
