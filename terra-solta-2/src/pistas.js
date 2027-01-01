/* As pistas. tracado = esquinas [x, z, raio] em metros, em volta fechada (a primeira reta é a da largada);
   obras = o que há em cada reta, na ordem do traçado; relevo = altura do terreno natural.
   Nas trilhas (trilha: 1) cada esquina leva também [altura, largura], e postas, lajes, lamas e larguras dizem
   [aresta, fração, ...]: o que há naquele ponto entre uma esquina e a seguinte. */
import { passoSuave, limitar } from './util.js';

const borda = (x, z, ond, de = 190, ate = 265) => passoSuave(Math.hypot(x, z) * .93 + 44 * (ond(x * .011 + 9, z * .011, 2) - .5), de, ate);
/* rampa que começa macia, sem quina no relevo */
const rampa = (v, k) => (v + Math.sqrt(v * v + k * k)) / 2;
export const PISTAS = [
  {
    id: 'sequoias', nome: 'Vale das Sequoias', curto: 'Sequoias', lugar: 'Floresta gigante, sol rasteiro', semente: 101, novo: 1, largura: 11, voltas: 2, areia: 1, ombro: 7.5, barranco: 1.9, alisaMorro: 20, ondas: .1, miudo: .05, sulcos: .13,
    texto: 'Areia clara e sulcos fundos entre troncos de quase cinquenta metros. Escolha a vala e confie nela.',
    tracado: [[-150, 150, 20], [40, 162, 22], [120, 130, 22], [104, 70, 19], [20, 72, 17], [-10, 28, 17], [60, -6, 19], [160, 10, 22], [166, -70, 22], [90, -96, 19], [76, -150, 20], [-40, -160, 22], [-70, -104, 19], [10, -62, 17], [-40, -20, 17], [-90, -40, 17], [-160, -90, 20], [-168, 0, 22], [-96, 44, 19], [-172, 90, 20]],
    relevo: ond => (x, z) => 24 * ond(x * .0062, z * .0062, 3) + 6.5 * ond(x * .019 + 30, z * .019, 2) + .7 * ond(x * .1, z * .1, 2) - 14 + 30 * borda(x, z, ond, 188, 262),
    obras: [
      [{ tipo: 'mesa', h: 2.4, ang: 26, topo: 15 }, { tipo: 'mesa', h: 2.9, ang: 28, topo: 18 }], [{ tipo: 'rolos', alturas: [1, 1.2], passo: 9 }], [], [{ tipo: 'duplo', h: 1.8, ang: 27, vao: 12 }],
      [], [{ tipo: 'mesa', h: 2, ang: 27, topo: 12 }], [{ tipo: 'duplo', h: 2.1, ang: 28, vao: 15 }], [{ tipo: 'rolos', alturas: [.9, 1.2, .9], passo: 9 }], [{ tipo: 'mesa', h: 2, ang: 26, topo: 13 }], [],
      [{ tipo: 'triplo', h: 2.3, ang: 30, vao: 22 }, { tipo: 'mesa', h: 1.8, ang: 26, topo: 10 }], [], [{ tipo: 'duplo', h: 1.8, ang: 27, vao: 13 }], [], [], [{ tipo: 'costelas', n: 7, passo: 4, h: .5 }],
      [{ tipo: 'mesa', h: 3.1, ang: 29, topo: 19 }], [{ tipo: 'duplo', h: 1.7, ang: 26, vao: 12 }], [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }], [],
    ],
    solo: { pista: { mu: .92, rola: .034 }, fora: { mu: .76, rola: .07 } }, mato: .5,
  },
  {
    id: 'vale', nome: 'Vale Florido', curto: 'Vale', lugar: 'Colinas em flor, pôr do sol', semente: 127, novo: 1, largura: 11.5, voltas: 2, ombro: 9, barranco: 1.9, alisaMorro: 26, ondas: .1, miudo: .05, sulcos: .12,
    texto: 'Poucas curvas, muita velocidade e os maiores saltos do jogo por cima do campo florido. Chegue embalado.',
    tracado: [[-160, 140, 24], [70, 160, 26], [160, 110, 26], [130, 40, 23], [0, 70, 19], [-60, 20, 19], [30, -20, 21], [165, -30, 26], [150, -140, 26], [20, -110, 21], [-50, -160, 21], [-165, -130, 26], [-120, -50, 21], [-170, 30, 23]],
    relevo: ond => (x, z) => 42 * ond(x * .0052, z * .0052, 2) + 5 * ond(x * .016 + 21, z * .016, 2) + .4 * ond(x * .1, z * .1, 2) - 22 + 20 * borda(x, z, ond, 195, 268),
    obras: [
      [{ tipo: 'mesa', h: 2.8, ang: 27, topo: 18 }, { tipo: 'triplo', h: 3.2, ang: 31, vao: 28, h2: 3.2, meio: 1.5 }, { tipo: 'mesa', h: 2.4, ang: 26, topo: 14 }], [], [{ tipo: 'duplo', h: 2, ang: 27, vao: 14 }], [{ tipo: 'mesa', h: 3.4, ang: 30, topo: 21 }, { tipo: 'rolos', alturas: [1, 1.2], passo: 9 }],
      [], [{ tipo: 'duplo', h: 2.2, ang: 28, vao: 16 }], [{ tipo: 'duplo', h: 3, ang: 31, vao: 25, h2: 3, fundo: .05 }, { tipo: 'rolos', alturas: [1, 1.2, 1], passo: 9 }], [{ tipo: 'mesa', h: 2.6, ang: 27, topo: 16 }], [{ tipo: 'mesa', h: 4.2, ang: 32, topo: 24 }, { tipo: 'duplo', h: 1.8, ang: 26, vao: 12 }], [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }],
      [{ tipo: 'triplo', h: 2.8, ang: 31, vao: 25, h2: 2.8, meio: 1.3 }], [], [{ tipo: 'duplo', h: 1.9, ang: 27, vao: 13 }], [{ tipo: 'mesa', h: 2.5, ang: 27, topo: 15 }],
    ],
    solo: { pista: { mu: 1, rola: .024 }, fora: { mu: .82, rola: .055 } }, mato: 1.6,
  },
  {
    id: 'natal', nome: 'Noite de Natal', curto: 'Natal', lugar: 'Neve, aurora e mil luzes', semente: 149, novo: 1, largura: 11, voltas: 2, areia: 1, ombro: 8, barranco: 2, alisaMorro: 20, ondas: .09, miudo: .05, sulcos: .12,
    texto: 'Neve fofa, presentes gigantes e aurora no céu. A roda de trás escapa: entre aberto e saia acelerando.',
    tracado: [[-140, 150, 21], [90, 150, 22], [150, 90, 22], [60, 60, 18], [-30, 90, 18], [-70, 40, 18], [40, 10, 19], [155, 20, 22], [150, -80, 22], [50, -60, 18], [10, -120, 19], [-70, -150, 20], [-150, -110, 22], [-60, -60, 17], [-130, -10, 19], [-170, 70, 22]],
    relevo: ond => (x, z) => 25 * ond(x * .006, z * .006, 3) + 6 * ond(x * .018 + 14, z * .018, 2) + .5 * ond(x * .1, z * .1, 2) - 14 + 32 * borda(x, z, ond, 190, 264),
    obras: [
      [{ tipo: 'mesa', h: 2.5, ang: 26, topo: 16 }, { tipo: 'triplo', h: 2.6, ang: 30, vao: 24, h2: 2.6, meio: 1.2 }, { tipo: 'mesa', h: 2, ang: 26, topo: 12 }], [{ tipo: 'duplo', h: 1.7, ang: 26, vao: 12 }], [{ tipo: 'rolos', alturas: [1, 1.2, 1], passo: 9 }], [{ tipo: 'mesa', h: 2.3, ang: 27, topo: 14 }],
      [], [{ tipo: 'mesa', h: 3, ang: 29, topo: 18 }, { tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }], [{ tipo: 'duplo', h: 2.2, ang: 28, vao: 16 }], [{ tipo: 'mesa', h: 2.2, ang: 26, topo: 13 }], [{ tipo: 'costelas', n: 7, passo: 4, h: .5 }], [],
      [{ tipo: 'duplo', h: 1.9, ang: 27, vao: 13 }], [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }], [{ tipo: 'mesa', h: 2.6, ang: 28, topo: 16 }], [], [{ tipo: 'duplo', h: 1.8, ang: 27, vao: 13 }], [{ tipo: 'mesa', h: 2, ang: 26, topo: 12 }],
    ],
    solo: { pista: { mu: .84, rola: .034 }, fora: { mu: .68, rola: .085 } }, mato: 0,
  },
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
    id: 'dunas', nome: 'Dunas e Lagoas', lugar: 'Litoral, manhã de sol', semente: 23, largura: 11, voltas: 2, areia: 1, ombro: 9, barranco: 1.9, alisaMorro: 13, ondas: .13, miudo: .07,
    texto: 'Areia funda e lagoas espelhadas entre as dunas. Acelere cedo: parar aqui é afundar.',
    tracado: [[-150, 150, 22], [60, 164, 22], [150, 112, 22], [122, 40, 19], [20, 62, 16], [-34, 22, 16], [30, -32, 16], [150, -40, 22], [164, -122, 22], [60, -160, 20], [0, -100, 16], [-66, -132, 16], [-150, -120, 22], [-160, -34, 18], [-88, 2, 14], [-172, 66, 17]],
    relevo: ond => (x, z) => { const u = x * .8 + z * .6, v = z * .8 - x * .6, w = ond(u * .0075, v * .013, 3), c = 1 - Math.abs(2 * ond(u * .009 + 5, v * .017 + 3, 2) - 1); return 15 * w + 9 * c * c - 11.5 + .5 * ond(x * .09, z * .09, 2) + 16 * borda(x, z, ond, 200, 275); },
    obras: [
      [{ tipo: 'mesa', h: 1.8, ang: 23, topo: 13 }, { tipo: 'costelas', n: 9, passo: 4.2, h: .6 }], [{ tipo: 'duplo', h: 1.6, ang: 25, vao: 11 }], [{ tipo: 'rolos', alturas: [1, 1.2], passo: 10 }],
      [{ tipo: 'duplo', h: 1.7, ang: 26, vao: 12 }], [], [], [{ tipo: 'mesa', h: 2.2, ang: 26, topo: 16 }], [], [{ tipo: 'rolos', alturas: [1, 1.3, 1], passo: 9.5 }],
      [{ tipo: 'mesa', h: 1.7, ang: 25, topo: 10 }], [{ tipo: 'duplo', h: 1.5, ang: 25, vao: 10 }], [], [{ tipo: 'mesa', h: 1.9, ang: 25, topo: 13 }], [], [{ tipo: 'duplo', h: 1.5, ang: 25, vao: 10 }], [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }],
    ],
    agua: { nivel: -1.2, vaus: [[.1325, 22]] }, solo: { pista: { mu: .82, rola: .055 }, fora: { mu: .7, rola: .11 } }, mato: .28,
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
  /* ---------- trilhas ---------- */
  {
    id: 'pinhal', nome: 'Trilha do Pinhal', curto: 'Pinhal', lugar: 'Serra, sol entre os pinheiros', semente: 73, trilha: 1, largura: 2.2, voltas: 1, inicio: [0, .16], serpe: [1.5, 33], alisa: 6, ombro: 5, corte: 2.4, barranco: .5, canal: .1, miudo: .05, limiarReta: .03,
    texto: 'Estradinha de terra que vira trilha entre pinheiros altos. Raízes, troncos e ladeiras: olhe longe.',
    tracado: [[-160, 138, 14, 4, 7], [-52, 158, 14, 5, 7], [-8, 126, 12, 7, 3], [48, 150, 12, 10, 2.8], [112, 146, 14, 16, 2.6], [152, 104, 13, 21, 2.2], [128, 58, 11, 17, 2], [84, 86, 10, 12, 1.8], [38, 78, 10, 8, 2], [28, 28, 11, 10, 2.4], [78, 8, 11, 16, 2], [140, 6, 12, 25, 1.8], [168, -46, 13, 27, 2.2], [128, -92, 12, 20, 2], [74, -66, 11, 12, 2], [30, -104, 12, 8, 2.6], [-22, -148, 13, 6, 3], [-92, -150, 13, 9, 2.6], [-128, -102, 11, 15, 2], [-74, -64, 11, 10, 1.8], [-28, -28, 11, 6, 2.2], [-60, 18, 11, 8, 2], [-118, -12, 11, 15, 1.8], [-162, 30, 12, 18, 2], [-128, 76, 11, 10, 2.4], [-182, 98, 11, 6, 4]],
    larguras: [[0, .82, 7], [1, .5, 3.4]], alturas: [[4, .5, 17.5], [10, .45, 18], [10, .75, 23.5], [21, .5, 9.5], [21, .85, 14.5]],
    relevo: ond => (x, z) => 20 * ond(x * .0062, z * .0062, 3) + 5 * ond(x * .022 + 30, z * .022, 2) + .8 * ond(x * .1, z * .1, 2) - 6 + 24 * borda(x, z, ond),
    postas: [[2, .5, { tipo: 'raizes', n: 8 }], [3, .55, { tipo: 'rolos', alturas: [.55, .7], passo: 8 }], [4, .3, { tipo: 'raizes', n: 6 }], [6, .5, { tipo: 'tronco' }], [8, .5, { tipo: 'rolos', alturas: [.5, .6, .5], passo: 7 }], [9, .55, { tipo: 'raizes', n: 9 }], [12, .45, { tipo: 'pedras' }], [14, .5, { tipo: 'mesa', h: .8, ang: 17, topo: 5 }], [15, .5, { tipo: 'rolos', alturas: [.6, .7, .6], passo: 8.5 }], [16, .5, { tipo: 'mesa', h: .9, ang: 18, topo: 6 }], [18, .5, { tipo: 'raizes', n: 8 }], [19, .5, { tipo: 'tronco', h: .24 }], [22, .45, { tipo: 'raizes', n: 7 }], [23, .5, { tipo: 'valeta' }]],
    lamas: [[7, .5, 7, 2.6, .1], [20, .5, 9, 3, .13]],
    solo: { pista: { mu: .94, rola: .024 }, fora: { mu: .7, rola: .075 } }, mato: .62,
  },
  {
    id: 'encosta', nome: 'Encosta da Serra', lugar: 'Mata fechada, trilha na beira do vale', semente: 91, trilha: 1, largura: 1.05, voltas: 1, inicio: [0, .16], serpe: [1.3, 27], alisa: 6, ombro: 3.4, corte: 1.7, barranco: .32, canal: .13, miudo: .045, limiarReta: .03, vMin: 8.5, vMax: 18,
    texto: 'Trilha de um palmo cortada no morro: barranco de um lado, vale do outro. Quem olha para baixo cai.',
    tracado: [[-154, 150, 13, 4, 6.5], [-62, 144, 13, 6, 6.5], [-8, 120, 12, 11, 1.3], [44, 112, 12, 17, 1.1], [96, 98, 11, 22, 1], [142, 94, 9, 27, 1.5], [146, 68, 8, 31, 1.5], [104, 62, 10, 37, 1], [52, 70, 12, 42, .95], [0, 62, 12, 48, 1], [-44, 44, 11, 56, 1.1], [-62, 6, 11, 64, 2], [-34, -38, 12, 58, 1.1], [20, -54, 12, 50, 1], [78, -60, 12, 44, 1], [132, -62, 10, 37, 1.4], [150, -90, 8, 30, 1.5], [112, -104, 10, 25, 1.1], [52, -98, 12, 19, 1.1], [-10, -106, 12, 23, 1], [-66, -110, 12, 16, 1.2], [-128, -104, 12, 11, 1.4], [-172, -64, 13, 9, 1.6], [-184, -6, 13, 13, 1.4], [-176, 58, 13, 9, 1.8], [-190, 112, 12, 5, 3.6]],
    larguras: [[0, .8, 6.5], [1, .45, 1.8]], alturas: [[3, .5, 18.5], [7, .5, 38.5], [9, .5, 51], [18, .5, 24], [14, .5, 42]],
    relevo: ond => (x, z) => { const u = Math.abs(z + 16 * Math.sin(x * .017) + 14 * (ond(x * .012, z * .012, 2) - .5)); return 74 * (1 - passoSuave(u, 8, 152)) * (1 - .5 * passoSuave(Math.abs(x), 110, 215)) + 7 * ond(x * .02 + 9, z * .02, 2) + 1.1 * ond(x * .09, z * .09, 2) - 4 + 22 * borda(x, z, ond, 205, 268); },
    postas: [[2, .5, { tipo: 'raizes', n: 7 }], [3, .75, { tipo: 'tronco', h: .22 }], [7, .5, { tipo: 'raizes', n: 8 }], [8, .5, { tipo: 'pedras' }], [9, .4, { tipo: 'raizes', n: 6 }], [12, .5, { tipo: 'raizes', n: 8 }], [13, .5, { tipo: 'tronco', h: .24 }], [14, .55, { tipo: 'pedras', comp: 10 }], [17, .5, { tipo: 'raizes', n: 8 }], [19, .5, { tipo: 'valeta' }], [20, .5, { tipo: 'raizes', n: 7 }], [21, .5, { tipo: 'tronco' }], [23, .5, { tipo: 'pedras' }]],
    lamas: [[18, .82, 6, 1.7, .1], [21, .85, 7, 2, .12], [24, .4, 8, 2.4, .12]],
    solo: { pista: { mu: .86, rola: .027 }, fora: { mu: .62, rola: .085 } }, mato: .9,
  },
  {
    id: 'cachoeira', nome: 'Cachoeira da Laje', lugar: 'Vale úmido, neblina', semente: 57, trilha: 1, largura: 1.7, voltas: 1, inicio: [0, .16], serpe: [1.4, 30], alisa: 6, ombro: 4.2, corte: 2.2, barranco: .42, canal: .1, miudo: .045, limiarReta: .03, rocha: [.62, 1.05],
    texto: 'A trilha cruza a cachoeira sobre pedra lisa. Passe devagar e reto: ali não há aderência para erro.',
    tracado: [[-160, 146, 13, 8, 6.5], [-64, 158, 13, 9, 6.5], [-14, 134, 12, 12, 2.4], [44, 148, 12, 17, 1.8], [104, 134, 12, 23, 1.6], [128, 92, 11, 19, 1.6], [84, 64, 11, 12, 1.6], [38, 50, 11, 7, 1.8], [18, 22, 11, 4.4, 2.4], [12, -46, 12, 3.8, 2.4], [-14, -86, 11, 6.5, 1.6], [24, -114, 11, 10, 1.6], [70, -98, 12, 14, 2.2], [126, -92, 12, 25, 2.2], [168, -116, 12, 29, 1.6], [140, -156, 12, 25, 1.5], [78, -148, 12, 20, 1.4], [14, -162, 12, 16, 1.5], [-50, -138, 12, 11, 1.5], [-78, -92, 11, 8, 1.6], [-132, -74, 12, 6, 1.6], [-150, -20, 12, 3, 1.8], [-120, 30, 12, .4, 2.8], [-152, 78, 12, 3.5, 2], [-192, 110, 11, 6, 3.4]],
    larguras: [[0, .82, 6.5], [1, .5, 3]], alturas: [[3, .5, 21], [8, .5, 3.6], [16, .5, 19]],
    relevo: ond => (x, z) => { const beira = 3 * (ond(z * .06, 4, 2) - .5) + 2.2 * passoSuave(Math.abs(z + 14), 1.5, 9); return .125 * rampa(x + 14, 26) + .055 * rampa(-x - 70, 40) + 14 * passoSuave(x + beira, 33.6, 36.6) * (1 - passoSuave(Math.abs(z + 14), 24, 62)) * (1 - passoSuave(x, 60, 150)) + 9 * ond(x * .013 + 4, z * .013, 3) + .8 * ond(x * .1, z * .1, 2) - 3 + 34 * borda(x, z, ond, 190, 262); },
    agua: { nivel: 0 }, rio: { pontos: [[-22, 4], [-60, 14], [-98, 22], [-136, 34], [-176, 46], [-216, 40], [-262, 46]], larg: 11, fundo: .8, vau: .26, margem: 7, lagos: [[-26, 0, 24]] },
    clareiras: [[25, -14, 10.5]], correntes: [{ pontos: [[176, -44], [130, -36], [88, -22], [58, -16], [40, -14], [31, -14], [16, -13], [2, -9], [-12, -4]], larg: 6.5, agua: .12, queda: 1 }, { naTrilha: [12, .04, 12, .99, -1.1], larg: 5, agua: .06 }],
    lajes: [[8, .52, 15, 7.5, .1], [12, .5, 50, 6.6, -.05]],
    postas: [[2, .5, { tipo: 'raizes', n: 7 }], [4, .5, { tipo: 'tronco' }], [5, .5, { tipo: 'raizes', n: 8 }], [6, .5, { tipo: 'pedras' }], [10, .5, { tipo: 'raizes', n: 6 }], [14, .5, { tipo: 'pedras' }], [16, .45, { tipo: 'raizes', n: 8 }], [17, .5, { tipo: 'tronco', h: .24 }], [19, .5, { tipo: 'valeta' }], [20, .5, { tipo: 'raizes', n: 7 }]],
    lamas: [[18, .5, 9, 2.6, .13], [20, .85, 8, 2.8, .14], [23, .45, 10, 3.4, .13]],
    solo: { pista: { mu: .84, rola: .028 }, fora: { mu: .6, rola: .08 } }, mato: .85, molhado: 1,
  },
  {
    id: 'rio', nome: 'Rio do Barro', lugar: 'Baixada, mata e água barrenta', semente: 29, trilha: 1, largura: 3.2, voltas: 1, inicio: [0, .16], serpe: [1.7, 38], alisa: 7, ombro: 5, corte: 2.8, barranco: .7, canal: .1, miudo: .05, limiarReta: .03, vMin: 10, vMax: 22, calma: (x, z) => passoSuave(Math.hypot(x - 4, (z - 6) * 1.6), 70, 105),
    texto: 'Entre no rio de mão cheia e abra a cortina de água. Depois vêm as poças: velocidade certa e guidão reto.',
    tracado: [[-156, -146, 13, 5, 7], [-44, -158, 13, 6, 7], [14, -134, 12, 8, 4], [70, -150, 12, 12, 3.4], [130, -138, 12, 17, 3], [166, -98, 12, 12, 2.8], [128, -58, 12, 8, 3], [84, -84, 11, 5, 3], [42, -58, 11, 3.5, 3], [88, -16, 12, 4, 3.2], [140, -10, 12, 3, 3.4], [168, 58, 12, .3, 4.4], [160, 118, 12, 4, 3], [112, 152, 12, 7, 3], [50, 140, 12, 5, 3.2], [6, 164, 12, 9, 3], [-56, 150, 12, 12, 2.8], [-104, 164, 12, 16, 2.8], [-156, 132, 12, 19, 2.6], [-138, 84, 12, 12, 2.6], [-84, 92, 12, 7, 3], [-30, 104, 12, 4, 3.2], [22, 84, 12, 3, 3.4], [74, 62, 11, 1.6, 3.8], [60, 20, 9, .2, 5.5], [-52, -8, 12, .2, 5.5], [-84, -62, 12, 3.5, 3.2], [-42, -96, 11, 5, 3], [-92, -118, 11, 6, 3], [-140, -84, 12, 8, 3], [-196, -92, 12, 6, 3.8]],
    larguras: [[0, .82, 7]], alturas: [[3, .5, 13], [16, .5, 13], [18, .5, 15]],
    relevo: ond => (x, z) => 15 * ond(x * .0066, z * .0066, 3) + 4 * ond(x * .024 + 12, z * .024, 2) + .7 * ond(x * .11, z * .11, 2) - 5 + 26 * borda(x, z, ond, 190, 264),
    agua: { nivel: 0 }, rio: { pontos: [[262, 66], [208, 50], [168, 58], [122, 46], [90, 30], [60, 20], [4, 6], [-52, -8], [-100, -30], [-150, -22], [-200, -40], [-262, -34]], larg: 13, fundo: .75, vau: .23, margem: 8 },
    postas: [[2, .5, { tipo: 'mesa', h: 1, ang: 19, topo: 7 }], [5, .5, { tipo: 'raizes', n: 8 }], [8, .5, { tipo: 'rolos', alturas: [.6, .7, .6], passo: 8 }], [12, .5, { tipo: 'mesa', h: 1, ang: 19, topo: 6 }], [13, .45, { tipo: 'rolos', alturas: [.6, .8], passo: 8.5 }], [15, .5, { tipo: 'raizes', n: 8 }], [17, .5, { tipo: 'tronco' }], [19, .5, { tipo: 'mesa', h: .9, ang: 18, topo: 6 }], [28, .5, { tipo: 'rolos', alturas: [.6, .7, .6], passo: 8 }]],
    lamas: [[7, .5, 12, 4, .16], [9, .5, 13, 4.2, .18], [14, .5, 14, 4, .17], [20, .5, 13, 4, .18], [21, .5, 10, 4, .14], [22, .45, 14, 4.4, .2], [26, .5, 12, 4, .17], [29, .5, 12, 4.2, .16]],
    solo: { pista: { mu: .84, rola: .03 }, fora: { mu: .62, rola: .085 } }, mato: 1, molhado: .55,
  },
  {
    id: 'monte', nome: 'Subida do Monte', curto: 'Monte', lugar: 'Montanha, manhã acima das nuvens', semente: 43, trilha: 1, largura: 1, voltas: 1, inicio: [0, .16], serpe: [1.1, 26], alisa: 5, ombro: 3, corte: 1.7, barranco: .3, canal: .11, miudo: .05, limiarReta: .03, vMin: 8.5, vMax: 18, rocha: [.72, 1.15],
    texto: 'Noventa metros de subida em volta do monte, numa trilha da largura do pneu. Lá em cima, respire e desça.',
    tracado: [[-172, -52, 14, 3, 6.5], [-108, -136, 14, 4.5, 6.5], [-22, -158, 13, 9, 1.7], [46, -144, 12, 15, 1.2], [100, -102, 12, 24, 1.1], [126, -46, 12, 27, 1], [126, 12, 12, 37, 1], [102, 60, 12, 40, 1], [62, 92, 12, 49, 1.1], [10, 104, 11, 51, 1.1], [-32, 90, 9, 57, 1.6], [-8, 73, 9, 63, 1.5], [34, 57, 11, 69, 1], [54, 23, 11, 77, .95], [46, -14, 11, 80, .9], [18, -36, 10, 87, .9], [-14, -22, 9, 92, 1.3], [-6, 8, 9, 95, 2.6], [-34, 10, 10, 90, 1.5], [-54, -18, 10, 78, 1.3], [-86, -30, 9, 67, 1.4], [-94, 2, 9, 60, 1.5], [-74, 34, 9, 54, 1.4], [-104, 48, 9, 45, 1.4], [-128, 14, 10, 34, 1.4], [-152, -8, 10, 23, 1.6], [-162, 32, 10, 15, 1.6], [-132, 70, 11, 12, 1.6], [-152, 114, 11, 9, 1.8], [-194, 84, 11, 6, 2.4], [-192, 16, 12, 4, 3.6]],
    larguras: [[0, .8, 6.5], [1, .4, 2.2]], alturas: [[3, .35, 16], [3, .8, 23.5], [5, .3, 28.5], [5, .75, 36.5], [7, .4, 42], [7, .85, 48.5], [12, .3, 70], [12, .8, 76.5], [18, .5, 84], [23, .5, 40]],
    relevo: ond => (x, z) => { const r = Math.hypot(x, z * 1.06) + 26 * (ond(x * .013, z * .013, 2) - .5); return 98 * (1 - passoSuave(r, 0, 184)) ** 1.05 + 5 * ond(x * .024 + 3, z * .024, 2) + 1.3 * ond(x * .08, z * .08, 2) - 3 + 12 * borda(x, z, ond, 215, 275); },
    postas: [[2, .5, { tipo: 'raizes', n: 6 }], [4, .5, { tipo: 'pedras' }], [6, .5, { tipo: 'pedras', comp: 10 }], [8, .5, { tipo: 'raizes', n: 6 }], [11, .5, { tipo: 'pedras', comp: 9 }], [13, .5, { tipo: 'pedras', comp: 9 }], [14, .5, { tipo: 'pedras', comp: 8, h: .1 }], [20, .5, { tipo: 'pedras', comp: 8 }], [22, .5, { tipo: 'valeta' }], [26, .5, { tipo: 'raizes', n: 6 }], [28, .5, { tipo: 'tronco' }], [29, .5, { tipo: 'rolos', alturas: [.5, .6, .5], passo: 8 }]],
    lamas: [[27, .5, 7, 2, .1]],
    solo: { pista: { mu: .95, rola: .024 }, fora: { mu: .72, rola: .07 } }, mato: .8,
  },
  {
    id: 'deserto', nome: 'Deserto do Pó', lugar: 'Dunas e paredões, sol a pino', semente: 67, largura: 11, voltas: 2, areia: 1, ombro: 8, barranco: 1.8, alisaMorro: 38, ondas: .11, miudo: .06,
    texto: 'Reta longa, areia funda e uma parede de poeira atrás de cada moto. Fique na frente ou ande às cegas.',
    tracado: [[-160, 150, 20], [36, 158, 20], [98, 118, 17], [166, 128, 18], [174, 40, 20], [106, 12, 16], [58, 52, 15], [-20, 40, 16], [-62, 86, 14], [-120, 62, 15], [-110, 0, 16], [-30, -16, 15], [22, -52, 15], [102, -44, 16], [164, -92, 18], [120, -158, 18], [20, -128, 17], [-50, -160, 17], [-122, -128, 17], [-92, -76, 14], [-166, -50, 17], [-178, 56, 18]],
    relevo: ond => (x, z) => { const u = x * .72 + z * .69, v = z * .72 - x * .69, c = 1 - Math.abs(2 * ond(u * .0085 + 5, v * .016 + 3, 2) - 1), m = ond(x * .0085 + 21, z * .0085 + 7, 3); return 7 * c * c + 11 * ond(x * .0058, z * .0058, 2) + 15 * passoSuave(m + .05 * (ond(x * .05, z * .05, 2) - .5), .585, .62) + .45 * ond(x * .1, z * .1, 2) - 6 + 46 * passoSuave(borda(x, z, ond, 196, 262), .35, .62); },
    obras: [
      [{ tipo: 'mesa', h: 2, ang: 25, topo: 14 }, { tipo: 'duplo', h: 1.7, ang: 26, vao: 13 }, { tipo: 'costelas', n: 8, passo: 4.4, h: .6 }], [], [], [{ tipo: 'mesa', h: 2.4, ang: 28, topo: 18 }],
      [], [], [{ tipo: 'duplo', h: 1.6, ang: 26, vao: 12 }], [], [], [{ tipo: 'mesa', h: 1.8, ang: 26, topo: 11 }], [{ tipo: 'rolos', alturas: [1, 1.2, 1], passo: 9.5 }], [], [{ tipo: 'triplo', h: 1.8, ang: 29, vao: 20 }],
      [{ tipo: 'duplo', h: 1.6, ang: 26, vao: 11 }], [], [{ tipo: 'mesa', h: 2.4, ang: 28, topo: 18 }, { tipo: 'rolos', alturas: [1, 1.2], passo: 9 }], [{ tipo: 'duplo', h: 1.6, ang: 26, vao: 12 }], [{ tipo: 'costelas', n: 7, passo: 4.4, h: .55 }], [], [{ tipo: 'mesa', h: 1.9, ang: 26, topo: 12 }], [{ tipo: 'duplo', h: 1.7, ang: 26, vao: 13 }, { tipo: 'mesa', h: 1.8, ang: 25, topo: 12 }], [{ tipo: 'rolos', alturas: [.9, 1.1], passo: 9 }],
    ],
    solo: { pista: { mu: .84, rola: .044 }, fora: { mu: .72, rola: .1 } }, mato: .12,
  },
];
export const pistaPorId = id => PISTAS.find(p => p.id === id) ?? PISTAS[0];
