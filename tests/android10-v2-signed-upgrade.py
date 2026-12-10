#!/usr/bin/env python3
"""Black-box signed upgrade: use only UI and ADB on a fresh Android 10 emulator."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import time
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
APP = "studio.wordharbor.v2"
PUBLISHER = "98f971db5865e144a26931e721d072f368e13fe769d25229d2876448dc543157"
SIGNER = (ROOT / "docs/release/major-v2-android-certificate.sha256").read_text().split()[0]
BASELINE = "64c96ab1ae488d90410b73a7ad42dbbd8187703cccccc47120dcbb6c270e0c66"
APK_TOOLS = Path(os.environ["ANDROID_SDK_ROOT"]) / "build-tools/35.0.0"


def check(ok, message):
    if not ok:
        raise RuntimeError(message)


def cmd(*args, raw=False):
    return subprocess.run([str(x) for x in args], capture_output=True, timeout=100,
                          check=True, text=not raw).stdout


def adb(*args, raw=False):
    return cmd(Path(os.environ["ANDROID_SDK_ROOT"]) / "platform-tools/adb", *args, raw=raw)


def shell(*args):
    return adb("shell", *args).strip()


def inspect(apk, expected_hash):
    digest = hashlib.sha256(apk.read_bytes()).hexdigest()
    check(digest == expected_hash, "Unexpected APK digest: " + apk.name)
    badging = cmd(APK_TOOLS / "aapt", "dump", "badging", apk)
    meta = re.search(r"(?m)^package: name='([^']+)' versionCode='([0-9]+)'", badging)
    check(meta and meta[1] == APP, "Wrong application track")
    check("android.permission.RECORD_AUDIO" not in badging, "APK requests microphone")
    certs = cmd(APK_TOOLS / "apksigner", "verify", "--min-sdk-version", "29",
                "--max-sdk-version", "29", "--print-certs", apk)
    check(re.findall(r"(?m)^Signer #[0-9]+ certificate SHA-256 digest: ([0-9a-f]{64})", certs)
          == [SIGNER], "Wrong Android 10 APK signer")
    with zipfile.ZipFile(apk) as z:
        check(hashlib.sha256(z.read("assets/course-pack-public.der")).hexdigest()
              == PUBLISHER, "Wrong course-pack publisher key")
        check(z.getinfo("assets/course-seed/main-r1.zip").file_size > 0, "Missing offline course pack")
    return {"package": APP, "versionCode": int(meta[2]), "sha256": digest,
            "apk_signer_sha256": SIGNER, "course_publisher_sha256": PUBLISHER}


class UI:
    def __init__(self, evidence):
        self.evidence = evidence

    def dump(self):
        path = "/data/local/tmp/wh-signed-upgrade.xml"
        shell("rm", "-f", path)
        shell("uiautomator", "dump", path)
        xml = shell("cat", path)
        (self.evidence / "last-ui.xml").write_text(xml, encoding="utf-8")
        return [n for n in ET.fromstring(xml).iter("node") if n.get("package") == APP]

    @staticmethod
    def match(nodes, label, partial=False, enabled=False):
        for node in nodes:
            if enabled and (node.get("enabled") != "true" or node.get("clickable") != "true"):
                continue
            for value in (node.get("text", ""), node.get("content-desc", "")):
                if (label in value if partial else label == value):
                    xy = tuple(map(int, re.findall(r"\d+", node.get("bounds", ""))))
                    if len(xy) == 4 and xy[2] > xy[0] and xy[3] > xy[1]:
                        return xy
        return None

    def get(self, label, *, tap=False, partial=False, seconds=45):
        deadline = time.monotonic() + seconds
        while time.monotonic() < deadline:
            try:
                xy = self.match(self.dump(), label, partial, tap)
            except (subprocess.SubprocessError, ET.ParseError):
                xy = None
            if xy:
                if tap:
                    shell("input", "tap", str((xy[0]+xy[2])//2), str((xy[1]+xy[3])//2))
                return
            time.sleep(.5)
        raise RuntimeError("Not found on Android: " + label)

    def course(self, label, tap=True):
        # Search first from the current page; later courses can share overlapping pages.
        for direction in ("看后面的汉字", "看前面的汉字"):
            for _ in range(18):
                nodes = self.dump()
                xy = self.match(nodes, label, enabled=True)
                if xy:
                    if tap:
                        self.tap_bounds(xy)
                    return
                step = self.match(nodes, direction, enabled=True)
                if not step:
                    break
                self.tap_bounds(step)
        raise RuntimeError("Not found on map: " + label)

    @staticmethod
    def tap_bounds(xy):
        shell("input", "tap", str((xy[0]+xy[2])//2), str((xy[1]+xy[3])//2))

    def shot(self, name):
        (self.evidence / (name + ".png")).write_bytes(adb("exec-out", "screencap", "-p", raw=True))


def launch(version):
    check(re.search(r"\bversionCode=" + str(version) + r"\b", shell("dumpsys", "package", APP)),
          "Wrong installed version")
    shell("am", "force-stop", APP)
    check("Status: ok" in shell("am", "start", "-W", "-n", APP + "/studio.wordharbor.MainActivity"),
          "Main activity did not start")


def offline():
    check(shell("settings", "get", "global", "airplane_mode_on") == "1", "Airplane mode off")
    check(shell("settings", "get", "global", "wifi_on") == "0", "Wi-Fi on")
    check(re.search(r"(?mi)^\s*Active default network: (?:none|null|-1)\s*$",
                    shell("dumpsys", "connectivity")), "Network still active")


def mark_prior_courses(ui):
    ui.get("设置", tap=True, seconds=180)
    ui.get("地图进度管理", tap=True, partial=True)
    ui.get("选全部未学", tap=True)
    ui.get("标为已学（", tap=True, partial=True)
    ui.get("已标为已学：", partial=True)
    ui.get("返回设置", tap=True)
    ui.get("返回地图", tap=True)


def play_test60(ui, wrong):
    for index, (correct, incorrect) in enumerate(zip("工厂男鱼白", "飞伞中男头"), 1):
        ui.get("%02d/05" % index)
        if index in wrong:
            ui.get(incorrect, tap=True)
            ui.get("重新选字", partial=True)
        ui.get(correct, tap=True)
    ui.get("60%" if wrong else "100%")


def fish(ui, name):
    ui.course("打开鱼字关卡")
    ui.get("拖着小鱼往左上瞄准", partial=True)
    ui.get("点击辅助跳过龙门", partial=True)
    ui.shot(name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("evidence", type=Path)
    parser.add_argument("--avd", required=True, help="Name of the freshly created disposable AVD")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--candidate", type=Path)
    group.add_argument("--baseline-only", action="store_true", help="Rehearse the public APK UI; not an upgrade pass")
    parser.add_argument("--candidate-sha256")
    parser.add_argument("--source-commit")
    args = parser.parse_args()
    args.evidence.mkdir(parents=True, exist_ok=True)
    report = args.evidence / "signed-v2-upgrade.json"
    check(not report.exists(), "Use a fresh evidence directory")
    ui = UI(args.evidence)
    old = inspect(args.baseline, BASELINE)
    check(old["versionCode"] == 69, "Expected the published v2.3.1")
    new = None
    if args.candidate:
        check(re.fullmatch(r"[a-f0-9]{64}", args.candidate_sha256 or ""), "Expected candidate digest required")
        check(re.fullmatch(r"[a-f0-9]{40}", args.source_commit or ""), "Exact build source commit required")
        new = inspect(args.candidate, args.candidate_sha256)
        check(new["versionCode"] > 69, "Candidate versionCode must exceed v2.3.1")

    check(re.fullmatch(r"emulator-\d+", os.environ.get("ANDROID_SERIAL", "")), "Explicit emulator required")
    check(re.fullmatch(r"wh-[\w.-]+", args.avd), "Word Harbor disposable AVD required")
    check(adb("emu", "avd", "name").splitlines()[0] == args.avd, "Wrong emulator instance")
    check(shell("getprop", "ro.build.version.sdk") == "29", "Android 10 required")
    check("package:" + APP not in shell("pm", "list", "packages", APP).splitlines(),
          "App already installed; use a clean AVD")
    offline()
    check("Success" in adb("install", "--no-streaming", args.baseline), "Baseline install failed")
    print("Installed exact public v2.3.1; waiting for its local courses.", flush=True)
    launch(69)
    mark_prior_courses(ui)
    print("Baseline progress set with Android UI.", flush=True)
    # Enter the final map page via the enabled page controls before opening the assessment.
    ui.course("打开测60摸底测验")
    play_test60(ui, set())
    ui.get("再测一次", tap=True)
    play_test60(ui, {1, 2})
    ui.shot("01-baseline-test60-latest-60")
    ui.get("继续学习", tap=True)
    launch(69)
    # The map shows best; latest was acquired in the old APK, not exposed by the map.
    ui.course("打开测60摸底测验", tap=False)
    ui.get("已测 100%", partial=True)
    ui.shot("02-baseline-best-100-after-restart")
    fish(ui, "03-baseline-offline-fish")
    if args.baseline_only:
        print("PASS baseline rehearsal only: genuine v2.3.1 UI; formal upgrade not tested")
        return

    check("Success" in adb("install", "-r", "--no-streaming", args.candidate), "In-place upgrade failed")
    launch(new["versionCode"])
    offline()
    ui.course("打开测60摸底测验", tap=False)
    ui.get("已测 100%", partial=True)
    ui.course("打开皮字关卡", tap=False)
    ui.shot("04-candidate-best-and-unlocked-pi")
    ui.get("设置", tap=True)
    ui.get("地图进度管理", tap=True, partial=True)
    ui.get("手动已学", partial=True)
    ui.shot("05-candidate-manual-marks-preserved")
    ui.get("返回设置", tap=True)
    ui.get("返回地图", tap=True)
    fish(ui, "06-candidate-offline-fish")
    offline()
    report.write_text(json.dumps({
        "result": "pass", "android_api": 29, "source_commit": args.source_commit,
        "baseline": old, "candidate": new, "install": "adb install -r, no uninstall",
        "verified": ["restarted with manual lesson marks", "map best Test 60 score 100%",
                     "Pi remains unlocked", "offline Fish playscreen on both APKs"],
        "not_verified": ["persisted latest Test 60 score after upgrade (not shown by the UI)",
                         "completed gameplay save (separate acceptance required)"],
    }, indent=2) + "\n", encoding="utf-8")
    print("PASS signed upgrade UI: manual progress, best Test 60, unlocked Pi, offline Fish.")


if __name__ == "__main__":
    main()
