#!/usr/bin/env bash
# Disposable emulator only; never launches one or touches the regular game.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
serial=${1:-}; [[ "$serial" =~ ^emulator-[0-9]+$ ]] || { echo 'Pass an already authorized disposable emulator-NNNN.' >&2; exit 2; }
sdk=${ANDROID_SDK_ROOT:-"$PWD/../android-sdk"}
adb=${ADB:-"$sdk/platform-tools/adb"}
out=${READING_OUT:-"$PWD/.local/reading-android-output"}
log=${READING_NATIVE_LOG:-"$PWD/.local/reading-android-native"}
mkdir -p "$log"
a(){ timeout 15 "$adb" -s "$serial" "$@"; }
prop(){ a shell getprop "$1" | tr -d '\r'; }
[[ $(prop ro.kernel.qemu) == 1 && $(prop sys.boot_completed) == 1 && $(prop ro.product.cpu.abi) == x86_64 ]]
a shell 'svc wifi disable; svc data disable; getprop ro.build.version.sdk; settings get global wifi_on; settings get global mobile_data; dumpsys connectivity | grep "Active default network" || true' | tee "$log/platform.txt"
timeout 65 "$adb" -s "$serial" install -r "$out/WordHarbor-offline-reading-0.1.0-x86_64.apk" | tee "$log/install.txt"
grep -qx Success <(tr -d '\r' < "$log/install.txt")
a shell am start -W -n studio.wordharbor.offlinereading/studio.wordharbor.reading.PilotActivity | tee "$log/launcher.txt"
a exec-out screencap -p > "$log/launch.png"
a shell cmd appops get studio.wordharbor.offlinereading RECORD_AUDIO > "$log/before-mic.txt"
if [[ ${PILOT_NATIVE_NOINSTRUMENT:-0} != 1 ]]; then
  timeout 25 "$adb" -s "$serial" install -r "$out/reading-internal-qa-only.apk" | tee "$log/install-qa.txt"
  grep -qx Success <(tr -d '\r' < "$log/install-qa.txt")
  timeout 80 "$adb" -s "$serial" shell am instrument -w studio.wordharbor.offlinereading.qa/studio.wordharbor.readingqa.PilotInstrument | tee "$log/jni-cases.txt"
  grep -q 'INSTRUMENTATION_CODE: -1' "$log/jni-cases.txt"
  ! grep -q 'qa_error' "$log/jni-cases.txt"
  a shell am start -W -n studio.wordharbor.offlinereading/studio.wordharbor.reading.PilotActivity | tee "$log/launcher-after-jni.txt"
fi
echo "Next: collect actual UI parent-off, deny, allow, listen completion, explicit mic tap, visible countdown, cancel/background, optional silence. Don't count JNI fixture success as hardware audio."
