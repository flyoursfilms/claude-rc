"""A mata inteira: chão com trilha, pinheiros, samambaias, troncos com casca e neblina. Usa a faixa contínua de motor3d/panorama.py.
A neblina é por distância, dentro de cada material: sai limpa e rápida, sem o chuvisco da fumaça de verdade."""
import os
import sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', '..', 'skill-build', 'baiano-cristao-design', 'motor3d'))
import panorama as pan  # noqa: E402
from panorama import *  # noqa: E402,F401,F403
from scipy.interpolate import PchipInterpolator  # noqa: E402

# ---------- chão ----------
TRILHA_R = PchipInterpolator([0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 8], [13.2, 13.0, 12.7, 13.1, 12.8, 13.3, 12.9, 13.2, 12.8, 13.2, 12.9, 13.3, 12.9, 13.2, 13.4])
_LR = np.log([4, 8.5, 12, 17, 26, 45, 90, 4000.])
_Z = [-.1, .45, .97, .95, .7, .5, .6, .8]
MONTES = []                               # (x, y, altura, raio, alongamento)


def altura(x, y, fino=True):
    x, y = np.asarray(x, float), np.asarray(y, float)
    fx, fy = x.ravel(), y.ravel()
    u, r = onde(fx, fy)
    lr = np.log(np.clip(r, 4, 4000))
    z = sum(np.interp(lr + d, _LR, _Z) for d in (-.12, 0, .12)) / 3
    z += (fbm(fx * .13 + 5, fy * .13, 4, 3) - .5) * 1.5 * np.clip((r - 12) / 22, 0, 1)
    z += (fbm(fx * .6 + 5, fy * .6, 3, 8) - .5) * .20 * np.clip((r - 6) / 5, .3, 1)
    d = (r - TRILHA_R(np.clip(u, 0, 8))) / .85
    z -= .10 * np.exp(-d ** 4) * np.clip(1.4 - np.abs(d) * .1, 0, 1)
    for mx, my, mh, mr, al in MONTES:
        a = math.atan2(mx, my)
        dx, dy = fx - mx, fy - my
        p, q = dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
        z += mh * np.exp(-((p / (mr * al)) ** 2 + (q / mr) ** 2))
    if fino:
        perto = np.clip(1.25 - r / 40, 0, 1)
        t = np.exp(-d ** 4)
        z += perto * ((fbm(fx * 3.1, fy * 3.1, 4, 14) - .5) * (.16 - .08 * t) + (ruido2(fx * 23, fy * 23, 15) - .5) * (.022 - .008 * t))
    return z.reshape(x.shape)


pan.altura = altura


# ---------- neblina ----------
class Neblina:
    """Cor do ar em cada slide. brilho: (cor, az, el, abertura, força) = de onde vem a claridade."""

    def __init__(self, k, perto, longe, brilhos=(), comeca=9.0, alcance=34.0, baixa=.35, teto=.97):
        self.k, self.perto, self.longe, self.brilhos, self.comeca, self.alcance, self.baixa, self.teto = k, perto, longe, brilhos, comeca, alcance, baixa, teto

    def __call__(self, n, sup):
        cd = n('ShaderNodeCameraData')
        d = cd.outputs['View Distance']
        geo = n('ShaderNodeNewGeometry')
        z = n('ShaderNodeSeparateXYZ', _0=geo.outputs['Position']).outputs[2]
        dens = n.conta('MULTIPLY', n.conta('MAXIMUM', n.conta('SUBTRACT', d, self.comeca), 0), 1 / self.alcance)
        chao_ = n.conta('EXPONENT', n.conta('MULTIPLY', n.conta('MAXIMUM', z, 0), -.32))
        p = n('ShaderNodeMapping', _0=geo.outputs['Position'], Scale=(.055, .055, .16)).outputs[0]
        nuv = n.rampa(n.ruido(p, 1.0, 3), [(.32, .55), (.70, 1.35)])
        dens = n.conta('MULTIPLY', n.conta('MULTIPLY', dens, nuv), n.conta('ADD', 1.0 - self.baixa * .4, n.conta('MULTIPLY', chao_, self.baixa * 2.2)))
        k = n.conta('MULTIPLY', n.conta('SUBTRACT', 1.0, n.conta('EXPONENT', n.conta('MULTIPLY', dens, -1.0))), self.teto)
        fundo = n('ShaderNodeMapRange', Value=d, _1=8.0, _2=110.0, _3=0.0, _4=1.0).outputs[0]
        c = n.mix(fundo, cor(self.perto), cor(self.longe))
        inc = geo.outputs['Incoming']
        for cb, az, el, ab, f in self.brilhos:
            v = direcao(az, el, self.k)
            dt = n('ShaderNodeVectorMath', {'operation': 'DOT_PRODUCT'}, _0=inc, _1=(-v.x, -v.y, -v.z)).outputs['Value']
            g = n.conta('POWER', n.conta('MAXIMUM', dt, 0), ab)
            c = n.mix(n.conta('MULTIPLY', g, f), c, cor(cb), 'ADD')
        raio = n('ShaderNodeLightPath').outputs['Is Camera Ray']
        mx = n('ShaderNodeMixShader', _0=n.conta('MULTIPLY', k, raio))
        n.a.links.new(sup, mx.inputs[1])
        n.a.links.new(n('ShaderNodeEmission', Color=c, Strength=1.0).outputs[0], mx.inputs[2])
        return mx.outputs[0]


# ---------- materiais ----------
def m_chao(nev, musgo='#3f5a1e', terra='#3a2616', folha='#7a4a22'):
    m, n = material('chao')
    p = n('ShaderNodeTexCoord').outputs['Object']
    tr = n('ShaderNodeAttribute', {'attribute_name': 'trilha'}).outputs['Fac']
    a, b, c = n.ruido(p, 1.1, 6, .62), n.ruido(p, 9, 6, .65), n.ruido(p, 60, 4)
    vo = n('ShaderNodeTexVoronoi', Vector=n('ShaderNodeMapping', _0=p, Scale=(1, 1, .4)).outputs[0], Scale=17.0, Randomness=1.0)
    solo = n.mix(n.rampa(b, [(.35, 0.0), (.65, 1.0)]), cor(terra), cor('#5d3d22'))
    solo = n.mix(n.conta('MULTIPLY', n.rampa(vo.outputs[0], [(.12, 1.0), (.30, 0.0)]), .75), solo, n.mix(vo.outputs[1], cor(folha), cor('#a8703a')))
    ver = n.mix(n.rampa(b, [(.35, 0.0), (.68, 1.0)]), cor('#22330f'), cor(musgo))
    ver = n.mix(n.rampa(c, [(.5, 0.0), (.8, .5)]), ver, cor('#8aa040'))
    onde_ = n.conta('SUBTRACT', n.rampa(a, [(.40, 0.0), (.55, 1.0)]), n.conta('MULTIPLY', tr, 1.3))
    base = n.mix(n.conta('MAXIMUM', onde_, 0), solo, ver)
    h = n.conta('ADD', n.conta('MULTIPLY', b, .6), n.conta('MULTIPLY', c, .4))
    s = n('ShaderNodeBsdfPrincipled', **{'Base__Color': base, 'Roughness': .92, 'Specular__IOR__Level': .2, 'Sheen__Weight': .25, 'Normal': n('ShaderNodeBump', Strength=.7, Distance=.03, Height=h).outputs[0]})
    saida(n, nev(n, s.outputs[0]))
    return m


def m_casca(nev, claro='#7d6350', escuro='#2a1c14', musgo='#4c6424', quanto=.55):
    m, n = material('casca')
    p = n('ShaderNodeTexCoord').outputs['Object']
    q = n('ShaderNodeMapping', _0=p, Scale=(1, 1, .11)).outputs[0]
    g, g2 = n.ruido(q, 13.0, 6, .58, .35), n.ruido(n('ShaderNodeMapping', _0=p, Scale=(1, 1, .22)).outputs[0], 27.0, 5, .6, .3)
    f = n.conta('MULTIPLY', n.rampa(n.conta('ABSOLUTE', n.conta('SUBTRACT', g, .5)), [(.0, 0.0), (.055, 1.0)]), n.rampa(n.conta('ABSOLUTE', n.conta('SUBTRACT', g2, .5)), [(.0, .45), (.04, 1.0)]))
    fino = n.ruido(n('ShaderNodeMapping', _0=p, Scale=(1, 1, .4)).outputs[0], 55, 5, .6)
    c = n.mix(f, cor(escuro), n.mix(fino, cor(claro), cor('#9c8370')))
    pos = n('ShaderNodeNewGeometry').outputs['Position']
    mz = n.ruido(pos, 1.7, 6, .65)
    z = n('ShaderNodeSeparateXYZ', _0=p).outputs[2]
    pe = n('ShaderNodeMapRange', Value=z, _1=.2, _2=3.4, _3=1.0, _4=.35).outputs[0]
    mu = n.conta('MULTIPLY', n.rampa(n.conta('MULTIPLY', mz, n.conta('ADD', pe, .35)), [(.42, 0.0), (.60, 1.0)]), quanto)
    c = n.mix(mu, c, n.mix(fino, cor('#2c3d12'), cor(musgo)))
    h = n.conta('ADD', n.conta('MULTIPLY', f, 1.0), n.conta('MULTIPLY', fino, .25))
    s = n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .9, 'Specular__IOR__Level': .22, 'Normal': n('ShaderNodeBump', Strength=.85, Distance=.045, Height=h).outputs[0]})
    saida(n, nev(n, s.outputs[0]))
    return m


def m_folha(nev, claro='#6f9a35', escuro='#24400f', trans=.45, seca=.04):
    m, n = material('folha')
    geo = n('ShaderNodeNewGeometry')
    ilha, inst = geo.outputs['Random Per Island'], n('ShaderNodeObjectInfo').outputs['Random']
    y = n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeUVMap').outputs[0]).outputs[1]
    c = n.mix(n.conta('MULTIPLY_ADD', y, .7, n.conta('MULTIPLY', ilha, .3)), cor(escuro), cor(claro))
    c = n.mix(n.conta('GREATER_THAN', inst, 1 - seca), c, cor('#8a5a22'))
    c = n('ShaderNodeHueSaturation', Hue=n.conta('MULTIPLY_ADD', inst, .05, .475), Saturation=1.0, Value=n.conta('MULTIPLY_ADD', inst, .5, .75), Color=c).outputs[0]
    d = n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .55, 'Specular__IOR__Level': .35})
    t = n('ShaderNodeBsdfTranslucent', Color=n.mix(.35, c, cor('#b9d23c')))
    s = n('ShaderNodeMixShader', _0=trans)
    n.a.links.new(d.outputs[0], s.inputs[1])
    n.a.links.new(t.outputs[0], s.inputs[2])
    saida(n, nev(n, s.outputs[0]))
    return m


# ---------- peças ----------
def dado(nome, v, f, mat, uv=None, liso=True):
    """Só a malha (sem objeto): serve de molde para muitas cópias leves."""
    v, f = np.asarray(v, 'f'), np.asarray(f, 'i')
    m = bpy.data.meshes.new(nome)
    m.vertices.add(len(v))
    m.vertices.foreach_set('co', v.ravel())
    m.loops.add(f.size)
    m.loops.foreach_set('vertex_index', f.ravel())
    m.polygons.add(len(f))
    m.polygons.foreach_set('loop_start', np.arange(0, f.size, f.shape[1], dtype='i'))
    if uv is not None:
        m.uv_layers.new(name='uv').data.foreach_set('uv', np.asarray(uv, 'f')[f.ravel()].ravel())
    m.polygons.foreach_set('use_smooth', np.full(len(f), liso))
    m.update()
    for q in (mat if isinstance(mat, (list, tuple)) else [mat]):
        m.materials.append(q)
    return m


def copia(m, M, nome='c'):
    o = bpy.data.objects.new(nome, m)
    bpy.context.scene.collection.objects.link(o)
    o.matrix_world = M
    return o


def anel(n):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    return np.cos(a), np.sin(a)


def grade_f(na, nr):
    i, j = np.meshgrid(np.arange(nr - 1), np.arange(na), indexing='ij')
    a, b = i * na + j, i * na + (j + 1) % na
    return np.stack([a, b, b + na, a + na], -1).reshape(-1, 4)


def tronco(mat, semente, alt=26, raio=.34, na=84, raiz=1.0, afina=.62):
    """Tronco reto de pinheiro, com raízes abrindo no pé e casca em relevo."""
    r = np.random.default_rng(semente)
    z = np.r_[np.linspace(-.5, 5, 150), np.linspace(5.1, alt, 90)]
    c, s = anel(na)
    A = np.linspace(0, 2 * np.pi, na, endpoint=False)
    R = raio * (1 - afina * np.clip(z / alt, 0, 1) ** 1.1)[:, None] * np.ones(na)
    pe = np.exp(-np.clip(z + .1, 0, None) / .42)[:, None]
    k = r.integers(4, 7)
    f0 = r.uniform(0, 6.28, 3)
    R = R * (1 + pe * raiz * (.42 + .40 * np.cos(k * A + f0[0]) + .16 * np.cos((k + 2) * A + f0[1])))
    x, y = c[None] * 4.6 + z[:, None] * .16 + semente * 7, s[None] * 4.6 - z[:, None] * .13
    g = fbm(x, y, 4, semente)
    R = R * (1 + .055 * (g - .5) * 2) - .05 * raio * np.exp(-((g - .5) / .035) ** 2)
    ex, ey = .10 * np.sin(z * .19 + f0[1]) * np.clip(z / 6, 0, 1), .10 * np.sin(z * .16 + f0[2]) * np.clip(z / 6, 0, 1)
    V = np.stack([c[None] * R + ex[:, None], s[None] * R + ey[:, None], np.broadcast_to(z[:, None], R.shape)], -1).reshape(-1, 3)
    return dado('tronco', V, grade_f(na, len(z)), mat)


def ramo(semente, L=2.6, agulha=.075, dens=1.0, cai=.35):
    """Ramo de pinheiro: haste, galhinhos e agulhas em leque. Aponta para +X e cai na ponta. Devolve (v, f, uv) em triângulos."""
    r = np.random.default_rng(semente)
    V, Fc, UV = [], [], []

    def agulhas(p, d, n, tam):
        d = d / np.linalg.norm(d, axis=1)[:, None]
        t = r.normal(size=(n, 3)) + d * .9 + [0, 0, .25]
        t -= (t * d).sum(1)[:, None] * d * .35
        t /= np.linalg.norm(t, axis=1)[:, None]
        w = np.cross(t, r.normal(size=(n, 3)))
        w /= np.linalg.norm(w, axis=1)[:, None]
        q = tam * r.uniform(.7, 1.2, n)[:, None]
        b = len(V) and sum(len(a) for a in V)
        V.append(np.stack([p - w * q * .042, p + w * q * .042, p + t * q], 1).reshape(-1, 3))
        Fc.append(np.arange(n * 3).reshape(-1, 3) + b)
        UV.append(np.tile([[0, 0], [1, 0], [.5, 1]], (n, 1)))

    def haste(p0, d0, L, curva, rad):
        t = np.linspace(0, 1, 7)
        P = p0 + d0 * (t * L)[:, None] + np.array([0, 0, -1]) * (curva * L * t ** 2)[:, None]
        b = sum(len(a) for a in V)
        c, s = anel(4)
        l1 = np.cross(d0, [0, 0, 1.0]); l1 /= np.linalg.norm(l1) + 1e-6
        l2 = np.cross(d0, l1)
        ra = rad * (1 - .8 * t)
        V.append((P[:, None] + ra[:, None, None] * (c[None, :, None] * l1 + s[None, :, None] * l2)).reshape(-1, 3))
        q = grade_f(4, 7)
        Fc.append(np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]] + b)
        UV.append(np.zeros((28, 2)))
        return P

    P = haste(np.zeros(3), np.array([1, 0, .10]), L, cai * .5, .022)
    for i in range(int(20 * dens)):
        t = .10 + .90 * (i + r.uniform(0, .6)) / (20 * dens)
        p = np.array([np.interp(t, np.linspace(0, 1, 7), P[:, k]) for k in range(3)])
        lado = 1 if i % 2 else -1
        comp = L * .42 * (1 - t * .72) * r.uniform(.75, 1.15)
        d = np.array([.62 + r.normal(0, .1), lado * (.75 + r.normal(0, .12)), r.normal(-.04, .10)])
        d /= np.linalg.norm(d)
        Q = haste(p, d, comp, cai * .55, .007)
        n = int(260 * comp / .7 * dens)
        k = np.sort(r.random(n)) ** .85
        pp = np.stack([np.interp(k, np.linspace(0, 1, 7), Q[:, a]) for a in range(3)], -1)
        agulhas(pp, np.tile(d, (n, 1)), n, agulha)
    n = int(260 * dens)
    k = .3 + .7 * r.random(n)
    agulhas(np.stack([np.interp(k, np.linspace(0, 1, 7), P[:, a]) for a in range(3)], -1), np.tile([1.0, 0, 0], (n, 1)), n, agulha)
    return np.concatenate(V), np.concatenate(Fc), np.concatenate(UV)


def copa(mat, semente, alt=26, de=.22, n=95, larg=3.0, escala_ramo=1.0):
    """Copa de pinheiro (muitos ramos fundidos numa malha só)."""
    r = np.random.default_rng(semente)
    mod = [ramo(semente * 10 + i, dens=.42, agulha=.20) for i in range(3)]
    V, Fc, UV, b = [], [], [], 0
    for i in range(n):
        t = i / n
        z = alt * (de + (1 - de) * t ** .92)
        a = i * 2.399 + r.normal(0, .3)
        L = larg * (1 - t) ** .75 * r.uniform(.72, 1.12) / 2.6 + .08
        v, f, uv = mod[i % 3]
        inc = .30 - .75 * t + r.normal(0, .08)
        x, zz = v[:, 0] * L * math.cos(inc) + v[:, 2] * L * math.sin(inc), -v[:, 0] * L * math.sin(inc) + v[:, 2] * L * math.cos(inc)
        y = v[:, 1] * L
        V.append(np.stack([x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), zz + z], -1))
        Fc.append(f + b)
        UV.append(uv)
        b += len(v)
    return dado('copa', np.concatenate(V), np.concatenate(Fc), mat, np.concatenate(UV), False)


def samambaia(mat, semente, n=11, L=.95):
    """Moita de samambaia: folhas em arco com folíolos que diminuem até a ponta."""
    r = np.random.default_rng(semente)
    V, Fc, UV, b = [], [], [], 0
    for i in range(n):
        a = i * 2 * np.pi / n + r.normal(0, .22)
        l = L * r.uniform(.72, 1.12)
        m = 30
        t = np.linspace(.06, 1, m)
        ab = r.uniform(.75, 1.15)
        th = 1.25 * ab * t ** 1.15                                             # começa em pé e deita
        ds = l / m
        x, z = np.cumsum(np.sin(th + .28) * ds), np.cumsum(np.cos(th + .28) * ds)
        P = np.stack([x, np.zeros(m), z], -1)
        T = np.stack([np.sin(th + .28), np.zeros(m), np.cos(th + .28)], -1)
        up = np.stack([-T[:, 2], np.zeros(m), T[:, 0]], -1)
        w = l * .30 * np.sin(np.pi * np.clip(t * .93 + .07, 0, 1) ** .72) ** .9
        for s in (-1, 1):
            lat = np.tile([0, s, 0.0], (m, 1)) + T * .42 - up * (-.10) + r.normal(0, .05, (m, 3))
            lat /= np.linalg.norm(lat, axis=1)[:, None]
            larg = ds * .62
            q = np.stack([P - T * larg * .2, P + lat * w[:, None] * .45 - T * larg * .62, P + lat * w[:, None] - up * w[:, None] * .20, P + lat * w[:, None] * .45 + T * larg * .75, P + T * larg * .5], 1)
            V.append(q.reshape(-1, 3))
            k = np.arange(m)[:, None] * 5
            Fc.append(np.concatenate([k + [0, 1, 3], k + [1, 2, 3], k + [0, 3, 4]]) + b)
            UV.append(np.tile([[0, .1], [0, .5], [.5, 1], [1, .5], [1, .1]], (m, 1)))
            b += m * 5
        h = np.stack([P + [0, .006, 0], P - [0, .006, 0]], 1).reshape(-1, 3)
        V.append(h)
        k = np.arange(m - 1)[:, None] * 2
        Fc.append(np.concatenate([k + [0, 1, 3], k + [0, 3, 2]]) + b)
        UV.append(np.tile([[0, .3]], (2 * m, 1)))
        b += 2 * m
        c, s = math.cos(a), math.sin(a)
        for j in (-3, -2, -1):
            v = V[j]
            V[j] = np.stack([v[:, 0] * c - v[:, 1] * s, v[:, 0] * s + v[:, 1] * c, v[:, 2]], -1)
    return dado('samambaia', np.concatenate(V), np.concatenate(Fc), mat, np.concatenate(UV), False)


def capim(mat, semente, n=26, alt=(.10, .30)):
    r = np.random.default_rng(semente)
    V, Fc, UV = [], [], []
    for i in range(n):
        a, ro = r.uniform(0, 6.28, 2)
        d, l = np.array([math.cos(a), math.sin(a), 0]), np.array([-math.sin(a), math.cos(a), 0])
        h, w, k = r.uniform(*alt), r.uniform(.003, .006), r.uniform(.2, .9)
        t = np.linspace(0, 1, 5)
        P = np.array([math.cos(ro), math.sin(ro), 0]) * .09 * r.random() ** .5 + d * (h * k * t ** 2)[:, None] + np.array([0, 0, 1]) * (h * t * (1 - .25 * k * t))[:, None]
        b = i * 10
        V.append(np.stack([P - l * w * (1 - t * .9)[:, None], P + l * w * (1 - t * .9)[:, None]], 1).reshape(-1, 3))
        q = np.arange(4)[:, None] * 2
        Fc.append(np.concatenate([q + [0, 1, 3], q + [0, 3, 2]]) + b)
        UV.append(np.stack([np.tile([0, 1], 5), np.repeat(t, 2)], -1))
    return dado('capim', np.concatenate(V), np.concatenate(Fc), mat, np.concatenate(UV), False)


def terreno(u0, u1, q, mat):
    a = ang(np.linspace(u0, u1, int((u1 - u0) * 560 * q)))
    r = [6.0]
    while r[-1] < 260:
        x = r[-1]
        r.append(x + max(.018, x * .0021 if x < 40 else x * .012) / q)
    A, R = np.meshgrid(a, np.array(r))
    X, Y = np.sin(A) * R, np.cos(A) * R
    nr, na = X.shape
    i = (np.arange(nr - 1)[:, None] * na + np.arange(na - 1)[None]).ravel()
    m = dado('chao', np.stack([X, Y, altura(X, Y)], -1).reshape(-1, 3), np.stack([i, i + 1, i + na + 1, i + na], -1), mat)
    u, rr = onde(X.ravel(), Y.ravel())
    d = (rr - TRILHA_R(np.clip(u, 0, 8))) / .85
    m.attributes.new('trilha', 'FLOAT', 'POINT').data.foreach_set('value', np.exp(-d ** 4).astype('f'))
    return copia(m, Matrix(), 'chao')


def espalha(moldes, n, u0, u1, r0, r1, esc, semente, livre=None, tomba=.10, dz=0.0, pot=1.0):
    """Espalha cópias leves. livre(u, r) devolve True onde pode nascer."""
    g = np.random.default_rng(semente)
    # sorteia na volta inteira e só depois recorta: assim slides vizinhos têm as mesmas plantas
    U, R = g.uniform(.2, 7.8, n), r0 + (r1 - r0) * g.random(n) ** pot
    S, G, Q, I, J = g.uniform(*esc, n), g.uniform(0, 6.28, n), g.integers(0, len(moldes), n), g.normal(0, tomba, n), g.normal(0, tomba, n)
    ok = (U > u0) & (U < u1)
    if livre is not None:
        ok &= livre(U, R)
    ii = np.flatnonzero(ok)
    x, y = lugar(U[ii], R[ii])
    z = altura(x, y, False)
    for i, a, b, c in zip(ii, x, y, z):
        copia(moldes[Q[i]], Matrix.Translation((a, b, c + dz * S[i])) @ Matrix.Rotation(I[i], 4, 'X') @ Matrix.Rotation(J[i], 4, 'Y') @ Matrix.Rotation(G[i], 4, 'Z') @ Matrix.Scale(S[i], 4), 'mato')
    return len(ii)


# ---------- a mata ----------
def mata(k, nev, troncos, m=.5 + MARGEM / 1080, q=1.0, folhas=None, casca=None, solo=None, clareira=None, samamb=1.0, ramos=(), moitas=()):
    """troncos: lista de (u, r, raio, tomba) escolhidos à mão, perto da câmera. clareira(u, r) -> True onde não pode ter árvore nem mato alto."""
    u0, u1 = k - m - .06, k + m + .06
    livre = (lambda u, r: ~clareira(u, r)) if clareira else (lambda u, r: np.ones_like(u, bool))
    mc, mf = m_casca(nev, **(casca or {})), m_folha(nev, **(folhas or {}))
    terreno(u0, u1, q, m_chao(nev, **(solo or {})))
    T = [tronco(mc, s) for s in (1, 2, 3, 4)]
    perto = []
    for i, (u, r, raio, tb, frente) in enumerate(troncos):
        if u0 - .15 < u < u1 + .15:
            x, y = (float(a) for a in lugar(u, r))
            e = raio / .34
            M = Matrix.Translation((x, y, chao(u, r) - .05)) @ Matrix.Rotation(-float(ang(u)), 4, 'Z') @ Matrix.Rotation(math.radians(tb), 4, 'Y') @ Matrix.Rotation(i * 1.7, 4, 'Z')
            perto.append(marca([copia(T[i % 4], M @ Matrix.Diagonal((e, e, max(1, e ** .5), 1)), 'perto')], 2 if frente else 0)[0])
    # fundo: pinheiros inteiros sumindo na neblina
    C = [copa(mf, s) for s in (1, 2, 3)]
    g = np.random.default_rng(12)
    n = 520
    U, R = g.uniform(.2, 7.8, n), 22 + 105 * g.random(n) ** 1.25
    E, G = g.uniform(.62, 1.15, n), g.uniform(0, 6.28, n)
    ok = (U > u0 - .1) & (U < u1 + .1) & livre(U, R)
    for i in np.flatnonzero(ok):
        x, y = (float(a) for a in lugar(U[i], R[i]))
        M = Matrix.Translation((x, y, chao(U[i], R[i]) - .1)) @ Matrix.Rotation(G[i], 4, 'Z') @ Matrix.Scale(E[i], 4)
        copia(T[i % 4], M, 'longe')
        copia(C[i % 3], M, 'copa')
    # ramos caindo do alto do quadro
    if ramos:
        rm = [dado(f'ramo{s}', *(lambda a: (a[0], a[1], mf, a[2], False))(ramo(s, L=2.6, agulha=.10, dens=1.5, cai=.5))) for s in (31, 32)]
        for i, (u, r, z, gz, inc, e) in enumerate(ramos):
            if u0 - .3 < u < u1 + .3:
                x, y = (float(a) for a in lugar(u, r))
                marca([copia(rm[i % 2], Matrix.Translation((x, y, z)) @ Matrix.Rotation(-float(ang(u)) + math.radians(gz), 4, 'Z') @ Matrix.Rotation(math.radians(inc), 4, 'Y') @ Matrix.Scale(e, 4), 'ramo')], 2)[0].visible_shadow = False
    # mato
    longe_da_trilha = lambda u, r: np.abs(r - TRILHA_R(np.clip(u, 0, 8))) > 1.15
    S = [samambaia(mf, s) for s in (5, 6, 7)]
    espalha(S, int(1700 * samamb), u0, u1, 14.6, 50, (.6, 1.35), 21, lambda u, r: livre(u, r) & (fbm(u * 9, r * .22, 3, 5) > .45), pot=1.5)
    K = [capim(mf, s) for s in (8, 9)]
    espalha(K, 9000, u0, u1, 7.6, 32, (.5, 1.25), 23, lambda u, r: longe_da_trilha(u, r) & (fbm(u * 11, r * .5, 3, 15) > .42), pot=1.3)
    for i, (u, r, e) in enumerate(moitas):
        if u0 - .1 < u < u1 + .1:
            x, y = (float(a) for a in lugar(u, r))
            copia(S[i % 3], Matrix.Translation((x, y, chao(u, r) - .03)) @ Matrix.Rotation(i * 2.1, 4, 'Z') @ Matrix.Scale(e, 4), 'moita')
    # parede de ar no fim da mata: ninguém vê o vazio
    a = ang(np.linspace(u0 - .1, u1 + .1, 40))
    v = np.stack([np.stack([np.sin(a) * 250, np.cos(a) * 250, np.full(40, z)], -1) for z in (-20, 160)]).reshape(-1, 3)
    j = np.arange(39)
    pm, n = material('ar')
    saida(n, nev(n, n('ShaderNodeEmission', Color=(0, 0, 0, 1)).outputs[0]))
    copia(dado('ar', v, np.stack([j, j + 1, j + 41, j + 40], -1), pm), Matrix(), 'ar')
    return T, mc, mf
