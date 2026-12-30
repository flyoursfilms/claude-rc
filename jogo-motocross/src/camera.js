/* Câmeras: atrás da moto, colada, no capacete e na beira da pista (filma a passagem). O tranco usa trauma ao quadrado, que some sozinho. */
import * as T from '../lib/three.js';
import { limitar, mistura, passoSuave, suave, giroCurto } from './util.js';
export const CAMERAS = ['Atrás', 'Perto', 'Capacete', 'Beira da pista'];
const V = T.Vector3;
export class Camera {
  constructor(cam) { this.c = cam; this.modo = 0; this.trauma = 0; this.t = 0; this.rumo = 0; this.y = 0; this.fov = 62; this.soco = 0; this.rol = 0; this.novo = true; this.p = new V(); this.a = new V(); this.posto = null; this.zoom = 40; this.al = 0; }
  cortar() { this.novo = true; }
  tranco(f) { this.trauma = Math.min(1, this.trauma + f); }
  seguir(m, dt, pista, { atras = false, modelo, modo = this.modo, prog = 0 } = {}) {
    const c = this.c, nv = this.novo; c.userData.some = modo === 2 ? [.45, 1.1] : modo === 3 ? [.8, 1.6] : [1.5, 3.1]; this.t += dt; this.trauma = Math.max(0, this.trauma - 1.4 * dt); this.soco = suave(this.soco, 0, 6, dt); const v = m.v, rv = v > 3 ? Math.atan2(-m.vz, m.vx) : m.rumo, alvo = m.rumo + giroCurto(rv - m.rumo) * (m.noAr ? .85 : .55); if (nv) { this.rumo = alvo; this.y = m.y; this.rol = 0; }
    this.rumo += giroCurto(alvo - this.rumo) * (1 - Math.exp(-(m.noAr ? 3.4 : 6.2) * dt)); this.y = suave(this.y, m.y, m.noAr ? 5.5 : 11, dt); let fov = 62;
    if (modo === 2 && modelo?.J && !m.caida) { const J = modelo.J, C = modelo.C, h = this.p.copy(J.H).addScaledVector(J.dir, .02).applyMatrix4(C); if (nv) this.al = m.arf; this.al = suave(this.al, m.arf * .55 - .09, 9, dt); const r = m.rumo + (atras ? Math.PI : limitar(-m.curva * 5, -.5, .5)); this.rol = suave(this.rol, m.rol * .62, 9, dt); this.a.set(Math.cos(r) * Math.cos(this.al), Math.sin(this.al), -Math.sin(r) * Math.cos(this.al)); c.position.copy(h).addScaledVector(this.a, .1); this.a.add(c.position); c.up.set(0, 1, 0); fov = 84 + 6 * passoSuave(v, 8, 32); this.fov = nv ? fov : suave(this.fov, fov, 4, dt); c.lookAt(this.a); c.rotateZ(-this.rol); }
    else if (modo === 3) this.beira(m, dt, pista, nv, prog); else {
      const perto = modo === 1, d = (perto ? 2.75 : 4.15) + v * (perto ? .012 : .034), alto = (perto ? .72 : 1.12) + v * .008, r = this.rumo + (atras ? Math.PI : 0), cx = Math.cos(r), cz = -Math.sin(r); this.rol = suave(this.rol, m.rol * (perto ? .2 : .13), 5, dt); const p = this.p.set(m.x - cx * d, this.y + alto, m.z - cz * d); const chao = pista.altura(p.x, p.z), ag = pista.agua ? pista.agua.nivel : -1e9; p.y = Math.max(p.y, chao + .55, ag + .5); const m1 = pista.altura(m.x - cx * d * .5, m.z - cz * d * .5) + .5; if ((p.y + this.y) / 2 < m1) p.y += (m1 - (p.y + this.y) / 2) * 1.6;
      this.al = nv ? p.y : suave(this.al, p.y, 14, dt); p.y = Math.max(this.al, chao + .45); this.a.set(m.x + cx * 3.4, mistura(this.y, m.y, .45) + (perto ? .32 : .28), m.z + cz * 3.4); c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(this.a); c.rotateZ(-this.rol); fov = (perto ? 70 : 60) + 15 * passoSuave(v, 6, 34) + 7 * this.soco; this.fov = nv ? fov : suave(this.fov, fov, 5, dt); }
    const s = this.trauma ** 2, t = this.t * 31, n = (a, b) => Math.sin(t * a + b) * .6 + Math.sin(t * a * 2.3 + b * 3.1) * .4; if (s > .0005) { c.rotateX(n(1, .3) * s * .05); c.rotateY(n(1.13, 2) * s * .045); c.rotateZ(n(.9, 4.1) * s * .06); }
    const treme = m.caida || m.noAr ? 0 : passoSuave(v, 10, 34) * .0024; c.rotateX(n(1.7, 1) * treme); c.rotateY(n(1.9, 5) * treme); if (Math.abs(c.fov - this.fov) > .02) { c.fov = this.fov; c.updateProjectionMatrix(); } this.novo = false; return nv;
  }
  /* postos de filmagem espalhados pela pista; troca quando a moto passa */
  beira(m, dt, pista, nv, s) {
    const c = this.c, K = 46, n = Math.max(1, Math.round(pista.total / K)), passo = pista.total / n, i = Math.floor(((s + 16) % pista.total) / passo) % n; if (nv || this.posto?.i !== i) { const se = i * passo + passo * .45, w = pista.lin(pista.larguras, se) / 2, lado = Math.sin(i * 2.7) > 0 ? 1 : -1, q = pista.ponto(se, lado * (w + 2.1 + Math.abs(Math.sin(i * 5.1)) * 1.6)); this.posto = { i, x: q.x, z: q.z, y: Math.max(pista.altura(q.x, q.z), q.y ?? -1e9) + 2 + 1.5 * Math.abs(Math.sin(i * 3.3)) }; this.cortou = true; this.a.set(m.x, m.y, m.z); }
    const p = this.posto, d = Math.hypot(m.x - p.x, m.y - p.y, m.z - p.z); c.position.set(p.x, p.y, p.z); this.a.x = suave(this.a.x, m.x, 16, dt); this.a.y = suave(this.a.y, m.y + .1, 12, dt); this.a.z = suave(this.a.z, m.z, 16, dt); c.up.set(0, 1, 0); c.lookAt(this.a); this.fov = limitar(2 * Math.atan(2.1 / Math.max(d, 2)) * 57.3, 12, 74);
  }
}
