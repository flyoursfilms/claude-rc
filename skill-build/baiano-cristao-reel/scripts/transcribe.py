#!/usr/bin/env python3
"""Transcreve um áudio com timestamps por palavra.
Uso: transcribe.py <modelo (caminho ou 'small')> <audio16k.wav> <saida words.json> [idioma=pt]
Decodifica o áudio com ffmpeg (evita um bug do PyAV em alguns ambientes)."""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

model_id, audio_path, out_path = sys.argv[1:4]
lang = sys.argv[4] if len(sys.argv) > 4 else "pt"
raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", audio_path, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
    capture_output=True, check=True,
).stdout
audio = np.frombuffer(raw, np.int16).astype("float32") / 32768
model = WhisperModel(model_id, device="cpu", compute_type="int8")
segments, _ = model.transcribe(audio, language=lang, word_timestamps=True, beam_size=5, vad_filter=False)
words = []
for si, s in enumerate(segments):
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}")
    for w in s.words:
        # "seg" = índice da frase da transcrição; o draft_phrases.py nunca junta palavras de frases diferentes
        words.append({"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "seg": si})
json.dump(words, open(out_path, "w"), ensure_ascii=False, indent=1)
print(f"\n{len(words)} palavras -> {out_path}")
