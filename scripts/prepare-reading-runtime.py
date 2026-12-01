#!/usr/bin/env python3
"""Extract only the verified ASR-only native libraries, model and notices; no demo or app code."""
import hashlib
from pathlib import Path
import sys
from zipfile import ZipFile

root, arm, x86 = map(Path, sys.argv[1:])
def put(path, data):
    path = root / path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
archives = (
    (arm, "arm64-v8a", "e69d3763314e0203cd8d175cfb8ddf3dd50c2ed1d0eda3c69114660ef7601095"),
    (x86, "x86_64", "c29e1acc82ea1ef3894cba771a8ecc573b0c8cdd3d7a88ea028bad87d1a0e18e"),
)
shared = ["assets/reading/model.int8.onnx", "assets/reading/tokens.txt"]
first = {}
lock = []
for path, abi, checksum in archives:
    if hashlib.file_digest(path.open("rb"), "sha256").hexdigest() != checksum:
        raise SystemExit("Incorrect pinned pilot dependency: " + path.name)
    with ZipFile(path) as a:
        names = sorted(n for n in a.namelist() if n.startswith("assets/notices/") and not n.endswith("/"))
        for name in shared + names:
            data = a.read(name)
            if name.endswith("/Android-NDK-r27c-NOTICE.txt"):
                dest = f"assets/notices/{abi}-Android-NDK-r27c-NOTICE.txt"
            elif first and name in first:
                if data != first[name]:
                    raise SystemExit("Cross-ABI asset mismatch: " + name)
                continue
            else:
                first[name] = data
                dest = name
            put(dest, data)
            lock.append((dest, data))
        for lib in ("libsherpa-onnx-jni.so", "libonnxruntime.so"):
            name = f"lib/{abi}/{lib}"
            data = a.read(name)
            put(name, data)
            lock.append((name, data))
jar = (root / "sherpa-classes.jar").read_bytes()
if hashlib.sha256(jar).hexdigest() != "704c3df2b552451f2267fbee974cde21cc871bb918b0ac1c307f5588c50de257":
    raise SystemExit("Incorrect Java API shim")
lock.append(("sherpa-classes.jar", jar))
kotlin = (root / "kotlin.jar").read_bytes()
if hashlib.sha256(kotlin).hexdigest() != "5f2ac1ca8dc8b37a3f4314e716d36969ebf0227a75181d32699d0a8f645b1c21":
    raise SystemExit("Incorrect Kotlin runtime")
lock.append(("kotlin.jar", kotlin))
put("SHA256SUMS", "".join(f"{hashlib.sha256(data).hexdigest()}  {name}\n" for name,data in sorted(lock)).encode())
