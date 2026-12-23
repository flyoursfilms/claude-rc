# Carrossel "Não é só cansaço"

7 slides, 1080×1350. Nenhuma imagem de IA e nenhuma foto: morro, grama, cama, pedra, haltere, balão, porta, mesa e livro são geometria 3D escrita em Python (Blender como biblioteca). Os céus são desenhados em numpy. O texto é HTML e fica entre o céu e a cena, por isso os objetos passam na frente das letras.

| Arquivo | O que faz |
|---|---|
| `carrossel.html`, `carrossel.css` | texto e posição. **Para mudar uma frase, só mexa aqui** |
| `cenas/cenas.py` | as 7 cenas: câmera, luz e o que aparece |
| `cenas/objetos.py`, `cenas/mundo.py` | os objetos; o morro, a grama e a luz |
| `cenas/tecidos.py` | simula edredom, manta, travesseiros e toalha (resultado em `cenas/cache/`) |
| `cenas/ceu.py` | os céus |
| `imagens/` | cenas e céus já renderizados |
| `monta.mjs`, `confere.mjs` | junta tudo em PNG; confere contraste, margem e letra escondida |
| `pronto/` | os 7 slides finais, a visão geral e a legenda do post |

## Mudar só o texto
```bash
node monta.mjs pronto/ && node confere.mjs
```
Atenção à cedilha: se um objeto cobrir o "Ç", a palavra muda ("FORÇA" vira "FORCA"). Por isso ela é repetida na frente da cena, com a classe `frente`.

## Refazer uma cena
```bash
python3.11 -m venv v && v/bin/pip install bpy==4.5.18 numpy pillow
v/bin/python cenas/cenas.py 4 teste.webp 400 16              # prévia em segundos
v/bin/python cenas/cenas.py 4 imagens/cena4.webp 1080 100    # final, uns 3 minutos
```
A arte da capa do guia (`cenas/capa-guia.jpg`) foi tirada da página 1 do PDF.
