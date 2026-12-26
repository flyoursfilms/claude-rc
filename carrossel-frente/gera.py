"""NÃO OLHE PRA TRÁS. Folhas de 1080x1350, de baixo para cima; o texto fica entre a foto e a pessoa recortada."""
import os
import numpy as np
import letra as T
AQUI = os.path.dirname(os.path.abspath(__file__))
COND, B, S = (f'{AQUI}/fontes/{n}.woff2' for n in ('anton-latin-400-normal', 'inter-tight-latin-700-normal', 'inter-tight-latin-600-normal'))


def svg(x, defs='', st=''):
    return f'<svg viewBox="0 0 1080 1350" style="{st}"><defs>{defs}</defs>{x}</svg>'


def quad(cs, ret, q, extra):
    f = T.homografia(ret, q); return T.caminho_svg([f(c) for c in cs], extra)


def solta(texto, x, y, tam, extra, fonte=B, aperto=-.055, meio=False):
    cs, w = T.linha(texto, fonte, tam, aperto); x -= w / 2 if meio else 0
    return T.caminho_svg([c + (x, y) for c in cs], extra)


def grad(i, cores, x1=0, y1=0, x2=1, y2=0):
    return f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">' + ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in cores) + '</linearGradient>'


def foto(k, y): return f'<img src="pecas/foto{k}.webp" style="left:0;top:{y}px">'
def pessoa(k, y, x=0, st=''): return f'<img src="pecas/pessoa{k}.webp" style="left:{x}px;top:{y}px;{st}">'
def cheio(css): return f'<div style="position:absolute;inset:0;background:{css}"></div>'
def grao(n): return f'<img src="pecas/grao-{n}.png" style="left:0;top:0">'


def slide(k, cam):
    return f'<section class="s" id="s{k}">' + ''.join(f'<div class="folha" data-nome="{i:02d}-{n}">{h}</div>' for i, (n, h) in enumerate(cam, 1)) + '</section>\n'


# 1. as duas paredes de letra fogem para trás do capacete
Y = -92
e, we = T.linha('NÃO OLHE', COND, 300, .012); d, wd = T.linha('PRA TRÁS!', COND, 300, .012)
cap = -300 * .865
t1 = quad(e, (0, cap, we, 0), [(44, 236), (512, 300), (512, 492), (44, 700)], 'fill="#060606"')
t1 += quad(d, (0, cap, wd, 0), [(550, 300), (1036, 236), (1036, 700), (550, 492)], 'fill="#060606"')
rot = solta('seu passado', 548, 0, 21, 'fill="#fff"', S, -.02)
s = slide(1, [
    ('foto', foto(1, Y)),
    ('luz-do-ceu', cheio('radial-gradient(760px 420px at 50% 36%,rgba(255,255,255,.55),transparent 75%)')),
    ('vinheta', cheio('linear-gradient(rgba(0,0,0,.42),transparent 30%)')),
    ('texto-atras', svg(t1, st='filter:blur(.5px)')),
    ('pessoa', pessoa(1, Y)),
    ('visor-seu-passado', svg('<path d="M504 768 L540 742" stroke="#fff" stroke-width="2.5"/><rect x="536" y="718" width="156" height="38" rx="19" fill="#0a0a0a"/>' + solta('seu passado', 614, 745, 26, 'fill="#fff"', S, -.02, True))),
    ('assinatura', svg(solta('O Baiano Cristão™', 838, 912, 25, 'fill="#111" opacity=".8"'))),
    ('grao', grao('forte')),
])

# 2. bloco que foge para dentro do corpo, com rastro
Y = -200
cs, r = T.bloco([('Quem voltar', 128), ('um slide', 128), ('vai ter que', 128), ('mandar esse', 128), ('versículo pra', 128), ('um amigo.', 128)], B, .83, 'd')
s += slide(2, [
    ('foto', foto(2, Y)),
    ('nevoa', cheio('linear-gradient(90deg,rgba(255,255,255,.5),transparent 65%)')),
    ('assinatura-atras', svg(solta('O Baiano Cristão™', 622, 240, 46, 'fill="#777" opacity=".55"'))),
    ('texto-atras', svg(quad(cs, r, [(44, 300), (606, 430), (584, 812), (84, 1120)], 'fill="#070707"'), st='filter:blur(.5px)')),
    ('rastro-3', pessoa(2, Y, 54, 'opacity:.35;filter:blur(1.5px)')),
    ('rastro-2', pessoa(2, Y, 36, 'opacity:.6;filter:brightness(1.7) blur(.6px)')),
    ('rastro-1', pessoa(2, Y, 18, 'filter:brightness(1.35)')),
    ('pessoa', pessoa(2, Y)),
    ('grao', grao('forte')),
])

# 3. versículo no céu, saindo de trás do capacete
Y = -120
cs, r = T.bloco([('“Esquecendo-me das', 100), ('coisas que ficaram', 100), ('para trás e avançando', 100), ('para as que estão', 100), ('adiante, prossigo', 100), ('para o alvo...”', 100)], B, .86, 'd')
s += slide(3, [
    ('foto', foto(3, Y)),
    ('nuvem-clara', cheio('radial-gradient(560px 380px at 70% 34%,rgba(225,236,246,.5),transparent 75%)')),
    ('vinheta', cheio('radial-gradient(900px 1000px at 55% 45%,transparent 60%,rgba(4,10,22,.5))')),
    ('texto-atras', svg(quad(cs, r, [(316, 330), (1036, 180), (1036, 770), (316, 618)], 'fill="url(#g)"'), grad('g', [(0, '#22303f', .55), (.35, '#101820', .95), (1, '#05080c', 1)], 330, 0, 900, 0), 'filter:blur(.4px)')),
    ('referencia', svg(solta('Filipenses 3:13-14', 764, 906, 34, 'fill="#0a0f15"'))),
    ('pessoa', pessoa(3, Y)),
    ('assinatura', svg(solta('O Baiano Cristão™', 838, 1262, 25, 'fill="#10161d" opacity=".75"'))),
    ('grao', grao('leve')),
])

# 4. 28 gigante atrás, letra encavalada na frente, livro de pé no sal
Y = -110
g4 = grad('a', [(0, '#fff', 1), (.5, '#fff', .97), (.8, '#ffe9c8', .4), (1, '#ffd9a0', 0)], 0, 250, 0, 810) + grad('b', [(0, '#fff', .25), (.5, '#fff', 1)], 90, 0, 420, 0)
dois, w2 = T.linha('2', B, 800, 0); oito, w8 = T.linha('8', B, 800, 0)
s += slide(4, [
    ('foto', foto(4, Y)),
    ('vinheta', cheio('linear-gradient(rgba(4,12,34,.55),transparent 45%)')),
    ('28-atras', svg(T.caminho_svg([c + (62, 800) for c in dois], 'fill="url(#a)"') + T.caminho_svg([c + (1030 - w8, 800) for c in oito], 'fill="url(#a)"'), g4)),
    ('frase-de-cima', svg(solta('Agora são', 84, 196, 92, 'fill="url(#b)"'), g4)),
    ('pessoa', pessoa(4, Y)),
    ('dias-na-frente', svg(solta('dias', 640, 868, 190, 'fill="#fff"') + solta('só pra frente.', 652, 922, 58, 'fill="#fff"'), st='filter:drop-shadow(0 4px 16px rgba(10,16,40,.55))')),
    ('sombra-do-livro', cheio('radial-gradient(190px 26px at 215px 1262px,rgba(20,10,8,.75),transparent)')),
    ('livro', '<div style="position:absolute;inset:0;perspective:1100px;perspective-origin:50% 70%"><img src="pecas/capa-guia.jpg" style="position:absolute;left:84px;top:896px;width:248px;height:364px;object-fit:cover;border-radius:3px 8px 8px 3px;transform:rotateY(24deg);filter:brightness(.93);box-shadow:-7px 2px 0 #d9cdb8,-9px 3px 14px rgba(0,0,0,.5)"></div>'),
    ('card', '<div style="position:absolute;left:676px;top:1040px;width:356px;height:226px;border-radius:26px;background:rgba(14,14,20,.78);border:1.5px solid rgba(255,255,255,.22)"></div>'),
    ('texto-do-card', '<div style="position:absolute;left:702px;top:1062px;width:310px;font:600 24px/1.22 IT;letter-spacing:-.02em"><b style="font-weight:700;font-size:28px;line-height:1.08;display:block;margin-bottom:9px">O Guia Para se tornar uma Pessoa Melhor</b>Um passo por dia, 4 semanas.</div>'),
    ('botao', '<div style="position:absolute;left:702px;top:1192px;width:304px;height:54px;border-radius:30px;background:#ddff00;color:#0a0a0a;font:700 29px/53px IT;letter-spacing:-.03em;text-align:center">link na bio</div>'),
    ('assinatura', svg(solta('O Baiano Cristão™', 84, 1316, 25, 'fill="#fff" opacity=".75"'))),
    ('grao', grao('leve')),
])
css = """@font-face{font-family:IT;font-weight:700;src:url(fontes/inter-tight-latin-700-normal.woff2)}@font-face{font-family:IT;font-weight:600;src:url(fontes/inter-tight-latin-600-normal.woff2)}
*{margin:0;box-sizing:border-box}body{background:#000;color:#fff}.s{position:relative;width:1080px;height:1350px;overflow:hidden;isolation:isolate}.folha{position:absolute;inset:0}.folha>img,.folha>svg{position:absolute}.folha>svg{inset:0;width:1080px;height:1350px}"""
open(f'{AQUI}/carrossel.html', 'w').write(f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>{css}</style><body>\n{s}<script>window.pronto=(async()=>{{await Promise.all([600,700].map(p=>document.fonts.load(p+" 40px IT")));await Promise.all([...document.images].map(i=>i.decode()));}})();</script></html>')
