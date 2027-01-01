/* Motor: tela, níveis de qualidade, resolução que se ajusta sozinha e a ordem de desenho de cada quadro. */
import * as T from '../lib/three.js';
import { Imagem, Reflexo } from './imagem.js';
import { texturaRuido } from './ceu.js';

export const NIVEIS = [
  { nome: 'Leve', pixels: .75e6, razao: 1, msaa: 0, sombra: 1024, alcance: 55, ao: 5, volume: 6, borrao: 1, reflexo: .25, detalhe: .62, capim: .35, vegetacao: .5, textura: 512, varia: 0, particulas: .45, compacto: 1 },
  { nome: 'Médio', pixels: 1.25e6, razao: 1.5, msaa: 2, sombra: 1536, alcance: 75, ao: 7, volume: 10, borrao: 2, reflexo: .35, detalhe: .82, capim: .65, vegetacao: .8, textura: 1024, varia: 1, particulas: .7, compacto: 1 },
  { nome: 'Alto', pixels: 2.3e6, razao: 1.75, msaa: 4, sombra: 2048, alcance: 95, ao: 10, volume: 18, borrao: 6, reflexo: .5, detalhe: 1, capim: 1, vegetacao: 1, textura: 1024, varia: 1, particulas: 1 },
  { nome: 'Ultra', pixels: 5e6, razao: 2, msaa: 4, sombra: 3072, alcance: 130, ao: 16, volume: 28, borrao: 6, reflexo: .75, detalhe: 1.35, capim: 1.5, vegetacao: 1.25, textura: 1024, varia: 1, particulas: 1.3 },
];
/* degraus de nitidez: a cena é desenhada num pedaço menor da mesma imagem, então mudar de degrau não recria nada e não engasga */
export const ESCALAS = [1, .875, .75, .625, .5];
export class Motor {
  constructor(tela, nivel = 2) {
    const g = this.renderer = new T.WebGLRenderer({ canvas: tela, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }); g.info.autoReset = false; g.toneMapping = T.NoToneMapping; g.outputColorSpace = T.LinearSRGBColorSpace; g.shadowMap.enabled = true; g.shadowMap.type = T.PCFShadowMap; g.setClearColor(0, 1);
    this.tela = tela; this.cena = new T.Scene(); this.camera = new T.PerspectiveCamera(62, 1, .12, 4200); this.camera.layers.enable(1); this.e = 1; this.fru = []; this.corteVisao = this.corteOclusao = this.usarLod = true; this.detalheExtra = 1;
    this.comum = { uRuido: { value: texturaRuido() }, uTempo: { value: 0 }, uReflexo: { value: null }, uTemReflexo: { value: 0 }, uTela: { value: new T.Vector2(1, 1) }, uVento: { value: new T.Vector2(1, .3) }, uNoite: { value: 0 }, uRebote: { value: new T.Color(0, 0, 0) } };
    this.imagem = new Imagem(this, this.comum); this.reflexo = new Reflexo(this); this.planoAgua = null; this.antes = []; this.nivel = -1; this.mudarNivel(nivel); this.tempos = [];
  }
  get n() { return NIVEIS[this.nivel]; }
  mudarNivel(i) { i = Math.max(0, Math.min(3, i)); this.nivel = i; const n = this.n; this.detalhe = n.detalhe; this.imagem.configurar(n); if (this.sol) this.sombra(this.sol); this.ajustar(true); this.aoMudar?.(n); }
  sombra(sol) { this.sol = sol; this.imagem.sol = sol; const s = sol.shadow, n = this.n; s.camera.far = n.alcance; s.camera.layers.enable(1); s.camera.layers.enable(4); s.radius = 2.2; s.bias = -.0006; s.normalBias = .045; if (s.mapSize.x !== n.sombra) { s.mapSize.set(n.sombra, n.sombra); s.map?.dispose(); s.map = null; } }
  /* o que cada cascata da sombra enxerga neste quadro: o que está fora dela não é desenhado nela */
  cascatas(camera) { const l = this.sol, f = this.farol; if (!l) return []; l.updateMatrixWorld(); l.shadow.updateMatrices(l, camera); const F = this.fru; F.length = 0; F.push(l.shadow.getFrustum(0), l.shadow.getFrustum(1)); if (f?.castShadow) F.push(f.shadow.getFrustum()); return F; }
  /* 0 e 1 = sol de perto e de longe, 2 = farol de quem joga */
  qualCascata(cam) { const s = this.sol?.shadow; return this.farol && cam === this.farol.shadow.camera ? 2 : s && cam === s.getCamera(1) ? 1 : 0; }
  ajustar(forca) {
    const w = this.larguraFixa ?? innerWidth, h = this.alturaFixa ?? innerHeight; if (!forca && this.wT === w && this.hT === h && this.rT === (this.razaoFixa ?? devicePixelRatio)) return; this.wT = w; this.hT = h; this.rT = this.razaoFixa ?? devicePixelRatio; const n = this.n, r = Math.min(this.razaoFixa ?? devicePixelRatio ?? 1, n.razao, Math.sqrt(n.pixels / (w * h))), par = v => Math.max(16, Math.round(v * r / 16) * 16), W = par(w), H = par(h); /* múltiplos de 16: todo degrau cai em pixel inteiro */
    if (!forca && this.W === W && this.H === H) return; this.W = W; this.H = H; this.renderer.setPixelRatio(1); if (this.tela.width !== W || this.tela.height !== H) this.renderer.setSize(W, H, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.imagem.tamanho(W, H, n); this.reflexo.tamanho(Math.max(64, Math.round(W * n.reflexo)), Math.max(64, Math.round(H * n.reflexo))); this.comum.uReflexo.value = this.reflexo.alvo.texture; this.escala(this.e);
  }
  escala(e) { this.e = e; this.imagem.escala(e); this.comum.uTela.value.set(this.W * e, this.H * e); }
  /* olha os últimos quadros: baixa a nitidez um degrau de cada vez, cai de nível só se nem assim acompanhar, tenta recuperar quando sobra folga.
     paz = ms a ignorar logo depois de abrir uma pista; trinta = aparelho preso em 30 quadros (economia de energia): não adianta piorar a imagem */
  vigiar(ms) {
    if (this.fixo) return; if (this.paz > 0) { this.paz -= ms; this.tempos.length = 0; return; }
    const t = this.tempos; t.push(ms); this.soma = (t.length > 1 ? this.soma : 0) + ms; if (t.length < 50 && !(t.length >= 24 && this.soma > 1300)) return; t.sort((a, b) => a - b); const m = t[Math.floor(t.length * .7)], k = this.trinta ? 2 : 1; t.length = 0;
    this.iguais = !(this.custo > 20) /* o ensaio mostrou que ele aguenta mais que 30 */ && m > 31 && m < 36 && Math.abs(m - (this.mAntes ?? 0)) < 1.2 ? (this.iguais ?? 0) + 1 : 0; this.mAntes = m; if (!this.trinta && this.iguais >= 3) { this.trinta = true; this.teto = 0; this.folga = 0; this.escala(1); return; }
    const pode = this.nivel > 0 && !this.nivelManual, fim = pode ? 3 : 4; let i = ESCALAS.indexOf(this.e); this.teto ??= 0; const antes = i;
    if (m > 21 * k) { if (this.subiu === i) this.teto = i + 1; /* já tentou este degrau e não segurou: não tenta de novo */ this.folga = 0; if (pode && !this.iguais /* ritmo cravado em 30: pode ser economia de bateria, espera confirmar */ && (i >= fim || (m > 42 * k && i >= 2))) { this.teto = 0; this.e = .875; this.mudarNivel(this.nivel - 1); this.aoCair?.(this.n); return; } i = Math.min(fim, i + (m > 32 * k ? 2 : 1)); }
    else if (i > this.teto) { this.folga = (this.folga ?? 0) + (m < 14 * k ? 3 : m < 18 * k ? 1 : 0); if (this.folga >= 8) { this.folga = 0; this.subiu = --i; } }
    if (i !== antes) this.escala(ESCALAS[i]);
  }
  /* desenha uma vez, atrás da tela de carregamento, tudo o que a corrida pode mostrar: cabine, árvores de longe e de perto, poeira, sombras, espelho.
     Assim a placa de vídeo prepara tudo ali, e não no meio da curva em que cada coisa aparece pela primeira vez */
  aquecer() {
    const volta = [], muda = (o, k, v) => { if (o[k] !== v) { volta.push(o, k, o[k]); o[k] = v; } }; this.cena.traverse(o => { if (o.isLight) return; muda(o, 'visible', true); if (!o.isMesh && !o.isPoints && !o.isLine) return; muda(o, 'frustumCulled', false); if (o.isInstancedMesh && !o.count) muda(o, 'count', 1); if (o.geometry.isInstancedBufferGeometry && !o.geometry.instanceCount) muda(o.geometry, 'instanceCount', 1); });
    const v = this.reflexoVisivel; this.reflexoVisivel = true; try { this.imagem.aquecer([this.nivel - 1, this.nivel].filter(i => i >= 0).map(i => NIVEIS[i])); this.desenhar(1 / 60); this.desenhar(1 / 60); /* o espelho só sai depois da primeira sombra */ } finally { this.reflexoVisivel = v; for (let i = volta.length - 3; i >= 0; i -= 3) volta[i][volta[i + 1]] = volta[i + 2]; }
  }
  /* ensaio: desenha a vista da largada algumas vezes, mede quanto o aparelho leva e já começa no nível e na nitidez que ele aguenta */
  ensaiar(desenha) {
    if (this.fixo || this.semEnsaio) return null; const g = this.renderer.getContext(), px = new Uint8Array(4), mede = () => { const t = [], t0 = performance.now(); while (t.length < 9 && performance.now() - t0 < 650) { const a = performance.now(); desenha(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); t.push(performance.now() - a); } if (t.length > 4) t.splice(0, 2); t.sort((a, b) => a - b); return t[t.length >> 1]; };
    this.escala(1); let t = mede(); for (let k = 0; k < 2 && t > 26 && this.nivel > 0 && !this.nivelManual; k++) { this.mudarNivel(this.nivel - 1); this.aoCair?.(this.n); desenha(); t = mede(); }
    const c = e => t * (.35 + .65 * e * e), e = ESCALAS.find(e => c(e) <= 15.5) ?? .5; this.escala(e); this.custo = c(e); this.trinta = false; this.iguais = 0; this.teto = 0; this.subiu = -1; this.folga = 0; this.tempos.length = 0; return t;
  }
  desenhar(dt) {
    const g = this.renderer, c = this.camera; g.info.reset(); c.updateMatrixWorld(); for (const f of this.antes) f(dt, c);
    const temPlano = this.planoAgua !== null && this.reflexoLigado !== false && this.reflexoVisivel !== false; this.comum.uTemReflexo.value = 0; if (temPlano && this.sol?.shadow.map) { const u = this.comum.uReflexo, alvo = u.value; u.value = this.comum.uRuido.value; const ok = this.reflexo.desenhar(this.cena, c, this.planoAgua); u.value = alvo; this.comum.uTemReflexo.value = ok ? 1 : 0; } // o espelho não pode ler a si mesmo
    this.imagem.desenhar(this.cena, c, dt); this.medida = { chamadas: g.info.render.calls, triangulos: g.info.render.triangles, texturas: g.info.memory.textures, geometrias: g.info.memory.geometries };
  }
}
