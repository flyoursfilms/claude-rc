// Camada de texto (HTML por cima da cena). Marcação: *destaque* · linha começando com "- " = leve · \n = quebra
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rico = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const seta = '<svg viewBox="0 0 44 24" width="44" height="24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h37M30 3l10 9-10 9"/></svg>';
const linhas = (s) => s.split('\n').map((l) => { const leve = l.startsWith('- '); return `<span class="l${leve ? ' leve' : ''}">${rico(leve ? l.slice(2) : l)}</span>`; }).join('');

export const titulo = (s, tam = 108) => `<h1 data-t="titulo" style="font-size:${tam}px">${linhas(s)}</h1>`;
export const corpo = (s) => s.split('\n\n').map((p) => `<p data-t="corpo">${rico(p).replace(/\n/g, '<br>')}</p>`).join('');
export const ref = (s) => `<p class="ref" data-t="ref">${esc(s)}</p>`;
export const cta = (s) => `<p class="cta" data-t="cta">${esc(s)}${seta}</p>`;
export const grego = (s, som) => `<p class="grego" data-t="titulo">${esc(s)}</p><p class="ref" data-t="ref">${esc(som)}</p>`;
// Bloco de texto. pos: topo | base · al: esq | centro
export const bloco = (html, { pos = 'topo', al = 'esq', y } = {}) => `<div class="bloco ${pos} ${al}"${y ? ` style="top:${y}px"` : ''}>${html}</div>`;
// Texto solto em coordenadas da página (rótulos presos a um objeto da cena)
export const rotulo = (x, y, forte, fraco = '') => `<div class="rotulo" style="left:${x}px;top:${y}px"><b data-t="rotulo">${esc(forte)}</b>${fraco ? `<span data-t="ref">${esc(fraco)}</span>` : ''}</div>`;
// Lista do informativo: cada item fica ao lado da sua janela. itens = [[título, texto, referência, y]]
export const lista = (itens, x = 300) => itens.map(([a, b, r, y]) => `<div class="item" style="left:${x}px;top:${y}px"><b data-t="rotulo">${rico(a)}</b><p data-t="corpo">${rico(b)}</p><span data-t="ref">${esc(r)}</span></div>`).join('');
// Texto pequeno numa coluna ao lado da janela (peças claras)
export const coluna = (x, y, larg, s) => `<p class="coluna" data-t="ref" style="left:${x}px;bottom:${1350 - y}px;width:${larg}px">${rico(s).replace(/\n/g, '<br>')}</p>`;
// Rodapé: marca de um lado; do outro, a brasa que acende a cada página (ou "Arrasta" na capa)
export const rodape = ({ i, n, arrasta, dir } = {}) => `<footer><span class="marca"><img src="marca/logo-ob.png"><img src="marca/logo-cr.png"></span>${n ? `<span class="prog">${arrasta ? `<b data-t="ref">Arrasta${seta}</b>` : ''}${[...Array(n)].map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span>` : dir ? `<b data-t="ref" class="dir">${esc(dir)}</b>` : ''}</footer>`;
