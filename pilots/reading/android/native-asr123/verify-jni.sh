#!/usr/bin/env bash
set -euo pipefail
abi=$1; so=$2; [[ -f "$so" ]] || exit 2
d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
readelf -hW "$so" > "$d/header"; readelf -dW "$so" > "$d/dynamic"
readelf --dyn-syms -W "$so" > "$d/syms"; readelf -lW "$so" >"$d/segments"
strings "$so" >"$d/strings"
grep -Eq 'Class: +ELF64' "$d/header"
case "$abi" in
  arm64-v8a) grep -q AArch64 "$d/header";;
  x86_64) grep -q X86-64 "$d/header";;
  *) exit 2;;
esac
grep -F 'Library soname: [libsherpa-onnx-jni.so]' "$d/dynamic"
grep -F 'Shared library: [libonnxruntime.so]' "$d/dynamic"
if grep 'NEEDED' "$d/dynamic" | grep -Ev '\[(libonnxruntime.so|libandroid.so|liblog.so|libm.so|libdl.so|libc.so)\]'; then exit 2; fi
if grep -E '(RPATH|RUNPATH)' "$d/dynamic"; then exit 2; fi
awk '$1=="LOAD"{n++;if($NF!="0x4000")bad=1}END{exit !n||bad}' "$d/segments"
grep -E 'UND +OrtGetApiBase@VERS_1\.23\.2' "$d/syms"
for sym in OnlineRecognizer_newFromAsset OnlineRecognizer_decode OnlineRecognizer_isReady OnlineRecognizer_getResult OnlineStream_acceptWaveform OnlineStream_inputFinished;do
  grep -E "Java_com_k2fsa_sherpa_onnx_$sym$" "$d/syms"
done
if grep -Ei '(^|[^a-z])espeak[_ -]|piper[_ -]phonemize|Java_com_k2fsa_sherpa_onnx_OfflineTts_' "$d/strings"; then exit 2; fi
sha256sum "$so"
echo "PASS structurally scoped $abi JNI; still verify on Android"
