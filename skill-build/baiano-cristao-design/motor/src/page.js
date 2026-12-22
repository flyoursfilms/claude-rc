import { init } from './kit.js'; import { cabecas } from './palco.js'; import pecas from 'pecas';
const TAM = { feed: [1080, 1350], quadrado: [1080, 1080], story: [1080, 1920] };
window.boot = async () => { await Promise.all([...document.fonts].map((f) => f.load())); init(); return pecas.map((p) => ({ id: p.id, w: TAM[p.formato || 'feed'][0], h: TAM[p.formato || 'feed'][1] })); };
window.monta = async (id) => {
  const p = pecas.find((q) => q.id === id), [w, h] = TAM[p.formato || 'feed']; cabecas.length = 0;
  document.body.innerHTML = `<div class="peca ${p.tema || 'escuro'} ${p.formato || 'feed'}" style="width:${w}px;height:${h}px"><canvas width="${w}" height="${h}"></canvas><div class="txt">${p.html}</div></div>`;
  const g = document.querySelector('canvas').getContext('2d'); g.save(); p.cena(g, w, h); g.restore(); await Promise.all([...document.images].map((i) => i.decode()));
  // medidas para a conferência
  const T = [...document.querySelectorAll('[data-t]')].map((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const L = []; [...r.getClientRects()].filter((q) => q.width > 2).forEach((q) => { const a = L.find((k) => Math.abs((k.y + k.h / 2) - (q.y + q.height / 2)) < q.height * 0.4); if (a) { const x1 = Math.max(a.x + a.w, q.right); a.x = Math.min(a.x, q.x); a.w = x1 - a.x; } else L.push({ x: q.x, y: q.y, w: q.width, h: q.height }); });
    // última linha com uma palavra só
    const pal = e.textContent.trim().split(/\s+/); let viuva = false; if (e.dataset.t === 'corpo' && L.length > 1) { const s = document.createElement('canvas').getContext('2d'), cs = getComputedStyle(e); s.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; viuva = L.at(-1).w < s.measureText(pal.at(-1)).width * 1.15; }
    const quebrou = e.dataset.t === 'titulo' && [...e.querySelectorAll('.l')].filter((l) => l.offsetHeight > parseFloat(getComputedStyle(l).lineHeight) * 1.5).map((l) => l.innerText); const leve = [...e.querySelectorAll('.leve')], tam = parseFloat(getComputedStyle(leve[0] || e).fontSize); return { t: e.dataset.t, fixo: !!e.closest('.semanas'), texto: e.innerText.replace(/\s+/g, ' ').trim(), tam, maior: parseFloat(getComputedStyle(e).fontSize), cor: getComputedStyle(e).color, linhas: L, viuva, quebrou: quebrou || [] };
  });
  return { T, cabecas: [...cabecas], tema: p.tema || 'escuro', formato: p.formato || 'feed', palavras: T.filter((t) => !t.fixo).reduce((a, t) => a + t.texto.split(' ').length, 0) };
};
// Lê os pixels: contraste atrás de cada linha (imagem sem texto) e área do limão (imagem pronta)
const pix = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g; };
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
window.pixels = async (nua, pronta, T) => {
  const g = await pix(nua), con = T.map((t) => { const [r, gg, b] = t.cor.match(/[\d.]+/g).map(Number), Lt = lum(r, gg, b); let pior = 99; t.linhas.forEach((l) => { const x = Math.max(0, l.x | 0), y = Math.max(0, l.y | 0), d = g.getImageData(x, y, Math.max(1, l.w | 0), Math.max(1, l.h | 0)).data, v = []; for (let i = 0; i < d.length; i += 28) { const Lb = lum(d[i], d[i + 1], d[i + 2]); v.push((Math.max(Lt, Lb) + 0.05) / (Math.min(Lt, Lb) + 0.05)); } v.sort((a, c) => a - c); pior = Math.min(pior, v[Math.floor(v.length * 0.05)] ?? 99); }); return +pior.toFixed(1); });
  const q = await pix(pronta), d = q.getImageData(0, 0, q.canvas.width, q.canvas.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 190 && d[i + 1] > 225 && d[i + 2] < 90) n++; return { con, limao: +((n / (d.length / 4)) * 100).toFixed(1) };
};
window.folha = async (imgs, cols, w, gap = 24) => { const I = await Promise.all(imgs.map(async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; })); const rows = []; I.forEach((im, i) => { (rows[Math.floor(i / cols)] ??= []).push(im); }); const hs = rows.map((r) => Math.max(...r.map((i) => (i.height * w) / i.width))); const c = document.createElement('canvas'); c.width = Math.min(cols, I.length) * (w + gap) + (gap || 0) - (gap ? 0 : 0); c.height = hs.reduce((a, b) => a + b + gap, gap); const g = c.getContext('2d'); g.fillStyle = '#1b1d17'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; let y = gap; rows.forEach((r, k) => { r.forEach((im, i) => g.drawImage(im, gap + i * (w + gap), y, w, (im.height * w) / im.width)); y += hs[k] + gap; }); return c.toDataURL('image/png'); };
