#!/usr/bin/env bash
# Launch a fresh disposable emulator. Never attach to a caller's existing device or clear its data.
set -euo pipefail
cd "$(dirname -- "$0")/.."
# Development worktrees share one emulator slot. Hold the lock outside the
# launcher so its ADB daemon and emulator cannot inherit the descriptor.
if common=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null); then
  lock_dir="$(dirname -- "$common")/build"
else
  lock_dir="$PWD/build"
fi
mkdir -p "$lock_dir"
lock="$lock_dir/.android10-v2-emulator.lock"
# Separate terminal/model sandboxes may not share ADB. Queue files let the
# supervisor that owns the ADB server receive explicit work safely.
warm_root="$lock_dir/android10-v2-warm"
usage() {
  echo 'Usage: tests/run-android10-v2-local.sh [pi|zhi|warm|warm-status|warm-test [full|pi|zhi]|warm-stop|signed BASELINE EVIDENCE OPTIONS...]' >&2
  exit 2
}
case "${1:-}" in
  warm-status|warm-test|warm-stop)
    [[ -s "$warm_root/active" ]] || { echo 'No warm Android 10 test emulator.' >&2; exit 69; }
    read -r active < "$warm_root/active"
    [[ "$active" =~ ^wh-v2-warm-[[:alnum:]]+$ ]] || exit 69
    ticket_dir="$warm_root/$active"
    # If the shared lock can be acquired directly, the old worker is gone.
    if flock -n "$lock" true; then echo 'The warm Android 10 worker is not running.' >&2; exit 69; fi
    [[ -s "$ticket_dir/status" ]] || { echo 'Warm emulator is not ready to queue tests.' >&2; exit 69; }
    if [[ "$1" == warm-status ]]; then cat "$ticket_dir/status"; exit 0; fi
    if [[ "$1" == warm-stop ]]; then [[ $# == 1 ]] || usage; route=stop
    else
      [[ $# -le 2 ]] || usage
      case "${2:-full}" in full|pi|zhi) route="${2:-full}";; *) usage;; esac
    fi
    # Sort by request time, not the random ticket suffix, so an explicit stop
    # follows any tests that were already queued.
    request=$(mktemp "$ticket_dir/request.$(date +%s%N).XXXXXX")
    printf '%s\n' "$route" > "$request"
    mv -- "$request" "$request.job"
    printf 'Queued %s on %s. Results: %s.log and %s.result\n' "$route" "$active" "$request" "$request"
    exit 0
    ;;
esac
if [[ "${WORDHARBOR_V2_EMULATOR_LOCKED:-}" != 1 ]]; then
  export WORDHARBOR_V2_EMULATOR_LOCKED=1
  flock -n -E 75 --close "$lock" "$BASH" "$PWD/tests/run-android10-v2-local.sh" "$@" || {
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
  warm) [[ $# == 1 ]] || usage;;
  *) usage;;
esac
mkdir -p build
workspace=$(mktemp -d "$PWD/build/android10-v2-avd.XXXXXX")
export HOME="$workspace" ANDROID_USER_HOME="$workspace" ANDROID_AVD_HOME="$workspace/avd"
unset ADB_SERVER_SOCKET
export ANDROID_SERIAL=emulator-5556
avd="wh-v2-${workspace##*.}"
if [[ "$mode" == warm ]]; then
  umask 077
  avd="wh-v2-warm-${workspace##*.}"
  ticket_dir="$warm_root/$avd"
  mkdir -p "$ticket_dir"
  printf '%s\n' "$avd" > "$warm_root/active.next"
  mv -- "$warm_root/active.next" "$warm_root/active"
  printf '%s booting\n' "$avd" > "$ticket_dir/status"
fi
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
cleanup(){
  kill "$emu_pid" 2>/dev/null || true
  wait "$emu_pid" 2>/dev/null || true
  rm -rf -- "$workspace"
  if [[ "$mode" == warm ]]; then
    printf '%s stopped\n' "$avd" > "$ticket_dir/status"
    rm -f -- "$warm_root/active"
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
ready=0
for _ in {1..75}; do
  kill -0 "$emu_pid" 2>/dev/null || { tail -30 build/emulator-v2-full.log; exit 1; }
  if timeout 4 "$adb" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' | grep -qx 1; then ready=1; break; fi
  sleep 4
done
[[ "$ready" == 1 ]]
verify_qa_guest() {
  local actual
  kill -0 "$emu_pid" 2>/dev/null || return 1
  [[ "$ANDROID_SERIAL" == emulator-5556 ]] || return 1
  [[ "$("$adb" shell getprop ro.build.version.sdk | tr -d '\r')" == 29 ]] || return 1
  { "$adb" shell getprop ro.kernel.qemu; "$adb" shell getprop ro.boot.qemu; } | tr -d '\r' | grep -qx 1 || return 1
  actual=$("$adb" emu avd name | tr -d '\r' | head -n 1)
  [[ "$actual" == "$avd" ]] || { printf 'Unexpected emulator: expected %s, got %s\n' "$avd" "$actual" >&2; return 1; }
}
verify_offline() {
  [[ "$("$adb" shell settings get global airplane_mode_on | tr -d '\r')" == 1 ]] || return 1
  [[ "$("$adb" shell settings get global wifi_on | tr -d '\r')" == 0 ]] || return 1
  "$adb" shell dumpsys connectivity > build/v2-connectivity.log || return 1
  grep -Ei 'Active default network: (none|null|-1)' build/v2-connectivity.log
}
verify_qa_guest
printf 'Verified disposable Android 10 emulator: %s\n' "$avd"
"$adb" shell cmd connectivity airplane-mode enable
"$adb" shell svc wifi disable
"$adb" shell svc data disable
"$adb" shell input keyevent 82
for _ in {1..8}; do
  if verify_offline; then break; fi
  sleep 2
done
verify_offline >/dev/null
if [[ "$mode" == signed ]]; then
  if python3 tests/android10-v2-signed-upgrade.py --avd "$avd" "$@"; then exit 0; fi
  timeout 12 "$adb" logcat -d -t 2000 > build/signed-upgrade.logcat || true
  exit 1
fi
run_route() {
  local route="$1" report="$2" max_seconds expected test_status=0
  local -a args
  case "$route" in
    ''|full) args=(); max_seconds=900; expected='PASS native v2: White, Pi, Zhi and persisted lesson completion.';;
    pi) args=(-e route pi); max_seconds=660; expected='PASS native Pi: offline course and reward.';;
    zhi) args=(-e route zhi); max_seconds=660; expected='PASS native Zhi: offline course and persisted completion.';;
    *) return 2;;
  esac
  timeout "$max_seconds" "$adb" shell am instrument -w "${args[@]}" studio.wordharbor.qa.v2/.V2RouteSmoke | tee "$report" || test_status=$?
  if [[ "$test_status" != 0 ]] || ! grep -Fxq "$expected" "$report"; then
    if [[ "$test_status" == 124 ]]; then printf 'Native run exceeded the %s-second host budget.\n' "$max_seconds" | tee -a "$report"; fi
    timeout 12 "$adb" logcat -d -t 2000 > "$report.logcat" || true
    return 1
  fi
}
if [[ "$mode" != warm ]]; then
  timeout 100 "$adb" install --no-streaming out/WordHarbor-v2-local-test.apk
  timeout 100 "$adb" install --no-streaming out/WordHarbor-v2-local-instrumentation.apk
  run_route "$mode" "build/native-v2-${mode:-full}.log"
  exit
fi
installed_hashes=
warm_route() {
  local route="$1" report="$2" app='studio.wordharbor.v2' harness='studio.wordharbor.qa.v2' hashes signer
  local copy="$workspace/apks"
  [[ "$avd" == wh-v2-warm-* ]] || return 1
  verify_qa_guest && verify_offline || { echo 'Refusing to reset an unverified or online QA guest.'; return 1; }
  printf 'Reusing offline Android 10 test emulator %s (emulator PID %s).\n' "$avd" "$emu_pid"
  mkdir -p "$copy" || return 1
  cp out/WordHarbor-v2-local-test.apk out/WordHarbor-v2-local-instrumentation.apk "$copy/" || return 1
  hashes=$(sha256sum "$copy/"*.apk) || return 1
  printf '%s\n' "$hashes"
  if [[ "$installed_hashes" != "$hashes" ]]; then
    # The formal release signature is never accepted into a disposable reset path.
    signer=$(<docs/release/major-v2-android-certificate.sha256)
    "$sdk/build-tools/35.0.0/apksigner" verify --min-sdk-version 29 --max-sdk-version 29 --print-certs       "$copy/WordHarbor-v2-local-test.apk" > "$workspace/app-cert.txt" || return 1
    if grep -Fqi "${signer%%[[:space:]]*}" "$workspace/app-cert.txt"; then
      echo 'Refusing a formally signed app on the reusable QA guest.'; return 1
    fi
    [[ "$("$sdk/build-tools/35.0.0/aapt" dump badging "$copy/WordHarbor-v2-local-test.apk" | sed -n "s/^package: name='\([^']*\)'.*/\1/p")" == "$app" ]] || return 1
    [[ "$("$sdk/build-tools/35.0.0/aapt" dump badging "$copy/WordHarbor-v2-local-instrumentation.apk" | sed -n "s/^package: name='\([^']*\)'.*/\1/p")" == "$harness" ]] || return 1
    timeout 100 "$adb" install -r --no-streaming "$copy/WordHarbor-v2-local-test.apk" || return 1
    timeout 100 "$adb" install -r --no-streaming "$copy/WordHarbor-v2-local-instrumentation.apk" || return 1
    installed_hashes="$hashes"
  fi
  verify_qa_guest && verify_offline || return 1
  "$adb" shell pm clear "$app" | tr -d '\r' | grep -qx Success || return 1
  "$adb" shell pm clear "$harness" | tr -d '\r' | grep -qx Success || return 1
  run_route "$route" "$report"
}
printf 'Warm Android 10 emulator ready: %s. Queue routes via warm-test [full|pi|zhi].\n' "$avd"
shopt -s nullglob
while kill -0 "$emu_pid" 2>/dev/null; do
  printf '%s ready\n' "$avd" > "$ticket_dir/status"
  for job in "$ticket_dir"/*.job; do
    read -r route < "$job" || continue
    ticket="${job%.job}"
    mv -- "$job" "$ticket.running"
    case "$route" in
      stop) printf '0\n' > "$ticket.result"; exit 0;;
      full|pi|zhi) ;;
      *) printf '2\n' > "$ticket.result"; continue;;
    esac
    printf '%s running %s\n' "$avd" "$route" > "$ticket_dir/status"
    status=0
    warm_route "$route" "$ticket.native.log" > "$ticket.log" 2>&1 || status=$?
    printf '%s\n' "$status" > "$ticket.result.next"
    mv -- "$ticket.result.next" "$ticket.result"
    printf 'Warm %s completed with status %s: %s.log\n' "$route" "$status" "$ticket"
  done
  sleep 2
done
echo 'The warm Android 10 emulator stopped unexpectedly.' >&2
exit 1
