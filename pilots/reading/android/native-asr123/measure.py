"""Bound the private one-worker JNI build and record Linux wait-child peak RSS."""
import argparse,json,os,resource,signal,subprocess,time
from pathlib import Path

p=argparse.ArgumentParser()
p.add_argument('target',choices=('arm64-v8a','x86_64'))
p.add_argument('report',type=Path)
p.add_argument('--seconds',type=int,default=2400)
a=p.parse_args()
assert 0<a.seconds<=2400
script=Path(__file__).with_name('build-jni.sh')
started=time.monotonic()
proc=subprocess.Popen(['bash',str(script),a.target],start_new_session=True)
reason='exit'
try:
    code=proc.wait(timeout=a.seconds)
except subprocess.TimeoutExpired:
    reason='timeout'
    os.killpg(proc.pid,signal.SIGTERM)
    try: proc.wait(timeout=10)
    except subprocess.TimeoutExpired:
        os.killpg(proc.pid,signal.SIGKILL);proc.wait()
    code=124
stats=resource.getrusage(resource.RUSAGE_CHILDREN)
report={
    'target':a.target,'exit_code':code,'reason':reason,
    'elapsed_seconds':round(time.monotonic()-started,3),
    'max_waited_child_rss_kib':stats.ru_maxrss,
    'rss_scope':'Maximum waited child process RSS on Linux, not sum or Android runtime'
}
a.report.parent.mkdir(parents=True,exist_ok=True)
a.report.write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report),flush=True)
raise SystemExit(code if 0<=code<256 else 1)
