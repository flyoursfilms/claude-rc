"""Desenha um slide da faixa. uso: python cenas.py 1 saida.webp [escala] [amostras] [qualidade do terreno]
Cada slide sai 240 px mais largo de cada lado: emenda.py funde a luz de um no outro."""
import time
from coisas import *  # noqa: F403
from objetos import jarro, m_barro
MARGEM = 240
T0 = time.time()
NEVOA = {1: '#c3cbbd', 2: '#e3bf86', 3: '#c06a50', 4: '#15203f', 5: '#e6ab8e', 6: '#e2d0ad', 7: '#cfcaae'}
LUZ = {1: (('#dfd8c0', '#6fa6cc', '#22609c'), '#8a5a30', .60, dict(az=-76, el=34, forca=4.5, cor='#fff0d8')),
       2: (('#f3d6a4', '#8fb0bf', '#3a6a94'), '#8a5a30', .62, dict(az=-84, el=15, forca=4.6, cor='#ffd49a')),
       3: (('#f0925e', '#8a5a78', '#30305c'), '#7a4a3a', .95, dict(az=-84, el=11, forca=4.8, cor='#ffa468')),
       4: (('#2c4070', '#16244e', '#0a1230'), '#0c1020', .34, dict(az=-60, el=38, forca=.16, cor='#9db8ff', ang=2)),
       5: (('#ffd0a8', '#c79aa8', '#5a66a0'), '#5a4038', .80, dict(az=30, el=17, forca=4.0, cor='#ffc79c')),
       6: (('#f3e6c8', '#9cc4d8', '#4a88b8'), '#8a5a30', .66, dict(az=58, el=27, forca=4.6, cor='#ffe4bc')),
       7: (('#ecdcbc', '#7fb2d0', '#2c6ea8'), '#8a5a30', .64, dict(az=56, el=32, forca=4.5, cor='#fff0d8'))}
FOGO = (4.235, 12.4)      # lugar da coluna


def pix(k, x):
    """Pixel x dentro do slide k -> u."""
    return k + (x - 540) / 1080


def alt_pix(y, r):
    """Altura no mundo para aparecer no pixel y à distância r."""
    return H_CAM + math.tan((YH - y) / F) * r


def limao(objs):
    for o in objs:
        o.pass_index = 1
    return objs


def solto(objs, u, r, z, gira=0, tomba=0, incl=0, esc=1):
    return poe(objs, u, r, z - chao(u, r), gira, tomba, incl, esc)


def telefone(k, x, y, tam, r, gira, tomba, topo, puxa=0.0, sombra=True):
    """Fone pendurado do céu: centro no pixel (x, y) do slide k, tamanho em pixels."""
    L = tam / F * r
    z = alt_pix(y, r)
    m = m_plastico()
    q = fone(L, m)
    solto(q, pix(k, x), r, z, gira, tomba)
    x0, y0 = (float(v) for v in lugar(pix(k, x), r))
    a = float(ang(pix(k, x)))
    s = math.sin(math.radians(tomba))
    P0 = Vector((x0 + math.cos(a) * s * L * .55, y0 - math.sin(a) * s * L * .55, z + math.cos(math.radians(tomba)) * L * .55))
    n = Vector((math.cos(a), -math.sin(a), 0))
    H = topo / F * r
    cam = [P0, P0 + Vector((0, 0, H * .18)) + n * (s * L * .20), P0 + Vector((0, 0, H * .5)) + n * (s * L * .30 + puxa * .4), P0 + Vector((0, 0, H)) + n * (s * L * .26 + puxa)]
    w = fio_mola([tuple(p) for p in cam], r=.036 * L, esp=.0105 * L, voltas_m=24 / L, mat=m)
    limao(q[:2] + [w])
    for o in q + [w]:
        o.visible_shadow = sombra
    bpy.context.view_layer.update()


# ---------- o que tem em cada lugar da faixa: (u de início, u de fim, função) ----------
def _s1():
    telefone(1, 545, 352, 372, 9.5, 40, 5, 420, .06)


def _antena():
    o = antena()
    poe(o, 1.485, 13.6, .10, 25, 38, 30, .62)


def _sumiu():
    alt, xs, rs, af = 1.42, (212, 450, 700, 862, 976), (12.0, 14.4, 17.4, 21.0, 25.4), (.05, .10, .17, .25, .17)
    for i, c in enumerate('SUMIU'):
        u, r = pix(2, xs[i]), rs[i]
        g = chao(u, r)
        o = letra(c, alt, .34, m_gesso(g, alt))
        poe([o], u, r, -alt * af[i], (-9, 6, -5, 6, 4)[i], (-3, 2.5, -2, 3, -4)[i], (-3, -4, -5, -6, -7)[i])


def _anfora():
    j = jarro(m_barro('#b8683a'), 1.35)
    poe(j if isinstance(j, list) else [j], 2.5, 12.6, .02, 20, 62, 12)


def _sandalia():
    for s, x, dr, g in ((1, 716, .35, 141), (-1, 372, -.25, 160)):
        poe(sandalia(s), pix(3, x), 12.3 + dr, -.03, g, 0, 0, 2.62)


def _tendas():
    for u, r, g, s, e in ((3.47, 27, 14, 1, 1.0), (3.70, 46, -6, 2, 1.0), (3.90, 34, 8, 3, 1.05), (4.02, 62, 0, 4, 1.0), (4.53, 29, -16, 5, 1.05), (4.70, 50, -4, 6, 1.0)):
        poe(barraca(s, 300), u, r, 0, g, 0, 0, e * 1.12)


def _fogo_luz():
    u, r = FOGO
    x, y = (float(v) for v in lugar(u, r))
    m, n = material('brasa')
    saida(n, n('ShaderNodeEmission', Color=(1, .36, .07, 1), Strength=26.0).outputs[0])
    t = np.linspace(0, 2 * np.pi, 20, endpoint=False)
    o = malha('luz-do-fogo', *casca([np.c_[np.cos(t) * .24, np.sin(t) * .24, np.full(20, z)] for z in (.05, 4.2)]), m)
    o.visible_camera = False
    poe([o], u, r)


def _pao():
    alt = 1.62
    for c, x, r, g, t in (('P', 218, 11.9, -7, -2), ('Ã', 520, 11.5, 5, 1.5)):
        u = pix(5, x)
        poe([letra(c, alt, .36, m_gesso(chao(u, r), alt))], u, r, -.07, g, t, -3)
    poe(pao_trancado(), pix(5, 846), 11.4, -.09, -10, -5, 4, 1.70)
    mana(4.62, 5.72, 10.0, 14.0)


def _folhas():
    for w, u, r, y, g, t, i, e, s in (('ONTEM', 5.50, 10.5, 640, 20, -24, 8, .98, 5), ('AMANHÃ', 6.415, 10.2, 480, -14, 17, -10, 1.05, 3)):
        q = folha_solta(w, s)
        q.visible_shadow = False                                            # a sombra dela riscaria a folhinha
        solto([q], u, r, alt_pix(y, r), g, t, i, e)


def _calendario():
    poe(calendario(), pix(6, 415), 11.2, -.16, 13, 4, -7, 1.74)


def _livro():
    poe(livro(os.path.join(AQUI, 'capa-guia.jpg'), 2.16), pix(7, 395), 11.2, -.05, 13, -2.5, -5)
    telefone(7, 925, 590, 300, 10.6, -38, -5, 900, -.04, False)


LUGARES = [(.6, 1.35, _s1), (1.2, 1.8, _antena), (1.45, 2.55, _sumiu), (2.25, 2.75, _anfora), (2.6, 3.5, _sandalia), (3.2, 4.95, _tendas), (3.7, 4.7, _fogo_luz), (4.6, 5.75, _pao), (5.2, 6.8, _folhas), (5.6, 6.35, _calendario), (6.5, 7.6, _livro)]
# areia juntada pelo vento: (u, r, altura, raio, alongamento)
AREIA = [(1.485, 13.3, .13, .55, 1.9), (2.5, 12.4, .16, .6, 1.8), (pix(5, 846), 11.15, .10, .55, 1.8), (pix(5, 218), 11.6, .10, .55, 1.8), (pix(5, 520), 11.2, .10, .6, 1.8), (pix(6, 415), 10.95, .13, .6, 2.2), (pix(7, 395), 10.95, .10, .55, 2.0),
         (pix(2, 212), 11.7, .10, .6, 1.7), (pix(2, 456), 14.0, .16, .8, 1.8), (pix(2, 690), 16.9, .22, 1.0, 1.8), (pix(2, 905), 21.0, .3, 1.4, 1.9)]


def cena(k, q):
    limpa()
    MONTES.clear()
    for a in AREIA:
        monte(*a)
    m = .5 + MARGEM / 1080
    terreno(k - m - .10, k + m + .10, q, m_areia(nevoa=NEVOA[k]))
    for a, b, f in LUGARES:
        if b > k - m and a < k + m:
            f()
    luz(k, *LUZ[k])


def tinge(arq, mascara):
    """Leva o plástico ao verde-limão exato da marca, guardando a luz do render."""
    im = np.asarray(Image.open(arq).convert('RGBA')).astype(float)
    w = np.asarray(Image.open(mascara).convert('RGBA')).astype(float)
    w = (w[..., 0] / 255) * (w[..., 3] > 0)
    y = (im[..., :3] @ [.299, .587, .114]) / 255
    t = [0, .24, .45, .63, .77, .90, 1]
    c = np.array([[40, 54, 0], [84, 110, 0], [146, 180, 0], [200, 234, 0], [221, 255, 0], [235, 255, 110], [255, 255, 255]], float)
    n = np.stack([np.interp(y, t, c[:, i]) for i in range(3)], -1)
    im[..., :3] = im[..., :3] * (1 - w[..., None]) + n * w[..., None]
    Image.fromarray(im.round().clip(0, 255).astype('uint8')).save(arq)


if __name__ == '__main__':
    k, destino = int(sys.argv[1]), os.path.abspath(sys.argv[2])
    esc, am, q = (float(sys.argv[i]) if len(sys.argv) > i else p for i, p in ((3, 1.0), (4, 100), (5, 1.0)))
    base = os.path.splitext(destino)[0]
    cena(k, q)
    render(base + '.png', k, MARGEM, esc, int(am))
    if k in (1, 7):
        m, n = material('mascara')
        i = n('ShaderNodeObjectInfo').outputs['Object Index']
        saida(n, n('ShaderNodeEmission', Color=n.mix(i, (0, 0, 0, 1), (1, 1, 1, 1))).outputs[0])
        bpy.context.view_layer.material_override = m
        for o in list(bpy.data.objects):
            if o.type == 'CAMERA':
                bpy.data.objects.remove(o)
        render(base + '-m.png', k, MARGEM, esc, 16, limpar=False, tela='Raw')
        tinge(base + '.png', base + '-m.png')
        os.remove(base + '-m.png')
    Image.open(base + '.png').save(destino, quality=95, method=5, exact=True)
    os.remove(base + '.png')
    print('PRONTO', k, round(time.time() - T0), 's', flush=True)
