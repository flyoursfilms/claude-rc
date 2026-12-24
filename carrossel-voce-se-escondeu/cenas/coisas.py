"""Os objetos da mata: o fio, folhas de figueira costuradas, agulha, placas, lampião, túnica, fatia de tronco, escada de corda, cogumelos."""
from floresta import *  # noqa: F401,F403
from pecas3d import *  # noqa: F401,F403
import pecas3d


# ---------- o fio ----------
def m_fio():
    m, n = material('fio')
    p = n('ShaderNodeTexCoord').outputs['Object']
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': cor('#c4f000'), 'Roughness': .7, 'Sheen__Weight': .4, 'Emission__Color': cor('#c6ff00'), 'Emission__Strength': .32,
                                               'Normal': n('ShaderNodeBump', Strength=.4, Distance=.004, Height=n.ruido(p, 180, 3)).outputs[0]}).outputs[0])
    return m


def fio(pontos, r=.021, mat=None, passo=.16, u0=None, u1=None):
    """Barbante de três cabos torcidos passando pelos pontos (x, y, z). u0/u1 recortam o trecho que aparece no slide."""
    P = np.asarray(pontos, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    q = np.arange(0, t[-1], .022)
    C = np.stack([PchipInterpolator(t, P[:, i])(q) for i in range(3)], -1)
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    A = np.cross(T, [.13, .21, 1.0]); A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9
    B = np.cross(T, A)
    if u0 is not None:
        u, _ = onde(C[:, 0], C[:, 1])
        ok = (u > u0) & (u < u1)
    else:
        ok = np.ones(len(q), bool)
    mat = mat or m_fio()
    out = []
    borda = np.flatnonzero(np.diff(np.r_[0, ok.astype(int), 0]))
    for a, b in zip(borda[::2], borda[1::2]):
        if b - a < 4:
            continue
        for k in range(3):
            f = 2 * np.pi * (q[a:b] / passo + k / 3)
            out.append(tubo('fio', C[a:b] + r * .52 * (np.cos(f)[:, None] * A[a:b] + np.sin(f)[:, None] * B[a:b]), r * .58, mat))
    return marca(out, 1)


def cai(p, q, folga=.3, n=14):
    """Curva de um fio solto entre dois pontos."""
    t = np.linspace(0, 1, n)[:, None]
    c = np.asarray(p) * (1 - t) + np.asarray(q) * t
    c[:, 2] -= folga * 4 * (t * (1 - t))[:, 0]
    return [tuple(a) for a in c]


# ---------- folha de figueira ----------
def m_figueira(claro='#6f9d3a', escuro='#2f5a1c', veia='#c3d48a'):
    m, n = material('figueira')
    p = n('ShaderNodeTexCoord').outputs['Object']
    v = n('ShaderNodeAttribute', {'attribute_name': 'veia'}).outputs['Fac']
    g, fino = n.ruido(p, 3.2, 5, .6), n.ruido(p, 70, 4)
    c = n.mix(n.rampa(g, [(.3, 0.0), (.7, 1.0)]), cor(escuro), cor(claro))
    c = n.mix(n.conta('MULTIPLY', fino, .35), c, cor('#8fb04a'))
    c = n.mix(n.conta('MULTIPLY', v, .8), c, cor(veia))
    b = n('ShaderNodeBump', Strength=.45, Distance=.01, Height=n.conta('ADD', fino, n.conta('MULTIPLY', v, -.4))).outputs[0]
    d = n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .48, 'Specular__IOR__Level': .45, 'Normal': b})
    t = n('ShaderNodeBsdfTranslucent', Color=n.mix(.4, c, cor('#b4d62e')))
    s = n('ShaderNodeMixShader', _0=.32)
    n.a.links.new(d.outputs[0], s.inputs[1]); n.a.links.new(t.outputs[0], s.inputs[2])
    saida(n, s.outputs[0])
    return m


LOBOS = ((0, 1.0, .235), (54, .86, .20), (-54, .86, .20), (112, .56, .17), (-112, .56, .17))


def contorno_figueira(th):
    """Raio da folha em cada ângulo (0 = ponta)."""
    r = np.full_like(th, .30)
    for a, L, w in LOBOS:
        d = th - math.radians(a)
        c, A, B = .53 * L, .47 * L, w
        cs, sn = np.cos(d), np.sin(d)
        qa, qb, qc = (cs / A) ** 2 + (sn / B) ** 2, -2 * c * cs / A ** 2, (c / A) ** 2 - 1
        D = qb ** 2 - 4 * qa * qc
        r = np.maximum(r, np.where(D > 0, (-qb + np.sqrt(np.clip(D, 0, None))) / (2 * qa), 0))
    from scipy.ndimage import gaussian_filter1d
    r = gaussian_filter1d(r, len(th) / 200, mode='wrap')
    return r * (1 + .014 * np.sin(th * 46) + .010 * np.sin(th * 71 + 1))


def folha_figueira(semente=0, mat=None):
    """Folha gigante, com 1,0 do centro à ponta. A ponta aponta para baixo; o cabo fica em z = 0 e sobe."""
    rng = np.random.default_rng(semente)
    na, nr = 420, 70
    th = np.linspace(-np.pi, np.pi, na, endpoint=False)
    s = np.linspace(.004, 1, nr)
    R = contorno_figueira(th)[None] * s[:, None]
    X, Y = np.sin(th)[None] * R, np.cos(th)[None] * R
    veia, rel = np.zeros_like(X), np.zeros_like(X)
    melhor = np.full_like(X, 9.0)
    for a, L, w in LOBOS:
        g = math.radians(a)
        al, la = X * math.sin(g) + Y * math.cos(g), X * math.cos(g) - Y * math.sin(g)
        dist = np.where(al > 0, np.abs(la) / (.25 + al), 9)
        perto = dist < melhor
        esp = .016 * (1.15 - np.clip(al / L, 0, 1))
        pr = np.exp(-(la / esp) ** 2) * (al > 0) * (al < L)
        ph = (al - np.abs(la) * .85) / .105
        dd = np.abs(ph - np.round(ph)) * .105 * .75
        se = np.exp(-(dd / .0062) ** 2) * (al > .10 * L) * .62
        veia = np.where(perto, se, veia)
        rel = np.where(perto, np.abs(np.sin(np.pi * ph)) * .016 * np.clip(np.abs(la) / .05, 0, 1), rel)
        melhor = np.minimum(melhor, dist)
        veia = np.maximum(veia, pr)
        rel = rel * (1 - pr) - .012 * pr
    k1, k2, k3 = rng.uniform(-1, 1, 3)
    Z = rel + .10 * X ** 2 * (1 + .5 * k1) - .14 * np.clip(Y, 0, None) ** 2 * (1 + .6 * k2) + .035 * np.sin(X * 5 + k3 * 3) * s[:, None] ** 2 + .03 * np.sin(th * 5 + k1)[None] * s[:, None] ** 3
    m = dado('figueira', np.stack([X, -Z, -Y], -1).reshape(-1, 3), grade_f(na, nr), mat or m_figueira())
    m.attributes.new('veia', 'FLOAT', 'POINT').data.foreach_set('value', veia.ravel().astype('f'))
    o = copia(m, Matrix(), 'figueira')
    modifica(o, 'SOLIDIFY', thickness=.012)
    cabo = tubo('cabo', [(0, .0, -.05), (0, .012, .05), (.01, .03, .16), (.03, .05, .27)], .020, mat or o.data.materials[0])
    return [o, cabo]


def agulha(L=1.0):
    """Agulha de costura deitada em X, ponta em +X, com o buraco perto de x = 0."""
    m, n = material('aco')
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': cor('#dfe3e6'), 'Metallic': .85, 'Roughness': .30}).outputs[0])
    sec, c, s = [], *anel(24)
    for t in np.linspace(.10, 1, 40):
        q = .020 * (1 - np.clip((t - .55) / .45, 0, 1) ** 1.6 * .97)
        sec.append(np.c_[np.full(24, t * L), c * q * L, s * q * L])
    o = malha('agulha', *casca(sec), m, True)
    t = np.linspace(0, 2 * np.pi, 60)
    olho = tubo('olho', np.c_[.055 * L + .062 * L * np.cos(t), 0 * t, .020 * L * np.sin(t)], .0085 * L, m)
    return [o, olho]


# ---------- placas ----------
def m_tabua(img, clara='#a87b4e', escura='#4a3020'):
    m, n = material('tabua')
    p = n('ShaderNodeTexCoord').outputs['Object']
    v = n('ShaderNodeMapping', _0=p, Scale=(.55, 6, 6)).outputs[0]
    g = n.ruido(v, 5, 8, .62, .8)
    fib = n.ruido(n('ShaderNodeMapping', _0=p, Scale=(.7, 26, 26)).outputs[0], 6, 5)
    c = n.mix(n.rampa(g, [(.32, 0.0), (.68, 1.0)]), cor(escura), cor(clara))
    c = n.mix(n.rampa(fib, [(.40, .65), (.56, 0.0)]), c, cor('#2c1b10'))
    mu = n.rampa(n.ruido(p, 3.1, 6, .65), [(.56, 0.0), (.70, .8)])
    c = n.mix(mu, c, cor('#4f6a24'))
    tx = n('ShaderNodeTexImage', {'image': bpy.data.images.load(img), 'interpolation': 'Cubic', 'extension': 'CLIP'}, Vector=n('ShaderNodeUVMap').outputs[0]).outputs[0]
    gasto = n.rampa(n.conta('ADD', n.conta('MULTIPLY', fib, .6), n.conta('MULTIPLY', n.ruido(p, 14, 5), .5)), [(.40, 0.0), (.47, 1.0)])
    pinta = n.conta('MULTIPLY', tx, gasto)
    c = n.mix(pinta, c, cor('#f6f0e0'))
    h = n.conta('ADD', n.conta('MULTIPLY', fib, .7), n.conta('MULTIPLY', g, .3))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .82, 'Specular__IOR__Level': .25, 'Normal': n('ShaderNodeBump', Strength=.6, Distance=.012, Height=h).outputs[0]}).outputs[0])
    return m


def tabua(palavra, larg=2.0, alt=.52, ponta=1, esp=.07):
    """Tábua em seta com a palavra pintada. ponta: 1 aponta para a direita, -1 para a esquerda. Centro na origem."""
    W, H = 1600, round(1600 * alt / larg)
    im = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(ttf(900), 300)
    w = d.textlength(palavra, font=f)
    f = ImageFont.truetype(ttf(900), int(min(300 * W * .74 / w, H * .98)))
    d.text((W / 2 - ponta * W * .035, H / 2), palavra, font=f, fill=255, anchor='mm')
    arq = os.path.join(pecas3d.CACHE, f'tabua-{abs(hash(palavra)) % 9999}.png')
    os.makedirs(pecas3d.CACHE, exist_ok=True)
    im.save(arq)
    rng = np.random.default_rng(len(palavra) * 7 + (ponta > 0))
    a, b, p = larg / 2, alt / 2, .24 * alt * 2 * .5
    ct = [(-a, -b), (a - p * 1.6, -b), (a, 0), (a - p * 1.6, b), (-a, b)]
    xs = []
    for (x0, z0), (x1, z1) in zip(ct, ct[1:] + ct[:1]):
        k = max(2, int(math.hypot(x1 - x0, z1 - z0) / .05))
        for i in range(k):
            t = i / k
            xs.append((x0 + (x1 - x0) * t + rng.normal(0, .004), z0 + (z1 - z0) * t + rng.normal(0, .006)))
    xs = np.array(xs) * [ponta, 1]
    if ponta < 0:
        xs = xs[::-1]
    k = len(xs)
    V, F_ = [], []
    for y, e in ((-esp / 2, .985), (-esp / 2 + .010, 1), (esp / 2 - .010, 1), (esp / 2, .985)):
        V.append(np.c_[xs[:, 0] * e, np.full(k, y), xs[:, 1] * e])
    F_ = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(3) for j in range(k)]
    F_ += [tuple(range(k))[::-1], tuple(range(3 * k, 4 * k))]
    V = np.concatenate(V)
    uv = [(V[i, 0] / larg + .5, V[i, 2] / alt + .5) if V[i, 1] < 0 else (-1, -1) for q in F_ for i in q]
    o = malha('tabua', V, F_, m_tabua(arq), False, uv)
    prego = m_pintado('#3a3632', .4)
    pr = [torno('prego', [(0, 0), (.022, 0), (.020, .010), (0, .014)], prego, 16) for _ in range(2)]
    for q, z in zip(pr, (-.40, .40)):
        q.matrix_world = Matrix.Translation((0, -esp / 2, z * alt)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    return [o] + pr


# ---------- lampião ----------
def lampiao(R=.42, forca=130):
    """Lampião redondo aceso (o globo é o "O"). Origem no centro do globo. Devolve (peças, altura do gancho)."""
    metal, n = material('latao')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g = n.ruido(p, 6, 7, .65)
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': n.mix(n.rampa(g, [(.42, 0.0), (.62, 1.0)]), cor('#c08a3a'), cor('#5a3c1c')), 'Metallic': 1.0, 'Roughness': n.rampa(g, [(.3, .28), (.7, .55)])}).outputs[0])
    vidro, n = material('vidro')
    fr = n('ShaderNodeFresnel', IOR=1.45).outputs[0]
    mx = n('ShaderNodeMixShader', _0=n.conta('ADD', n.conta('MULTIPLY', fr, .8), .03))
    em = n('ShaderNodeEmission', Color=cor('#ff9a3c'), Strength=.55)
    tr = n('ShaderNodeBsdfTransparent')
    ad = n('ShaderNodeAddShader', _0=em.outputs[0], _1=tr.outputs[0])
    n.a.links.new(ad.outputs[0], mx.inputs[1])
    n.a.links.new(n('ShaderNodeBsdfGlossy', Color=(1, .93, .8, 1), Roughness=.08).outputs[0], mx.inputs[2])
    raio = n('ShaderNodeLightPath').outputs['Is Shadow Ray']
    m2 = n('ShaderNodeMixShader', _0=raio)
    n.a.links.new(mx.outputs[0], m2.inputs[1]); n.a.links.new(n('ShaderNodeBsdfTransparent').outputs[0], m2.inputs[2])
    saida(n, m2.outputs[0])
    fogo, n = material('chama')
    z = n('ShaderNodeSeparateXYZ', _0=n('ShaderNodeTexCoord').outputs['Generated']).outputs[2]
    saida(n, n('ShaderNodeEmission', Color=n.rampa(z, [(0, '#ff7a1a'), (.35, '#ffb648'), (.8, '#fff0b8')]), Strength=11.0).outputs[0])
    a = np.linspace(-1.12, 1.12, 40)
    o = [torno('globo', [(R * math.cos(t), R * math.sin(t)) for t in a], vidro, 96)]
    o.append(torno('chama', [(0, -.30 * R), (.09 * R, -.26 * R), (.15 * R, -.12 * R), (.12 * R, .08 * R), (.05 * R, .30 * R), (0, .46 * R)], fogo, 32))
    o.append(torno('pavio', [(0, -.95 * R), (.16 * R, -.95 * R), (.16 * R, -.42 * R), (.07 * R, -.34 * R), (.07 * R, -.26 * R), (0, -.26 * R)], metal, 40))
    o.append(torno('base', [(0, -1.62 * R), (.62 * R, -1.62 * R), (.70 * R, -1.56 * R), (.70 * R, -1.46 * R), (.58 * R, -1.38 * R), (.60 * R, -1.10 * R), (.52 * R, -.98 * R), (.46 * R, -.86 * R), (.36 * R, -.88 * R), (0, -.9 * R)], metal, 80))
    o.append(torno('chapeu', [(.36 * R, .86 * R), (.47 * R, .87 * R), (.50 * R, .95 * R), (.34 * R, 1.06 * R), (.30 * R, 1.28 * R), (.44 * R, 1.34 * R), (.40 * R, 1.42 * R), (.16 * R, 1.52 * R), (0, 1.54 * R)], metal, 80))
    t = np.linspace(0, 2 * np.pi, 120)
    o.append(tubo('cinta', np.c_[1.045 * R * np.cos(t), 1.045 * R * np.sin(t), 0 * t], .013 * R / .42, metal))
    for k in range(4):
        b = k * np.pi / 2 + np.pi / 4
        e = np.linspace(-1.05, 1.05, 24)
        o.append(tubo('haste', np.c_[1.06 * R * np.cos(e) * math.cos(b), 1.06 * R * np.cos(e) * math.sin(b), 1.06 * R * np.sin(e)], .012 * R / .42, metal))
    e = np.linspace(0, np.pi, 40)
    o.append(tubo('alca', np.c_[.42 * R * np.cos(e), 0 * e, 1.36 * R + .64 * R * np.sin(e)], .015 * R / .42, metal))
    if forca:
        l = lampada((0, 0, 0), forca, '#ff9a48', .10)
        o.append(l)
    return o, 2.02 * R


# ---------- túnica ----------
def tunica(semente=2):
    """Túnica de pele com gola e barra de lã, aberta embaixo e com espaço para o cinto: de longe é um "A". Altura 1,0, base em z = 0."""
    couro, n = material('camurca')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g, fino = n.ruido(p, 4.5, 6, .6), n.ruido(p, 85, 5, .6)
    c = n.mix(n.rampa(g, [(.3, 0.0), (.7, 1.0)]), cor('#a8683a'), cor('#d39a62'))
    dentro = n('ShaderNodeNewGeometry').outputs['Backfacing']
    c = n.mix(dentro, c, cor('#3a2214'))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .85, 'Sheen__Weight': .5, 'Sheen__Roughness': .4, 'Normal': n('ShaderNodeBump', Strength=.4, Distance=.004, Height=n.conta('ADD', fino, g)).outputs[0]}).outputs[0])
    la, n = material('la')
    p = n('ShaderNodeTexCoord').outputs['Object']
    v = n('ShaderNodeTexVoronoi', Vector=p, Scale=58.0).outputs[0]
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': n.mix(v, cor('#fbf3e0'), cor('#cdb892')), 'Roughness': .95, 'Sheen__Weight': .9, 'Subsurface__Weight': .15, 'Subsurface__Radius': (.02, .015, .01),
                                               'Normal': n('ShaderNodeBump', Strength=.9, Distance=.012, Height=n.conta('SUBTRACT', 1.0, v)).outputs[0]}).outputs[0])
    rng = np.random.default_rng(semente)
    na, nz = 480, 150
    ph = np.linspace(0, 2 * np.pi, na, endpoint=False)                         # 0 = +X, 3/2 pi = frente (-Y)
    z = np.linspace(0, 1, nz)
    larg = PchipInterpolator([0, .25, .50, .56, .75, .88, .945, .975, 1.0], [.430, .352, .262, .250, .232, .222, .190, .125, .088])(z)
    prof = PchipInterpolator([0, .3, .52, .75, .9, 1.0], [.150, .130, .105, .110, .095, .070])(z)
    f1, f2, f3 = rng.uniform(0, 6.28, 3)
    dob = (np.cos(ph * 9 + f1) * .5 + np.cos(ph * 14 + f2) * .32 + np.cos(ph * 23 + f3) * .18)[None]
    amp = (.034 * np.clip((.60 - z) / .60, 0, 1) ** .8 + .010 * np.exp(-((z - .53) / .05) ** 2) + .004)[:, None]
    cx, sy = np.cos(ph)[None], np.sin(ph)[None]
    X = larg[:, None] * np.sign(cx) * np.abs(cx) ** .82 * (1 + dob * amp * .9)
    Y = prof[:, None] * sy + dob * amp * np.abs(sy) ** .5 * np.sign(sy)
    Zz = np.broadcast_to(z[:, None], X.shape) + .012 * dob * np.clip(.3 - z, 0, 1)[:, None]
    V = np.stack([X, Y, Zz], -1).reshape(-1, 3)
    F_ = grade_f(na, nz)
    cf = V[F_].mean(1)
    fenda = np.where(cf[:, 2] < .485, .165 * np.clip(1 - cf[:, 2] / .485, 0, 1) ** .9, 0)
    gola = (cf[:, 2] > .86) & (np.abs(cf[:, 0]) < (cf[:, 2] - .86) * .62)
    fica = ~((cf[:, 1] < 0) & ((np.abs(cf[:, 0]) < fenda) | gola))
    m = dado('tunica', V, F_[fica], couro)
    o = [copia(m, Matrix(), 'tunica')]
    modifica(o[0], 'SOLIDIFY', thickness=.012, offset=-1)
    # mangas curtas
    for s in (-1, 1):
        an = []
        for t in np.linspace(0, 1, 26):
            c0 = np.array([s * (.150 + .165 * t), 0, .905 - .20 * t ** 1.1])
            d = np.array([s * .64, 0, -.77])
            b = np.array([-d[2] * s, 0, d[0] * s])
            a = np.linspace(0, 2 * np.pi, 60, endpoint=False)
            r1, r2 = .088 + .012 * t, .070 + .014 * t
            w = 1 + .06 * np.cos(a * 5 + f1) * t
            an.append(c0 + (np.cos(a) * r1 * w)[:, None] * b + (np.sin(a) * r2 * w)[:, None] * np.array([0, 1, 0]))
        k = dado('manga', np.concatenate(an), grade_f(60, 26), couro)
        q = copia(k, Matrix(), 'manga')
        modifica(q, 'SOLIDIFY', thickness=.010, offset=-1)
        o.append(q)
        fim = an[-1]
        o.append(cordao(np.r_[fim, fim[:1]], .021, la, 5 + s))
    # barra, gola e beirada da abertura em lã
    j = V.reshape(nz, na, 3)
    fr = lambda i: j[i][(j[i][:, 1] > 0) | (np.abs(j[i][:, 0]) > np.interp(z[i], [0, .485], [.165, 0]))]
    base = j[0]
    ang0 = np.arctan2(base[:, 1], base[:, 0])
    ab = (base[:, 1] < 0) & (np.abs(base[:, 0]) < .165)
    ini = np.flatnonzero(ab)
    ordem = np.r_[np.arange(ini[-1] + 1, na), np.arange(0, ini[0])]
    o.append(cordao(base[ordem] + [0, 0, .012], .026, la, 11))
    for s in (-1, 1):
        L = []
        for zz in np.linspace(.0, .485, 40):
            i = int(zz * (nz - 1))
            x = s * .165 * (1 - zz / .485) ** .9
            fr_ = np.flatnonzero(j[i][:, 1] < 0)
            y = np.interp(x, j[i][fr_, 0][np.argsort(j[i][fr_, 0])], j[i][fr_, 1][np.argsort(j[i][fr_, 0])])
            L.append((x, y - .004, zz))
        o.append(cordao(np.array(L), .017, la, 13 + s))
    topo = np.array([(math.cos(a) * .098, math.sin(a) * .078, 1.0 - .115 * max(0, -math.sin(a)) ** 1.6) for a in np.linspace(0, 2 * np.pi, 80)])
    o.append(cordao(topo, .030, la, 17))
    pau = tubo('cabide', [(-.36, .0, .800), (-.18, 0, .90), (0, 0, .955), (.18, 0, .90), (.36, 0, .800)], .014, m_madeira())
    gancho = tubo('gancho', [(0, 0, .95), (0, 0, 1.06), (.018, 0, 1.10), (.045, 0, 1.12), (.040, 0, 1.155), (.0, 0, 1.165), (-.025, 0, 1.14)], .009, m_pintado('#2a2620', .4))
    return o + [pau, gancho]


def cordao(P, r, mat, semente=0):
    """Rolinho felpudo de lã ao longo de um caminho."""
    rng = np.random.default_rng(semente)
    P = np.asarray(P, float)
    t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    n = max(20, int(t[-1] / .006))
    q = np.linspace(0, t[-1], n)
    C = np.stack([np.interp(q, t, P[:, i]) for i in range(3)], -1)
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    A = np.cross(T, [.3, .1, 1.0]); A /= np.linalg.norm(A, axis=1)[:, None] + 1e-9
    B = np.cross(T, A)
    a = np.linspace(0, 2 * np.pi, 22, endpoint=False)
    X, Y = np.meshgrid(q * 34, np.cos(a) * 2.4 + 5, indexing='ij')
    rr = r * (.78 + .50 * fbm(X + np.sin(a)[None] * 2.0, Y, 3, semente))
    fim = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 4, 0, 1)[:, None] ** .5
    rr = rr * (.15 + .85 * fim)
    V = C[:, None] + rr[..., None] * (np.cos(a)[None, :, None] * A[:, None] + np.sin(a)[None, :, None] * B[:, None])
    return malha('la', *casca(V), mat, True)


# ---------- madeira ----------
def m_corte():
    """Tronco cortado: anéis de crescimento e rachaduras."""
    m, n = material('corte')
    p = n('ShaderNodeTexCoord').outputs['Object']
    s = n('ShaderNodeSeparateXYZ', _0=p)
    x, z = s.outputs[0], s.outputs[2]
    d = n.ruido(p, 2.6, 4, .5)
    r = n.conta('SQRT', n.conta('ADD', n.conta('MULTIPLY', x, x), n.conta('MULTIPLY', z, z)))
    rr = n.conta('ADD', r, n.conta('MULTIPLY', d, .10))
    an = n.conta('SINE', n.conta('MULTIPLY', rr, 150.0))
    an2 = n.ruido(n('ShaderNodeCombineXYZ', _0=n.conta('MULTIPLY', rr, 40.0)).outputs[0], 1.0, 3)
    c = n.rampa(r, [(.0, '#a4683a'), (.16, '#c98f58'), (.36, '#e2b57c'), (.46, '#d8a368')])
    c = n.mix(n.rampa(an, [(.30, .55), (.85, 0.0)]), c, cor('#8a5429'))
    c = n.mix(n.conta('MULTIPLY', an2, .35), c, cor('#7a4a24'))
    te = n.conta('ARCTAN2', z, x)
    ra = n.ruido(n('ShaderNodeCombineXYZ', _0=n.conta('MULTIPLY', te, 5.5), _1=n.conta('MULTIPLY', r, 1.1)).outputs[0], 1.0, 3)
    ra = n.conta('MULTIPLY', n.rampa(n.conta('ABSOLUTE', n.conta('SUBTRACT', ra, .5)), [(.0, 1.0), (.012, 0.0)]), n.rampa(r, [(.06, 0.0), (.2, 1.0)]))
    c = n.mix(ra, c, cor('#2a170b'))
    h = n.conta('SUBTRACT', n.conta('MULTIPLY', an, .15), n.conta('MULTIPLY', ra, 1.5))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .7, 'Specular__IOR__Level': .3, 'Normal': n('ShaderNodeBump', Strength=.5, Distance=.012, Height=h).outputs[0]}).outputs[0])
    return m


def fatia(R=.5, esp=.24, casca_=None, semente=3):
    """Fatia de tronco em pé, de frente (é o "O"). Base em z = 0."""
    a = np.linspace(0, 2 * np.pi, 260, endpoint=False)
    c, s = np.cos(a), np.sin(a)
    f = R * (.93 + .05 * (fbm(c * 1.2 + 4, s * 1.2, 3, semente) - .5) * 2)
    fora = f * (1.045 + .05 * fbm(c * 9 + 3, s * 9, 4, semente + 1))
    corte = m_corte()
    A = [np.c_[c * f * q, np.full(260, -esp / 2), s * f * q] for q in (.01, .3, .6, .85, .97, 1)]
    v, fc = np.concatenate(A), grade_f(260, 6)
    o1 = dado('corte', v, fc, corte)
    B = [np.c_[c * r_, np.full(260, y), s * r_] for r_, y in ((f, -esp / 2), (f * 1.01, -esp / 2 - .004), (fora, -esp / 2 + .012), (fora * 1.01, 0), (fora, esp / 2 - .012), (f, esp / 2), (f * .02, esp / 2))]
    o2 = dado('casca', np.concatenate(B), grade_f(260, 7), casca_ or m_madeira('#6a4a30', '#2c1c10'))
    o = [copia(o1, Matrix(), 'corte'), copia(o2, Matrix(), 'casca')]
    for q in o:
        q.matrix_world = Matrix.Translation((0, 0, float(-(s * fora).min())))
    return o


def m_tora(clara='#c08a52', escura='#6d4323'):
    """Madeira de letra: veio na vertical, com um pouco de musgo embaixo."""
    m, n = material('tora')
    p = n('ShaderNodeTexCoord').outputs['Object']
    g = n.ruido(n('ShaderNodeMapping', _0=p, Scale=(5, 5, .5)).outputs[0], 4, 8, .62, 1.2)
    fib = n.ruido(n('ShaderNodeMapping', _0=p, Scale=(24, 24, .7)).outputs[0], 5, 5)
    c = n.mix(n.rampa(g, [(.32, 0.0), (.68, 1.0)]), cor(escura), cor(clara))
    c = n.mix(n.rampa(fib, [(.38, .6), (.55, 0.0)]), c, cor('#3f2412'))
    z = n('ShaderNodeSeparateXYZ', _0=p).outputs[2]
    mu = n.rampa(n.conta('SUBTRACT', n.ruido(p, 4.5, 6, .65), n.conta('MULTIPLY', z, .32)), [(.40, 0.0), (.50, .9)])
    c = n.mix(mu, c, n.mix(fib, cor('#38511a'), cor('#7d9a38')))
    saida(n, n('ShaderNodeBsdfPrincipled', **{'Base__Color': c, 'Roughness': .72, 'Specular__IOR__Level': .3, 'Normal': n('ShaderNodeBump', Strength=.55, Distance=.012, Height=n.conta('ADD', n.conta('MULTIPLY', fib, .7), n.conta('MULTIPLY', mu, .8))).outputs[0]}).outputs[0])
    return m


def escada(alt=6.0, larg=.62, passo=.42):
    """Escada de corda, base em z = 0."""
    corda, pau = m_pintado('#b89a6a', .9), m_madeira('#a87646', '#5a3a1f')
    o = []
    z = np.linspace(0, alt, 60)
    for s in (-1, 1):
        o.append(tubo('corda', np.c_[s * larg / 2 + .02 * np.sin(z * 1.3 + s), .02 * np.sin(z * .9), z], .020, corda))
    for i in range(int(alt / passo)):
        h = .16 + i * passo
        o.append(tubo('degrau', [(-larg / 2 - .07, .02 * math.sin(h * .9), h), (0, .02 * math.sin(h * .9), h - .008), (larg / 2 + .07, .02 * math.sin(h * .9), h)], .029, pau))
        for s in (-1, 1):
            t = np.linspace(0, 6 * np.pi, 50)
            o.append(tubo('no', np.c_[s * larg / 2 + np.linspace(-.022, .022, 50) + .02 * math.sin(h * 1.3 + s), .02 * math.sin(h * .9) + .036 * np.cos(t), h + .036 * np.sin(t)], .010, corda))
    return o


def cogumelo(h=.2, c='#c0512a', semente=0):
    r = np.random.default_rng(semente)
    a = h * r.uniform(.42, .56)
    pe = torno('pe', [(0, 0), (.13 * h, 0), (.10 * h, .3 * h), (.085 * h, .78 * h), (0, .82 * h)], m_pintado('#e9dfc6', .7), 24)
    ch = torno('chapeu', [(.06 * h, .70 * h), (a * .8, .70 * h), (a, .73 * h), (a * .97, .80 * h), (a * .78, .93 * h), (a * .42, 1.02 * h), (0, 1.05 * h)], m_pintado(c, .35), 40)
    return [pe, ch]
