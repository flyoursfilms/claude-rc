// Último slide de todo carrossel: o convite para o guia (e-book). A cena é fixa; o texto muda para continuar o assunto do carrossel.
// Regras e exemplos de copy: references/oferta.md
import { C, glow, embers, MOD as M } from './kit.js'; import { lit, PZ } from './objetos.js'; import { fig, sombra } from './palco.js'; import { bloco, titulo, corpo, cta, ref, rotulo } from './texto.js';
const X = [442, 607, 770, 928], SEMANAS = ['Identidade', 'Hábitos', 'Fruto', 'Armadura']; // o plano de 4 semanas que está no guia (págs. 30 a 32)

// Livro aberto, visto de lado, com a luz saindo das páginas
export const livro = (g, x, y, s) => {
  glow(g, x, y - 14 * s, 120 * s, C.hot, 0.55);
  lit(g, x - 128, y - 128, 256, 256, (q) => { q.translate(x, y); q.scale(s, s); q.fillStyle = '#6b3f1e'; q.beginPath(); q.moveTo(-36, -13); q.lineTo(0, 5); q.lineTo(36, -13); q.lineTo(36, -7); q.lineTo(0, 12); q.lineTo(-36, -7); q.fill(); q.fillStyle = '#f6e7c4'; [-1, 1].forEach((d) => { q.beginPath(); q.moveTo(0, 5); q.quadraticCurveTo(d * 14, -12, d * 34, -14); q.lineTo(d * 34, -20); q.quadraticCurveTo(d * 13, -20, 0, -4); q.fill(); }); }, { dark: 0.12, luz: [{ x, y: y - 60, r: 300, i: 0.7, fio: 2 }] });
};

export const cenaGuia = (g, t = 4.3) => {
  const y = 1165, s = 4.5, x = 162;
  sombra(g, 540, 640, 620, 190, 0.62); sombra(g, 838, 665, 250, 105, 0.5); // segura o botão e o "Link na bio" sobre o amanhecer
  fig(g, x, y, s, { ...PZ.sit, tilt: 0.42, aF: [27, -26], aB: [22, -25] }, { ...M, pants: '#33291b' }, { x: 420, y: 1060, i: 0.9, r: 640, dark: 0.48, sky: 0.5, skyc: '#ffd9a0' });
  livro(g, x + 31 * s, y - 27 * s, 1.25);
  X.forEach((ex, i) => { sombra(g, ex, 985, 130, 90, 0.55); embers(g, ex, 1140 - i * 4, 0.42 + i * 0.09, 0.55 + i * 0.15, t + i, { seed: i * 7, flames: 0.25 + i * 0.28, sparks: 0.15 + i * 0.12 }); });
};

// ponte: 1 ou 2 linhas que saem da última ideia do carrossel · virada: título com *destaque* · texto: o que a pessoa encontra no guia
export const oferta = ({ ponte, virada, tam = 104, texto, botao, onde = 'Link na bio' }) => bloco(titulo(ponte.split('\n').map((l) => '- ' + l).join('\n') + '\n' + virada, tam) + corpo(texto) + `<div class="acao">${cta(botao)}${ref(onde)}</div>`) + `<div class="semanas">${X.map((x, i) => rotulo(x, 955, `Semana ${i + 1}`, SEMANAS[i])).join('')}</div>`;
