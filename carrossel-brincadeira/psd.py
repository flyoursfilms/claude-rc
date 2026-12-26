"""python3 psd.py -> psd/slide-NN.psd, uma camada por folha, na mesma ordem (a primeira fica embaixo)."""
import glob, os
from PIL import Image
from psd_tools import PSDImage
from psd_tools.api.layers import PixelLayer
os.makedirs('psd', exist_ok=True)
for pasta in sorted(glob.glob('folhas/s*')):
    psd = PSDImage.new('RGB', (1080, 1350))
    for f in sorted(glob.glob(f'{pasta}/*.png')):
        im = Image.open(f).convert('RGBA'); caixa = im.getbbox()
        if caixa:
            psd.append(PixelLayer.frompil(im.crop(caixa), psd, os.path.basename(f)[:-4], caixa[1], caixa[0]))
    psd.save(f'psd/slide-{pasta[-2:]}.psd')
