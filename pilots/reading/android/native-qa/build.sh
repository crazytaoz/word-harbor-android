#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../../.."
p="$PWD/pilots/reading/android"
sdk=${ANDROID_SDK_ROOT:-"$PWD/../android-sdk"}; sdk="$(realpath "$sdk")"
tools="$sdk/build-tools/35.0.0"
android="$sdk/platforms/android-35/android.jar"
ecj=${ECJ_JAR:-"$sdk/ecj.jar"}
cache=${READING_DEPS:-"$PWD/.local/reading-deps"}; cache="$(realpath "$cache")"
runtime=${PILOT_NATIVE_RUNTIME:-1.13.5}
case "$runtime" in
  1.13.5) variant=;;
  asr123) variant=-asr123;;
  *) echo 'No separate diagnostic APK is staged for this runtime.' >&2; exit 2;;
esac
out=${READING_OUT:-"$PWD/.local/reading-android-output$variant"}; out="$(realpath "$out")"
if [[ "$runtime" == asr123 && "$out" == "$PWD/.local/reading-android-output" ]]; then exit 2; fi
b=$(mktemp -d "$out/qa.XXXXXXXX"); trap 'rm -rf "$b"' EXIT
mkdir -p "$b"/{assets,classes,dex}
effect='asetrate=26000,aresample=24000,atempo=.84,adelay=200,apad=pad_dur=0.22'
ffmpeg -nostdin -v error -i app/assets/audio/mu.mp3 -t 0.85 -af "$effect" -ac 1 -ar 16000 -f s16le "$b/assets/mu.pcm"
ffmpeg -nostdin -v error -i app/assets/audio/shou.mp3 -t 0.89 -af "$effect" -ac 1 -ar 16000 -f s16le "$b/assets/shou.pcm"
ffmpeg -nostdin -v error -i app/assets/audio/muguang.mp3 -af "$effect" -ac 1 -ar 16000 -f s16le "$b/assets/muguang.pcm"
if [[ "$runtime" == asr123 ]]; then
  asr=${READING_ASR123_DIR:-"$PWD/.local/reading-deps/asr123"}
  cp "$asr/sherpa-classes.jar" "$b/sherpa.jar"
  echo "704c3df2b552451f2267fbee974cde21cc871bb918b0ac1c307f5588c50de257  $b/sherpa.jar"|sha256sum -c
else
  unzip -p "$cache/sherpa.aar" classes.jar >"$b/sherpa.jar"
fi
java -jar "$ecj" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$android" -cp "$b/sherpa.jar:$cache/kotlin.jar" -d "$b/classes" "$p/native-qa/PilotInstrument.java" "$p/src/studio/wordharbor/reading/ReadingLogic.java"
find "$b/classes" -name '*.class' ! -name 'ReadingLogic*' > "$b/classes-list"
"$tools/d8" --min-api 24 --lib "$android" --classpath "$b/classes" --classpath "$b/sherpa.jar" --classpath "$cache/kotlin.jar" --output "$b/dex" "@$b/classes-list"
"$tools/aapt2" link -o "$b/base.apk" --manifest "$p/native-qa/AndroidManifest.xml" -I "$android" -A "$b/assets" -0 pcm
(cd "$b/dex" && zip -0q ../base.apk classes*.dex)
"$tools/zipalign" -f 4 "$b/base.apk" "$b/aligned.apk"
"$tools/apksigner" sign --ks "$out/standalone-reading-test-only.p12" --ks-key-alias readingtest --ks-pass pass:android --key-pass pass:android --v4-signing-enabled false --out "$out/reading-internal-qa-only.apk" "$b/aligned.apk"
