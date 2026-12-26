"""Mundo de bloquinhos de montar: chão de placas com pinos, muros, letras embutidas, morros, árvores, nuvens e bonecos.
Tudo é medido em pinos (P) e fica de frente para a câmera, em volta dela. As peças são cópias leves de poucas malhas; a cor vem do objeto.
Desenho próprio: sem marca nos pinos e com boneco de cabeça quadrada."""
import os
import sys
import tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import panorama as pan  # noqa: E402
from panorama import *  # noqa: E402,F401,F403
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
P = .16                                  # distância entre pinos
HB, HP = P * 1.2, P * .4                 # altura de um bloco e de uma placa
CHAO = 1.0
_M = {}


def altura(x, y, fino=True):
    return np.full_like(np.asarray(x, float), CHAO)


pan.altura = altura


def comeca(ar, inicio=16.0, alcance=70.0):
    """Limpa a cena e cria o plástico. ar: cor da neblina do slide."""
    limpa()
    _M.clear()
    m, n = material('plastico')
    oi = n('ShaderNodeObjectInfo')
    p = n('ShaderNodeTexCoord').outputs['Object']
    risco = n.ruido(n('ShaderNodeMapping', _0=p, Scale=(9, 9, 60)).outputs[0], 3, 4)
    b = n('ShaderNodeBump', Strength=.05, Distance=.004, Height=risco).outputs[0]
    c = n('ShaderNodeHueSaturation', Hue=.5, Saturation=1.22, Value=n.conta('MULTIPLY_ADD', oi.outputs['Random'], .16, .92), Color=oi.outputs['Color']).outputs[0]
    s = n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': n.rampa(risco, [(.3, .16), (.7, .30)]), 'Specular__IOR__Level': .5, 'Coat__Weight': .25, 'Coat__Roughness': .08, 'Normal': b})
    d = n('ShaderNodeCameraData').outputs['View Distance']
    k = n.conta('SUBTRACT', 1.0, n.conta('EXPONENT', n.conta('MULTIPLY', n.conta('MAXIMUM', n.conta('SUBTRACT', d, inicio), 0), -1 / alcance)))
    k = n.conta('MULTIPLY', k, n('ShaderNodeLightPath').outputs['Is Camera Ray'])
    mx = n('ShaderNodeMixShader', _0=k)
    n.a.links.new(s.outputs[0], mx.inputs[1])
    n.a.links.new(n('ShaderNodeEmission', Color=cor(ar)).outputs[0], mx.inputs[2])
    saida(n, mx.outputs[0])
    _M['mat'] = m


# ---------- malhas ----------
def _dado(nome, v, f, mat=None, liso=None):
    m = bpy.data.meshes.new(nome)
    m.from_pydata([tuple(map(float, a)) for a in v], [], [tuple(map(int, a)) for a in f])
    if liso is not None:
        m.polygons.foreach_set('use_smooth', np.asarray(liso, bool))
    m.materials.append(mat or _M['mat'])
    m.update()
    return m


def _caixa(w, d, h, b):
    """Caixa com quina chanfrada: 24 vértices."""
    V, F_ = [], []
    X, Y = w / 2, d / 2
    for z, e in ((0, b), (b, 0), (h - b, 0), (h, b)):
        x, y = X - e, Y - e
        c = b if e == 0 else 0
        V += [(-x + c, -y, z), (x - c, -y, z), (x, -y + c, z), (x, y - c, z), (x - c, y, z), (-x + c, y, z), (-x, y - c, z), (-x, -y + c, z)]
    for i in range(3):
        F_ += [(i * 8 + j, i * 8 + (j + 1) % 8, i * 8 + 8 + (j + 1) % 8, i * 8 + 8 + j) for j in range(8)]
    F_ += [tuple(range(7, -1, -1)), tuple(range(24, 32))]
    return V, F_, [False] * len(F_)


def _pino(cx, cy, z, r, h, n, i0):
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    V = [(cx + math.cos(t) * q, cy + math.sin(t) * q, z + y) for q, y in ((r, 0), (r, h * .84), (r * .93, h)) for t in a]
    F_ = [(i0 + i * n + j, i0 + i * n + (j + 1) % n, i0 + (i + 1) * n + (j + 1) % n, i0 + (i + 1) * n + j) for i in range(2) for j in range(n)] + [tuple(i0 + 2 * n + j for j in range(n))]
    return V, F_, [True] * (2 * n) + [False]


def bloco(w, d=2, h=1.0, pinos=True, lados=20):
    """Malha de um bloco de w x d pinos; h em alturas de bloco (1/3 = placa). Base em z = 0."""
    k = ('b', w, d, round(h, 3), pinos, lados)
    if k not in _M:
        V, F_, L = _caixa(w * P * .994, d * P * .994, h * HB * .996, P * .035)
        if pinos:
            for i in range(w):
                for j in range(d):
                    a, b, c = _pino((i - (w - 1) / 2) * P, (j - (d - 1) / 2) * P, h * HB * .996, P * .30, P * .21, lados, len(V))
                    V, F_, L = V + a, F_ + b, L + c
        _M[k] = _dado('bloco', V, F_, None, L)
    return _M[k]


def redonda(r=1.0, h=1.0, lados=48):
    """Peça redonda com 4 pinos (raio em pinos)."""
    k = ('r', r, h, lados)
    if k not in _M:
        V, F_, L = _pino(0, 0, 0, r * P, h * HB, lados, 0)
        for x, y in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
            a, b, c = _pino(x * r * P * .5, y * r * P * .5, h * HB, P * .30 * r, P * .21 * r, 28, len(V))
            V, F_, L = V + a, F_ + b, L + c
        _M[k] = _dado('redonda', V, F_, None, L)
    return _M[k]


def obj(m, M, c, indice=0):
    t = M.translation                                    # nome pela posição: o tom sorteado sai igual nos slides vizinhos
    o = bpy.data.objects.new(f'{round(t.x * 200)}_{round(t.y * 200)}_{round(t.z * 200)}', m)
    bpy.context.scene.collection.objects.link(o)
    o.matrix_world = M
    o.color = cor(c)
    o.pass_index = indice
    return o


def base(u, r, z=None):
    """Referencial no lugar (u, r): X para a direita, Y para longe da câmera."""
    x, y = (float(v) for v in lugar(u, r))
    return Matrix.Translation((x, y, CHAO if z is None else z)) @ Matrix.Rotation(-float(ang(u)), 4, 'Z')


def gira(a=0, b=0, c=0):
    return Matrix.Rotation(math.radians(a), 4, 'Z') @ Matrix.Rotation(math.radians(b), 4, 'Y') @ Matrix.Rotation(math.radians(c), 4, 'X')


# ---------- letras de 7 x 7 ----------
GLIFOS = {
    'A': '..###..|.#####.|##...##|##...##|#######|##...##|##...##', 'D': '#####..|######.|##...##|##...##|##...##|######.|#####..',
    'E': '#######|#######|##.....|#####..|##.....|#######|#######', 'S': '.######|#######|##.....|.#####.|.....##|#######|######.',
    'M': '##...##|###.###|#######|##.#.##|##...##|##...##|##...##', 'O': '.#####.|#######|##...##|##...##|##...##|#######|.#####.',
    'N': '##...##|###..##|####.##|#######|##.####|##..###|##...##', 'T': '#######|#######|..###..|..###..|..###..|..###..|..###..',
    'U': '##...##|##...##|##...##|##...##|##...##|#######|.#####.', 'I': '###|###|###|###|###|###|###',
    '5': '#######|#######|##.....|######.|.....##|######.|#####..', '2': '######.|#######|.....##|.#####.|##.....|#######|#######',
}


def texto(palavra, esc=1):
    """Conjunto de células (coluna, linha a partir de baixo) e largura."""
    C, x = set(), 0
    for ch in palavra:
        g = GLIFOS[ch].split('|')
        for j, l in enumerate(g):
            for i, q in enumerate(l):
                if q == '#':
                    C |= {((x + i) * esc + a, (6 - j) * esc + b) for a in range(esc) for b in range(esc)}
        x += len(g[0]) + 1
    return C, (x - 1) * esc


# ---------- muro ----------
def muro(celulas, u0, r, u_min, u_max, fundo=2, semente=1, treme=.0):
    """celulas: {(coluna, linha): (cor, índice[, quanto salta para a frente])}. Junta vizinhas da mesma cor em blocos de até 4, desencontrados como tijolo.
    coluna 0 fica em u0. Os blocos são sorteados pela posição, então saem iguais em slides vizinhos."""
    da = P / r / math.radians(GRAU)
    linhas = {}
    for (c, l), v in celulas.items():
        linhas.setdefault(l, {})[c] = v
    for l, cs in linhas.items():
        for c in sorted(cs):
            if (c - 1) in cs and cs[c - 1] == cs[c] and not _corta(c, l, semente):
                continue
            w = 1
            while w < 4 and cs.get(c + w) == cs[c] and not _corta(c + w, l, semente):
                w += 1
            u = u0 + (c + (w - 1) / 2) * da
            if u_min < u < u_max:
                g = np.random.default_rng(abs(hash((c, l, semente))) % 2 ** 31)
                obj(bloco(w, fundo), base(u, r, CHAO + l * HB) @ gira(g.normal(0, .35 + treme)) @ Matrix.Translation((0, g.normal(0, P * .012) - (cs[c][2] if len(cs[c]) > 2 else 0), 0)), cs[c][0], cs[c][1])


def _corta(c, l, s):
    """Emenda de tijolo: a cada 2 a 4 pinos, desencontrada por linha."""
    return (c + l * 2 + (l * 7 + s) % 3) % 4 == 0


# ---------- chão, morros, árvores, nuvens ----------
def _hash(*a):
    return np.random.default_rng([abs(int(x)) + (7 if x < 0 else 0) for x in a])


def placas(u0, u1, cores, r0=5.6, r1=27.0):
    """Chão: faixas de 4 pinos de fundura, cortadas em placas de 8. O espaço entre pinos muda menos de 5% dentro da faixa."""
    r, f = r0, 0
    while r < r1:
        rm = r + 2 * P
        da = 8 * P / rm
        n0, n1 = int(math.floor(float(ang(u0)) / da)), int(math.ceil(float(ang(u1)) / da))
        lados = 20 if r < 12 else 12
        k = ('p', f)
        V, F_, L = [], [], []
        for i in range(9):
            t = (i / 8 - .5) * da * .998
            V += [(math.sin(t) * q, math.cos(t) * q - rm, z) for q, z in ((r + .002, -HP), (r + .002, 0), (r + 4 * P - .002, 0))]
        for i in range(8):
            F_ += [(i * 3 + 0, i * 3 + 3, i * 3 + 4, i * 3 + 1), (i * 3 + 1, i * 3 + 4, i * 3 + 5, i * 3 + 2)]
            L += [False, False]
        for i in range(8):
            for j in range(4):
                t, q = ((i + .5) / 8 - .5) * da, r + (j + .5) * P
                a, b, c = _pino(math.sin(t) * q, math.cos(t) * q - rm, 0, P * .30, P * .21, lados, len(V))
                V, F_, L = V + a, F_ + b, L + c
        _M[k] = _dado('placa', V, F_, None, L)
        for i in range(n0, n1 + 1):
            t = i * da + (f % 2) * da / 2
            x, y = math.sin(t) * rm, math.cos(t) * rm
            g = _hash(i, f)
            obj(_M[k], Matrix.Translation((x, y, CHAO)) @ Matrix.Rotation(-t, 4, 'Z'), cores[int(g.integers(len(cores)))])
        r += 4 * P
        f += 1


def morros(u0, u1, cores, r0=27.0, r1=120.0, alto=1.0, semente=5):
    """Serra em degraus, com blocos que crescem com a distância."""
    r = r0
    f = 0
    while r < r1:
        e = max(1, round(r / 26))                                   # blocos maiores ao longe
        q = 4 * P * e
        da = q / r
        for i in range(int(math.floor(float(ang(u0)) / da)), int(math.ceil(float(ang(u1)) / da)) + 1):
            t = i * da
            x, y = math.sin(t) * r, math.cos(t) * r
            h = float(fbm(np.array([x * .045 + 9]), np.array([y * .045]), 3, semente)[0])
            z = max(0, h - .40) * 34 * alto * min(1, (r - r0 + 3) / 34) * (.55 + r / 110)
            nz = round(z / (HB * e))
            c = cores[int(_hash(i, f, 3).integers(len(cores)))]
            obj(bloco(4, 4, 3, True, 8 if r > 50 else 12), Matrix.Translation((x, y, CHAO + (nz - 3) * HB * e)) @ Matrix.Rotation(-t, 4, 'Z') @ Matrix.Scale(e, 4), c)
        r += q
        f += 1


def arvore(u, r, tipo=0, esc=1.0, verdes=('#2f7d32', '#3f9a3a', '#256b2c')):
    B = base(u, r) @ gira(_hash(int(u * 1000)).uniform(-20, 20)) @ Matrix.Scale(esc, 4)
    for i in range(3):
        obj(bloco(2, 2), B @ Matrix.Translation((0, 0, i * HB)), '#6b4326')
    camadas = [(8, 1), (8, 1), (6, 1), (6, 1), (4, 1), (4, 1), (2, 1), (2, 1)] if tipo else [(6, 1), (8, 1), (8, 1), (8, 1), (6, 1), (4, 1)]
    for i, (w, _) in enumerate(camadas):
        a = (i % 2) * 90 if not tipo else (i % 2) * 45
        obj(bloco(w, w if tipo else max(4, w - 2)), B @ Matrix.Translation((0, 0, (3 + i) * HB)) @ gira(a), verdes[i % len(verdes)])


def nuvem(u, r, z, esc=1.0, c='#f4f6f8', semente=1):
    g = np.random.default_rng(semente)
    B = base(u, r, z) @ Matrix.Scale(esc, 4)
    L = 7
    for l, w in enumerate((L, L + 1, L - 2, L - 4)):
        x0 = g.uniform(-1, 1) * l
        for i in range(w):
            obj(bloco(4, 4), B @ Matrix.Translation(((i - (w - 1) / 2 + x0 * .4) * 4 * P, g.integers(-1, 2) * 2 * P, l * HB)), c)


def espalha(u, r, n, cores, abre=1.0, semente=1, indice=0, alto=0.0):
    """Peças caídas no chão em volta de (u, r)."""
    g = np.random.default_rng(semente)
    for i in range(n):
        x, y = g.normal(0, abre), g.normal(0, abre * .45)
        w = int(g.integers(1, 5))
        t = g.random()
        z = P * .20 + alto * g.random()
        if t < .6:
            R = gira(g.uniform(0, 360))
        elif t < .85:
            R = gira(g.uniform(0, 360)) @ gira(0, 0, 90)
            z += P * 1.0
        else:
            R = gira(g.uniform(0, 360), g.uniform(10, 28), g.uniform(-14, 14))
            z += P * .25 * w
        obj(bloco(w, 2), base(u, r) @ Matrix.Translation((x, y, z)) @ R, cores[int(g.integers(len(cores)))], indice)


def astro(u, r, z, diam, c, brilho=1.0):
    """Lua ou sol em degraus de bloco, com luz própria. diam em metros."""
    m, n = material('astro')
    saida(n, n('ShaderNodeEmission', Color=cor(c), Strength=brilho).outputs[0])
    e = diam / (10 * P)
    for l in range(-4, 4):
        w = 2 * round(math.sqrt(max(0, 5 ** 2 - ((l + .5) * 1.2) ** 2))) or 0
        if w > 0:
            o = obj(bloco(w, 2).copy(), base(u, r, z) @ Matrix.Scale(e, 4) @ Matrix.Translation((0, 0, l * HB)), c)
            o.data.materials.clear()
            o.data.materials.append(m)


def raposa(M, c='#e2701e', branco='#f6efe2', escuro='#3a2218'):
    """Raposa de blocos, de lado, olhando para a direita. 14 pinos de comprimento."""
    T = Matrix.Translation
    add = lambda w, d, h, x, y, z, q, p=False: obj(bloco(w, d, h, p), M @ T((x * P, y * P, z * HB)), q, 2)
    for x in (-2.5, 2.5):
        for y in (-.55, .55):
            add(1, 1, 1.5, x, y, 0, escuro)
    add(7, 2, 1, 0, 0, 1.5, c)
    add(7, 2, 1, 0, 0, 2.5, c, True)
    add(3, 2, .34, 1.6, 0, 1.17, branco)
    add(2, 2, 1, -4.2, 0, 2.3, c)                                    # rabo
    add(3, 2, 1, -5.4, 0, 3.3, c)
    add(3, 2, 1, -6.2, 0, 4.3, c)
    add(2, 2, 1, -6.4, 0, 5.3, branco, True)
    add(4, 4, 1, 4.4, 0, 3.0, branco)                                # cabeça
    add(4, 4, 1, 4.4, 0, 4.0, c)
    add(4, 4, 1, 4.4, 0, 5.0, c)
    add(2, 2, .8, 7.2, 0, 3.0, branco)
    add(1, 1, .5, 8.0, 0, 3.75, escuro)
    for y in (-1.4, 1.4):
        add(1, 1, 1.3, 3.2, y, 6.0, c)
        add(1, 1, .4, 3.2, y, 7.3, escuro)
    add(1, 1, .8, 5.0, -1.62, 4.15, escuro)


# ---------- pintura e boneco ----------
def estampa(palavra, w, h, tinta='#ffffff', tam=.8):
    """Placa fina com palavra pintada (w x h em metros), para colar na frente de um bloco."""
    from pecas3d import ttf
    W, H = 1400, round(1400 * h / w)
    im = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(ttf(900), 200)
    q = min(200 * W * .86 / d.textlength(palavra, font=f), H * tam / .727)
    f = ImageFont.truetype(ttf(900), int(q))
    d.text((W / 2, H / 2 + q * .3635), palavra, font=f, fill=255, anchor='ms')
    return pintura(im, w, h, tinta)


def pintura(im, w, h, tinta):
    a = tempfile.mktemp('.png')
    im.save(a)
    m, n = material('tinta')
    t = n('ShaderNodeTexImage', {'image': bpy.data.images.load(a), 'interpolation': 'Cubic', 'extension': 'CLIP'}, Vector=n('ShaderNodeUVMap').outputs[0]).outputs[0]
    s = n('ShaderNodeMixShader', _0=t)
    n.a.links.new(n('ShaderNodeBsdfTransparent').outputs[0], s.inputs[1])
    n.a.links.new(n('ShaderNodeBsdfPrincipled', **{'Base__Color': cor(tinta), 'Roughness': .3}).outputs[0], s.inputs[2])
    saida(n, s.outputs[0])
    o = malha('tinta', [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [(0, 1, 2, 3)], m, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    o.visible_shadow = False
    return o


def _rosto(jeito):
    im = Image.new('L', (400, 400), 0)
    d = ImageDraw.Draw(im)
    if jeito == 'ora':                                              # olhos fechados
        for x in (125, 275):
            d.arc((x - 34, 130, x + 34, 190), 10, 170, 255, 15)
        d.line((165, 275, 235, 275), 255, 14)
    else:
        for x in (130, 270):
            d.ellipse((x - 21, 135, x + 21, 183), fill=255)
        if jeito == 'triste':
            d.arc((140, 262, 260, 340), 200, 340, 255, 15)
        else:
            d.arc((130, 200, 270, 300), 20, 160, 255, 15)
    return im


def boneco(M, roupa='#b5482f', faixa='#e8d9b0', pele='#d99a63', cabelo='#3a2416', jeito='feliz', bracos=(20, 20), ajoelha=False, barba=False):
    """Boneco de blocos, de túnica. 1 unidade = altura de ~9 pinos. bracos: ângulo de cada braço para a frente (0 = caído, 90 = esticado, 170 = para cima)."""
    pc = []
    add = lambda m, T, c: pc.append(obj(m, M @ T, c))
    T = Matrix.Translation
    z = 0
    if ajoelha:
        add(bloco(3, 4, .8, False), T((0, P * .7, 0)), roupa)
        z = .8 * HB
    else:
        add(bloco(3, 2, .35, False), T((0, 0, 0)), '#5b3a22')
        add(bloco(4, 2, 1.0, False), T((0, 0, .35 * HB)), roupa)
        add(bloco(3, 2, 1.2, False), T((0, 0, 1.35 * HB)), roupa)
        z = 2.55 * HB
    add(bloco(3, 2, .28, False), T((0, 0, z)) @ Matrix.Scale(1.03, 4), faixa)
    add(bloco(3, 2, 1.9, False), T((0, 0, z + .28 * HB)), roupa)
    topo = z + 2.18 * HB
    for s, a in zip((-1, 1), bracos):
        O = T((s * P * 1.98, 0, topo - .32 * HB)) @ gira(0, 0, -(180 - a)) @ gira(0, -s * 5)
        add(bloco(1, 1, 1.35, False), O, roupa)
        add(bloco(1, 1, .42, False), O @ T((0, 0, 1.35 * HB)) @ Matrix.Scale(.86, 4), pele)
    C = T((0, 0, topo)) @ (gira(0, 0, 14) if ajoelha else Matrix())
    add(bloco(1, 1, .16, False), C, pele)
    add(bloco(2, 2, 1.75, False), C @ T((0, 0, .16 * HB)) @ Matrix.Diagonal((1.1, 1.1, 1, 1)), pele)
    add(bloco(2, 2, .55), C @ T((0, P * .06, 1.72 * HB)) @ Matrix.Diagonal((1.22, 1.22, 1, 1)), cabelo)
    add(bloco(2, 1, 1.3, False), C @ T((0, P * .82, .55 * HB)) @ Matrix.Diagonal((1.22, .8, 1, 1)), cabelo)
    if barba:
        add(bloco(2, 1, .55, False), C @ T((0, -P * .95, .02 * HB)) @ Matrix.Diagonal((.98, .5, 1, 1)), cabelo)
    f = pintura(_rosto(jeito), P * 2.0, P * 2.0, '#1b1410')
    f.matrix_world = M @ C @ T((0, -P * 1.108, 1.08 * HB))
    pc.append(f)
    return pc
