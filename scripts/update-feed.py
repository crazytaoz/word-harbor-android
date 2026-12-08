#!/usr/bin/env python3
"""Emit an APK feed to stdout. Publish only after verifying the Release asset."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("previous_apk", type=Path)
parser.add_argument("release_apk", type=Path)
parser.add_argument("--track", choices=("legacy","major","major-v2"), default="legacy")
parser.add_argument("--expected-signer-sha256", help="Required separately pinned public APK certificate SHA-256 for the major track")
parser.add_argument("--first-major-v2-new-signer-release", action="store_true",
                    help="One-time v2.2.0 to v2.3.0 clean-install signing cutover (not an in-place upgrade)")
args = parser.parse_args()
if args.first_major_v2_new_signer_release and args.track != "major-v2":
    parser.error("Signing cutover is only available for major-v2")
root = Path(__file__).resolve().parents[1]
legacy = args.track == "legacy"
expected_package = {"legacy": "studio.wordharbor", "major": "studio.wordharbor.v1",
                    "major-v2": "studio.wordharbor.v2"}[args.track]
expected_certificate = "6c5a85505823091eac0974597049d45a6f7dbeea791b60dcc72fbed82f60b126" if legacy else args.expected_signer_sha256
if not expected_certificate or not re.fullmatch(r"[a-f0-9]{64}",expected_certificate):
    raise SystemExit("Pin the selected APK track's verified release certificate")
if args.track == "major-v2":
    pinned = (root / "docs/release/major-v2-android-certificate.sha256").read_text().strip()
    if expected_certificate != pinned:
        raise SystemExit("Major-v2 APK release certificate differs from its fixed pin")
if legacy and args.expected_signer_sha256 and args.expected_signer_sha256 != expected_certificate:
    raise SystemExit("Legacy APK release certificate differs from its fixed pin")
sdk = Path(os.environ.get("ANDROID_SDK_ROOT", root / ".local/sdk")) / "build-tools/35.0.0"
if args.first_major_v2_new_signer_release:
    # Permit the one authorized clean-install cutover only from the exact published predecessor.
    with args.previous_apk.open("rb") as stream:
        old_sha = hashlib.file_digest(stream, "sha256").hexdigest()
    if old_sha != "94b35bbd43dcc54e0ff88c51c9a5c0b1be75d0927f2981552331d4d2644673db":
        raise SystemExit("Cutover requires the original published v2.2.0 APK")
else:
    subprocess.run(["python3", str(root / "tests/verify-apk-upgrade.py"), str(args.previous_apk),
                    str(args.release_apk)], check=True, stdout=__import__("sys").stderr,
                   env={**os.environ,"WORDHARBOR_EXPECT_UPGRADE_PACKAGE":expected_package})
def cmd(name, *params):
    return subprocess.check_output([str(sdk / name), *params, str(args.release_apk)], text=True)

certificate = re.findall(r"(?m)^Signer #\d+ certificate SHA-256 digest: ([0-9a-f]{64})$",
                         cmd("apksigner", "verify", "--print-certs"))
if certificate != [expected_certificate]:
    raise SystemExit("Unexpected production release certificate")
metadata = re.search(r"(?m)^package: name='"+re.escape(expected_package)+r"' versionCode='([0-9]+)' versionName='([0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6})'", cmd("aapt", "dump", "badging"))
if not metadata:
    raise SystemExit("Unexpected Android package metadata")
code, version = metadata.groups()
if args.first_major_v2_new_signer_release:
    if (code, version) != ("68", "2.3.0"):
        raise SystemExit("Cutover only applies to v2.3.0 (68)")
    # A test APK with the new outer signature but old native updater must not be offered.
    with ZipFile(args.release_apk) as apk:
        dex = [apk.read(name) for name in apk.namelist() if re.fullmatch(r"classes[0-9]*\.dex", name)]
    old_cert = b"f0ed900dfebfcc917b89d2184241daa28ae31858e4643a0e3fb1312acf40a599"
    if not any(expected_certificate.encode("ascii") in code_bytes for code_bytes in dex) or \
            any(old_cert in code_bytes for code_bytes in dex):
        raise SystemExit("The first new-signer APK must contain the updated native updater pin")
suffix = "-preview" if legacy else ""
if args.release_apk.name != f"WordHarbor-{version}{suffix}.apk":
    raise SystemExit("APK name must match the name used by the in-game update channel")
size = args.release_apk.stat().st_size
if size <= 0 or size > 180 * 1024 * 1024:
    raise SystemExit("APK size not supported by the updater")
with args.release_apk.open("rb") as stream:
    digest = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        digest.update(block)
print(json.dumps({"schema": 1, "package": expected_package, "versionCode": int(code),
                  "version": version, "size": size, "sha256": digest.hexdigest()}, indent=2))
