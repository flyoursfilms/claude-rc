"""Objetos dos slides, modelados por código. Unidade: metro. Todos nascem com a base em z=0."""
import math
import os
import tempfile
import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mundo import No, cor, fbm, malha, material, saida

AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(tempfile.gettempdir(), 'baiano3d-cache')
TERRA = '#b5522b'  # terracota: o acento quente que se repete em todos os slides


# ---------- materiais ----------
def m_madeira(clara='#a9713f', escura='#5d3719', esc=1.0, rug=.42, eixo=1):
    m, n = material('madeira')
    p = n('ShaderNodeTexCoord').outputs['Object']
    e = [22 * esc] * 3
    e[eixo] = 1.3 * esc
    q = n('ShaderNodeMapping', _0=p, Scale=e).outputs[0]
    veio = n.ruido(q, 1.0, 8, .62, .6)
    c = n.rampa(veio, [(.3, escura), (.52, clara), (.75, escura)])
    c = n.mix(.35, c, n.rampa(n.ruido(p, 2.2, 3), [(.3, escura), (.7, clara)]))
    b = n('ShaderNodeBump', Strength=.12, Distance=.004, Height=veio).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': rug, 'Normal': b, 'Coat__Weight': .12, 'Coat__Roughness': .3}).outputs[0])
    return m


def m_tecido(c1='#eee6d6', c2=None, trama=520, rugas=.25, sheen=.25):
    m, n = material('tecido')
    p = n('ShaderNodeTexCoord').outputs['Object']
    c = n.mix(n.rampa(n.ruido(p, 5, 4), [(.35, 0), (.7, 1)]), cor(c1), cor(c2 or c1))
    f = n.ruido(p, trama, 2)
    r = n.ruido(p, 9, 5, .6, .8)
    b = n('ShaderNodeBump', Strength=rugas, Distance=.03, Height=r).outputs[0]
    b = n('ShaderNodeBump', Strength=.22, Distance=.0015, Height=f, Normal=b).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .92, 'Normal': b, 'Sheen__Weight': sheen, 'Specular__IOR__Level': .15}).outputs[0])
    return m


def m_pintado(c1, rug=.38, desgaste=.0):
    m, n = material('pintado')
    p = n('ShaderNodeTexCoord').outputs['Object']
    c = n.mix(n.rampa(n.ruido(p, 3, 5), [(.3, 0), (.8, 1)]), cor(c1), n.mix(1, cor(c1), (.62, .6, .58, 1), 'MULTIPLY'))
    b = n('ShaderNodeBump', Strength=.08, Distance=.004, Height=n.ruido(p, 60, 4)).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': n.conta('MULTIPLY_ADD', n.ruido(p, 14, 5), .25, rug - .12), 'Normal': b}).outputs[0])
    return m


def m_ferro():
    m, n = material('ferro')
    p = n('ShaderNodeTexCoord').outputs['Object']
    r = n.ruido(p, 11, 8, .62)
    c = n.rampa(r, [(.3, '#101211'), (.62, '#23252a'), (.8, '#3a2f28')])
    b = n('ShaderNodeBump', Strength=.35, Distance=.004, Height=n.ruido(p, 85, 5, .6)).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Metallic': .55, 'Roughness': n.conta('MULTIPLY_ADD', r, .3, .24), 'Normal': b}).outputs[0])
    return m


def m_pedra():
    m, n = material('pedra')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g = n.ruido(p, 2.4, 10, .66)
    c = n.rampa(g, [(.28, '#5d5a52'), (.5, '#99948a'), (.72, '#c9c2b3')])
    c = n.mix(n.rampa(n.ruido(p, 38, 6, .7), [(.42, .5), (.6, 0)]), c, cor('#4a4842'))
    alto = n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeNewGeometry').outputs['Normal']).outputs[2]
    musgo = n.conta('MULTIPLY', n.rampa(n.ruido(p, 5, 8, .7), [(.5, 0), (.62, .7)]), n.rampa(alto, [(.1, 0), (.8, 1)]))
    c = n.mix(musgo, c, cor('#6c7440'))
    b = n('ShaderNodeBump', Strength=.9, Distance=.05, Height=g).outputs[0]
    b = n('ShaderNodeBump', Strength=.5, Distance=.006, Height=n.ruido(p, 46, 8, .7), Normal=b).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .93, 'Normal': b}).outputs[0])
    return m


# ---------- formas ----------
def caixa(nome, tam, pos, mat, raio=.012, seg=3, gira=None):
    b = bmesh.new()
    bmesh.ops.create_cube(b, size=1)
    bmesh.ops.scale(b, vec=tam, verts=b.verts)
    if raio:
        bmesh.ops.bevel(b, geom=b.edges[:] + b.verts[:], offset=min(raio, min(tam) * .49), segments=seg, profile=.5, affect='EDGES')
    if gira:
        bmesh.ops.rotate(b, matrix=Matrix.Rotation(gira[0], 3, gira[1]), verts=b.verts, cent=(0, 0, 0))
    bmesh.ops.translate(b, vec=pos, verts=b.verts)
    m = bpy.data.meshes.new(nome)
    b.to_mesh(m)
    b.free()
    m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    m.materials.append(mat)
    o = bpy.data.objects.new(nome, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def placa(nome, contorno, esp, mat, raio=.012, eixo='Y'):
    """Extruda um contorno 2D (x,z) na espessura, com borda arredondada."""
    b = bmesh.new()
    vs = [b.verts.new((x, -esp / 2, z)) for x, z in contorno]
    f = b.faces.new(vs)
    r = bmesh.ops.extrude_face_region(b, geom=[f])
    bmesh.ops.translate(b, vec=(0, esp, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    ed = [e for e in b.edges if len(e.link_faces) == 2 and any(len(q.verts) > 6 for q in e.link_faces) and abs(e.verts[0].co.y - e.verts[1].co.y) < 1e-6]
    if raio:
        bmesh.ops.bevel(b, geom=ed, offset=raio, segments=3, profile=.5, affect='EDGES')
    m = bpy.data.meshes.new(nome)
    b.to_mesh(m)
    b.free()
    m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    m.materials.append(mat)
    o = bpy.data.objects.new(nome, m)
    bpy.context.scene.collection.objects.link(o)
    o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o


def arco(l, a0, a1, r, n=10):
    """Contorno de um retângulo de largura l, de a0 a a1 na altura, com os cantos de cima redondos."""
    t = np.linspace(0, math.pi / 2, n)
    d = [(l / 2 - r + r * math.cos(k), a1 - r + r * math.sin(k)) for k in t]
    return [(-l / 2, a0), (l / 2, a0)] + d + [(-x, z) for x, z in reversed(d)]


def torno(nome, perfil, mat, seg=72):
    """Gira um perfil (raio, altura) em volta do eixo z."""
    p = np.array(perfil, float)
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    v = np.stack([np.outer(p[:, 0], np.cos(a)), np.outer(p[:, 0], np.sin(a)), np.repeat(p[:, 1:2], seg, 1)], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(len(p) - 1), np.arange(seg), indexing='ij')
    k = (j + 1) % seg
    f = np.stack([i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j], -1).reshape(-1, 4)
    return malha(nome, v, f, mat, True)


def tubo(nome, pontos, raio, mat, suave=True):
    c = bpy.data.curves.new(nome, 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps, c.resolution_u = '3D', raio, 6, True, 14
    s = c.splines.new('NURBS' if suave else 'POLY')
    s.points.add(len(pontos) - 1)
    for q, p in zip(s.points, pontos):
        q.co = (*p, 1)
    if suave:
        s.use_endpoint_u, s.order_u = True, 4
    c.materials.append(mat)
    o = bpy.data.objects.new(nome, c)
    bpy.context.scene.collection.objects.link(o)
    return o


def grupo(nome, objs, pos=(0, 0, 0), gz=0.0, inclina=None):
    """Junta objetos num pai. inclina: normal do chão, para o objeto assentar no morro."""
    e = bpy.data.objects.new(nome, None)
    bpy.context.scene.collection.objects.link(e)
    for o in objs:
        o.parent = e
    m = Matrix.Rotation(gz, 4, 'Z')
    if inclina is not None:
        m = Vector((0, 0, 1)).rotation_difference(Vector(inclina)).to_matrix().to_4x4() @ m
    e.matrix_world = Matrix.Translation(pos) @ m
    return e


# ---------- cama ----------
CAMA = dict(l=1.5, c=2.02, trilho=.30, topo=.57)


def afunda(v, peso):
    """O peso da pedra: a cama inteira verga no meio e o colchão cede embaixo dela."""
    v = np.array(v, float)
    if peso:
        y = np.clip(v[:, 1] / 1.06, -1, 1)
        v[:, 2] -= peso * .19 * np.cos(y * np.pi / 2) ** 1.2 * np.clip(v[:, 2] / .25, 0, 1)
        d = np.exp(-((v[:, 0] / .5) ** 2 + ((v[:, 1] + .08) / .5) ** 2) ** 1.3)
        v[:, 2] -= peso * .13 * d * np.clip((v[:, 2] - .28) / .2, 0, 1)
    return v


def deforma(o, f):
    m = o.data
    v = np.empty(len(m.vertices) * 3)
    m.vertices.foreach_get('co', v)
    m.vertices.foreach_set('co', f(v.reshape(-1, 3)).ravel())
    m.update()
    return o


def subdivide(o, n=2, cortes=0):
    b = bmesh.new()
    b.from_mesh(o.data)
    if cortes:
        bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if e.calc_length() > .3], cuts=cortes, use_grid_fill=True)
    b.to_mesh(o.data)
    b.free()
    return o


def colchao(mat, peso=0):
    n = 60
    u = np.linspace(-1, 1, n)
    L, C, H, R = CAMA['l'] / 2 - .01, CAMA['c'] / 2 - .02, .135, .06
    v, f = [], []
    # superelipsoide: caixa macia, com malha regular (serve também de colisor)
    for s in (0, 1, 2, 3, 4, 5):
        a, b = np.meshgrid(u, u, indexing='ij')
        p = np.stack([np.full_like(a, 1 if s % 2 else -1), a, b], -1).reshape(-1, 3)
        p = np.roll(p, s // 2, axis=1)
        q = p * [L, C, H]
        nu = np.clip(q, [-(L - R), -(C - R), -(H - R)], [L - R, C - R, H - R])
        d = q - nu
        t = np.linalg.norm(d, axis=1, keepdims=True)
        q = nu + d / np.maximum(t, 1e-9) * np.minimum(t, R)
        k = np.arange(n - 1)[:, None] * n + np.arange(n - 1)[None]
        fs = np.stack([k, k + 1, k + n + 1, k + n], -1).reshape(-1, 4) + len(v) * 1
        f += (fs if s % 2 else fs[:, ::-1]).tolist()
        v += q.tolist()
    v = np.array(v) + [0, 0, CAMA['topo'] - H]
    v[:, 2] += .012 * np.where(v[:, 2] > CAMA['topo'] - .03, np.sin(v[:, 0] * 14) * np.sin(v[:, 1] * 14), 0)
    o = malha('colchao', afunda(v, peso), f, mat, True)
    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0008)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(o.data)
    b.free()
    return o


def estrado(mat, peso=0):
    l, c, t = CAMA['l'], CAMA['c'], CAMA['trilho']
    o = [caixa('lado', (.04, c, .15), (s * (l / 2 + .02), 0, t), mat, .012) for s in (-1, 1)]
    for q in o:
        subdivide(q, cortes=24)
    o.append(caixa('pe', (l + .08, .045, .2), (0, -c / 2 - .02, t), m_madeira(eixo=0), .014))
    o += [caixa('perna', (.075, .075, .4), (s * (l / 2 - .02), y, .16), m_madeira(eixo=2), .012) for s in (-1, 1) for y in (-c / 2 - .015, c / 2 + .02)]
    cab = placa('cabeceira', arco(l + .14, .12, 1.24, .22), .055, m_madeira(eixo=0), .016)
    cab.location.y = c / 2 + .045
    if peso:
        o = [deforma(q, lambda v: afunda(v, peso)) for q in o]
    return o + [cab]


def le_tecido(nome, mat, esp=.02, sub=1, corta=False):
    d = np.load(os.path.join(CACHE, nome + '.npz'))
    v, f = d['v'], d['f']
    if corta:  # tira o pano que escapou por dentro da moldura da cama
        f = f[~((v[f][..., 1].mean(1) < -.93) & (v[f][..., 2].mean(1) < .34))]
    o = malha(nome, v, f, mat, True)
    if esp:
        s = o.modifiers.new('esp', 'SOLIDIFY')
        s.thickness, s.offset = esp, 1
    if sub:
        s = o.modifiers.new('sub', 'SUBSURF')
        s.levels = s.render_levels = sub
    return o


def cama(peso=0):
    nome = 'peso' if peso else 'livre'
    lencol, madeira = m_tecido('#efe8da', '#e6dccb'), m_madeira()
    manta = m_tecido(TERRA, '#9c4321', trama=260, rugas=.3, sheen=.4)
    o = estrado(madeira, peso) + [colchao(m_tecido('#e9e0cf', trama=300, rugas=.1), peso)]
    o.append(le_tecido('edredom_' + nome, lencol, .026, corta=True))
    o.append(le_tecido('manta_' + nome, manta, .010))
    y = CAMA['c'] / 2
    for i, p, rx, rz, t in ((1, (-.35, y - .13, CAMA['topo'] + .235), 66, 3, 1.04), (2, (.36, y - .15, CAMA['topo'] + .215), 58, -7, 1.02), (1, (.28, y - .45, CAMA['topo'] + .10), 14, -24, .9)):
        q = le_tecido(f'travesseiro{i}', lencol, 0)
        d = q.data
        v = np.empty(len(d.vertices) * 3)
        d.vertices.foreach_get('co', v)
        v = v.reshape(-1, 3) - v.reshape(-1, 3).mean(0)
        v[:, 2] -= .05 * np.exp(-((v[:, 0] / .2) ** 2 + (v[:, 1] / .15) ** 2)) * (v[:, 2] > 0)  # a marca da cabeça
        d.vertices.foreach_set('co', v.ravel())
        q.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(rx), 4, 'X') @ Matrix.Scale(t, 4)
        o.append(q)
    return o


# ---------- pedra ----------
def pedra(r=(.80, .68, .68), semente=4, nivel=6, mat=None):
    """Pedregulho: uma esfera cortada por planos ao acaso (faces de rocha) e depois gasta por ruído."""
    b = bmesh.new()
    bmesh.ops.create_icosphere(b, subdivisions=nivel, radius=1)
    m = bpy.data.meshes.new('pedra')
    b.to_mesh(m)
    b.free()
    v = np.empty(len(m.vertices) * 3)
    m.vertices.foreach_get('co', v)
    d = v.reshape(-1, 3)
    g = np.random.default_rng(semente)
    pl = g.normal(size=(17, 3))
    pl[0] = (0, 0, -1)
    pl /= np.linalg.norm(pl, axis=1, keepdims=True)
    of = g.uniform(.76, .98, 17)
    of[0] = .72
    c = np.maximum(d @ pl.T, .05)
    k = of / c
    raio = -np.log(np.exp(-k * 17).sum(1) + np.exp(-17 * 1.08)) / 17  # mínimo suave
    n3 = lambda e, s: (fbm(d[:, 0] * e + s, d[:, 1] * e + d[:, 2] * e * .7, 5, s) + fbm(d[:, 2] * e - s, d[:, 0] * e * .8 + d[:, 1] * e, 5, s + 7)) / 2 - .5
    raio *= 1 + .16 * n3(1.7, 3) + .07 * n3(5, 11) + .03 * n3(14, 23)
    p = d * raio[:, None] * np.array(r)
    p[:, 2] -= p[:, 2].min()
    m.vertices.foreach_set('co', p.ravel())
    m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    m.update()
    m.materials.append(mat or m_pedra())
    o = bpy.data.objects.new('pedra', m)
    bpy.context.scene.collection.objects.link(o)
    return o


# ---------- força: haltere antigo, de bola ----------
def haltere(r=.27, d=1.06, mat=None):
    f = mat or m_ferro()
    t = np.linspace(0, np.pi, 60)
    o = []
    for s in (-1, 1):
        b = torno('bola', [(r * math.sin(a), -r * math.cos(a)) for a in t], f, 96)
        b.location = (s * d / 2, 0, r)
        a = torno('gola', [(.026, 0), (.062, 0), (.066, .008), (.066, .03), (.05, .042), (.026, .046)], f)
        a.matrix_world = Matrix.Translation((s * (d / 2 - r * .985), 0, r)) @ Matrix.Rotation(-s * math.pi / 2, 4, 'Y')
        o += [b, a]
    w = d / 2 - r * .9
    b = torno('barra', [(0, -w), (.0255, -w), (.0255, -w * .62), (.031, -w * .5), (.033, 0), (.031, w * .5), (.0255, w * .62), (.0255, w), (0, w)], f)
    b.matrix_world = Matrix.Translation((0, 0, r)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    return o + [b]


def m_balao(c='#dcff00'):
    m, n = material('balao')
    lw = n('ShaderNodeLayerWeight', Blend=.35).outputs['Facing']
    k = n.mix(lw, cor('#c4f000'), cor('#8fc400'))
    p = n('ShaderNodeBsdfPrincipled', **{'Base__Color': k, 'Roughness': .45, 'Specular__IOR__Level': .22, 'Subsurface__Weight': .3, 'Subsurface__Radius': (.3, .3, .02), 'Coat__Weight': .12, 'Coat__Roughness': .05, 'Emission__Color': cor('#c6ff00'), 'Emission__Strength': .22})
    saida(n, p.outputs[0])
    return m


def balao(r=.4):
    """Raio r no ponto mais largo; a origem fica no centro da parte redonda."""
    m = m_balao()
    t = np.linspace(0, math.pi, 80)
    per = []
    for a in t:
        s = max(0, (a - math.pi / 2) / (math.pi / 2))
        per.append((r * math.sin(a) * (1 - .17 * s ** 1.6), r * math.cos(a) * (1.03 + .24 * s ** 1.4)))
    b = torno('balao', per, m, 128)
    z = per[-1][1]
    k = torno('no', [(.004, z + .012 * r / .4), (.02 * r / .4, z - .01), (.012 * r / .4, z - .028), (.034 * r / .4, z - .058), (.03 * r / .4, z - .064), (.004, z - .05)], m, 40)
    return [b, k], z - .03


# ---------- porta ----------
PORTA = dict(l=.90, a=2.06, bat=.115)


def moldura(nome, l, a, w, p, pos, mat):
    x, y, z = pos
    return [caixa(nome, (l, p, w), (x, y, z + s * (a / 2 - w / 2)), mat, .006) for s in (-1, 1)] + [caixa(nome, (w, p, a - 2 * w + .01), (x + s * (l / 2 - w / 2), y, z), mat, .006) for s in (-1, 1)]


def porta(abre=112, lado=1, c_folha=TERRA, c_bat='#efe4cf'):
    """lado=1: dobradiça à direita; a folha abre para o lado da câmera."""
    L, A, w = PORTA['l'], PORTA['a'], PORTA['bat']
    b, f = m_pintado(c_bat, .5), m_pintado(c_folha, .4)
    o = [caixa('batente', (w, .17, A + w), (s * (L / 2 + w / 2), 0, (A + w) / 2), b, .01) for s in (-1, 1)]
    o += [caixa('verga', (L + 2 * w + .05, .19, w), (0, 0, A + w / 2), b, .012), caixa('cornija', (L + 2 * w + .13, .23, .035), (0, 0, A + w + .015), b, .01), caixa('soleira', (L + 2 * w, .2, .03), (0, 0, .015), m_madeira(), .006)]
    o += [caixa('friso', (.018, .19, A), (s * (L / 2 + w * .32), 0, A / 2), b, .006) for s in (-1, 1)]
    fl = [caixa('folha', (L - .01, .044, A - .02), (-L / 2, 0, A / 2 + .01), f, .006)]
    for px in (-.215, .215):
        for pz, ph in ((.5, .66), (1.42, .94)):
            for sy in (-1, 1):
                fl += moldura('almofada', .33, ph, .032, .018, (-L / 2 + px, sy * .024, pz), f)
                fl.append(caixa('painel', (.22, .014, ph - .11), (-L / 2 + px, sy * .023, pz), f, .006))
    lat, n = material('latao')
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': cor('#c08a3a'), 'Metallic': 1.0, 'Roughness': .22}).outputs[0])
    for sy in (-1, 1):
        k = torno('macaneta', [(.03, 0), (.03, .006), (.012, .012), (.012, .04), (.026, .05), (.031, .066), (.024, .082), (0, .087)], lat, 40)
        k.matrix_world = Matrix.Translation((-L + .07, sy * .022, 1.0)) @ Matrix.Rotation(-sy * math.pi / 2, 4, 'X')
        fl.append(k)
    e = bpy.data.objects.new('dobradica', None)
    bpy.context.scene.collection.objects.link(e)
    for q in fl:
        q.parent = e
    e.matrix_world = Matrix.Translation((lado * L / 2, -.07, 0)) @ Matrix.Rotation(math.radians(abre) * lado, 4, 'Z') @ Matrix.Scale(lado, 4, (1, 0, 0))
    return o + [e]


# ---------- mesa posta ----------
def cadeira(mat, l=.43, p=.42, h=.455, enc=.98):
    o = [caixa('assento', (l, p, .034), (0, 0, h), mat, .014)]
    for sx in (-1, 1):
        o.append(tubo('perna', [(sx * (l / 2 - .035), -p / 2 + .035, h - .01), (sx * (l / 2 - .01), -p / 2 + .01, 0)], .0165, mat, False))
        x = sx * (l / 2 - .03)
        o.append(tubo('coluna', [(sx * (l / 2 - .008), p / 2 + .03, 0), (x, p / 2 - .025, h - .02), (x, p / 2 - .02, h + .12), (x, p / 2 + .055, enc)], .0165, mat))
        o.append(tubo('travessa', [(sx * (l / 2 - .02), -p / 2 + .02, .2), (sx * (l / 2 - .02), p / 2, .2)], .010, mat, False))
    o.append(tubo('travessa', [(-l / 2 + .02, -p / 2 + .02, .26), (l / 2 - .02, -p / 2 + .02, .26)], .010, mat, False))
    for z, a in ((enc - .075, .11), (enc - .24, .06), (enc - .365, .06)):
        y = p / 2 - .02 + .075 * ((z - h) / (enc - h)) ** 1.6
        n = 18
        X = np.linspace(-l / 2 + .025, l / 2 - .025, n)
        v, f = [], []
        for x in X:
            c = y + .028 * (1 - (2 * x / l) ** 2)
            for dy, dz in ((-.009, -a / 2), (.009, -a / 2), (.012, a / 2), (-.006, a / 2)):
                v.append((x, c + dy, z + dz))
        for i in range(n - 1):
            for j in range(4):
                f.append((i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j))
        f += [(0, 1, 2, 3), (4 * n - 1, 4 * n - 2, 4 * n - 3, 4 * n - 4)]
        q = malha('ripa', v, f, mat)
        b = q.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.limit_method = .005, 3, 'ANGLE'
        q.data.polygons.foreach_set('use_smooth', np.ones(len(q.data.polygons), bool))
        o.append(q)
    return o


def pao(c=.34, l=.155, a=.115, semente=3):
    """Filão: casca que racha nos cortes e fica enfarinhada em cima."""
    n, k = 220, 120
    u, w = np.linspace(-1, 1, n), np.linspace(0, 2 * np.pi, k, endpoint=False)
    U, W = np.meshgrid(u, w, indexing='ij')
    e = (1 - np.abs(U) ** 2.6) ** .5
    X, Y, Z = U * c / 2, e * np.cos(W) * l / 2, e * np.sin(W) * a / 2
    Z = np.where(Z < 0, Z * .55, Z)
    cima = np.clip(np.sin(W), 0, 1) ** 1.2 * (1 - np.abs(U) ** 6)
    t = (X + Y * .55) / (c / 7.2)
    corte = np.exp(-(((t + 50.5) % 1 - .5) / .16) ** 2) * cima * (np.abs(U) < .8)
    r = fbm(X * 40 + 5, W * 3, 4, semente) - .5
    h = 1 - .085 * corte + .05 * np.exp(-((((t + 50.5) % 1 - .5) - .24) / .1) ** 2) * cima + .05 * r
    v = np.stack([X, Y * h, Z * h + a * .275], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(k), indexing='ij')
    q = (j + 1) % k
    f = np.stack([i * k + j, i * k + q, (i + 1) * k + q, (i + 1) * k + j], -1).reshape(-1, 4)
    m, no = material('pao')
    p = no('ShaderNodeTexCoord').outputs['Object']
    at = no('ShaderNodeAttribute', {'attribute_name': 'corte'}).outputs['Fac']
    cc = no.rampa(no.ruido(p, 26, 6), [(.3, '#8a4a1c'), (.55, '#b8732f'), (.75, '#c98a45')])
    cc = no.mix(at, cc, cor('#ecd0a0'))
    far = no.conta('MULTIPLY', no.rampa(no.ruido(p, 60, 6, .7), [(.45, 0), (.62, .65)]), no.rampa(no('ShaderNodeSeparateXYZ', _0=no('ShaderNodeNewGeometry').outputs['Normal']).outputs[2], [(.2, 0), (.9, 1)]))
    cc = no.mix(far, cc, cor('#efe3cd'))
    b = no('ShaderNodeBump', Strength=.6, Distance=.004, Height=no.ruido(p, 95, 6, .65)).outputs[0]
    saida(no, no('ShaderNodeBsdfPrincipled', **{'Base__Color': cc, 'Roughness': .72, 'Normal': b, 'Subsurface__Weight': .08}).outputs[0])
    o = malha('pao', v, f, m, True)
    o.data.attributes.new('corte', 'FLOAT', 'POINT').data.foreach_set('value', corte.ravel().astype('f'))
    return o


def m_barro(c='#b4673c'):
    m, n = material('barro')
    p = n('ShaderNodeTexCoord').outputs['Object']
    k = n.mix(n.rampa(n.ruido(p, 12, 6), [(.3, 0), (.75, 1)]), cor(c), cor('#8b4826'))
    b = n('ShaderNodeBump', Strength=.3, Distance=.002, Height=n.ruido(n('ShaderNodeMapping', _0=p, Scale=(3, 3, 90)).outputs[0], 1.5, 4)).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': k, 'Roughness': .68, 'Normal': b}).outputs[0])
    return m


def jarro(m, h=.27):
    k = h / .27
    p = [(0, 0), (.05, 0), (.062, .01), (.088, .06), (.094, .1), (.082, .145), (.052, .185), (.040, .21), (.044, .24), (.056, .268), (.051, .268), (.039, .238), (.035, .21), (.03, .2), (0, .19)]
    o = torno('jarro', [(a * k, b * k) for a, b in p], m, 80)
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = s.render_levels = 2
    return [o, tubo('alca', [(.046 * k, 0, .235 * k), (.10 * k, 0, .245 * k), (.125 * k, 0, .19 * k), (.115 * k, 0, .13 * k), (.086 * k, 0, .10 * k)], .0095 * k, m)]


def copo(m):
    o = torno('copo', [(0, 0), (.026, 0), (.03, .006), (.037, .05), (.04, .088), (.0365, .088), (.033, .05), (.026, .014), (0, .012)], m, 60)
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = s.render_levels = 2
    return o


# ---------- livro ----------
def livro(capa, a=1.35, prop=.64, esp=.13):
    """Livro em pé com a capa do e-book aplicada na frente. A lombada fica à esquerda de quem olha."""
    l = a * prop
    m, n = material('capa')
    t = n('ShaderNodeTexImage', {'image': bpy.data.images.load(capa), 'interpolation': 'Cubic', 'extension': 'EXTEND'}, Vector=n('ShaderNodeUVMap').outputs[0])
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': t.outputs[0], 'Roughness': .42, 'Coat__Weight': .25, 'Coat__Roughness': .25}).outputs[0])
    fundo = m_pintado('#1d2a1e', .45)
    pg, n = material('paginas')
    p = n('ShaderNodeTexCoord').outputs['Object']
    li = n.ruido(n('ShaderNodeMapping', _0=p, Scale=(3, 420, 3)).outputs[0], 1, 3)
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': n.mix(li, cor('#efe3c8'), cor('#c9b88f')), 'Roughness': .9, 'Normal': n('ShaderNodeBump', Strength=.5, Distance=.002, Height=li).outputs[0]}).outputs[0])
    c = .013
    o = [caixa('miolo', (l - .03, esp - 2 * c, a - .05), (.003, 0, a / 2), pg, .004), caixa('fundo', (l, c, a), (0, esp / 2 - c / 2, a / 2), fundo, .005),
         caixa('frente', (l, c, a), (0, -esp / 2 + c / 2, a / 2), fundo, .005), caixa('lombada', (c * 1.3, esp, a), (-l / 2, 0, a / 2), fundo, .006)]
    e = .0016
    y = -esp / 2 - .0006
    o.append(malha('arte', [(-l / 2 + e, y, e), (l / 2 - e, y, e), (l / 2 - e, y, a - e), (-l / 2 + e, y, a - e)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]))
    return o
