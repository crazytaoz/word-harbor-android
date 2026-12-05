#!/usr/bin/env python3
"""Build synthetic, signed local Android smoke-test data. Never publish these as lessons."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import subprocess
import zipfile
import zlib

def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag+data) & 0xFFFFFFFF)

def cover(color):
    w, h = 100, 72
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress((b"\0"+bytes(color)*w)*h)) + chunk(b"IEND", b""))

def lesson(i, glyph, pinyin, name):
    return dict(id=i, position=i, han=glyph, template="picture-word-v1", cover=f"images/{name}.png",
                read=[dict(word=glyph, pinyin=pinyin, audio=f"audio/pack-main-{name}.mp3")],
                quiz=[dict(audio=f"audio/pack-main-{name}.mp3", tiles=[glyph, "口", "手", "目"])],
                strokes=[[[65, 125], [160, 125], [251, 125]]])

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fixture_directory", type=Path)
    parser.add_argument("packaged_assets", type=Path, help="Contains bundled audio/ and generated reading/echo/")
    args = parser.parse_args()
    root, assets = args.fixture_directory, args.packaged_assets
    root.mkdir(parents=True, exist_ok=True)
    key = root / "synthetic-only-private.pem"
    if not key.exists():
        subprocess.run(["openssl", "genpkey", "-algorithm", "RSA", "-pkeyopt", "rsa_keygen_bits:2048",
                        "-out", str(key)], check=True)
        key.chmod(0o600)
    subprocess.run(["openssl", "pkey", "-in", str(key), "-pubout", "-outform", "DER", "-out",
                    str(root / "course-pack-public.der")], check=True)
    first, second = lesson(56, "工", "gōng", "fixture-one"), lesson(57, "厂", "chǎng", "fixture-two")
    for number, rows in ((1, [first]), (2, [first, second])):
        folder = root / f"pack{number}"
        folder.mkdir(exist_ok=True)
        temporary = folder / "archive.zip"
        with zipfile.ZipFile(temporary, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("lesson.json", json.dumps({"lessons": rows, "schema": 1}, ensure_ascii=False,
                                                sort_keys=True, separators=(",", ":")))
            for i, row in enumerate(rows):
                z.writestr(row["cover"], cover(((190, 109, 245), (126, 224, 153))[i]))
                basis = ("mu", "muguang")[i]
                filename = row["read"][0]["audio"]
                z.writestr(filename, (assets / "audio" / f"{basis}.mp3").read_bytes())
                z.writestr(filename.replace("audio/", "echo/").replace(".mp3", ".pcm"),
                           (assets / "reading" / "echo" / f"{basis}.pcm").read_bytes())
        raw = temporary.read_bytes()
        digest = hashlib.sha256(raw).hexdigest()
        temporary.rename(folder / f"revision-{number}-{digest}.zip")
        receipt = f"WordHarbor-curriculum-v1\nmain\n{number}\n1\n{len(raw)}\n{digest}\n".encode("ascii")
        signature = subprocess.check_output(["openssl", "dgst", "-sha256", "-sign", str(key)], input=receipt)
        (folder / "active").write_bytes(receipt+signature.hex().encode()+b"\n")
        print(f"Signed synthetic fixture {number}: {digest}")

if __name__ == "__main__":
    main()
