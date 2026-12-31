// CONTEÚDO DO VÍDEO: "Prova da Bíblia" (quiz de 10 perguntas). Lista que se preenche, contagem de 3 s e apresentador
import { W, H, clamp, lerp, inv, outC, io, back, seg, hash, flick, rgba, C, TAU, glow, fillAll, embers, fig, raio, faiscas, arca, PZ, encerramento, tituloCapa, estilo } from './base.js';
import { palco3d, NIVEL } from './blocos.js';
import { guiaNaTela, usarCapa } from '../../../../livro/livro.js';
import palavras from '../palavras.json';
import TP from '../tempos.json';

const falas = [
  ['*Prova da *Bíblia,'], ['parte *quatro.'], ['A última | *derruba até quem | monta *presépio.'], ['*Valendo.'],
  ['Nível *fácil.'], ['*Primeira:'], ['quem foi | a *primeira | *mulher?'], ['*Eva.', 'Gênesis 3:20'],
  ['*Segunda:'], ['quem olhou | pra *trás'], ['e virou | *estátua de *sal?'], ['A mulher | de *Ló.', 'Gênesis 19:26'],
  ['*Terceira:'], ['que *anjo falou | com *Maria?'], ['*Gabriel.', 'Lucas 1:26'],
  ['Nível | *intermediário.'], ['*Quarta:'], ['que *rainha | arriscou a *vida'], ['pra salvar | o *povo?'], ['*Ester.', 'Ester 4:16'],
  ['*Quinta:'], ['quem *escondeu | os espias | em *Jericó?'], ['*Raabe.', 'Josué 6:25'],
  ['*Sexta:'], ['quantos *irmãos | *José tinha?'], ['*Onze.', 'Gênesis 35:22'],
  ['Como tu | tá *indo?'], ['*Comenta aí.'],
  ['*Sétima:'], ['quem *ajudou | a carregar'], ['a *cruz | de *Jesus?'], ['*Simão.', 'Marcos 15:21'],
  ['Nível *difícil.'], ['*Oitava:'], ['quem *dormiu | na pregação'], ['e *caiu | da *janela?'], ['*Êutico.', 'Atos 20:9'],
  ['*Nona:'], ['que *profeta | fez um *machado | *flutuar?'], ['*Eliseu.', '2 Reis 6:6'],
  ['A *última | derruba muita | gente:'], ['quantos *magos | visitaram *Jesus?'], ['A Bíblia | *não *diz.', 'Mateus 2:1'], ['*Três eram | os *presentes.', 'Mateus 2:11'],
  ['Quantas tu | *acertou?'], ['*Manda pra quem | já *dormiu | no culto.'],
  ['E se quer | viver o que | lê,'], ['tem um *guia | na *bio.'], ['Vai lá | se fizer *sentido | pra ti.'],
];

// tempos.json sai do audio/pausas.py. Q: [começo da pergunta, começo da contagem, resposta, referência]
const RESP = [['Eva', 'Gn 3:20'], ['Mulher de Ló', 'Gn 19:26'], ['Gabriel', 'Lc 1:26'], ['Ester', 'Et 4:16'], ['Raabe', 'Js 6:25'], ['Onze', 'Gn 35:22'], ['Simão', 'Mc 15:21'], ['Êutico', 'At 20:9'], ['Eliseu', '2Rs 6:6'], ['Não diz', 'Mt 2:1']];
const Q = RESP.map((r, i) => [TP.Q[i], TP.C[i], ...r]), P = TP.P, R = Q.map((q) => q[1] + P), FEST = TP.quantas, FIMF = TP.fala + 0.1;
const pop = (t, q, d = 0.3, s = 1.6) => back(inv(t, q, q + d), s);

const falando = (t) => palavras.some((w) => t >= w.start && t <= w.end + 0.04);
const balao = (g, txt, t, a, b) => { const p = pop(t, a, 0.32) * (1 - seg(t, b - 0.2, b)); if (p <= 0) return; g.save(); g.translate(360, 1712); g.rotate(-0.025 + 0.012 * Math.sin(t * 5)); g.scale(p, p); g.font = '900 54px "Inter Tight"'; const w = g.measureText(txt).width + 76; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 24; g.fillStyle = '#ff9a3c'; g.beginPath(); g.roundRect(-w / 2, -54, w, 108, 34); g.moveTo(w / 2 - 90, -50); g.lineTo(w / 2 + 6, -110); g.lineTo(w / 2 - 24, -40); g.fill(); g.shadowBlur = 0; g.fillStyle = '#10140b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4); g.restore(); };
const cena = (g, t) => {
  const i = Q.findIndex((q, j) => t >= q[1] && t < R[j]), r = R.findIndex((q) => t >= q && t < q + 1), fest = t > FEST && t < FIMF ? 1 : 0;
  palco3d(g, t, { Q, R, fim: FEST, fala: falando(t) ? 0.3 + 0.7 * Math.abs(Math.sin(t * 16)) : 0, alegre: r >= 0 ? seg(t, R[r], R[r] + 0.14) * (1 - seg(t, R[r] + 0.8, R[r] + 1)) : fest * seg(t, FEST, FEST + 0.2), pensa: i >= 0 ? seg(t, Q[i][1], Q[i][1] + 0.25) : 0, pulo: r >= 0 ? Math.max(0, Math.sin(inv(t, R[r], R[r] + 0.5) * Math.PI)) : fest * Math.abs(Math.sin((t - FEST) * 5)) * 0.7 });
  NIVEL.forEach(([, q]) => { const a = Q[q][0]; if (t >= a && t < a + 1) faiscas(g, 540, 200, a + 0.1, t, 60, 760, 1); }); if (r >= 0) faiscas(g, 842, 645, R[r], t, 50, 620, 1); balao(g, 'comenta aí', t, TP.como, Q[6][0]); balao(g, 'quantas acertou?', t, FEST, TP.manda); balao(g, 'manda pra alguém', t, TP.manda, TP.guia); guiaNaTela(g, t, { fala: [TP.guia, TP.fala], sai: FIMF });
};

const TF = FIMF + 0.15, DUR = TP.dur;
// capa: arquivo 9:16 com tudo no miolo 4:5 (y de 285 a 1635)
export const capa = (g) => { palco3d(g, 0.9, { Q, R, fala: 0.9, alegre: 0.92, modoCapa: 1 }); g.save(); g.translate(0, 240); tituloCapa(g, ['Parte 4:', 'quantos', '*magos eram?']); g.restore(); };

const CORTES = [0, ...TP.Q, TP.como, FEST].sort((a, b) => a - b);
const CENAS = [...CORTES.map((t) => [t, cena, 0, [[0, 1, 540, 960], [2, 1, 540, 960]]]), [FIMF, encerramento({ t0: FIMF + 9, tf: TF, ref: 'Lê a Bíblia todo dia' }), 0.22, [[0, 1, 540, 960], [3, 1, 540, 960]]]];
const V = estilo({ falas, palavras, fimFalas: FIMF, dur: DUR, cenas: CENAS.map(([t, fn, fusao]) => ({ t, fn, fusao })), camera: CENAS.flatMap(([t0, , , cam]) => cam.map(([d, ...r], i) => [i ? t0 + d : t0, ...r])), cortes: CENAS.slice(1).map(([t]) => t) });
const init0 = V.init;
V.init = async () => { await init0(); await usarCapa('capa-guia.jpg'); };
export default Object.assign(V, { capas: { reels: capa } });
