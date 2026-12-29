#!/bin/bash
# Monta lib/three.js (biblioteca + extras num arquivo só) a partir do npm. Uso: lib.sh PASTA_DO_PROJETO [versao] [extra ...]
# extra = caminho dentro de three/addons e o que exportar, ex.: "loaders/EXRLoader.js:EXRLoader"
set -e
PROJETO=$(realpath "$1"); VERSAO=${2:-0.188.0}; shift; shift || true
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cd "$T"
npm init -y >/dev/null && npm i "three@$VERSAO" esbuild@0.28.2 --no-audit --no-fund --silent
cat > entrada.js <<'FIM'
export * from 'three';
export { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { SunLight } from 'three/addons/lights/SunLight.js';
export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
export * as Geometrias from 'three/addons/utils/BufferGeometryUtils.js';
FIM
for e in "$@"; do echo "export { ${e##*:} } from 'three/addons/${e%%:*}';" >> entrada.js; done
npx esbuild entrada.js --bundle --minify --format=esm --legal-comments=inline --outfile="$PROJETO/lib/three.js" --log-level=warning
cp node_modules/three/LICENSE "$PROJETO/lib/LICENCA-three.txt"
echo "lib/three.js: three.js $VERSAO, $(du -k "$PROJETO/lib/three.js" | cut -f1) KB"
