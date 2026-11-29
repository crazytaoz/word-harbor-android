#!/usr/bin/env python3
"""Install and exercise a signed APK on a disposable, booted Android emulator.

Example: ANDROID_SERIAL=emulator-5554 python3 tests/android-offline.py out/game.apk /tmp/game-shots
This switches the emulator offline and clears Word Harbor's data. It refuses real devices.
"""
import argparse
import os
from pathlib import Path
import re
import subprocess
import time
import xml.etree.ElementTree as ET

PARSER = argparse.ArgumentParser(description=__doc__)
PARSER.add_argument('apk', type=Path)
PARSER.add_argument('screens', type=Path)
PARSER.add_argument('--start-only', action='store_true')
PARSER.add_argument('--expect-blank', action='store_true', help='Reproduce the old launch failure')
PARSER.add_argument('--gesture-dex', type=Path, default=Path('build/android-gesture.dex'))
ARGS = PARSER.parse_args()
APK = ARGS.apk.resolve()
SCREENS = ARGS.screens.resolve()
SCREENS.mkdir(parents=True, exist_ok=True)
APP = 'studio.wordharbor'
TARGET = APP + '/.MainActivity'


def adb(*args, binary=False):
    result = subprocess.run(
        [os.environ.get('ADB', 'adb'), *args],
        timeout=100, capture_output=True, text=not binary
    )
    if result.returncode:
        raise RuntimeError('adb %s: %s %s' % (args, result.stdout, result.stderr))
    return result.stdout


def shell(*args):
    return adb('shell', *args).strip()


def capture(name):
    (SCREENS / (name + '.png')).write_bytes(adb('exec-out', 'screencap', '-p', binary=True))


def dump():
    xml = '/data/local/tmp/wordharbor-ui.xml'
    shell('rm', '-f', xml)
    shell('uiautomator', 'dump', xml)
    return ET.fromstring(shell('cat', xml))


def find(label, match='exact', seconds=35):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        try:
            tree = dump()
        except (RuntimeError, ET.ParseError):
            time.sleep(.7)
            continue
        nodes = list(tree.iter('node'))
        # With CPU emulation the Android shell UI can itself be briefly slow.
        # Never dismiss an ANR in the game under test.
        if any("System UI isn't responding" == n.get('text') for n in nodes):
            wait = next((n for n in nodes if n.get('text') == 'Wait'), None)
            if wait is not None:
                x, y, u, v = bounds(wait)
                shell('input', 'tap', str((x+u)//2), str((y+v)//2))
                continue
        for node in nodes:
            if node.get('package') != APP:
                continue
            for value in (node.get('text', ''), node.get('content-desc', '')):
                if (label == value if match == 'exact' else label in value):
                    return node
        time.sleep(.35)
    raise AssertionError('Not visible in Android UI: ' + label)


def bounds(node):
    return tuple(map(int, re.findall(r'\d+', node.get('bounds'))))


def tap(label, match='exact'):
    x, y, u, v = bounds(find(label, match))
    assert u > x and v > y, label
    shell('input', 'tap', str((x+u)//2), str((y+v)//2))


def launch():
    shell('am', 'force-stop', APP)
    shell('am', 'start', '-W', '-n', TARGET)


def offline():
    for setting, transport in [('wifi_on', 'wifi'), ('mobile_data', 'data')]:
        if shell('settings', 'get', 'global', setting) != '0':
            shell('svc', transport, 'disable')
        assert shell('settings', 'get', 'global', setting) == '0', setting
    # Wait for Android to remove its default route. Airplane-mode broadcasts
    # require a system permission on some versions, so disable transports directly.
    for _ in range(10):
        connectivity = shell('dumpsys', 'connectivity')
        active = re.search(r'(?im)^\s*Active default network:\s*(.+)$', connectivity)
        if active and active.group(1).strip().lower() in ('none', 'null', '-1'):
            return
        if not active and not re.search(r'(?im)^\s*\*?NetworkAgentInfo', connectivity):
            return
        time.sleep(.4)
    raise AssertionError('Emulator still reports an active network')


def outline_bbox():
    x, y, u, v = bounds(find('目的五笔描红田字格'))
    # It is the content box of the SVG element; the 350:310 viewBox may letterbox.
    scale = min((u-x) / 350, (v-y) / 310)
    return x + (u-x-350*scale)/2, y + (v-y-310*scale)/2, scale


def draw(points):
    x, y, scale = outline_bbox()
    points = [(round(x+u*scale), round(y+v*scale)) for u, v in points]
    a, b = points[0]
    c, d = points[-1]
    if len(points) == 2:
        shell('input', 'swipe', str(a), str(b), str(c), str(d), '730')
    else:
        shell('CLASSPATH=/data/local/tmp/wordharbor-gesture.dex', 'app_process', '/system/bin',
              'AndroidGesture', *(str(z) for p in points for z in p))


assert re.fullmatch(r'emulator-\d+', os.environ.get('ANDROID_SERIAL', '')), 'Specify a disposable emulator with ANDROID_SERIAL'
assert '1' in (shell('getprop', 'ro.kernel.qemu'), shell('getprop', 'ro.boot.qemu')), 'Not an emulator'
assert shell('getprop', 'sys.boot_completed') == '1', 'Android is still booting'
print('Android SDK:', shell('getprop', 'ro.build.version.sdk'), flush=True)
print(next((line.strip() for line in shell('dumpsys', 'webviewupdate').splitlines()
            if 'Current WebView package' in line), 'WebView version not reported'), flush=True)
offline()
print('Offline: Wi-Fi off, mobile data off, no active default network', flush=True)
print(adb('install', '-r', str(APK)).strip() + ' (' + APK.name + ')', flush=True)
shell('pm', 'clear', APP)
shell('input', 'keyevent', 'KEYCODE_WAKEUP')
shell('input', 'keyevent', '82')  # Unlock a test AVD without a PIN.
launch()
print('Launcher activity started', flush=True)
if ARGS.expect_blank:
    time.sleep(4)
    capture('01-map')
    assert not any(n.get('text') == '出发认字' or n.get('content-desc') == '出发认字'
                   for n in dump().iter('node')), 'The old APK unexpectedly showed the start button'
    print('Old APK: start button absent after launch', flush=True)
    raise SystemExit(0)
try:
    find('出发认字')
finally:
    capture('01-map')
print('PASS: offline cold launch shows map and start button', flush=True)

if not ARGS.start_only:
    adb('push', str(ARGS.gesture_dex.resolve()), '/data/local/tmp/wordharbor-gesture.dex')
    shell('chmod', '444', '/data/local/tmp/wordharbor-gesture.dex')
    tap('出发认字')
    tap('继续看', 'contains')
    tap('继续看', 'contains')
    tap('去认字', 'contains')
    tap('播放 目 的读音')
    capture('02-know')
    print('PASS: entered story and flashcards via Android touch', flush=True)
    tap('去读一读', 'contains')
    tap('播放示范读音')
    tap('读下一个', 'contains')
    tap('读下一个', 'contains')
    tap('去码头练习', 'contains')
    tap('火')
    find('再听一听，试试另一张。')
    capture('03-quiz')
    for i in (1, 2, 3):
        find('码头挑战 · %d / 3' % i)
        tap('目')
    find('第 1 / 5 笔')
    capture('04-trace')
    print('PASS: reading and three quiz answers unlocked tracing', flush=True)
    draw([(99, 248), (100, 64)])
    find('先从亮点开始哦。')
    draw([(100, 64), (99, 248)])
    find('第 2 / 5 笔')
    draw([(103, 65), (252, 64), (253, 250)])
    find('第 3 / 5 笔')
    draw([(105, 124), (250, 123)])
    find('第 4 / 5 笔')
    draw([(106, 183), (249, 183)])
    find('第 5 / 5 笔')
    draw([(106, 243), (249, 242)])
    find('胜利过关')
    capture('05-win')
    launch()
    find('再玩一次')
    print('PASS: offline learning, flashcards, pronunciation buttons, quiz, handwriting and persisted victory', flush=True)
