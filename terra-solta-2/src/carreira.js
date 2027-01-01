/* Carreira: fases, veículos e pistas que se abrem, moedas, ranking e o que cada pessoa tem. Só regras e números, sem desenho.
   Três contas separadas: estrelas abrem fases, moedas compram, pontos dizem o lugar no ranking. Moeda é só do jogo: não existe compra com dinheiro. */
import { MOTOS, motoPorId } from './motos.js';
import { PISTAS, pistaPorId } from './pistas.js';
import { ITENS, itemPorId, PADRAO } from './itens.js';
import { DEV, limitar, memoria } from './util.js';

/* veículos entram na fase pela potência; cada fase abre duas pistas (a última, uma) */
export const FASES = [
  { nome: 'Primeiras marchas', ate: 16, pistas: ['sequoias', 'vale', 'natal', 'barro'], estrelas: 0, texto: 'Até 16 cv. Aprenda a guiar e a saltar.' },
  { nome: 'Trilheiros', ate: 30, pistas: ['pinhal', 'rio', 'dunas'], estrelas: 4, texto: 'De 17 a 30 cv. Areia funda e barro de rio.' },
  { nome: 'Estrada de terra', ate: 52, pistas: ['mata', 'encosta'], estrelas: 9, texto: 'De 31 a 52 cv. Chuva, poças e a beira do vale.' },
  { nome: 'Motocross', ate: 75, pistas: ['arena', 'cachoeira'], estrelas: 15, texto: 'De 53 a 75 cv. Motos de competição e estádio à noite.' },
  { nome: 'Grandes trilhas', ate: 112, pistas: ['pedreira', 'deserto'], estrelas: 20, texto: 'De 76 a 112 cv. Saltos longos e paredões.' },
  { nome: 'Força máxima', ate: 1e3, pistas: ['monte'], estrelas: 26, texto: 'Acima de 112 cv. Muito motor e pouco caminho.' },
];
export const faseDaMoto = m => FASES.findIndex(f => m.cv <= f.ate), faseDaPista = id => FASES.findIndex(f => f.pistas.includes(id));
/* preço nasce da potência, da relação potência e peso e da fase */
export const GRATIS = 'honda-pop-110i', preco = m => m.id === GRATIS ? 0 : Math.round((90 * m.cv + 3000 * m.cv / m.peso + 900 * faseDaMoto(m)) / 50) * 50;
export const PATENTES = [[0, 'Novato'], [60, 'Amador'], [150, 'Clube'], [280, 'Regional'], [450, 'Pro'], [700, 'Elite'], [1000, 'Lenda']], patente = p => { let i = 0; while (i < PATENTES.length - 1 && p >= PATENTES[i + 1][0]) i++; return { nome: PATENTES[i][1], de: PATENTES[i][0], ate: PATENTES[i + 1]?.[0] ?? null, seguinte: PATENTES[i + 1]?.[1] ?? null }; };
/* pódio soma como nos campeonatos de motocross (25, 22 e 20); do quarto em diante não soma e ainda perde */
const PODIO = { facil: [13, 11, 10], medio: [25, 22, 20], duro: [32, 28, 25] }; export const pontosRanking = (pos, rival = 'medio') => pos <= 3 ? (PODIO[rival] ?? PODIO.medio)[pos - 1] : -Math.min(12, 2 * pos - 4);
const PREMIO = [600, 500, 430, 300, 300, 300]; export const premio = (pos, pista) => Math.round((PREMIO[pos - 1] ?? 220) * (1 + .25 * faseDaPista(pista)) / 10) * 10;
/* pontuação da prova: lugar mais manobras */
export const PLACAR = [1000, 800, 600], placar = pos => PLACAR[pos - 1] ?? 0;
/* meta de manobras de cada pista para a terceira estrela: nas trilhas quase não há salto */
export const META = { sequoias: 1400, vale: 2200, natal: 1400, barro: 1000, pinhal: 500, rio: 600, dunas: 1400, mata: 1400, encosta: 600, arena: 2000, cachoeira: 600, pedreira: 2400, deserto: 2400, monte: 700 };
const RIVAIS = [['Zé Poeira', 940], ['Nina Barros', 815], ['Caco Lima', 690], ['Duda Reis', 560], ['Téo Prado', 455], ['Bia Couto', 360], ['Rui Falcão', 270], ['Lia Moraes', 190], ['Juca Torres', 120], ['Íris Ramos', 65], ['Davi Serra', 25]]; export const NOMES = RIVAIS.map(r => r[0]);

const novo = () => ({ v: 1, rev: 0, moedas: 600, pontos: 0, melhorLugar: 12, motos: [GRATIS], estrelas: {}, itens: [...new Set(Object.values(PADRAO).filter(Boolean))], usa: { ...PADRAO }, objetos: {}, visual: {}, numero: 7, provas: 0, vitorias: 0, podios: 0, rivais: Object.fromEntries(RIVAIS), recordes: {}, manobras: {}, fasesVistas: 1 });
const num = (v, a, b, p) => Number.isFinite(+v) ? limitar(+v, a, b) : p, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
/* o que veio guardado pode ser de outra versão do jogo ou estar incompleto: aproveita o que faz sentido */
export function conferir(g) {
  const e = novo(); if (!g || g.v !== 1) return e; e.rev = num(g.rev, 0, 1e9, 0); e.moedas = Math.round(num(g.moedas, 0, 9999999, e.moedas)); e.pontos = Math.round(num(g.pontos, 0, 99999, 0)); e.melhorLugar = Math.round(num(g.melhorLugar, 1, 12, 12)); e.numero = Math.round(num(g.numero, 1, 99, 7));
  for (const k of ['provas', 'vitorias', 'podios']) e[k] = Math.round(num(g[k], 0, 1e6, 0)); e.motos = [GRATIS, ...new Set((Array.isArray(g.motos) ? g.motos : []).filter(id => id !== GRATIS && MOTOS.some(m => m.id === id)))]; e.itens = [...new Set([...e.itens, ...(Array.isArray(g.itens) ? g.itens : []).filter(id => itemPorId(id))])];
  for (const p of PISTAS) { const s = num(obj(g.estrelas)[p.id], 0, 7, 0) | 0; if (s) e.estrelas[p.id] = s; const r = num(obj(g.recordes)[p.id], 0, 1e7, 0); if (r) e.recordes[p.id] = r; } for (const k in PADRAO) { const i = itemPorId(obj(g.usa)[k]); if (i && i.vaga === k && e.itens.includes(i.id)) e.usa[k] = i.id; }
  for (const k in obj(g.objetos)) { const i = itemPorId(g.objetos[k]); if (i?.vaga === k && e.itens.includes(i.id)) e.objetos[k] = i.id; } for (const id in obj(g.visual)) if (MOTOS.some(m => m.id === id)) { const v = {}; for (const k in obj(g.visual[id])) { const i = itemPorId(g.visual[id][k]); if (i?.vaga === k && e.itens.includes(i.id)) v[k] = i.id; } e.visual[id] = v; }
  for (const n in e.rivais) e.rivais[n] = Math.round(num(obj(g.rivais)[n], 0, 99999, e.rivais[n])); for (const k in obj(g.manobras)) { const v = num(g.manobras[k], 0, 1e7, 0); if (v && /^[a-zA-Z]{2,24}$/.test(k)) e.manobras[k] = v; } e.fasesVistas = Math.round(num(g.fasesVistas, 1, FASES.length, 1)); return e;
}

/* desenvolvedor: fases, motos, pistas e peças todas abertas, com moedas cheias a cada abertura; prêmio e ranking seguem valendo */
const abrirTudo = e => { e.moedas = 9999999; e.motos = [GRATIS, ...MOTOS.map(m => m.id).filter(id => id !== GRATIS)]; e.itens = [...new Set([...e.itens, ...ITENS.map(i => i.id)])]; for (const p of PISTAS) e.estrelas[p.id] = 7; e.fasesVistas = FASES.length; return e; };

export class Carreira {
  constructor() { this.e = conferir(memoria.ler('carreira', null)); if (DEV) abrirTudo(this.e); this.aoMudar = null; this.livre = false; }
  guarda() { this.e.rev++; memoria.gravar('carreira', this.e); this.aoMudar?.(this.e); }
  zerar() { const r = this.e.rev; this.e = DEV ? abrirTudo(novo()) : novo(); this.e.rev = r; this.guarda(); }
  get totalEstrelas() { let n = 0; for (const k in this.e.estrelas) for (let b = 0; b < 3; b++) n += this.e.estrelas[k] >> b & 1; return n; }
  get fase() { let i = 0; const n = this.totalEstrelas; while (i < FASES.length - 1 && n >= FASES[i + 1].estrelas) i++; return i; }
  faseAberta(i) { return this.livre || i <= this.fase; }
  temMoto(id) { return this.livre || this.e.motos.includes(id); } temPista(id) { return this.faseAberta(faseDaPista(id)); }
  /* estado de um veículo: seu, a venda, sem saldo ou trancado pela fase */
  moto(m) { const f = faseDaMoto(m), p = preco(m); if (this.temMoto(m.id)) return { estado: 'seu', fase: f, preco: p }; if (!this.faseAberta(f)) return { estado: 'trancado', fase: f, preco: p, falta: FASES[f].estrelas - this.totalEstrelas }; return { estado: this.e.moedas >= p ? 'venda' : 'sem', fase: f, preco: p, falta: p - this.e.moedas }; }
  comprarMoto(id) { const m = motoPorId(id), s = this.moto(m); if (s.estado !== 'venda') return false; this.e.moedas -= s.preco; this.e.motos.push(id); this.guarda(); return true; }
  item(i) { const e = this.e, tem = e.itens.includes(i.id); if (tem) return { estado: this.usando(i) ? 'usando' : 'seu', preco: i.preco }; if ((i.fase ?? 0) > this.fase) return { estado: 'trancado', preco: i.preco, fase: i.fase, falta: FASES[i.fase].estrelas - this.totalEstrelas }; return { estado: e.moedas >= i.preco ? 'venda' : 'sem', preco: i.preco, falta: i.preco - e.moedas }; }
  usando(i, moto = this.motoAtual) { const e = this.e; return i.grupo === 'veiculo' ? (e.visual[moto]?.[i.vaga] ?? null) === i.id : i.grupo === 'objeto' ? e.objetos[i.vaga] === i.id : e.usa[i.vaga] === i.id; }
  comprar(i) { const s = this.item(i); if (s.estado !== 'venda') return false; this.e.moedas -= i.preco; this.e.itens.push(i.id); this.usar(i); return true; }
  /* vestir; objeto e visual da moto também podem ser tirados */
  usar(i, moto = this.motoAtual) { const e = this.e; if (!e.itens.includes(i.id)) return; const ja = this.usando(i, moto); if (i.grupo === 'veiculo') { const v = e.visual[moto] ??= {}; if (ja) delete v[i.vaga]; else v[i.vaga] = i.id; } else if (i.grupo === 'objeto') { if (ja) delete e.objetos[i.vaga]; else e.objetos[i.vaga] = i.id; } else e.usa[i.vaga] = i.id; this.guarda(); }
  /* roupa completa do piloto; prova = item que a pessoa está só experimentando */
  traje(prova) { const e = this.e, u = { ...e.usa }, o = { ...e.objetos }; if (prova) { if (prova.grupo === 'objeto') o[prova.vaga] = prova.id; else if (prova.grupo === 'piloto') u[prova.vaga] = prova.id; } return { usa: Object.fromEntries(Object.entries(u).map(([k, id]) => [k, itemPorId(id)])), objetos: Object.values(o).map(itemPorId), numero: e.numero }; }
  visualDe(moto, prova) { const v = { ...(this.e.visual[moto] ?? {}) }; if (prova?.grupo === 'veiculo') v[prova.vaga] = prova.id; return Object.fromEntries(Object.entries(v).map(([k, id]) => [k, itemPorId(id)])); }

  get tabela() { const L = Object.entries(this.e.rivais).map(([nome, pontos]) => ({ nome, pontos })); L.push({ nome: 'Você', pontos: this.e.pontos, eu: true }); return L.sort((a, b) => b.pontos - a.pontos || (a.eu ? -1 : b.eu ? 1 : 0)); }
  get lugar() { return this.tabela.findIndex(x => x.eu) + 1; }
  /* fim de prova. r = { modo, pista, pos, rival, ordem: nomes na ordem de chegada, manobras, conta, quedas } */
  fechar(r) {
    const e = this.e, sai = { pos: r.pos, manobras: r.manobras, lugarPontos: 0, total: 0, moedas: [], ranking: 0, estrelas: 0, novas: 0, fase: null, patente: null, recorde: false, conta: !this.livre }; sai.lugarPontos = r.modo === 'corrida' ? placar(r.pos) : 0; sai.total = sai.lugarPontos + r.manobras; if (this.livre) return sai;
    const faseA = this.fase, patA = patente(e.pontos).nome, lugarA = this.lugar; for (const k in r.conta ?? {}) e.manobras[k] = (e.manobras[k] ?? 0) + r.conta[k]; if (sai.total > (e.recordes[r.pista] ?? 0)) { sai.recorde = !!e.recordes[r.pista]; e.recordes[r.pista] = sai.total; }
    if (r.modo === 'corrida') {
      e.provas++; if (r.pos === 1) e.vitorias++; if (r.pos <= 3) e.podios++; sai.moedas.push([`${r.pos}º lugar`, premio(r.pos, r.pista)]); if (!r.quedas) sai.moedas.push(['Sem cair', 60]);
      const antes = e.pontos; e.pontos = Math.max(0, e.pontos + pontosRanking(r.pos, r.rival)); sai.ranking = e.pontos - antes; sai.pediu = pontosRanking(r.pos, r.rival);
      for (const [i, n] of (r.ordem ?? []).entries()) if (n in e.rivais) e.rivais[n] = Math.max(0, e.rivais[n] + pontosRanking(i + 1));
      const velha = e.estrelas[r.pista] ?? 0, ganhou = 1 | (r.pos <= 3 ? 2 : 0) | (r.manobras >= META[r.pista] ? 4 : 0); e.estrelas[r.pista] = velha | ganhou; sai.estrelas = velha | ganhou; sai.novas = ganhou & ~velha;
    } else if (r.modo === 'relogio') sai.moedas.push(['Prova completa', 100]);
    const m = Math.min(400, Math.round(r.manobras / 50) * 5); if (m) sai.moedas.push(['Manobras', m]); if (this.fase > faseA) { sai.fase = this.fase; sai.moedas.push([`Fase ${this.fase + 1} aberta`, 500]); }
    sai.ganho = sai.moedas.reduce((a, x) => a + x[1], 0); e.moedas += sai.ganho; const pat = patente(e.pontos).nome; sai.patente = pat !== patA ? { nome: pat, subiu: sai.ranking > 0 } : null; sai.lugar = this.lugar; sai.lugarAntes = lugarA; e.melhorLugar = Math.min(e.melhorLugar, sai.lugar); this.guarda(); return sai;
  }
}
export const moedas = n => n.toLocaleString('pt-BR');
