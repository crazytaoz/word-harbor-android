#!/usr/bin/env bash
# Only downloads exact approved Google Android tool archives; no system installation.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
work=${READING_ASR123_DIR:-"$PWD/.local/reading-deps/asr123"}
dir="$work/local-tools"; mkdir -p "$dir"/{archives,cmake-3.31.6}
base=https://dl.google.com/android/repository/
pinned(){
  local file=$1 size=$2 digest=$3
  local dst="$dir/archives/$file"
  if [[ ! -f "$dst" ]]; then
    curl -fLsS --retry 1 --max-time 250 "$base$file" -o "$dst.part"
    [[ "$(wc -c <"$dst.part")" == "$size" ]]
    printf '%s  %s\n' "$digest" "$dst.part"|sha1sum -c
    mv "$dst.part" "$dst"
  fi
  [[ "$(wc -c <"$dst")" == "$size" ]]
  printf '%s  %s\n' "$digest" "$dst"|sha1sum -c
  sha256sum "$dst"
}
# Pin sizes and release checksums from Google repository2-3.xml.
pinned cmake-3.31.6-linux.zip 30771638 a54551dabd5daf8cc99f7f51769fd00ca759be0a
nice -n 12 unzip -oq "$dir/archives/cmake-3.31.6-linux.zip" -d "$dir/cmake-3.31.6"
"$dir/cmake-3.31.6/bin/cmake" --version|head -1
"$dir/cmake-3.31.6/bin/ninja" --version
pinned android-ndk-r27c-linux.zip 663987688 090e8083a715fdb1a3e402d0763c388abb03fb4e
nice -n 12 unzip -oq "$dir/archives/android-ndk-r27c-linux.zip" -d "$dir"
grep -Eq '^Pkg.Revision *= *27\.2\.12479018$' "$dir/android-ndk-r27c/source.properties"
[[ -r "$dir/android-ndk-r27c/NOTICE" ]]
printf 'Exact isolated toolchain ready: %s\n' "$(realpath "$dir")"
