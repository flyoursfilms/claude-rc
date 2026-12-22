#!/usr/bin/env python3
"""Gera um rascunho de src/content.ts a partir do words.json.
Uso: draft_phrases.py <words.json> <audio_seconds> <saida content.ts>
Segmenta em frases curtas (<= ~2 s / 6 palavras), marca uma palavra-destaque por frase e sugere uma ilustração.
É só um RASCUNHO: depois, revise à mão (heróis, destaques, ilustrações, texto da capa). Veja SKILL.md, passo 4."""
import json, re, sys

words = json.load(open(sys.argv[1]))
audio_s = float(sys.argv[2])
out = sys.argv[3]

STOP = set("para porque quando como mais muito essa esse isso isto aquilo sobre entre ainda sempre depois antes onde pelo pela mesmo você vocês nosso nossa deles delas então também".split())
HINTS = [  # regex na frase -> ilustração (ver references/icones.md)
    (r"igreja|culto", "Church"), (r"b[ií]blia|escritura|vers[ií]culo|palavra", "OpenBook"),
    (r"jesus|cruz|salva", "CrossRays"), (r"deus|gl[óo]ria|senhor", "Glory"),
    (r"pecad", "Apple"), (r"\bmau\b|\bmal\b|maldade", "Storm"), (r"sozinh|sol[ií]d", "Lonely"),
    (r"verdade|luz|entend|clara", "Bulb"), (r"fug|corr", "Runner"), (r"pris[ãa]o|trancad|escrav", "Padlock"),
    (r"fala|diz|ouv|grit", "Megaphone"), (r"todos|gente|povo|fam[ií]lia", "Crowd"),
    (r"pior|perigo|cuidado|alerta", "Warning"), (r"condena|julg|juiz", "Gavel"), (r"prote|escudo|guard", "Shield"),
    (r"caminho|volt|retorn|convert", "UTurn"), (r"nunca|jamais|n[ãa]o consegue", "NoEntry"),
]
NEUTRAL = ["Bubble", "Target", "Sunrise", "Bulb", "Megaphone", "Shield", "OneStar", "Questions", "Chevrons", "Halo", "Feather", "Verses", "Magnifier", "Blindfold"]

def clean(t): return re.sub(r"[^\wÀ-ÿ]", "", t).lower()

def split_clause(ws):
    """Divide uma oração em pedaços equilibrados de até 5 palavras e ~2 s."""
    n = len(ws)
    span = ws[-1]["start"] - ws[0]["start"]
    k = max(-(-n // 5), 2 if span > 2.0 and n >= 4 else 1)
    size = -(-n // k)
    return [ws[i:i + size] for i in range(0, n, size)]

phrases = []
segs = {}
for w in words:
    segs.setdefault(w.get("seg", 0), []).append(w)
for sw in segs.values():
    # 1) quebra em vírgulas/pausas dentro da frase da transcrição
    clauses, cur = [], []
    for w in sw:
        if cur:
            gap = w["start"] - cur[-1]["end"]
            if gap > 0.35 or (re.search(r"[,;:]$", cur[-1]["text"]) and len(cur) >= 2):
                clauses.append(cur); cur = []
        cur.append(w)
    if cur: clauses.append(cur)
    # 2) junta orações de 1 palavra com a vizinha (os cartões de impacto de 1 palavra você cria à mão na revisão)
    merged = []
    for c in clauses:
        if merged and (len(c) == 1 or len(merged[-1]) == 1) and len(merged[-1]) + len(c) <= 6:
            merged[-1] = merged[-1] + c
        else:
            merged.append(c)
    # 3) divide orações longas
    for c in merged:
        phrases.extend(split_clause(c))

lines, used = [], []
for ph in phrases:
    toks = [w["text"] for w in ph]
    cand = [(len(clean(t)), i) for i, t in enumerate(toks) if len(clean(t)) >= 5 and clean(t) not in STOP]
    if cand:
        i = max(cand)[1]; toks[i] = f"*{toks[i]}*"
    text = " ".join(toks)
    flat = text.lower()
    icon = next((n for rx, n in HINTS if re.search(rx, flat) and n not in used[-3:]), None)
    if not icon:
        icon = next((n for n in NEUTRAL if n not in used[-5:]), NEUTRAL[0])
        NEUTRAL.append(NEUTRAL.pop(NEUTRAL.index(icon)))
    used.append(icon)
    times = ", ".join(f"{w['start']:.2f}" for w in ph)
    lines.append(f'  {{ text: {json.dumps(text, ensure_ascii=False)}, times: [{times}], icon: "{icon}" }},')

open(out, "w").write(f'''// ============================================================================
// CONTENT: o único arquivo que muda entre vídeos (RASCUNHO gerado por draft_phrases.py: revise!).
// ============================================================================
import type {{ Phrase }} from "./data";

/** Segundos em que começa o encerramento: duração do áudio + ~0,4 s. Vídeo total = isto + 3,5 s. */
export const OUTRO_START = {round(audio_s + 0.4, 1)};

/** Texto da capa do Reels (src/Cover.tsx). TODO: reescrever com um gancho curto. */
export const COVER = {{
  stamp: "REPROVADO",
  line1: "VOCÊ",
  line2: "NÃO PRESTA?",
  sub: "A Bíblia explica",
  subAccent: "por quê",
  cta: "ASSISTA ATÉ O FINAL ▶",
}};

/** Uma entrada por frase na tela. *palavra* = destaque laranja, ~palavra~ = riscada. style: "hero" = cartão de impacto (4-6 por vídeo), bg: "orange" | "lime". */
export const PHRASES: Phrase[] = [
{chr(10).join(lines)}
];
''')
print(f"{len(phrases)} frases -> {out}")
