#!/usr/bin/env python3
"""Emit the same-signer APK feed to stdout. Publish only after verifying the Release asset."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("previous_apk", type=Path)
parser.add_argument("release_apk", type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
sdk = Path(os.environ.get("ANDROID_SDK_ROOT", root / ".local/sdk")) / "build-tools/35.0.0"
subprocess.run(["python3", str(root / "tests/verify-apk-upgrade.py"), str(args.previous_apk),
                str(args.release_apk)], check=True, stdout=__import__("sys").stderr)
def cmd(name, *params):
    return subprocess.check_output([str(sdk / name), *params, str(args.release_apk)], text=True)

certificate = re.findall(r"(?m)^Signer #\d+ certificate SHA-256 digest: ([0-9a-f]{64})$",
                         cmd("apksigner", "verify", "--print-certs"))
if certificate != ["6c5a85505823091eac0974597049d45a6f7dbeea791b60dcc72fbed82f60b126"]:
    raise SystemExit("Unexpected production release certificate")
metadata = re.search(r"(?m)^package: name='studio\.wordharbor' versionCode='([0-9]+)' versionName='([0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6})'", cmd("aapt", "dump", "badging"))
if not metadata:
    raise SystemExit("Unexpected Android package metadata")
code, version = metadata.groups()
if args.release_apk.name != f"WordHarbor-{version}-preview.apk":
    raise SystemExit("APK name must match the name used by the in-game update channel")
size = args.release_apk.stat().st_size
if size <= 0 or size > 180 * 1024 * 1024:
    raise SystemExit("APK size not supported by the updater")
with args.release_apk.open("rb") as stream:
    digest = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        digest.update(block)
print(json.dumps({"schema": 1, "package": "studio.wordharbor", "versionCode": int(code),
                  "version": version, "size": size, "sha256": digest.hexdigest()}, indent=2))
