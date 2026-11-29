#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname -- "$0")/.."
mkdir -p app/assets/audio
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
while IFS=$'\t' read -r id words; do
   opts=()
   [[ -z "${ESPEAK_DATA_PARENT:-}" ]] || opts+=(--path="$ESPEAK_DATA_PARENT")
   "${ESPEAK_BIN:-espeak-ng}" "${opts[@]}" -v cmn -s 140 -p 43 -a 92 -w "$work/$id.wav" "$words"
   ffmpeg -y -v error -i "$work/$id.wav" -af 'highpass=f=70,afade=t=in:d=0.018,apad=pad_dur=0.13' \
      -c:a libmp3lame -b:a 64k -map_metadata -1 app/assets/audio/"$id".mp3
done < scripts/voice-lines.tsv
