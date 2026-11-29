#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk=${ANDROID_SDK_ROOT:-"$PWD/.local/sdk"}
jar="$sdk/platforms/android-35/android.jar"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/classes" build
if command -v javac >/dev/null; then
    javac --release 8 -classpath "$jar" -d "$tmp/classes" tests/AndroidGesture.java
else
    java -jar "${ECJ_JAR:-.local/ecj.jar}" -source 8 -target 8 -bootclasspath "$jar" \
        -d "$tmp/classes" tests/AndroidGesture.java
fi
"$sdk/build-tools/35.0.0/d8" --min-api 24 --lib "$jar" --output "$tmp" "$tmp/classes/AndroidGesture.class"
cp "$tmp/classes.dex" build/android-gesture.dex
