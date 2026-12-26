"""Junta os slides prontos. uso: python faixa.py pasta-dos-png faixa-inteira.jpg [pasta-das-emendas]
Com a pasta das emendas, salva também emenda12.png, emenda23.png...: os 300 px de cada lado do corte, em tamanho real, para olhar se o objeto continua."""
import glob
import os
import sys
from PIL import Image
im = [Image.open(a).convert('RGB') for a in sorted(glob.glob(os.path.join(sys.argv[1], '[0-9][0-9].png')))]
f = Image.new('RGB', (1080 * len(im), 1350))
for i, a in enumerate(im):
    f.paste(a, (1080 * i, 0))
f.resize((f.width * 2 // 3, 900), Image.LANCZOS).save(sys.argv[2], quality=90)
if len(sys.argv) > 3:
    os.makedirs(sys.argv[3], exist_ok=True)
    for i in range(1, len(im)):
        f.crop((1080 * i - 300, 0, 1080 * i + 300, 1350)).save(os.path.join(sys.argv[3], f'emenda{i}{i + 1}.png'))
print(len(im), 'slides')
