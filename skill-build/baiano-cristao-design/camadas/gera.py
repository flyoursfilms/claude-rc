"""Monta carrossel.html: cada elemento é uma folha (div.folha) transparente de 1080x1350. A ordem na lista é a ordem de baixo para cima."""
import math, random, re, os
AQUI = os.path.dirname(os.path.abspath(__file__))
velho = open(f'{AQUI}/texto.html').read()
fim = velho[velho.index('<script>'):]
secoes = re.findall(r'<section class="s" id="s(\d+)">(.*?)</section>', velho, re.S)
# personagem: (peça, centro x, base y, altura, espelha)
P = {1: ('acorrentado', 690, 1180, 500, 0), 2: ('celular', 790, 1170, 690, 0), 3: ('armadilha', 560, 1125, 560, 0), 4: ('luz', 780, 1150, 690, 0),
     5: ('orando', 620, 1180, 700, 0), 6: ('rompe', 610, 1160, 670, 0), 7: ('corre', 330, 1130, 560, 0), 8: ('le', 600, 1140, 640, 0),
     9: ('livre', 760, 1160, 740, 0), 10: ('amigos', 560, 1140, 650, 0), 11: ('levanta', 790, 1220, 680, 0)}
CHAO = 1110


def img(nome, cx, base, alt, extra=''):
    return f'<img src="pecas/{nome}.webp" style="left:{cx}px;top:{base - alt}px;height:{alt}px;transform:translateX(-50%) {extra}">'


def linhas(k, cx, cy):
    """Linhas de mangá saindo de trás do personagem."""
    g = random.Random(k)
    o = []
    for i in range(110):
        a = g.uniform(0, 2 * math.pi)
        r0, r1 = g.uniform(330, 560), g.uniform(900, 1500)
        w = g.uniform(.004, .013)
        p = lambda r, d: f'{cx + r * math.cos(a + d):.0f},{cy + r * math.sin(a + d):.0f}'
        o.append(f'<polygon points="{p(r0, 0)} {p(r1, w)} {p(r1, -w)}" opacity="{g.uniform(.05, .16):.2f}"/>')
    return f'<svg viewBox="0 0 1080 1350" fill="#ffe2b0">{"".join(o)}</svg>'


def brasas(k):
    g = random.Random(k * 7)
    o = ''.join(f'<circle cx="{g.uniform(0, 1080):.0f}" cy="{g.uniform(250, 1330):.0f}" r="{g.uniform(1.5, 6):.1f}" opacity="{g.uniform(.25, .85):.2f}"/>' for _ in range(55))
    return f'<svg viewBox="0 0 1080 1350" fill="#ffb04a" style="filter:blur(1.2px) drop-shadow(0 0 7px #ff8a2a)">{o}</svg>'


def caminho(k):
    """Caminho de luz que nasce onde a corrente quebra (slide 6) e vai até o livro: uma linha só na faixa inteira."""
    if k < 6:
        return ''
    ini = 700 if k == 6 else 0
    d = ' '.join(f'{x},{1092 + 26 * math.sin(((k - 1) * 1080 + x) / 270):.1f}' for x in range(ini, 1081, 12))
    return f'<svg viewBox="0 0 1080 1350" fill="none" style="filter:drop-shadow(0 0 10px #ddff00)"><polyline points="{d}" stroke="#ddff00" stroke-width="7" stroke-linecap="butt"/></svg>'


def grad(css):
    return f'<div style="position:absolute;inset:0;background:{css}"></div>'


def folha(n, h):
    return f'<div class="folha" data-nome="{n}">{h}</div>' if h else ''


saida = velho[:velho.index('<section')]
for k, corpo in secoes:
    k = int(k)
    els = re.findall(r'(<div class="(?:t|p|botao|marca)[^"]*"[^>]*>.*?</div>|<div class="(?:p|botao)"[^>]*>.*?</div>)', corpo, re.S)
    palavra = ''.join(e for e in els if re.match(r'<div class="t g', e))
    botao = ''.join(e for e in els if 'class="botao"' in e)
    marca = ''.join(e for e in els if 'class="marca"' in e)
    texto = ''.join(e for e in els if e not in palavra and e not in botao and e not in marca)
    nome, cx, base, alt, esp = P.get(k, (None, 540, CHAO, 0, 0))
    heroi = img(nome, cx, base, alt, 'scaleX(-1)' if esp else '') if nome else ''
    sombra = f'<div style="position:absolute;left:{cx - 330}px;top:{base - 70}px;width:660px;height:130px;background:radial-gradient(closest-side,rgba(0,0,0,.8),rgba(0,0,0,.4) 55%,transparent)"></div>' if nome else ''
    corrente = ''
    if k <= 6:                                                      # uma corrente só, do slide 1 ao 6
        x0 = -(k - 1) * 1080
        for i in range(9):
            x = x0 + i * 735
            if x > 1080 or x + 760 < 0 or i * 735 > 5 * 1080 + 250:
                continue
            corrente += f'<img src="pecas/corrente.webp" style="left:{x}px;top:{965 + (i % 2) * 22}px;width:760px;transform:rotate({(-1) ** i * 2}deg)">'
    frente = ''
    if k in (1, 3, 5, 6):                                           # elos grandes desfocados em primeiro plano
        x = {1: 940, 3: -260, 5: 900, 6: -300}[k]
        frente = f'<img src="pecas/corrente.webp" style="left:{x}px;top:{1180 if k != 5 else 620}px;width:560px;filter:blur(14px) brightness(.55);transform:rotate({-24 if x > 0 else 18}deg)">'
    livro = ''
    if k == 12:
        livro = ('<div style="position:absolute;left:110px;top:640px;width:400px;height:590px;perspective:1600px">'
                 '<div style="position:absolute;inset:0;transform:rotateY(16deg);transform-origin:left center;box-shadow:-22px 30px 60px rgba(0,0,0,.65),0 0 90px rgba(255,224,160,.45)">'
                 '<img src="pecas/capa-guia.jpg" style="position:static;width:400px;height:590px;object-fit:cover;border-radius:4px 10px 10px 4px"></div></div>')
    cy = base - alt * .55 if nome else 900
    h = f'<section class="s" id="s{k}">'
    h += folha('01-fundo', f'<img src="imagens/cena{k}.webp" style="inset:0;width:1080px;height:1350px;filter:blur(3.5px) brightness({.8 if k < 7 else .72}) saturate(.9)">')
    h += folha('02-sombra-de-cima', grad('linear-gradient(rgba(5,6,12,.82),rgba(5,6,12,.45) 36%,transparent 56%)'))
    h += folha('03-clarao', grad(f'radial-gradient(520px 620px at {cx}px {cy:.0f}px,rgba(255,170,80,{.30 if k < 7 else .36}),transparent 70%)'))
    h += folha('04-linhas-manga', linhas(k, cx, cy))
    h += folha('05-palavra', palavra)
    h += folha('06-sombra-do-chao', sombra)
    h += folha('07-corrente', corrente)
    h += folha('07-caminho-de-luz', caminho(k))
    h += folha('08-personagem' if nome != 'armadilha' else '08-armadilha', heroi)
    h += folha('09-livro', livro)
    h += folha('10-brasas', brasas(k))
    h += folha('11-desfoque-frente', frente)
    h += folha('12-sombra-de-baixo', grad('linear-gradient(transparent 76%,rgba(4,4,8,.82) 85%,rgba(4,4,8,.94))'))
    if k == 12:
        h += folha('12b-sombra-da-oferta', '<div style="position:absolute;left:470px;top:640px;width:760px;height:600px;background:radial-gradient(closest-side,rgba(6,7,12,.95),rgba(6,7,12,.88) 60%,transparent)"></div>')
    h += folha('13-texto', texto)
    h += folha('14-botao', botao)
    h += folha('15-assinatura', marca)
    h += folha('16-grao', '<div class="grao" style="mix-blend-mode:normal;opacity:.035"></div>')
    saida += h + '</section>\n'
open(f'{AQUI}/carrossel.html', 'w').write(saida + fim)
