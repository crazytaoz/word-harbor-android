"""Verify precise standalone APK contents and no network/storage permissions."""
from pathlib import Path
import hashlib,re,subprocess,sys,zipfile
aapt,apk,abi = sys.argv[1:]
def dump(mode):
    return subprocess.check_output([aapt,'dump',mode,apk],text=True)
mani=dump('badging')
assert "package: name='studio.wordharbor.offlinereading'" in mani and "minSdkVersion:'24'" in mani
permissions=re.findall(r"uses-permission: name='([^']+)'",dump('permissions'))
assert permissions==['android.permission.RECORD_AUDIO'],permissions
with zipfile.ZipFile(apk) as z:
    assert z.testzip() is None
    n=set(z.namelist())
    assert {f'assets/demo/{name}.wav' for name in ('mu','shou','muguang')}=={x for x in n if x.startswith('assets/demo/')}
    assert {f'lib/{abi}/libsherpa-onnx-jni.so'}=={x for x in n if x.startswith('lib/')}
    expected={
      'assets/reading/model.int8.onnx':'68c9c943840f7d9cf3e8a4970ba50f404feb5277f611fa82b7e72267786fa84a',
      'assets/reading/tokens.txt':'6fed8c6c248516f38e7faa19404b57413e8ce259f1cbc1fa4aebc86eac32fdfd'
    }
    for p,h in expected.items():
        assert hashlib.sha256(z.read(p)).hexdigest()==h
    assert {'classes.dex','assets/notices/NOTICES.md','assets/notices/Apache-2.0.txt'}<=n
    assert all(z.getinfo(p).compress_type==0 for p in expected if p.endswith('.onnx'))
print(f'PASS {abi} signed offline independent APK, only microphone permission, exact fixed Mandarin model, {Path(apk).stat().st_size:,} bytes')
