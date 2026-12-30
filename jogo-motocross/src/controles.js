/* Entrada única: teclado, toque e controle de videogame. Direção e peso do corpo em x/y; gás, freio e impulso como ações. */
import { limitar, suave } from './util.js';
const TECLAS = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'freio', KeyS: 'freio', Space: 'pulo', ShiftLeft: 'tras', KeyQ: 'tras', KeyE: 'frente', KeyF: 'empina', KeyX: 'empina', ShiftRight: 'tras', Escape: 'pausa', KeyP: 'pausa', KeyC: 'camera', KeyR: 'voltar', KeyV: 'olhar', KeyM: 'som' };
export function criarControles({ area, manche, alcance = 58, livre = () => true } = {}) {
  const segura = {}, tocou = {}, dedos = new Map(), dedo = { id: null, x0: 0, y0: 0, x: 0, y: 0 }; let tx = 0, ty = 0, botoes = {};
  const c = {
    x: 0, y: 0, gas: 0, freio: 0, usouToque: false, robo: null, apertado: a => !!segura[a], tocou: a => { const v = !!tocou[a]; tocou[a] = false; return v; }, apertar(a, v) { if (v && !segura[a]) tocou[a] = true; segura[a] = v; },
    soltarTudo() { for (const a in segura) segura[a] = false; for (const a in tocou) tocou[a] = false; dedos.clear(); dedo.id = null; dedo.x = dedo.y = 0; manche?.classList.remove('vivo'); document.querySelectorAll('[data-acao].vivo').forEach(b => b.classList.remove('vivo')); },
    ler(dt) {
      const alvo = (segura.dir ? 1 : 0) - (segura.esq ? 1 : 0); tx = suave(tx, alvo, alvo ? 7.5 : 13, dt); ty = suave(ty, (segura.frente ? 1 : 0) - (segura.tras ? 1 : 0), 9, dt); let x = tx + dedo.x, y = ty + dedo.y, g = segura.gas ? 1 : 0, f = segura.freio ? 1 : 0, p = null; try { p = [...(navigator.getGamepads?.() ?? [])].find(k => k?.connected); } catch { /* bloqueado */ }
      if (p) { const z = v => Math.abs(v) < .12 ? 0 : (Math.abs(v) - .12) / .88 * Math.sign(v), b = i => p.buttons[i]?.value ?? 0, d = i => !!p.buttons[i]?.pressed; x += z(p.axes[0] ?? 0) + (d(15) ? 1 : 0) - (d(14) ? 1 : 0); y -= z(p.axes[3] ?? 0) + z(p.axes[1] ?? 0) * .6; g = Math.max(g, b(7)); f = Math.max(f, b(6)); const J = { pulo: d(0), empina: d(2) || d(5), camera: d(3), voltar: d(1), pausa: d(9), olhar: d(4) }; for (const a in J) { if (J[a] !== botoes[a]) { c.apertar(a, J[a]); botoes[a] = J[a]; } } }
      c.x = limitar(x, -1, 1); c.y = limitar(y, -1, 1); c.gas = g; c.freio = f;
    },
  };
  addEventListener('keydown', e => { const a = TECLAS[e.code]; if (!a || e.ctrlKey || e.metaKey || e.altKey || !livre()) return; if (e.target.tagName === 'INPUT') return; if (e.target.tagName !== 'BUTTON' || e.code !== 'Space') e.preventDefault(); if (!e.repeat) c.apertar(a, true); });
  addEventListener('keyup', e => { const a = TECLAS[e.code]; if (a) c.apertar(a, false); }); addEventListener('blur', c.soltarTudo);
  /* botões da tela: o polegar escorrega de um para o outro sem levantar. Do gás para Empinar ou Impulso, o gás continua */
  const aperta = b => { c.apertar(b.dataset.acao, true); b.classList.add('vivo'); }, solta = b => { c.apertar(b.dataset.acao, false); b.classList.remove('vivo'); }, juntos = [...document.querySelectorAll('#toque [data-acao]')].filter(b => b.dataset.acao !== 'voltar');
  const sob = (x, y) => juntos.find(b => { const r = b.getBoundingClientRect(), R = r.width / 2; return R && Math.hypot(x - r.left - R, y - r.top - R) < R * 1.08; });
  document.querySelectorAll('[data-acao]').forEach(b => {
    const fim = e => { for (const o of dedos.get(e.pointerId) ?? []) solta(o); dedos.delete(e.pointerId); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (e.pointerType !== 'mouse') c.usouToque = true; try { b.setPointerCapture(e.pointerId); } catch { /* já soltou */ } dedos.set(e.pointerId, [b]); aperta(b); });
    b.addEventListener('pointermove', e => { const L = dedos.get(e.pointerId), o = L && juntos.includes(b) && sob(e.clientX, e.clientY); if (!o || L.at(-1) === o) return; const fica = o.dataset.acao === 'empina' || o.dataset.acao === 'pulo' ? L.filter(k => k.dataset.acao === 'gas') : []; for (const k of L) if (k !== o && !fica.includes(k)) solta(k); if (!L.includes(o)) aperta(o); dedos.set(e.pointerId, [...fica, o]); });
    b.addEventListener('pointerup', fim); b.addEventListener('pointercancel', fim); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('click', e => { if (e.detail === 0) { aperta(b); setTimeout(() => solta(b), 60); } });
  });
  area?.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || dedo.id !== null || !livre()) return; e.preventDefault(); c.usouToque = true; dedo.id = e.pointerId; dedo.x0 = e.clientX; dedo.y0 = e.clientY; try { area.setPointerCapture(e.pointerId); } catch { /* já soltou */ } if (manche) { manche.style.left = e.clientX + 'px'; manche.style.top = e.clientY + 'px'; manche.classList.add('vivo'); manche.style.setProperty('--x', '0px'); manche.style.setProperty('--y', '0px'); } });
  area?.addEventListener('pointermove', e => { if (e.pointerId !== dedo.id) return; let x = e.clientX - dedo.x0, y = e.clientY - dedo.y0; const d = Math.hypot(x, y), k = d > alcance ? alcance / d : 1; x *= k; y *= k; const curva = v => Math.sign(v) * Math.max(0, Math.abs(v) - .06) ** 1.3 / .94 ** 1.3; dedo.x = curva(x / alcance); dedo.y = -curva(y / alcance); manche?.style.setProperty('--x', x + 'px'); manche?.style.setProperty('--y', y + 'px'); });
  const larga = e => { if (e.pointerId === dedo.id) { dedo.id = null; dedo.x = dedo.y = 0; manche?.classList.remove('vivo'); } }; area?.addEventListener('pointerup', larga); area?.addEventListener('pointercancel', larga); return c;
}
