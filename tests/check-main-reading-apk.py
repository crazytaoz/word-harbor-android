#!/usr/bin/env python3
"""Compare main APK bytes with the authored checkout and pinned offline assets."""
from hashlib import sha256
import os
import re
from pathlib import Path
import subprocess
import sys
import zipfile

apk = Path(sys.argv[1])
root=Path(__file__).resolve().parents[1]
assets=root/'build/runtime-assets'
authored=root/'app/assets'
sdk=Path(os.environ['ANDROID_SDK_ROOT'])
runtime=Path(os.environ.get('WORDHARBOR_READING_RUNTIME',root/'.local/reading-runtime'))
check=dict((name, sha) for sha,name in
           (line.split(None,1) for line in (root/'scripts/reading-runtime.sha256').read_text().splitlines()))
with zipfile.ZipFile(apk) as z:
    assert z.testzip() is None
    filenames = z.namelist()
    assert len(set(filenames)) == len(filenames)
    expected = {p.relative_to(assets).as_posix() for p in assets.rglob('*') if p.is_file()}
    actual = {name[7:] for name in filenames if name.startswith('assets/') and not name.endswith('/')}
    assert actual == expected, actual ^ expected
    for name in expected:
        data=z.read('assets/'+name)
        source=authored/name
        reference=source if source.is_file() else assets/name
        assert data==reference.read_bytes(), name
        if name.startswith('notices/') or name.startswith('reading/') and not name.startswith('reading/echo/'):
            assert sha256(data).hexdigest()==check['assets/'+name], name
        if not name.startswith(('notices/','reading/','audio/')):
            assert b'https://' not in data and b'http://' not in data, name
        if name.endswith(('.mp3','.onnx')):
            assert z.getinfo('assets/'+name).compress_type==zipfile.ZIP_STORED,name
    abis={n for n in filenames if n.startswith('lib/') and n.endswith('.so')}
    assert abis=={n for n in check if n.startswith('lib/')}, abis
    for n in abis: assert sha256(z.read(n)).hexdigest()==check[n],n
    tsv = (authored/'reading-targets.tsv').read_text()
    cues={line.split('\t')[1] for line in tsv.splitlines() if line and not line.startswith('#')}
    assert cues=={Path(n).stem for n in actual if n.startswith('reading/echo/')}, cues
    assert {Path(n).stem for n in actual if n.endswith('.mp3')} == {
       line.split('\t',1)[0] for line in (root/'scripts/voice-lines.tsv').read_text().splitlines() if line}
aapt2 = sdk/'build-tools/35.0.0/aapt2'
permissions = subprocess.check_output([str(aapt2),'dump','permissions',str(apk)],text=True)
uses = [line for line in permissions.splitlines() if line.startswith('uses-permission')]
names = {"android.permission.RECORD_AUDIO", "android.permission.INTERNET", "android.permission.REQUEST_INSTALL_PACKAGES"}
assert set(uses) == {f"uses-permission: name='{name}'" for name in names}, permissions
tree = subprocess.check_output([str(aapt2),'dump','xmltree',str(apk),'--file','AndroidManifest.xml'],text=True)
assert re.search(r"android:usesCleartextTraffic\([^)]*\)=false", tree), tree
provider = re.search(r"(?ms)^ +E: provider[^\n]*\n((?:(?!^ +E:).)*?)^ +E: activity", tree)
assert provider and "\"studio.wordharbor.update\"" in provider[1], tree
assert re.search(r"android:grantUriPermissions\([^)]*\)=true", provider[1]), provider[1]
assert re.search(r"android:exported\([^)]*\)=false", provider[1]), provider[1]
assert "setBlockNetworkLoads(true)" in (root/'app/java/studio/wordharbor/MainActivity.java').read_text()
print(f'PASS: exact game and pinned runtime bytes, {len(cues)} local demo references, two ABIs, exact manual-update permissions, game WebView remains offline.')
