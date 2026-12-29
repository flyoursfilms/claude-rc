/* Motor: renderizador, níveis de qualidade, laço de tempo fixo, resolução dinâmica, tela de carga
   e o gancho que os scripts de teste usam (window.cena). Não tem nada do jogo aqui dentro. */
import * as THREE from 'three';

export const PASSO = 1 / 60;

/* O nível muda o custo do desenho, nunca as regras. "Leve" é o padrão em tela de toque. */
export const NIVEIS = [
  { nome: 'Leve', dpr: 1, sombra: 1024, alcanceSombra: .6, densidade: .5, alcance: .7, oclusao: false },
  { nome: 'Médio', dpr: 1.5, sombra: 2048, alcanceSombra: 1, densidade: .8, alcance: 1, oclusao: false },
  { nome: 'Alto', dpr: 2, sombra: 2048, alcanceSombra: 1.4, densidade: 1, alcance: 1.3, oclusao: true },
];

/* localStorage pode faltar ou dar erro (aba privada, página embutida): o jogo segue sem salvar. */
export const memoria = {
  ler(chave, padrao) { try { return JSON.parse(localStorage[chave]) ?? padrao; } catch { return padrao; } },
  gravar(chave, valor) { try { localStorage[chave] = JSON.stringify(valor); } catch { /* sem salvar */ } },
};

/* Sorteio com semente: o mesmo mundo em toda execução (testes comparáveis, vídeo repetível). */
export function sorteio(semente = 1) {
  let a = semente >>> 0;
  return (min = 0, max = 1) => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min);
  };
}

/* Aproxima "de" de "ate" com a mesma velocidade em qualquer taxa de quadros. */
export const suave = (de, ate, rapidez, dt) => ate + (de - ate) * Math.exp(-rapidez * dt);
export const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

/* Corpo que anda no passo fixo e é desenhado entre dois passos: sem isto o movimento treme em telas de 90 e 120 Hz. */
export class Corpo {
  constructor(objeto) {
    this.objeto = objeto;
    this.p = objeto.position.clone(); this.p0 = this.p.clone();
    this.q = objeto.quaternion.clone(); this.q0 = this.q.clone();
  }
  antes() { this.p0.copy(this.p); this.q0.copy(this.q); }
  teleportar(p, q) { this.p.copy(p); if (q) this.q.copy(q); this.antes(); }
  mostrar(alfa) {
    this.objeto.position.lerpVectors(this.p0, this.p, alfa);
    this.objeto.quaternion.slerpQuaternions(this.q0, this.q, alfa);
  }
}

export function criarMotor({
  tela, fov = 55, horizontalMinimo = 42, perto = .1, longe = 900, chave = 'cena3d',
  passo = () => {}, quadro = () => {},
}) {
  const aviso = document.getElementById('aviso');
  const avisar = texto => { if (aviso) { aviso.textContent = texto; aviso.hidden = !texto; } };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: tela, antialias: true, powerPreference: 'high-performance',
      outputBufferType: THREE.HalfFloatType, // cena em HDR com 4 amostras; a peça efeitos.js fecha a imagem
    });
  } catch (erro) {
    avisar('Este navegador está sem aceleração 3D (WebGL 2). Abra no Chrome, no Safari ou no Firefox atualizado.');
    throw erro;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // já é suave desde a r182
  renderer.info.autoReset = false; // soma todas as passadas do quadro (sombra, cena, efeitos)

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, perto, longe);
  const toque = matchMedia('(pointer: coarse)').matches;
  const ouvintes = { nivel: [], tamanho: [], restaurar: [], passo: [] };

  const motor = {
    renderer, scene, camera, toque, avisar,
    nivel: limitar(memoria.ler(chave + '-nivel', toque ? 0 : 1), 0, 2),
    pausado: false, manual: false, tempo: 0, escala: 1, largura: 1, altura: 1,
    get q() { return NIVEIS[this.nivel]; },
    ao(evento, fn) { ouvintes[evento].push(fn); return fn; },
    mudarNivel(n) {
      motor.nivel = limitar(n, 0, 2); memoria.gravar(chave + '-nivel', motor.nivel);
      ritmo.zerar(); ouvintes.nivel.forEach(fn => fn(motor.q)); ajustar();
    },
    lente(graus) { if (Math.abs(graus - fov) > .01) { fov = graus; enquadrar(); } },
    corte: true, detalhe: true, // desligados só nos testes, para comparar a imagem com e sem economia
    /* Câmera presa por um teste ou por uma foto. Use assim: if (!motor.posar()) moverCamera(dt); */
    fixa: null,
    posar() { if (!this.fixa) return false; camera.position.fromArray(this.fixa[0]); camera.up.set(0, 1, 0); camera.lookAt(...this.fixa[1]); return true; },
    medir, carregar, fim,
  };

  /* Em pé, a tela é estreita: abre a lente na vertical até caber um mínimo na horizontal. */
  function enquadrar() {
    const g = Math.PI / 360;
    camera.aspect = motor.largura / motor.altura;
    camera.fov = Math.min(88, Math.max(fov, Math.atan(Math.tan(horizontalMinimo * g) / camera.aspect) / g));
    camera.updateProjectionMatrix();
  }
  function ajustar() {
    motor.largura = Math.max(2, tela.clientWidth); motor.altura = Math.max(2, tela.clientHeight);
    renderer.setDrawingBufferSize(motor.largura, motor.altura, Math.min(devicePixelRatio, motor.q.dpr) * motor.escala);
    enquadrar();
    ouvintes.tamanho.forEach(fn => fn(motor.largura, motor.altura));
  }

  /* Resolução dinâmica: se o aparelho não acompanha, baixa a nitidez aos poucos. Se baixar não ajudar,
     o limite é outro (processador ou economia de bateria) e a nitidez volta. */
  const ritmo = {
    media: 16.7, ruins: 0, bons: 0, prova: 0, antes: 0, teto: 1, parado: false,
    zerar() { Object.assign(this, { media: 16.7, ruins: 0, bons: 0, prova: 0, teto: 1, parado: false }); motor.escala = 1; },
    anotar(ms) {
      if (ms > 250 || this.parado) return;
      this.media += (ms - this.media) * .06;
      if (this.prova && --this.prova === 0 && this.media > this.antes * .94) { this.parado = true; motor.escala = 1; ajustar(); return; }
      if (this.prova) return;
      if (this.media > 21) {
        this.bons = 0;
        if (++this.ruins > 45 && motor.escala > .61) {
          this.antes = this.media; this.prova = 70; this.ruins = 0;
          motor.escala = Math.max(.6, motor.escala - .15); this.teto = motor.escala + .15; ajustar();
        }
      } else {
        this.ruins = 0;
        if (this.media < 17.5 && motor.escala < this.teto - .16 && ++this.bons > 600) { this.bons = 0; motor.escala += .15; ajustar(); }
      }
    },
  };

  let antes = 0, sobra = 0, msQuadro = 0, aVista = true; // cena dentro de um site: rolou para fora da tela, para de desenhar
  const vigia = new IntersectionObserver(l => { aVista = l.at(-1).isIntersecting; }); vigia.observe(tela);
  function umPasso(dt = PASSO) { passo(dt); motor.tempo += dt; for (const fn of ouvintes.passo) fn(dt); }
  function desenhar(dt, alfa) {
    const t = performance.now();
    renderer.info.reset();
    quadro(dt, alfa);
    renderer.render(scene, camera);
    msQuadro += (performance.now() - t - msQuadro) * .1;
  }
  renderer.setAnimationLoop(agora => {
    const ms = agora - antes; antes = agora;
    if (motor.manual || !aVista || !cena.pronto) return;
    const dt = Math.min(ms / 1000, .1); // volta de outra aba sem dar um salto
    if (!motor.pausado) {
      sobra += dt;
      while (sobra >= PASSO) { umPasso(); sobra -= PASSO; }
    }
    desenhar(dt, motor.pausado ? 1 : sobra / PASSO);
    ritmo.anotar(ms);
  });

  function medir() {
    const i = renderer.info, b = renderer.getDrawingBufferSize(new THREE.Vector2());
    return {
      nivel: motor.q.nome, chamadas: i.render.calls, triangulos: Math.round(i.render.triangles),
      geometrias: i.memory.geometries, texturas: i.memory.textures, programas: i.programs.length,
      resolucao: `${b.x}x${b.y}`, escala: +motor.escala.toFixed(2), msProcessador: +msQuadro.toFixed(2),
      memoriaMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
    };
  }

  /* Monta a cena por etapas, mostrando o progresso, e compila os materiais antes de abrir (sem engasgo no começo). */
  async function carregar(etapas) {
    const carga = document.getElementById('carga');
    const mostrar = (texto, n) => { if (carga) { carga.querySelector('p').textContent = texto; carga.style.setProperty('--n', n); } };
    for (let i = 0; i < etapas.length; i++) {
      mostrar(etapas[i][0], i / etapas.length);
      await new Promise(r => setTimeout(r, 16)); // deixa a barra aparecer
      await etapas[i][1]();
    }
    mostrar('Acendendo as luzes', .95);
    ajustar();
    await new Promise(r => setTimeout(r, 16));
    quadro(PASSO, 1);
    await renderer.compileAsync(scene, camera);
    desenhar(PASSO, 1);
    if (carga) carga.hidden = true;
    cena.pronto = true;
  }

  const olheiro = new ResizeObserver(() => { ajustar(); if (cena.pronto) desenhar(0, 1); }); olheiro.observe(tela);
  /* Desmonta tudo: para quem troca de página sem recarregar (React, Vue). */
  function fim() {
    renderer.setAnimationLoop(null); olheiro.disconnect(); vigia.disconnect(); cena.pronto = false;
    scene.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material ?? [])) { for (const k in m) if (m[k]?.isTexture) m[k].dispose(); m.dispose(); } o.dispose?.(); });
    scene.clear(); renderer.dispose();
  }
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); avisar('A placa de vídeo reiniciou. Voltando...'); });
  tela.addEventListener('webglcontextrestored', () => { avisar(''); ouvintes.restaurar.forEach(fn => fn()); });

  /* Gancho dos testes: scripts/ver.cjs, maratona.cjs, corte.cjs e gravar.cjs falam só com isto. */
  const cena = window.cena = {
    pronto: false, motor, medir, vistas: {}, estado: () => ({}),
    manual(v = true) { motor.manual = v; },
    passo(n = 1, dt = PASSO) { for (let i = 0; i < n; i++) umPasso(dt); },
    quadro(dt = PASSO) { quadro(dt, 1); }, // anda câmera e animações sem desenhar (gravar.cjs usa para pular até um trecho)
    desenhar(dt = PASSO) { desenhar(dt, 1); },
    /* prende a câmera e some com a interface (foto limpa da cena); sem argumentos, solta */
    olhar(posicao, alvo) {
      motor.fixa = posicao ? [posicao, alvo] : null;
      for (let p = tela; p !== document.body; p = p.parentElement) for (const e of p.parentElement.children) if (e !== p) e.style.visibility = posicao ? 'hidden' : '';
    },
  };
  return motor;
}
