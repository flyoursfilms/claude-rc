"""Os 7 slides. uso: python cenas.py slide saida.png [escala] [amostras] [qualidade]
Sai a cena (saida.png) e a máscara (saida-m.png): vermelho = verde-limão da marca, verde = o que passa na frente do texto."""
import os
import sys
import time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coisas import *  # noqa: E402,F401,F403
AQUI = os.path.dirname(os.path.abspath(__file__))

# ---------- ar e luz de cada slide: noite -> amanhecer ----------
AR = {
    1: dict(perto='#0e2a35', longe='#1c5160', brilhos=[('#9fd4dc', 176, 9, 26, .42)], comeca=11, alcance=30),
    2: dict(perto='#0d2b26', longe='#1f5a4c', brilhos=[('#9bd8c0', 150, 14, 10, .16)], comeca=12, alcance=34),
    3: dict(perto='#142f33', longe='#2f6468', brilhos=[('#a9d4d0', 190, 16, 8, .14)], comeca=13, alcance=34),
    4: dict(perto='#1c1a30', longe='#3d3a5e', brilhos=[('#ff9246', 172, 7, 60, .10)], comeca=13, alcance=34),
    5: dict(perto='#4a2f2c', longe='#b4745a', brilhos=[('#ffc08a', 160, 12, 10, .30)], comeca=13, alcance=44),
    6: dict(perto='#3d5222', longe='#93a552', brilhos=[('#ffe49a', 200, 14, 8, .34)], comeca=14, alcance=50),
    7: dict(perto='#4d6a2a', longe='#b3b052', brilhos=[('#ffdc84', 165, 16, 10, .50)], comeca=15, alcance=60),
}
LUZ = {
    1: (('#3a6a74', '#1c404e', '#0c1f2a'), '#0a1210', .55, dict(az=160, el=34, forca=2.2, cor='#bfe2ff', ang=2), dict(az=-45, el=42, forca=1.0, cor='#a8d4e6', ang=6)),
    2: (('#4a7d6c', '#244c44', '#10261f'), '#0a1410', .60, dict(az=150, el=38, forca=2.4, cor='#cfeee0', ang=2), dict(az=-35, el=34, forca=2.6, cor='#e9f6d8', ang=5)),
    3: (('#5a8a8a', '#2c5256', '#14292c'), '#0e1614', .65, dict(az=200, el=36, forca=2.2, cor='#cfe8ea', ang=2), dict(az=-30, el=32, forca=2.4, cor='#f2ead6', ang=5)),
    4: (('#5a5480', '#34305a', '#1a1830'), '#100e18', .7, dict(az=200, el=40, forca=1.6, cor='#b0a8f0', ang=2), dict(az=-60, el=34, forca=.7, cor='#c8b8f0', ang=8)),
    5: (('#e8a883', '#9c6a72', '#4a4060'), '#2a1a14', .75, dict(az=160, el=24, forca=3.4, cor='#ffc49a', ang=2), dict(az=-35, el=30, forca=2.8, cor='#ffe6cc', ang=5)),
    6: (('#efe2a8', '#a9bf7a', '#5c8a70'), '#26280f', .85, dict(az=200, el=28, forca=4.0, cor='#ffe2a4', ang=2), dict(az=-35, el=34, forca=3.0, cor='#fff2d8', ang=5)),
    7: (('#fff0bc', '#c2d08c', '#7cae98'), '#30341a', .95, dict(az=165, el=30, forca=4.6, cor='#ffe6ac', ang=2), dict(az=-40, el=36, forca=3.2, cor='#fff4dc', ang=5)),
}
EXPO = {1: .15, 2: .10, 3: .05, 4: .05, 5: 0, 6: .12, 7: -.05}


def P(k, x, y, r):
    """Pixel (x, y) do slide k, à distância r -> ponto no mundo."""
    return ponto(pix(k, x), r, alt_pix(y, r))


def G(k, x, r, dz=.02):
    """Ponto no chão."""
    u = pix(k, x)
    return ponto(u, r, chao(u, r) + dz)


def solto(objs, k, x, y, r, esc=1.0, gira=0, tomba=0, incl=0):
    poe(objs, pix(k, x), r, 0, gira, tomba, incl, esc, z=alt_pix(y, r))
    return objs


# ---------- árvores escolhidas à mão: (u, distância, raio, tomba, na frente do texto) ----------
TRONCOS = [
    (pix(1, -30), 10.0, .30, 1, 1), (pix(1, 268), 11.0, .30, -.6, 1), (pix(1, 1010), 10.2, .33, .5, 1),
    (pix(1, 600), 21, .42, 1, 0), (pix(1, 790), 27, .40, 0, 0), (pix(1, 430), 30, .40, 0, 0),
    (pix(2, 480), 24, .42, 1, 0), (pix(2, 860), 19, .36, -1, 0), (pix(2, 1130), 11.5, .36, -.8, 0),
    (pix(3, 330), 22, .42, 1, 0), (pix(3, 900), 25, .40, -1, 0), (pix(3, 1112), 11.0, .42, .4, 0),
    (pix(4, 420), 24, .42, 1, 0), (pix(4, 760), 20, .38, -1, 0), (pix(4, 1100), 15.5, .40, -.5, 0),
    (pix(5, 300), 23, .42, .5, 0), (pix(5, 560), 30, .42, 0, 0), (pix(5, 900), 21, .40, -1, 0),
    (pix(6, -30), 11.6, .52, -.6, 0), (pix(6, 440), 25, .40, 1, 0), (pix(6, 760), 30, .42, 0, 0), (pix(6, 1110), 13.5, .40, 1, 0),
    (pix(7, 330), 31, .42, 0, 0), (pix(7, 1070), 14.5, .44, -1, 0),
]
RAMOS = [(pix(1, 1100), 9.6, alt_pix(40, 9.6), 160, 14, .9), (pix(1, 20), 9.4, alt_pix(-70, 9.4), 20, 20, .85), (pix(2, 1090), 9.6, alt_pix(-60, 9.6), 25, 16, .9),
         (pix(3, 1050), 9.6, alt_pix(-90, 9.6), 170, 18, .9), (pix(4, 1160), 10, alt_pix(-110, 10), 168, 16, .9), (pix(5, 40), 10.5, alt_pix(-60, 10.5), 24, 12, .9),
         (pix(5, 1130), 9.8, alt_pix(-70, 9.8), 165, 15, 1.0), (pix(6, 1150), 10, alt_pix(-60, 10), 170, 14, 1.0), (pix(7, 1140), 9.8, alt_pix(-90, 9.8), 172, 16, 1.0)]
MOITAS = [(pix(1, 1085), 9.6, .62), (pix(1, 40), 9.8, .60), (pix(1, 420), 14.2, .8), (pix(2, 1000), 9.4, .5), (pix(3, 60), 14.3, .8), (pix(3, 1010), 14.2, .75), (pix(3, 1090), 9.5, .52),
          (pix(4, 1060), 14.0, .85), (pix(5, 130), 14.4, .8), (pix(5, 1090), 10.2, .55), (pix(6, 210), 10.8, .5), (pix(6, 1060), 11.6, .8), (pix(7, 60), 14.2, .9), (pix(7, 1010), 14.0, .9)]


# ---------- o fio, do começo ao fim ----------
def caminho():
    p = [G(1, 262, 13.0), G(1, 380, 13.4), G(1, 520, 12.7), G(1, 660, 13.3), G(1, 780, 12.7), P(1, 880, 1110, 11.8), P(1, 965, 990, 10.4), P(1, 1010, 820, 9.2), P(1, 1055, 700, 8.6)]
    for i, x in enumerate(range(0, 800, 44)):                                   # pesponto: entra e sai das folhas
        p.append(P(2, x, 662 + 22 * math.sin(math.pi * x / 800), 8.32 if i % 2 else 8.62))
    p += [P(2, 838, 640, 8.3), P(2, 872, 602, 8.18), P(2, 884, 598, 8.12), P(2, 893, 602, 8.30), P(2, 912, 690, 8.6), P(2, 960, 900, 9.6), P(2, 1030, 1060, 11.4), G(3, 40, 12.8)]
    p += [G(3, 200, 13.3), G(3, 380, 12.8), G(3, 520, 12.6)]
    c = P(3, 640, 1095, 12.4)
    for a in np.linspace(-1.2, 8 * np.pi, 60):                                  # quatro voltas no poste
        p.append((c[0] + .125 * math.sin(a), c[1] - .125 * math.cos(a), c[2] + .30 * (a + 1.2) / (8 * np.pi)))
    p += [P(3, 700, 1090, 12.2), G(3, 790, 12.7), G(3, 930, 13.3), G(4, 20, 12.8), G(4, 180, 13.2), G(4, 360, 12.7), G(4, 560, 13.3), G(4, 760, 12.8), G(4, 940, 13.3), G(5, 60, 12.8), G(5, 220, 13.2), P(5, 360, 1090, 12.0)]
    x0, y0, z0 = P(5, 690, 806, 10.2)                                          # cinto da túnica
    e = ESC_TUN
    g = -float(ang(pix(5, 690))) + math.radians(GIRA_TUN)
    for a in np.linspace(-2.2, 2 * np.pi - 1.0, 40):
        lx, ly = .272 * e * math.cos(a), .135 * e * math.sin(a)
        p.append((x0 + lx * math.cos(g) - ly * math.sin(g), y0 + lx * math.sin(g) + ly * math.cos(g), z0 + .01 * math.sin(a * 2)))
    p += [P(5, 800, 960, 9.9), P(5, 850, 1080, 11.2), G(5, 940, 12.8), G(6, 40, 13.2), G(6, 200, 12.8), G(6, 330, 12.3), G(6, 520, 12.0), G(6, 700, 12.35), G(6, 860, 12.0), G(6, 1000, 12.6), G(7, 20, 12.9)]
    p += [P(7, 60, 1150, 11.0), P(7, 72, 1085, 9.4), P(7, 110, 1058, 8.6), P(7, 170, 1076, 8.25), P(7, 250, 1080, 8.2), P(7, 330, 1078, 8.3), P(7, 372, 1068, 8.7), P(7, 372, 1056, 8.95)]
    return p


# ---------- cenas ----------
ESC_TUN, GIRA_TUN = 1.92, -6


def folhas():
    for i, (x, g, dr) in enumerate(((150, 7, .02), (385, -4, -.05), (625, 5, .03))):
        marca(solto(folha_figueira(i + 1), 2, x, 650, 8.47 + dr, 1.26, 4 * (-1) ** i, g, -5), 2)


def costura():
    marca(solto(agulha(1.0), 2, 868, 600, 8.15, 1.04, -4, -5), 2)


def placa_mata():
    u, r = pix(3, 640), 12.4
    m = m_madeira('#7d5a3c', '#3a2517')
    poe([tubo('poste', [(0, 0, -.4), (.015, 0, 1.6), (0, .01, 3.2), (.01, 0, 4.15)], .10, m)], u, r)
    for w, y, p, t, x in (('TÁ', 425, 1, -2.5, 650), ('TUDO', 640, -1, 2, 630), ('BEM', 855, 1, -1.2, 652)):
        solto(tabua(w, 3.2, .92, p, .09), 3, x, y, r - .17, 1, 0, t)


def lampiao_():
    r = 10.4
    o, topo = lampiao(tam_pix(136, r), 520)
    marca(solto(o, 4, 220, 545, r), 2)
    casca = m_casca(lambda n, s: s)
    y0 = 545 - topo / r * F
    marca([tubo('galho', [P(4, -70, 262, 10.9), P(4, 60, 236, 10.6), P(4, 220, y0 - 10, r), P(4, 330, y0 - 34, r - .1), P(4, 400, y0 - 78, r - .2)], .062, casca)], 2)


def tunica_():
    r = 10.2
    base = alt_pix(1052, r)
    marca(solto(tunica(), 5, 690, 1052, r, ESC_TUN, GIRA_TUN, 1.5), 2)
    x, y = lugar(pix(5, 690), r)
    marca([tubo('corda', [(x, y, base + 1.155 * ESC_TUN), (x + .01, y, base + 3.2), (x, y, base + 6)], .017, m_pintado('#b0926a', .9))], 2)


def nome():
    r, h, m = 12.7, tam_pix(306, 12.7), m_tora()
    y0 = 1112
    for ch, x, y, t in (('N', 480, y0 - 316, 0), ('M', 520, y0, 0), ('E', 880, y0, 0)):
        o = letra(ch, h, .62, m)
        solto([o], 6, x, y, r, 1, -3, t)
    solto(fatia(h * .53, .56), 6, 846, y0 - 316, r, 1, -3)


def escada_():
    u, r = pix(6, 8), 11.0
    poe(escada(6.2, .72, .46), u, r, 0, -4)


def toco():
    r = 9.0
    casca = m_casca(lambda n, s: s, musgo='#5f7d2a', quanto=.8)
    a = np.linspace(0, 2 * np.pi, 200, endpoint=False)
    f = 1.02 * (1 + .05 * (fbm(np.cos(a) * 1.3 + 4, np.sin(a) * 1.3, 3, 5) - .5) * 2)
    A = []
    for z, e in ((-1.6, 1.32), (-1.2, 1.16), (-.8, 1.09), (-.4, 1.05), (-.10, 1.04), (-.02, 1.03), (0, .995), (.004, .97)):
        fo = f * e * (1 + .06 * fbm(np.cos(a) * 9 + z, np.sin(a) * 9, 4, 6) * (z < -.01))
        A.append(np.c_[np.cos(a) * fo, np.sin(a) * fo, np.full(200, z)])
    corpo = copia(dado('toco', np.concatenate(A), grade_f(200, 8), casca), Matrix(), 'toco')
    c = m_corte()
    B = [np.c_[np.cos(a) * f * q, np.sin(a) * f * q, np.full(200, .004)] for q in (.97, .7, .4, .1, .005)]
    # o material dos anéis trabalha em X e Z: faço o disco em pé e deito o objeto
    topo = copia(dado('topo', np.stack([np.concatenate(B)[:, 0], -np.concatenate(B)[:, 2], np.concatenate(B)[:, 1]], -1) * .5, grade_f(200, 5), c), Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Scale(2, 4), 'topo')
    marca([corpo, topo], 2)
    poe([corpo, topo], pix(7, 330), r, z=alt_pix(1062, r))
    poe(marca(livro(os.path.join(AQUI, 'capa-guia.jpg'), tam_pix(470, r), .64, .17), 2), pix(7, 322), r + .05, 0, 11, 0, -4, z=alt_pix(1060, r))
    for i, (x, y, h) in enumerate(((86, 1066, .22), (128, 1072, .15), (560, 1064, .17))):
        solto(marca(cogumelo(h, '#c8552a', i), 2), 7, x, y, 8.75)


LUGARES = [(.9, 2.6, folhas), (2.2, 3.0, costura), (2.6, 3.7, placa_mata), (3.3, 4.6, lampiao_), (4.4, 5.6, tunica_), (5.4, 6.7, nome), (5.0, 6.4, escada_), (6.3, 7.7, toco)]


def clareira(u, r):
    return (u > 6.62) & (r < 52 + 14 * np.sin(u * 9))


def cena(k, q=1.0):
    limpa()
    m = .5 + MARGEM / 1080
    nev = Neblina(k, **AR[k])
    mata(k, nev, TRONCOS, m, q, clareira=clareira, ramos=RAMOS, moitas=MOITAS,
         folhas=dict(claro=('#5f8f38' if k < 5 else '#86ad3a'), escuro=('#1f3d14' if k < 5 else '#2f5414')))
    for a, b, f in LUGARES:
        if k - m < b and k + m > a:
            f()
    fio(caminho(), .030, None, .21, k - m - .02, k + m + .02)
    luz(k, *LUZ[k])


if __name__ == '__main__':
    k, destino = int(sys.argv[1]), os.path.abspath(sys.argv[2])
    esc, am, q = (float(sys.argv[i]) if len(sys.argv) > i else p for i, p in ((3, 1.0), (4, 40), (5, 1.0)))
    t = time.time()
    cena(k, q)
    print('MONTOU', k, round(time.time() - t), flush=True)
    render(destino, k, MARGEM, esc, int(am), EXPO[k])
    mascara(destino[:-4] + '-m.png', k, MARGEM, esc, 12)
    print('PRONTO', k, round(time.time() - t), flush=True)
