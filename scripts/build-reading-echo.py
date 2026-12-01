#!/usr/bin/env python3
"""Build a compact 1 kHz PCM reference from each bundled, adult synthetic demo."""
from array import array
from pathlib import Path
import struct
import subprocess
import sys

assets, out = map(Path, sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
# Header is documented by the target catalog generator.
rows = [line.split("\t") for line in (assets / "reading-targets.tsv").read_text().splitlines()
        if line.strip() and not line.startswith("#")]
keys = sorted({row[1] for row in rows})
if not keys:
    raise SystemExit("No read-along cues")
for cue in keys:
    if not cue or any(c not in "abcdefghijklmnopqrstuvwxyz0123456789-" for c in cue):
        raise SystemExit("Unexpected cue id: " + cue)
    samples = array("h")
    samples.frombytes(subprocess.check_output(["ffmpeg","-v","error","-nostdin","-i",
        str(assets / "audio" / (cue+".mp3")), "-f","s16le","-ar","16000","-ac","1","pipe:1"]))
    if sys.byteorder != "little":
        samples.byteswap()
    ref = [int(sum(samples[i:i+16])/16) for i in range(0,len(samples)-15,16)]
    if not (333 <= len(ref) <= 20000):
        raise SystemExit(f"Reference duration invalid: {cue}: {len(ref)}")
    (out / (cue+".pcm")).write_bytes(struct.pack(">H"+"h"*len(ref),len(ref),*ref))
print(f"Built local reference for {len(keys)} read-along cues.")
