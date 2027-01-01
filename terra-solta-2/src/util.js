/* Contas pequenas usadas por todo o jogo. Nada aqui depende do desenho: a física e as pistas também rodam fora do navegador (testes). */
export const TAU = Math.PI * 2, GRAU = Math.PI / 180;
export const limitar = (v, a, b) => v < a ? a : v > b ? b : v;
export const mistura = (a, b, t) => a + (b - a) * t;
export const passoSuave = (v, a, b) => { const t = limitar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* aproxima "de" de "ate" com a mesma velocidade em qualquer taxa de quadros */
export const suave = (de, ate, rapidez, dt) => ate + (de - ate) * Math.exp(-rapidez * dt);
/* menor diferença entre dois ângulos, de -pi a pi */
export const giroCurto = a => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };

/* Sorteio com semente: o mesmo mundo em toda partida. O jogo não usa Math.random (testes e replays comparáveis). */
export function sorteio(semente = 1) {
  let a = semente >>> 0;
  return (min = 0, max = 1) => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min);
  };
}

/* Ruído procedural contínuo (valor com curva suave), 0 a 1, em quantas camadas pedir. */
export function ondulacao(semente = 1) {
  const sorte = (i, j) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + semente * 10133) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const uma = (x, z) => {
    const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j;
    const p = a * a * a * (a * (a * 6 - 15) + 10), q = b * b * b * (b * (b * 6 - 15) + 10); // curva de 5º grau: sem quina no relevo
    return (sorte(i, j) * (1 - p) + sorte(i + 1, j) * p) * (1 - q) + (sorte(i, j + 1) * (1 - p) + sorte(i + 1, j + 1) * p) * q;
  };
  return (x, z, camadas = 4) => {
    let v = 0, a = .5, soma = 0;
    for (let o = 0; o < camadas; o++) { v += a * uma(x + o * 17.3, z - o * 9.1); soma += a; a *= .5; const t = x * 1.6 + z * 1.2; z = z * 1.6 - x * 1.2; x = t; }
    return v / soma;
  };
}

/* manda para a placa de vídeo só o começo da lista que está em uso (n itens), não a lista inteira */
export const envia = (a, n) => { if (!n) return; a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; };
/* distância sem gerar lixo de memória: o Math.hypot do navegador é lento e cria listas a cada chamada */
export const dist2 = (x, y) => Math.sqrt(x * x + y * y), dist3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);

/* versão do desenvolvedor: só muda o index.html (data-dev). Tudo liberado e progresso guardado à parte. */
export const DEV = !!globalThis.document?.documentElement?.hasAttribute('data-dev'); const CAIXA = DEV ? 'terra2dev-' : 'terra2-';
/* localStorage pode faltar ou dar erro (aba privada, página embutida): o jogo segue sem salvar. */
export const memoria = {
  ler(chave, padrao) { try { return JSON.parse(localStorage[CAIXA + chave]) ?? padrao; } catch { return padrao; } },
  gravar(chave, valor) { try { localStorage[CAIXA + chave] = JSON.stringify(valor); } catch { /* sem salvar */ } },
};
export const tempoTexto = t => t == null || !isFinite(t) ? '--:--,---' : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')},${String(Math.floor(t * 1000 % 1000)).padStart(3, '0')}`;
