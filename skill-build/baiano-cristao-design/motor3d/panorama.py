"""A faixa contínua: uma câmera panorâmica só, parada no meio da cena. Cada slide ocupa 24 graus da volta, por isso as emendas batem.
Lugar na faixa: u (1 = centro do slide 1, 1.5 = emenda entre o 1 e o 2...) e r (distância da câmera, em metros).
O ambiente (deserto, floresta...) entrega a altura do chão em `panorama.altura`."""
import math
import os
import sys
import bpy
import numpy as np
from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mundo import No, cor, fbm, limpa, malha, material, ruido2, saida  # noqa: E402,F401

GRAU = 24.0                              # largura de um slide, em graus
F = 1080 / math.radians(GRAU)            # pixels por radiano (2578)
YH = 930                                 # linha do horizonte, em pixels
H_CAM = 2.0                              # altura da câmera
N = 7
MARGEM = 240                             # sobra de cada lado, para fundir a luz de um slide na do outro


def altura(x, y, fino=True):
    return np.zeros_like(np.asarray(x, float))


def ang(u):
    return np.radians((np.asarray(u, float) - (N + 1) / 2) * GRAU)


def lugar(u, r):
    a = ang(u)
    return np.sin(a) * r, np.cos(a) * r


def onde(x, y):
    """Inverso de lugar: (u, r)."""
    return np.degrees(np.arctan2(x, y)) / GRAU + (N + 1) / 2, np.hypot(x, y)


def pix(k, x):
    """Pixel x dentro do slide k -> u."""
    return k + (x - 540) / 1080


def alt_pix(y, r):
    """Altura no mundo para aparecer no pixel y à distância r."""
    return H_CAM + math.tan((YH - y) / F) * r


def tam_pix(px, r):
    """Tamanho no mundo para ocupar px pixels à distância r."""
    return px / F * r


def chao(u, r):
    x, y = lugar(u, r)
    return float(altura(np.array([x]), np.array([y]), False)[0])


def na_tela(p, k):
    """Ponto 3D -> pixel dentro do slide k."""
    x, y, z = p
    return round((math.atan2(x, y) - float(ang(k))) * F + 540), round(YH - math.atan2(z - H_CAM, math.hypot(x, y)) * F)


def poe(objs, u, r, dz=0.0, gira=0.0, tomba=0.0, incl=0.0, esc=1.0, z=None):
    """Põe objetos na faixa, de frente para a câmera e com a base no chão (ou na altura z). Ângulos em graus, em torno de Z, Y e X."""
    x, y = (float(v) for v in lugar(u, r))
    M = Matrix.Translation((x, y, (chao(u, r) if z is None else z) + dz)) @ Matrix.Rotation(-float(ang(u)) + math.radians(gira), 4, 'Z') @ Matrix.Rotation(math.radians(tomba), 4, 'Y') @ Matrix.Rotation(math.radians(incl), 4, 'X') @ Matrix.Scale(esc, 4)
    for o in objs:
        o.matrix_world = M @ o.matrix_world
    return M


def ponto(u, r, z):
    x, y = lugar(u, r)
    return float(x), float(y), float(z)


# ---------- luz ----------
def direcao(az, el, k):
    """Vetor que aponta PARA a luz. az visto do slide k: 0 atrás da câmera, 90 direita, 180 contraluz."""
    a, e = math.radians(az) - float(ang(k)), math.radians(el)
    return Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))


def luz(k, ceu, chao_, forca, *sois):
    """ceu: cores do horizonte, meio e topo. Cada sol: dict(az, el, forca, cor, ang)."""
    w = bpy.data.worlds.new('ceu')
    bpy.context.scene.world = w
    w.use_nodes = True
    n = No(w.node_tree)
    z = n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeTexCoord').outputs['Generated']).outputs[2]
    z = n('ShaderNodeMapRange', Value=z, From__Min=-1.0, From__Max=1.0).outputs[0]
    c = n.rampa(z, [(.44, chao_), (.52, ceu[0]), (.68, ceu[1]), (1, ceu[2])])
    o = n('ShaderNodeOutputWorld')
    n.a.links.new(n('ShaderNodeBackground', Color=c, Strength=forca).outputs[0], o.inputs[0])
    for i, sol in enumerate(sois):
        s = bpy.data.lights.new(f'sol{i}', 'SUN')
        s.energy, s.color, s.angle = sol['forca'], cor(sol['cor'])[:3], math.radians(sol.get('ang', .8))
        q = bpy.data.objects.new(f'sol{i}', s)
        bpy.context.scene.collection.objects.link(q)
        q.rotation_euler = direcao(sol['az'], sol['el'], k).to_track_quat('Z', 'Y').to_euler()


def lampada(p, forca, c, raio=.1):
    l = bpy.data.lights.new('lampada', 'POINT')
    l.energy, l.color, l.shadow_soft_size = forca, cor(c)[:3], raio
    o = bpy.data.objects.new('lampada', l)
    bpy.context.scene.collection.objects.link(o)
    o.location = p
    return o


# ---------- câmera e render ----------
def camera(k, margem=0):
    for o in [o for o in bpy.data.objects if o.type == 'CAMERA']:
        bpy.data.objects.remove(o)
    c = bpy.data.cameras.new('cam')
    c.type, c.panorama_type = 'PANO', 'EQUIRECTANGULAR'
    m = (540 + margem) / F
    c.longitude_min, c.longitude_max = -m, m
    c.latitude_min, c.latitude_max = -(1350 - YH) / F, YH / F
    c.clip_start, c.clip_end = .05, 8000
    o = bpy.data.objects.new('cam', c)
    bpy.context.scene.collection.objects.link(o)
    o.matrix_world = Matrix.Translation((0, 0, H_CAM)) @ Matrix.Rotation(-float(ang(k)), 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
    bpy.context.scene.camera = o
    return o


def render(arq, k, margem=MARGEM, esc=1.0, amostras=40, exposicao=0.0, contraste='AgX - Medium High Contrast', limpar=True, tela='AgX'):
    camera(k, margem)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = 'CPU', int(amostras), True, .015
    c.use_denoising = limpar
    if limpar:
        c.denoiser, c.denoising_input_passes, c.denoising_prefilter = 'OPENIMAGEDENOISE', 'RGB_ALBEDO_NORMAL', 'ACCURATE'
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 4, 2, 2, 4, 12
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.render.film_transparent = True
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = round((1080 + 2 * margem) * esc), round(1350 * esc), 100
    s.view_settings.view_transform = tela
    s.view_settings.look = contraste if tela == 'AgX' else 'None'
    s.view_settings.exposure = exposicao
    s.render.image_settings.file_format, s.render.image_settings.color_mode, s.render.image_settings.color_depth = 'PNG', 'RGBA', '8'
    s.render.filepath = arq
    bpy.ops.render.render(write_still=True)


def mascara(arq, k, margem=MARGEM, esc=1.0, amostras=12):
    """Segunda imagem, barata: vermelho = objetos verde-limão (pass_index 1), verde = o que fica NA FRENTE do texto (pass_index 1 ou 2)."""
    m, n = material('mascara')
    i = n('ShaderNodeObjectInfo').outputs['Object Index']
    r = n.conta('COMPARE', i, 1.0, .1)
    g = n.conta('GREATER_THAN', i, .5)
    c = n('ShaderNodeCombineColor', _0=r, _1=g, _2=0.0).outputs[0]
    saida(n, n('ShaderNodeEmission', Color=c).outputs[0])
    bpy.context.view_layer.material_override = m
    render(arq, k, margem, esc, amostras, limpar=False, tela='Raw')
    bpy.context.view_layer.material_override = None


def marca(objs, indice):
    for o in objs:
        o.pass_index = indice
    return objs
