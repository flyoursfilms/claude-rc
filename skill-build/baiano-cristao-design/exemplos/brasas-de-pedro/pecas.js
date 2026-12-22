// Carrossel "As brasas de Pedro": copy tirada da narração aprovada do vídeo. O cenário é um só, cortado em 9 páginas. A última é o convite para o guia.
import { panorama, muro, rede, fig, acabamento, apoio, desfoque, glow, sombra, lua, embers, peixe, pao, ovelha, boat, breathe, PZ, JESUS, PEDRO, EX, MOD, C, hash, rgba, bloco, titulo, corpo, ref, grego, oferta, cenaGuia, rotulo, rodape } from 'brasa';

const N = 9, P = panorama({
  dia: [0.95, 0, 0, 0.62, 0.6, 0.85, 0.95, 1, 1], // a capa é a manhã; a página 2 volta para a noite; depois amanhece até o fim
  costa: [930, 935, 1420, 1010, 940, 930, 930, 930, 930], // na página 3 só tem mar
  sol: [[760, 790, 1], [3 * 1080 + 330, 800, 0.8], [7 * 1080 + 640, 770, 1], [8 * 1080 + 800, 796, 0.45]],
});
const T = 4.3; // instante congelado do fogo
const pagina = (i, frente, html, o = {}) => ({
  id: String(i + 1).padStart(2, '0'),
  cena: (g, W, H) => { P.fundo(g, i); o.atras?.(g); apoio(g, W, 0, 760, o.apoio ?? 0.45); frente(g); P.fio(g, i); desfoque(g, o.bokeh || [], 0.4); acabamento(g, W, H, { emenda: true }); },
  html: html + rodape({ i, n: N, arrasta: i === 0 }),
});
const FY = 1130, fogo = (x, o = {}) => ({ x, y: FY - 50, i: 0.95, r: 640, dark: 0.5, sky: 0.5, skyc: '#ffd9a0', ...o });

export default [
  pagina(0, (g) => {
    fig(g, 330, 1165, 5.9, PZ.kneel, JESUS, fogo(590)); embers(g, 600, FY, 1.12, 1, T); peixe(g, 612, FY - 52, 1.25, -0.1); pao(g, 775, FY + 28, 1.15);
  }, bloco(titulo('- Pedro negou Jesus três vezes.\nE Jesus fez\n*café da manhã*\npra ele.', 124)), { bokeh: [[1080, 1010, 56], [968, 1118, 20]] }),

  pagina(1, (g) => {
    const L = (o) => fogo(560, { dark: 0.74, i: 0.85, sky: 0.25, skyc: '#c9d3a0', ...o });
    fig(g, 800, 1120, 4.9, PZ.warm, EX[0], L({ face: -1 })); fig(g, 690, 1092, 4.6, { ...PZ.stand, aF: [27, -58] }, EX[1], L({ face: -1 }));
    embers(g, 555, FY, 1.05, 0.9, T, { flames: 0.5 }); fig(g, 300, 1165, 5.6, { ...PZ.sad, aF: [26, -50], aB: [20, -48] }, PEDRO, L({ dark: 0.6 }));
  }, bloco(titulo('Perto de umas brasas,\nele disse que não\n*conhecia Jesus.*', 88) + corpo('Três vezes. Aí o galo cantou. E Pedro chorou.') + ref('João 18:18 e Lucas 22:60-62')),
  { atras: (g) => { muro(g, 0, 1080, 700, 985); glow(g, 560, 1000, 560, C.or, 0.36); }, bokeh: [[0, 1010, 56]] }),

  pagina(2, (g) => {
    const L = { x: 850, y: 640, i: 0.8, r: 1100, col: '#aebd8c', rim: '#eef2d4', dark: 0.66, shadow: 0 };
    for (let i = 0; i < 60; i++) { const u = hash(i + 60) ** 1.5; g.fillStyle = `rgba(223,230,189,${0.38 * (1 - u * 0.5)})`; g.beginPath(); g.ellipse(850 + (hash(i) - 0.5) * (60 + u * 300), 810 + u * 480, 10 + u * 54, 1.4 + u * 3, 0, 0, 7); g.fill(); }
    fig(g, 400, 1088, 4.5, { ...PZ.curl, hip: [-6, -16] }, PEDRO, L); boat(g, 450, 1085, 1.75, -0.02, '#5a472e'); rede(g, 660, 1070, 170);
    const agua = g.createLinearGradient(0, 0, 1080, 0); [[0, 0], [0.22, 0.62], [0.78, 0.62], [1, 0]].forEach(([p, a]) => agua.addColorStop(p, `rgba(10,15,11,${a})`)); g.fillStyle = agua; g.beginPath(); g.moveTo(0, 1350); for (let x = 0; x <= 1080; x += 20) g.lineTo(x, 1158 + 7 * Math.sin(x / 70)); g.lineTo(1080, 1350); g.fill();
  }, bloco(titulo('Dias depois, Pedro\nfoi pescar. A noite\ninteira. *E nada.*', 100) + ref('João 21:3')),
  { atras: (g) => lua(g, 850, 655, 44) }),

  pagina(3, (g) => {
    const L = { x: 330, y: 800, r: 1200, col: '#ffae62', rim: '#ffe2b0', dark: 0.55, i: 0.8 };
    boat(g, 165, 990, 0.86, -0.05, '#5a4228'); g.save(); g.translate(375, 925); g.rotate(0.5); fig(g, 0, 60, 2.6, PZ.leap, PEDRO, { ...L, x: 60, y: -260, shadow: 0 }); g.restore();
    for (let i = 0; i < 34; i++) { const a = -Math.PI * (0.15 + 0.7 * hash(i)), v = 30 + 110 * hash(i + 3); g.fillStyle = `rgba(255,236,200,${0.35 + 0.5 * hash(i + 1)})`; g.beginPath(); g.arc(490 + Math.cos(a) * v, 1000 + Math.sin(a) * v * 0.7, 2 + 4 * hash(i + 8), 0, 7); g.fill(); }
    glow(g, 800, 900, 420, '#ffdf9e', 0.34); fig(g, 835, 1170, 5.3, PZ.arms, JESUS, { ...L, face: -1, i: 0.85, dark: 0.42, sky: 0.5, skyc: '#ffe9c0' });
  }, bloco(titulo('De manhã, tinha\n*um homem na praia.*', 94) + corpo('Era Jesus, ressuscitado. Pedro nem esperou o barco: pulou na água.') + ref('João 21:4-7'))),

  pagina(4, (g) => {
    sombra(g, 285, 965, 280, 130, 0.7); sombra(g, 795, 965, 280, 130, 0.7); embers(g, 285, FY, 1.05, 0.5, T, { flames: 0.12, sparks: 0.2 }); embers(g, 795, FY, 1.15, 1, T + 1, { seed: 5 }); peixe(g, 805, FY - 54, 1.25, -0.1); pao(g, 950, FY + 34, 1.0);
  }, bloco(grego('ἀνθρακιά', 'anthrakiá, em grego: monte de brasas acesas') + titulo('Essa palavra só\naparece *duas vezes*\nno Novo Testamento.', 90))
    + rotulo(285, 915, 'Pedro negou', 'João 18:18') + rotulo(795, 915, 'Jesus chamou', 'João 21:9')),

  pagina(5, (g) => {
    fig(g, 270, 1165, 5.5, { ...PZ.sit, aF: [40, -36], aB: [18, -22] }, JESUS, fogo(545, { dark: 0.42 })); fig(g, 840, 1165, 5.5, { ...PZ.sit, tilt: 0.45 }, PEDRO, fogo(545, { face: -1, dark: 0.42 }));
    embers(g, 555, FY, 1.1, 1, T, { flames: 0.8 }); peixe(g, 565, FY - 52, 1.2, -0.1); pao(g, 470, FY + 52, 0.95); pao(g, 552, FY + 62, 1.0);
  }, bloco(titulo('- Jesus não começou com bronca.\n- Começou com:\n*“Venham*\n*comer.”*', 120) + ref('João 21:12'))),

  pagina(6, (g) => {
    const L = fogo(300, { x: 200, y: 900, r: 1500, i: 0.75, dark: 0.42 });
    [[1000, 1010, 1.1], [800, 1020, 1.2]].forEach(([x, y, s], i) => ovelha(g, x, y, s, T, i, { walk: 0, face: i % 2 ? -1 : 1 }));
    fig(g, 270, 1165, 5.0, { ...PZ.arms, aF: [34, -62] }, JESUS, { ...L, x: 560, y: 800 }); fig(g, 520, 1165, 4.9, { ...PZ.stand, tilt: 0.12 }, PEDRO, { ...L, face: -1 });
    [[770, 1120, 1.9], [950, 1168, 2.2]].forEach(([x, y, s], i) => ovelha(g, x, y, s, T, i + 4, { walk: 0, face: -1 }));
  }, bloco(titulo('- Três vezes Pedro negou.\nTrês vezes ouviu:\n*“você me ama?”*', 112) + corpo('E três vezes recebeu o cuidado das ovelhas.') + ref('João 21:15-17'))),

  pagina(7, (g) => {
    fig(g, 330, 1165, 5.4, { ...PZ.sit, tilt: -0.1 }, MOD, fogo(600, { dark: 0.45 })); embers(g, 610, FY, 1.15, 1, T); pao(g, 780, FY + 30, 1.1);
  }, bloco(titulo('- Talvez você também tenha\n- uma noite que queria apagar.\nJesus conhece\nessa noite. E ainda\n*te chama pra perto.*', 94)), { bokeh: [[1040, 1040, 50]] }),

  pagina(8, (g) => cenaGuia(g, T), oferta({
    ponte: 'Pedro não mudou numa manhã só.\nEle caminhou com Jesus.',
    virada: 'Seu recomeço tem\n*passo a passo.*',
    texto: 'O e-book “O Guia Para se tornar uma Pessoa Melhor”: 7 capítulos, exercícios práticos e um plano de 4 semanas.',
    botao: 'Investir na minha caminhada', tam: 100,
  }), { apoio: 0.7 }),
];
