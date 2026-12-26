"""TERMINA A PROVA. Folhas de baixo para cima: foto, luz, palavra gigante, pessoa recortada, texto pequeno, grão mínimo."""
import os
import letra as T
AQUI = os.path.dirname(os.path.abspath(__file__))
P9, P7, P6 = (f'{AQUI}/fontes/inter-tight-latin-{n}-normal.woff2' for n in (900, 700, 600))
LIMAO, CREME = '#ddff00', '#f6efdc'


def svg(x, st=''): return f'<svg viewBox="0 0 1080 1350" style="{st}">{x}</svg>'


def larga(texto, y, x0, x1, cor, fonte=P9, aperto=-.028):
    """palavra que ocupa exatamente de x0 a x1, base em y"""
    _, w = T.linha(texto, fonte, 100, aperto); tam = 100 * (x1 - x0) / w
    cs, _ = T.linha(texto, fonte, tam, aperto)
    return T.caminho_svg([c + (x0, y) for c in cs], f'fill="{cor}"')


def frase(texto, y, tam, x=80, cor=CREME, peso=700, dir=False, extra=''):
    a = ' text-anchor="end"' if dir else ''
    return f'<text x="{x}" y="{y}" font-family="IT" font-weight="{peso}" font-size="{tam}" letter-spacing="{-.03 * tam:.2f}" fill="{cor}"{a} {extra}>{texto}</text>'


def img(n): return f'<img src="pecas/{n}" style="left:0;top:0">'
def luz(css): return f'<div style="position:absolute;inset:0;background:{css}"></div>'
def slide(k, cam): return f'<section class="s" id="s{k}">' + ''.join(f'<div class="folha" data-nome="{i:02d}-{n}">{h}</div>' for i, (n, h) in enumerate(cam, 1)) + '</section>\n'


BASE = luz('linear-gradient(transparent 74%,rgba(16,20,11,.86) 96%)')
ass = ('assinatura', svg(frase('O Baiano Cristão', 1290, 28, 1000, dir=True, peso=600, extra='opacity=".75"')))
grao = ('grao-minimo', img('grao.png'))

s = slide(1, [
    ('foto', img('foto1.webp')),
    ('frase', svg(frase('Você não chegou até aqui pra', 296, 68))),
    ('palavra-atras', svg(larga('PARAR', 560, 72, 1008, LIMAO))),
    ('pessoa', img('pessoa1.webp')),
    ('sombra-base', BASE),
    ('versiculo', svg(frase('“Terminei a corrida, guardei a fé.”', 1236, 40) + frase('2 Timóteo 4:7', 1290, 28, peso=600, cor=LIMAO))),
    ass, grao])
s += slide(2, [
    ('foto', img('foto2.webp')),
    ('frase', svg(frase('Se a força acabar,', 288, 68))),
    ('palavra-atras', svg(larga('RENDE', 560, 72, 1008, LIMAO))),
    ('pessoa', img('pessoa2.webp')),
    ('sombra-base', BASE),
    ('versiculo', svg(frase('“Pois, quando sou fraco, é que sou forte.”', 1236, 40) + frase('2 Coríntios 12:10', 1290, 28, peso=600, cor=LIMAO))),
    ass, grao])
s += slide(3, [
    ('foto', img('foto3.webp')),
    ('frase', svg(frase('Ninguém termina', 372, 68))),
    ('palavra-atras', svg(larga('SOZINHO', 584, 72, 1008, LIMAO))),
    ('pessoas', img('pessoa3.webp')),
    ('sombra-base', BASE),
    ('compartilha', svg(frase('Manda pra quem tá nessa prova contigo.', 1236, 40) + frase('Eclesiastes 4:9-10', 1290, 28, peso=600, cor=LIMAO))),
    ass, grao])
s += slide(4, [
    ('foto', img('foto4.webp')),
    ('frase', svg(frase('Um passo por dia,', 104, 56))),
    ('palavra-atras', svg(larga('28 DIAS', 326, 72, 1008, LIMAO))),
    ('pessoa', img('pessoa4.webp')),
    ('sombra-do-livro', luz('radial-gradient(190px 24px at 214px 1232px,rgba(40,24,8,.7),transparent)')),
    ('livro', '<div style="position:absolute;inset:0;perspective:1100px;perspective-origin:50% 70%"><img src="pecas/capa-guia.jpg" style="position:absolute;left:80px;top:856px;width:254px;height:372px;object-fit:cover;border-radius:3px 8px 8px 3px;transform:rotateY(20deg);box-shadow:-6px 2px 0 #d9cdb8,-8px 3px 14px rgba(0,0,0,.45)"></div>'),
    ('card', '<div style="position:absolute;left:668px;top:886px;width:340px;height:342px;border-radius:28px;background:#10140b"></div>'),
    ('texto-do-card', '<div style="position:absolute;left:700px;top:918px;width:290px;font:600 28px/1.24 IT;letter-spacing:-.02em;color:#f6efdc"><b style="font-weight:700;font-size:34px;line-height:1.08;display:block;margin-bottom:14px">O Guia Para se tornar uma Pessoa Melhor</b>Reflexão, exercício e desafio.</div>'),
    ('botao', '<div style="position:absolute;left:700px;top:1138px;width:276px;height:62px;border-radius:31px;background:#ddff00;color:#10140b;font:700 31px/61px IT;letter-spacing:-.03em;text-align:center">link na bio</div>'),
    ('assinatura', svg(frase('O Baiano Cristão', 1300, 28, 1008, dir=True, peso=600, cor='#10140b', extra='opacity=".7"'))),
    grao])
css = ''.join(f'@font-face{{font-family:IT;font-weight:{p};src:url(fontes/inter-tight-latin-{p}-normal.woff2)}}' for p in (600, 700)) + '*{margin:0;box-sizing:border-box}body{background:#10140b}.s{position:relative;width:1080px;height:1350px;overflow:hidden;isolation:isolate}.folha{position:absolute;inset:0}.folha>img,.folha>svg{position:absolute}.folha>svg{inset:0;width:1080px;height:1350px}'
open(f'{AQUI}/carrossel.html', 'w').write(f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>{css}</style><body>\n{s}<script>window.pronto=(async()=>{{await Promise.all([600,700].map(p=>document.fonts.load(p+" 40px IT")));await Promise.all([...document.images].map(i=>i.decode()));}})();</script></html>')
