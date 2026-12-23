"""Desenha as cenas. uso: python cenas.py 1 saida.webp [largura] [amostras]"""
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mundo import *  # noqa: F403
from objetos import *  # noqa: F403

PONTOS = {}  # pontos da cena na tela, para encaixar o texto


def assenta(morro, x, y, objs, gz=0, afunda_chao=.03, inclina=1.0):
    """Põe um grupo no morro, seguindo a inclinação do chão."""
    a = lambda k: float(np.atleast_1d(k)[0])
    n = morro.normal(np.array([x]), np.array([y]), .8)[0]
    n = n * inclina + np.array([0, 0, 1]) * (1 - inclina)
    return grupo('g', objs, (x, y, a(morro.z(np.array([x]), np.array([y]))) - afunda_chao), gz, n)


def dia_cama(peso):
    M = Morro(larg=4.6, prof=4.4)
    M.cria()
    cam = (0, -9.4, 2.55)
    gz = math.radians(-34)

    def fora(x, y):  # a grama debaixo da cama fica amassada
        c, s = math.cos(gz), math.sin(gz)
        u, v = x * c + (y + .55) * s, -x * s + (y + .55) * c
        return (abs(u) < .70) & (abs(v) < .95) & (np.random.default_rng(9).random(len(x)) < .55)
    grama(M, cam, fora=fora)
    c = cama(peso)
    if peso:
        p = pedra()
        p.location = (0, -.08, float(afunda([[0, -.08, CAMA['topo']]], 1)[0, 2]) + .02)
        c.append(p)
    assenta(M, 0, -.55, c, gz, .05)
    return M, cam


def cena1():
    M, cam = dia_cama(0)
    luz(('#d5e3ea', '#86aec8', '#3f709c'), dict(az=58, el=30, forca=4.3, cor='#ffe6c4', ang=1), .85)
    camera(cam, (0, -.5, 2.35), fov=31, foco=8.7, f=2.8)


def cena2():
    M, cam = dia_cama(1)
    luz(('#c3c9c2', '#8f9a94', '#5d6a68'), dict(az=-62, el=44, forca=2.0, cor='#f6f1e2', ang=14), 1.35)
    camera(cam, (0, -.5, 2.35), fov=31, foco=8.7, f=2.8)


def chao_z(M, x, y):
    return float(M.z(np.array([float(x)]), np.array([float(y)]))[0])


def elipse(cx, cy, rx, ry, gz=0, frac=.8, semente=9):
    """Tira parte da grama de baixo de um objeto."""
    c, s = math.cos(gz), math.sin(gz)

    def f(x, y):
        u, v = (x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c
        return ((u / rx) ** 2 + (v / ry) ** 2 < 1) & (np.random.default_rng(semente).random(len(x)) < frac)
    return f


def poda(cx, cy, r, m=.45):
    return lambda x, y: m + (1 - m) * np.clip((np.hypot(x - cx, y - cy) - r * .6) / r, 0, 1)


def cena3():  # o que eu chamo de força
    M = Morro(larg=4.2, prof=4.0)
    M.cria()
    cam, gz = (0, -5.6, 1.72), math.radians(24)
    f1, f2 = [elipse(s * .53 * math.cos(gz), s * .53 * math.sin(gz), .2, .2) for s in (-1, 1)]
    grama(M, cam, dens=190, fora=lambda x, y: f1(x, y) | f2(x, y), alt=.8, poda=poda(0, -.3, .9, .42))
    assenta(M, 0, 0, haltere(.31, 1.14), gz, .02)
    luz(('#bcd6e6', '#5f97bf', '#1f5a86'), dict(az=62, el=38, forca=4.6, cor='#fff0d6', ang=.8), .8)
    camera(cam, (0, 0, 1.98), fov=31, foco=5.5, f=2.8)


def cena4():  # é medo de soltar
    M = Morro(larg=4.4, prof=4.2)
    M.cria()
    cam, gz = (0, -8.6, 1.9), math.radians(24)
    f1, f2 = [elipse(s * .53 * math.cos(gz), s * .53 * math.sin(gz), .2, .2) for s in (-1, 1)]
    grama(M, cam, fora=lambda x, y: f1(x, y) | f2(x, y), alt=.9, poda=poda(0, -.3, .9, .5))
    assenta(M, .1, 0, haltere(.31, 1.14), gz, .02)
    bx, bz, r = .02, 4.06, .56
    b, no = balao(r)
    grupo('balao', b, (bx, 0, bz), 0, Vector((.05, 0, 1)))
    z0, y0 = chao_z(M, .1, 0) + .33, 0
    fio, nf = material('fio')
    saida(nf, nf('ShaderNodeBsdfPrincipled', **{'Base__Color': cor('#f4efe2'), 'Roughness': .7}).outputs[0])
    x0 = .1
    P = [(x0, y0, z0), (x0 - .035, y0, z0 + .5), (x0 - .05, y0, (z0 + bz + no) / 2), (bx - .035, 0, bz + no - .4), (bx - .02, 0, bz + no)]
    tubo('fio', P, .0055, fio)
    tubo('volta', [(x0 + .034 * math.sin(a) * .4, y0 + .042 * math.cos(a), z0 + .042 * math.sin(a)) for a in np.linspace(0, 6.6, 12)], .006, fio)
    luz(('#cfe2ea', '#7fb0cb', '#2a6b98'), dict(az=60, el=34, forca=4.4, cor='#ffeccf', ang=.9), .85, horizonte=.5)
    camera(cam, (0, 0, 3.02), fov=34, foco=8.5, f=4)
    PONTOS['balao'] = na_tela((bx, 0, bz))
    PONTOS['balao_topo'] = na_tela((bx, 0, bz + r * 1.03))


def cena5():  # vem
    M = Morro(larg=4.6, prof=4.4)
    M.cria()
    cam, x = (0, -9.4, 1.95), -.16
    grama(M, cam, fora=elipse(x, 0, .55, .2, 0, .9), alt=.9, cores=dict(ponta='#8a9b4a'))
    assenta(M, x, 0, porta(118), 0, .05, .0)
    z = chao_z(M, x, 0) - .05
    L, A = PORTA['l'], PORTA['a']
    m, n = material('claro')
    e = n.rampa(n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeUVMap').outputs[0]).outputs[1], [(0, '#ffb35c'), (.4, '#ffd694'), (1, '#fff0cf')])
    saida(n, n('ShaderNodeEmission', Color=e, Strength=1.9).outputs[0])
    v = [(x - L / 2, .05, z + .03), (x + L / 2, .05, z + .03), (x + L / 2, .05, z + A), (x - L / 2, .05, z + A)]
    malha('claro', v, [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    d = bpy.data.lights.new('luz', 'AREA')
    d.shape, d.size, d.size_y, d.energy, d.color = 'RECTANGLE', L * .95, A * .95, 210, cor('#ffc078')[:3]
    d.spread = math.radians(150)
    o = bpy.data.objects.new('luz', d)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler = (x, .03, z + A / 2), (math.radians(-90), 0, 0)
    luz(('#a87c52', '#33474a', '#12222a'), dict(az=158, el=7, forca=.9, cor='#ff9d5c', ang=3), .55)
    camera(cam, (0, 0, 2.52), fov=29.5, foco=9.4, f=2.8)
    PONTOS['vao'] = [na_tela(p) for p in v]


def cena6():  # sentar com ele
    M = Morro(larg=5.0, prof=4.6, plano=1.6)
    M.cria()
    cam = (0, -8.4, 2.85)
    grama(M, cam, fora=elipse(0, 0, 1.2, .5, 0, .35), alt=.9, cores=dict(ponta='#a8ab4c', secas=.1), fundo=16)
    t, br = m_pintado(TERRA, .42), m_barro()
    mad = m_madeira()
    mesa = [le_tecido('toalha', m_tecido('#f1e9da', rugas=.06), .004)] + [caixa('perna', (.055, .055, .72), (sx * .48, sy * .33, .36), mad, .006) for sx in (-1, 1) for sy in (-1, 1)]
    p = pao()
    p.location, p.rotation_euler = (-.05, -.08, .752), (0, 0, .22)
    j = grupo('jarro', jarro(br), (.27, .12, .752), .4)
    cs = [copo(br) for _ in (0, 1)]
    for c, q in zip(cs, ((-.36, -.02, .752), (.44, -.12, .752))):
        c.location = q
    assenta(M, 0, .1, mesa + [p, j] + cs, math.radians(-7), .03, .3)
    assenta(M, -.94, .02, cadeira(t), math.radians(78), .0, .5)
    assenta(M, 1.0, -.42, cadeira(t), math.radians(-132), .0, .5)
    luz(('#f7d79d', '#c3a86c', '#5d6f62'), dict(az=104, el=17, forca=5.6, cor='#ffcb8a', ang=1.6), 1.15)
    camera(cam, (0, 0, 2.28), fov=27.5, foco=8.3, f=2.8)


def cena7():  # o guia em cima da pedra que antes estava na cama
    M = Morro(larg=4.8, prof=4.6)
    M.cria()
    cam = (0, -8.6, 2.05)
    grama(M, cam, fora=elipse(0, 0, .85, .6, 0, .9), alt=.95, cores=dict(ponta='#a3aa4a'))
    r = pedra((1.02, .74, .52))
    assenta(M, 0, 0, [r], math.radians(12), .12, .3)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    alto = max(bpy.context.scene.ray_cast(dg, (x, y, 9), (0, 0, -1))[1].z for x in (-.3, 0, .3) for y in (-.05, .05))
    grupo('livro', livro(os.path.join(AQUI, 'capa-guia.jpg'), 1.5), (0, -.02, alto - .05), math.radians(17), Vector((0, .05, 1)))
    luz(('#f5cf95', '#8c927f', '#22343f'), dict(az=128, el=12, forca=5, cor='#ffbe74', ang=2), 1.0)
    d = bpy.data.lights.new('frente', 'AREA')  # rebatedor: a capa precisa aparecer bem
    d.size, d.energy, d.color = 4, 520, cor('#ffe9cc')[:3]
    o = bpy.data.objects.new('frente', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = (-2.6, -5.4, 4.4)
    o.rotation_euler = (Vector((0, 0, 2.6)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    camera(cam, (0, 0, 2.68), fov=30, foco=8.5, f=4)
    PONTOS['livro'] = [na_tela((0, 0, alto)), na_tela((0, 0, alto + 1.5))]


def tinge(arq, centro, topo):
    """Recolore o balão no verde-limão da marca, guardando a luz do render (o AgX lava as cores muito vivas)."""
    from PIL import Image
    im = np.asarray(Image.open(arq).convert('RGBA')).astype(float)
    H, W = im.shape[:2]
    cx, cy, r = centro[0] * W, centro[1] * H, (centro[1] - topo[1]) * H
    y, x = np.mgrid[:H, :W]
    dentro = (abs(x - cx) < r * 1.12) & (y > cy - r * 1.1) & (y < cy + r * 1.36)
    luma = (im[..., :3] @ [.299, .587, .114]) / 255
    t = [0, .3, .46, .6, .74, .88, 1]
    c = np.array([[52, 70, 0], [98, 128, 0], [156, 192, 0], [203, 238, 0], [221, 255, 0], [235, 255, 110], [255, 255, 255]], float)
    novo = np.stack([np.interp(luma, t, c[:, i]) for i in range(3)], -1)
    im[..., :3] = np.where(dentro[..., None], novo, im[..., :3])
    Image.fromarray(im.round().astype('uint8')).save(arq)


if __name__ == '__main__':
    k, destino = sys.argv[1], os.path.abspath(sys.argv[2])
    base = os.path.splitext(destino)[0]
    arq = base + '.png'
    larg, am = (int(a) for a in (sys.argv[3:5] + ['1080', '192'][len(sys.argv) - 3:])) if len(sys.argv) > 3 else (1080, 192)
    limpa()
    globals()['cena' + k]()
    render(arq, larg, am)
    if k == '4':
        tinge(arq, PONTOS['balao'], PONTOS['balao_topo'])
    if PONTOS:
        json.dump(PONTOS, open(base + '.json', 'w'))
    if destino.endswith('.webp'):
        from PIL import Image
        Image.open(arq).save(destino, quality=95, method=5, exact=True)
        os.remove(arq)
