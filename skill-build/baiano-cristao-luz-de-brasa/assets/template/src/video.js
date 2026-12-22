// CONTEÚDO DO VÍDEO. É o único arquivo de imagem que muda de um vídeo para o outro (junto com palavras.json e audio/som.json).
// Este modelo é curto e funciona como está: troque as falas, as cenas e a câmera pela história nova.
import { W, H, lerp, inv, smooth, seg, outC, flick, lerpO } from './core.js';
import { C, glow, stars, hills, embers, fig, breathe, JESUS, MOD } from './kit.js';
import { raio, terra, faiscas, anda, PZ } from './objetos.js';
import { FX, FY, tarde, noite, forno, encerramento, tituloCapa } from './cenarios.js';
import { estilo } from './motor.js';
import palavras from '../palavras.json';

// [texto com *destaque, referência]. As palavras têm que bater, em ordem, com palavras.json.
// A legenda mostra no máximo 3 palavras por vez, sozinha. Para forçar uma quebra, escreva " | " no meio.
const falas = [
  ['Você tá *cansado?'], ['Jesus *não *foge | de gente cansada.'],
  ['“Vinde a mim, todos os que estais *cansados.”', 'Mateus 11:28'], ['Manda pra alguém | que precisa *descansar.'],
];

// Cada cena é uma função (g, t) com t em segundos do vídeo. Tudo sai de t: nada de Math.random nem estado guardado.
const base = (g, t) => { noite(g, t); hills(g, 1240, 80, 7, '#23281a', '#12160d'); terra(g, 1330, 0.35, { luz: 0.2 }); };
const luz = (o = {}) => ({ x: FX + 40, y: FY - 60, i: 0.9 * flick(o.t || 0), dark: 0.62, r: 720, sky: 0.4, ...o });

const s1 = (g, t) => { base(g, t); fig(g, 330, FY + 30, 5.8, breathe(lerpO(PZ.sit, PZ.curl, seg(t, 0.5, 1.4)), t), MOD, luz({ t })); embers(g, FX + 40, FY, 1.1, 0.55 + 0.45 * seg(t, 1.0, 1.8), t, { flames: seg(t, 1.0, 1.8) }); faiscas(g, FX + 40, FY - 20, 1.0, t, 26, 380); };
const s2 = (g, t) => {
  base(g, t); const chega = seg(t, 2.0, 3.6, outC), b = seg(t, 3.4, 4.4); raio(g, 540, -60, 1760, 260, 900, 0.55 * b);
  fig(g, 330, FY + 30, 5.8, breathe(lerpO(PZ.curl, PZ.sit, seg(t, 3.6, 4.4)), t), MOD, luz({ t, sky: 0.4 + 0.4 * b }));
  embers(g, FX + 40, FY, 1.1, 1, t); const x = lerp(1250, 860, chega), senta = seg(t, 3.7, 4.6);
  fig(g, x, FY + 30, 5.9, anda(breathe(lerpO(PZ.stand, PZ.kneel, senta), t), t, 1 - seg(t, 3.3, 3.7)), JESUS, luz({ t, face: -1, sky: 0.5 + 0.4 * b }));
};

const FIM = 11.0, T0 = 8.55, DUR = 14.0; // fim da fala, entrada do encerramento, duração total (fala + ~3 s)
const capa = (g) => { s2(g, 6); tituloCapa(g, ['Jesus não foge', 'de gente', '*cansada']); };

export default Object.assign(estilo({
  falas, palavras, fimFalas: FIM, dur: DUR,
  // fusao = segundos de passagem suave da cena anterior
  cenas: [{ t: 0, fn: s1 }, { t: 2.0, fn: s2, fusao: 0.4 }, { t: T0, fn: encerramento({ t0: T0, tf: FIM, ref: 'Mateus 11:28' }), fusao: 0.4 }],
  // câmera: [tempo, zoom, x, y]. Ela desliza de um ponto ao outro; nos tempos de "cortes" ela troca sem deslizar
  camera: [[0, 1.12, 420, 1300], [2.0, 1.0, 540, 1150], [4.6, 1.0, 540, 1100], [8.4, 1.14, 560, 1280], [T0, 1, 540, 960], [DUR, 1, 540, 960]],
  cortes: [T0],
}), { capas: { reels: capa } });
