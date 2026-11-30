#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
w="$PWD"
sdk=${ANDROID_SDK_ROOT:-"$w/../android-sdk"}
sdk="$(realpath "$sdk")"
tools="$sdk/build-tools/35.0.0"
android="$sdk/platforms/android-35/android.jar"
ecj=${ECJ_JAR:-"$sdk/ecj.jar"}
p="$w/pilots/reading/android"
engine=${READING_RUNTIME:-1.13.5}
case "$engine" in
  1.13.5) variant=; aar=508b79be1aeef3cbb92b8d4325b9b1dad0fa9a4eb1991de0d3d1826b8a09c358; notice=NOTICES.md;;
  2.0.3) variant=-v203; aar=7744a3a8f08f017d59c2d8ed8d9b700345561f5abe9f4e06dc6eaef3a0b977b4; notice=NOTICES-v203.md;;
  *) echo 'Only the fixed 1.13.5 and 2.0.3 engines are recognized.' >&2; exit 2;;
esac
libdir="$w/.local/reading-deps"; [[ $engine != 2.0.3 ]] || libdir="$libdir/v203"
cache=${READING_DEPS:-"$libdir"}
model=${READING_MODEL_DIR:-"$w/../dolphin-host/sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01"}
out=${READING_OUT:-"$w/.local/reading-android-output$variant"}
abi=${1:-arm64-v8a}
case "$abi" in arm64-v8a|x86_64|armeabi-v7a) ;; *) exit 2;; esac
[[ -r "$android" && -f "$ecj" && -x "$tools/apksigner" ]] || { echo "Android platform 35/toolchain is not ready."; exit 2; }
mkdir -p "$cache" "$out"; cache="$(realpath "$cache")"; out="$(realpath "$out")"
if [[ $engine == 2.0.3 && $out == "$w/.local/reading-android-output" ]]; then
  echo 'The alternate engine must not replace the 1.13.5 candidate.' >&2; exit 2
fi
check(){ echo "$1  $2"|sha256sum -c; }
get(){
  local url=$1 f="$cache/$2" hash=$3
  if [[ ! -s "$f" ]]; then
    curl -fLSs --max-time 45 "$url" -o "$f.part"
    check "$hash" "$f.part"; mv "$f.part" "$f"
  fi
  check "$hash" "$f"
}
get "https://github.com/k2-fsa/sherpa-onnx/releases/download/v$engine/sherpa-onnx-static-link-onnxruntime-$engine.aar" sherpa.aar "$aar"
get https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-stdlib/2.1.10/kotlin-stdlib-2.1.10.jar kotlin.jar 5f2ac1ca8dc8b37a3f4314e716d36969ebf0227a75181d32699d0a8f645b1c21
get "https://raw.githubusercontent.com/k2-fsa/sherpa-onnx/v$engine/LICENSE" Apache-2.0.txt cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
check 68c9c943840f7d9cf3e8a4970ba50f404feb5277f611fa82b7e72267786fa84a "$model/model.int8.onnx"
check 6fed8c6c248516f38e7faa19404b57413e8ce259f1cbc1fa4aebc86eac32fdfd "$model/tokens.txt"
b=$(mktemp -d "$out/$abi.XXXXXXXX"); trap 'rm -rf "$b"' EXIT
mkdir -p "$b"/{assets/reading,assets/notices,classes,dex} "$b/lib/$abi"
cp "$model"/{model.int8.onnx,tokens.txt} "$b/assets/reading/"
cp "$cache/Apache-2.0.txt" "$b/assets/notices/"
cp "$p/$notice" "$b/assets/notices/NOTICES.md"
python3 "$p/prepare-demo.py" app/assets/audio "$b/assets/demo"
unzip -p "$cache/sherpa.aar" classes.jar > "$b/sherpa.jar"
unzip -p "$cache/sherpa.aar" "jni/$abi/libsherpa-onnx-jni.so" > "$b/lib/$abi/libsherpa-onnx-jni.so"
"$tools/aapt2" compile --dir "$p/res" -o "$b/resources.zip"
"$tools/aapt2" link -o "$b/base.apk" --manifest "$p/AndroidManifest.xml" -I "$android" -A "$b/assets" -0 wav -0 onnx "$b/resources.zip"
find "$p/src" -name '*.java' -print > "$b/sources"
java -jar "$ecj" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$android" -cp "$b/sherpa.jar:$cache/kotlin.jar" -d "$b/classes" "@$b/sources"
find "$b/classes" -name '*.class' -print > "$b/classes-list"
"$tools/d8" --min-api 24 --lib "$android" --output "$b/dex" "@$b/classes-list" "$b/sherpa.jar" "$cache/kotlin.jar"
(cd "$b/dex" && zip -0q ../base.apk classes*.dex)
(cd "$b" && zip -0q base.apk "lib/$abi/libsherpa-onnx-jni.so")
"$tools/zipalign" -f -P 16 4 "$b/base.apk" "$b/aligned.apk"
key="$out/standalone-reading-test-only.p12"
if [[ ! -s "$key" ]]; then
  (umask 077; keytool -genkeypair -storetype PKCS12 -keystore "$key" -storepass android -keypass android -alias readingtest -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=WordHarbor Offline Reading Internal Lab')
fi
apk="$out/WordHarbor-offline-reading-0.1.0$variant-$abi.apk"
"$tools/apksigner" sign --ks "$key" --ks-key-alias readingtest --ks-pass pass:android --key-pass pass:android --v4-signing-enabled false --out "$apk" "$b/aligned.apk"
"$tools/apksigner" verify --verbose "$apk"
"$tools/zipalign" -c -P 16 4 "$apk"
python3 "$p/verify.py" "$tools/aapt2" "$apk" "$abi"
sha256sum "$apk"
