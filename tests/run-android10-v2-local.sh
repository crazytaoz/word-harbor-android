#!/usr/bin/env bash
# Launch a fresh disposable emulator. Never attach to a caller's existing device or clear its data.
set -euo pipefail
cd "$(dirname -- "$0")/.."
sdk=$(realpath "${ANDROID_SDK_ROOT:-"$PWD/.local/sdk"}")
export ANDROID_HOME="$sdk" ANDROID_SDK_ROOT="$sdk"
adb="$sdk/platform-tools/adb"
[[ -x "$adb" && -x "$sdk/emulator/emulator" && -s "$sdk/system-images/android-29/default/x86_64/encryptionkey.img" ]]
[[ -s out/WordHarbor-v2-local-test.apk && -s out/WordHarbor-v2-local-instrumentation.apk ]]
mkdir -p build
workspace=$(mktemp -d "$PWD/build/android10-v2-avd.XXXXXX")
export HOME="$workspace" ANDROID_USER_HOME="$workspace" ANDROID_AVD_HOME="$workspace/avd"
export ANDROID_SERIAL=emulator-5556
export ADB_SERVER_SOCKET=tcp:localhost:5038
avd=wh-v2-full
mkdir -p "$ANDROID_AVD_HOME/$avd.avd"
printf 'avd.ini.encoding=UTF-8\npath=%s\ntarget=android-29\n' "$ANDROID_AVD_HOME/$avd.avd" > "$ANDROID_AVD_HOME/$avd.ini"
cat > "$ANDROID_AVD_HOME/$avd.avd/config.ini" <<'AVD'
abi.type=x86_64
AvdId=wh-v2-full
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
# Explicitly register with the private ADB server (emulator console 5556, ADB port 5557).
"$sdk/emulator/emulator" -avd "$avd" -port 5556 -accel "$accel" -no-window -noaudio -no-snapshot -no-boot-anim -no-metrics -gpu swiftshader_indirect > build/emulator-v2-full.log 2>&1 &
emu_pid=$!
cleanup(){ kill "$emu_pid" 2>/dev/null || true; "$adb" kill-server >/dev/null 2>&1 || true; rm -rf -- "$workspace"; }
trap cleanup EXIT
ready=0
for _ in {1..75}; do
  kill -0 "$emu_pid" 2>/dev/null || { tail -30 build/emulator-v2-full.log; exit 1; }
  # The private server may already have the emulator, depending on host ADB discovery.
  if ! "$adb" devices | grep -q '^emulator-5556[[:space:]]'; then
    timeout 4 "$adb" connect 127.0.0.1:5557 >/dev/null 2>&1 || true
    export ANDROID_SERIAL=127.0.0.1:5557
  else
    export ANDROID_SERIAL=emulator-5556
  fi
  if timeout 4 "$adb" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' | grep -qx 1; then ready=1; break; fi
  sleep 4
done
[[ "$ready" == 1 ]]; [[ "$("$adb" shell getprop ro.build.version.sdk | tr -d '\r')" == 29 ]]
{ "$adb" shell getprop ro.kernel.qemu; "$adb" shell getprop ro.boot.qemu; } | tr -d '\r' | grep -qx 1
[[ "$("$adb" shell getprop ro.boot.qemu.avd_name | tr -d '\r')" == "$avd" || "$("$adb" shell getprop qemu.avd_name | tr -d '\r')" == "$avd" ]]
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
timeout 100 "$adb" install --no-streaming out/WordHarbor-v2-local-test.apk
timeout 100 "$adb" install --no-streaming out/WordHarbor-v2-local-instrumentation.apk
timeout 420 "$adb" shell am instrument -w studio.wordharbor.qa.v2/.V2RouteSmoke | tee build/native-v2-full.log
grep -Fxq 'PASS native v2: White, Pi, Zhi and persisted lesson completion.' build/native-v2-full.log
