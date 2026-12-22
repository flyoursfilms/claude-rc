# Peças prontas

Origem: x 0–1080, y 0–1920. `g` é o canvas, `t` o segundo do vídeo. `k`, `i`, `a` vão de 0 a 1.

## Tempo e curvas (`core.js`)
`seg(t, ini, fim, curva)` → 0 a 1 entre dois instantes (curva padrão `io`; também `smooth`, `outC`, `inC`). `inv` = o mesmo em linha reta. `lerp(a, b, p)`, `lerpO(poseA, poseB, p)` mistura poses,
`back(p)` passa e volta (pop), `flick(t)` tremor do fogo, `hash(n)` "aleatório" fixo, `noise(x)`, `mix(cor1, cor2, p)`, `rgba(cor, a)`.

## Cenários (`cenarios.js`)
`tarde(g, t, k)` fim de tarde · `noite(g, t)` · `forno(g, t, k)` escuro com calor embaixo, para objeto de perto · `hills(g, y, altura, semente, cor, corFundo)` · `terra(g, y, k, { luz })` chão ·
`encerramento({ t0, tf, ref })` · `tituloCapa(g, ['linha', '*destaque'])` · `FX, FY` lugar da brasa · `ALTO` luz do alto para `lit`.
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

## Sons (`som.json` → `efeitos`)
`batida` (f = grave) · `pedra` · `estalo` · `sino` (nota ou lista de notas) · `passagem` (d) · `gota` (f) · `carimbo` · `rolar` (ate) · `subida` (ate) · `brilho` (d) · `confusao` (d).
Todos aceitam `t` (número ou lista), `g` (volume) e `pan` (−1 a 1). Acordes: `Am F C G Dm E Em`.

## Fontes para outras línguas
`"Grego"`, `"Hebraico"` (com `g.direction = 'rtl'`), `"Arabe"`, `"Hindi"`, `"Armenio"`; o resto é `"Inter Tight"` 600, 800 e 900.
