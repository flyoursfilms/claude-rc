"""Deserto: dunas, areia com ondinhas do vento e pegadas que atravessam a faixa inteira. Usa a faixa contínua de panorama.py.
O fundo sai transparente: o céu vem de firmamento.py (camada de trás no HTML)."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import panorama as pan  # noqa: E402
from panorama import *  # noqa: E402,F401,F403
from scipy.interpolate import PchipInterpolator, RectBivariateSpline  # noqa: E402
from scipy.spatial import cKDTree  # noqa: E402

# ---------- relevo ----------
_U = np.array([0, .5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8])
_R = np.array([4, 8.5, 12, 17, 26, 45, 90, 4000.])
_Z = np.array([  # altura do chão perto da câmera: uma linha por distância
    [-.1] * 17,
    [.42, .45, .45, .5, .5, .5, .45, .4, .4, .45, .5, .45, .42, .45, .5, .5, .5],
    [1.00, .95, .90, .95, 1.0, 1.05, 1.0, .95, 1.0, 1.0, .95, .92, .95, 1.0, 1.05, 1.0, 1.0],
    [.85, .8, .75, 1.0, 1.55, 1.35, .9, .7, .7, .75, .7, .7, .75, .85, .9, .8, .8],
    [.3, .2, .2, 1.0, 2.5, 1.7, .7, .0, -.2, .0, .0, .0, .1, .2, .3, .2, .2],
    [0, 0, .2, .9, 2.4, 1.2, .5, 0, -.5, 0, 0, 0, 0, 0, 0, 0, 0],
    [0] * 17, [0] * 17])

# dunas principais: crista de (u, r, altura) ponto a ponto; inclinação de cada lado (graus)
DUNAS = [
    ([(.1, 95, 0), (.5, 88, 2.6), (.95, 82, 3.9), (1.35, 95, 4.2), (1.7, 130, 0)], 17, 31),
    ([(1.45, 150, 0), (1.8, 105, 7), (2.1, 74, 9.5), (2.35, 58, 7.5), (2.55, 47, 3.5), (2.62, 40, 0)], 15, 32),
    ([(2.35, 170, 0), (2.7, 125, 12), (3.05, 100, 14.5), (3.4, 104, 11), (3.75, 135, 4), (3.9, 160, 0)], 19, 31),
    ([(3.35, 210, 0), (3.75, 170, 8), (4.05, 190, 10), (4.35, 215, 13), (4.7, 190, 12), (5.1, 160, 5), (5.3, 150, 0)], 18, 30),
    ([(4.7, 74, 0), (4.95, 66, 2.6), (5.3, 68, 4.4), (5.6, 80, 3.2), (5.9, 100, 0)], 13, 30),
    ([(5.4, 180, 0), (5.8, 140, 10), (6.15, 115, 13), (6.45, 120, 10), (6.8, 150, 0)], 18, 31),
    ([(6.35, 82, 0), (6.7, 74, 3.5), (7.1, 80, 7), (7.5, 95, 8.5), (8.0, 120, 0)], 16, 31),
]
# a caminhada: distância da câmera em cada u (as pegadas atravessam a faixa inteira)
PASSO_R = PchipInterpolator([.4, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 6.95], [10.2, 10.3, 9.8, 9.6, 10.0, 9.7, 10.2, 10.5, 9.9, 9.8, 10.2, 9.8, 9.9, 11.2])


def _cristas():
    out = []
    for pts, le, ld in DUNAS:
        p = np.array(pts, float)
        t = np.r_[0, np.cumsum(np.hypot(np.diff(p[:, 0]) * 40, np.diff(p[:, 1])))]
        q = np.linspace(0, t[-1], 500)
        u, r, h = (PchipInterpolator(t, p[:, i])(q) for i in range(3))
        r = r * (1 + .035 * np.sin(q * .13) + .02 * np.sin(q * .31 + 1))
        x, y = lugar(u, r)
        out.append((x, y, h, math.tan(math.radians(le)), math.tan(math.radians(ld))))
    return out


CRISTAS = _cristas()
_base = RectBivariateSpline(np.log(_R), _U, _Z, kx=1, ky=3)
MONTES = []   # (x, y, altura, raio, alongamento): areia acumulada ao pé dos objetos


def altura(x, y, fino=True):
    x, y = np.asarray(x, float), np.asarray(y, float)
    fx, fy = x.ravel(), y.ravel()
    r = np.hypot(fx, fy)
    u = np.degrees(np.arctan2(fx, fy)) / GRAU + 4
    lr = np.log(np.clip(r, 4, 4000))
    z = sum(_base(lr + d, np.clip(u, 0, 8), grid=False) for d in (-.12, 0, .12)) / 3
    z += .16 * (fbm(fx * .11 + 5, fy * .11, 4, 3) - .5) * np.clip((r - 6) / 10, 0, 1) * np.clip(1.4 - r / 160, .2, 1)
    longe = np.clip((r - 210) / 260, 0, 1)
    if longe.max() > 0:
        q = fbm(fx / 210 + 3, fy / 150 + 8, 4, 21)
        z += longe * (1 - np.abs(2 * q - 1) * 1.7).clip(0) ** 1.6 * 30 * np.clip(r / 900, .5, 1.6)
    for cx, cy, ch, me, md in CRISTAS:
        tx, ty = np.gradient(cx), np.gradient(cy)
        tn = np.hypot(tx, ty)
        lim = ch.max() / min(me, md) + 6
        perto = np.flatnonzero((np.abs(fx - cx.mean()) < np.ptp(cx) / 2 + lim) & (np.abs(fy - cy.mean()) < np.ptp(cy) / 2 + lim))
        for t in np.array_split(perto, max(1, len(perto) // 20000)):
            if not len(t):
                continue
            # envelope de cones: cada ponto da crista escorre areia para os dois lados
            dx, dy = fx[t, None].astype('f') - cx.astype('f'), fy[t, None].astype('f') - cy.astype('f')
            w = np.clip(.5 + (tx * dy - ty * dx).astype('f') / tn.astype('f'), 0, 1)
            e = (ch.astype('f') - np.sqrt(dx * dx + dy * dy + .02) * (me + (md - me) * w)).max(1)
            k = .07 * ch.max()
            z[t] += np.where(e > 4 * k, e, k * np.logaddexp(0, np.clip(e, -40 * k, None) / k))
    for mx, my, mh, mr, al in MONTES:
        a = math.atan2(mx, my)
        dx, dy = fx - mx, fy - my
        p, q = dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
        z += mh * np.exp(-((p / (mr * al)) ** 2 + (q / mr) ** 2) ** 1.0)
    if fino:
        perto = np.clip(1.25 - r / 46, 0, 1)
        g = ruido2(fx * .55, fy * .55, 9) * 1.0 + ruido2(fx * 1.7, fy * 1.7, 10) * .22
        fase = (fx * .30 + fy * .954) * 2 * math.pi / .135 + g * 9.5
        s = np.sin(fase + .55 * np.sin(fase))                                    # ondinhas do vento, mais íngremes de um lado
        amp = .0068 * (.45 + 1.1 * ruido2(fx * .35, fy * .35, 12))
        fase2 = (fx * .22 + fy * .975) * 2 * math.pi / 1.15 + g * 2.4
        z += perto * (amp * s + .012 * np.sin(fase2))
        z += np.clip((r - 22) / 30, 0, 1) * np.clip(1.3 - r / 260, 0, 1) * .05 * np.sin((fx * .2 + fy * .98) * 2 * math.pi / 2.6 + g * 5)
        z = _pegadas(fx, fy, z)
    return z.reshape(x.shape)


def _passos():
    us = np.linspace(.45, 6.93, 6000)
    x, y = lugar(us, PASSO_R(us))
    s = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(y)))]
    alvo = np.arange(.2, s[-1], .70)
    rng = np.random.default_rng(4)
    alvo = alvo + rng.normal(0, .025, len(alvo))
    px, py = np.interp(alvo, s, x), np.interp(alvo, s, y)
    tx, ty = np.interp(alvo + .1, s, x) - np.interp(alvo - .1, s, x), np.interp(alvo + .1, s, y) - np.interp(alvo - .1, s, y)
    n = np.hypot(tx, ty)
    tx, ty = tx / n, ty / n
    pe = np.where(np.arange(len(alvo)) % 2, 1, -1)
    return px - ty * pe * .10, py + tx * pe * .10, tx, ty, pe


PASSOS = _passos()


def _pegadas(fx, fy, z):
    px, py, tx, ty, pe = PASSOS
    d, i = cKDTree(np.c_[px, py]).query(np.c_[fx, fy], distance_upper_bound=.30)
    ok = np.isfinite(d)
    if not ok.any():
        return z
    i = i[ok]
    dx, dy = fx[ok] - px[i], fy[ok] - py[i]
    a, b = dx * tx[i] + dy * ty[i], (-dx * ty[i] + dy * tx[i]) * pe[i]
    b = b + .012 * np.sin(a * 14)
    planta = np.minimum(np.hypot((a - .055) / .095, b / .056), np.hypot((a + .085) / .062, b / .042))
    planta = np.minimum(planta, np.hypot(a / .13, b / .036))
    fundo = -.034 * (1 / (1 + np.exp((planta - 1) * 9)))
    borda = .013 * np.exp(-((planta - 1.32) / .20) ** 2)
    zz = z[ok] * 1.0
    z[ok] = zz + fundo + borda
    return z


def terreno(u0, u1, q=1.0, mat=None):
    """Malha em leque a partir da câmera, mais fina perto."""
    a = ang(np.linspace(u0, u1, int((u1 - u0) * 760 * q)))
    r = [6.4]
    while r[-1] < 3200:
        x = r[-1]
        r.append(x + (max(.0125, x * .0013) if x < 75 else x * .0045) / q)
    r = np.array(r)
    A, R = np.meshgrid(a, r)
    X, Y = np.sin(A) * R, np.cos(A) * R
    Z = altura(X, Y)
    nr, na = X.shape
    m = bpy.data.meshes.new('areia')
    m.vertices.add(nr * na)
    m.vertices.foreach_set('co', np.stack([X, Y, Z], -1).astype('f').ravel())
    i = (np.arange(nr - 1)[:, None] * na + np.arange(na - 1)[None]).ravel()
    f = np.stack([i, i + 1, i + na + 1, i + na], -1).astype('i')
    m.loops.add(f.size)
    m.loops.foreach_set('vertex_index', f.ravel())
    m.polygons.add(len(f))
    m.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype='i'))
    m.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    m.update()
    o = bpy.data.objects.new('areia', m)
    bpy.context.scene.collection.objects.link(o)
    m.materials.append(mat or m_areia())
    return o


def m_areia(claro='#e39448', escuro='#b8652a', nevoa='#e9c79b', alcance=900):
    m, n = material('areia')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g = n('ShaderNodeTexNoise', _2=.18, _3=4.0, Vector=p).outputs[0]
    g2 = n('ShaderNodeTexNoise', _2=2.4, _3=5.0, Vector=p).outputs[0]
    grao = n('ShaderNodeTexNoise', _2=420.0, _3=2.0, Vector=p).outputs[0]
    base = n.mix(n.rampa(g, [(.32, 0.0), (.68, 1.0)]), cor(escuro), cor(claro))
    base = n.mix(.35, base, n.mix(n.rampa(g2, [(.3, 0.0), (.7, 1.0)]), cor(escuro), cor(claro)))
    base = n.mix(n.rampa(grao, [(.42, 0.0), (.72, .5)]), base, cor('#f3cf9c'))
    dist = n('ShaderNodeCameraData').outputs['View Distance']
    b = n('ShaderNodeBump', Strength=.42, Distance=.004, Height=grao)
    s = n('ShaderNodeBsdfPrincipled', **{'Base__Color': base, 'Roughness': .92, 'Specular__IOR__Level': .18, 'Sheen__Weight': .12, 'Normal': b.outputs[0]})
    k = n('ShaderNodeMapRange', Value=dist, _1=60.0, _2=float(alcance), _3=0.0, _4=1.0).outputs[0]
    k = n('ShaderNodeMath', {'operation': 'POWER'}, _0=k, _1=.62).outputs[0]
    k = n('ShaderNodeMath', {'operation': 'MULTIPLY'}, _0=k, _1=.94).outputs[0]
    mx = n('ShaderNodeMixShader', _0=k)
    n.a.links.new(s.outputs[0], mx.inputs[1])
    n.a.links.new(n('ShaderNodeEmission', Color=cor(nevoa), Strength=1.0).outputs[0], mx.inputs[2])
    saida(n, mx.outputs[0])
    return m


def monte(u, r, h=.12, raio=.6, along=1.6):
    x, y = (float(v) for v in lugar(u, r))
    MONTES.append((x, y, h, raio, along))


pan.altura = altura
