// Modelos: um de cada formato. Copie este arquivo para o projeto novo e troque texto e cena.
import { panorama, janela, fig, acabamento, apoio, desfoque, glow, lua, embers, peixe, pao, ovelha, breathe, beach, sand, court, noite, tarde, hills, terra, torre, torreLuz, tochas, medidas, raio, crucificacao, PZ, JESUS, PEDRO, EX, MOD, C, FX, FY, bloco, titulo, corpo, ref, cta, lista, coluna, rodape } from 'brasa';
const T = 4.3;
// As cenas do vídeo têm 1080 × 1920. "recorte" usa qualquer uma delas numa peça menor: y0 = de que altura começa
const recorte = (g, y0, cena) => { g.save(); g.translate(0, -y0); cena(g); g.restore(); };
// zoom > 1 aproxima; x0 e y0 = canto do vídeo que aparece no canto da janela
const naJanela = (y0, cena, zoom = 1, x0 = 0) => (g, w) => { const k = (w / 1080) * zoom; g.scale(k, k); g.translate(-x0, -y0); cena(g); };
const luz = (o = {}) => ({ x: FX + 40, y: FY - 60, i: 0.92, r: 720, dark: 0.6, sky: 0.4, ...o });

const quintal = (g) => { noite(g, T); hills(g, 1240, 80, 7, '#23281a', '#12160d'); terra(g, 1330, 0.35, { luz: 0.2 }); };
const patio = (g) => { court(g, T, 1); fig(g, 850, FY - 20, 5.6, PZ.warm, EX[0], luz({ face: -1, dark: 0.78 })); embers(g, FX, FY, 1.15, 1, T, { flames: 0.5 }); fig(g, 270, FY + 30, 6.1, PZ.sad, PEDRO, luz({ dark: 0.65 })); };
const praia = (g) => { beach(g, T, 0.8); sand(g, T, 0.7, 1300); fig(g, 300, FY + 34, 6.1, PZ.kneel, JESUS, luz({ dark: 0.42, sky: 0.6, skyc: '#ffdca6' })); embers(g, FX + 40, FY, 1.15, 1, T); peixe(g, FX + 50, FY - 52, 1.25, -0.1); };
const ovelhas = (g) => { tarde(g, T, 0.9); hills(g, 1250, 80, 4, '#5a4526', '#2a2314'); terra(g, 1330, 0.7, { luz: 0.4 }); fig(g, 300, 1540, 6.0, PZ.arms, JESUS, { x: 700, y: 1200, i: 0.7, r: 1100, dark: 0.45, sky: 0.6, skyc: '#ffdca6' }); [[640, 1430, 2.3], [900, 1470, 2.6], [720, 1560, 3]].forEach(([x, y, s], i) => ovelha(g, x, y, s, T, i, { walk: 0, face: -1 })); };
const babel = (g) => { tarde(g, T, 0.9); hills(g, 1290, 70, 5, '#4d3b21', '#241d10'); const M = medidas(540, 1420, 640, 4); glow(g, 540, 1100, 700, C.or, 0.4); raio(g, 540, 560, 1460, 200, 620, 0.5); torre(g, M); torreLuz(g, M, 0.9, T); tochas(g, M, 1, T, 1.4); terra(g, 1400, 0.7, { luz: 0.5 }); };
const juntos = (g) => { quintal(g); fig(g, 290, FY + 30, 5.9, { ...PZ.curl, tilt: 0.45 }, MOD, luz()); fig(g, 890, FY + 30, 6.0, { ...PZ.sit, aF: [38, -34] }, JESUS, luz({ face: -1 })); embers(g, FX + 40, FY, 1.15, 1, T); };

export default [
  { id: 'versiculo', cena: (g, W, H) => { recorte(g, 395, (q) => { quintal(q); raio(q, 700, 380, 1760, 240, 800, 0.42); fig(q, 330, FY + 30, 5.6, { ...PZ.sit, tilt: -0.25 }, MOD, luz({ sky: 0.7, skyc: '#ffe7b8' })); embers(q, FX + 60, FY, 1.1, 1, T); }); apoio(g, W, 0, 900, 0.8); desfoque(g, [[1046, 1010, 54]], 0.4); acabamento(g, W, H); },
    html: bloco(titulo('- “Vinde a mim,\n- todos os que estais cansados\n- e sobrecarregados,\ne eu vos\n*aliviarei.”*', 126) + ref('Mateus 11:28 (Almeida Revista e Atualizada)')) + rodape({ dir: '@obaianocristao' }) },

  { id: 'frase-clara', tema: 'claro', cena: (g) => { janela(g, 340, 560, 660, 640, naJanela(440, babel)); },
    html: bloco(titulo('Plano sem limite\nsó é seguro\n*na mão de Deus.*', 118)) + coluna(80, 1200, 230, 'Lê junto:\nGênesis 11:6\ne Jó 42:2') + rodape({ dir: '@obaianocristao' }) },

  { id: 'lista-clara', tema: 'claro', cena: (g) => { [[352, 900, patio, 1.25, 60], [642, 900, praia, 1.25, 60], [932, 860, ovelhas, 1.25, 60]].forEach(([y, y0, c, z, x0]) => janela(g, 80, y, 250, 260, naJanela(y0 - 130, c, z, x0), { luz: 0.4 })); },
    html: bloco(titulo('A história de Pedro\n*em 3 leituras*', 100)) + lista([['A noite', 'Pedro nega Jesus perto das brasas.', 'João 18:15-27', 388], ['O café da manhã', 'Jesus espera Pedro na praia.', 'João 21:1-14', 678], ['A conversa', '“Você me ama?”, três vezes.', 'João 21:15-17', 968]], 380) + rodape({ dir: 'Salva pra ler hoje' }) },

  { id: 'consumado', cena: (g, W, H) => { crucificacao(g, W, H, { cx: 540, cy: 590, s: 3.6, base: 142, larg: 0.8, afast: 100 }); apoio(g, W, 0, 700, 0.95); acabamento(g, W, H, { cy: 720 }); },
    html: bloco(titulo('Está\n*consumado.*', 150) + ref('João 19:30'), { al: 'centro' }) + rodape({ dir: '@obaianocristao' }) },

  { id: 'frase-clara-2', tema: 'claro', cena: (g) => { janela(g, 80, 410, 920, 790, naJanela(660, juntos)); },
    html: bloco(titulo('Jesus não foge\nde gente *cansada.*', 100)) + rodape({ dir: 'Mateus 11:28' }) },

  { id: 'story', formato: 'story', cena: (g, W, H) => { quintal(g); lua(g, 890, 1070, 38); fig(g, 330, FY - 20, 5.6, PZ.curl, MOD, luz({ y: FY - 110 })); embers(g, FX + 60, FY - 50, 1.15, 1, T); apoio(g, W, 0, 1000, 0.5); acabamento(g, W, H); },
    html: bloco(titulo('Qual noite\nvocê queria\n*apagar?*', 150) + corpo('Jesus conhece essa noite. E ainda te chama pra perto.')) + rodape({}) },
];
