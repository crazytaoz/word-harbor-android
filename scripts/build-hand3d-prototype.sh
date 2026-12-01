#!/usr/bin/env bash
# Stage only the standalone prototype. The public app's assets and package ID stay unchanged.
set -euo pipefail
cd "$(dirname -- "$0")/.."
[[ $# == 1 ]] || { echo 'usage: build-hand3d-prototype.sh /path/to/three-0.160.1.tgz' >&2; exit 2; }
source_tar="$1"
mkdir -p .local out
dir=$(mktemp -d "$PWD/.local/hand3d-build.XXXXXX")
trap 'rm -rf -- "$dir"' EXIT
mkdir -p "$dir/assets/vendor"
export SOURCE_TAR="$source_tar" HAND3D_STAGE="$dir"
python3 - <<'PY'
import base64, hashlib, os, tarfile
from pathlib import Path
from xml.etree import ElementTree as ET

root=Path(os.environ['HAND3D_STAGE'])
src=Path(os.environ['SOURCE_TAR'])
expected='sha512-Bgl2wPJypDOZ1stAxwfWAcJ0WQf7QzlptsxkjYiURPz+n5k4RBDLsq+6f9Y75TYxn6aHLcWz+JNmwTOXWrQTBQ=='
actual='sha512-'+base64.b64encode(hashlib.sha512(src.read_bytes()).digest()).decode()
if actual!=expected:
    raise SystemExit('Three.js archive SHA-512 is not the pinned official npm value')
with tarfile.open(src, 'r:gz') as archive:
    for item, output in [('package/build/three.min.js','three.min.js'),('package/LICENSE','LICENSE-three.txt')]:
        with archive.extractfile(item) as source:
            (root/'assets/vendor'/output).write_bytes(source.read())
for name in ('index.html','preview.css','scene.js','preview.js'):
    (root/'assets'/name).write_bytes((Path('prototypes/hand3d')/name).read_bytes())
for name in ('hand.js','rhythm.js'):
    (root/'assets'/name).write_bytes((Path('app/assets')/name).read_bytes())
ns='http://schemas.android.com/apk/res/android'
ET.register_namespace('android',ns)
manifest=ET.parse('app/AndroidManifest.xml')
manifest.getroot().set('package','studio.wordharbor.hand3d')
for tag in ('uses-permission','uses-feature'):
    for node in list(manifest.getroot().findall(tag)):
        if node.attrib.get('{'+ns+'}name') in ('android.permission.RECORD_AUDIO','android.hardware.microphone'):
            manifest.getroot().remove(node)
manifest.getroot().set('{'+ns+'}versionCode','1')
manifest.getroot().set('{'+ns+'}versionName','0.1-hand3d')
manifest.find('application').set('{'+ns+'}label','字趣港湾：手 3D 试作')
manifest.find('application/activity').set('{'+ns+'}name','studio.wordharbor.MainActivity')
manifest.write(root/'AndroidManifest.xml',encoding='utf-8',xml_declaration=True)
PY
if [[ -n "${WORDHARBOR_KEEP_STAGED:-}" ]]; then
    mkdir -p "$WORDHARBOR_KEEP_STAGED"
    cp -a "$dir/assets/." "$WORDHARBOR_KEEP_STAGED/"
fi
export WORDHARBOR_BUILD_MANIFEST="$dir/AndroidManifest.xml"
export WORDHARBOR_BUILD_ASSETS="$dir/assets"
export WORDHARBOR_KEYSTORE="$PWD/.local/hand3d-preview.keystore"
export WORDHARBOR_APK_PATH="${WORDHARBOR_APK_PATH:-out/WordHarbor-Hand-3D-Prototype.apk}"
bash scripts/build-apk.sh
