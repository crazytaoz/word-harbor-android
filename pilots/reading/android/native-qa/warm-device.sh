#!/usr/bin/env bash
# Disposable emulator only; run inside its existing shell/network namespace.
# Preserve that session's HOME (ADB key) and set ANDROID_SDK_ROOT explicitly.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
serial=${1:-}; [[ "$serial" =~ ^emulator-[0-9]+$ ]] || { echo 'Pass an already authorized disposable emulator-NNNN.' >&2; exit 2; }
sdk=${ANDROID_SDK_ROOT:-"$PWD/../android-sdk"}
adb=${ADB:-"$sdk/platform-tools/adb"}
port=${ADB_SERVER_PORT:-5037}
deadline=${PILOT_NATIVE_INSTALL_TIMEOUT:-${PILOT_INSTALL_TIMEOUT:-65}}
fixture_deadline=${PILOT_NATIVE_FIXTURE_TIMEOUT:-80}
[[ $port =~ ^[0-9]{1,5}$ && $deadline =~ ^[1-9][0-9]{0,2}$ && $deadline -le 150 && -x $adb && -d ${HOME:-/nonexistent} ]] || {
  echo 'Require an existing ADB shell and a bounded install deadline (1–150 seconds).' >&2; exit 2;
}
python3 - "$port" <<'PY'
import socket, sys
try:
    with socket.create_connection(('127.0.0.1', int(sys.argv[1])), timeout=2): pass
except OSError:
    sys.exit('No existing ADB daemon in this namespace; do not launch another one.')
PY
case "${PILOT_NATIVE_RUNTIME:-1.13.5}" in
  1.13.5) variant=;;
  asr123) variant=-asr123;;
  *) exit 2;;
esac
[[ $fixture_deadline =~ ^[1-9][0-9]{0,2}$ && $fixture_deadline -le 190 ]] || exit 2
out=${READING_OUT:-"$PWD/.local/reading-android-output$variant"}
log=${READING_NATIVE_LOG:-"$PWD/.local/reading-android-native$variant"}
mkdir -p "$log"
a(){ timeout 15 "$adb" -H 127.0.0.1 -P "$port" -s "$serial" "$@"; }
prop(){ a shell getprop "$1" | tr -d '\r'; }
[[ $(prop ro.kernel.qemu) == 1 && $(prop sys.boot_completed) == 1 && $(prop ro.product.cpu.abi) == x86_64 ]]
a shell 'svc wifi disable; svc data disable; getprop ro.build.version.sdk; settings get global wifi_on; settings get global mobile_data; dumpsys connectivity | grep "Active default network" || true' | tee "$log/platform.txt"
grep -qi 'Active default network: *none' "$log/platform.txt" || { echo 'Did not observe a disconnected disposable Android guest; stopping.' >&2; exit 2; }
apk="$out/WordHarbor-offline-reading-0.1.0$variant-x86_64.apk"
sha256sum "$apk" | tee "$log/apk-hash.txt"
timeout "$deadline" "$adb" -H 127.0.0.1 -P "$port" -s "$serial" install -r "$apk" | tee "$log/install.txt"
grep -qx Success <(tr -d '\r' < "$log/install.txt")
a shell am start -W -n studio.wordharbor.offlinereading/studio.wordharbor.reading.PilotActivity | tee "$log/launcher.txt"
grep -q 'Status: ok' "$log/launcher.txt"
a exec-out screencap -p > "$log/launch.png"
a shell cmd appops get studio.wordharbor.offlinereading RECORD_AUDIO > "$log/before-mic.txt"
if [[ ${PILOT_NATIVE_NOINSTRUMENT:-0} != 1 ]]; then
  timeout 25 "$adb" -H 127.0.0.1 -P "$port" -s "$serial" install -r "$out/reading-internal-qa-only.apk" | tee "$log/install-qa.txt"
  grep -qx Success <(tr -d '\r' < "$log/install-qa.txt")
  timeout "$fixture_deadline" "$adb" -H 127.0.0.1 -P "$port" -s "$serial" shell am instrument -w studio.wordharbor.offlinereading.qa/studio.wordharbor.readingqa.PilotInstrument | tee "$log/jni-cases.txt"
  grep -q 'INSTRUMENTATION_CODE: -1' "$log/jni-cases.txt"
  ! grep -q 'qa_error' "$log/jni-cases.txt"
  a shell am start -W -n studio.wordharbor.offlinereading/studio.wordharbor.reading.PilotActivity | tee "$log/launcher-after-jni.txt"
fi
echo "Next: collect actual UI parent-off, deny, allow, listen completion, explicit mic tap, visible countdown, cancel/background, optional silence. Don't count JNI fixture success as hardware audio."
