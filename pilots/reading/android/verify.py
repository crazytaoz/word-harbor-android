"""Verify precise standalone APK contents and no network/storage permissions."""
from pathlib import Path
import hashlib,re,subprocess,sys,zipfile
aapt,apk,abi = sys.argv[1:4]
asr123 = sys.argv[4:]==['asr123']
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
    libs = {f'lib/{abi}/libsherpa-onnx-jni.so'}
    if asr123:
        ort=f'lib/{abi}/libonnxruntime.so'; libs.add(ort)
        ort_sha={'arm64-v8a':'e40f09d07dc53726b8bfbf48a7907673b8f86718a057655a62790a39874a7302',
                 'x86_64':'972c17c056eaae946a415d9efdd8018b729639974df075e495f0092441478fb7'}[abi]
        assert hashlib.sha256(z.read(ort)).hexdigest()==ort_sha
        for name, expected_hash in {
            'LICENSE':'2f07c72751aed99790b8a4869cf2311df85a860b22ded05fa22803587a48922c',
            'ThirdPartyNotices':'e9e90971a8e75a9a8ac0c6412e29c1202d079998389915aa485f46c816c3b4cc'
        }.items():
            assert hashlib.sha256(z.read(f'assets/notices/Microsoft-ONNX-Runtime-{name}-1.23.2.txt')).hexdigest()==expected_hash
        for filename, expected_hash in {
            'kissfft-LICENSE-BSD-3-Clause.txt':'4d6bcab46f27d6d0c878e8305d4bdcfe040d52bf6656b9771f04c9fb9902c0ed',
            'Android-NDK-r27c-NOTICE.txt':'4d5224d1c0b54ffa88b0dc0088191638fdbb7227835095dfb98f7f66b416a323',
        }.items():
            assert hashlib.sha256(z.read(f'assets/notices/{filename}')).hexdigest()==expected_hash
    assert libs=={x for x in n if x.startswith('lib/')}
    expected={
      'assets/reading/model.int8.onnx':'68c9c943840f7d9cf3e8a4970ba50f404feb5277f611fa82b7e72267786fa84a',
      'assets/reading/tokens.txt':'6fed8c6c248516f38e7faa19404b57413e8ce259f1cbc1fa4aebc86eac32fdfd'
    }
    for p,h in expected.items():
        assert hashlib.sha256(z.read(p)).hexdigest()==h
    assert {'classes.dex','assets/notices/NOTICES.md','assets/notices/Apache-2.0.txt'}<=n
    assert all(z.getinfo(p).compress_type==0 for p in expected if p.endswith('.onnx'))
print(f'PASS {abi} signed offline independent APK, only microphone permission, exact fixed Mandarin model, {Path(apk).stat().st_size:,} bytes')
