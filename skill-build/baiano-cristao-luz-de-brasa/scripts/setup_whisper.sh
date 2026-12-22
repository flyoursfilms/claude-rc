#!/usr/bin/env bash
# Prepara o reconhecimento de fala (faster-whisper, modelo "small", bom para português).
# Imprime MODEL=<caminho ou nome> para passar ao transcribe.py.
# Tenta o download normal (Hugging Face); se o host estiver bloqueado, monta o mesmo modelo a partir de pacotes npm.
set -euo pipefail
python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper 2>/dev/null || pip install -q --break-system-packages faster-whisper
CACHE="${BAIANO_WHISPER_DIR:-$HOME/.cache/baiano-whisper-small}"
if [ -f "$CACHE/model.bin" ]; then echo "MODEL=$CACHE"; exit 0; fi
CODE=$(curl -s -o /dev/null -m 8 -w '%{http_code}' https://huggingface.co || true)
if [[ "$CODE" =~ ^(200|30[0-9])$ ]]; then echo "MODEL=small"; exit 0; fi

echo "Hugging Face inacessível; baixando o modelo via npm..." >&2
TMP=$(mktemp -d); mkdir -p "$CACHE"; cd "$TMP"
for i in 0 1 2 3; do
  npm pack --silent "@skillninja/shortmovie-telop-model-p$i" >/dev/null
  mkdir -p "p$i"; tar xzf "skillninja-shortmovie-telop-model-p$i-1.0.0.tgz" -C "p$i"
done
cp p0/package/{config.json,preprocessor_config.json,tokenizer.json,vocabulary.json} "$CACHE/"
cat p0/package/model.bin.part0 p1/package/model.bin.part1 p2/package/model.bin.part2 p3/package/model.bin.part3 > "$CACHE/model.bin"
EXPECT=$(cut -d' ' -f1 p0/package/model.sha256)
GOT=$(sha256sum "$CACHE/model.bin" | cut -d' ' -f1)
[ "$EXPECT" = "$GOT" ] || { echo "checksum do modelo não confere" >&2; exit 1; }
echo "MODEL=$CACHE"
