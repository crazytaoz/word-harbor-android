#!/usr/bin/env bash
# Reproducible local assets for WebView and the desktop test. Never fetches at build time.
set -euo pipefail
root=$(cd "$(dirname -- "$0")/.." && pwd)
cd "$root"
[[ $# == 2 ]] || { echo 'usage: stage-hand3d-prototype.sh /path/to/three-0.150.0.tgz OUTPUT_DIR' >&2; exit 2; }
: "${ESBUILD_BIN:=esbuild}"
[[ $("$ESBUILD_BIN" --version) == 0.25.4 ]] || { echo 'Supply esbuild 0.25.4 via ESBUILD_BIN.' >&2; exit 1; }
dest=$(realpath -m "$2")
mkdir -p "$dest/vendor" "$dest/gestures"
tarball=$(realpath "$1")
compat=''
if [[ $(basename "$tarball") == three-0.150.0.tgz ]]; then
    compat=$(realpath "${HAND3D_COMPAT_TAR:-$(dirname "$tarball")/three-0.128.0.tgz}")
fi
python3 - "$tarball" "$dest" "$compat" <<'PY'
import base64, hashlib, sys, tarfile
from pathlib import Path
src, dest = map(Path, sys.argv[1:3])
pinned = {
    'three-0.150.0.tgz': '12oqqBZom9fb5HtX3rD8qPVnamojuiN5Os7r0x8s3HQ+WHRwnEyzl2XU3aEKocsDkG++rkE9+HWzx77O59NXtw==',
    'three-0.128.0.tgz': 'i0ap/E+OaSfzw7bD1TtYnPo3VEplkl70WX5fZqZnfZsE3k3aSFudqrrC9ldFZfYFkn1zwDmBcdGfiIm/hnbyZA==',
}
def checked_archive(path, license_name):
    if path.name not in pinned or base64.b64encode(hashlib.sha512(path.read_bytes()).digest()).decode() != pinned[path.name]:
        raise SystemExit('Three.js archive name or SHA-512 is not the pinned official npm release: '+str(path))
    with tarfile.open(path, 'r:gz') as archive:
        (dest/'vendor'/license_name).write_bytes(archive.extractfile('package/LICENSE').read())
checked_archive(src, 'LICENSE-three.txt')
if sys.argv[3]:
    compat = Path(sys.argv[3])
    if compat.name != 'three-0.128.0.tgz':
        raise SystemExit('The WebGL 1 compatibility bundle must be exact r128')
    checked_archive(compat, 'LICENSE-three-r128.txt')
PY
build_three(){
    tar -xOzf "$1" package/build/three.js |
      "$ESBUILD_BIN" --target=chrome78 --charset=utf8 --minify --legal-comments=inline > "$2"
}
build_three "$tarball" "$dest/vendor/three.js"
if [[ -n "$compat" ]]; then
    build_three "$compat" "$dest/vendor/three-r128.js"
else
    rm -f "$dest/vendor/"{three-r128.js,LICENSE-three-r128.txt}
fi
cat app/assets/{hand,rhythm}.js prototypes/hand3d/{graphics,scene,preview}.js |
  "$ESBUILD_BIN" --target=chrome78 --charset=utf8 --minify --legal-comments=inline > "$dest/hand3d.js"
cp prototypes/hand3d/{index.html,preview.css} "$dest/"
node - "$dest" <<'JS'
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const dest=process.argv[2];
const art=vm.runInNewContext(fs.readFileSync('app/assets/hand.js','utf8')+'\n;HandArt;');
for(const key of ['fist','victory','palm','character']){
  const svg=art.icon(key).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" ');
  fs.writeFileSync(path.join(dest,'gestures',key+'.svg'),svg);
}
JS
(cd "$dest" && sha256sum index.html preview.css hand3d.js vendor/* gestures/{fist,victory,palm,character}.svg > SHA256SUMS)
