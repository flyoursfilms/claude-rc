// Cenários, encerramento e capa prontos do estilo. Use como estão; o encerramento é igual em todos os vídeos.
import { W, H, lerp, seg, outC, flick, mix, rgba } from './core.js';
import { C, vgrad, fillAll, glow, stars, embers } from './kit.js';

// Posição da brasa. A mesma em todas as cenas: é o que faz uma cena emendar na outra
export const FX = 540, FY = 1470;
// Luz do alto para usar em lit(..., { luz: [{ ...ALTO, i: 0.6 }] })
export const ALTO = { x: 540, y: -100, r: 1900, col: '#ffdca0', rim: '#fff0cc' };

// Céu de fim de tarde. k: 0 = quase noite, 1 = pôr do sol forte
export const tarde = (g, t, k = 1) => { fillAll(g, [[0, mix('#0b100b', '#121a13', k)], [0.4, mix('#141a11', '#2c3020', k)], [0.62, mix('#1d2116', '#7a5630', k)], [0.76, mix('#242616', '#d98f49', k)], [1, mix('#242616', '#e9a75c', k)]], 0, 1620); stars(g, 80, 0.75 * (1 - 0.6 * k), t); glow(g, 540, 1230, 760, '#ff9a4a', 0.5 * k); };
export const noite = (g, t, n = 120) => { fillAll(g, [[0, '#0a0e0b'], [0.5, '#182018'], [0.75, '#2a2e1e'], [1, '#0a0d07']]); stars(g, n, 0.85, t); };
// Escuro com calor vindo de baixo: para mostrar um objeto de perto
export const forno = (g, t, k = 1) => { fillAll(g, [[0, '#0e110b'], [0.45, '#1f190d'], [0.7, mix('#1a150c', '#5a3010', k)], [1, '#170d06']]); glow(g, 540, 1560, 1000, C.or, 0.6 * k * flick(t)); };

// Encerramento da marca. t0 = quando a cena entra; tf = quando a fala acaba e a marca aparece
export const encerramento = ({ t0, tf, ref }) => (g, t) => { fillAll(g, [[0, '#0d110a'], [0.6, '#1c2315'], [1, '#0b0e07']]); const m = seg(t, tf - 0.2, tf + 0.7), y = lerp(FY, 1330, m); glow(g, W / 2, y, 900, C.or, 0.32 * flick(t)); embers(g, W / 2, y, lerp(1.1, 1.5, m), 1, t, { sparks: 2, flames: 0.8 });
  const a = 1 - m; for (let i = 6; i >= 0; i--) { const st = t0 + 0.35 + i * 0.26, on = seg(t, st, st + 0.5, outC) * a, z = Math.pow(0.74, i + 1), x = W / 2 + Math.sin(i * 1.25 + 0.7) * 330 * z * 1.2, yy = 860 + (y - 860) * z; if (on > 0) embers(g, x, yy, 0.95 * z * (0.7 + 0.3 * on), on, t + i, { sparks: 0.4, flames: 0.7, seed: i * 7, halo: 1.2 }); }
  if (m > 0) { g.textAlign = 'center'; const k = seg(t, tf + 0.2, tf + 0.9, outC); g.save(); g.globalAlpha = k; g.translate(W / 2, 880 + 40 * (1 - k)); g.fillStyle = C.lime; g.font = '900 132px "Inter Tight"'; g.fillText('O BAIANO', 0, 0); g.fillStyle = C.cream; g.fillText('CRISTÃO', 0, 146); g.font = '800 40px "Inter Tight"'; g.fillText('™', 292, 82); g.font = '600 38px "Inter Tight"'; g.fillStyle = C.soft; g.fillText(ref, 0, 226); g.restore(); } };

// Título da capa: até 3 linhas curtas. A linha com * sai em verde-limão e maior. Fica dentro do corte 3:4 do perfil
export const tituloCapa = (g, linhas) => { const sh = g.createLinearGradient(0, 120, 0, 860); for (let q = 0; q <= 16; q++) sh.addColorStop(q / 16, `rgba(10,13,7,${(0.55 * Math.sin((q / 16) * Math.PI) ** 2).toFixed(3)})`); g.fillStyle = sh; g.fillRect(0, 120, W, 740); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let y = 338 - 126;
  linhas.forEach((s) => { const hi = s[0] === '*', txt = s.replace(/^\*/, ''); let z = hi ? 158 : 122; g.font = `800 ${z}px "Inter Tight"`; const w = g.measureText(txt).width; if (w > 900) { z *= 900 / w; g.font = `800 ${z}px "Inter Tight"`; } y += hi ? 148 : 126; g.shadowColor = hi ? rgba(C.lime, 0.4) : 'rgba(0,0,0,.75)'; g.shadowBlur = hi ? 40 : 26; g.fillStyle = hi ? C.lime : C.cream; g.fillText(txt, 540, y); g.shadowBlur = 0; }); };
