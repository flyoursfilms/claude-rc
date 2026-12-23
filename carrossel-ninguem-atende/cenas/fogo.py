"""Coluna de fogo: simula ar quente em 3D (advecção, empuxo, turbilhões, pressão por FFT) e integra a luz em profundidade.
uso: python fogo.py saida.webp [passos]   (cerca de 3 minutos)"""
import sys
import time
import numpy as np
from PIL import Image
from scipy.fft import irfftn, rfftn
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
NX, NY, NZ = 190, 48, 420          # largura, profundidade, altura (células)
RAIO = 26.0                        # raio da coluna, em células


def simula(passos=110, semente=7):
    rng = np.random.default_rng(semente)
    X, Y, Z = np.meshgrid(np.arange(NX, dtype='f'), np.arange(NY, dtype='f'), np.arange(NZ, dtype='f'), indexing='ij')
    cx, cy = (NX - 1) / 2, (NY - 1) / 2
    rho = np.sqrt(((X - cx) / RAIO) ** 2 + ((Y - cy) / (RAIO * .55)) ** 2)
    kx, ky, kz = np.fft.fftfreq(NX) * 2 * np.pi, np.fft.fftfreq(NY) * 2 * np.pi, np.fft.rfftfreq(NZ) * 2 * np.pi
    K = np.meshgrid(kx, ky, kz, indexing='ij')
    k2 = sum(k ** 2 for k in K).astype('f'); k2[0, 0, 0] = 1
    n = gaussian_filter(rng.normal(size=(NX, NY, NZ * 2)).astype('f'), (3.2, 3.2, 6), mode='wrap'); n /= n.std()
    n2 = gaussian_filter(rng.normal(size=(NX, NY, NZ * 2)).astype('f'), (1.5, 1.5, 2.5), mode='wrap'); n2 /= n2.std()
    u, v, w = (np.zeros((NX, NY, NZ), 'f') for _ in range(3))
    w += 2.2 * np.exp(-rho ** 2)
    T = np.clip(1.15 - rho, 0, 1) * .8
    t0 = time.time()
    for s in range(passos):
        i = int(s * 3.1) % NZ
        r = np.take(n, np.arange(NZ) - i, axis=2, mode='wrap') + .6 * np.take(n2, np.arange(NZ) - int(s * 2.3), axis=2, mode='wrap')
        nucleo = np.clip(1.12 - rho * (1.05 + .0009 * Z) + .22 * r, 0, 1)
        T = np.maximum(T, np.clip(nucleo * 1.7, 0, 1) * .97)
        w += .30 * T * .5
        w *= .988
        fora = np.clip(rho - 1.15, 0, 3)
        u -= .035 * fora * np.sign(X - cx) * .8
        v -= .035 * fora * np.sign(Y - cy) * .8
        # turbilhões: devolve o giro que a grade come
        ox = np.gradient(w, axis=1) - np.gradient(v, axis=2)
        oy = np.gradient(u, axis=2) - np.gradient(w, axis=0)
        oz = np.gradient(v, axis=0) - np.gradient(u, axis=1)
        o = np.sqrt(ox ** 2 + oy ** 2 + oz ** 2) + 1e-6
        gx, gy, gz = np.gradient(o)
        g = np.sqrt(gx ** 2 + gy ** 2 + gz ** 2) + 1e-6
        gx, gy, gz = gx / g, gy / g, gz / g
        e = .42
        u += e * (gy * oz - gz * oy); v += e * (gz * ox - gx * oz); w += e * (gx * oy - gy * ox)
        F = [rfftn(a, workers=4) for a in (u, v, w)]
        d = sum(k * f for k, f in zip(K, F)) / k2
        u, v, w = (irfftn(f - k * d, s=(NX, NY, NZ), workers=4).astype('f') for k, f in zip(K, F))
        P = [X - u, Y - v, Z - w]
        leva = lambda a: map_coordinates(a, P, order=1, mode='wrap')
        u, v, w, T = leva(u), leva(v), leva(w), leva(T)
        T = np.clip(T - .018 - .030 * T * np.clip(rho - .8, 0, 1.4), 0, 1)
        if s % 20 == 0:
            print('passo', s, round(time.time() - t0), 's  w', round(float(w.max()), 2), flush=True)
    return T


def desenha(T, esc=2.9):
    """Integra emissão com absorção, de trás para a frente, e colore pela temperatura."""
    T = np.clip(T, 0, 1)
    luz = np.zeros((NX, NZ, 3), 'f')
    par = np.array([[0, 0, 0, 0], [.12, .05, .004, .0], [.28, .62, .075, .004], [.48, 1.25, .33, .02], [.68, 1.7, .82, .10], [.86, 2.0, 1.45, .42], [1, 2.2, 1.9, 1.0]], 'f')
    for y in range(NY - 1, -1, -1):
        t = T[:, y]
        c = np.stack([np.interp(t, par[:, 0], par[:, k + 1]) for k in range(3)], -1)
        luz = luz * (1 - .045 * np.clip(t * 1.4, 0, 1))[..., None] + c * .060
    im = np.transpose(luz, (1, 0, 2))[::-1]
    im = np.stack([zoom(im[..., k], esc, order=3) for k in range(3)], -1).clip(0)
    return im


if __name__ == '__main__':
    T = simula(int(sys.argv[2]) if len(sys.argv) > 2 else 110)
    np.save(sys.argv[1].rsplit('.', 1)[0] + '.npy', T.astype('f2'))
    im = desenha(T)
    s = 1 - np.exp(-im * [1.0, .50, .24])
    s = np.where(s <= .0031308, s * 12.92, 1.055 * s ** (1 / 2.4) - .055)
    Image.fromarray((s.clip(0, 1) * 255).astype('uint8')).save(sys.argv[1], quality=96)
