#!/usr/bin/env bash
# Same namespace as a verified disposable device; optional ADB-only QA.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
serial=${1:-}; [[ "$serial" =~ ^emulator-[0-9]+$ ]] || exit 2
log=${2:-${READING_NATIVE_LOG:-"$PWD/.local/reading-android-native"}/ui}
mkdir -p "$log"
timeout 130 python3 pilots/reading/android/native-qa/ui-smoke.py "$serial" "$log" | tee "$log/events.txt"
