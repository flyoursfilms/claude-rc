/* Motor: tela, níveis de qualidade, resolução que se ajusta sozinha e a ordem de desenho de cada quadro. */
import * as T from '../lib/three.js';
import { Imagem, Reflexo } from './imagem.js';
import { texturaRuido } from './ceu.js';

export const NIVEIS = [
  { nome: 'Leve', pixels: .75e6, razao: 1, msaa: 0, sombra: 1024, alcance: 55, ao: 5, volume: 6, borrao: 1, reflexo: .25, detalhe: .62, capim: .35, vegetacao: .5, textura: 512, varia: 0, particulas: .45 },
  { nome: 'Médio', pixels: 1.25e6, razao: 1.5, msaa: 2, sombra: 1536, alcance: 75, ao: 7, volume: 10, borrao: 2, reflexo: .35, detalhe: .82, capim: .65, vegetacao: .8, textura: 1024, varia: 1, particulas: .7 },
  { nome: 'Alto', pixels: 2.3e6, razao: 1.75, msaa: 4, sombra: 2048, alcance: 95, ao: 10, volume: 18, borrao: 6, reflexo: .5, detalhe: 1, capim: 1, vegetacao: 1, textura: 1024, varia: 1, particulas: 1 },
  { nome: 'Ultra', pixels: 5e6, razao: 2, msaa: 4, sombra: 3072, alcance: 130, ao: 16, volume: 28, borrao: 6, reflexo: .75, detalhe: 1.35, capim: 1.5, vegetacao: 1.25, textura: 1024, varia: 1, particulas: 1.3 },
];
export class Motor {
  constructor(tela, nivel = 2) {
    const g = this.renderer = new T.WebGLRenderer({ canvas: tela, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }); g.info.autoReset = false; g.toneMapping = T.NoToneMapping; g.outputColorSpace = T.LinearSRGBColorSpace; g.shadowMap.enabled = true; g.shadowMap.type = T.PCFShadowMap; g.setClearColor(0, 1);
    this.tela = tela; this.cena = new T.Scene(); this.camera = new T.PerspectiveCamera(62, 1, .12, 4200); this.camera.layers.enable(1); this.escalaDin = 1; this.corteVisao = this.corteOclusao = this.usarLod = true; this.detalheExtra = 1;
    this.comum = { uRuido: { value: texturaRuido() }, uTempo: { value: 0 }, uReflexo: { value: null }, uTemReflexo: { value: 0 }, uTela: { value: new T.Vector2(1, 1) }, uVento: { value: new T.Vector2(1, .3) }, uNoite: { value: 0 }, uRebote: { value: new T.Color(0, 0, 0) } };
    this.imagem = new Imagem(this, this.comum); this.reflexo = new Reflexo(this); this.planoAgua = null; this.antes = []; this.nivel = -1; this.mudarNivel(nivel); this.tempos = [];
  }
  get n() { return NIVEIS[this.nivel]; }
  mudarNivel(i) { i = Math.max(0, Math.min(3, i)); this.nivel = i; const n = this.n; this.detalhe = n.detalhe; this.imagem.configurar(n); if (this.sol) this.sombra(this.sol); this.ajustar(true); this.aoMudar?.(n); }
  sombra(sol) { this.sol = sol; this.imagem.sol = sol; const s = sol.shadow, n = this.n; s.camera.far = n.alcance; s.camera.layers.enable(1); s.camera.layers.enable(4); s.radius = 2.2; s.bias = -.0006; s.normalBias = .045; if (s.mapSize.x !== n.sombra) { s.mapSize.set(n.sombra, n.sombra); s.map?.dispose(); s.map = null; } }
  /* o que cada cascata da sombra enxerga neste quadro: o que está fora dela não é desenhado nela */
  cascatas(camera) { const l = this.sol, f = this.farol; if (!l) return []; l.updateMatrixWorld(); l.shadow.updateMatrices(l, camera); const F = [l.shadow.getFrustum(0), l.shadow.getFrustum(1)]; if (f?.castShadow) F.push(f.shadow.getFrustum()); return F; }
  /* 0 e 1 = sol de perto e de longe, 2 = farol de quem joga */
  qualCascata(cam) { const s = this.sol?.shadow; return this.farol && cam === this.farol.shadow.camera ? 2 : s && cam === s.getCamera(1) ? 1 : 0; }
  ajustar(forca) {
    const w = this.larguraFixa ?? innerWidth, h = this.alturaFixa ?? innerHeight, n = this.n, r = Math.min(this.razaoFixa ?? devicePixelRatio ?? 1, n.razao, Math.sqrt(n.pixels / (w * h))) * this.escalaDin, W = Math.max(2, Math.round(w * r)), H = Math.max(2, Math.round(h * r)); if (!forca && this.W === W && this.H === H) return; this.W = W; this.H = H; this.renderer.setPixelRatio(1); this.renderer.setSize(W, H, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.imagem.tamanho(W, H, n); this.reflexo.tamanho(Math.max(64, Math.round(W * n.reflexo)), Math.max(64, Math.round(H * n.reflexo))); this.comum.uTela.value.set(W, H); this.comum.uReflexo.value = this.reflexo.alvo.texture;
  }
  /* resolução dinâmica: se o aparelho não acompanha, reduz os pixels antes de o jogo engasgar */
  /* olha os últimos quadros: baixa a resolução aos poucos, cai de nível de uma vez se estiver sofrendo, tenta recuperar quando sobra folga.
     paz = ms a ignorar logo depois de abrir uma pista (efeitos ainda compilando); trinta = aparelho preso em 30 quadros (economia de energia): não adianta piorar a imagem */
  vigiar(ms) {
    if (this.fixo) return; if (this.paz > 0) { this.paz -= ms; this.tempos.length = 0; return; }
    const t = this.tempos; t.push(ms); if (t.length < 50 && !(t.length >= 24 && t.reduce((a, b) => a + b) > 1300)) return; t.sort((a, b) => a - b); const m = t[Math.floor(t.length * .7)], k = this.trinta ? 2 : 1; t.length = 0; let e = this.escalaDin; this.teto ??= 1;
    this.iguais = m > 31 && m < 36 && Math.abs(m - (this.mAntes ?? 0)) < 1.2 ? (this.iguais ?? 0) + 1 : 0; this.mAntes = m; if (!this.trinta && this.iguais >= 3) { this.trinta = true; this.teto = 1; this.escalaDin = 1; this.ajustar(); return; }
    const cair = d => { this.escalaDin = d; this.folga = 0; this.teto = 1; this.mudarNivel(this.nivel - 1); this.aoCair?.(this.n); }, pode = this.nivel > 0 && !this.nivelManual;
    if (m > (k > 1 ? 58 : 42) && pode) return cair(.85);
    if (m > 21 * k) { if (this.subiu) this.teto = e / 1.08; this.folga = 0; e = Math.max(.55, e * (m > 32 * k ? .8 : .9)); } else if (e < this.teto) { this.folga = (this.folga ?? 0) + (m < 14 * k ? 3 : m < 18 * k ? 1 : 0); if (this.folga >= 6) { this.folga = 0; e = Math.min(this.teto, e * 1.08); } }
    this.subiu = e > this.escalaDin; if (Math.abs(e - this.escalaDin) > .005) { this.escalaDin = e; this.ajustar(); } else if (m > 26 * k && e <= .56 && pode) cair(.8);
  }
  desenhar(dt) {
    const g = this.renderer, c = this.camera; g.info.reset(); c.updateMatrixWorld(); for (const f of this.antes) f(dt, c);
    const temPlano = this.planoAgua !== null && this.reflexoLigado !== false && this.reflexoVisivel !== false; this.comum.uTemReflexo.value = 0; if (temPlano && this.sol?.shadow.map) { const u = this.comum.uReflexo, alvo = u.value; u.value = this.comum.uRuido.value; const ok = this.reflexo.desenhar(this.cena, c, this.planoAgua); u.value = alvo; this.comum.uTemReflexo.value = ok ? 1 : 0; } // o espelho não pode ler a si mesmo
    this.imagem.desenhar(this.cena, c, dt); this.medida = { chamadas: g.info.render.calls, triangulos: g.info.render.triangles, texturas: g.info.memory.textures, geometrias: g.info.memory.geometries };
  }
}
