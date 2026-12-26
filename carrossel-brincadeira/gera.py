"""Monta carrossel.html. Cada div.folha é uma camada transparente de 1080x1350, na ordem de baixo para cima."""
import random, os
AQUI = os.path.dirname(os.path.abspath(__file__))


def folha(n, h):
    return f'<div class="folha" data-nome="{n}">{h}</div>'


def fundo(k, brilho=1.0):
    return f'<img src="pecas/fundo{k}.webp" style="left:0;top:-135px;width:1080px;height:1620px;filter:brightness({brilho})">'


def heroi(k, esq, topo, alt):
    return f'<img src="pecas/cavaleiro{k}.webp" style="left:{esq}px;top:{topo}px;height:{alt}px;filter:drop-shadow(0 18px 24px rgba(0,0,0,.5))">'


def grad(css):
    return f'<div style="position:absolute;inset:0;background:{css}"></div>'


def pontos(k, cor, n, petala=False):
    g = random.Random(k)
    o = ''
    for _ in range(n):
        x, y, r = g.uniform(0, 1080), g.uniform(120, 1330), g.uniform(3, 11 if petala else 5)
        o += (f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r:.1f}" ry="{r * .55:.1f}" transform="rotate({g.uniform(0, 180):.0f} {x:.0f} {y:.0f})" opacity="{g.uniform(.45, .9):.2f}"/>')
    return f'<svg viewBox="0 0 1080 1350" fill="{cor}">{o}</svg>'


def bloco(estilo, linhas):
    return f'<div class="tx" style="{estilo}">' + ''.join(f'<span style="{s}">{t}</span>' for t, s in linhas) + '</div>'


def slide(k, camadas):
    camadas.append(('grao', '<div style="position:absolute;inset:0;background:url(pecas/grao.webp);opacity:.05"></div>'))
    return f'<section class="s" id="s{k}">' + ''.join(folha(f'{i:02d}-{n}', h) for i, (n, h) in enumerate(camadas, 1)) + '</section>\n'


s = slide(1, [
    ('fundo', fundo(1)),
    ('clarao', grad('radial-gradient(520px 420px at 50% 36%,rgba(190,235,245,.22),transparent 70%)')),
    ('cavaleiro', heroi(1, 575, 540, 700)),
    ('petalas', pontos(1, '#ff6f9f', 55, True)),
    ('sombra', grad('radial-gradient(720px 250px at 36% 49%,rgba(5,20,35,.62),transparent 72%),linear-gradient(transparent 80%,rgba(2,10,18,.6))')),
    ('texto', bloco('left:64px;top:580px', [('A brincadeira', 'font-size:112px'), ('agora é essa…', 'font-size:96px;font-style:italic;transform:scale(1.18,.66) skewX(-8deg);transform-origin:left top;margin-top:6px')])),
    ('assinatura', '<svg viewBox="0 0 1080 1350" fill="#fff" opacity=".75"><path id="arco" d="M700 560 Q810 480 920 560" fill="none"/><text font-family="IT" font-weight="600" font-size="28"><textPath href="#arco" startOffset="50%" text-anchor="middle">@obaianocristao</textPath></text></svg>'),
])
s += slide(2, [
    ('fundo', fundo(2)),
    ('cavaleiro', heroi(2, 110, 430, 940)),
    ('sombra', grad('radial-gradient(520px 430px at 74% 40%,rgba(6,18,40,.55),transparent 72%),linear-gradient(transparent 84%,rgba(0,0,0,.45))')),
    ('texto', '<div style="position:absolute;inset:0;perspective:900px;perspective-origin:50% 40%">' + bloco(
        'right:76px;top:340px;text-align:right;transform:rotateY(-27deg) rotate(-13deg);transform-origin:right center',
        [('Quem se', 'font-size:98px'), ('mexer, vai', 'font-size:112px'), ('espalhar o', 'font-size:118px'), ('versículo.', 'font-size:126px')]) + '</div>'),
    ('assinatura', '<div class="arroba" style="left:40px;top:880px;transform:rotate(-90deg)">@obaianocristao</div>'),
])
s += slide(3, [
    ('fundo', fundo(3, .92)),
    ('cavaleiro', heroi(3, 470, 610, 750)),
    ('brilhos', pontos(3, '#bfe4ff', 40)),
    ('sombra', grad('radial-gradient(640px 520px at 34% 37%,rgba(2,8,26,.72),transparent 75%)')),
    ('texto', '<div style="position:absolute;inset:0;perspective:1100px">' + bloco(
        'left:48px;top:236px;width:760px;text-align:center;font-weight:800;font-size:47px;line-height:1.17;transform:rotateY(24deg) rotate(9deg);transform-origin:left center',
        [('Efésios 4:31-32', 'font-size:56px;font-weight:900;color:#ddff00;margin-bottom:10px'),
         ('“Abandonem toda amargura,', ''), ('todo ódio e toda raiva. Nada de', ''), ('gritarias, insultos e maldades!', ''),
         ('Pelo contrário, sejam bons e', ''), ('atenciosos uns para com os outros.', ''), ('E perdoem uns aos outros, assim', ''),
         ('como Deus, por meio de Cristo,', ''), ('perdoou vocês.”', '')]) + '</div>'),
    ('assinatura', '<div class="arroba" style="left:250px;top:1010px;transform:rotate(-28deg)">@obaianocristao</div>'),
])
livro = ('<div style="position:absolute;inset:0;perspective:1400px"><img src="pecas/capa-guia.jpg" style="position:absolute;left:104px;top:694px;width:290px;height:430px;object-fit:cover;'
         'border-radius:4px 10px 10px 4px;transform:rotateY(20deg) rotate(-4deg);box-shadow:-18px 24px 44px rgba(0,0,0,.6)"></div>')
s += slide(4, [
    ('fundo', fundo(4)),
    ('cavaleiro', heroi(4, 620, 130, 560)),
    ('sombra', grad('linear-gradient(rgba(20,10,4,.72),rgba(20,10,4,.35) 34%,transparent 52%)')),
    ('chamada', bloco('left:64px;top:100px', [('Agora você', 'font-size:74px'), ('tem um', 'font-size:74px'), ('desafio:', 'font-size:74px'), ('28 DIAS', 'font-size:158px;color:#ddff00;margin-top:12px'), ('pra se tornar uma', 'font-size:50px;margin-top:6px'), ('pessoa melhor.', 'font-size:50px;margin-top:4px')])),
    ('card', '<div style="position:absolute;left:56px;top:660px;width:968px;height:510px;border-radius:36px;background:rgba(12,10,9,.82);border:2px solid rgba(255,230,180,.28);box-shadow:0 30px 70px rgba(0,0,0,.55)"></div>'),
    ('ebook', livro),
    ('texto-do-card', '<div style="position:absolute;left:452px;top:712px;width:520px;font-size:33px;line-height:1.32;font-weight:600"><b style="font-weight:900;font-size:42px;line-height:1.12;display:block;margin-bottom:18px">O Guia Para se tornar uma Pessoa Melhor</b>Um passo por dia, com reflexão, exercício e desafio, num plano de 4 semanas pra investir na mudança que você quer.</div>'),
    ('botao', '<div style="position:absolute;left:452px;top:1050px;background:#ddff00;color:#0b0b0b;font-weight:900;font-size:40px;padding:22px 40px;border-radius:60px">LINK NA BIO →</div>'),
    ('assinatura', '<div class="arroba" style="left:0;width:1080px;text-align:center;top:1250px">@obaianocristao</div>'),
])
html = ('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><link rel="stylesheet" href="carrossel.css"><body>\n' + s +
        "<script>window.pronto=(async()=>{await Promise.all(['600','800','900'].map(p=>document.fonts.load(`${p} 40px IT`,'ÃÉçê')));await Promise.all([...document.images].map(i=>i.decode()));})();</script></html>")
open(f'{AQUI}/carrossel.html', 'w').write(html)
