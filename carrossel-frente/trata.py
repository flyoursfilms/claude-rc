"""trata.py <pasta com frenteN.png e maskN.png>: dá a cor de cada slide, recorta a pessoa e cria o grão."""
import sys, numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]; r = np.random.default_rng(3)


def curva(x, c, m=.5):
    return np.clip(1 / (1 + np.exp(-c * (x - m))), 0, 1)


for k in (1, 2, 3, 4):
    try:
        m = Image.open(f'{D}/mask{k}.png').convert('L')
    except FileNotFoundError:
        continue
    a = np.asarray(Image.open(f'{D}/frente{k}.png').convert('RGB')).astype(float) / 255
    L = a @ [.35, .5, .15]
    if k == 1:
        g = np.clip((a @ [.75, .3, -.05]), 0, 1); g = .02 + .98 * curva(g, 7.5, .56); a = np.repeat(g[..., None], 3, 2)
    if k == 2:
        g = np.clip((a @ [.8, .25, -.05]), 0, 1); g = .02 + .98 * curva(g, 7, .5); a = np.repeat(g[..., None], 3, 2)
    if k == 3:
        s = L[..., None] + (a - L[..., None]) * .8; a = np.clip(s * [.86, .97, 1.05], 0, 1) ** 1.12; a = a * .95 + .02
    if k == 4:
        s = L[..., None] + (a - L[..., None]) * 1.05; a = np.clip(s * [1.04, .98, .94], 0, 1) ** 1.3
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).resize((1080, 1620), Image.LANCZOS)
    im.save(f'pecas/foto{k}.webp', quality=95)
    al = m.resize((1080, 1620), Image.LANCZOS).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    p = im.convert('RGBA'); p.putalpha(al); p.save(f'pecas/pessoa{k}.webp', quality=95)
for nome, forca, borra in (('forte', 34, .75), ('leve', 17, .75)):
    n = Image.fromarray(np.clip(128 + r.normal(0, 70, (1350, 1080)), 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(borra))
    n = (np.asarray(n).astype(float) - 128); n = n / n.std()
    o = np.zeros((1350, 1080, 4), 'uint8'); o[..., :3] = np.where(n > 0, 255, 0)[..., None]; o[..., 3] = np.clip(abs(n) * forca, 0, 200)
    Image.fromarray(o).save(f'pecas/grao-{nome}.png')
