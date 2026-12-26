"""Os 7 slides em blocos de montar. Quem chama é renderiza.sh (ele põe motor3d no caminho do Python).
Um muro só atravessa a faixa: cai no 1, está no chão no 2 e no 3, sobe no 4 e no 5, fica pronto no 6. A fiada de baixo (o alicerce) é verde-limão."""
import os
import sys
import time
from blocos import *  # noqa: F401,F403
import pecas3d
from objetos import livro
CAPA = os.path.join(os.path.dirname(pecas3d.__file__), '..', 'motor', 'marca', 'capa-guia.jpg')
LIMAO = '#ddff00'
RM = 15.0                                # distância do muro
COL = P / RM / math.radians(GRAU)        # largura de um pino, em slides
U0 = pix(1, 84 + 13)
AR = {1: '#1b2c4d', 2: '#24385a', 3: '#3d4a74', 4: '#8a6f8e', 5: '#e0a07c', 6: '#f0c890', 7: '#bfe0ea'}
CHAO_ = {1: ('#27405c', '#223a54'), 2: ('#2c4a62', '#27435a'), 3: ('#3a5668', '#33505f'), 4: ('#5f7a55', '#577250'), 5: ('#6d9a4a', '#639043'), 6: ('#5fa83f', '#569e39'), 7: ('#55b03e', '#4ca638')}
MORRO = {1: ('#22385a', '#1c3050'), 2: ('#2a4664', '#24405c'), 3: ('#3f5878', '#38506e'), 4: ('#7a7488', '#6f6a80'), 5: ('#a48a62', '#94805a'), 6: ('#8fae58', '#7f9e4c'), 7: ('#63b04a', '#58a442')}
LUZ = {
    1: (('#3a5a90', '#22386a', '#101c3c'), '#0c1220', .75, dict(az=140, el=38, forca=1.8, cor='#a8c8ff', ang=2), dict(az=-38, el=38, forca=2.0, cor='#c4d8ff', ang=4)),
    2: (('#456a9c', '#2a4474', '#16244a'), '#0e1626', .8, dict(az=150, el=36, forca=1.8, cor='#b4ccff', ang=2), dict(az=-38, el=36, forca=2.2, cor='#d2deff', ang=4)),
    3: (('#6a78a8', '#3f4c82', '#222c58'), '#141828', .85, dict(az=160, el=32, forca=2.0, cor='#d0c4f0', ang=2), dict(az=-38, el=36, forca=2.5, cor='#e4e2ff', ang=4)),
    4: (('#e0a4a0', '#8a6c98', '#4c4a80'), '#2a2026', .85, dict(az=130, el=26, forca=2.4, cor='#ffb890', ang=2), dict(az=-38, el=34, forca=2.7, cor='#ffe6d8', ang=4)),
    5: (('#ffc498', '#d08e84', '#7a78a8'), '#3a2a1c', .9, dict(az=125, el=26, forca=2.8, cor='#ffc48c', ang=2), dict(az=-38, el=34, forca=3.0, cor='#ffecd2', ang=4)),
    6: (('#ffe2b0', '#e8c49a', '#8ab4d0'), '#3a3a1c', .95, dict(az=125, el=32, forca=2.8, cor='#ffdc9c', ang=2), dict(az=-38, el=38, forca=3.2, cor='#fff2dc', ang=3)),
    7: (('#e4f4ff', '#a8d8f0', '#62aee0'), '#34441c', 1.0, dict(az=125, el=38, forca=2.6, cor='#fff0c8', ang=2), dict(az=-38, el=42, forca=3.4, cor='#fff8ea', ang=3)),
}
EXPO = {1: .25, 2: .2, 3: .1, 4: 0, 5: -.05, 6: -.05, 7: -.05}


def mistura(a, b, t):
    f = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(x + (y - x) * t):02x}' for x, y in zip(f(a), f(b)))


def tom(tab, u):
    k = min(max(u, 1), 7)
    i = min(int(k), 6)
    return tuple(mistura(a, b, k - i) for a, b in zip(tab[i], tab[i + 1]))


PEDRA = {1: ('#3d5272', '#364a68'), 2: ('#465c7c', '#3e5472'), 3: ('#66708e', '#5c6684'), 4: ('#b08a7c', '#a47e72'), 5: ('#d8a56c', '#cc9860'), 6: ('#c98f52', '#bd8448'), 7: ('#dcb27a', '#d0a66e')}
VIVAS = ('#e2442f', '#f2b21d', '#2f7fd6', '#f4f1e6', '#e8752a', '#38a169')


# ---------- o muro ----------
def topo(c):
    """Altura do muro, em fiadas, na coluna c. Fim de cada slide: 38, 77, 116, 156, 195, 234."""
    g = _hash(c // 2, 77).integers(-1, 2)
    if c < 24:
        return 27
    if c < 38:                                                     # desaba para a direita
        return int(np.interp(c, [24, 27, 31, 37], [25, 18, 9, 3])) + g
    if c < 80:
        return max(1, [3, 1, 2, 4, 1, 1, 3, 2, 1, 1][(c // 4) % 10] + (g if c % 3 else 0))
    if c < 118:
        return max(1, [2, 1, 1, 3, 1, 2, 1][(c // 5) % 7])
    if c < 156:                                                    # sobe em degraus
        return 2 + (c - 118) // 8 + (1 if c % 6 < 2 else 0)
    if c < 194:
        return 7
    if c < 234:
        return 28 if 196 <= c else 14
    return 12 if (c // 2) % 2 else 10                              # ameias


def cel_muro():
    C = {}
    letras = {}
    for w, x0, y0, e in (('DES', 0, 18, 1), ('MON', 0, 10, 1), ('TOU', 0, 2, 1), ('52', C6, 10, 2), ('DIAS', C6 + 1, 2, 1)):
        for a, b in texto(w, e)[0]:
            letras[a + x0, b + y0] = 1
    for c in range(-14, 290):
        for l in range(topo(c)):
            u = U0 + c * COL
            if l == 0:
                C[c, l] = (LIMAO, 1)
            elif (c, l) in letras:
                C[c, l] = (LIMAO, 1, P * .8) if c < 40 else ('#fffdf4', 0, P * .8)
            else:
                q = (c + l * 5) // 11
                C[c, l] = (tom(PEDRA, round(u * 4) / 4)[q % 2], 0)
    return C


C6 = 200


# ---------- coisas ----------
def cai(k, itens, r=11.0):
    """Blocos soltos no ar: (x, y, largura, cor, giro, tomba, inclina, escala, índice)."""
    for x, y, w, c, a, b, i, e, ind in itens:
        obj(bloco(w, 2), base(pix(k, x), r, alt_pix(y, r)) @ gira(a, b, i) @ Matrix.Scale(e, 4), c, ind)


def bloco_palavra(k, x, y, palavra, w, c, a, b, i, r=9.0, e=1.9, tinta='#ffffff'):
    M = base(pix(k, x), r, alt_pix(y, r)) @ gira(a, b, i) @ Matrix.Scale(e, 4)
    obj(bloco(w, 2), M, c, 2)
    o = estampa(palavra, w * P * .94, HB * .92, tinta, .62)
    o.matrix_world = M @ Matrix.Translation((0, -P * 1.0 - .002, HB * .5))
    o.pass_index = 2


def queda1():
    a = PEDRA[1][0]
    cai(1, [(800, 470, 3, LIMAO, 20, 32, 15, 1, 1), (905, 610, 2, a, 50, -28, 30, 1.1, 0), (985, 420, 2, a, -30, 48, -20, 1, 0), (870, 780, 4, a, 15, 22, -14, 1, 0), (1010, 760, 2, LIMAO, 65, -35, 20, 1.05, 1), (780, 330, 2, a, -20, -30, 25, .9, 0)], 13.4)
    cai(1, [(1085, 900, 4, '#e2442f', 24, 26, 18, 1.5, 0)], 9.0)
    espalha(pix(1, 960), 13.0, 26, tom(PEDRA, 1.4) + (LIMAO,), 1.0, 3)
    espalha(pix(1, 1090), 11.4, 16, tom(PEDRA, 1.5) + ('#e2442f', '#f2b21d'), .9, 4)


def ruina2():
    espalha(pix(2, 90), 13.4, 26, tom(PEDRA, 2) + ('#8a3a34',), 1.5, 5)
    espalha(pix(2, 900), 12.8, 44, tom(PEDRA, 2.2) + ('#8a3a34', '#b98a2a'), 1.2, 6, alto=.35)
    espalha(pix(2, 1080), 9.6, 12, tom(PEDRA, 2.5) + ('#2f7fd6', '#f2b21d'), .7, 7)
    boneco(base(pix(2, 480), 12.2) @ gira(26) @ Matrix.Scale(2.0, 4), '#a8452e', jeito='ora', bracos=(62, 62), ajoelha=True, barba=True)


def queda3():
    for x, y, t, w, c, a, b, i, q in ((250, 640, 'SONO', 5, '#2f7fd6', 8, -14, 10, '#ffffff'), (740, 700, 'PAZ', 4, '#f2b21d', -12, 12, 8, '#1d1a14'), (330, 905, 'FÉ', 3, '#e2442f', 12, 10, 6, '#ffffff'), (760, 960, 'ORAÇÃO', 6, '#f4f1e6', -8, -8, 6, '#1d1a14')):
        bloco_palavra(3, x, y, t, w, c, a, b, i, tinta=q)
    cai(3, [(1080, 640, 4, '#38a169', 20, 24, 14, 1.6, 0), (520, 560, 2, '#e8752a', 40, 30, 20, 1.2, 0), (60, 800, 2, '#f4f1e6', -30, 30, 14, 1.2, 0), (545, 820, 1, '#38a169', 30, -30, 14, 1.3, 0), (960, 590, 1, '#2f7fd6', 30, 40, 14, 1.2, 0)], 10.5)
    espalha(pix(3, 520), 12.6, 36, VIVAS + tom(PEDRA, 3), 2.0, 8)


def obra4():
    E = Matrix.Scale(1.6, 4)
    A, B, C = base(pix(4, 235), 12.3) @ gira(18) @ E, base(pix(4, 610), 12.9) @ gira(-22) @ E, base(pix(4, 900), 12.2) @ gira(-14) @ E
    boneco(A, '#2f7fd6', cabelo='#2a1a12', bracos=(72, 72))
    obj(bloco(4, 2), A @ Matrix.Translation((0, -P * 2.75, 3.15 * HB)), '#f2b21d')
    boneco(B, '#e8752a', cabelo='#7a4a22', pele='#c98650', bracos=(120, 30))
    boneco(C, '#a8452e', bracos=(35, 145), barba=True)
    obj(bloco(3, 2), C @ Matrix.Translation((P * 2.7, -P * 1.35, 5.85 * HB)), '#e2442f')
    espalha(pix(4, 40), 12.0, 14, VIVAS, .6, 9)
    espalha(pix(4, 1075), 11.0, 9, VIVAS, .45, 10)
    for i, c in enumerate(('#f2b21d', '#e2442f', '#2f7fd6')):
        obj(bloco(4, 2), base(pix(4, 430), 11.6) @ gira(i * 5 - 14) @ Matrix.Scale(1.2, 4) @ Matrix.Translation((0, 0, i * HB)), c)


def raposa5():
    raposa(base(pix(5, 560), RM, CHAO + 7 * HB + P * .2) @ Matrix.Scale(1.22, 4))
    boneco(base(pix(5, 150), 12.3) @ gira(-34) @ Matrix.Scale(1.3, 4), '#38a169', cabelo='#2a1a12', bracos=(150, 20))
    boneco(base(pix(5, 1040), 12.2) @ gira(26) @ Matrix.Scale(1.3, 4), '#2f7fd6', pele='#c98650', bracos=(72, 72))
    obj(bloco(4, 2), base(pix(5, 1040), 12.2) @ gira(26) @ Matrix.Scale(1.3, 4) @ Matrix.Translation((0, -P * 2.75, 3.15 * HB)), '#f2b21d')


def festa6():
    boneco(base(pix(6, 1055), 12.4) @ gira(12) @ Matrix.Scale(1.3, 4), '#a8452e', bracos=(168, 168), barba=True)


def guia7():
    r = 10.0
    da = 2 * P / r / math.radians(GRAU)
    cores = ('#e2442f', '#f2b21d', '#2f7fd6', '#38a169')
    M0 = base(pix(7, 318), r)
    for l in range(4):                                             # 4 semanas de 7 blocos
        for i in range(7):
            dia1 = l == 3 and i == 0
            M = M0 @ Matrix.Translation(((i - 3) * 2 * P, 0, l * HB))
            obj(bloco(2, 4), M, LIMAO if dia1 else cores[l], 1 if dia1 else 0)
    o = livro(CAPA, tam_pix(430, r), .64, .15)
    poe(o, pix(7, 340), r, 0, 9, 0, -4, z=CHAO + 4 * HB + P * .2)
    arvore(pix(7, 1050), 17.5, 1, 1.0)


LUGARES = [(.5, 2.3, queda1), (1.2, 3.0, ruina2), (2.2, 4.0, queda3), (3.2, 5.0, obra4), (4.2, 6.0, raposa5), (5.2, 6.9, festa6), (6.2, 7.8, guia7)]


def cena(k):
    comeca(AR[k], 17, 62)
    m = .5 + MARGEM / 1080 + .03
    a, b = k - m, k + m
    q = [c for t in (k - .4, k, k + .4) for c in tom(CHAO_, t)]
    placas(a, b, tom(CHAO_, k))
    morros(a, b, tom(MORRO, k), alto=.62)
    muro(cel_muro(), U0, RM, a - .06, b + .06)
    for x, y, f in LUGARES:
        if a < y and b > x:
            f()
    if k <= 2:
        astro(pix(1, 905), 90, alt_pix(330, 90), tam_pix(170, 90), '#e8eefc', 1.0)
    for u, r, y, e, c, s in ((2.75, 60, 700, 2.2, '#7f8cb4', 1), (3.9, 66, 640, 2.4, '#c8a4b4', 2), (5.05, 60, 640, 2.2, '#ffd9bc', 3), (6.05, 70, 300, 2.4, '#fff0d8', 4), (7.45, 62, 690, 2.4, '#ffffff', 6)):
        if a < u + .3 and b > u - .3:
            nuvem(u, r, alt_pix(y, r), e, c, s)
    for u, r, t in ((6.55, 18.5, 0), (6.72, 21, 1), (7.3, 22, 0)):
        if a < u + .1 and b > u - .1:
            arvore(u, r, t, 1.0)
    luz(k, *LUZ[k])


from blocos import _hash  # noqa: E402

if __name__ == '__main__':
    k, destino = int(sys.argv[1]), os.path.abspath(sys.argv[2])
    esc, am = (float(sys.argv[i]) if len(sys.argv) > i else p for i, p in ((3, 1.0), (4, 40)))
    t = time.time()
    cena(k)
    print('MONTOU', k, round(time.time() - t), len(bpy.data.objects), flush=True)
    render(destino, k, MARGEM, esc, int(am), EXPO[k])
    mascara(destino[:-4] + '-m.png', k, MARGEM, esc, 12)
    print('PRONTO', k, round(time.time() - t), flush=True)
