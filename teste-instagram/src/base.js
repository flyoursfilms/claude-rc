// Base comum dos 5 formatos: a mesma narração, as mesmas falas e a mesma quebra de legenda (até 3 palavras).
export * from '../../serie-genesis/01-sete-dias/video/src/core.js';
import { casar, blocos } from '../../serie-genesis/01-sete-dias/video/src/motor.js';
import palavras from '../palavras.json';
export { palavras };
export const DUR = 25.4, FIM = 22.55, TAU = Math.PI * 2;
export const FALAS = [
  ['Você *não vai | ver esse *vídeo | de *novo.'],
  ['Então eu te | *convido | a conhecer | a *Palavra | do *Senhor.'],
  ['Sabia que | a *Bíblia | *não *diz | que o fruto | era uma *maçã?', 'Gênesis 3:6'],
  ['Que a *luz | veio *antes | do *sol?', 'Gênesis 1:3 e 1:16'],
  ['E que *Noé | passou *mais | de *um *ano | dentro da *arca?', 'Gênesis 7:11 e 8:14'],
  ['Se alguma | te pegou | de *surpresa,'], ['aqui eu | *explico isso | e *muito *mais.'],
  ['*Segue *agora | e acompanha | a *série | dessa semana:'], ['*Gênesis, | *desde o *começo.'],
];
export const PHR = casar(FALAS, palavras, FIM), BLOCOS = blocos(PHR);
// bloco de legenda no tempo t; `ate` = quando ele sai
export const blocoEm = (t) => { if (t > FIM) return null; let i = BLOCOS.length - 1; while (i > 0 && t < BLOCOS[i].t0 - 0.08) i--; const b = BLOCOS[i]; return { ...b, i, ate: BLOCOS[i + 1]?.t0 ?? FIM, f: PHR[b.fala] }; };
export const formato = ({ cenas, draw, init = () => {} }) => ({ init, draw, dur: DUR, PHR, BLOCOS, cenas: cenas.map((t) => ({ t })), fimFalas: FIM, capas: {} });
