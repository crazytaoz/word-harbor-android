#!/usr/bin/env python3
"""Fail unless two signed APKs can be an in-place upgrade for this app."""
import os
import re
import subprocess
import sys
from pathlib import Path


def run(tool, *args):
    return subprocess.check_output([str(tools / tool), *args], stderr=subprocess.STDOUT, text=True)


def identity(apk):
    if not apk.is_file():
        raise ValueError(f"APK not found: {apk}")
    badging = run("aapt", "dump", "badging", str(apk))
    meta = re.search(r"(?m)^package: name='([^']+)' versionCode='([0-9]+)'", badging)
    if not meta:
        raise ValueError(f"Cannot read APK package/version: {apk.name}")
    verified = run("apksigner", "verify", "--print-certs", str(apk))
    signers = re.findall(r"(?mi)^Signer #\d+ certificate SHA-256 digest: ([a-f0-9]{64})\s*$", verified)
    if len(signers) != 1:
        raise ValueError(f"Expected exactly one verified signer: {apk.name}")
    return meta[1], int(meta[2]), signers[0].lower()


if len(sys.argv) != 3:
    sys.exit("Usage: verify-apk-upgrade.py PREVIOUS_APK CANDIDATE_APK")
root = Path(__file__).resolve().parents[1]
tools = Path(os.environ.get("ANDROID_SDK_ROOT", root / ".local/sdk")) / "build-tools/35.0.0"
try:
    previous = identity(Path(sys.argv[1]))
    candidate = identity(Path(sys.argv[2]))
    expected = os.environ.get("WORDHARBOR_EXPECT_UPGRADE_PACKAGE", "studio.wordharbor")
    if expected not in {"studio.wordharbor", "studio.wordharbor.v1", "studio.wordharbor.v2"}:
        raise ValueError("Unknown formal package track")
    if previous[0] != expected or candidate[0] != expected:
        raise ValueError("Package name differs from the selected published app")
    if previous[2] != candidate[2]:
        raise ValueError("Signing certificate differs from the published app")
    if candidate[1] <= previous[1]:
        raise ValueError("Candidate versionCode must exceed the published versionCode")
except subprocess.CalledProcessError as exc:
    sys.exit(f"APK upgrade check failed: {exc.output.strip()}")
except (OSError, ValueError) as exc:
    sys.exit(f"APK upgrade check failed: {exc}")
print(f"PASS: {candidate[0]}, versionCode {previous[1]} → {candidate[1]}, same verified signing certificate.")
