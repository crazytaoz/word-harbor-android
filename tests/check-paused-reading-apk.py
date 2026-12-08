#!/usr/bin/env python3
"""Check that the Android release omits ASR but retains narration and course data."""
from argparse import ArgumentParser
import os
from pathlib import Path
import re
import subprocess
from zipfile import ZIP_STORED, ZipFile

parser = ArgumentParser(description=__doc__)
parser.add_argument("apk", type=Path)
parser.add_argument("--reference", type=Path, help="known APK with the same authored narration and course seed")
args = parser.parse_args()
aapt2 = Path(os.environ["ANDROID_SDK_ROOT"]) / "build-tools/35.0.0/aapt2"
manifest = subprocess.check_output(
    [str(aapt2), "dump", "xmltree", str(args.apk), "--file", "AndroidManifest.xml"], text=True
)
for forbidden in ("android.permission.RECORD_AUDIO", "android.hardware.microphone"):
    assert forbidden not in manifest, forbidden
for needed in ("android.permission.INTERNET", "android.permission.REQUEST_INSTALL_PACKAGES", "UpdateFileProvider"):
    assert needed in manifest, needed
assert re.search(r"android:usesCleartextTraffic\([^)]*\)=false", manifest), manifest

def audio_names(archive):
    return {name for name in archive.namelist() if name.startswith("assets/audio/") and name.endswith(".mp3")}

with ZipFile(args.apk) as apk:
    assert apk.testzip() is None
    filenames = apk.namelist()
    assert len(set(filenames)) == len(filenames)
    assert not any(n.startswith("assets/reading/") or n.endswith(".onnx")
                   or n.startswith("lib/") and ("onnx" in n or "sherpa" in n) for n in filenames)
    for name in (n for n in filenames if n.startswith("classes") and n.endswith(".dex")):
        data = apk.read(name)
        for marker in (b"Lcom/k2fsa/sherpa/onnx/", b"Landroid/media/AudioRecord;",
                       b"Lstudio/wordharbor/reading/ReadingLogic"):
            assert marker not in data, (name, marker)
    audio = audio_names(apk)
    assert len(audio) > 100, len(audio)
    for name in audio:
        assert apk.getinfo(name).compress_type == ZIP_STORED, name
    # Retain this small catalog: the existing signed course format validates against it.
    course_assets = {n for n in filenames if n.startswith("assets/course-seed/") and not n.endswith("/")}
    assert course_assets
    course_assets.update(("assets/reading-targets.tsv", "assets/content-baseline.tsv", "assets/course-pack-public.der"))
    for name in course_assets:
        assert apk.read(name), name
    if args.reference:
        with ZipFile(args.reference) as reference:
            assert audio == audio_names(reference), audio ^ audio_names(reference)
            for name in audio | course_assets:
                assert apk.read(name) == reference.read(name), name
preserved = "byte-identical" if args.reference else "readable"
print(f"PASS: {len(audio)} {preserved} narration assets; no mic permission, model, JNI, echo PCM, or ASR DEX.")
print(f"{args.apk}: {args.apk.stat().st_size:,} bytes")
