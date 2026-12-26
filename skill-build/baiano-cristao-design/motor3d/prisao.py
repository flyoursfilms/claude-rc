"""Cela de pedra: piso de lajes, muro de blocos com janelas gradeadas e porta, correntes de ferro. Peças em volta da câmera (faixa contínua).
Defina panorama.N antes de importar se o carrossel não tiver 7 slides."""
import math
import os
import sys
import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import panorama as pan  # noqa: E402
from panorama import *  # noqa: E402,F401,F403
from objetos import m_ferro, torno, tubo, m_madeira, placa  # noqa: E402

CHAO = 1.0
_M = {}


def m_rocha(nome, escuro, claro, rug=.92, relevo=.05):
    m, n = material(nome)
    oi = n('ShaderNodeObjectInfo')
    p = n('ShaderNodeTexCoord').outputs['Object']
    q = n('ShaderNodeVectorMath', {'operation': 'ADD'}, _0=p, _1=n('ShaderNodeVectorMath', {'operation': 'SCALE'}, _0=oi.outputs['Location'], Scale=1.7).outputs[0]).outputs[0]
    g = n.ruido(q, 2.6, 10, .65)
    c = n.rampa(g, [(.3, escuro), (.7, claro)])
    c = n('ShaderNodeHueSaturation', Hue=.5, Saturation=1.0, Value=n.conta('MULTIPLY_ADD', oi.outputs['Random'], .5, .75), Color=c).outputs[0]
    b = n('ShaderNodeBump', Strength=.8, Distance=relevo, Height=g).outputs[0]
    b = n('ShaderNodeBump', Strength=.45, Distance=.006, Height=n.ruido(q, 40, 6, .7), Normal=b).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': rug, 'Normal': b}).outputs[0])
    return m


def m_luz(c, forca):
    m, n = material('luz')
    saida(n, n('ShaderNodeEmission', Color=cor(c), Strength=forca).outputs[0])
    return m


def comeca():
    limpa()
    _M.clear()
    _M['muro'] = m_rocha('muro', '#2b2724', '#7d7266')
    _M['piso'] = m_rocha('piso', '#1d1b19', '#5e574d', .8, .03)
    f, n = material('ferro_velho')
    q = n('ShaderNodeTexCoord').outputs['Object']
    g = n.ruido(q, 9, 8, .65)
    c = n.rampa(g, [(.35, '#5a5d66'), (.6, '#8b8f99'), (.75, '#7a4a2c')])
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Metallic': .85, 'Roughness': n.conta('MULTIPLY_ADD', g, .35, .18)}).outputs[0])
    _M['ferro'] = f


def bloco(w, d, h, sem):
    """Pedra lavrada: caixa chanfrada com faces levemente tortas."""
    k = (w, d, h, sem)
    if k not in _M:
        b = bmesh.new()
        bmesh.ops.create_cube(b, size=1)
        bmesh.ops.scale(b, vec=(w, d, h), verts=b.verts)
        bmesh.ops.bevel(b, geom=b.edges, offset=min(w, h, d) * .12, segments=2, profile=.6, affect='EDGES')
        bmesh.ops.subdivide_edges(b, edges=b.edges, cuts=3, use_grid_fill=True)
        g = np.random.default_rng(sem)
        for v in b.verts:
            v.co += Vector(g.normal(0, min(h, d) * .016, 3))
        m = bpy.data.meshes.new('bloco')
        b.to_mesh(m)
        b.free()
        _M[k] = m
    return _M[k]


def novo(malha_, M, mat, indice=0):
    t = M.translation
    o = bpy.data.objects.new(f'{round(t.x * 100)}_{round(t.y * 100)}_{round(t.z * 100)}', malha_)   # tom igual nos slides vizinhos
    bpy.context.scene.collection.objects.link(o)
    if not malha_.materials:
        malha_.materials.append(mat)
    o.matrix_world = M
    o.pass_index = indice
    return o


def base(u, r, z=CHAO):
    x, y = (float(v) for v in lugar(u, r))
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(-float(ang(u)), 4, 'Z')


def piso(u0, u1, r0=5.0, r1=17.0):
    r, f = r0, 0
    while r < r1:
        d = .9
        da = 1.15 / r
        for i in range(int(math.floor(float(ang(u0)) / da)) - 1, int(math.ceil(float(ang(u1)) / da)) + 2):
            t = i * da + (f % 2) * da / 2
            g = np.random.default_rng([i + 5000, f])
            M = Matrix.Translation((math.sin(t) * (r + d / 2), math.cos(t) * (r + d / 2), CHAO - .1 + g.normal(0, .006))) @ Matrix.Rotation(-t + g.normal(0, .02), 4, 'Z')
            novo(bloco(1.12, d * .97, .2, int(g.integers(6))), M, _M['piso'])
        r += d
        f += 1


def muro(u0, u1, r=13.4, vaos=(), alto=17, L=1.0, H=.46):
    """vaos: (u, meia largura em metros, altura de baixo, altura de cima, arco?) = janelas e portas."""
    da = L / r
    for l in range(alto):
        z = CHAO + l * H + H / 2
        for i in range(int(math.floor(float(ang(u0)) / da)) - 1, int(math.ceil(float(ang(u1)) / da)) + 2):
            t = i * da + (l % 2) * da / 2
            fora = False
            for u, w, z0, z1, arco in vaos:
                dx = (t - float(ang(u))) * r
                topo = z1 - ((dx / w) ** 2 * w * .7 if arco else 0)
                if abs(dx) < w + L * .25 and z0 - H * .3 < z < topo:
                    fora = True
            if fora:
                continue
            g = np.random.default_rng([i + 5000, l, 9])
            rr = r + g.normal(0, .035)
            M = Matrix.Translation((math.sin(t) * rr, math.cos(t) * rr, z)) @ Matrix.Rotation(-t, 4, 'Z')
            novo(bloco(L * .965, .5, H * .95, int(g.integers(8))), M, _M['muro'])


def grade(u, r, w, z0, z1, n=5):
    B = base(u, r)
    o = []
    for x in np.linspace(-w * .8, w * .8, n):
        o.append(tubo('barra', [(x, 0, z0 - .1), (x, 0, z1 + .1)], .035, _M['ferro'], False))
    for z in (z0 + (z1 - z0) * .22, z0 + (z1 - z0) * .66):
        o.append(tubo('trava', [(-w, -.02, z), (w, -.02, z)], .028, _M['ferro'], False))
    for q in o:
        q.matrix_world = B
    return o


def clarao(u, r, w, z0, z1, c, forca):
    """Parede de luz atrás de um vão."""
    o = malha('fora', [(-w, 0, z0), (w, 0, z0), (w, 0, z1), (-w, 0, z1)], [(0, 1, 2, 3)], m_luz(c, forca))
    o.matrix_world = base(u, r)
    return o


def _elo(R, r, mat):
    k = ('elo', R, r)
    if k not in _M:
        V, F_ = [], []
        n, m = 28, 10
        for i in range(n):
            a = 2 * math.pi * i / n
            cx, cz = math.cos(a) * R, math.sin(a) * R * .62
            if abs(math.cos(a)) > 0:
                cx += math.copysign(R * .42, math.cos(a))
            for j in range(m):
                b = 2 * math.pi * j / m
                V.append((cx + math.cos(a) * math.cos(b) * r, math.sin(b) * r, cz + math.sin(a) * math.cos(b) * r))
        for i in range(n):
            for j in range(m):
                F_.append((i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m))
        me = bpy.data.meshes.new('elo')
        me.from_pydata(V, [], F_)
        me.polygons.foreach_set('use_smooth', np.ones(len(F_), bool))
        me.materials.append(mat)
        _M[k] = me
    return _M[k]


def corrente(pontos, R=.085, r=.025, indice=2, mat=None, u0=None, u1=None, deitada=False):
    """Elos alternados ao longo dos pontos (x, y, z)."""
    P = np.asarray(pontos, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    passo = R * 2.05
    q = np.arange(0, t[-1], passo)
    C = np.stack([np.interp(q, t, P[:, i]) for i in range(3)], -1)
    T = np.gradient(C, axis=0)
    me = _elo(R, r, mat or _M['ferro'])
    out = []
    for i, (c, d) in enumerate(zip(C, T)):
        if u0 is not None and not u0 < float(onde(c[0], c[1])[0]) < u1:
            continue
        X = Vector(d).normalized()
        Z = Vector((0, 0, 1)) if abs(X.z) < .9 else Vector((c[0], c[1], 0)).normalized()
        Y = Z.cross(X).normalized()
        Z = X.cross(Y)
        M = Matrix((X, Y, Z)).transposed().to_4x4()
        giro = (math.radians(70 if i % 2 else 8) if deitada else math.radians(90 * (i % 2)))
        out.append(novo(me, Matrix.Translation(Vector(c)) @ M @ Matrix.Rotation(giro, 4, 'X'), None, indice))
    return out


def altura(x, y, fino=True):
    return np.full_like(np.asarray(x, float), CHAO)


pan.altura = altura
