/* Entrada única para teclado, toque e controle de videogame. O jogo lê c.x, c.y e c.apertado('acao'), venha de onde vier.
   No toque, o manche nasce onde o dedo encostar; cada dedo é acompanhado pelo próprio número (dá para guiar e atirar ao mesmo tempo). */
import * as THREE from 'three';
import { limitar, suave } from './motor.js';

const TECLAS = {
  ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo',
  Space: 'acao', Enter: 'acao', ShiftLeft: 'turbo', ShiftRight: 'turbo', Escape: 'pausa', KeyP: 'pausa',
};
export function criarControles({ area, manche, alcance = 56, teclas = {}, livre = () => true } = {}) {
  const mapa = { ...TECLAS, ...teclas }, segura = {}, tocou = {}, dedo = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
  let tx = 0, ty = 0;
  const c = {
    x: 0, y: 0, robo: null, usouToque: false,
    apertado: a => !!segura[a],
    tocou: a => { const v = !!tocou[a]; tocou[a] = false; return v; }, // verdadeiro uma vez por toque
    apertar(a, v) { if (v && !segura[a]) tocou[a] = true; segura[a] = v; },
    soltarTudo() { for (const a in segura) segura[a] = false; for (const a in tocou) tocou[a] = false; dedo.id = null; dedo.x = dedo.y = 0; manche?.classList.remove('vivo'); },
    /* chame uma vez por passo fixo */
    ler(dt) {
      if (c.robo) { const r = c.robo(c) ?? {}; c.x = limitar(r.x ?? 0, -1, 1); c.y = limitar(r.y ?? 0, -1, 1); for (const a in r) if (a.length > 1) c.apertar(a, r[a]); return; }
      tx = suave(tx, (segura.dir ? 1 : 0) - (segura.esq ? 1 : 0), 9, dt); ty = suave(ty, (segura.cima ? 1 : 0) - (segura.baixo ? 1 : 0), 9, dt);
      let x = tx + dedo.x, y = ty + dedo.y; const p = navigator.getGamepads?.()[0];
      if (p) { const z = v => Math.abs(v) < .14 ? 0 : v; x += z(p.axes[0]); y -= z(p.axes[1]); c.apertar('acao', segura.acao || p.buttons[0]?.pressed); }
      c.x = limitar(x, -1, 1); c.y = limitar(y, -1, 1);
    },
  };
  addEventListener('keydown', e => { const a = mapa[e.code]; if (!a || e.ctrlKey || e.metaKey) return; if (livre() && e.target.tagName !== 'INPUT') { if (e.target.tagName !== 'BUTTON') e.preventDefault(); if (!e.repeat) c.apertar(a, true); } });
  addEventListener('keyup', e => { const a = mapa[e.code]; if (a) c.apertar(a, false); });
  addEventListener('blur', c.soltarTudo);
  document.querySelectorAll('[data-acao]').forEach(b => {
    const solta = () => { c.apertar(b.dataset.acao, false); b.classList.remove('vivo'); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); c.apertar(b.dataset.acao, true); b.classList.add('vivo'); });
    b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta); b.addEventListener('contextmenu', e => e.preventDefault());
  });
  area?.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || dedo.id !== null || !livre()) return;
    e.preventDefault(); c.usouToque = true; dedo.id = e.pointerId; dedo.x0 = e.clientX; dedo.y0 = e.clientY; area.setPointerCapture(e.pointerId);
    if (manche) { manche.style.left = e.clientX + 'px'; manche.style.top = e.clientY + 'px'; manche.classList.add('vivo'); manche.style.setProperty('--x', '0px'); manche.style.setProperty('--y', '0px'); }
  });
  area?.addEventListener('pointermove', e => {
    if (e.pointerId !== dedo.id) return;
    let x = e.clientX - dedo.x0, y = e.clientY - dedo.y0; const d = Math.hypot(x, y), k = d > alcance ? alcance / d : 1; x *= k; y *= k;
    const curva = v => Math.sign(v) * Math.max(0, Math.abs(v) - .06) ** 1.25 / .94 ** 1.25; // fino perto do centro
    dedo.x = curva(x / alcance); dedo.y = -curva(y / alcance); manche?.style.setProperty('--x', x + 'px'); manche?.style.setProperty('--y', y + 'px');
  });
  const larga = e => { if (e.pointerId === dedo.id) { dedo.id = null; dedo.x = dedo.y = 0; manche?.classList.remove('vivo'); } };
  area?.addEventListener('pointerup', larga); area?.addEventListener('pointercancel', larga);
  queueMicrotask(() => { if (window.cena) window.cena.controles = c; }); // scripts/toque.cjs confere os dedos por aqui
  return c;
}

/* Toque ou clique em objeto da cena (arrastar não conta). lista = objetos ou função que os devolve; aoTocar(motor, [porta, chave], (objeto, ponto) => {...})
   objeto = o da sua lista, mesmo quando o dedo acerta uma parte de dentro dele; tocou no vazio, vem null */
export function aoTocar(motor, lista, fn) {
  const tela = motor.renderer.domElement, raio = new THREE.Raycaster(), p = new THREE.Vector2(); let x0 = 0, y0 = 0, t0 = 0;
  tela.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; });
  tela.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - x0, e.clientY - y0) > 9 || e.timeStamp - t0 > 600) return; const r = tela.getBoundingClientRect(), L = typeof lista === 'function' ? lista() : lista;
    raio.setFromCamera(p.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), motor.camera); const a = raio.intersectObjects(L, true)[0]; if (!a) return fn(null, null);
    let o = a.object; while (o && !L.includes(o)) o = o.parent; fn(o, a.point, a);
  });
}
