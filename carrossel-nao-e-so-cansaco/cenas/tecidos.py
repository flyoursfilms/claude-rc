"""Simula os tecidos uma vez e guarda em cache/. uso: python tecidos.py livre|peso|travesseiros|toalha"""
import os
import sys
import time
import bpy
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mundo import fbm, limpa, malha
from objetos import CACHE, CAMA, afunda, caixa, colchao, estrado, pedra, placa, arco

T = CAMA['topo']


def colide(o, esp=.012, atrito=18):
    o.modifiers.new('col', 'COLLISION')
    o.collision.thickness_outer, o.collision.cloth_friction = esp, atrito


def pano(nome, v, f, massa=.35, rig=12, dobra=.6, encolhe=0, pressao=0, auto=.012, q=7, amort=5):
    o = malha(nome, v, f)
    m = o.modifiers.new('pano', 'CLOTH')
    s, c = m.settings, m.collision_settings
    s.quality, s.mass, s.air_damping = q, massa, amort
    s.tension_stiffness = s.compression_stiffness = rig
    s.shear_stiffness, s.bending_stiffness = rig * .5, dobra
    s.shrink_min = encolhe
    if pressao:
        s.use_pressure, s.uniform_pressure_force = True, pressao
    c.collision_quality, c.distance_min, c.use_self_collision = 4, .012, bool(auto)
    c.self_distance_min = auto or .01
    m.point_cache.frame_end = 400
    return o


def grade(l, c, nx, ny, fz):
    X, Y = np.meshgrid(np.linspace(-l / 2, l / 2, nx), np.linspace(-c / 2, c / 2, ny))
    i = np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None]
    return fz(X, Y), np.stack([i, i + 1, i + nx + 1, i + nx], -1).reshape(-1, 4)


def roda(objs, quadros, cada=None):
    s = bpy.context.scene
    s.frame_start, s.frame_end = 1, quadros
    t = time.time()
    for q in range(1, quadros + 1):
        if cada:
            cada(q)
        s.frame_set(q)
        if q % 10 == 0:
            print('quadro', q, f'{time.time() - t:.0f}s', flush=True)
    dg = bpy.context.evaluated_depsgraph_get()
    os.makedirs(CACHE, exist_ok=True)
    for o in objs:
        m = o.evaluated_get(dg).to_mesh()
        v = np.empty(len(m.vertices) * 3)
        m.vertices.foreach_get('co', v)
        v = v.reshape(-1, 3)
        f = np.array([list(p.vertices) for p in m.polygons])
        np.savez_compressed(os.path.join(CACHE, o.name + '.npz'), v=v.astype('f'), f=f)
        print(o.name, 'min', v.min(0).round(2), 'max', v.max(0).round(2), f'{time.time() - t:.0f}s')


def edredom(nome, alto=.0):
    """Jogado meio torto, sobrando de um lado, como quem acabou de levantar."""
    def fz(X, Y):
        g = -.17
        x, y = X * .94, Y * .94
        x, y = x * np.cos(g) - y * np.sin(g) - .16, x * np.sin(g) + y * np.cos(g) - .24
        z = T + .05 + alto + .16 * fbm(X * 2.6 + 3, Y * 2.6, 3, 8) + .035 * np.sin(Y * 8 + X * 5)
        z = z + .22 * np.exp(-(((x - .32) / .22) ** 2 + ((y - .25) / .3) ** 2))  # monte de pano perto do travesseiro
        return np.stack([x, y, z], -1).reshape(-1, 3)
    v, f = grade(2.0, 1.62, 86, 70, fz)
    return pano(nome, v, f, .4, 14, 1.4, -.07, auto=0, q=5)


def manta(nome, alto=.0):
    def fz(X, Y):
        a = .2
        x, y = X * .96 - .05, Y * .9 - .60 + .04 * np.sin(X * 6)
        x, y = x * np.cos(a) - y * np.sin(a) - .12, x * np.sin(a) + y * np.cos(a) + .02
        return np.stack([x, y, T + .34 + alto + .06 * fbm(X * 4, Y * 5, 3, 12)], -1).reshape(-1, 3)
    v, f = grade(2.1, .66, 92, 30, fz)
    return pano(nome, v, f, .3, 10, .4, -.04, auto=0, q=5)


def travesseiro(nome, pos, gz=0, gx=0, l=.7, c=.48, press=5.5):
    n, k = 40, 28
    X, Y = np.meshgrid(np.linspace(-l / 2, l / 2, n), np.linspace(-c / 2, c / 2, k))
    b = (1 - (2 * np.abs(X) / l) ** 6) * (1 - (2 * np.abs(Y) / c) ** 6)
    cima = np.stack([X, Y, .004 + .05 * b], -1).reshape(-1, 3)
    baixo = np.stack([X, Y, -.004 - .05 * b], -1).reshape(-1, 3)
    i = np.arange(k - 1)[:, None] * n + np.arange(n - 1)[None]
    f = np.stack([i, i + 1, i + n + 1, i + n], -1).reshape(-1, 4)
    v, f = np.concatenate([cima, baixo]), np.concatenate([f, f[:, ::-1] + n * k])
    borda = np.concatenate([np.arange(n), np.arange(1, k) * n + n - 1, (k - 1) * n + np.arange(n - 2, -1, -1), np.arange(k - 2, 0, -1) * n])
    p = np.roll(borda, -1)
    f = np.concatenate([f, np.stack([borda + n * k, p + n * k, p, borda], -1)])
    cx, sx, cz, sz = np.cos(gx), np.sin(gx), np.cos(gz), np.sin(gz)
    v = v @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]).T @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]).T + pos
    return pano(nome, v, f, .3, 9, .25, 0, press, auto=.006)


qual = sys.argv[1]
limpa()
if qual == 'travesseiros':  # inflados sem gravidade; quem posiciona é objetos.cama()
    bpy.context.scene.use_gravity = False
    roda([travesseiro('travesseiro1', (0, 0, 0), press=9), travesseiro('travesseiro2', (0, 2, 0), l=.66, c=.46, press=7)], 34)
elif qual in ('livre', 'peso'):
    p = int(qual == 'peso')
    for o in [colchao(None, p)] + estrado(None, p)[:2]:
        colide(o, .012, 60)
    chao = malha('chao', [(-4, -4, .03), (4, -4, .03), (4, 4, .03), (-4, 4, .03)], [(0, 1, 2, 3)])
    colide(chao)
    objs, cada = [edredom('edredom_' + qual), manta('manta_' + qual)], None
    colide(objs[0], .016, 50)
    if p:
        r = pedra(nivel=4)
        colide(r, .02, 25)
        fim = float(afunda([[0, -.08, T]], 1)[0, 2]) + .035
        r.location = (0, -.08, fim + 1)

        def cada(q):
            r.location.z = fim + max(0, 1 - max(0, q - 26) / 30) ** 1.3 * 1.0
            bpy.context.view_layer.update()
        print('pedra em z', fim)
    roda(objs, 70 if p else 46, cada)
elif qual == 'toalha':
    m = caixa('tampo', (1.1, .8, .04), (0, 0, .72), None, .012)
    colide(m, .008, 60)
    v, f = grade(1.94, 1.62, 78, 66, lambda X, Y: np.stack([X, Y, .78 + .01 * fbm(X * 4, Y * 4, 2, 3)], -1).reshape(-1, 3))
    roda([pano('toalha', v, f, .35, 14, 2.4, 0, auto=.012, q=6)], 45)
