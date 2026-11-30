#!/usr/bin/env bash
# Optional dependency delivery/verification only; does not configure or compile.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
p="$PWD/pilots/reading/android/native-asr123"
work=${READING_ASR123_DIR:-"$PWD/.local/reading-deps/asr123"}
mkdir -p "$work"; work="$(realpath "$work")"
mkdir -p "$work"/{deps-pinned,notices,ort}
check(){ echo "$1  $2"|sha256sum -c; }
get(){
  local u="$1" f="$2" sha="$3"
  if [[ ! -f "$f" ]]; then
    curl -fLsS --max-time 60 "$u" -o "$f.part"
    check "$sha" "$f.part"; mv "$f.part" "$f"
  fi
  check "$sha" "$f"
}
ort=https://repo.maven.apache.org/maven2/com/microsoft/onnxruntime/onnxruntime-android/1.23.2/onnxruntime-android-1.23.2
get "$ort.aar" "$work/ort-1.23.2.aar" 82048d1f462218adae4ba76477089ab0ba76093d84f733540066db1a8ba6b827
get "$ort.pom" "$work/ort-1.23.2.pom" c0a71d517210cf71bb1fca22b5367b55073b8bdcc29f1054d716db8949b09021
name=onnxruntime-1.23.2-cp312-cp312-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl
get "https://files.pythonhosted.org/packages/ef/88/9cc25d2bafe6bc0d4d3c1db3ade98196d5b355c0b273e6a5dc09c5d5d0d5/$name" "$work/$name" 0f9b4ae77f8e3c9bee50c27bc1beede83f786fe1d52e99ac85aa8d65a01e9b77
get https://codeload.github.com/k2-fsa/sherpa-onnx/tar.gz/12e81142d6fac7182a2cea847a4b7f2170a086a4 "$work/sherpa-src.tar.gz" b934b714eea2ac1276b3701acf245c2dd65769fef51063011e40e6cf5ed049c7
get https://github.com/k2-fsa/sherpa-onnx/releases/download/v1.12.34/sherpa-onnx-static-link-onnxruntime-1.12.34.aar "$work/sherpa-java-source.aar" f33d7338fb8da12747341b9491d7f9d74e6129af4b0b70d0e6a3f153521cc644
unzip -p "$work/sherpa-java-source.aar" classes.jar > "$work/sherpa-classes.jar"
check 704c3df2b552451f2267fbee974cde21cc871bb918b0ac1c307f5588c50de257 "$work/sherpa-classes.jar"

unzip -p "$work/$name" onnxruntime/LICENSE >"$work/notices/Microsoft-ONNX-Runtime-LICENSE-1.23.2.txt"
unzip -p "$work/$name" onnxruntime/ThirdPartyNotices.txt >"$work/notices/Microsoft-ONNX-Runtime-ThirdPartyNotices-1.23.2.txt"
check 2f07c72751aed99790b8a4869cf2311df85a860b22ded05fa22803587a48922c "$work/notices/Microsoft-ONNX-Runtime-LICENSE-1.23.2.txt"
check e9e90971a8e75a9a8ac0c6412e29c1202d079998389915aa485f46c816c3b4cc "$work/notices/Microsoft-ONNX-Runtime-ThirdPartyNotices-1.23.2.txt"

# Only the official runtime SONAME and matching C/C++ headers, never an ORT Java bridge or old Sherpa .so.
unzip -oq "$work/ort-1.23.2.aar" 'headers/*' 'jni/arm64-v8a/libonnxruntime.so' 'jni/x86_64/libonnxruntime.so' -d "$work/ort"
grep -q '^#define ORT_API_VERSION 23$' "$work/ort/headers/onnxruntime_c_api.h"
check e40f09d07dc53726b8bfbf48a7907673b8f86718a057655a62790a39874a7302 "$work/ort/jni/arm64-v8a/libonnxruntime.so"
check 972c17c056eaae946a415d9efdd8018b729639974df075e495f0092441478fb7 "$work/ort/jni/x86_64/libonnxruntime.so"
for abi in arm64-v8a x86_64; do
  so="$work/ort/jni/$abi/libonnxruntime.so"
  readelf -dW "$so" | grep 'Library soname: \[libonnxruntime.so\]'
  readelf --dyn-syms -W "$so" >"$work/ort-$abi.symbols"
  grep -E 'OrtGetApiBase@@VERS_1\.23\.2$' "$work/ort-$abi.symbols"
  getconf LONG_BIT | grep -qx 64
done

mkdir -p "$work/src"
tar -xzf "$work/sherpa-src.tar.gz" --strip-components=1 -C "$work/src"
cp "$work/src/LICENSE" "$work/notices/Sherpa-ONNX-1.12.34-LICENSE.txt"
while IFS=$'\t' read -r project sha url; do
  [[ -n $project && $project != \#* ]] || continue
  dest="$work/deps-pinned/$project"
  mkdir -p "$dest"
  if [[ $project == kissfft ]]; then
    get "$url" "$work/deps-pinned/$project.zip" "$sha"
    unzip -oq "$work/deps-pinned/$project.zip" -d "$work/deps-pinned"
    cp -a "$work/deps-pinned/kissfft-febd4caeed32e33ad8b2e0bb5ea77542c40f18ec/." "$dest/"
  else
    get "$url" "$work/deps-pinned/$project.tar.gz" "$sha"
    tar -xzf "$work/deps-pinned/$project.tar.gz" --strip-components=1 -C "$dest"
  fi
  found=0
  for file in "$dest"/{LICENSE*,COPYING*,NOTICE*}; do
    [[ -f $file ]] || continue
    cp "$file" "$work/notices/$project-$(basename "$file").txt"
    found=1
  done
  [[ $found -eq 1 ]] || { echo "Missing upstream license for $project" >&2; exit 2; }
  if [[ $project == kissfft ]]; then
    # The top-level notice has the copyright and points to this exact full license.
    cp "$dest/LICENSES/BSD-3-Clause" "$work/notices/kissfft-LICENSE-BSD-3-Clause.txt"
    check 4d6bcab46f27d6d0c878e8305d4bdcfe040d52bf6656b9771f04c9fb9902c0ed "$work/notices/kissfft-LICENSE-BSD-3-Clause.txt"
  fi
done <"$p/deps.tsv"
(cd "$work/notices"; sha256sum *.txt > SHA256SUMS)
echo 'Prepared exact source/headers/runtime/notices; no configure, compile, APK or native validation performed.'
