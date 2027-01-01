"""Cria dev/index.html, a única diferença entre a página pública e a do desenvolvedor."""
from pathlib import Path
a = Path(__file__).parent; s = (a / 'index.html').read_text()
def t(x, y):
    global s
    assert s.count(x) >= 1, x
    s = s.replace(x, y)
t('<html lang="pt-BR">', '<html lang="pt-BR" data-dev>'); t('<title>Terra Solta 2</title>', '<title>Terra Solta 2 (desenvolvedor)</title>')
t('Terra Solta<b>2</b></h1>', 'Terra Solta<b>2</b><em>dev</em></h1>')
t('Jogo de motocross 3D para navegador,', 'Versão do desenvolvedor, com tudo liberado, do jogo de motocross 3D para navegador,')
t('abre fases, compra motos e roupas com moedas do próprio jogo', 'usa todas as fases, motos e roupas já abertas')
(a / 'dev').mkdir(exist_ok=True); (a / 'dev' / 'index.html').write_text(s)
