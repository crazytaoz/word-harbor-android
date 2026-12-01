#!/usr/bin/env python3
"""Reproduce the local Serena single-character pacing fixes from the pinned base."""
import argparse
from array import array
import math
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
AUDIO = Path("app/assets/audio")
BASE = "59297f486271ebd8dfd9dbc3e1d77ab3a153929a"
RATE = 24000
REFERENCE = ("niu", 900, 1880)  # Only the existing offline Serena 「再听一遍」.
# Boundary positions in decoded MP3 PCM, not container timestamps. The two
# columns are quiet cut points after the original prefix and before the retry.
# Never apply this table to a different take of a recording.
CUTS = {
    "mu": (750, 4250),
    "xia": (880, 3000),
    "ri": (3360, 5750),
    "yi": (2390, 4500),
    "knife-dao": (700, 3150),
    "car-che": (2880, 4590),
    "eight-ba": (500, 2960),
    "ten-shi": (770, 2860),
}
PRE_MS, POST_MS = 145, 165
EDGE_MS = 12
# The old 刀 take starts on the very first frame. Preserve its attack, but
# provide the player/learner a short lead-in before the first syllable.
LEAD_MS = {"knife-dao": 200}


def samples(milliseconds):
    return int(milliseconds) * RATE // 1000


def ffmpeg(args, data=None):
    return subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", *args], input=data, capture_output=True, check=True
    ).stdout


def from_bytes(raw):
    pcm = array("f")
    pcm.frombytes(raw)
    if sys.byteorder == "big":
        pcm.byteswap()
    return pcm


def as_bytes(pcm):
    if sys.byteorder == "big":
        pcm = array("f", pcm)
        pcm.byteswap()
    return pcm.tobytes()


def decode(mp3):
    return from_bytes(ffmpeg(
        ["-f", "mp3", "-i", "pipe:0", "-ar", str(RATE), "-ac", "1", "-f", "f32le", "pipe:1"],
        mp3,
    ))


def blob(name):
    key = f"{BASE}:{AUDIO}/{name}.mp3"
    return subprocess.check_output(["git", "-C", str(ROOT), "show", key])


def cut_is_quiet(pcm, point):
    """Check a centered 20 ms RMS window for audible content before cutting."""
    half = samples(10)
    around = pcm[point - half : point + half]
    rms = math.sqrt(sum(x * x for x in around) / len(around))
    if rms > 0.008:
        raise ValueError(f"{point/RATE:.3f}s is not quiet enough: RMS {rms:.4f}")


def faded(pcm, leading=False, trailing=False):
    for i in range(samples(EDGE_MS)):
        weight = i / samples(EDGE_MS)
        if leading:
            pcm[i] *= weight
        if trailing:
            pcm[-i - 1] *= weight
    return pcm


def quiet(milliseconds):
    return array("f", [0.0]) * samples(milliseconds)


def compose(source, before_ms, after_ms, phrase):
    before, after = samples(before_ms), samples(after_ms)
    if not samples(250) < before < after < len(source) - samples(250):
        raise ValueError("Invalid splice boundaries")
    cut_is_quiet(source, before)
    cut_is_quiet(source, after)
    return (
        faded(source[:before], trailing=True)
        + quiet(PRE_MS)
        + phrase
        + quiet(POST_MS)
        + faded(source[after:], leading=True)
    )


def encode(pcm, destination):
    ffmpeg([
        "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0",
        "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "80k", str(destination),
    ], as_bytes(pcm))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / AUDIO)
    parser.add_argument("--check", action="store_true", help="Recreate and compare decoded PCM without overwriting installed source audio.")
    options = parser.parse_args()
    key, start_ms, end_ms = REFERENCE
    source = decode(blob(key))
    cut_is_quiet(source, samples(start_ms))
    cut_is_quiet(source, samples(end_ms))
    phrase = faded(source[samples(start_ms):samples(end_ms)], leading=True, trailing=True)
    options.output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        for key, (before, after) in CUTS.items():
            previous = decode(blob(key))
            repaired = quiet(LEAD_MS.get(key, 0)) + compose(previous, before, after, phrase)
            target = options.output / (key + ".mp3")
            if options.check:
                generated = Path(temp) / (key + ".mp3")
                encode(repaired, generated)
                if (generated.read_bytes() != target.read_bytes()
                        and decode(generated.read_bytes()) != decode(target.read_bytes())):
                    raise ValueError(f"{key} does not match reconstructed audio")
            else:
                scratch = target.with_name(key + ".tmp.mp3")
                encode(repaired, scratch)
                scratch.replace(target)
            print(f"{key:10s} {len(previous)/RATE:4.2f}s → {len(repaired)/RATE:4.2f}s")


if __name__ == "__main__":
    main()
