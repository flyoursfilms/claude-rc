#!/bin/bash
# Prepara o 3D (Blender como biblioteca do Python). Baixa uns 400 MB na primeira vez. uso: bash instala.sh [pasta-do-ambiente]
set -e
V=${1:-${BAIANO3D:-$HOME/.baiano3d}}
[ -x "$V/bin/python" ] && "$V/bin/python" -c 'import bpy, scipy, pathops' 2>/dev/null && { echo "PYTHON=$V/bin/python"; exit 0; }
command -v uv >/dev/null || python3 -m pip install -q uv 2>/dev/null || python3 -m pip install -q --break-system-packages uv
uv venv -q --allow-existing --python 3.11 "$V"                 # o bpy 4.5 só existe para Python 3.11
uv pip install -q --python "$V/bin/python" bpy==4.5.18 numpy scipy pillow fonttools brotli skia-pathops
"$V/bin/python" -c 'import bpy, scipy, pathops; print("Blender", bpy.app.version_string)'
echo "PYTHON=$V/bin/python"
