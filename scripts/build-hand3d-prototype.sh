#!/usr/bin/env bash
# This target never invokes the main app build or uses its source, key, or intermediates.
set -euo pipefail
cd "$(dirname -- "$0")/.."
[[ $# == 2 ]] || { echo 'usage: build-hand3d-prototype.sh THREE_TAR GOOGLE_MAVEN_CACHE' >&2; exit 2; }
tarball=$(realpath "$1")
deps=$(realpath "$2")
: "${ANDROID_SDK_ROOT:?Set ANDROID_SDK_ROOT to an installed Android SDK.}"
sdk=$(realpath "$ANDROID_SDK_ROOT")
tools="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
[[ -s "$jar" && -x "$tools/aapt2" ]] || { echo 'Android platform and build-tools 35 are required.' >&2; exit 1; }
webkit="$deps/webkit-1.4.0.aar"
annotations="$deps/annotation-1.1.0.jar"
(
  cd "$deps"
  sha256sum --check --strict - <<'SUMS'
1a11b20aac1352de72da5366b76682ce8ba6b9b0bef16a76bb3df41a9db89197  webkit-1.4.0.aar
d38d63edb30f1467818d50aaf05f8a692dea8b31392a049bfa991b159ad5b692  annotation-1.1.0.jar
SUMS
)
version=r150
case $(basename "$tarball") in
  three-0.150.0.tgz) ;;
  three-0.128.0.tgz) version=r128 ;;
  *) echo 'Only the exact pinned r150/r128 tarballs are accepted.' >&2; exit 2 ;;
esac
mkdir -p .local out
build=$(mktemp -d "$PWD/.local/hand3d-native.${version}.XXXXXX")
trap 'rm -rf -- "$build"' EXIT
mkdir -p "$build"/{assets,classes,dex}
scripts/stage-hand3d-prototype.sh "$tarball" "$build/assets"
cp -R prototypes/hand3d/android/licenses "$build/assets/androidx-licenses"
if [[ -n "${WORDHARBOR_KEEP_STAGED:-}" ]]; then
    mkdir -p "$WORDHARBOR_KEEP_STAGED"
    cp -a "$build/assets/." "$WORDHARBOR_KEEP_STAGED/"
fi
python3 - "$webkit" "$build/loader.jar" <<'PY'
from io import BytesIO
from zipfile import ZipFile, ZIP_DEFLATED
import sys
with ZipFile(sys.argv[1]) as aar, ZipFile(BytesIO(aar.read('classes.jar'))) as jar, ZipFile(sys.argv[2], 'w', ZIP_DEFLATED) as out:
    names = sorted(n for n in jar.namelist() if n.endswith('.class') and (
        n.startswith('androidx/webkit/WebViewAssetLoader') or n.startswith('androidx/webkit/internal/AssetHelper')
    ))
    if len(names) != 8:
        raise SystemExit('Unexpected AndroidX loader class set')
    for name in names:
        out.writestr(name, jar.read(name))
PY
manifest=prototypes/hand3d/android/AndroidManifest.xml
if [[ $version == r128 ]]; then
    manifest="$build/AndroidManifest.xml"
    sed -e 's/package="studio.wordharbor.hand3d"/package="studio.wordharbor.hand3d.compat"/' \
        -e 's/0.2.0-hand3d-r150/0.2.0-hand3d-r128/' -e 's/手 3D 试作"/手 3D 兼容试作"/' \
        prototypes/hand3d/android/AndroidManifest.xml > "$manifest"
fi
"$tools/aapt2" link -o "$build/base.apk" --manifest "$manifest" -I "$jar" -A "$build/assets"
sources=prototypes/hand3d/android/java/studio/wordharbor/hand3d/PilotActivity.java
if command -v javac >/dev/null; then
    javac --release 8 -classpath "$jar:$annotations:$build/loader.jar" -d "$build/classes" "$sources"
else
    java -jar "${ECJ_JAR:-$sdk/ecj.jar}" -source 8 -target 8 -bootclasspath "$jar" \
      -classpath "$annotations:$build/loader.jar" -d "$build/classes" "$sources"
fi
find "$build/classes" -name '*.class' -print > "$build/d8-input-list"
"$tools/d8" --min-api 24 --lib "$jar" --classpath "$annotations" --output "$build/dex" \
   "$build/loader.jar" @"$build/d8-input-list"
(cd "$build/dex" && zip -q -0 ../base.apk classes.dex)
"$tools/zipalign" -f -p 4 "$build/base.apk" "$build/aligned.apk"
# Dedicated pilot key only; deliberately do not accept the main project's key override.
key="$PWD/.local/hand3d-pilot.keystore"
if [[ ! -f "$key" ]]; then
    (umask 077; keytool -genkeypair -storetype PKCS12 -keystore "$key" -storepass android -keypass android \
      -alias hand3dpreview -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=WordHarbor Hand 3D Pilot,O=Independent Preview,C=CN')
fi
apk=${WORDHARBOR_APK_PATH:-out/WordHarbor-Hand-3D-Prototype-${version}.apk}
"$tools/apksigner" sign --ks "$key" --ks-key-alias hand3dpreview \
    --ks-pass pass:android --key-pass pass:android --out "$apk" "$build/aligned.apk"
"$tools/zipalign" -c -p 4 "$apk"
"$tools/apksigner" verify --verbose --print-certs "$apk"
if "$tools/aapt2" dump permissions "$apk" | grep -q 'uses-permission'; then
    echo 'Pilot APK must request no Android permissions.' >&2; exit 1
fi
"$tools/aapt2" dump badging "$apk" | sed -n '1p;/^sdkVersion:/p;/^targetSdkVersion:/p'
sha256sum "$apk"
