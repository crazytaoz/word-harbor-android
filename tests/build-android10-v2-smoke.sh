#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname -- "$0")/.."
sdk=${ANDROID_SDK_ROOT:-"$PWD/.local/sdk"}
tools="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
key="$PWD/.local/development.keystore"
[[ -f "$key" ]] || { echo 'Build the local v2 development APK first.' >&2; exit 1; }
mkdir -p build out
work=$(mktemp -d "$PWD/build/android10-v2.XXXXXX")
trap 'rm -rf -- "$work"' EXIT
mkdir "$work/classes"
"$tools/aapt2" link --manifest tests/android10-v2/AndroidManifest.xml -I "$jar" -o "$work/base.apk"
javac --release 8 -classpath "$jar" -d "$work/classes" tests/android10-v2/V2RouteSmoke.java
find "$work/classes" -name '*.class' > "$work/classes.list"
"$tools/d8" --min-api 29 --lib "$jar" --output "$work" @"$work/classes.list"
(cd "$work"; zip -q -0 base.apk classes.dex)
"$tools/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
"$tools/apksigner" sign --ks "$key" --ks-key-alias androiddebugkey --ks-pass pass:android --out out/WordHarbor-v2-local-instrumentation.apk "$work/aligned.apk"
"$tools/apksigner" verify out/WordHarbor-v2-local-instrumentation.apk
