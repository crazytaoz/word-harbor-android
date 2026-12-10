#!/usr/bin/env bash
# Launch a fresh disposable emulator. Never attach to a caller's existing device or clear its data.
set -euo pipefail
cd "$(dirname -- "$0")/.."
# Development worktrees share one emulator slot. Hold the lock outside the
# launcher so its ADB daemon and emulator cannot inherit the descriptor.
if [[ "${WORDHARBOR_V2_EMULATOR_LOCKED:-}" != 1 ]]; then
  if common=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null); then
    lock_dir="$(dirname -- "$common")/build"
  else
    lock_dir="$PWD/build"
  fi
  mkdir -p "$lock_dir"
  export WORDHARBOR_V2_EMULATOR_LOCKED=1
  flock -n -E 75 --close "$lock_dir/.android10-v2-emulator.lock" "$BASH" "$PWD/tests/run-android10-v2-local.sh" "$@" || {
    status=$?
    if [[ "$status" == 75 ]]; then
      echo 'Another Word Harbor Android 10 emulator test holds the shared slot.' >&2
    fi
    exit "$status"
  }
  exit 0
fi
sdk=$(realpath "${ANDROID_SDK_ROOT:-"$PWD/.local/sdk"}")
export ANDROID_HOME="$sdk" ANDROID_SDK_ROOT="$sdk"
adb="$sdk/platform-tools/adb"
[[ -x "$adb" && -x "$sdk/emulator/emulator" && -s "$sdk/system-images/android-29/default/x86_64/encryptionkey.img" ]]
mode="${1:-}"
case "$mode" in
  signed) shift;;
  ''|pi|zhi) [[ -s out/WordHarbor-v2-local-test.apk && -s out/WordHarbor-v2-local-instrumentation.apk ]];;
  *) echo 'Usage: tests/run-android10-v2-local.sh [pi|zhi|signed BASELINE EVIDENCE OPTIONS...]' >&2; exit 2;;
esac
mkdir -p build
workspace=$(mktemp -d "$PWD/build/android10-v2-avd.XXXXXX")
export HOME="$workspace" ANDROID_USER_HOME="$workspace" ANDROID_AVD_HOME="$workspace/avd"
unset ADB_SERVER_SOCKET
export ANDROID_SERIAL=emulator-5556
avd="wh-v2-${workspace##*.}"
mkdir -p "$ANDROID_AVD_HOME/$avd.avd"
printf 'avd.ini.encoding=UTF-8\npath=%s\ntarget=android-29\n' "$ANDROID_AVD_HOME/$avd.avd" > "$ANDROID_AVD_HOME/$avd.ini"
cat > "$ANDROID_AVD_HOME/$avd.avd/config.ini" <<AVD
abi.type=x86_64
AvdId=$avd
hw.cpu.arch=x86_64
hw.cpu.ncore=2
hw.ramSize=2048
hw.lcd.height=960
hw.lcd.width=540
hw.lcd.density=160
hw.keyboard=yes
hw.gpu.enabled=yes
hw.gpu.mode=swiftshader_indirect
image.sysdir.1=system-images/android-29/default/x86_64/
PlayStore.enabled=false
skin.name=540x960
tag.id=default
tag.display=Default
AVD
if [[ -c /dev/kvm && -w /dev/kvm ]]; then accel=on; else accel=off; export ANDROID_I_WANT_MY_TCG=yes; fi
"$adb" start-server
# Refuse to use a running emulator on this port.
if "$adb" devices | grep -q '^emulator-5556[[:space:]]'; then
  echo 'Emulator port 5556 is already in use.' >&2
  exit 1
fi
"$sdk/emulator/emulator" -avd "$avd" -port 5556 -accel "$accel" -no-window -noaudio -no-snapshot -no-boot-anim -no-metrics -gpu swiftshader_indirect > build/emulator-v2-full.log 2>&1 &
emu_pid=$!
cleanup(){ kill "$emu_pid" 2>/dev/null || true; wait "$emu_pid" 2>/dev/null || true; rm -rf -- "$workspace"; }
trap cleanup EXIT
ready=0
for _ in {1..75}; do
  kill -0 "$emu_pid" 2>/dev/null || { tail -30 build/emulator-v2-full.log; exit 1; }
  if timeout 4 "$adb" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' | grep -qx 1; then ready=1; break; fi
  sleep 4
done
[[ "$ready" == 1 ]]; [[ "$("$adb" shell getprop ro.build.version.sdk | tr -d '\r')" == 29 ]]
{ "$adb" shell getprop ro.kernel.qemu; "$adb" shell getprop ro.boot.qemu; } | tr -d '\r' | grep -qx 1
actual=$("$adb" emu avd name | tr -d '\r' | head -n 1)
[[ "$actual" == "$avd" ]] || { printf 'Unexpected emulator: expected %s, got %s\n' "$avd" "$actual" >&2; exit 1; }
printf 'Verified disposable Android 10 emulator: %s\n' "$avd"
"$adb" shell cmd connectivity airplane-mode enable
"$adb" shell svc wifi disable
"$adb" shell svc data disable
"$adb" shell input keyevent 82
for _ in {1..8}; do
  "$adb" shell dumpsys connectivity > build/v2-connectivity.log
  if grep -Ei 'Active default network: (none|null|-1)' build/v2-connectivity.log; then break; fi
  sleep 2
done
grep -Eiq 'Active default network: (none|null|-1)' build/v2-connectivity.log
if [[ "$mode" == signed ]]; then
  if python3 tests/android10-v2-signed-upgrade.py --avd "$avd" "$@"; then exit 0; fi
  timeout 12 "$adb" logcat -d -t 2000 > build/signed-upgrade.logcat || true
  exit 1
fi
timeout 100 "$adb" install --no-streaming out/WordHarbor-v2-local-test.apk
timeout 100 "$adb" install --no-streaming out/WordHarbor-v2-local-instrumentation.apk
case "${1:-}" in
  '') args=(); max_seconds=900; report=build/native-v2-full.log; expected='PASS native v2: White, Pi, Zhi and persisted lesson completion.';;
  pi) args=(-e route pi); max_seconds=660; report=build/native-v2-pi.log; expected='PASS native Pi: offline course and reward.';;
  zhi) args=(-e route zhi); max_seconds=660; report=build/native-v2-zhi.log; expected='PASS native Zhi: offline course and persisted completion.';;
  *) echo 'Usage: tests/run-android10-v2-local.sh [pi|zhi]' >&2; exit 2;;
esac
test_status=0
timeout "$max_seconds" "$adb" shell am instrument -w "${args[@]}" studio.wordharbor.qa.v2/.V2RouteSmoke | tee "$report" || test_status=$?
if [[ "$test_status" != 0 ]] || ! grep -Fxq "$expected" "$report"; then
  if [[ "$test_status" == 124 ]]; then printf 'Native run exceeded the %s-second host budget.\n' "$max_seconds" | tee -a "$report"; fi
  timeout 12 "$adb" logcat -d -t 2000 > "$report.logcat" || true
  exit 1
fi
