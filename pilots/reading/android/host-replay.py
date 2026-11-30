"""Exact Java gate and same unrestricted 1-thread model with already local synthetic adult audio only."""
from pathlib import Path
import array,random,resource,subprocess,sys,time,wave
import sherpa_onnx

cp, demos, weights, game = sys.argv[1:]
demos, weights, game=map(Path,(demos,weights,game))
t=time.monotonic()
r=sherpa_onnx.OnlineRecognizer.from_zipformer2_ctc(
    model=str(weights/'model.int8.onnx'),tokens=str(weights/'tokens.txt'),num_threads=1,provider='cpu')
print(f'Linux model load {time.monotonic()-t:.3f}s')
def clip(name,seconds=None,effect='anull'):
    raw=['ffmpeg','-nostdin','-v','error','-i',str(game/(name+'.mp3'))]
    if seconds: raw+=['-t',str(seconds)]
    raw+=['-af',effect+',adelay=200,apad=pad_dur=0.22','-ac','1','-ar','16000','-f','s16le','pipe:1']
    return subprocess.check_output(raw)
def evaluate(target,name,recording,expected):
    ref={'目':'mu','手':'shou','目光':'muguang'}[target]
    gate=['java','-cp',cp,'FixtureGate']
    coarse=subprocess.check_output([*gate,'inspect',str(demos/(ref+'.wav'))],input=recording).decode().strip()
    if coarse.startswith('RETRY'):
        print(f'{name}: {coarse}',flush=True);verdict='RETRY'
    else:
        a,b=map(int,coarse.split()); data=array.array('h');data.frombytes(recording)
        stream=r.create_stream()
        stream.accept_waveform(16000,[x/32768 for x in data[a:b]])
        stream.accept_waveform(16000,[0.0]*12800);stream.input_finished()
        t=time.monotonic()
        while r.is_ready(stream):r.decode_stream(stream)
        text=r.get_result(stream)
        verdict=subprocess.check_output([*gate,'verdict',target,text]).decode().strip()
        print(f'{name}: unrestricted {text!r}, {verdict}, decode {time.monotonic()-t:.3f}s incl verdict subprocess',flush=True)
    if verdict not in expected:
        raise AssertionError((name,verdict,expected))
effect='asetrate=26000,aresample=24000,atempo=.84'
for n,name,sec in [('目','mu',.85),('手','shou',.89),('目光','muguang',None)]:
    evaluate(n,'independent transform '+n,clip(name,sec,effect),{'MATCH'})
evaluate('目','clearly wrong syllable',clip('shou',.89,effect),{'DIFFERENT'})
for n,name in [('目','mu'),('手','shou'),('目光','muguang')]:
    with wave.open(str(demos/(name+'.wav')),'rb') as w: pcm=w.readframes(w.getnframes())
    evaluate(n,'digitally replayed full demo '+n,bytes(6400)+pcm[:88000],{'RETRY'})
    evaluate(n,'attenuated clipped demo '+n,clip(name,.75,'volume=0.28'),{'RETRY'})
evaluate('目','silence',bytes(128000),{'RETRY'})
rng=random.Random(8)
evaluate('目','white noise',array.array('h',(rng.randint(-1200,1200) for _ in range(64000))).tobytes(),{'RETRY'})
print(f'PASS actual model and gate: transformed adult-only fixtures, echo controls, negative/unknown. Linux RSS {resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024:.1f} MiB. Not child accuracy or Android.')
