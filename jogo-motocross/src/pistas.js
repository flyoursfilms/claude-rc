/* As cinco pistas. tracado = esquinas [x, z, raio] em metros, em volta fechada (a primeira reta é a da largada);
   obras = o que há em cada reta, na ordem do traçado; relevo = altura do terreno natural. */
import { passoSuave, limitar } from './util.js';

const borda = (x, z, ond, de = 190, ate = 265) => passoSuave(Math.hypot(x, z) * .93 + 44 * (ond(x * .011 + 9, z * .011, 2) - .5), de, ate);
export const PISTAS = [
  {
    id: 'barro', nome: 'Barro Vermelho', lugar: 'Interior, fim de tarde', semente: 11, largura: 10, voltas: 2,
    texto: 'Terra batida, morros longos e mesas generosas. A melhor para conhecer a moto.',
    tracado: [[-138, 160, 15], [98, 160, 14], [112, 118, 13], [0, 112, 12], [-12, 70, 12], [122, 56, 14], [136, -6, 14], [18, 0, 12], [6, -46, 12], [120, -62, 14], [114, -120, 15], [-58, -130, 15], [-98, -86, 14], [-38, -34, 12], [-58, 22, 13], [-148, 32, 15], [-168, 104, 16]],
    relevo: ond => (x, z) => 27 * ond(x * .0058, z * .0058, 3) + 4.5 * ond(x * .021 + 40, z * .021, 2) + .45 * ond(x * .11, z * .11, 2) - 12 + 26 * borda(x, z, ond),
    obras: [
      [{ tipo: 'mesa', h: 1.6, ang: 23, topo: 12 }, { tipo: 'duplo', h: 1.5, ang: 25, vao: 11 }, { tipo: 'mesa', h: 1.9, ang: 26, topo: 13 }],
      [], [{ tipo: 'duplo', h: 1.6, ang: 26, vao: 11 }, { tipo: 'rolos', alturas: [.8, 1.1], passo: 8 }],
      [], [{ tipo: 'mesa', h: 2, ang: 27, topo: 14 }, { tipo: 'duplo', h: 1.6, ang: 26, vao: 12 }],
      [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }], [{ tipo: 'costelas', n: 8, h: .5 }, { tipo: 'mesa', h: 1.7, ang: 26, topo: 10 }],
      [], [{ tipo: 'duplo', h: 1.7, ang: 27, vao: 13 }, { tipo: 'mesa', h: 1.6, ang: 25, topo: 9 }],
      [], [{ tipo: 'triplo', h: 1.8, ang: 29, vao: 20 }, { tipo: 'mesa', h: 2.2, ang: 28, topo: 16 }, { tipo: 'rolos', alturas: [.8, 1, .8], passo: 7.5 }],
      [], [{ tipo: 'duplo', h: 1.5, ang: 25, vao: 10 }], [], [{ tipo: 'mesa', h: 1.9, ang: 27, topo: 12 }], [{ tipo: 'duplo', h: 1.5, ang: 25, vao: 10 }], [{ tipo: 'rolos', alturas: [.7, .9], passo: 8 }],
    ],
    solo: { pista: { mu: 1.0, rola: .022 }, fora: { mu: .78, rola: .06 } }, mato: 1,
  },
  {
    id: 'arena', nome: 'Arena Noturna', lugar: 'Estádio, noite', semente: 5, largura: 7.4, voltas: 4, ombro: 3.4, barranco: 1.5, alisa: 5, alisaMorro: 30, entra: 9, sai: 7, miudo: .035,
    texto: 'Supercross no estádio: tudo curto, alto e um salto em cima do outro. Ritmo vale mais que motor.',
    tracado: [[-64, 42, 8], [58, 42, 7.5], [58, 27, 7.5], [-28, 27, 7], [-28, 13, 7], [62, 13, 8], [62, -40, 8], [-10, -40, 7.2], [-10, -25.5, 7.2], [38, -25.5, 7.5], [38, -9, 7.5], [-46, -9, 8], [-46, -40, 7.5], [-68, -40, 7.5]],
    relevo: ond => (x, z) => .12 * ond(x * .05, z * .05, 2),
    obras: [
      [{ tipo: 'triplo', h: 1.8, ang: 31, vao: 18 }, { tipo: 'mesa', h: 1.5, ang: 27, topo: 8 }], [],
      [{ tipo: 'rolos', alturas: [.9, 1.1, .9, 1.1], passo: 6.6 }, { tipo: 'duplo', h: 1.4, ang: 28, vao: 9 }], [],
      [{ tipo: 'costelas', n: 11, passo: 3.3, h: .62 }], [{ tipo: 'mesa', h: 1.6, ang: 29, topo: 7 }],
      [{ tipo: 'triplo', h: 1.7, ang: 31, vao: 17 }], [], [{ tipo: 'duplo', h: 1.3, ang: 28, vao: 8 }], [],
      [{ tipo: 'mesa', h: 1.5, ang: 28, topo: 7 }, { tipo: 'rolos', alturas: [.9, 1.1, .9], passo: 6.4 }], [], [], [{ tipo: 'duplo', h: 1.5, ang: 28, vao: 10 }],
    ],
    solo: { pista: { mu: 1.06, rola: .02 }, fora: { mu: .95, rola: .03 } }, mato: 0,
  },
  {
    id: 'dunas', nome: 'Dunas e Lagoas', lugar: 'Litoral, manhã de sol', semente: 23, largura: 11, voltas: 2, ombro: 9, barranco: 1.9, alisaMorro: 13, ondas: .13, miudo: .07,
    texto: 'Areia funda e lagoas espelhadas entre as dunas. Acelere cedo: parar aqui é afundar.',
    tracado: [[-150, 150, 22], [60, 164, 22], [150, 112, 22], [122, 40, 19], [20, 62, 16], [-34, 22, 16], [30, -32, 16], [150, -40, 22], [164, -122, 22], [60, -160, 20], [0, -100, 16], [-66, -132, 16], [-150, -120, 22], [-160, -34, 18], [-88, 2, 14], [-172, 66, 17]],
    relevo: ond => (x, z) => { const u = x * .8 + z * .6, v = z * .8 - x * .6, w = ond(u * .0075, v * .013, 3), c = 1 - Math.abs(2 * ond(u * .009 + 5, v * .017 + 3, 2) - 1); return 15 * w + 9 * c * c - 11.5 + .5 * ond(x * .09, z * .09, 2) + 16 * borda(x, z, ond, 200, 275); },
    obras: [
      [{ tipo: 'mesa', h: 1.8, ang: 23, topo: 13 }, { tipo: 'costelas', n: 9, passo: 4.2, h: .6 }], [{ tipo: 'duplo', h: 1.6, ang: 25, vao: 11 }], [{ tipo: 'rolos', alturas: [1, 1.2], passo: 10 }],
      [{ tipo: 'duplo', h: 1.7, ang: 26, vao: 12 }], [], [], [{ tipo: 'mesa', h: 2.2, ang: 26, topo: 16 }], [], [{ tipo: 'rolos', alturas: [1, 1.3, 1], passo: 9.5 }],
      [{ tipo: 'mesa', h: 1.7, ang: 25, topo: 10 }], [{ tipo: 'duplo', h: 1.5, ang: 25, vao: 10 }], [], [{ tipo: 'mesa', h: 1.9, ang: 25, topo: 13 }], [], [{ tipo: 'duplo', h: 1.5, ang: 25, vao: 10 }], [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }],
    ],
    agua: { nivel: -1.2, vaus: [[.118, 9]] }, solo: { pista: { mu: .82, rola: .055 }, fora: { mu: .7, rola: .11 } }, mato: .28,
  },
  {
    id: 'mata', nome: 'Mata Atlântica', lugar: 'Serra, chuva', semente: 37, largura: 8.8, voltas: 2, ombro: 6, barranco: 1.6, ondas: .09, pocas: 1,
    texto: 'Chuva, lama e poças entre árvores altas. O traseiro escapa: dose o acelerador.',
    tracado: [[-122, 142, 14], [44, 150, 13], [60, 106, 12], [-32, 92, 11], [-38, 50, 11], [102, 60, 14], [150, 8, 14], [60, -12, 12], [48, -56, 12], [150, -70, 14], [132, -132, 15], [2, -120, 13], [-22, -70, 12], [-102, -102, 13], [-160, -60, 14], [-82, -10, 12], [-152, 38, 13], [-170, 102, 15]],
    relevo: ond => (x, z) => 38 * ond(x * .0062, z * .0062, 3) + 6 * ond(x * .024 + 12, z * .024, 2) + .7 * ond(x * .12, z * .12, 2) - 18 + 30 * borda(x, z, ond, 185, 262),
    obras: [
      [{ tipo: 'mesa', h: 1.6, ang: 24, topo: 11 }, { tipo: 'rolos', alturas: [.8, 1], passo: 8.5 }], [], [{ tipo: 'duplo', h: 1.4, ang: 25, vao: 9 }], [], [{ tipo: 'mesa', h: 1.8, ang: 26, topo: 12 }, { tipo: 'duplo', h: 1.5, ang: 25, vao: 10 }],
      [], [{ tipo: 'costelas', n: 7, passo: 3.9, h: .45 }], [], [{ tipo: 'mesa', h: 1.7, ang: 26, topo: 11 }], [], [{ tipo: 'triplo', h: 1.6, ang: 28, vao: 17, meio: .9 }, { tipo: 'rolos', alturas: [.7, .9], passo: 8 }],
      [], [{ tipo: 'duplo', h: 1.4, ang: 25, vao: 9 }], [], [{ tipo: 'mesa', h: 1.7, ang: 26, topo: 11 }], [{ tipo: 'rolos', alturas: [.8, .9], passo: 8.5 }], [], [],
    ],
    solo: { pista: { mu: .76, rola: .034 }, fora: { mu: .6, rola: .08 } }, mato: 1, molhado: 1,
  },
  {
    id: 'pedreira', nome: 'Pedreira', lugar: 'Mineração, meio-dia', semente: 51, largura: 10, voltas: 2, ombro: 6, barranco: 1.7, alisaMorro: 11,
    texto: 'Degraus de rocha, pó no ar e os maiores saltos do jogo. Para quem já sabe pousar.',
    tracado: [[-162, 122, 16], [4, 142, 14], [42, 82, 13], [150, 100, 16], [164, -18, 16], [90, -42, 13], [80, 22, 12], [-2, 12, 12], [8, -60, 13], [122, -108, 16], [62, -160, 15], [-72, -130, 15], [-60, -52, 13], [-152, -92, 15], [-172, 20, 16]],
    relevo: ond => (x, z) => { const m = 30 * ond(x * .0068, z * .0068, 3), d = 5.2, k = Math.floor(m / d), f = m / d - k; return (k + passoSuave(f, .62, .98)) * d + 1.2 * ond(x * .03, z * .03, 2) + .4 * ond(x * .14, z * .14, 2) - 13 + 34 * borda(x, z, ond, 188, 250); },
    obras: [
      [{ tipo: 'mesa', h: 2, ang: 26, topo: 14 }, { tipo: 'triplo', h: 2, ang: 30, vao: 23 }], [], [{ tipo: 'duplo', h: 1.9, ang: 28, vao: 14 }], [{ tipo: 'mesa', h: 2.6, ang: 30, topo: 20 }],
      [{ tipo: 'duplo', h: 1.6, ang: 26, vao: 11 }], [], [{ tipo: 'costelas', n: 7, passo: 3.6, h: .5 }], [{ tipo: 'duplo', h: 1.6, ang: 26, vao: 11 }], [{ tipo: 'mesa', h: 2.4, ang: 29, topo: 17 }, { tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }],
      [], [{ tipo: 'duplo', h: 1.9, ang: 28, vao: 15 }, { tipo: 'mesa', h: 1.8, ang: 27, topo: 10 }], [{ tipo: 'duplo', h: 1.6, ang: 26, vao: 11 }], [{ tipo: 'mesa', h: 2, ang: 27, topo: 13 }], [{ tipo: 'triplo', h: 1.9, ang: 30, vao: 21 }], [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }],
    ],
    solo: { pista: { mu: .92, rola: .02 }, fora: { mu: .8, rola: .045 } }, mato: .16,
  },
];
export const pistaPorId = id => PISTAS.find(p => p.id === id) ?? PISTAS[0];
