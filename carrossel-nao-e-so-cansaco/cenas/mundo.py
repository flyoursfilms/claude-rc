"""O mundo de todos os slides: morro, grama fio a fio, luz e câmera. Tudo é geometria gerada por código (Blender/Cycles)."""
import math
import bpy
import numpy as np
from mathutils import Vector

ALTURA = 1.5  # altura do topo do morro, em metros


# ---------- utilidades ----------
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def cor(hexa, a=1.0):
    """#rrggbb (tela) para linear, como o Blender espera."""
    h = hexa.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c], a)


def malha(nome, v, f, mat=None, liso=False, uv=None):
    m = bpy.data.meshes.new(nome)
    m.from_pydata(np.asarray(v).tolist(), [], [list(map(int, q)) for q in f])
    if uv is not None:
        m.uv_layers.new(name='uv').data.foreach_set('uv', np.asarray(uv, 'f').ravel())
    if liso:
        m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    m.update()
    o = bpy.data.objects.new(nome, m)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        m.materials.append(mat)
    return o


class No:
    """Atalho para montar materiais."""

    def __init__(self, arvore):
        self.a = arvore
        arvore.nodes.clear()

    def __call__(self, tipo, _p=None, **ent):
        n = self.a.nodes.new(tipo)
        for k, v in (_p or {}).items():
            setattr(n, k, v)
        for k, v in ent.items():
            s = n.inputs[int(k[1:])] if k[0] == '_' and k[1:].isdigit() else n.inputs[k.replace('__', ' ')]
            if isinstance(v, bpy.types.NodeSocket):
                self.a.links.new(v, s)
            else:
                s.default_value = v
        return n

    def rampa(self, fac, pontos, modo='LINEAR'):
        n = self('ShaderNodeValToRGB', _0=fac)
        r = n.color_ramp
        r.interpolation = modo
        while len(r.elements) < len(pontos):
            r.elements.new(.5)
        for e, (p, c) in zip(r.elements, pontos):
            e.position, e.color = p, cor(c) if isinstance(c, str) else (c, c, c, 1)
        return n.outputs[0]

    def mix(self, fac, a, b, modo='MIX'):
        n = self('ShaderNodeMix', {'data_type': 'RGBA', 'blend_type': modo})
        for i, v in ((0, fac), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.a.links.new(v, n.inputs[i])
            else:
                n.inputs[i].default_value = v
        return n.outputs[2]

    def conta(self, op, a, b=0.0, c=0.0):
        return self('ShaderNodeMath', {'operation': op}, _0=a, _1=b, _2=c).outputs[0]

    def ruido(self, vetor, escala, detalhe=4, rug=.55, dist=0.0):
        return self('ShaderNodeTexNoise', Vector=vetor, Scale=escala, Detail=detalhe, Roughness=rug, Distortion=dist).outputs[0]


def material(nome):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    return m, No(m.node_tree)


def saida(n, sup, desl=None):
    o = n('ShaderNodeOutputMaterial')
    n.a.links.new(sup, o.inputs[0])
    if desl:
        n.a.links.new(desl, o.inputs[2])


# ---------- ruído em numpy ----------
def ruido2(x, y, semente=0):
    """Ruído de valor suave em 2D, vetorizado (0 a 1)."""
    r = np.random.default_rng(semente).random((256, 256))
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = x - xi, y - yi
    u, v = u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10)
    g = lambda a, b: r[a & 255, b & 255]
    return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v


def fbm(x, y, oit=4, semente=0, ganho=.5):
    s = np.zeros_like(x, float)
    a, t = 1.0, 0.0
    for i in range(oit):
        s += a * ruido2(x * 2 ** i + 17.3 * i, y * 2 ** i - 9.1 * i, semente + i)
        t += a
        a *= ganho
    return s / t


# ---------- morro ----------
class Morro:
    def __init__(self, larg=5.2, prof=5.0, plano=1.0, altura=ALTURA, semente=3):
        self.l, self.p, self.plano, self.h, self.s = larg, prof, plano, altura, semente

    def z(self, x, y):
        r = np.sqrt((x / self.l) ** 2 + (y / self.p) ** 2)
        r = np.maximum(0, r - .16 * self.plano)
        base = self.h * np.exp(-(r ** 2) * 1.5)
        return base + .16 * (fbm(x * .45 + 5, y * .45 + 5, 3, self.s) - .5) * np.clip(r * 2.2, .15, 1)

    def normal(self, x, y, e=.05):
        dx = (self.z(x + e, y) - self.z(x - e, y)) / (2 * e)
        dy = (self.z(x, y + e) - self.z(x, y - e)) / (2 * e)
        n = np.stack([-dx, -dy, np.ones_like(dx)], -1)
        return n / np.linalg.norm(n, axis=-1, keepdims=True)

    def cria(self):
        m, n = material('terra')
        g = n('ShaderNodeNewGeometry').outputs['Position']
        c = n.rampa(n.ruido(g, 9, 6), [(.3, '#1a200c'), (.7, '#3a4018')])
        saida(n, n('ShaderNodeBsdfDiffuse', Color=c).outputs[0])
        xs, ys = np.linspace(-14, 14, 180), np.linspace(-11, 16, 180)
        X, Y = np.meshgrid(xs, ys)
        v = np.stack([X, Y, self.z(X, Y)], -1).reshape(-1, 3)
        i = np.arange(179)[:, None] * 180 + np.arange(179)[None]
        f = np.stack([i, i + 1, i + 181, i + 180], -1).reshape(-1, 4)
        return malha('morro', v, f, m, True)


# ---------- grama ----------
def material_grama(ponta='#8fa544', meio='#3f5c1c', base='#18230b', seca='#958a50', secas=.05, translucido=.42):
    m, n = material('grama')
    geo = n('ShaderNodeNewGeometry')
    alt = n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeUVMap').outputs[0]).outputs[1]
    ilha, inst = geo.outputs['Random Per Island'], n('ShaderNodeObjectInfo').outputs['Random']
    c = n.rampa(alt, [(0, base), (.42, meio), (1, ponta)])
    mancha = n.rampa(n.ruido(geo.outputs['Position'], .75, 3), [(.4, 0), (.68, 1)])
    c = n.mix(n.conta('MULTIPLY', mancha, .38), c, n.mix(1, c, cor('#d8c878'), 'OVERLAY'))
    c = n.mix(n.conta('MULTIPLY', n.conta('GREATER_THAN', ilha, 1 - secas), alt), c, cor(seca))
    val = n.conta('MULTIPLY_ADD', ilha, .55, .62)
    val = n.conta('MULTIPLY', val, n.conta('MULTIPLY_ADD', inst, .4, .8))
    c = n('ShaderNodeHueSaturation', Hue=n.conta('MULTIPLY_ADD', inst, .035, .482), Saturation=1.0, Value=val, Color=c).outputs[0]
    d = n('ShaderNodeBsdfDiffuse', Color=c).outputs[0]
    t = n('ShaderNodeBsdfTranslucent', Color=n.mix(.25, c, cor('#c9d94a'))).outputs[0]
    s = n('ShaderNodeMixShader', _0=translucido, _1=d, _2=t).outputs[0]
    b = n('ShaderNodeBsdfGlossy', Color=(1, 1, 1, 1), Roughness=.38).outputs[0]
    saida(n, n('ShaderNodeMixShader', _0=.055, _1=s, _2=b).outputs[0])
    return m


def tufo(nome, mat, semente, n=46, raio=.085, alt=(.12, .3), larg=(.0022, .0042), curva=.55, espiga=0):
    """Um tufo de grama: cada fio é uma fita de 5 trechos que afina e curva."""
    r = np.random.default_rng(semente)
    niv = np.linspace(0, 1, 6)
    ang, rr = r.uniform(0, 2 * np.pi, n), raio * np.sqrt(r.random(n))
    h, w = r.uniform(*alt, n) * r.uniform(.72, 1, n), r.uniform(*larg, n)
    az = ang + r.normal(0, .9, n)
    k = curva * r.uniform(.25, 1.35, n)
    v, f, uv = [], [], []
    for i in range(n):
        d, lado = np.array([np.cos(az[i]), np.sin(az[i])]), np.array([-np.sin(az[i]), np.cos(az[i])])
        th = k[i] * niv ** 1.35 * 1.5
        ds = h[i] / 5
        x = np.concatenate([[0], np.cumsum(np.sin((th[1:] + th[:-1]) / 2) * ds)])
        z = np.concatenate([[0], np.cumsum(np.cos((th[1:] + th[:-1]) / 2) * ds)])
        la = w[i] * np.array([.75, 1, .95, .75, .45, .04])
        c = np.array([np.cos(ang[i]), np.sin(ang[i])]) * rr[i]
        b = len(v)
        for j in range(6):
            p = c + d * x[j]
            for s in (-1, 1):
                q = p + lado * la[j] * s
                v.append((q[0], q[1], z[j]))
        for j in range(5):
            f.append((b + 2 * j, b + 2 * j + 1, b + 2 * j + 3, b + 2 * j + 2))
            uv += [(0, niv[j]), (1, niv[j]), (1, niv[j + 1]), (0, niv[j + 1])]
        if i < espiga:  # sementes na ponta da haste
            for s in range(16):
                t = .72 + .3 * s / 16
                j = min(4, int(t * 5))
                p = np.array([*(c + d * np.interp(t * 5, range(6), x)), np.interp(min(t, 1) * 5, range(6), z) + max(0, t - 1) * h[i]])
                a, e = r.uniform(0, 6.28), .011 * (1.1 - (s / 16) * .6)
                o = np.array([np.cos(a), np.sin(a), 1.5]) * e
                q = np.array([-np.sin(a), np.cos(a), 0]) * e * .28
                b2 = len(v)
                v += [tuple(p), tuple(p + o * .5 + q), tuple(p + o), tuple(p + o * .5 - q)]
                f.append((b2, b2 + 1, b2 + 2, b2 + 3))
                uv += [(0, .9), (1, 1), (1, 1), (0, 1)]
    return malha(nome, v, f, mat, uv=uv)


def planta(morro, tufos, pesos, cam, dens=150, vento=(.34, .08), escala=(.75, 1.25), fora=None, semente=1, alcance=(-9.5, 9.0), larg=6.5, poda=None):
    """Espalha os tufos no morro. Mais denso perto da câmera, ralo onde a vista não alcança."""
    r = np.random.default_rng(semente)
    n = int(dens * (alcance[1] - alcance[0]) * 2 * larg)
    x, y = r.uniform(-larg, larg, n), r.uniform(*alcance, n)
    d = np.hypot(x - cam[0], y - cam[1])
    vis = np.abs(x - cam[0]) < .62 * np.maximum(y - cam[1], 0) + 1.2  # dentro do cone da câmera
    fica = vis & (d > .9)
    if fora:
        fica &= ~fora(x, y)
    x, y = x[fica], y[fica]
    z, nor = morro.z(x, y), morro.normal(x, y)
    onda = fbm(x * .5 + 40, y * .5, 3, 21) * 1.5 + .25
    eixo = nor + np.stack([vento[0] * onda, vento[1] * onda, np.zeros_like(x)], -1) + np.stack([r.normal(0, .12, len(x)), r.normal(0, .12, len(x)), np.zeros(len(x))], -1)
    eixo /= np.linalg.norm(eixo, axis=-1, keepdims=True)
    g = r.uniform(0, 2 * np.pi, len(x))
    aux = np.stack([np.cos(g), np.sin(g), np.zeros_like(g)], -1)
    a = np.cross(eixo, aux)
    a /= np.linalg.norm(a, axis=-1, keepdims=True)
    b = np.cross(eixo, a)
    t = r.uniform(*escala, len(x)) * (.72 + .6 * fbm(x * .8, y * .8 + 9, 3, 33))
    if poda:  # grama mais baixa em volta do objeto
        t = t * poda(x, y)
    c = np.stack([x, y, z - .012], -1)
    qual = r.choice(len(tufos), len(x), p=np.array(pesos) / sum(pesos))
    for i, o in enumerate(tufos):
        s = qual == i
        ca, aa, bb, tt = c[s], a[s], b[s], t[s][:, None] / 2
        v = np.stack([ca - aa * tt - bb * tt, ca + aa * tt - bb * tt, ca + aa * tt + bb * tt, ca - aa * tt + bb * tt], 1).reshape(-1, 3)
        k = np.arange(len(ca))[:, None] * 4 + np.arange(4)[None]
        pai = malha('plantio_' + o.name, v, k)
        pai.instance_type = 'FACES'
        pai.use_instance_faces_scale = True
        pai.show_instancer_for_render = False
        o.parent = pai
    return len(x)


def grama(morro, cam, dens=150, cores=None, fora=None, vento=(.34, .08), alt=1.0, espigas=.012, semente=1, poda=None, fundo=9.0):
    mat = material_grama(**(cores or {}))
    A = lambda a, b: (a * alt, b * alt)
    T = [tufo('t1', mat, 1, 46, .085, A(.10, .26)), tufo('t2', mat, 2, 38, .07, A(.14, .32), curva=.8), tufo('t3', mat, 3, 52, .1, A(.07, .18), curva=.4),
         tufo('t4', mat, 4, 30, .06, A(.18, .4), (.0018, .0032), .7), tufo('t5', mat, 5, 3, .05, A(.42, .62), (.0009, .0014), .35, espiga=3)]
    return planta(morro, T, [.32, .26, .28, .13, espigas], cam, dens, vento, fora=fora, semente=semente, poda=poda, alcance=(-9.5, fundo))


# ---------- luz, câmera, render ----------
def luz(ceu, sol=None, forca_ceu=1.0, horizonte=0):
    """ceu: cores do horizonte ao topo (luz ambiente e reflexos). sol: dict(az, el, forca, cor, ang).
    horizonte: 0 a 1, amacia a passagem do chão para o céu nos reflexos (sem isso o balão parece ter água dentro)."""
    w = bpy.data.worlds.new('ceu')
    bpy.context.scene.world = w
    w.use_nodes = True
    n = No(w.node_tree)
    z = n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeTexCoord').outputs['Generated']).outputs[2]
    if horizonte:
        z = n('ShaderNodeMapRange', Value=z, From__Min=-1.0, From__Max=1.0).outputs[0]
        c = n.rampa(z, [(.5 - horizonte / 2, '#5d6b2c'), (.5 + horizonte / 2, ceu[0]), (.5 + horizonte / 2 + .16, ceu[1]), (1, ceu[2])])
    else:
        c = n.rampa(z, [(0, '#1c2410'), (.02, ceu[0]), (.35, ceu[1]), (1, ceu[2])])
    o = n('ShaderNodeOutputWorld')
    n.a.links.new(n('ShaderNodeBackground', Color=c, Strength=forca_ceu).outputs[0], o.inputs[0])
    if sol:
        s = bpy.data.lights.new('sol', 'SUN')
        s.energy, s.color, s.angle = sol['forca'], cor(sol['cor'])[:3], math.radians(sol.get('ang', 1.2))
        o = bpy.data.objects.new('sol', s)
        bpy.context.scene.collection.objects.link(o)
        a, e = math.radians(sol['az']), math.radians(sol['el'])  # az 0 = atrás da câmera; 90 = direita; 180 = contraluz
        d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def camera(pos, alvo, fov=38, foco=None, f=4.0, desvio=(0, 0)):
    c = bpy.data.cameras.new('cam')
    c.sensor_fit, c.sensor_height, c.sensor_width = 'VERTICAL', 36, 36
    c.lens = 18 / math.tan(math.radians(fov) / 2)
    c.shift_x, c.shift_y = desvio
    if foco:
        c.dof.use_dof, c.dof.focus_distance, c.dof.aperture_fstop = True, foco, f
    o = bpy.data.objects.new('cam', c)
    bpy.context.scene.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    r = bpy.context.scene.render
    r.resolution_x, r.resolution_y = 1080, 1350  # na_tela() depende da proporção
    return o


def render(arq, larg=1080, amostras=192, exposicao=0.0, contraste='AgX - Medium High Contrast', limpar=True, alt=None):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = 'CPU', amostras, True, .015
    c.use_denoising = limpar
    if limpar:
        c.denoiser, c.denoising_input_passes, c.denoising_prefilter = 'OPENIMAGEDENOISE', 'RGB_ALBEDO_NORMAL', 'ACCURATE'
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 8, 4, 3, 6, 8
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.render.film_transparent = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = larg, alt or round(larg * 1.25), 100
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = contraste
    s.view_settings.exposure = exposicao
    s.render.image_settings.file_format, s.render.image_settings.color_mode, s.render.image_settings.color_depth = 'PNG', 'RGBA', '8'
    s.render.filepath = arq
    bpy.ops.render.render(write_still=True)


def na_tela(p):
    """Ponto 3D para fração da tela (0,0 = canto de cima à esquerda). Serve para encaixar o texto."""
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    q = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, Vector(p))
    return round(q.x, 4), round(1 - q.y, 4)
