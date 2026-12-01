#!/usr/bin/env bash
# Build-time only, never called by the Android app. Inputs are pinned public artifacts.
set -euo pipefail
cd "$(dirname "$0")/.."
dest="${WORDHARBOR_READING_RUNTIME:-$PWD/.local/reading-runtime}"
cache="$dest/cache"
mkdir -p "$cache"
origin=https://github.com/crazytaoz/word-harbor-android/releases/download/offline-reading-v0.1.0
sherpa=https://github.com/k2-fsa/sherpa-onnx/releases/download/v1.12.34/sherpa-onnx-static-link-onnxruntime-1.12.34.aar
check(){ printf '%s  %s\n' "$2" "$1" | sha256sum -c; }
get(){
    local url="$1" file="$2" hash="$3"
    if [[ ! -f "$file" ]]; then
        curl --fail --location --silent --show-error --retry 2 --max-time 180 "$url" -o "$file.part"
        check "$file.part" "$hash"
        mv "$file.part" "$file"
    fi
    check "$file" "$hash"
}
arm=WordHarbor-offline-reading-0.1.0-asr123-arm64-v8a.apk
x86=WordHarbor-offline-reading-0.1.0-asr123-x86_64.apk
get "$origin/$arm" "$cache/$arm" e69d3763314e0203cd8d175cfb8ddf3dd50c2ed1d0eda3c69114660ef7601095
get "$origin/$x86" "$cache/$x86" c29e1acc82ea1ef3894cba771a8ecc573b0c8cdd3d7a88ea028bad87d1a0e18e
get "$sherpa" "$cache/official-sherpa-java.aar" f33d7338fb8da12747341b9491d7f9d74e6129af4b0b70d0e6a3f153521cc644
unzip -p "$cache/official-sherpa-java.aar" classes.jar > "$dest/sherpa-classes.jar"
check "$dest/sherpa-classes.jar" 704c3df2b552451f2267fbee974cde21cc871bb918b0ac1c307f5588c50de257
get "https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-stdlib/2.1.10/kotlin-stdlib-2.1.10.jar" "$cache/kotlin.jar" 5f2ac1ca8dc8b37a3f4314e716d36969ebf0227a75181d32699d0a8f645b1c21
cp "$cache/kotlin.jar" "$dest/kotlin.jar"
python3 scripts/prepare-reading-runtime.py "$dest" "$cache/$arm" "$cache/$x86"
