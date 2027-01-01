/* Mão de luva fechada no punho, para a visão em primeira pessoa. A forma é um campo de distâncias (ossos com grossura, fundidos com suavidade),
   transformado em malha na hora: os dedos emendam na palma como numa luva de verdade. Medidas em centímetros, mão direita:
   x = para a frente, y = para cima, z = ponta do guidão, origem no eixo do punho. A esquerda é o espelho. */
import { limitar, passoSuave } from './util.js';

const DEDOS = [ // z no nó do dedo e na ponta, raios, nó, dobra 1, dobra 2 e ponta (x, y)
  { z: [-3.45, -3.35], r: [1.0, .88, .8], p: [[-1.45, 4.15], [3.0, 3.95], [5.6, 2.15], [7.2, .15]] }, // indicador estendido, na manete
  { z: [-1.15, -1.0], r: [1.03, .92, .82], p: [[-1.5, 4.35], [3.0, 2.35], [2.95, -.85], [.8, -2.6]] },
  { z: [1.02, .95], r: [1.0, .9, .8], p: [[-1.65, 4.15], [2.75, 2.35], [2.85, -.75], [.8, -2.55]] },
  { z: [3.0, 2.75], r: [.9, .8, .73], p: [[-1.95, 3.7], [1.95, 2.45], [2.55, -.3], [1.0, -2.3]] },
];
const PULSO = [-8.7, 2.75], BARRA = 1.74;
const funde = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
/* cápsula com raio que muda ao longo do osso; tt guarda a posição ao longo dele */
let tt = 0;
function osso(x, y, z, a, b, ra, rb) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; tt = t; const qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t; return Math.sqrt(qx * qx + qy * qy + qz * qz) - ra - (rb - ra) * t; }

const FD = DEDOS.map(d => d.p.map((q, i) => [q[0], q[1], d.z[0] + (d.z[1] - d.z[0]) * i / 3])), META = DEDOS.map((d, i) => [FD[i][0], [PULSO[0] + .3, PULSO[1] + [.1, .3, .25, -.05][i], [-1.95, -.65, .65, 1.85][i]]]);
const POL = [[-7.6, 1.5, -2.2], [-3.7, -.35, -4.6], [-.5, -2.65, -4.35], [1.9, -3.0, -3.2]];
/* distância até a luva. liso = sem os relevos finos */
function campo(x, y, z, liso) {
  let palma = 1e9; for (let i = 0; i < 4; i++) palma = funde(palma, osso(x, y, z, META[i][0], META[i][1], [1.2, 1.28, 1.24, 1.1][i], 1.55), 1.3);
  palma = funde(palma, osso(x, y, z, [-3.5, 1.7, -2.6], [-3.5, 1.7, 2.7], 1.5, 1.4), 1.2); palma = funde(palma, osso(x, y, z, [-7.5, 1.3, 1.5], [-3.1, .6, 2.6], 1.55, 1.2), 1.1);
  let pol = osso(x, y, z, POL[0], POL[1], 1.6, 1.22); pol = funde(pol, osso(x, y, z, POL[1], POL[2], 1.22, 1.04), .5); pol = funde(pol, osso(x, y, z, POL[2], POL[3], 1.04, .92), .4); palma = funde(palma, pol, .9);
  let dedos = 1e9, borr = 0; for (let i = 0; i < 4; i++) { const p = FD[i], r = DEDOS[i].r; if (Math.abs(z - p[0][2]) > 3.2 && dedos < 1) continue; const a = osso(x, y, z, p[0], p[1], r[0], r[1] * 1.04), ta = tt; let d = funde(a, osso(x, y, z, p[1], p[2], r[1] * 1.06, r[2] * 1.04), .4); d = funde(d, osso(x, y, z, p[2], p[3], r[2] * 1.05, r[2] * .93), .35);
    if (!liso && a < .55 && a - .02 <= d + .3) { /* frisos de borracha no dorso da primeira falange */ const nx = p[1][0] - p[0][0], ny = p[1][1] - p[0][1], l = Math.hypot(nx, ny), sobe = ((x - p[0][0]) * -ny + (y - p[0][1]) * nx) / l, m = passoSuave(sobe, r[0] * .42, r[0] * .72) * passoSuave(ta, .2, .27) * passoSuave(ta, .86, .79); if (m > 0) borr = Math.max(borr, m * (.09 + .05 * Math.cos(ta * l * 9.2))); }
    dedos = funde(dedos, d, .14); }
  let d = funde(palma, dedos, .75);
  /* punho da luva: manguito de neoprene com barra */
  if (x < -6.5) { const u = limitar((-7.6 - x) / 4.4, 0, 1), cy = PULSO[1] - .1 + u * .15, a = 3.05 + .22 * u, b = 2.2 + .28 * u, e = Math.hypot((y - cy) / b, z / a), c = Math.max((e - 1) * Math.min(a, b) * .96, Math.abs(x + 9.8) - 2.3); d = funde(d, c, .9); if (!liso) borr = Math.max(borr, .11 * passoSuave(Math.abs(x + 11.55), .52, .4)); }
  if (!liso) { /* rugas do tecido onde a mão dobra e placa no dorso */ d -= borr; if (d < .5) { const r = .035 * Math.sin(x * 4.1 + Math.sin(z * 1.7) * 1.3 + y * 1.1) * passoSuave(x, -5.2, -7.4) + .02 * Math.sin(x * 7 + z * 2.3); const pl = passoSuave(y, 3.1, 3.7) * passoSuave(x, -6.6, -6.2) * passoSuave(x, -2.2, -2.7) * passoSuave(Math.abs(z), 3.0, 2.6); d -= r * (1 - pl) + pl * .1; } }
  return Math.max(d, BARRA - Math.hypot(x, y)); // encosta certinho na borracha do punho
}
/* caminho do osso mais perto, para saber qual parte dobra com a manete */
function dobraDedo(x, y, z) { const p = FD[0]; const a = osso(x, y, z, p[0], p[1], 1, .9), b = Math.min(osso(x, y, z, p[1], p[2], .9, .8), osso(x, y, z, p[2], p[3], .8, .75)); if (Math.abs(z - p[1][2]) > 1.35 || Math.min(a, b) > .6) return 0; const n = [p[2][0] - p[0][0], p[2][1] - p[0][1]], l = Math.hypot(...n); return passoSuave(((x - p[1][0]) * n[0] + (y - p[1][1]) * n[1]) / l, -.55, .55) * passoSuave(z, p[1][2] + 1.3, p[1][2] + .95); }

const cache = new Map();
/* passo da grade em cm: menor = mais lisa. Devolve posições em metros, normais, uv (zona e borracha), cor (índice, sombra, detalhe) e o peso do indicador */
export function formaLuva(passo = .27) {
  if (cache.has(passo)) return cache.get(passo); const A = [-12.6, -4.7, -6.4], B = [8.6, 6.2, 4.6], n = A.map((a, i) => Math.ceil((B[i] - a) / passo) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), I3 = (i, j, k) => i + nx * (j + ny * k);
  /* primeiro uma varredura grossa: longe da superfície não vale a pena medir ponto a ponto */
  const G = 4, gx = Math.ceil(nx / G) + 1, gy = Math.ceil(ny / G) + 1, gz = Math.ceil(nz / G) + 1, folga = passo * G * .9; for (let k = 0; k < gz; k++) for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const d = campo(A[0] + (i + .5) * G * passo - passo * .5, A[1] + (j + .5) * G * passo - passo * .5, A[2] + (k + .5) * G * passo - passo * .5, true), longe = Math.abs(d) > folga + .3; for (let c = k * G; c < Math.min(nz, k * G + G); c++) for (let b = j * G; b < Math.min(ny, j * G + G); b++) for (let a = i * G; a < Math.min(nx, i * G + G); a++) F[I3(a, b, c)] = longe ? d : campo(A[0] + a * passo, A[1] + b * passo, A[2] + c * passo); }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], U = [], C = [], W = [], I = [], v8 = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0; for (let c = 0; c < 8; c++) { v8[c] = F[I3(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v8[c] < 0) m |= 1 << c; } if (!m || m === 255) continue; let x = 0, y = 0, z = 0, q = 0; for (let a = 0; a < 8; a++) for (const e of [1, 2, 4]) { const b = a | e; if (a & e || (m >> a & 1) === (m >> b & 1)) continue; const t = v8[a] / (v8[a] - v8[b]); x += (a & 1) + (e === 1 ? t : 0); y += (a >> 1 & 1) + (e === 2 ? t : 0); z += (a >> 2) + (e === 4 ? t : 0); q++; } id[I3(i, j, k)] = P.length / 3; P.push(A[0] + (i + x / q) * passo, A[1] + (j + y / q) * passo, A[2] + (k + z / q) * passo); }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = F[I3(i, j, k)] < 0; for (const [a, b, c, u, v] of [[1, 0, 0, [0, 1, 0], [0, 0, 1]], [0, 1, 0, [0, 0, 1], [1, 0, 0]], [0, 0, 1, [1, 0, 0], [0, 1, 0]]]) { if (F[I3(i + a, j + b, k + c)] < 0 === s) continue; const q = (g, h) => id[I3(i - g * u[0] - h * v[0], j - g * u[1] - h * v[1], k - g * u[2] - h * v[2])], w = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]; if (w.some(e => e < 0)) continue; s ? I.push(w[0], w[1], w[2], w[0], w[2], w[3]) : I.push(w[0], w[2], w[1], w[0], w[3], w[2]); } }
  const e = .05, M = P.length / 3; for (let m = 0; m < M; m++) {
    let x = P[m * 3], y = P[m * 3 + 1], z = P[m * 3 + 2], gx, gy, gz, l; for (let r = 0; r < 2; r++) { gx = campo(x + e, y, z) - campo(x - e, y, z); gy = campo(x, y + e, z) - campo(x, y - e, z); gz = campo(x, y, z + e) - campo(x, y, z - e); l = Math.hypot(gx, gy, gz) || 1; if (r) break; const d = limitar(campo(x, y, z), -passo, passo); x -= gx / l * d; y -= gy / l * d; z -= gz / l * d; }
    gx /= l; gy /= l; gz /= l; P[m * 3] = x * .01; P[m * 3 + 1] = y * .01; P[m * 3 + 2] = z * .01; N.push(gx, gy, gz);
    /* sombra de contato assada: entre os dedos e junto da borracha fica mais escuro */
    let o = 0; for (const [h, w] of [[.35, .3], [.8, .4], [1.7, .3]]) { const X = x + gx * h, Y = y + gy * h, Z = z + gz * h; o += w * limitar(Math.min(campo(X, Y, Z, true), Math.hypot(X, Y) - BARRA) / h, 0, 1); }
    /* costas claras, palma e lados dos dedos escuros: a fronteira é a direção "para fora" da mão */
    const k = passoSuave(x, -3.4, .8), R = Math.hypot(x, y) || 1, ux = -.16 * (1 - k) + x / R * k, uy = .987 * (1 - k) + y / R * k, ul = Math.hypot(ux, uy), za = (gx * ux + gy * uy) / ul - .12 - (x < -9.6 ? 1.2 * passoSuave(x, -9.6, -10.1) : 0);
    const cheio = campo(x, y, z, true), relevo = x > -1.6 && y > 1 ? (cheio - .055) * 8 : -1, seta = (e, x0) => Math.min(e - Math.abs(Math.abs(z) * .82 + x + x0), y - 3.1, 2.75 - Math.abs(z));
    U.push(za, limitar(Math.max(relevo, seta(.34, 3.1), seta(.2, 4.25)), -.4, .4)); C.push([3, .3 + .7 * o, 0]); W.push(dobraDedo(x, y, z)); }
  const r = { P, N, U, C, W, I }; cache.set(passo, r); return r;
}
export const PULSO_LUVA = [PULSO[0] * .01, PULSO[1] * .01, 0], DOBRA = [FD[0][1][0] * .01, FD[0][1][1] * .01, FD[0][1][2] * .01];
