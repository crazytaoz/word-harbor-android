"""User-visible QA only on already authorized, online-ADB/disconnected-guest disposable emulator.
A screenshot marked 'during' needs human visual checking, not just file presence.
"""
import os,re,socket,subprocess,sys,time,xml.etree.ElementTree as ET
from pathlib import Path

serial, out = sys.argv[1:]
assert re.fullmatch(r'emulator-[0-9]+',serial), 'Dedicated emulator only'
root=Path(__file__).resolve().parents[4]
sdk=Path(os.environ.get('ANDROID_SDK_ROOT',root.parent/'android-sdk'))
adb=os.environ.get('ADB',str(sdk/'platform-tools/adb'))
port=os.environ.get('ADB_SERVER_PORT','5037')
with socket.create_connection(('127.0.0.1',int(port)),timeout=2): pass
base=[adb,'-H','127.0.0.1','-P',port,'-s',serial]
p=Path(out);p.mkdir(parents=True,exist_ok=True)
pkg='studio.wordharbor.offlinereading'
permpkgs={'com.android.packageinstaller','com.google.android.packageinstaller','com.android.permissioncontroller','com.google.android.permissioncontroller'}
def cmd(*a,sec=7):
    return subprocess.check_output([*base,*a],timeout=sec)
assert cmd('shell','getprop','ro.kernel.qemu').strip()==b'1','Not disposable QEMU'
assert b'Active default network: none' in cmd('shell','dumpsys','connectivity'), 'Guest not offline'
def tree(mark, flavor='pilot'):
    raw=cmd('exec-out','uiautomator','dump','/dev/tty',sec=9).decode('utf8','replace')
    (p/f'{mark}.xml').write_text(raw)
    i,j=raw.find('<?xml'),raw.find('</hierarchy>')
    assert min(i,j)>=0,f'{mark}: missing idle layout'
    nodes=list(ET.fromstring(raw[i:j+12]).iter('node'))
    expected={pkg} if flavor=='pilot' else permpkgs
    assert any(n.get('package') in expected for n in nodes),f'{mark}: wrong window'
    return nodes
def box(nodes,*labels,allow_disabled=False):
    positions=set()
    for n in nodes:
        if not set(labels).intersection((n.get('text'),n.get('content-desc'))):continue
        if not allow_disabled and n.get('enabled')!='true':continue
        if allow_disabled and n.get('enabled')!='false':continue
        coords=re.findall(r'\d+',n.get('bounds',''))
        if len(coords)==4 and int(coords[0])<int(coords[2]) and int(coords[1])<int(coords[3]):positions.add(tuple(map(int,coords)))
    assert len(positions)==1,f'Expected unique visible {labels!r}; got {positions!r}'
    return positions.pop()
def tap(b):
    x,y,X,Y=b;cmd('shell','input','tap',str((x+X)//2),str((y+Y)//2))
def has(nodes,part):
    assert any(part in (n.get('text') or '') or part in (n.get('content-desc') or '') for n in nodes),part
def screenshot(mark,sec=4):
    raw=cmd('exec-out','screencap','-p',sec=sec)
    assert raw.startswith(b'\x89PNG'),f'{mark}: no PNG'
    (p/f'{mark}.png').write_bytes(raw)
def ops(mark):
    raw=cmd('shell','cmd','appops','get',pkg,'RECORD_AUDIO').decode('utf8','replace')
    (p/f'{mark}-appops.txt').write_text(raw)
    return raw
def permission(mark,wanted):
    raw=cmd('shell','dumpsys','package',pkg).decode('utf8','replace')
    items=re.findall(r'android.permission.RECORD_AUDIO: granted=(true|false)',raw)
    (p/f'{mark}-permission.txt').write_text('\n'.join(items))
    assert items and items[-1]==wanted,(mark,items)
parent_on='家长：开启离线录音'
agreed='我是家长，同意开启'
listen='听完整范读'
mic='开始跟读'
no_history=lambda v: not re.search(r'(?:time=|duration=|running)',v,re.I)
try:
    n=tree('01-locked'); box(n,mic,allow_disabled=True)
    assert no_history(ops('01-locked'))
    tap(box(n,parent_on))
    tap(box(tree('02-parent-first'),agreed))
    tap(box(tree('03-perm-deny','permission'),'DENY','Deny','拒绝','不允许'))
    n=tree('04-after-deny');has(n,'未开启录音');box(n,mic,allow_disabled=True)
    permission('04-after-deny','false')
    assert no_history(ops('04-after-deny'))
    print('PASS actual first permission denial, locked mic and no AppOps history',flush=True)
    tap(box(n,parent_on));tap(box(tree('05-parent-again'),agreed))
    tap(box(tree('06-perm-allow','permission'),'ALLOW','Allow','允许','While using the app','仅在使用该应用时允许'))
    n=tree('07-after-allow');has(n,'已开启');box(n,mic,allow_disabled=True)
    permission('07-after-allow','true'); assert no_history(ops('07-after-allow'))
    tap(box(n,listen))
    n=tree('08-during-demo');has(n,'正在播放完整范读');box(n,mic,allow_disabled=True)
    cancel_box=box(n,'取消本次')
    # This was measured as 5.208 s; only the actual enabled mic/readiness text counts.
    time.sleep(5.95)
    n=tree('09-complete');has(n,'现在可以点'); ready=box(n,mic)
    assert no_history(ops('09-complete'))
    print('PASS confirmed complete native demo opens explicit mic action; no recording yet',flush=True)
    start=time.monotonic();tap(ready);time.sleep(.65)
    screenshot('10-during-capture',sec=2.1)
    if time.monotonic()-start >= 3.55:
        raise RuntimeError('Too slow to issue an observed in-window cancel; stopping.')
    tap(cancel_box)
    n=tree('11-cancel');has(n,'已取消');screenshot('11-cancel')
    ops('11-cancel')
    print('PASS actual in-window cancel button and cancelled UI; confirm the recording/countdown text in 10-during-capture.png before claiming live mic.',flush=True)
    tap(box(n,listen));time.sleep(6)
    n=tree('12-complete-again');has(n,'现在可以点')
    tap(box(n,mic));time.sleep(4.65)
    n=tree('13-silence')
    ops('13-silence')
    has(n,'这次没听清');screenshot('13-silence')
    print('PASS silence visible retry, not a false pass',flush=True)
except (AssertionError,RuntimeError,subprocess.SubprocessError,ET.ParseError) as exc:
    print(f'INCOMPLETE {exc}',flush=True)
    raise SystemExit(2)
