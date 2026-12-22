// Motor do estilo "Luz de brasa": legenda palavra por palavra, câmera contínua, emendas, vinheta e grão.
// Não muda de vídeo para vídeo. O conteúdo (falas, cenas, câmera) vem do arquivo do vídeo.
import { W, H, clamp, lerp, inv, smooth, outC, io, seg, hash, rgba } from './core.js';
import { C, buf, vgrad, grain, init } from './kit.js';

// falas: [texto com *destaque, referência opcional]. " | " força a quebra da legenda naquele ponto. As palavras são casadas, em ordem, com a transcrição.
export const casar = (falas, palavras, fim) => {
  let k = 0;
  const P = falas.map(([txt, ref]) => ({ ref, words: txt.split(' ').reduce((L, w) => { if (w === '|') L.at(-1).quebra = true; else L.push({ w: w.replace(/^\*/, ''), hi: w[0] === '*', t: palavras[k++]?.start }); return L; }, []) }));
  if (k !== palavras.length) throw new Error(`as falas têm ${k} palavras e a transcrição tem ${palavras.length}`);
  P.forEach((p) => { p.t0 = p.words[0].t; }); P.forEach((p, i) => { p.t1 = P[i + 1]?.t0 ?? fim; });
  return P;
};

// Divide cada fala em blocos de até 3 palavras: respeita a pontuação, não termina em palavra solta
// ("a", "de", "que"...) e não separa um destaque no meio
const FRACAS = new Set('a o as os e é um uma de da do das dos em no na nos nas num numa que pra pro por com sem não só mais seu teu tão eu eles se te'.split(' '));
export const MAX = 3;
export const blocos = (PHR) => PHR.flatMap((p, fala) => {
  const w = p.words, n = w.length, limpa = (s) => s.toLowerCase().replace(/[^\p{L}]/gu, ''), custo = (i, j) => { // bloco [i, j)
    const q = j - i, u = w[j - 1], fim = j === n; let c = 1; if (q === 1 && n > 1) c += 1.6; const dura = (fim ? p.t1 : w[j].t) - w[i].t; if (dura < 0.5) c += (0.5 - dura) * 8;
    if (!fim) { if (/[.,:;!?…]["”]?$/.test(u.w)) c -= 1.2; else if (FRACAS.has(limpa(u.w))) c += 1.5; if (u.hi && w[j].hi) c += 2.5; } for (let k = i; k < j - 1; k++) if (w[k].quebra) c += 99; else if (/[.:;!?…]["”]?$/.test(w[k].w)) c += 3; else if (/,$/.test(w[k].w)) c += 0.7; return c; };
  const D = [0], de = [0]; for (let j = 1; j <= n; j++) { D[j] = Infinity; for (let i = Math.max(0, j - MAX); i < j; i++) { const c = D[i] + custo(i, j); if (c < D[j]) { D[j] = c; de[j] = i; } } }
  const B = []; for (let j = n; j > 0; j = de[j]) B.unshift({ fala, words: w.slice(de[j], j), t0: w[de[j]].t });
  // "e", "de", "que"... não ficam sozinhas na tela esperando a palavra seguinte: entram junto com ela
  B.forEach((b, i) => { const [x, y] = b.words; if (y && y.t - x.t > 0.4 && FRACAS.has(limpa(x.w)) && (fala || i)) { b.words[0] = { ...x, t: y.t - 0.3 }; b.t0 = y.t - 0.3; } }); return B;
});

export const estilo = ({ falas, palavras, cenas, camera, cortes = [], fimFalas, dur }) => {
  const PHR = casar(falas, palavras, fimFalas), BLOCOS = blocos(PHR), CUT = new Set(cortes);
  const cam = (t) => { let i = 0; while (i < camera.length - 2 && t >= camera[i + 1][0]) i++; const a = camera[i], b = camera[i + 1]; const p = CUT.has(b[0]) ? 0 : (b[0] - a[0] > 2.6 ? smooth : io)(inv(t, a[0], b[0])); return [1, 2, 3].map((j) => (j === 1 ? Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), p)) : lerp(a[j], b[j], p))); };
  const cena = (g, i, t, tc = t) => { const [z, cx, cy] = cam(tc); g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); cenas[i].fn(g, t); g.restore(); };

  // Legenda: no máximo MAX palavras por vez, uma linha só, cada palavra aparece quando é falada
  const legenda = (g, t) => {
    if (t > fimFalas) return; let i = BLOCOS.length - 1; while (i > 0 && t < BLOCOS[i].t0 - 0.1) i--;
    const b = BLOCOS[i], prox = BLOCOS[i + 1], ult = b.words.at(-1).t, fim = prox ? prox.t0 : fimFalas; let size = 86; const fonte = () => { g.font = `800 ${size}px "Inter Tight"`; }; fonte(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    const mede = () => { const esp = size * 0.24; let x = 0; const p = b.words.map((w) => { const o = { ...w, x, W: g.measureText(w.w).width }; x += o.W + esp; return o; }); return [p, x - esp]; }; let [ws, tot] = mede(); if (tot > 930) { size *= 930 / tot; fonte(); [ws, tot] = mede(); }
    // se vem uma pausa, o texto some suave; se a fala continua, troca seca
    const pausa = fim - ult > 0.75, out = pausa ? 1 - seg(t, fim - 0.28, fim - 0.12, smooth) : 1, y = 345;
    const sh = g.createLinearGradient(0, 60, 0, 640); for (let q = 0; q <= 16; q++) sh.addColorStop(q / 16, `rgba(10,13,7,${(0.36 * Math.sin((q / 16) * Math.PI) ** 2).toFixed(3)})`); g.fillStyle = sh; g.globalAlpha = 1; g.fillRect(0, 60, W, 580);
    ws.forEach((w, j) => { const k = i === 0 ? 1 : outC(inv(t, w.t - (j ? 0.1 : 0.22), w.t + (j ? 0.16 : 0.04))); if (k <= 0) return; g.globalAlpha = out * k * (i === 0 && t < w.t - 0.05 ? 0.82 : 1); const x = (W - tot) / 2 + w.x, yy = y + 22 * (1 - k); if (w.hi) { g.shadowColor = rgba(C.lime, 0.35); g.shadowBlur = 26; } else { g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16; } g.fillStyle = w.hi ? C.lime : C.cream; g.fillText(w.w, x, yy); g.shadowBlur = 0; });
    const f = PHR[b.fala]; if (f.ref) { const k = seg(t, f.t0 + 0.15, f.t0 + 0.5) * (1 - seg(t, f.t1 - 0.28, f.t1 - 0.12, smooth)); g.globalAlpha = k; g.font = '600 34px "Inter Tight"'; g.textAlign = 'center'; g.fillStyle = C.soft; g.shadowColor = '#000'; g.shadowBlur = 10; g.fillText(f.ref, W / 2, y + 62); g.shadowBlur = 0; } g.globalAlpha = 1;
  };

  const draw = (g, t, { semLegenda = false } = {}) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    let i = cenas.length - 1; while (t < cenas[i].t) i--; cena(g, i, t);
    if (i > 0 && cenas[i].fusao) { const p = inv(t, cenas[i].t, cenas[i].t + cenas[i].fusao); if (p < 1) { const [c, q] = buf('x', W, H); const tt = cenas[i].t - 0.001; q.save(); cena(q, i - 1, tt); q.restore(); g.globalAlpha = 1 - smooth(p); g.drawImage(c, 0, 0); g.globalAlpha = 1; } }
    const v = g.createRadialGradient(W / 2, 1000, 500, W / 2, 1000, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H); if (!semLegenda) legenda(g, t);
    const fr = Math.round(t * 30); g.globalAlpha = 0.055; g.globalCompositeOperation = 'overlay'; for (let x = 0; x < 4; x++) for (let y = 0; y < 5; y++) g.drawImage(grain, x * 512 - Math.floor(hash(fr) * 512), y * 512 - Math.floor(hash(fr + 7) * 512)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  };
  return { init, draw, dur, PHR, BLOCOS, cenas, fimFalas };
};
