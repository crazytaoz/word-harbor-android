#!/usr/bin/env python3
"""Check that a signed Word Harbor APK carries every offline asset and no permissions."""
import argparse
import os
from pathlib import Path
import subprocess
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('apk', type=Path)
args = parser.parse_args()
apk = args.apk.resolve()
sdk = Path(os.environ.get('ANDROID_SDK_ROOT', ROOT / '.local/sdk'))
assets = ROOT / 'app/assets'
archive_names = {p.relative_to(ROOT / 'app').as_posix() for p in assets.rglob('*') if p.is_file()}

with ZipFile(apk) as archive:
    assert archive.testzip() is None, 'Corrupt APK archive'
    actual = {entry.filename for entry in archive.infolist()
              if entry.filename.startswith('assets/') and not entry.is_dir()}
    assert actual == archive_names, ('Wrong packaged asset set', actual ^ archive_names)
    for name in sorted(actual):
        contents = archive.read(name)
        assert contents == (ROOT / 'app' / name).read_bytes(), ('Different packaged contents', name)
        if not name.endswith('.mp3'):
            assert b'https://' not in contents and b'http://' not in contents, ('External URL', name)
    audio = [name for name in actual if name.endswith('.mp3')]
    expected_audio = {line.split('\t', 1)[0] for line in (ROOT / 'scripts/voice-lines.tsv').read_text().splitlines() if line}
    assert {Path(i).stem for i in audio} == expected_audio
    size = sum(archive.getinfo(name).file_size for name in audio)
permissions = subprocess.check_output(
    [str(sdk / 'build-tools/35.0.0/aapt2'), 'dump', 'permissions', str(apk)], text=True)
assert 'uses-permission' not in permissions, permissions
print(f'PASS: {len(actual)} identical offline assets, {len(audio)} voice files ({size} bytes), no app permissions.')
