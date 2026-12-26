"""12 slides numa cela de pedra. A corrente de ferro atravessa do 1 ao 6, se rompe, e um fio de luz verde-limão leva até a porta aberta no 12."""
import math
import os
import sys
import time
import panorama as pan
pan.N = 12
from prisao import *  # noqa: E402,F401,F403
import pecas3d  # noqa: E402
from objetos import livro, m_madeira, placa, tubo, torno, m_pintado  # noqa: E402
from pecas_mata import lampiao, tunica, fio  # noqa: E402
CAPA = os.path.join(os.path.dirname(pecas3d.__file__), '..', 'motor', 'marca', 'capa-guia.jpg')
R_MURO = 13.6

# ---------- luz: noite fria no começo, manhã no fim ----------
LUZ = {  # céu, força do céu, sol da frente, cor e força da tocha
    1: ('#1a2740', .35, 1.1, '#9fc0ff', '#ff9a4a', 90), 2: ('#1a2740', .35, 1.1, '#9fc0ff', '#ff9a4a', 120),
    3: ('#1d2438', .35, 1.0, '#a8b8ee', '#ff8a3a', 150), 4: ('#2b3a5c', .5, 1.3, '#c0d4ff', '#ffb060', 100),
    5: ('#262a40', .4, 1.0, '#c0c4f0', '#ffa050', 160), 6: ('#2c2c40', .45, 1.3, '#d0c8ee', '#ffa050', 180),
    7: ('#3a3448', .55, 1.6, '#f0d0c0', '#ffb060', 150), 8: ('#453a48', .6, 1.7, '#ffd8c0', '#ffb468', 150),
    9: ('#5c4a52', .7, 2.0, '#ffd0a0', '#ffc070', 120), 10: ('#6c5650', .75, 2.1, '#ffdab0', '#ffc878', 130),
    11: ('#8a7058', .85, 2.4, '#ffe4bc', '#ffd090', 90), 12: ('#b89c74', 1.0, 2.8, '#ffeecb', '#ffdca0', 80),
}
VAOS = [(pix(4, 790), .75, alt_pix(720, R_MURO), alt_pix(230, R_MURO), True),
        (pix(9, 540), 1.0, alt_pix(800, R_MURO), alt_pix(250, R_MURO), True),
        (pix(12, 330), 1.45, 1.0, alt_pix(470, R_MURO), True)]


def P(k, x, y, r):
    return ponto(pix(k, x), r, alt_pix(y, r))


def G(k, x, r, dz=.05):
    return ponto(pix(k, x), r, CHAO + dz)


def em(objs, k, x, y, r, gira=0, tomba=0, incl=0, esc=1.0, ind=2):
    poe(marca(objs, ind) if ind else objs, pix(k, x), r, 0, gira, tomba, incl, esc, z=CHAO if y is None else alt_pix(y, r))
    return objs


def cx(tam, pos, mat, raio=.015):
    from objetos import caixa
    return caixa('cx', tam, pos, mat, raio)


def tocha(k, x, y):
    r = R_MURO - .45
    mad = m_madeira('#6b4a2c', '#2e1d10')
    B = base(pix(k, x), r, alt_pix(y, r))
    a = tubo('cabo', [(0, .12, -.55), (0, 0, 0)], .055, mad, False)
    b = torno('chama', [(0, 0), (.09, .05), (.12, .16), (.07, .30), (0, .46)], m_luz('#ffab45', 9), 32)
    for o in (a, b):
        o.matrix_world = B @ o.matrix_world
    x_, y_ = lugar(pix(k, x), r - .35)
    lampada((float(x_), float(y_), alt_pix(y - 40, r)), LUZ[k][5], LUZ[k][4], .15)


def algema():
    """Argola de ferro: é o O de NOVO."""
    r = 11.0
    R = tam_pix(88, r)
    a = np.linspace(0, 2 * np.pi, 60)
    o = [tubo('argola', [(R * math.cos(t), 0, R * math.sin(t)) for t in a], tam_pix(27, r), _M['ferro']),
         cx((tam_pix(60, r), .14, tam_pix(70, r)), (0, 0, R + tam_pix(20, r)), _M['ferro'])]
    em(o, 1, 408, 752, r)
    corrente([P(1, 420, 620, r), P(1, 470, 330, 11.8), P(1, 540, -90, 12.6)], .085, .026)
    return o


def telefone(k, x, r, y=None, tela='#b9d8ff', gira=20):
    preto = m_pintado('#0c0d10', .25)
    o = [cx((.42, .82, .06), (0, 0, .04), preto, .03), cx((.36, .72, .01), (0, 0, .075), m_luz(tela, 2.2), .005)]
    em(o, k, x, y, r, gira)


def armadilha():
    r, f = 10.4, _M['ferro']
    o = []
    for lado in (-1, 1):
        a = np.linspace(0, np.pi, 40)
        arco = [(.95 * math.cos(t), lado * .62 * math.sin(t), .10 + .42 * math.sin(t)) for t in a]
        o.append(tubo('mandibula', arco, .045, f))
        for t in np.linspace(.22, np.pi - .22, 11):
            p = Vector((.95 * math.cos(t), lado * .62 * math.sin(t), .10 + .42 * math.sin(t)))
            d = Vector((-p.x * .12, -lado * .12, .17))
            o.append(tubo('dente', [tuple(p), tuple(p + d * .5), tuple(p + d)], .024, f, False))
    o.append(torno('prato', [(0, .05), (.5, .05), (.5, .11), (0, .11)], f, 40))
    o.append(tubo('eixo', [(-1.15, 0, .08), (1.15, 0, .08)], .05, f, False))
    em(o, 3, 560, 950, r, 0, 0, 0, 1.1)
    telefone(3, 560, r, 915, '#cfe4ff', 12)
    mesa(3, 560, r, 965)


def alt_y(r, z):
    """pixel y de um ponto a z metros acima do chão, à distância r"""
    return 930 - math.atan((CHAO + z - 2.0) / r) * F


def chave():
    r = 11.0
    ouro = m_pintado('#ddff00', .3)
    a = np.linspace(0, 2 * np.pi, 48)
    o = [tubo('aro', [(.26 * math.cos(t), 0, .26 * math.sin(t)) for t in a], .065, ouro),
         tubo('haste', [(0, 0, -.26), (0, 0, -1.2)], .065, ouro, False)]
    for z in (-1.0, -1.18):
        o.append(tubo('dente', [(0, 0, z), (.28, 0, z)], .055, ouro, False))
    em(o, 4, 300, 800, r, 0, 16, 0, 1.0, 1)
    tubo_ = tubo('cordao', [P(4, 298, 738, r), P(4, 440, 420, 13.2), P(4, 450, -80, 13.3)], .014, m_pintado('#8a7354', .9))
    marca([tubo_], 2)
    grade(VAOS[0][0], R_MURO - .1, VAOS[0][1], VAOS[0][2], VAOS[0][3], 5)


def lampiao_():
    r = 10.6
    o, topo = lampiao(tam_pix(150, r), 260)
    em(o, 5, 540, 900, r)
    mesa(5, 540, r, 900 + 245)


def mesa(k, x, r, y_topo):
    z = alt_pix(y_topo, r)
    mad = m_madeira('#76522f', '#35210f')
    o = [cx((1.9, .9, .14), (0, 0, -.07), mad)] + [cx((.14, .14, max(.1, z - CHAO - .14)), (s * .78, t * .3, -.14 - (z - CHAO - .14) / 2), mad) for s in (-1, 1) for t in (-1, 1)]
    poe(marca(o, 2), pix(k, x), r, z=z)


def cortada():
    """A corrente se rompe no 6: um elo aberto em limão e elos espalhados."""
    r = 10.6
    corrente([P(6, -80, 640, 11.6), P(6, 180, 820, 10.8), P(6, 440, 880, r)], .11, .034)
    corrente([P(6, 660, 920, r), P(6, 830, 1010, 10.8), G(6, 960, 11.4, .09)], .11, .034)
    R = tam_pix(62, r)
    a = np.linspace(.5, 2 * np.pi - .5, 40)
    for dx, g in ((480, 0), (660, math.pi)):
        o = tubo('partido', [(R * math.cos(t + g), 0, R * math.sin(t + g)) for t in a], .05, m_pintado('#ddff00', .3))
        o.matrix_world = base(pix(6, dx), r, alt_pix(900 if g == 0 else 870, r))
        marca([o], 1)
    g = np.random.default_rng(3)
    for i in range(14):
        p = G(6, 560 + g.normal(0, 180), 11.2 + g.normal(0, .5), .06)
        q = (p[0] + .2, p[1] + .1 * g.normal(), p[2])
        corrente([p, q], .085, .026, 0, deitada=True)


def capa_jose():
    r = 10.4
    o = tunica()
    em(o, 7, 300, 1040, r, 14, -13, 8, 1.75)
    ferro = _M['ferro']
    marca([tubo('gancho', [P(7, 345, 640, 10.6), P(7, 330, 600, 10.5), P(7, 300, 612, 10.4)], .035, ferro)], 2)
    corrente([P(7, 330, 600, 10.6), P(7, 380, 250, 12.2), P(7, 400, -80, 13)], .07, .022, 0)


def rolo():
    r = 10.4
    papel = m_pintado('#e7d6ae', .85, .25)
    mad = m_madeira('#76522f', '#35210f')
    o = [cx((1.7, .03, 1.05), (0, 0, .62), papel, .006)]
    for s in (-1, 1):
        o.append(tubo('rolo', [(s * .9, 0, .02), (s * .9, 0, 1.24)], .10, papel, False))
        o.append(tubo('pino', [(s * .9, 0, -.12), (s * .9, 0, 1.40)], .045, mad, False))
    for i in range(7):
        w = 1.3 if i % 3 != 2 else .9
        o.append(cx((w, .01, .035), (-(1.3 - w) / 2, -.03, 1.0 - i * .12), m_pintado('#4a3522', .9), .004))
    em(o, 8, 540, 980, r, 0, 0, -6, 1.25)
    mesa(8, 540, r, 1000)


def vela(k, x, y, r, h=.5):
    cera = m_pintado('#efe2c4', .7)
    o = [torno('cera', [(0, 0), (.09, 0), (.085, h), (0, h)], cera, 28), torno('chama', [(0, h + .02), (.04, h + .07), (.025, h + .15), (0, h + .22)], m_luz('#ffb04a', 10), 24)]
    em(o, k, x, y, r, ind=2)


def vigia():
    grade(VAOS[1][0], R_MURO - .1, VAOS[1][1], VAOS[1][2], VAOS[1][3], 3)
    for x, h in ((170, .8), (260, .55), (850, .7), (930, .45)):
        vela(9, x, None, 11.4, h)


def bancos():
    mad = m_madeira('#8a6038', '#3d2813')
    for x, g in ((250, 18), (840, -18)):
        o = [cx((.75, .75, .12), (0, 0, .72), mad)] + [cx((.11, .11, .68), (s * .27, t * .27, .34), mad) for s in (-1, 1) for t in (-1, 1)]
        em(o, 10, x, None, 11.0, g)
    mesa(10, 545, 11.2, 1020)
    o, _ = lampiao(tam_pix(78, 11.2), 150)
    em(o, 10, 545, 895, 11.2)


def degraus():
    m = m_rocha('degrau', '#4a4239', '#9c8e7a')
    for i in range(5):
        o = cx((.95, 1.1, .34 * (i + 1)), (0, 0, .17 * (i + 1)), m, .04)
        em([o], 11, 230 + i * 190, None, 11.8, 0)
    o = [torno('cajado', [(0, 0), (.05, 0), (.045, 2.0), (0, 2.0)], m_madeira('#7a5430', '#33200f'), 20)]
    em(o, 11, 110, None, 11.0, 0, -12)


def saida_():
    u, w, z0, z1, _ = VAOS[2]
    clarao(u, R_MURO + 1.2, w + .9, z0 - 2.0, z1 + 1.0, '#ffe6b0', 3.2)
    mad = m_madeira('#6e4a2a', '#2f1d0e')
    porta = [cx((w * 1.25, .14, z1 - z0 - .35), (w * .62, 0, (z1 - z0 - .35) / 2), mad)]
    for z in (.5, 1.9):
        porta.append(cx((w * 1.2, .18, .11), (w * .62, 0, z), _M['ferro']))
    M = base(u, R_MURO - .25, z0) @ Matrix.Translation((-w, 0, 0)) @ Matrix.Rotation(math.radians(-100), 4, 'Z')
    for o in porta:
        o.matrix_world = M @ o.matrix_world
    x, y = lugar(u, R_MURO - .5)
    lampada((float(x), float(y), 3.2), 260, '#ffe2a8', .7)
    r = 10.2
    pedra_ = cx((1.5, .9, .55), (0, 0, .275), m_rocha('pedestal', '#4a4239', '#9c8e7a'), .06)
    em([pedra_], 12, 330, None, r)
    em(livro(CAPA, tam_pix(415, r), .64, .15), 12, 330, alt_y(r, .55), r, 8, 0, -4)


def corrente_chao():
    pts = [P(1, 470, 1050, 11.6), G(1, 640, 12.0, .09), G(1, 900, 11.4, .09), G(2, 80, 12.2, .09), G(2, 320, 11.6, .09), G(2, 560, 12.3, .09), G(2, 820, 11.5, .09),
           G(3, 40, 12.0, .09), G(3, 250, 12.4, .09), G(3, 830, 12.3, .09), G(3, 1060, 11.5, .09), G(4, 220, 12.1, .09), G(4, 500, 11.5, .09), G(4, 760, 12.3, .09),
           G(4, 980, 11.7, .09), G(5, 120, 12.4, .09), G(5, 540, 12.6, .09), G(5, 900, 11.6, .09), G(6, -60, 12.0, .09)]
    corrente([P(1, 408, 870, 11.0), P(1, 440, 970, 11.2), pts[0]], .085, .026)
    corrente(pts, .095, .029, 2, deitada=True)


def caminho_limao():
    xs = [(6, 960, 11.4), (7, 120, 12.0), (7, 620, 11.4), (7, 960, 12.2), (8, 250, 12.3), (8, 850, 12.4), (9, 100, 11.8), (9, 540, 12.3), (9, 950, 11.7), (10, 260, 12.4), (10, 800, 12.3),
          (11, 60, 11.6), (11, 400, 10.9), (11, 760, 10.9), (11, 1080, 11.6), (12, 200, 12.2), (12, 330, 13.3)]
    return [G(k, x, r, .03) for k, x, r in xs]


def telefone2():
    o = [cx((.62, .09, 1.22), (0, 0, 0), m_pintado('#0c0d10', .25), .04), cx((.54, .01, 1.08), (0, -.052, 0), m_luz('#7fa6e0', .75), .004)]
    em(o, 2, 560, 800, 10.4, 16, -9)
    lampada(ponto(pix(2, 560), 9.8, alt_pix(800, 9.8)), 40, '#9fc4ff', .2)
    for x, y, g in ((330, 1000, -18), (800, 990, 30)):
        telefone(2, x, 11.6, None, '#5d7bb0', g)


# (de que u até que u, função, argumentos)
LUGARES = [(.5, 1.8, algema), (1.6, 2.4, telefone2), (2.5, 3.5, armadilha), (3.4, 4.7, chave), (4.5, 5.6, lampiao_), (5.4, 6.7, cortada), (6.6, 7.6, capa_jose),
           (7.5, 8.6, rolo), (8.4, 9.6, vigia), (9.5, 10.6, bancos), (10.5, 11.7, degraus), (11.5, 12.6, saida_)]
TOCHAS = [(1, 930, 520), (2, 110, 640), (3, 980, 700), (4, 90, 560), (5, 930, 600), (6, 960, 420), (7, 940, 560), (8, 90, 540), (9, 1030, 660), (10, 130, 560), (11, 960, 420)]


def cena(k):
    comeca()
    m = .5 + MARGEM / 1080 + .05
    a, b = k - m, k + m
    piso(a, b)
    muro(a, b, R_MURO, VAOS)
    u, w, z0, z1, _ = VAOS[2]
    clarao(u, R_MURO + 1.2, w + .9, z0 - 2.0, z1 + 1.0, '#ffe6b0', 3.2)
    grade(VAOS[0][0], R_MURO - .1, VAOS[0][1], VAOS[0][2], VAOS[0][3], 5)
    grade(VAOS[1][0], R_MURO - .1, VAOS[1][1], VAOS[1][2], VAOS[1][3], 3)
    for t, x, y in TOCHAS:
        if a < pix(t, x) < b:
            tocha(t, x, y)
    for t in (k - 1, k, k + 1):                                   # luz de recorte junto do chão: os objetos se destacam do muro
        if 1 <= t <= 12:
            x, y = lugar(t + .2, 9.2)
            lampada((float(x), float(y), 3.3), 75, '#ffd9b0' if t > 6 else '#b8ccff', .6)
    c, f, sf, cs, _, _ = LUZ[k]
    luz(k, (c, c, '#0a0c12'), '#141210', f, dict(az=-42, el=40, forca=sf, cor=cs, ang=5), dict(az=55, el=30, forca=sf * .35, cor=cs, ang=8))


import prisao  # noqa: E402
_M = prisao._M

if __name__ == '__main__':
    k, destino = int(sys.argv[1]), os.path.abspath(sys.argv[2])
    esc, am = (float(sys.argv[i]) if len(sys.argv) > i else p for i, p in ((3, 1.0), (4, 40)))
    t = time.time()
    cena(k)
    print('MONTOU', k, round(time.time() - t), flush=True)
    render(destino, k, MARGEM, esc, int(am), .15)
    mascara(destino[:-4] + '-m.png', k, MARGEM, esc, 12)
    print('PRONTO', k, round(time.time() - t), flush=True)
