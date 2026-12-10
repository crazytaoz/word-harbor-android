#!/usr/bin/env python3
"""Verify a signed Word Harbor Release payload without installing or publishing it."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
PACKAGE = "studio.wordharbor.v2"
CERT = (ROOT / "docs/release/major-v2-android-certificate.sha256").read_text().split()[0]
COURSE_KEY = (ROOT / "docs/release/course-publisher.sha256").read_text().split()[0]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def cli(*args):
    return subprocess.check_output(args, cwd=ROOT, timeout=90)


def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def fingerprints(z, prefix):
    out = {}
    seen = set()
    for item in z.infolist():
        name = item.filename
        bits = name.rstrip("/").split("/")
        require(name.startswith(prefix) and all(x not in {"", ".", ".."} for x in bits)
                and "\\" not in name and name not in seen, "Unexpected or repeated source path")
        seen.add(name)
        if item.is_dir():
            continue
        require(not item.flag_bits & 1, "Encrypted source member")
        with z.open(item) as f:
            sha = hashlib.file_digest(f, "sha256").hexdigest()
        mode = item.external_attr >> 16
        out[name] = (sha, stat.S_IFMT(mode), bool(mode & stat.S_IXUSR))
    return out


def verify(args):
    version = args.version
    require(re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version), "Expected release version x.y.z")
    require(re.fullmatch(r"[a-f0-9]{40}", args.source), "Expected full source commit SHA")
    require(cli("git", "rev-parse", args.source + "^{commit}").decode().strip() == args.source,
            "Source must identify an exact Git commit in this checkout")
    payload = args.payload.resolve(strict=True)
    apk_name, source_name = f"WordHarbor-{version}.apk", f"WordHarbor-{version}-source.zip"
    names = {apk_name, source_name}
    found = {}
    for line in (payload / "SHA256SUMS").read_text(encoding="ascii").splitlines():
        match = re.fullmatch(r"([a-f0-9]{64}) [ *](.+)", line)
        require(match and match[2] in names and match[2] not in found, "Invalid release checksum manifest")
        found[match[2]] = match[1]
    require(set(found) == names, "Checksum manifest must cover APK and source ZIP exactly")
    for name in sorted(names):
        path = payload / name
        require(path.is_file() and not path.is_symlink() and digest(path) == found[name],
                f"Release checksum mismatch: {name}")
    source = payload / source_name
    prefix = f"WordHarbor-{version}-source/"
    with zipfile.ZipFile(source) as artifact:
        require(artifact.comment == args.source.encode("ascii"), "Source archive comment differs from expected commit")
        expected_bytes = cli("git", "archive", "--format=zip", "--prefix=" + prefix, args.source)
        with zipfile.ZipFile(io.BytesIO(expected_bytes)) as expected:
            require(fingerprints(artifact, prefix) == fingerprints(expected, prefix),
                    "Source ZIP content does not match the Git commit")

    apk = payload / apk_name
    tools = Path(os.environ["ANDROID_SDK_ROOT"]) / "build-tools/35.0.0"
    badging = cli(str(tools / "aapt"), "dump", "badging", str(apk)).decode()
    meta = re.search(r"(?m)^package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']+)'", badging)
    require(meta and meta[1] == PACKAGE and meta[3] == version,
            "Wrong package ID or versionName in signed APK")
    code = int(meta[2])
    if args.after_version_code is not None:
        require(code > args.after_version_code, "versionCode must exceed the most recent published APK")
    certs = cli(str(tools / "apksigner"), "verify", "--min-sdk-version", "29", "--max-sdk-version", "29",
                "--print-certs", str(apk)).decode()
    require(re.findall(r"(?m)^Signer #[0-9]+ certificate SHA-256 digest: ([0-9a-f]{64})$", certs) == [CERT],
            "Unexpected certificate for the Android 10 official track")
    with zipfile.ZipFile(apk) as app:
        require(hashlib.sha256(app.read("assets/course-pack-public.der")).hexdigest() == COURSE_KEY,
                "Unexpected bundled course publisher key")
        require(app.getinfo("assets/course-seed/main-r1.zip").file_size > 0, "Fish course seed is missing")
    cli(sys.executable, str(ROOT / "tests/check-paused-reading-apk.py"), str(apk))
    return {"package": PACKAGE, "version": version, "version_code": code, "source_commit": args.source,
            "apk_certificate_sha256": CERT, "course_key_sha256": COURSE_KEY,
            "sha256": found, "android_runtime_tested": False, "published": False}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("payload", type=Path)
    parser.add_argument("--version", required=True)
    parser.add_argument("--source", required=True)
    parser.add_argument("--after-version-code", type=int)
    args = parser.parse_args()
    try:
        print(json.dumps(verify(args), ensure_ascii=False, indent=2))
    except (OSError, KeyError, ValueError, zipfile.BadZipFile, subprocess.SubprocessError) as problem:
        parser.exit(1, f"Release payload rejected: {problem}\n")


if __name__ == "__main__":
    main()
