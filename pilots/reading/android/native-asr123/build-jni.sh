#!/usr/bin/env bash
# Explicit opt-in only; one native build worker. It does not create an APK or run an emulator.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
p="$PWD/pilots/reading/android/native-asr123"
work=${READING_ASR123_DIR:-"$PWD/.local/reading-deps/asr123"}
abi=${1:-arm64-v8a}; case "$abi" in arm64-v8a|x86_64);; *) exit 2;; esac
[[ ${PILOT_ASR123_BUILD_APPROVED:-} == yes ]] || { echo 'Confirm a native build slot first; this script may take substantial time.' >&2; exit 2; }
work="$(realpath "$work")"
ndk=${ANDROID_NDK_ROOT:-}; cmake=${CMAKE_BIN:-cmake}; ninja=${NINJA_BIN:-ninja}
[[ -n $ndk && -r "$ndk/build/cmake/android.toolchain.cmake" && -r "$ndk/source.properties" && -r "$ndk/NOTICE" ]] || {
  echo 'Supply a verified Android r27c NDK (source.properties and native notice required).' >&2; exit 2; }
grep -Eq '^Pkg.Revision *= *27\.2\.12479018$' "$ndk/source.properties" || { echo 'Expected pinned r27c build toolchain.' >&2;exit 2; }
cmake=$(command -v "$cmake"); ninja=$(command -v "$ninja")
[[ -s "$work/ort/jni/$abi/libonnxruntime.so" && -s "$work/ort/headers/onnxruntime_c_api.h" && -s "$work/notices/SHA256SUMS" ]] || exit 2
(cd "$work/notices"; sha256sum -c SHA256SUMS)
out="$work/build-$abi"
flags=()
while IFS=$'\t' read -r project sha url; do
  [[ -n $project && $project != \#* ]] || continue
  [[ -f "$work/deps-pinned/$project/CMakeLists.txt" ]] || { echo "Run prepare for $project" >&2; exit 2; }
  key=$(printf '%s' "$project"|tr '[:lower:]' '[:upper:]')
  flags+=("-DFETCHCONTENT_SOURCE_DIR_$key=$work/deps-pinned/$project")
done <"$p/deps.tsv"

export SHERPA_ONNXRUNTIME_INCLUDE_DIR="$work/ort/headers"
export SHERPA_ONNXRUNTIME_LIB_DIR="$work/ort/jni/$abi"
export CMAKE_BUILD_PARALLEL_LEVEL=1
"$cmake" -S "$work/src" -B "$out" -G Ninja \
  -DCMAKE_MAKE_PROGRAM="$ninja" -DCMAKE_TOOLCHAIN_FILE="$ndk/build/cmake/android.toolchain.cmake" \
  -DANDROID_ABI="$abi" -DANDROID_PLATFORM=android-24 -DANDROID_STL=c++_static -DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON \
  -DCMAKE_BUILD_TYPE=MinSizeRel -DCMAKE_POSITION_INDEPENDENT_CODE=ON -DBUILD_SHARED_LIBS=OFF -DCMAKE_EXPORT_COMPILE_COMMANDS=ON -DCMAKE_SKIP_RPATH=ON \
  -DFETCHCONTENT_FULLY_DISCONNECTED=ON -DSHERPA_ONNX_USE_PRE_INSTALLED_ONNXRUNTIME_IF_AVAILABLE=ON \
  -DSHERPA_ONNX_ENABLE_JNI=ON -DSHERPA_ONNX_ENABLE_C_API=OFF -DSHERPA_ONNX_ENABLE_TTS=OFF \
  -DSHERPA_ONNX_ENABLE_SPEAKER_DIARIZATION=OFF -DSHERPA_ONNX_ENABLE_WEBSOCKET=OFF -DSHERPA_ONNX_ENABLE_PORTAUDIO=OFF \
  -DSHERPA_ONNX_ENABLE_BINARY=OFF -DSHERPA_ONNX_ENABLE_PYTHON=OFF -DSHERPA_ONNX_ENABLE_TESTS=OFF \
  -DSHERPA_ONNX_ENABLE_QNN=OFF -DSHERPA_ONNX_ENABLE_RKNN=OFF \
  -DSHERPA_ONNX_LINK_LIBSTDCPP_STATICALLY=OFF \
  -DCMAKE_CXX_FLAGS=-DEIGEN_MPL2_ONLY \
  "${flags[@]}" | tee "$work/config-$abi.log"
grep -F "location_onnxruntime_lib: $SHERPA_ONNXRUNTIME_LIB_DIR/libonnxruntime.so" "$work/config-$abi.log"
grep -Eq '^SHERPA_ONNX_ENABLE_TTS:BOOL=OFF$' "$out/CMakeCache.txt"
if grep -Ei 'piper-phonemize|espeak-ng|offline-tts\.cc' "$out/compile_commands.json"; then exit 2; fi
"$cmake" --build "$out" --target sherpa-onnx-jni --parallel 1 | tee "$work/build-$abi.log"
so="$out/lib/libsherpa-onnx-jni.so"
[[ -f "$so" ]] || { echo 'Expected CMake library output missing.' >&2; exit 2; }
mkdir -p "$work/package/$abi"
strip="$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip"
"$strip" --strip-unneeded -o "$work/package/$abi/libsherpa-onnx-jni.so" "$so"
bash "$p/verify-jni.sh" "$abi" "$work/package/$abi/libsherpa-onnx-jni.so"
cp "$SHERPA_ONNXRUNTIME_LIB_DIR/libonnxruntime.so" "$work/package/$abi/"
cp "$ndk/NOTICE" "$work/package/$abi/Android-NDK-r27c-NOTICE.txt"
sha256sum "$so" "$work/package/$abi/"*.so > "$work/package/$abi/SHA256SUMS"
printf 'ASR-only staged, not signed. Inspect full linkage/notices, then make APK.\n'
