#!/usr/bin/env bash
# Requires an already running, isolated, offline Android target. Does not boot an emulator,
# alter connectivity, clear shared logcat, request permissions, or modify the main game.
set -euo pipefail
cd "$(dirname -- "$0")/.."
[[ $# == 3 ]] || { echo 'usage: hand3d-native-smoke.sh SERIAL [auto|webgl1] OUTPUT_DIRECTORY' >&2; exit 2; }
serial="$1" mode="$2" out=$(realpath -m "$3")
case "$mode" in auto|webgl1) ;; *) exit 2;; esac
apk=${HAND3D_APK:-out/WordHarbor-Hand-3D-Prototype-r150.apk}
pkg=${HAND3D_PACKAGE:-studio.wordharbor.hand3d}
case "$pkg" in studio.wordharbor.hand3d|studio.wordharbor.hand3d.compat) ;; *) exit 2;; esac
activity="$pkg/studio.wordharbor.hand3d.PilotActivity"
delay=${PILOT_BEAT_DELAY:-1.95}
[[ "$delay" =~ ^[0-9]+(\.[0-9]+)?$ ]] || exit 2
mkdir -p "$out"
adb=("${ADB:-adb}" -s "$serial")
"${adb[@]}" get-state | grep -qx 'device'
"${adb[@]}" shell 'getprop ro.build.version.sdk; dumpsys webviewupdate; dumpsys connectivity | grep "Active default network"' \
    | tee "$out/environment.txt"
if ! grep -qiE 'Active default network: (none|null|<none>)' "$out/environment.txt"; then
    echo 'The target did not confirm no default network. Turn off network on the dedicated test device before continuing.' >&2
    exit 2
fi
host_sha=$(sha256sum "$apk" | awk '{print $1}')
printf 'host APK SHA-256: %s\n' "$host_sha" | tee "$out/apk-sha256.txt"
"${adb[@]}" install --no-streaming -r "$apk"
remote=$("${adb[@]}" shell pm path "$pkg" | tr -d '\r' | sed -n 's/^package://p')
[[ "$remote" =~ ^/data/app/[a-zA-Z0-9_/+=~.-]+/base\.apk$ ]] || { echo 'Unexpected installed APK path' >&2; exit 2; }
device_sha=$("${adb[@]}" shell "sha256sum '$remote'" | tr -d '\r' | awk '{print $1}')
printf 'installed APK SHA-256: %s\n' "$device_sha" | tee -a "$out/apk-sha256.txt"
[[ "$device_sha" == "$host_sha" ]] || { echo 'Installed bytes do not match the candidate' >&2; exit 2; }
"${adb[@]}" shell am force-stop "$pkg"
if [[ "${PILOT_KEEP_RUNNING:-0}" != 1 ]]; then
    trap '"${adb[@]}" shell am force-stop "$pkg" >/dev/null 2>&1 || true' EXIT
fi
"${adb[@]}" shell am start -W -n "$activity" --es renderer "$mode" | tee "$out/start.txt"
pid=''
for _ in {1..30}; do
    pid=$("${adb[@]}" shell pidof "$pkg" | tr -d '\r' || true)
    if [[ "$pid" =~ ^[0-9]+$ ]]; then
        "${adb[@]}" logcat -d --pid="$pid" -s WordHarbor3D >"$out/logcat.txt"
        if grep -q 'Offline lesson initialized' "$out/logcat.txt"; then break; fi
    fi
    sleep 1
done
grep 'Offline lesson initialized' "$out/logcat.txt"
"${adb[@]}" exec-out screencap -p >"$out/stage.png"
sleep .3
"${adb[@]}" exec-out screencap -p >"$out/stage-animation.png"
read -r sx sy tx ty < <(python3 - "$out/stage.png" <<'PY'
import sys
from PIL import Image
W,H=Image.open(sys.argv[1]).size
assert W>H, 'Expected the landscape pilot activity to be foreground'
w,h=min(W,H*16/9),min(H,W*9/16)
left,top=(W-w)/2,(H-h)/2
print(round(left+w*.5),round(top+h*.45),round(left+w*.582),round(top+h*.872))
PY
)
# Coordinate input from adb (not DOM clicks), in the same process clock as the real beat.
# A separate early capture does not add network/polling latency to the touch timeline.
(
    sleep .6
    "${adb[@]}" exec-out screencap -p >"$out/before-palm-tap.png"
) &
capture_pid=$!
"${adb[@]}" shell "input tap $sx $sy; sleep $delay; input tap $tx $ty"
"${adb[@]}" exec-out screencap -p >"$out/after-palm-tap.png"
wait "$capture_pid"
python3 - "$out/before-palm-tap.png" "$out/after-palm-tap.png" <<'PY'
from PIL import Image
import sys
a,b=[Image.open(f).convert('RGB') for f in sys.argv[1:]]
assert a.size==b.size
w,h=a.size
xs=range(round(w*.38),round(w*.62),2)
ys=range(round(h*.31),round(h*.60),2)
delta=[b.getpixel((x,y)) for x in xs for y in ys if
       sum(abs(p-q) for p,q in zip(a.getpixel((x,y)),b.getpixel((x,y))))>38]
print('Android compositor character area:',len(delta),'changed samples and',len(set(delta)),'changed colors')
# A changing UI can also change pixels. Review both screenshots and the graphics log
# to confirm the character itself and a gesture; this alone is not a 3D pass.
PY
"${adb[@]}" logcat -d --pid="$pid" -s WordHarbor3D >"$out/logcat.txt"
grep -E 'provider=|hardwareAccelerated=|mode=|graphics=|score=' "$out/logcat.txt"
grep -q 'hit=palm score=100' "$out/logcat.txt" || {
    echo 'Boot screenshots saved, but no in-window palm hit; inspect timing and retry physical input.' >&2
    exit 3
}
echo 'PASS: offline APK initialized and physical coordinate touch scored. Inspect screenshots before calling actual 3D proven.'
