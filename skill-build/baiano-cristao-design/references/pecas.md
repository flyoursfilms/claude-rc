# Catálogo: o que já existe para usar

Tudo sai de `import { ... } from 'brasa'`. As peças do feed têm 1080 × 1350, então pés e brasa ficam entre y 1090 e 1170.
Os cenários prontos do vídeo (`noite`, `tarde`, `court`, `beach`...) têm 1080 × 1920, com a brasa em `FX, FY` (540, 1470): use `g.translate(0, -y0)` para recortar, como em `motor/modelos.js`.

## Palco (`palco.js`)
- `panorama({ dia, costa, sol, hz })` → `P.fundo(g, i)` cenário da página i, `P.fio(g, i)` fagulhas que cruzam os cortes. `dia` 0 noite a 1 manhã; `costa` altura da areia por página (1400 ou mais = só mar); `sol` `[[x no mundo, y, força]]`, com x = página × 1080 + posição.
- `janela(g, x, y, largura, altura, cena)` arco com uma cena dentro. A cena recebe `(g, largura, altura)` já no canto da janela.
- `apoio(g, W, y0, y1, a)` escurece atrás do texto · `sombra(g, x, y, rx, ry, a)` atrás de um rótulo · `desfoque(g, [[x, y, r]], a)` fagulha fora de foco · `acabamento(g, W, H, { emenda })` vinheta e grão.
- `lua(g, x, y, r)` · `muro(g, x0, x1, topo, base)` · `rede(g, x, y, comprimento)` · `crucificacao(g, W, H, { cx, cy, s, base, lados })`.
- `fig` aqui também registra a cabeça, para a conferência avisar se um texto cair em cima.

## Texto (`texto.js`)
`bloco(html, { al: 'centro', pos: 'base', y })` · `titulo('- leve\nforte\n*destaque*', px)` · `corpo` · `ref` · `cta` · `grego(palavra, tradução)` · `rotulo(x, y, forte, fraco)` · `lista([[título, texto, referência, y]], x)` · `coluna(x, yBase, largura, texto)` · `rodape({ i, n, arrasta })` ou `rodape({ dir: '@obaianocristao' })`.

## Convite do último slide (`oferta.js`)
`cenaGuia(g)` · `oferta({ ponte, virada, tam, texto, botao, onde })`, `onde` = "Link na bio" · `livro(g, x, y, s)` livro aberto aceso.

## Convenções
`g` é o canvas, `t` o instante do fogo (nas peças paradas, fixo em 4.3). `k`, `i`, `a` vão de 0 a 1.

## Tempo e curvas (`core.js`)
`seg(t, ini, fim, curva)` → 0 a 1 entre dois instantes (curva padrão `io`; também `smooth`, `outC`, `inC`). `inv` = o mesmo em linha reta. `lerp(a, b, p)`, `lerpO(poseA, poseB, p)` mistura poses,
`back(p)` passa e volta (pop), `flick(t)` tremor do fogo, `hash(n)` "aleatório" fixo, `noise(x)`, `mix(cor1, cor2, p)`, `rgba(cor, a)`.

## Cenários (`cenarios.js`)
`tarde(g, t, k)` fim de tarde · `noite(g, t)` · `forno(g, t, k)` escuro com calor embaixo, para objeto de perto · `hills(g, y, altura, semente, cor, corFundo)` · `terra(g, y, k, { luz })` chão ·
`FX, FY` lugar da brasa · `ALTO` luz do alto para `lit`.
Em `kit.js` também: `sea`, `beach`, `sand` (praia), `court` (pátio à noite), `boat`, `peixe`, `pao`, `ovelha`, `stars`, `glow`, `fillAll`, `vgrad`.

## Pessoas
```js
fig(g, x, yDoPé, escala, pose, roupa, { x: FX, y: FY - 60, i: flick(t), r: 700, dark: 0.62, face: 1, sky: 0.4, skyc: '#ffe7b8' })
```
- escala: 1.8 fundo, 4.4 meio, 5.5 a 6.2 perto. `face: -1` olha para a esquerda. `i` força da luz do fogo, `sky` luz do céu.
- **Roupas**: `JESUS`, `PEDRO`, `MOD` (hoje), `GENTE[0..6]`, `ABRAO`, `JO`. Nova roupa: `{ robe, mantle, skin, hair, beard: 1, long: 1, hood: 1, belt }`.
- **Poses** `PZ`: `stand warm sad kneel sit curl point row leap arms levar alto mostra empurra mao olha`. Ajuste assim: `{ ...PZ.stand, aF: [30, -70] }` (`aF`/`aB` = mão da frente/de trás, em unidades de 100 = altura; y negativo é para cima).
- `breathe(pose, t)` respira; `anda(pose, t, v)` caminha (v 0 parado, 1 andando). Vista sempre: `anda(breathe(pose, t), t, v)`.

## Fogo e luz
`embers(g, x, y, escala, k, t, { flames, sparks })` brasa · `chama(g, x, y, s, k, t, semente)` chama pequena, tocha · `raio(g, x, y0, y1, larguraTopo, larguraBase, a)` luz do alto ·
`glow(g, x, y, raio, cor, a)` · `faiscas(g, x, y, tInicio, t, n, velocidade)` · `poeira(g, x, y, tInicio, t, largura)` · `nuvem(g, x, y, s, a, clara)`.

## Objetos (`objetos.js`)
`torre(g, M)` com `M = medidas(x, base, largura, andares)`, `torreLuz`, `tochas`, `guindaste`, `tijolo(g, x, y, w, h, { texto, letra, calor, queima, racha, frio })`, `tijolinho`, `carroca`, `arca`, `tenda`, `pergaminho`.

**Objeto novo**: desenhe em cores médias e passe por `lit`, que escurece e ilumina como os personagens:
```js
lit(g, x0, y0, largura, altura, (q) => { q.translate(540, 1300); meuObjeto(q); }, { dark: 0.6, luz: [{ x: FX, y: FY - 60, r: 760, i: flick(t), fio: 4 }, { ...ALTO, i: luzDoAlto }] });
```

