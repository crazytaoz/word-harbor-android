#!/usr/bin/env python3
"""Build a signed data-only ZIP and feed, then validate them with the Android publishing gate.

No uploads, credential retrieval, or APK signing. The caller supplies its private publisher
key outside the source directory and the matching public DER. Keep the key off GitHub.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
RULES = (
    (re.compile(r"lesson\.json\Z"), 96 * 1024),
    (re.compile(r"audio/[a-z][a-z0-9-]{0,62}\.mp3\Z"), 2 * 1024**2),
    (re.compile(r"images/[a-z][a-z0-9-]{0,62}\.png\Z"), 4 * 1024**2),
    (re.compile(r"echo/[a-z][a-z0-9-]{0,62}\.pcm\Z"), 40002),
)

def no_duplicates(pairs):
    out = {}
    for key, value in pairs:
        if key in out:
            raise ValueError(f"duplicate JSON key {key!r}")
        out[key] = value
    return out

def inputs(source):
    files = []
    remaining = 48 * 1024**2
    for folder, dirs, names in os.walk(source, followlinks=False):
        for name in dirs + names:
            if (Path(folder) / name).is_symlink():
                raise ValueError("symlinks are not curriculum inputs")
        for name in names:
            path = Path(folder) / name
            relative = path.relative_to(source).as_posix()
            limit = next((n for regex, n in RULES if regex.fullmatch(relative)), 0)
            meta = path.stat()
            if not stat.S_ISREG(meta.st_mode) or not 1 <= meta.st_size <= min(limit, remaining):
                raise ValueError(f"unsupported or oversized pack entry: {relative}")
            remaining -= meta.st_size
            files.append((relative, path, limit))
            if len(files) > 400:
                raise ValueError("too many files")
    if not any(name == "lesson.json" for name, *_ in files):
        raise ValueError("missing lesson.json")
    return sorted(files)

def build(args):
    source, output = args.source.resolve(), args.output.resolve()
    key, public = args.signing_key.resolve(), args.public_der.resolve()
    if not source.is_dir() or output == source or output.is_relative_to(source):
        raise ValueError("invalid input/output directories")
    if output.exists():
        raise ValueError("output must be a new directory")
    if key == source or key.is_relative_to(source):
        raise ValueError("private signer cannot be inside pack input")
    pass_args = []
    if args.signing_pass_file:
        pass_file = args.signing_pass_file.resolve()
        if pass_file == source or pass_file.is_relative_to(source) or not pass_file.is_file():
            raise ValueError("signer password file must be a private regular file outside pack input")
        if pass_file.stat().st_mode & 0o077:
            raise ValueError("signer password file permissions must not allow group/other access")
        pass_args = ["-passin","file:"+str(pass_file)]
    if not re.fullmatch(r"[a-z][a-z0-9-]{0,39}", args.channel) or not 1 <= args.revision <= 2**31 - 1:
        raise ValueError("invalid channel or revision")
    if (args.previous_feed is None) != (args.previous_zip is None):
        raise ValueError("provide both previous pack and feed when updating a channel")
    if args.revision > 1 and not args.previous_feed:
        raise ValueError("cumulative revisions must be checked against the previous signed package")
    output.parent.mkdir(parents=True, exist_ok=True)
    public_bytes = public.read_bytes()
    if len(public_bytes) > 2048:
        raise ValueError("publisher public key too large")
    derived = subprocess.check_output(["openssl", "pkey", "-in", str(key), *pass_args, "-pubout", "-outform", "DER"])
    if derived != public_bytes:
        raise ValueError("signing key doesn't match the configured publisher public key")
    with tempfile.TemporaryDirectory(prefix="course-staging-", dir=output.parent) as temp:
        staging = Path(temp) / "complete"
        staging.mkdir()
        zip_stage = staging / "archive.zip"
        remaining = 48 * 1024**2
        with zipfile.ZipFile(zip_stage, "w") as archive:
            for name, path, limit in inputs(source):
                # Single bounded read; never pull large external data via arbitrary paths or links.
                with path.open("rb") as stream:
                    data = stream.read(min(limit, remaining)+1)
                if len(data) > min(limit, remaining):
                    raise ValueError(f"entry grew while packing: {name}")
                if name == "lesson.json":
                    value = json.loads(data.decode("utf-8"), object_pairs_hook=no_duplicates)
                    data = json.dumps(value, ensure_ascii=False, sort_keys=True,
                                      separators=(",", ":"), allow_nan=False).encode("utf-8")
                if not 1 <= len(data) <= min(remaining, limit):
                    raise ValueError(f"invalid packed length: {name}")
                remaining -= len(data)
                info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
                info.external_attr = (stat.S_IFREG | 0o644) << 16
                archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
        size = zip_stage.stat().st_size
        if not 1 <= size <= 24 * 1024**2:
            raise ValueError("archive exceeds Android download bounds")
        digest = hashlib.sha256(zip_stage.read_bytes()).hexdigest()
        tag = f"content-{args.channel}-r{args.revision}"
        archive_name = f"WordHarbor-{tag}-{digest}.zip"
        zipped = staging / archive_name
        zip_stage.rename(zipped)
        receipt = (f"WordHarbor-curriculum-v1\n{args.channel}\n{args.revision}\n1\n"
                   f"{size}\n{digest}\n").encode("ascii")
        signed = subprocess.check_output(["openssl", "dgst", "-sha256", "-sign", str(key), *pass_args], input=receipt)
        feed = staging / "content-v1.txt"
        feed.write_bytes(receipt + signed.hex().encode("ascii") + b"\n")
        invocation = ["java", "-cp", args.verifier_classpath, "studio.wordharbor.ContentPackReleaseVerifier",
                      args.channel, str(public), str(args.baseline), str(args.reading_catalog), str(feed), str(zipped)]
        if args.previous_feed:
            invocation += [str(args.previous_feed), str(args.previous_zip)]
        subprocess.run(invocation, check=True, cwd=ROOT)
        (staging / "SHA256SUMS").write_text(f"{digest}  {archive_name}\n", encoding="ascii")
        if output.exists():
            raise ValueError("output appeared while building; will not overwrite")
        staging.rename(output)
    print(f"Validated {archive_name}; intended release tag {tag}. Publish and verify the ZIP before its feed.")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--signing-key", type=Path, required=True)
    parser.add_argument("--public-der", type=Path, required=True)
    parser.add_argument("--signing-pass-file", type=Path, help="Local 0600 password file for an encrypted publisher key; keeps it out of arguments and artifacts")
    parser.add_argument("--revision", type=int, required=True)
    parser.add_argument("--channel", default="main")
    parser.add_argument("--baseline", type=lambda p:Path(p).resolve(), default=ROOT/"app/assets/content-baseline.tsv")
    parser.add_argument("--reading-catalog", type=lambda p:Path(p).resolve(), default=ROOT/"app/assets/reading-targets.tsv")
    parser.add_argument("--verifier-classpath", required=True, help="Classpath with compiled native verifier and JVM org.json")
    parser.add_argument("--previous-feed", type=lambda p:Path(p).resolve())
    parser.add_argument("--previous-zip", type=lambda p:Path(p).resolve())
    try:
        build(parser.parse_args())
    except (OSError, ValueError, subprocess.SubprocessError) as failure:
        parser.exit(1, f"Course pack was not prepared: {failure}\n")

if __name__ == "__main__":
    main()
