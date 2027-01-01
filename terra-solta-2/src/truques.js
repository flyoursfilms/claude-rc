/* Manobras: o que o piloto faz no ar e na roda de trás, quanto vale e quando conta. Só números: a pose quem desenha é o modelo.
   Uma manobra só vale se fechar antes do pouso e a moto pousar em pé. Nomes das posições como no glossário de motocross estilo livre. */
import { limitar, giroCurto } from './util.js';

/* lado: posição do direcional na hora do toque (esquerda/direita, trás/frente). entra = segundos até a pose fechar */
export const MANOBRAS = {
  semMaos: { nome: 'Sem as mãos', pontos: 100, entra: .2, grupo: 'normal', lado: [0, 0], texto: 'Solta o guidão e abre os braços.' },
  canCan: { nome: 'Can-can', pontos: 120, entra: .22, grupo: 'normal', lado: [-1, 0], texto: 'Uma perna cruza pela frente do banco para o outro lado.' },
  nacNac: { nome: 'Nac-nac', pontos: 130, entra: .22, grupo: 'normal', lado: [1, 0], texto: 'Uma perna passa por trás para o outro lado da moto.' },
  superman: { nome: 'Superman', pontos: 220, entra: .28, grupo: 'normal', lado: [0, 1], vira: 'indianAir', texto: 'Corpo esticado para trás, só as mãos na moto.' },
  lazyBoy: { nome: 'Lazy boy', pontos: 180, entra: .27, grupo: 'normal', lado: [0, -1], texto: 'Pernas sob o guidão, deitado para trás no banco.' },
  heelclicker: { nome: 'Heelclicker', pontos: 160, entra: .25, grupo: 'normal', lado: [-1, 1], texto: 'Pernas por fora dos braços, calcanhares batem na frente.' },
  barHop: { nome: 'Bar hop', pontos: 200, entra: .27, grupo: 'normal', lado: [1, 1], vira: 'shaolin', texto: 'Os dois pés passam por cima do guidão.' },
  nineOClock: { nome: 'Nine o’clock', pontos: 190, entra: .26, grupo: 'normal', lado: [-1, -1], vira: 'airplane', texto: 'As duas pernas juntas para o lado da moto.' },
  cordova: { nome: 'Cordova', pontos: 210, entra: .27, grupo: 'normal', lado: [1, -1], texto: 'Pés presos sob o guidão, costas arqueadas, olhando para trás.' },
  cliffhanger: { nome: 'Cliffhanger', pontos: 320, entra: .32, grupo: 'radical', lado: [0, 0], texto: 'Pés presos no guidão, em pé acima da moto, mãos para o alto.' },
  seatGrab: { nome: 'Seat grab', pontos: 300, entra: .32, grupo: 'radical', lado: [-1, 1], texto: 'Superman com uma mão no banco.' },
  hartAttack: { nome: 'Hart attack', pontos: 360, entra: .34, grupo: 'radical', lado: [1, 1], texto: 'Uma mão no banco e o corpo de ponta-cabeça.' },
  holyGrab: { nome: 'Holy grab', pontos: 400, entra: .32, grupo: 'radical', lado: [-1, -1], texto: 'Superman que solta a moto e pega de novo.' },
  kissOfDeath: { nome: 'Kiss of death', pontos: 420, entra: .36, grupo: 'radical', lado: [1, -1], texto: 'Corpo na vertical, capacete perto do para-lama da frente.' },
  mortal: { nome: 'Backflip', pontos: 500, giro: ['arf', 1], grupo: 'radical', lado: [0, -1], texto: 'Volta completa para trás. Segure para tentar a segunda.' },
  mortalFrente: { nome: 'Frontflip', pontos: 650, giro: ['arf', -1], grupo: 'radical', lado: [0, 1], texto: 'Volta completa para a frente. Pede salto bem alto.' },
  giroE: { nome: '360 para a esquerda', pontos: 450, giro: ['rumo', 1], grupo: 'radical', lado: [-1, 0], texto: 'Moto e piloto dão uma volta no ar.' },
  giroD: { nome: '360 para a direita', pontos: 450, giro: ['rumo', -1], grupo: 'radical', lado: [1, 0], texto: 'Moto e piloto dão uma volta no ar.' },
  /* crescem da manobra de base quando a pessoa segura mais tempo */
  indianAir: { nome: 'Indian air', pontos: 120, grupo: 'segura', texto: 'Segure o Superman: as pernas se cruzam.' },
  shaolin: { nome: 'Shaolin', pontos: 130, grupo: 'segura', texto: 'Segure o Bar hop: as pernas abrem.' },
  airplane: { nome: 'Airplane', pontos: 140, grupo: 'segura', texto: 'Segure o Nine o’clock: uma mão solta o guidão.' },
  /* sozinhas */
  whip: { nome: 'Whip', pontos: 90, grupo: 'sozinha', texto: 'Vire no ar: a moto deita de lado e volta antes do pouso.' },
  scrub: { nome: 'Scrub', pontos: 130, grupo: 'sozinha', texto: 'Vire para o lado na beira da rampa: você voa mais baixo, mais rápido e deitado.' },
  salto: { nome: 'Salto longo', pontos: 0, grupo: 'sozinha', texto: 'Passe de 12 metros de voo. Quanto mais longe, mais vale.' },
  empinada: { nome: 'Empinada', pontos: 0, grupo: 'chao', texto: 'Segure Empinar. Vale por metro na roda de trás.' },
  rl: { nome: 'RL', pontos: 0, grupo: 'chao', texto: 'Peso para a frente e freio: anda na roda da frente.' },
  derrapagem: { nome: 'Derrapagem', pontos: 0, grupo: 'chao', texto: 'Curva com a traseira solta, acelerando.' },
  empSemMaos: { nome: 'Empinada sem as mãos', pontos: 180, entra: .3, grupo: 'empinando', lado: [0, 0], pose: 'semMaos', texto: 'Empinando, toque em Manobra.' },
  empPe: { nome: 'Empinada em pé no banco', pontos: 240, entra: .45, grupo: 'empinando', lado: [0, 1], pose: 'emPe', texto: 'Empinando, Manobra com o direcional para a frente.' },
  empPerna: { nome: 'Empinada de perna cruzada', pontos: 200, entra: .35, grupo: 'empinando', lado: [-1, 0], pose: 'canCan', texto: 'Empinando, Manobra com o direcional para o lado.' },
};
for (const id in MANOBRAS) MANOBRAS[id].id = id;
const doGrupo = g => Object.values(MANOBRAS).filter(m => m.grupo === g), CONJ = { normal: doGrupo('normal'), radical: doGrupo('radical'), empinando: doGrupo('empinando') };
export const DIRETAS = CONJ.normal.map(m => m.id); // teclas 1 a 9
export const escolher = (grupo, x, y) => { const a = x > .42 ? 1 : x < -.42 ? -1 : 0, b = y > .42 ? 1 : y < -.42 ? -1 : 0, L = CONJ[grupo]; return (L.find(m => m.lado[0] === a && m.lado[1] === b) ?? L.find(m => m.lado[0] === a && !m.lado[1]) ?? L.find(m => m.lado[0] === -a && !m.lado[1] && grupo === 'empinando') ?? L[0]).id; };

const SAI = .2, FOLGA = .1, repete = n => [1, .7, .5, .35][n] ?? .25;
export class Truques {
  constructor(m) { this.m = m; this.total = 0; this.usos = {}; this.conta = {}; this.melhor = { nome: '', pontos: 0 }; this.avisos = []; this.zera(); m.truque = { pose: null, k: 0, evol: 0 }; }
  zera() { this.atual = null; this.prox = null; this.solta = false; this.tempo = 0; this.feitas = []; this.whip = 0; this.raspou = false; this.chao = []; this.desliza = null; }
  get ativo() { return !!this.atual || !!this.m.gira; }
  /* soma à prova e guarda a melhor; repetir a mesma manobra vale cada vez menos */
  valor(id, base) { const n = this.usos[id] = (this.usos[id] ?? 0) + 1; this.conta[id] = (this.conta[id] ?? 0) + 1; return base * repete(n - 1); }
  banca(nomes, pontos, extra = '') { pontos = Math.round(pontos / 5) * 5; if (pontos < 5) return; this.total += pontos; const nome = nomes.join(' + '); if (pontos > this.melhor.pontos) this.melhor = { nome, pontos }; this.avisos.push({ tipo: 'valeu', nome, pontos, extra, n: nomes.length }); }
  pede(id, segura) { const M = MANOBRAS[id], m = this.m; if (M.giro) { if (m.gira) return; if (!m.girar(...M.giro)) { this.avisos.push({ tipo: 'baixo', nome: M.nome }); return; } this.giroId = id; return; }
    if (this.atual) { if (this.atual.id !== id) { this.prox = id; this.solta = true; } return; } if (m.noAr && m.tempoChao() < M.entra + SAI + FOLGA) { if (m.assistencia >= 1) { this.avisos.push({ tipo: 'baixo', nome: M.nome }); return; } } this.atual = { id, pose: M.pose ?? id, k: 0, seg: 0, valeu: false, evol: 0 }; this.solta = !segura; }
  /* antes da física: recebe os comandos do piloto. e = { manobra, radical (toques), segura, seguraR, x, y, direta } */
  antes(e) {
    const m = this.m, emp = !m.noAr && !!m.roda1 && m.roda1.t > .25; if (m.caida) return;
    if (m.noAr) { if (e.direta) this.pede(e.direta, true); else if (e.manobra) this.pede(escolher('normal', e.x, e.y), true); else if (e.radical) this.pede(escolher('radical', e.x, e.y), true); } else if (emp && e.manobra) this.pede(escolher('empinando', e.x, e.y), true);
    this.seguraR = !!e.seguraR; if (m.cmd) m.cmd.segura = e.seguraR || e.direta || this.giroDireto ? 1 : 0; if (this.atual && !e.segura && !e.seguraR) this.solta = true;
  }
  depois(dt) {
    const m = this.m, A = this.atual, T = m.truque, ajuda = m.assistencia >= 1, emp = !m.noAr && !!m.roda1; if (m.caida) { if (this.feitas.length || this.chao.length || A?.valeu) this.avisos.push({ tipo: 'perdeu' }); this.zera(); m.gira = null; T.k = Math.max(0, T.k - dt * 4); return; }
    let pouso = null, chao = false; for (const ev of m.eventos) { if (ev.tipo === 'giro') { const id = this.giroId; this.feitas.push({ id, p: this.valor(id, MANOBRAS[id].pontos) }); this.avisos.push({ tipo: 'fez', nome: MANOBRAS[id].nome }); if (this.seguraR && MANOBRAS[id].giro[0] === 'arf') m.girar(...MANOBRAS[id].giro); } else if (ev.tipo === 'pouso') pouso = ev; else if (ev.tipo === 'empinada' || ev.tipo === 'rl') chao = ev; else if (ev.tipo === 'salto') { this.feitas = []; this.whip = 0; } else if (ev.tipo === 'scrub') this.raspou = true; }
    if (A) { const M = MANOBRAS[A.id], noChao = M.grupo === 'empinando'; if (ajuda && !noChao && m.noAr && m.tempoChao() < SAI + FOLGA) this.solta = true; if (noChao && !emp) this.solta = true;
      A.k = limitar(A.k + (this.solta && (A.valeu || A.k < .6 || !ajuda) ? -dt / SAI : dt / M.entra), 0, 1); if (A.k >= .96) { A.seg += dt; if (!A.valeu && A.seg > .04) { A.valeu = true; (noChao ? this.chao : this.feitas).push(A.item = { id: A.id, p: this.valor(A.id, M.pontos) }); this.avisos.push({ tipo: 'fez', nome: M.nome }); } if (A.valeu && A.seg < 1.5) A.item.p += dt * M.pontos * .6 * repete(this.usos[A.id] - 1); if (M.vira && A.seg > .45 && !A.evoluiu) { A.evoluiu = true; const V = MANOBRAS[M.vira]; this.feitas.push({ id: M.vira, p: this.valor(M.vira, V.pontos) }); this.avisos.push({ tipo: 'fez', nome: V.nome }); } }
      if (A.evoluiu) A.evol = Math.min(1, A.evol + dt / .16); T.pose = A.pose; T.k = A.k; T.evol = A.evol;
      if (this.solta && A.k <= 0) { this.atual = null; T.pose = null; T.k = T.evol = 0; if (this.prox && m.noAr) { const p = this.prox; this.prox = null; this.pede(p, true); } else this.prox = null; } } else { T.k = 0; T.pose = null; }
    if (m.noAr && !m.gira) { const w = Math.abs(giroCurto(m.rumo - Math.atan2(-m.vz, m.vx))); if (m.v > 5) this.whip = Math.max(this.whip, w); }
    if (pouso) { if (this.atual && this.atual.k > .5 && MANOBRAS[this.atual.id].grupo !== 'empinando' && pouso.voo > .3) { m.cair('pousou fora da moto'); return this.depois(0); } this.fecha(pouso); }
    if (chao) { const d = chao.dist, id = chao.tipo; if (d > (id === 'rl' ? 3 : 9)) { let p = this.valor(id, Math.min(450, d * (id === 'rl' ? 14 : 4))); const n = [MANOBRAS[id].nome + ' de ' + Math.round(d) + ' m']; for (const x of this.chao) { p += x.p; n.push(MANOBRAS[x.id].nome.replace('Empinada ', '')); } this.banca(n, p * (1 + .5 * this.chao.length)); } this.chao = []; } else if (!emp && !this.atual) this.chao = [];
    /* traseira solta na curva, com o motor empurrando */
    if (!m.noAr && m.v > 7 && !m.p.quadri) { const vl = Math.abs(m.vx * Math.sin(m.rumo) + m.vz * Math.cos(m.rumo)) / Math.max(4, m.v); if (vl > .2 && m.gas > .35) (this.desliza ??= { t: 0, d: 0, f: 0 }).t += dt, this.desliza.d += m.v * dt, this.desliza.f = 0; else if (this.desliza && (this.desliza.f += dt) > .25) { const s = this.desliza; this.desliza = null; if (s.t > .7) this.banca([`Derrapagem de ${Math.round(s.d)} m`], this.valor('derrapagem', Math.min(300, s.d * 7))); } } else if (m.v < 5) this.desliza = null;
  }
  /* pousou em pé: junta tudo o que foi feito no salto */
  fecha(ev) {
    const L = this.feitas; this.feitas = []; const nomes = [], ids = new Set(); let p = 0; for (const f of L) { p += f.p; if (MANOBRAS[f.id].grupo !== 'segura') ids.add(f.id); } const vezes = {}; for (const f of L) vezes[f.id] = (vezes[f.id] ?? 0) + 1; for (const id in vezes) nomes.push(MANOBRAS[id].nome + (vezes[id] === 2 ? ' duplo' : vezes[id] > 2 ? ` ×${vezes[id]}` : ''));
    if (this.whip > .36 && ev.voo > .5 && Math.abs(ev.erroR) < .5) { nomes.push('Whip'); ids.add('whip'); p += this.valor('whip', 90 + 160 * limitar(this.whip - .36, 0, .6)); } this.whip = 0;
    if (this.raspou && ev.voo > .4) { nomes.push('Scrub'); ids.add('scrub'); p += this.valor('scrub', 130); } this.raspou = false;
    if (ev.dist > 12 && ev.voo > .6) { p += this.valor('salto', Math.min(160, (ev.dist - 8) * 4)) * (nomes.length ? 1 : .8); if (!nomes.length) nomes.push(`Salto de ${Math.round(ev.dist)} m`); } if (!nomes.length) return;
    const combo = Math.min(4, 1 + .5 * Math.max(0, ids.size - 1)), limpo = ids.size && ev.roda === 'as duas' && Math.abs(ev.erroA) < .16 && Math.abs(ev.erroR) < .2; this.banca(nomes, p * combo * (limpo ? 1.15 : 1), [combo > 1 ? `combo ×${String(combo).replace('.', ',')}` : '', limpo ? 'pouso limpo' : ''].filter(Boolean).join(', '));
  }
}
