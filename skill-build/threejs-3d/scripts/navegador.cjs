/* Parte comum dos testes: serve a pasta do projeto, abre o Chromium com WebGL por software e espera a cena ficar pronta.
   Aqui o desenho é feito pelo processador: serve para ver a imagem e contar chamadas e triângulos, nunca para medir quadros por segundo. */
const http = require('http'), fs = require('fs'), path = require('path');

const TIPOS = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', woff: 'font/woff', glb: 'model/gltf-binary', gltf: 'model/gltf+json', mp3: 'audio/mpeg', wasm: 'application/wasm' };
const TELAS = {
  mesa: { viewport: { width: 1280, height: 720 } },
  celular: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  deitado: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
  pequeno: { viewport: { width: 568, height: 320 }, hasTouch: true, isMobile: true },
  reel: { viewport: { width: 540, height: 960 } }, // mesma proporção do vídeo 1080x1920
};

function servir(pasta) {
  const raiz = fs.realpathSync(pasta);
  const s = http.createServer((q, r) => {
    const nome = decodeURIComponent(q.url.split(/[?#]/)[0]), alvo = path.join(raiz, nome.endsWith('/') ? nome + 'index.html' : nome);
    if (!alvo.startsWith(raiz + path.sep) || !fs.existsSync(alvo) || !fs.statSync(alvo).isFile()) { r.writeHead(nome === '/favicon.ico' ? 204 : 404); return r.end(); }
    r.writeHead(200, { 'content-type': TIPOS[path.extname(alvo).slice(1)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(alvo).pipe(r);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, fechar: () => s.close() })));
}

async function navegador() {
  let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('playwright-core')); }
  const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
  try { return await chromium.launch({ args }); } catch (e) { if (fs.existsSync('/opt/pw-browsers/chromium')) return chromium.launch({ args, executablePath: '/opt/pw-browsers/chromium' }); throw e; }
}

/* Abre a página e devolve { page, erros, temCena }. nivel força a qualidade antes de carregar. */
async function abrir(nav, url, { tela = 'mesa', nivel = null, escala = 1, espera = 60000, chave = null } = {}) {
  const ctx = await nav.newContext({ ...TELAS[tela], deviceScaleFactor: escala }), page = await ctx.newPage(), erros = [];
  const anota = t => { if (erros.length < 40 && !erros.includes(t)) erros.push(t); };
  page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /THREE|WebGL|GL_|shader/i.test(m.text()) && !/GPU stall|software|swiftshader|KHR_parallel/i.test(m.text()))) anota(`${m.type()}: ${m.text().slice(0, 600)}`); });
  page.on('pageerror', e => anota('exceção: ' + (e.stack || e.message).slice(0, 700)));
  page.on('requestfailed', q => anota('não carregou: ' + q.url())); page.on('response', r => { if (r.status() >= 400) anota(`${r.status()}: ${r.url()}`); });
  await page.goto(url, { waitUntil: 'load' });
  /* espera a cena; se um script falhou, não adianta esperar o minuto inteiro */
  let temCena = false; const fim = Date.now() + espera; let morre = 0;
  while (!temCena && Date.now() < fim) {
    temCena = await page.waitForFunction(() => window.cena?.pronto, null, { timeout: 1000 }).then(() => true, () => false);
    if (!temCena && !morre && erros.some(e => /^exceção|^404: .*\.m?js$/.test(e))) morre = Date.now() + 4000; if (morre && Date.now() > morre) break;
  }
  if (temCena) await page.evaluate(n => { cena.manual(true); if (n !== null) cena.motor.mudarNivel(n); }, nivel);
  return { page, ctx, erros, temCena };
}

/* --nome valor, --nome=valor ou --nome; o resto fica em _ */
function opcoes(padrao = {}) {
  const r = { _: [], ...padrao }, a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) { r._.push(a[i]); continue; }
    const [k, v] = a[i].slice(2).split(/=(.*)/s); r[k] = v !== undefined ? v : a[i + 1] !== undefined && !a[i + 1].startsWith('--') ? a[++i] : true;
  }
  return r;
}
module.exports = { TELAS, servir, navegador, abrir, opcoes };
