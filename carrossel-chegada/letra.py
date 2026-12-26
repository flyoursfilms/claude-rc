"""Letra que se deforma de verdade: pega o contorno de cada glifo, subdivide e passa por uma função (x, y) -> (x, y).
linha() devolve contornos com a linha de base em y=0 e y para baixo. homografia() encaixa um retângulo num quadrilátero."""
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

_c = {}


def fonte(caminho):
    if caminho not in _c:
        f = TTFont(caminho)
        _c[caminho] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm)
    return _c[caminho]


def _reta(a, b, n=10):
    return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]


def _glifo(gs, nome):
    pen = DecomposingRecordingPen(gs); gs[nome].draw(pen)
    fora, at, p = [], [], (0, 0)
    for op, a in pen.value:
        if op == 'moveTo':
            p = a[0]; at = [p]
        elif op == 'lineTo':
            at += _reta(p, a[0]); p = a[0]
        elif op == 'qCurveTo':
            pts = list(a)
            for i in range(len(pts) - 1):
                c = pts[i]
                e = pts[i + 1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                for k in range(1, 11):
                    t = k / 10
                    at.append(tuple((1 - t) ** 2 * p[j] + 2 * t * (1 - t) * c[j] + t * t * e[j] for j in (0, 1)))
                p = e
        elif op == 'curveTo':
            c1, c2, e = a
            for k in range(1, 13):
                t = k / 12
                at.append(tuple((1 - t) ** 3 * p[j] + 3 * t * (1 - t) ** 2 * c1[j] + 3 * t * t * (1 - t) * c2[j] + t ** 3 * e[j] for j in (0, 1)))
            p = e
        elif op in ('closePath', 'endPath'):
            if at:
                at += _reta(p, at[0]); fora.append(at)
            at = []
    return fora


def linha(texto, caminho, tam, aperto=-.045):
    """-> (contornos, largura). aperto = espaço extra entre letras, em em."""
    f, gs, cmap, upm = fonte(caminho)
    e = tam / upm; x = 0; out = []
    for ch in texto:
        n = cmap[ord(ch)]
        for c in _glifo(gs, n):
            out.append(np.array([(x + px * e, -py * e) for px, py in c]))
        x += gs[n].width * e + aperto * tam
    todos = np.concatenate(out); x0 = todos[:, 0].min()
    return [c - (x0, 0) for c in out], todos[:, 0].max() - x0


def homografia(ret, quad):
    """ret = (x0, y0, x1, y1); quad = 4 cantos (sup. esq., sup. dir., inf. dir., inf. esq.)."""
    x0, y0, x1, y1 = ret
    A, b = [], []
    for (x, y), (u, v) in zip([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], quad):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    h = np.append(np.linalg.solve(np.array(A, float), np.array(b, float)), 1).reshape(3, 3)

    def f(c):
        q = np.c_[c, np.ones(len(c))] @ h.T
        return q[:, :2] / q[:, 2:]
    return f


def bloco(linhas, caminho, entre=.80, alinha='e', largura=None):
    """linhas = [(texto, tamanho)]. alinha: e, c, d. Devolve (contornos, ret)."""
    feitas = [(*linha(t, caminho, s), s) for t, s in linhas]
    W = largura or max(w for _, w, _ in feitas); y = 0; out = []
    for i, (cs, w, s) in enumerate(feitas):
        y += s * (.73 if i == 0 else entre)
        dx = {'e': 0, 'c': (W - w) / 2, 'd': W - w}[alinha]
        out += [c + (dx, y) for c in cs]
    return out, (0, 0, W, y)


def caminho_svg(contornos, extra=''):
    d = ''.join('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in c) + 'Z' for c in contornos)
    return f'<path fill-rule="nonzero" d="{d}" {extra}/>'
