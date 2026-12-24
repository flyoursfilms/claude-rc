"""Catálogo de peças prontas: telefone, letras de pedra ou madeira, sandálias, pão trançado, folhinha, antena, tenda, maná.
Tudo de frente para -Y, com a base em z = 0. As fontes ficam em ../motor/fonts."""
import os
import tempfile
import panorama as pan
from panorama import *  # noqa: F401,F403
from objetos import caixa, livro, m_madeira, m_pintado, m_tecido, pedra, placa, torno, tubo  # noqa: F401
from scipy.interpolate import CubicSpline, PchipInterpolator
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(tempfile.gettempdir(), 'baiano3d-cache')
FONTES = os.path.join(AQUI, '..', 'motor', 'fonts')
LIMAO = '#c4f000'      # no 3D; a cor exata da marca entra depois do render (cenas.tinge)


def ttf(peso=900):
    """O Blender e o PIL não leem woff2: converte uma vez."""
    os.makedirs(CACHE, exist_ok=True)
    f = os.path.join(CACHE, f'inter-tight-{peso}.ttf')
    if not os.path.exists(f):
        from fontTools.ttLib import TTFont
        t = TTFont(os.path.join(FONTES, f'inter-tight-latin-{peso}-normal.woff2'))
        from fontTools.ttLib.removeOverlaps import removeOverlaps
        removeOverlaps(t, [n for n in ('P', 'A', 'Atilde', 'S', 'U', 'M', 'I') if n in t.getGlyphSet()])   # contornos cruzados abrem buracos no 3D
        t.flavor = None
        t.save(f)
    return f


def modifica(o, tipo, **k):
    m = o.modifiers.new(tipo, tipo)
    for a, v in k.items():
        setattr(m, a, v)
    return m


def aplica(o):
    d = bpy.context.evaluated_depsgraph_get()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(d))
    o.modifiers.clear()
    o.data = m
    return o


def junta(nome, partes, mat, voxel, liso=8, vezes=.5):
    """Funde várias peças numa pele só, com cantos macios."""
    v, f, k = [], [], 0
    for a, b in partes:
        v.append(np.asarray(a, float))
        f += [[i + k for i in q] for q in b]
        k += len(a)
    o = malha(nome, np.concatenate(v), f, mat, True)
    modifica(o, 'REMESH', mode='VOXEL', voxel_size=voxel, use_smooth_shade=True)
    modifica(o, 'SMOOTH', factor=vezes, iterations=liso)
    return aplica(o)


def casca(secoes):
    """Pele por seções fechadas (lista de anéis com o mesmo número de pontos), com tampas."""
    s = np.asarray(secoes, float)
    n, k = s.shape[:2]
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)]
    f += [tuple(range(k))[::-1], tuple((n - 1) * k + j for j in range(k))]
    return s.reshape(-1, 3), f


def oval(a, b, n=40, exp=2.6):
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    c, s = np.cos(t), np.sin(t)
    return np.sign(c) * abs(c) ** (2 / exp) * a, np.sign(s) * abs(s) ** (2 / exp) * b


# ---------- telefone ----------
def m_plastico(c=LIMAO):
    m, n = material('plastico')
    p = n('ShaderNodeTexCoord').outputs['Object']
    r = n.ruido(p, 26, 4)
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': cor(c), 'Roughness': n.rampa(r, [(.35, .26), (.7, .42)]), 'Specular__IOR__Level': .4, 'Coat__Weight': .35, 'Coat__Roughness': .12,
                                               'Emission__Color': cor('#c6ff00'), 'Emission__Strength': .10}).outputs[0])
    return m


def fone(L=1.0, mat=None):
    """Fone de telefone antigo, pendurado pelo fio: o bocal fica em cima. Centro em z = 0, tamanho L."""
    mat = mat or m_plastico()
    sec = []
    for t in np.linspace(-1, 1, 60):
        k = np.clip((abs(t) - .52) / .34, 0, 1)
        k = k * k * (3 - 2 * k)
        w, d = .062 + .040 * k, .050 + .006 * k
        if abs(t) > .93:
            f = math.sqrt(max(0, 1 - ((abs(t) - .93) / .075) ** 2)) * .97 + .03
            w, d = w * f, d * f
        x, y = oval(w, d)
        sec.append(np.c_[x, y - .075 * (1 - t * t), np.full(40, t * .5)])
    partes = [casca(sec)]
    for s in (-1, 1):
        a = []
        for y, r in ((-.01, .06), (.0, .096), (.03, .106), (.085, .109), (.112, .105), (.122, .094), (.124, .02)):
            t = np.linspace(0, 2 * np.pi, 48, endpoint=False)
            a.append(np.c_[np.cos(t) * r, np.full(48, y), np.sin(t) * r])
        a = np.array(a)
        g = math.radians(13) * s                                            # as conchas olham um pouco para o meio
        y, z = a[..., 1] * math.cos(g) + a[..., 2] * math.sin(g), -a[..., 1] * math.sin(g) + a[..., 2] * math.cos(g)
        a[..., 1], a[..., 2] = y, z + s * .392
        partes.append(casca(a))
    o = junta('fone', partes, mat, .0055, 7)
    aneis = []
    for s in (-1, 1):                                                       # friso que separa a concha do corpo
        t = np.linspace(0, 2 * np.pi, 60)
        g = math.radians(13) * s
        y, z = .068, np.sin(t) * .1105
        aneis.append(tubo('friso', np.c_[np.cos(t) * .1105, y * math.cos(g) + z * math.sin(g), -y * math.sin(g) + z * math.cos(g) + s * .392], .0026, m_pintado('#20260a', .5)))
    t = [(0, -.012, .488), (0, -.012, .505), (0, -.012, .53), (0, -.012, .56)]
    prende = casca([np.c_[np.cos(a := np.linspace(0, 2 * np.pi, 24, endpoint=False)) * r, np.sin(a) * r - .012, np.full(24, z)] for z, r in ((.47, .032), (.50, .031), (.505, .026), (.55, .021), (.555, .014))])
    o2 = malha('prende', *prende, mat, True)
    objs = [o, o2] + aneis
    for q in objs:
        q.matrix_world = Matrix.Scale(L, 4) @ q.matrix_world
    return objs


def fio_mola(pontos, r=.034, esp=.0095, voltas_m=26, mat=None, abre=1.35):
    """Fio espiral ao longo de um caminho. As voltas se abrem perto do alto, onde o fio aguenta mais peso."""
    P = np.asarray(pontos, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    q = np.linspace(0, t[-1], 3000)
    C = np.stack([PchipInterpolator(t, P[:, i])(q) for i in range(3)], -1)
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    A = np.cross(T, [0, 1, 0])
    A /= np.linalg.norm(A, axis=1)[:, None]
    B = np.cross(T, A)
    dens = voltas_m / (1 + (abre - 1) * q / q[-1])
    fase = 2 * np.pi * np.r_[0, np.cumsum(dens[1:] * np.diff(q))]
    n = int(fase[-1] / (2 * np.pi) * 18)
    ff = np.linspace(0, fase[-1], n)
    qq = np.interp(ff, fase, q)
    ent = np.clip(qq / .12, 0, 1)
    I = lambda M: np.stack([np.interp(qq, q, M[:, i]) for i in range(3)], -1)
    pts = I(C) + r * ent[:, None] * (np.cos(ff)[:, None] * I(A) + np.sin(ff)[:, None] * I(B))
    return tubo('fio', pts, esp, mat or m_plastico())


# ---------- letras de pedra ----------
def m_gesso(z0=0.0, alt=1.0):
    m, n = material('gesso')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g = n.ruido(p, 5, 8, .62)
    po = n.ruido(p, 60, 4)
    c = n.mix(n.rampa(g, [(.35, 0.0), (.7, 1.0)]), cor('#d9d2c4'), cor('#fbf8f0'))
    z = n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeNewGeometry').outputs['Position']).outputs[2]
    k = n('ShaderNodeMapRange', Value=n.conta('ADD', z, n.conta('MULTIPLY', g, .35)), _1=z0 + .18, _2=z0 + .18 + alt * .34, _3=1.0, _4=0.0).outputs[0]
    c = n.mix(n.conta('MULTIPLY', k, .8), c, cor('#d98f4c'))                 # poeira de areia embaixo
    h = n.conta('ADD', n.conta('MULTIPLY', g, .7), n.conta('MULTIPLY', po, .3))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .88, 'Specular__IOR__Level': .2, 'Normal': n('ShaderNodeBump', Strength=.35, Distance=.012, Height=h).outputs[0]}).outputs[0])
    return m


def altura_maiuscula():
    c = bpy.data.curves.new('medida', 'FONT')
    c.body, c.font, c.size = 'H', bpy.data.fonts.load(ttf(900), check_existing=True), 1
    o = bpy.data.objects.new('medida', c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    a = o.dimensions.y
    bpy.data.objects.remove(o)
    return a


def letra(ch, alt=1.0, fundo=.26, mat=None):
    """Letra em pé, com a altura de maiúscula pedida. Origem embaixo, no meio."""
    c = bpy.data.curves.new('letra', 'FONT')
    c.body = ch
    c.font = bpy.data.fonts.load(ttf(900), check_existing=True)
    c.size, c.resolution_u = 1, 16
    c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = fundo / 2 * .7 / alt, .009, 2, -.009
    o = bpy.data.objects.new('letra', c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    aplica_txt = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    o = bpy.data.objects.new('letra', aplica_txt)
    bpy.context.scene.collection.objects.link(o)
    v = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    k = alt / (altura_maiuscula() if ch in 'ÃÁÉÍÓÚÂÊÔÇ' else np.ptp(v[:, 1]))   # o acento não conta na altura
    v = np.c_[(v[:, 0] - (v[:, 0].min() + v[:, 0].max()) / 2) * k, -v[:, 2] * k, (v[:, 1] - v[:, 1].min()) * k]
    o.data.vertices.foreach_set('co', v.ravel())
    o.data.update()
    o.data.materials.clear()
    o.data.materials.append(mat or m_gesso())
    o['larg'] = float(np.ptp(v[:, 0]))
    return o


# ---------- sandálias ----------
def m_couro(c1='#8a4f28', c2='#5b2f16', escala=1.0):
    m, n = material('couro')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g = n.ruido(p, 7 * escala, 6, .6)
    v = n('ShaderNodeTexVoronoi', Vector=p, Scale=95 * escala).outputs[0]
    c = n.mix(n.rampa(g, [(.3, 0.0), (.72, 1.0)]), cor(c2), cor(c1))
    h = n.conta('ADD', n.conta('MULTIPLY', v, .5), n.conta('MULTIPLY', g, .5))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': n.rampa(g, [(.3, .62), (.7, .42)]), 'Specular__IOR__Level': .45, 'Normal': n('ShaderNodeBump', Strength=.35, Distance=.004, Height=h).outputs[0]}).outputs[0])
    return m


def sola_contorno(n=140, folga=0.0):
    """Contorno de um pé direito: x para o lado, y para a frente (dedos), comprimento 1."""
    P = np.array([(0, -.5), (.085, -.485), (.135, -.42), (.145, -.33), (.128, -.18), (.125, -.03), (.150, .12), (.178, .23), (.180, .32), (.150, .41), (.085, .475), (.0, .5), (-.085, .487), (-.140, .425), (-.158, .33), (-.150, .22),
                  (-.118, .08), (-.095, -.05), (-.098, -.18), (-.125, -.32), (-.128, -.42), (-.085, -.482)])
    Q = np.r_[P, P[:1]]
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]
    q = np.linspace(0, t[-1], n, endpoint=False)
    C = CubicSpline(t, Q, bc_type='periodic')
    p, d = C(q), C(q, 1)
    nn = np.c_[d[:, 1], -d[:, 0]] / np.linalg.norm(d, axis=1)[:, None]
    return p + nn * folga


def curva_sola(y):
    """A sola sobe um pouco no calcanhar e na ponta."""
    return .028 * np.clip((y - .22) / .28, 0, 1) ** 2 + .020 * np.clip((-y - .05) / .4, 0, 1) ** 1.3


def lamina(nome, folga, z0, z1, mat, bev=.004):
    c = sola_contorno(folga=folga)
    k = len(c)
    ane = []
    for z, f in ((z0, -bev), (z0 + bev, 0), (z1 - bev, 0), (z1, -bev)):
        p = sola_contorno(folga=folga + f)
        ane.append(np.c_[p, z + curva_sola(p[:, 1])])
    v = np.concatenate(ane)
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(3) for j in range(k)]
    # tampas em anéis concêntricos, para a sola poder curvar
    for base, z, vira in ((0, z0, True), (3 * k, z1, False)):
        ant = base
        for s in (.8, .6, .4, .2, .03):
            p = sola_contorno(folga=folga - bev) * [s, 1 - (1 - s) * .55]
            i0 = len(v)
            v = np.r_[v, np.c_[p, z + curva_sola(p[:, 1])]]
            q = [(ant + j, ant + (j + 1) % k, i0 + (j + 1) % k, i0 + j) for j in range(k)]
            f += [a[::-1] for a in q] if vira else q
            ant = i0
        f.append(tuple(range(ant, ant + k)) if not vira else tuple(range(ant, ant + k))[::-1])
    return malha(nome, v, f, mat, True)


def tira(nome, pts, larg, esp, mat, lado):
    """Tira de couro ao longo de pontos. lado: para onde a largura aponta (vetor ou lista de vetores)."""
    P = np.asarray(pts, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    q = np.linspace(0, t[-1], 60)
    C = CubicSpline(t, P)
    c, d = C(q), C(q, 1)
    d /= np.linalg.norm(d, axis=1)[:, None]
    W = np.asarray(lado, float)
    W = np.tile(W, (60, 1)) if W.ndim == 1 else np.stack([np.interp(q / q[-1], np.linspace(0, 1, len(W)), W[:, i]) for i in range(3)], -1)
    W = W - (W * d).sum(1)[:, None] * d
    W /= np.linalg.norm(W, axis=1)[:, None]
    N = np.cross(d, W)
    L = np.interp(q / q[-1], np.linspace(0, 1, len(larg)), larg)
    x, y = oval(.5, esp / 2, 28, 5)
    s = c[:, None] + x[None, :, None] * L[:, None, None] * W[:, None] + y[None, :, None] * N[:, None]
    v, f = casca(s)
    o = malha(nome, v, f, mat, True)
    pes = []
    for m in (-1, 1):                                                        # costura nas duas beiradas
        for i in range(3, 57, 2):
            p = c[i] + W[i] * m * (L[i] / 2 - .010) + N[i] * esp / 2 * np.sign((N[i] * (c[i] - [0, c[i][1], 0])).sum() or 1)
            pes.append((p, d[i], N[i]))
    return o, pes


def pontos_linha(pes, mat, c=.0085, r=.0019):
    v, f = [], []
    u = np.linspace(0, 2 * np.pi, 6, endpoint=False)
    for p, d, n in pes:
        b = np.cross(d, n)
        i0 = len(v)
        for s in (-1, -.6, .6, 1):
            k = r * (1 if abs(s) < .9 else .4)
            v += list(p + d * s * c + (np.cos(u)[:, None] * n + np.sin(u)[:, None] * b) * k)
        f += [(i0 + a * 6 + j, i0 + a * 6 + (j + 1) % 6, i0 + a * 6 + 6 + (j + 1) % 6, i0 + a * 6 + 6 + j) for a in range(3) for j in range(6)]
    return malha('costura', v, f, mat, True)


def sandalia(pe=1):
    """Sandália de couro com comprimento 1. pe 1 = direita, -1 = esquerda."""
    couro, forro, sola, linha = m_couro('#b4703c', '#864e27'), m_couro('#c79460', '#a06c3e', .7), m_couro('#4a2a17', '#2c180c'), m_pintado('#e6cfa2', .8)
    metal, n = material('fivela')
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': cor('#b98f45'), 'Metallic': 1.0, 'Roughness': .32}).outputs[0])
    o = [lamina('sola', .004, 0, .030, sola), lamina('meio', -.001, .030, .042, couro), lamina('forro', -.006, .042, .052, forro)]
    z = .045
    pes = []
    # duas tiras cruzadas no peito do pé e uma reta perto dos dedos
    T = [([(-.165, .26, z - .01), (-.150, .27, z + .06), (-.07, .285, z + .115), (.03, .29, z + .118), (.125, .27, z + .075), (.182, .25, z - .01)], [.085, .075, .085], (0, 1, .12)),
         ([(-.150, .20, z - .01), (-.142, .185, z + .075), (-.075, .13, z + .155), (.02, .06, z + .18), (.105, -.02, z + .12), (.135, -.06, z - .01)], [.07, .062, .07], (.45, 1, .3)),
         ([(.172, .16, z - .01), (.158, .15, z + .07), (.08, .10, z + .160), (-.01, .045, z + .195), (-.085, -.03, z + .125), (-.105, -.075, z - .01)], [.07, .062, .07], (-.45, 1, .3))]
    for p, l, w in T:
        a, b = tira('tira', p, l, .013, couro, w)
        o.append(a)
        pes += b
    # tira do calcanhar e a que fecha no tornozelo
    a, b = tira('calcanhar', [(.118, -.10, z - .01), (.124, -.16, z + .10), (.115, -.30, z + .165), (.075, -.43, z + .185), (0, -.475, z + .19), (-.075, -.43, z + .185), (-.108, -.30, z + .165), (-.108, -.16, z + .10), (-.100, -.10, z - .01)], [.055, .06, .075, .06, .055], .013, couro,
                [(0, 1, .2), (0, .5, 1), (0, 0, 1), (0, 0, 1), (0, 0, 1), (0, .5, 1), (0, 1, .2)])
    o.append(a)
    pes += b
    a, b = tira('tornozelo', [(.119, -.235, z + .150), (.130, -.15, z + .215), (.105, -.045, z + .262), (.0, .005, z + .285), (-.10, -.045, z + .262), (-.122, -.15, z + .215), (-.111, -.235, z + .150)], [.05, .046, .046, .05], .012, couro, (0, .62, 1))
    o.append(a)
    pes += b
    t = np.linspace(0, 2 * np.pi, 40)
    fx = np.sign(np.cos(t)) * abs(np.cos(t)) ** .5 * .034
    fz = np.sign(np.sin(t)) * abs(np.sin(t)) ** .5 * .036
    o.append(tubo('fivela', np.c_[.123 + np.abs(fx) * .1, -.105 + fx, z + .240 + fz], .0052, metal))
    o.append(pontos_linha(pes, linha))
    if pe < 0:
        for q in o:
            q.matrix_world = Matrix.Scale(-1, 4, (1, 0, 0)) @ q.matrix_world
    return o


# ---------- pão ----------
def pao_trancado(R=.37, m=8, a=.088, b=.055, rs=.071, semente=3):
    """Pão trançado em roda, em pé e de frente (é o "O"). Raio externo perto de 0,5; centro em z = 0,5."""
    partes = []
    ph0 = np.linspace(0, 2 * np.pi, 720, endpoint=False)
    for i in range(3):
        ph = m * ph0 / 1 + 2 * np.pi * i / 3
        rad, dep = R + a * np.sin(ph), b * np.sin(2 * ph)
        C = np.c_[rad * np.cos(ph0), dep, rad * np.sin(ph0)]
        T = np.roll(C, -1, 0) - np.roll(C, 1, 0)
        T /= np.linalg.norm(T, axis=1)[:, None]
        A = np.cross(T, [0, 1, 0]); A /= np.linalg.norm(A, axis=1)[:, None]
        B = np.cross(T, A)
        r = rs * (1 + .10 * np.sin(3 * ph0 + i) + .07 * np.sin(7 * ph0 + 2 * i))
        t = np.linspace(0, 2 * np.pi, 22, endpoint=False)
        V = C[:, None] + r[:, None, None] * (np.cos(t)[None, :, None] * A[:, None] * 1.08 + np.sin(t)[None, :, None] * B[:, None] * .95)
        k = 22
        f = [(x * k + j, x * k + (j + 1) % k, ((x + 1) % 720) * k + (j + 1) % k, ((x + 1) % 720) * k + j) for x in range(720) for j in range(k)]
        partes.append((V.reshape(-1, 3), f))
    mt, n = material('casca')
    at = n('ShaderNodeAttribute', {'attribute_name': 'tosta'}).outputs['Fac']
    p = n('ShaderNodeTexCoord').outputs['Object']
    g, fino = n.ruido(p, 9, 6, .6), n.ruido(p, 90, 5, .6)
    k = n.conta('ADD', at, n.conta('MULTIPLY', n.conta('SUBTRACT', g, .5), .55))
    c = n.rampa(k, [(.12, '#f0c98a'), (.34, '#dd9a49'), (.58, '#b56622'), (.85, '#7a3a12')])
    c = n.mix(n.rampa(fino, [(.55, 0.0), (.78, .35)]), c, cor('#efc583'))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': n.rampa(g, [(.3, .34), (.7, .55)]), 'Specular__IOR__Level': .4, 'Coat__Weight': .22, 'Coat__Roughness': .3, 'Subsurface__Weight': .06, 'Subsurface__Radius': (.02, .01, .004),
                                               'Normal': n('ShaderNodeBump', Strength=.4, Distance=.004, Height=n.conta('ADD', fino, n.conta('MULTIPLY', g, .8))).outputs[0]}).outputs[0])
    o = junta('pao', partes, mt, .0062, 5)
    me = o.data
    v = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get('co', v)
    v = v.reshape(-1, 3)
    rho = np.hypot(np.hypot(v[:, 0], v[:, 2]) - R, v[:, 1] * 1.15)
    tosta = np.clip((rho - .070) / .085, 0, 1) * (.72 + .28 * np.clip(-v[:, 1] / .1, -1, 1)) * (.86 + .14 * v[:, 2] / .5)
    v += (fbm(v[:, 0] * 7 + 9, v[:, 2] * 7 + v[:, 1] * 5, 4, semente)[:, None] - .5) * .016 * v / np.linalg.norm(v, axis=1)[:, None]
    v[:, 2] += .5
    me.vertices.foreach_set('co', v.ravel())
    me.attributes.new('tosta', 'FLOAT', 'POINT').data.foreach_set('value', tosta.astype('f'))
    me.update()
    # gergelim nas partes altas, de frente
    nor = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get('normal', nor)
    nor = nor.reshape(-1, 3)
    rng = np.random.default_rng(semente)
    cand = np.flatnonzero((nor[:, 1] < -.35) & (rho > .098))
    esc = rng.choice(cand, 1500, replace=False)
    lat = np.array([-1, -.55, .1, .65, 1])
    raio = np.sqrt(np.clip(1 - lat ** 2, 0, 1)) * (1 - .35 * (lat + 1) / 2)
    u = np.linspace(0, 2 * np.pi, 8, endpoint=False)
    V, Fc = [], []
    for i in esc:
        N = nor[i]
        d = np.cross(N, rng.normal(size=3)); d /= np.linalg.norm(d)
        e = np.cross(N, d)
        s = rng.uniform(.8, 1.2)
        i0 = len(V) * 40
        V.append((v[i] + N * .0014 * s + (lat[:, None, None] * d * .0098 + raio[:, None, None] * (np.cos(u)[None, :, None] * e * .0056 + np.sin(u)[None, :, None] * N * .0034)) * s).reshape(-1, 3))
        Fc += [(i0 + a * 8 + j, i0 + a * 8 + (j + 1) % 8, i0 + a * 8 + 8 + (j + 1) % 8, i0 + a * 8 + 8 + j) for a in range(4) for j in range(8)]
    g = malha('gergelim', np.concatenate(V), Fc, m_pintado('#f2e0b4', .45), True)
    return [o, g]


# ---------- folhinha ----------
def pagina(palavra, faixa=None, rodape=None, tinta='#14160c'):
    """Desenha a folha do calendário e devolve o caminho do PNG."""
    L, A = 1100, 1290
    im = Image.new('RGB', (L, A), '#f7f2e6')
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(len(palavra))
    topo = 250
    if faixa:
        d.rectangle([0, 0, L, topo], fill='#ddff00')
        f = ImageFont.truetype(ttf(900), 118)
        d.text((L / 2, topo / 2 + 22), faixa, font=f, fill=tinta, anchor='mm')
    f = ImageFont.truetype(ttf(900), 100)
    w = d.textlength(palavra, font=f)
    f = ImageFont.truetype(ttf(900), int(100 * 930 / w))
    d.text((L / 2, (topo + A - (130 if rodape else 60)) / 2 + (20 if faixa else -90)), palavra, font=f, fill=tinta, anchor='mm')
    if rodape:
        d.line([(110, A - 205), (L - 110, A - 205)], fill='#14160c', width=5)
        d.text((L / 2, A - 125), rodape, font=ImageFont.truetype(ttf(800), 56), fill=tinta, anchor='mm')
    a = np.asarray(im).astype(float) + rng.normal(0, 2.2, (A, L, 1))
    arq = os.path.join(CACHE, f'folha-{palavra.lower()}.png')
    Image.fromarray(a.clip(0, 255).astype('uint8')).save(arq)
    return arq


def m_papel(img=None):
    m, n = material('papel')
    if img:
        c = n('ShaderNodeTexImage', {'image': bpy.data.images.load(img), 'interpolation': 'Cubic', 'extension': 'EXTEND'}, Vector=n('ShaderNodeUVMap').outputs[0]).outputs[0]
        verso = n('ShaderNodeNewGeometry').outputs['Backfacing']
        c = n.mix(verso, c, cor('#efe8d8'))
    else:
        c = cor('#f7f2e6')
    s = n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .8, 'Specular__IOR__Level': .2})
    t = n('ShaderNodeBsdfTranslucent', Color=c)
    mx = n('ShaderNodeMixShader', _0=.18)
    n.a.links.new(s.outputs[0], mx.inputs[1])
    n.a.links.new(t.outputs[0], mx.inputs[2])
    saida(n, mx.outputs[0])
    return m


def folha(img, l=.94, a=1.10, dobra=None, nome='folha'):
    """Folha de papel; dobra(x, z) devolve (dx, dy, dz) com x e z de 0 a 1 (z = 1 em cima)."""
    n = 60
    X, Z = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n))
    P = np.stack([(X - .5) * l, np.zeros_like(X), (Z - .5) * a], -1)
    if dobra:
        P = P + np.stack(dobra(X, Z), -1)
    f, uv = [], []
    for i in range(n - 1):
        for j in range(n - 1):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            f.append([c * n + d for c, d in q])
            uv += [(X[c, d], Z[c, d]) for c, d in q]
    return malha(nome, P.reshape(-1, 3), f, m_papel(img), True, uv)


def calendario():
    """Bloco de folhinha com 1,0 de largura e base em z = 0."""
    papelao, metal = m_pintado('#b5522b', .7), m_pintado('#2a2a24', .35)
    pg, n = material('bloco')
    p = n('ShaderNodeTexCoord').outputs['Object']
    li = n.ruido(n('ShaderNodeMapping', _0=p, Scale=(2, 330, 2)).outputs[0], 1, 3)
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': n.mix(li, cor('#f4eddc'), cor('#cdbf9f')), 'Roughness': .9, 'Normal': n('ShaderNodeBump', Strength=.6, Distance=.003, Height=li).outputs[0]}).outputs[0])
    o = [caixa('costas', (1.04, .035, 1.36), (0, .085, .68), papelao, .012), caixa('bloco', (.94, .13, 1.10), (0, 0, .62), pg, .004), caixa('barra', (.98, .165, .085), (0, 0, 1.185), metal, .012)]
    def canto(x, z):                                                         # a ponta de baixo levanta com o vento
        k = np.clip((x * .75 + (1 - z) * 1.0) - 1.12, 0, 1)
        return -k * .10, -k ** 1.25 * .62 - .003, k * .20
    s = folha(pagina('HOJE', 'DIA 1', 'a porção de cada dia'), dobra=canto)
    s.matrix_world = Matrix.Translation((0, -.0665, .62))
    b = folha(None, dobra=lambda x, z: tuple(c * .45 for c in canto(x, z)))
    b.matrix_world = Matrix.Translation((0, -.0655, .62))
    return o + [s, b]


def folha_solta(palavra, semente=0):
    rng = np.random.default_rng(semente)
    a, b, c = rng.uniform(-1, 1, 3)
    return folha(pagina(palavra), dobra=lambda x, z: (0 * x, .20 * np.sin((x + z * .35 * a) * 3.4 + b) + .10 * np.sin(z * 4.2 + c), 0 * x))


# ---------- o que fica nas emendas ----------
def antena():
    """Antena parabólica de sítio (raio 1), olhando para cima; centro na origem."""
    m, n = material('chapa')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g = n.ruido(p, 3.2, 8, .65)
    c = n.mix(n.rampa(g, [(.50, 0.0), (.68, 1.0)]), cor('#d9d6cc'), cor('#9a5a34'))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .6, 'Metallic': .15, 'Normal': n('ShaderNodeBump', Strength=.3, Distance=.01, Height=g).outputs[0]}).outputs[0])
    ferro = m_pintado('#4a4640', .5)
    t = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    rs = np.linspace(.03, 1, 26)
    an = [np.c_[np.cos(t) * r, np.sin(t) * r, np.full(96, .36 * r * r)] for r in rs] + [np.c_[np.cos(t) * r, np.sin(t) * r, np.full(96, .36 * r * r - .018)] for r in rs[::-1]]
    v, f = casca(an)
    o = [malha('prato', v, f, m, True), tubo('aro', np.c_[np.cos(np.r_[t, t[:2]]), np.sin(np.r_[t, t[:2]]), np.full(98, .36)], .016, ferro)]
    for k in range(12):                                                    # nervuras
        a = k * np.pi / 6
        o.append(tubo('nerv', [(math.cos(a) * r, math.sin(a) * r, .36 * r * r + .006) for r in np.linspace(.06, .99, 12)], .008, ferro))
    for k in range(3):
        a = k * 2 * np.pi / 3 + .4
        o.append(tubo('haste', [(math.cos(a) * .92, math.sin(a) * .92, .31), (math.cos(a) * .05, math.sin(a) * .05, .86)], .012, ferro))
    x, y = oval(.075, .075, 32, 2)
    o.append(malha('captador', *casca([np.c_[x * s, y * s, np.full(32, z)] for z, s in ((.74, .7), (.75, 1), (.92, 1), (.93, .7))]), m_pintado('#e8e4d8', .5), True))
    return o


def barraca(semente=0, luz_dentro=60):
    """Tenda de pelo de cabra, aberta na frente e com lamparina acesa. Largura perto de 3,4 m."""
    rng = np.random.default_rng(semente)
    m, n = material('pano')
    p = n('ShaderNodeTexCoord').outputs['Object']
    s = n('ShaderNodeSeparateXYZ', _0=p).outputs[0]
    lis = n('ShaderNodeTexWave', {'wave_type': 'BANDS', 'bands_direction': 'X'}, Vector=p, Scale=.9, Distortion=.6, Detail=2.0).outputs[1]
    g = n.ruido(p, 5, 6)
    c = n.mix(n.rampa(lis, [(.60, 0.0), (.66, 1.0)]), cor('#4a3426'), cor('#b79a74'))
    c = n.mix(n.conta('MULTIPLY', g, .4), c, cor('#2e2018'))
    b = n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .95})
    tr = n('ShaderNodeBsdfTranslucent', Color=cor('#c9853f'))
    mx = n('ShaderNodeMixShader', _0=.22)
    n.a.links.new(b.outputs[0], mx.inputs[1]); n.a.links.new(tr.outputs[0], mx.inputs[2])
    saida(n, mx.outputs[0])
    nx, ny = 90, 60
    X, Y = np.meshgrid(np.linspace(-1.7, 1.7, nx), np.linspace(-1, 1.15, ny), indexing='ij')
    pic = np.max([1.75 * h - np.sqrt((X - q) ** 2 * .55 + .004) * .62 for q, h in ((-1.05, .92 + rng.uniform(0, .1)), (0, 1.06), (1.05, .92 + rng.uniform(0, .1)))], axis=0)
    Z = pic * (1 - np.clip(np.where(Y < 0, -Y * .42, Y * .95), 0, 1) ** 1.12)
    Z = Z * (1 - np.clip((abs(X) - 1.15) / .55, 0, 1) ** 1.5 * np.where(Y > -.5, 1, .45)) + .02 * np.sin(X * 9 + rng.uniform(0, 6)) * np.clip(Y + 1, 0, 1)
    v = np.stack([X, Y * 1.35, Z], -1).reshape(-1, 3)
    f = [(i * ny + j, i * ny + j + 1, (i + 1) * ny + j + 1, (i + 1) * ny + j) for i in range(nx - 1) for j in range(ny - 1)]
    o = [malha('tenda', v, f, m, True)]
    pau = m_pintado('#5a4028', .8)
    for q in (-1.05, 0, 1.05):
        o.append(tubo('pau', [(q, -1.34, -.1), (q, -1.34, float(np.interp(q, X[:, 0], Z[:, 0])) + .05)], .022, pau))
        o.append(tubo('corda', [(q, -1.34, float(np.interp(q, X[:, 0], Z[:, 0]))), (q * 1.15, -2.3, 0)], .006, m_pintado('#b79a74', .9)))
    if luz_dentro:
        l = bpy.data.lights.new('lamparina', 'POINT')
        l.energy, l.color, l.shadow_soft_size = luz_dentro, (1, .48, .16), .12
        q = bpy.data.objects.new('lamparina', l)
        bpy.context.scene.collection.objects.link(q)
        q.location = (.2, .1, .55)
        o.append(q)
    return o


def mana(u0, u1, r0, r1, n=520, semente=8):
    """Maná: flocos miúdos e claros espalhados na areia."""
    rng = np.random.default_rng(semente)
    m = m_pintado('#fbf6ea', .6)
    a = np.linspace(0, 2 * np.pi, 7, endpoint=False)
    V, Fc = [], []
    us, rs = rng.uniform(u0, u1, n), rng.uniform(r0, r1, n)
    for u, r in zip(us, rs):
        x, y = (float(q) for q in lugar(u, r))
        z, s = chao(u, r), rng.uniform(.010, .026)
        i0 = len(V) * 21
        g = rng.uniform(.75, 1.2, 7)
        V.append(np.concatenate([np.c_[x + np.cos(a) * s * q * g, y + np.sin(a) * s * q * g, np.full(7, z + h * s)] for q, h in ((.8, -.2), (1, .35), (.55, .8))]))
        Fc += [(i0 + k * 7 + j, i0 + k * 7 + (j + 1) % 7, i0 + k * 7 + 7 + (j + 1) % 7, i0 + k * 7 + 7 + j) for k in range(2) for j in range(7)] + [tuple(range(i0 + 14, i0 + 21))]
    return malha('mana', np.concatenate(V), Fc, m, True)
