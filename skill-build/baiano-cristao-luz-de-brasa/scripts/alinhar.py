#!/usr/bin/env python3
"""Casa o texto aprovado com os tempos da transcrição e escreve o palavras.json do projeto.
uso: alinhar.py narracao.txt transcricao.json projeto/palavras.json
A transcrição erra grafias ("para" no lugar de "pra"); aqui vale sempre a palavra do texto aprovado, com o tempo do áudio.
No fim imprime um rascunho das falas para colar no src/video.js."""
import difflib, json, re, sys, unicodedata
txt = re.sub(r'\[[^\]]*\]', ' ', open(sys.argv[1], encoding='utf8').read()); W = json.load(open(sys.argv[2], encoding='utf8'))
def n(s): return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()) or s
alvo = [w for w in txt.split() if re.search(r'\w', w)]; A = [n(w) for w in alvo]; B = [n(w['text']) for w in W]; tempo = [None] * len(alvo); difs = []
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if op != 'equal': difs.append((W[min(j1, len(W) - 1)]['start'], ' '.join(alvo[i1:i2]) or '—', ' '.join(w['text'] for w in W[j1:j2]) or '—'))
    if i2 > i1 and j2 > j1:
        a, b, m, k = W[j1]['start'], W[j2 - 1]['end'], i2 - i1, j2 - j1
        for q in range(m): tempo[i1 + q] = (W[j1 + q]['start'], W[j1 + q]['end']) if m == k else (a + (b - a) * q / m, a + (b - a) * (q + 1) / m)
for i, t in enumerate(tempo):  # palavra que a transcrição pulou: encaixa entre as vizinhas
    if t is None: a = tempo[i - 1][1] if i else 0.0; prox = next((x[0] for x in tempo[i + 1:] if x), a + .3); tempo[i] = (a, max(a + .05, prox))
alvo = [re.sub(r'"$|"(?=[.,!?…:;]*$)', '”', re.sub(r'^"', '“', w)) for w in alvo]  # aspas retas viram curvas
P = [dict(text=w, start=round(t[0], 3), end=round(t[1], 3)) for w, t in zip(alvo, tempo)]
json.dump(P, open(sys.argv[3], 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(f'{len(P)} palavras do texto, {len(W)} na transcrição, fim da fala em {P[-1]["end"]:.2f} s')
if difs: print('\nConfira ouvindo (texto aprovado → o que a transcrição entendeu):'); [print(f'  {t:6.2f}s  {a}  →  {b}') for t, a, b in difs]
print('\n// rascunho das falas (ponha * nas palavras de destaque e a referência onde houver versículo)\nconst falas = ['); L = []; t0 = None
for p in P:
    t0 = p['start'] if t0 is None else t0; L.append(p['text'])
    if re.search(r'[.:!?…]["”]?$', p['text']): print(f"  ['{' '.join(L)}'], // {t0:.2f}"); L = []; t0 = None
if L: print(f"  ['{' '.join(L)}'], // {t0:.2f}")
print('];')
