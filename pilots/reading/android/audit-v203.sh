#!/usr/bin/env bash
# Read-only AAR/ELF inventory for the isolated official v2 runtime.
set -euo pipefail
cd "$(dirname "$0")/../../.."
aar=${1:-"$PWD/.local/reading-deps/v203/sherpa.aar"}
echo "7744a3a8f08f017d59c2d8ed8d9b700345561f5abe9f4e06dc6eaef3a0b977b4  $aar" | sha256sum -c
d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
for abi in arm64-v8a x86_64; do
  f="$d/$abi.so"
  unzip -p "$aar" "jni/$abi/libsherpa-onnx-jni.so" > "$f"
  echo "$abi native inventory"
  sha256sum "$f"
  readelf -d "$f" > "$f.dynamic"
  readelf --dyn-syms -W "$f" > "$f.symbols"
  strings "$f" > "$f.strings"
  grep -F 'Library soname: [libsherpa-onnx-jni.so]' "$f.dynamic"
  grep '(NEEDED)' "$f.dynamic"
  ! grep '(NEEDED)' "$f.dynamic" | grep -Ev '\[(libandroid.so|liblog.so|libm.so|libdl.so|libc.so)\]'
  grep -x '1\.28\.2' "$f.strings"
  for jni in OnlineRecognizer_newFromAsset OnlineRecognizer_decode OnlineRecognizer_isReady OnlineRecognizer_getResult OnlineStream_acceptWaveform OnlineStream_inputFinished; do
    grep -Eq "Java_com_k2fsa_sherpa_onnx_$jni$" "$f.symbols"
  done
  if grep -Ei 'espeak_(initialize|setvoice|synth|texttophonemes)|/tmp/espeak|Wrong version of espeak-ng-data|Failed to phonemize.*espeak-ng|The specified espeak-ng voice' "$f.strings"; then
    echo "Unexpected old eSpeak implementation markers" >&2; exit 2
  fi
  grep -Ei 'espeak-ng|piper.phonemize' "$f.strings" | grep -Ev '^WARNING:.*(deprecated|external)' > "$f.unexpected" || true
  test ! -s "$f.unexpected" || { cat "$f.unexpected"; exit 2; }
  echo 'PASS required API, no observed legacy eSpeak implementation, external deprecation notices only'
done
