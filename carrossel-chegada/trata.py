"""trata.py <pasta com fN.jpg e maskN.png>: foto, pessoa recortada e um grão quase invisível."""
import sys, numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]
for k in (1, 2, 3, 4):
    im = Image.open(f'{D}/f{k}.jpg').convert('RGB').resize((1080, 1350), Image.LANCZOS)
    im.save(f'pecas/foto{k}.webp', quality=95)
    m = Image.open(f'{D}/mask{k}.png').convert('L').resize((1080, 1350), Image.LANCZOS)
    p = im.convert('RGBA'); p.putalpha(m.filter(ImageFilter.GaussianBlur(.6))); p.save(f'pecas/pessoa{k}.webp', quality=95)
n = np.random.default_rng(3).normal(0, 1, (1350, 1080))
o = np.zeros((1350, 1080, 4), 'uint8'); o[..., :3] = np.where(n > 0, 255, 0)[..., None]; o[..., 3] = np.clip(abs(n) * 4, 0, 12)
Image.fromarray(o).save('pecas/grao.png')
