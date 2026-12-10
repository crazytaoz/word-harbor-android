#!/usr/bin/env python3
"""Generate the game clips from a local Qwen3-TTS CustomVoice model (CPU, offline)."""
from pathlib import Path
import argparse
import os
import subprocess
import tempfile
import time
os.environ['HF_HUB_OFFLINE']='1'
os.environ['TRANSFORMERS_OFFLINE']='1'
os.environ['ORT_DISABLE_TELEMETRY']='1'
os.environ['TOKENIZERS_PARALLELISM']='false'
import numpy as np
import torch
import soundfile as sf
from qwen_tts import Qwen3TTSModel

torch.set_num_threads(max(1,min(8,int(os.environ.get('WORDHARBOR_TTS_THREADS','6')))))
torch.manual_seed(24051)
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--lesson',choices=('all', 'mu', 'ear', 'down', 'hand', 'hand-polish', 'hand-focus', 'ear-guide', 'bird', 'sun', 'sun-focus', 'big', 'big-focus', 'flower', 'flower-guide', 'qi', 'qi-guide', 'one', 'sky', 'bug', 'bug-win', 'two', 'three', 'ox', 'ox-retake', 'four', 'four-tail', 'horse', 'horse-main', 'horse-words', 'horse-tail', 'foot', 'foot-main', 'foot-words', 'foot-tail', 'knife', 'knife-main', 'knife-words', 'knife-tail', 'knife-sentence', 'five', 'five-main', 'five-words', 'five-tail', 'power', 'power-main', 'power-words', 'power-tail', 'girl', 'girl-main', 'girl-words', 'girl-tail', 'car', 'car-main', 'car-words', 'car-tail', 'tooth', 'tooth-main', 'tooth-words', 'tooth-tail', 'seven', 'seven-main', 'seven-words', 'seven-tail','mouth','mouth-main','mouth-words','mouth-tail','mouth-retake','six','six-main','six-words','six-tail','wood','wood-main','wood-words','wood-tail','eight','eight-main','eight-words','eight-tail','ten','ten-main','ten-words','ten-tail','ten-retake','shell','shell-main','shell-words','shell-tail','shell-retake','bamboo','bamboo-main','bamboo-words','bamboo-tail','bamboo-retake','paint','paint-main','paint-words','paint-tail','paint-win-retake','fly','fly-main','fly-words','fly-tail','fly-retake','cloud','cloud-main','cloud-words','cloud-tail','cloud-retake','mountain','mountain-retake','water','water-retake','fire','fire-retake','wind','rain','stone','field','person','person-retake','ge','shang','soil','soil-main','soil-words','soil-tail','small','small-main','small-words','small-tail','grain','grain-main','grain-words','grain-tail','moon','nine','dad','head','head-sway','middle','middle-polish','middle-gather','mom','mom-win','umbrella','umbrella-retake','gong','gong-retake','gong-coaching-retake','chang','chang-retake','nan','nan-retake','yu','yu-retake','bai','pi-guide'),default='all')
cli.add_argument('--model-dir',type=Path,required=True)
cli.add_argument('--output',type=Path,default=Path('app/assets/audio'))
args=cli.parse_args()
root=args.model_dir.resolve()
out=args.output
out.mkdir(parents=True,exist_ok=True)
rows=dict(l.split('\t',1) for l in Path('scripts/voice-lines.tsv').read_text().splitlines())
if args.lesson in ('hand','hand-polish'):
    rows.update(l.split('\t',1) for l in Path('scripts/hand-voice-lines.tsv').read_text().splitlines())
if args.lesson=='bird':
    rows.update(l.split('\t',1) for l in Path('scripts/bird-voice-lines.tsv').read_text().splitlines())
if args.lesson in ('sun','sun-focus'):
    rows.update(l.split('\t',1) for l in Path('scripts/sun-voice-lines.tsv').read_text().splitlines())
styles={
 'mu':'清楚读完整句子，第一声与第二遍之间自然停顿，字音清晰，语速稍慢，避免重复稿子以外的内容。',
 'match':'亮一些，像夸孩子找对了，非常短，笑意自然。',
 'correct':'开心，语调轻快上扬，像夸答对题的小朋友。',
 'retry':'耐心安慰，语速稍慢，有自然停顿。',
 'win':'惊喜，充满笑意，开心地夸奖孩子。',
 'stroke':'清楚，耐心，像老师在身旁示范，语速稍慢。',
 'allcaught':'开心而温暖，短句轻快。',
}
default='亲切的普通话年轻女声，讲给孩子听，温暖有笑意，语调有起伏，不像新闻播报，自然停顿且读完字尾。'
groups=[('mu','muguang','meimu','match'),('correct','again','retry','allcaught'),
        ('intro','learn1','learn2','learn3'),('read','stroke','sentence','win')]
model=Qwen3TTSModel.from_pretrained(str(root),device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa',local_files_only=True)
print('model loaded',flush=True)

def trim_gaps(w,sr,key):
    # Preserve natural short pauses and shorten hesitations when the generative model
    # inserts them. Do not speed up or pitch-shift the phonemes.
    limit_ms=560 if key=='mu' else 460
    hop=sr//100
    power=np.array([np.mean(np.square(w[i:i+hop])) for i in range(0,len(w),hop)])
    active=np.flatnonzero(power>max(1.8e-6,np.max(power)*.0012))
    if not active.size:raise RuntimeError('Silence in '+key)
    aa,bb=active[0],active[-1]
    chunks=[]
    last=max(0,(aa-8)*hop)
    for i,j in zip(active[:-1],active[1:]):
       if j-i>max(68,limit_ms//10):
           lo,hi=(i+8)*hop,(j-8)*hop
           chunks.extend([w[last:lo],np.zeros(max(0,(limit_ms//10-16)*hop),dtype='float32')])
           last=hi
    chunks.append(w[last:min(len(w),(bb+16)*hop)])
    return np.concatenate(chunks)

def encode(raw,key,w,sr):
    sf.write(raw,w,sr)
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(raw),
      '-af','highpass=f=55,loudnorm=I=-17:TP=-2:LRA=6,aresample=24000,apad=pad_dur=0.12',
      '-c:a','libmp3lame','-b:a','80k','-map_metadata','-1',str(out/(key+'.mp3'))],check=True)

def render_group(tmp,group,instructions,tokens=135,temperature=.58,min_seconds=0):
    t=time.monotonic()
    clips,sr=model.generate_custom_voice(text=[rows[k] for k in group],speaker='Serena',language='Chinese',
             instruct=instructions,max_new_tokens=tokens,do_sample=True,temperature=temperature)
    for key,w in zip(group,clips):
       w=trim_gaps(w,sr,key)
       if len(w)/sr<min_seconds:
           raise RuntimeError('Clip too short: '+key)
       encode(Path(tmp)/(key+'.wav'),key,w,sr)
       print(key,round(len(w)/sr,2),'s',flush=True)
    print('batch seconds',round(time.monotonic()-t,1),flush=True)

with tempfile.TemporaryDirectory() as tmp,torch.inference_mode():
    if args.lesson == 'bai':
        torch.manual_seed(55319)
        keys=('bai-han','bai-rabbit','bai-cabbage')
        style=default+'白读 bái，第二声。清楚完整地读目标，别加词。'
        render_group(tmp,keys,[style]*len(keys),tokens=128,temperature=.44,min_seconds=.33)
        torch.manual_seed(39209)
        keys=('bai-sentence','bai-flight-guide')
        render_group(tmp,keys,[default]*len(keys),tokens=205,temperature=.47,min_seconds=.55)
    if args.lesson == 'pi-guide':
        torch.manual_seed(39209)
        render_group(tmp,('pi-lantern-guide',),[default],tokens=205,temperature=.47,min_seconds=2.0)
    if args.lesson in ('yu','yu-retake'):
        torch.manual_seed(55317 if args.lesson=='yu' else 13299)
        keys=('pack-main-yu-han','pack-main-yu-rod','pack-main-yu-fish')
        voice=default+'鱼读 yú，二声，像老师清楚地示范，不加别的话。'
        render_group(tmp,keys,[voice]*len(keys),tokens=128,temperature=.44,min_seconds=.33)
        if args.lesson=='yu':
            torch.manual_seed(39207)
            keys=('pack-main-yu-sentence','pack-main-yu-guide','pack-main-yu-know','pack-main-yu-train','pack-main-yu-win')
            render_group(tmp,keys,[default]*len(keys),tokens=205,temperature=.47,min_seconds=.55)
    if args.lesson in ('nan','nan-retake'):
        torch.manual_seed(55311 if args.lesson=='nan' else 13284)
        keys=('nan-han','nan-man','nan-voice')
        style=default+'男是 nán，第二声，收前鼻音；男人的两个字都读完整，不加别的话。'
        render_group(tmp,keys,[style]*len(keys),tokens=128,temperature=.44,min_seconds=.33)
        if args.lesson=='nan':
            torch.manual_seed(39199)
            keys=('nan-sentence','nan-guide','nan-retry','nan-maze','nan-win')
            render_group(tmp,keys,[default]*len(keys),tokens=205,temperature=.47,min_seconds=.55)
    if args.lesson=='chang-retake':
        torch.manual_seed(50219)
        keys=('chang-chang','chang-vehicle-factory')
        style='普通话老师，慢而清晰，三声 chǎng 先降再略微上扬，发准翘舌和后鼻音。无多余文字。'
        render_group(tmp,keys,[style]*len(keys),tokens=146,temperature=.51,min_seconds=.33)
        torch.manual_seed(39199)
        keys=('chang-guide','chang-win')
        render_group(tmp,keys,[default]*len(keys),tokens=210,temperature=.44,min_seconds=.55)
    if args.lesson=='chang':
        torch.manual_seed(39199)
        keys=('chang-chang','chang-factory','chang-vehicle-factory')
        render_group(tmp,keys,[default+'只读目标；厂是 chǎng，第三声，读清韵尾。']*len(keys),
                     tokens=126,temperature=.45,min_seconds=.33)
        torch.manual_seed(51193)
        keys=('chang-guide','chang-candy','chang-blocks','chang-sentence','chang-win')
        render_group(tmp,keys,[default]*len(keys),tokens=225,temperature=.49,min_seconds=.55)
    if args.lesson=='gong-coaching-retake':
        torch.manual_seed(39127)
        render_group(tmp,('gong-guide','gong-color'),[default]*2,tokens=185,temperature=.48)
    if args.lesson=='gong-retake':
        torch.manual_seed(39127)
        render_group(tmp,('gong-gong',),[default+'单独朗读“工”，第一声 gōng，保持声调稳定，读完字尾，不添加其他字。'],
                     tokens=100,temperature=.45,min_seconds=.33)
        torch.manual_seed(60221)
        keys=('gong-guide','gong-primer','gong-color','gong-win')
        render_group(tmp,keys,[default]*len(keys),tokens=220,temperature=.49)
    if args.lesson=='gong':
        for seed,keys,limit in (
            (60221,('gong-gong','gong-worker','gong-tool'),165),
            (39127,('gong-sentence','gong-guide','gong-primer','gong-color','gong-win'),220),
        ):
            torch.manual_seed(seed)
            render_group(tmp,keys,[default]*len(keys),tokens=limit,temperature=.51)
    if args.lesson in ('all','mu'):
        for group in groups:
            render_group(tmp,group,[styles.get(k,default) for k in group])
        # This fixed standalone seed gives a clear two-pronunciation take.
        torch.manual_seed(31024)
        focus='普通话识字课女老师，慢一点念清两个“目”，重读两个“目”，两次读字之间从容停顿，字尾不要吞音。语调自然，不拉长助词。'
        render_group(tmp,('mu',),[focus],tokens=240,temperature=.62,min_seconds=2.5)
    if args.lesson in ('all','ear'):
        torch.manual_seed(24051)
        render_group(tmp,('erduo','yueer','ear-sentence','ear-win'),[default]*4,tokens=240)
        torch.manual_seed(31024)
        render_group(tmp,('er',),[default+'清楚念完整两个耳。'],tokens=240,min_seconds=2.5)
    if args.lesson in ('all','down'):
        torch.manual_seed(24051)
        render_group(tmp,('xiamian','xiaqu','xialai','down-sentence','down-learn','down-win'),[default]*6,tokens=240)
        torch.manual_seed(31024)
        render_group(tmp,('xia',),[default+'请分开念清楚两次“下”，自然停顿，不要吞掉字尾。'],tokens=240,min_seconds=2.5)
    if args.lesson=='hand':
        torch.manual_seed(24051)
        render_group(tmp,('huishou','xishou','paishou','hand-sentence','hand-learn','hand-win'),[default]*6,tokens=240)
        torch.manual_seed(39127)
        hand_focus=[default+'分开念清楚这几处“手”。“手”是普通话第三声，小手的手。',
            default+'像老师示范挥手说再见，清楚读完整句子。挥是第一声，手是第三声。',
            default+'把“勤洗手”三个字一字一字念清楚，读完整原句，不增减字。']
        render_group(tmp,('shou','huishou','hand-sentence'),hand_focus,tokens=240,temperature=.52)
    if args.lesson in ('hand','hand-polish'):
        torch.manual_seed(60221)
        hand_alt='普通话女老师讲给小朋友听。说完整句子，稍慢清晰，带笑意，自然停顿。'
        render_group(tmp,('huishou','hand-sentence'),[hand_alt,hand_alt],tokens=195,temperature=.58)

    if args.lesson=='hand-focus':
        # Contextual retakes for the two words flagged by offline speech QA.
        for key,seed,line,extra in (
            ('huishou',60221,'挥手，跟朋友说再见。挥手。','语速稍慢。挥手要咬字清楚，两次都要说。'),
            ('hand-sentence',39127,'我们要养成勤洗手的好习惯！','像在跟小朋友聊天，自然、清晰地读完，不要吞字。')):
            rows[key]=line
            torch.manual_seed(seed)
            render_group(tmp,(key,),[default+extra],tokens=170,temperature=.48,min_seconds=1.8)

    if args.lesson in ('all','ear','ear-guide'):
        torch.manual_seed(31024)
        render_group(tmp,('ear-guide',),[default],tokens=240)

    if args.lesson=='bird':
        torch.manual_seed(31024)
        render_group(tmp,('niao',),[default+'普通话第三声“小鸟”的鸟，读清楚稿子的三处“鸟”，轻松停顿。'],
                     tokens=200,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('xiaoniao','niaodan','niaowo'),[default]*3,tokens=160)
        torch.manual_seed(39127)
        render_group(tmp,('bird-sentence','bird-learn','bird-win'),[default]*3,tokens=200)

    if args.lesson=='sun':
        torch.manual_seed(31024)
        render_group(tmp,('ri',),[default+'“日”是第四声。“日出”的“日”，字与字留一点间隔。'],
                     tokens=200,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('richu','shengri','riguang'),[default]*3,tokens=160)
        torch.manual_seed(39127)
        render_group(tmp,('sun-sentence','sun-guide','sun-win'),[default]*3,tokens=210)

    if args.lesson in ('sun','sun-focus'):
        for key,line,seed,focus in (
            ('richu','日出，太阳升起来了。日出。',60221,'两个“日出”都念清楚。“日”是第四声，“出”是第一声。'),
            ('riguang','日光，太阳照出来的光。日光。',39127,'分开念清楚两个“日光”。“日”读第四声，保留卷舌，不能念成“绿”。')):
            rows[key]=line
            torch.manual_seed(seed)
            render_group(tmp,(key,),[default+focus],tokens=200,temperature=.48,min_seconds=2.4)

    if args.lesson=='big':
        torch.manual_seed(31024)
        render_group(tmp,('da',),[default+'念清楚“大”。第四声，停一下再读一遍。不要增减字。'],
                     tokens=200,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('dashu',),[default],tokens=190)
        torch.manual_seed(39127)
        render_group(tmp,('big-sentence','big-guide','big-win'),[default]*3,tokens=215)

    if args.lesson in ('big','big-focus'):
        for key,seed in (('bianda',60221),('juda',39127)):
            torch.manual_seed(seed)
            render_group(tmp,(key,),[default+'念清每个字，留一点自然停顿，两个词都完整读。'],
                         tokens=210,temperature=.48,min_seconds=2.2)

    if args.lesson=='flower':
        torch.manual_seed(31024)
        render_group(tmp,('hua',),[default+'“花”读第一声。按照稿子念好每个“花”，留短暂停顿。'],
                     tokens=200,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('huasheng','huahuan','huaduo','huapen'),[default]*4,tokens=200)
        torch.manual_seed(39127)
        render_group(tmp,('flower-sentence','flower-guide','flower-win'),[default]*3,tokens=215)

    if args.lesson in ('flower','flower-guide'):
        torch.manual_seed(60221)
        render_group(tmp,('flower-guide',),[default+'念清“绿藤”，语速稍慢。'],
                     tokens=215,temperature=.48,min_seconds=2.2)

    if args.lesson=='qi':
        torch.manual_seed(31024)
        render_group(tmp,('qi',),[default+'“气”是第四声。句中三个“气”都要完整，稍作停顿。'],
                     tokens=200,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('daqi','shengqi','chongqi','qiqiu'),[default]*4,tokens=200)
        torch.manual_seed(39127)
        render_group(tmp,('qi-sentence','qi-guide','qi-win'),[default]*3,tokens=225)

    if args.lesson in ('qi','qi-guide'):
        torch.manual_seed(60221)
        render_group(tmp,('qi-guide',),[default+'清楚念“气筒”和“给轮胎打气”。'],
                     tokens=200,temperature=.48,min_seconds=2.2)

    if args.lesson=='one':
        torch.manual_seed(31024)
        render_group(tmp,('yi',),[default+'单独的“一”读第一声，听清后自然停顿。'],
                     tokens=200,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('yigen','yichuan','yige','yiliang'),[default]*4,tokens=210)
        torch.manual_seed(39127)
        render_group(tmp,('one-sentence','one-guide','one-win'),[default]*3,tokens=220)

    if args.lesson=='sky':
        torch.manual_seed(31024)
        render_group(tmp,('tian',),[default+'“天”念第一声。两次示范之间自然停顿。'],
                     tokens=210,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('tiankong','yintian','yutian','xuetian'),[default]*4,tokens=210)
        torch.manual_seed(39127)
        render_group(tmp,('sky-sentence','sky-guide','sky-win'),[default]*3,tokens=290)

    if args.lesson=='bug':
        torch.manual_seed(31024)
        render_group(tmp,('chong',),[default+'“虫”是升调。单独的字念完整，示范之间自然停顿。'],
                     tokens=225,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('chongzi','piaochong','kunchong'),[default]*3,tokens=220)
        torch.manual_seed(39127)
        render_group(tmp,('bug-sentence','bug-guide'),[default]*2,tokens=280)
    if args.lesson in ('bug','bug-win'):
        torch.manual_seed(60221)
        render_group(tmp,('bug-win',),[default+'温柔庆祝，念清“虫字也写好啦”。'],tokens=290,temperature=.48,min_seconds=2.2)

    if args.lesson=='two':
        torch.manual_seed(31024)
        render_group(tmp,('two-er',),[default+'数字“二”读第四声，不是“耳”。两次示范之间自然停顿。'],
                     tokens=210,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('eryue','erhu','dier'),[default]*3,tokens=220)
        torch.manual_seed(39127)
        render_group(tmp,('two-sentence','two-guide','two-win'),[default]*3,tokens=310)

    if args.lesson=='three':
        torch.manual_seed(31024)
        render_group(tmp,('three-san',),[default+'“三”是第一声，读清楚，中间自然停顿。'],
                     tokens=210,temperature=.52,min_seconds=2.5)
        torch.manual_seed(24051)
        render_group(tmp,('sanci','sangen','sanjiao','sange','sanji'),[default]*5,tokens=220)
        torch.manual_seed(39127)
        render_group(tmp,('three-sentence','three-guide','three-win'),[default]*3,tokens=270)

    if args.lesson=='ox':
        torch.manual_seed(24051)
        render_group(tmp,('niu',),[default+'“牛”读第二声，两遍之间自然停顿。'],
                     tokens=160,temperature=.5,min_seconds=2.0)
        torch.manual_seed(24051)
        render_group(tmp,('niujiao','douniu','nainiu','niunai'),[default]*4,tokens=226)
        torch.manual_seed(39127)
        render_group(tmp,('ox-sentence','ox-guide','ox-win'),[default]*3,tokens=330)

    if args.lesson=='ox-retake':
        torch.manual_seed(60221)
        render_group(tmp,('douniu','nainiu','ox-guide','ox-win'),[default]*4,tokens=225,temperature=.48)

    if args.lesson=='four':
        torch.manual_seed(31024)
        render_group(tmp,('four-si',),[default+'“四”读第四声，中间留一个停顿。'],tokens=185,temperature=.52,min_seconds=2.1)
        torch.manual_seed(24051)
        render_group(tmp,('sige','sibian','sijie'),[default]*3,tokens=228)
    if args.lesson in ('four','four-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('four-sentence','four-guide','four-win'),[default]*3,tokens=300)

    if args.lesson in ('horse','horse-main'):
        torch.manual_seed(31024)
        render_group(tmp,('horse-ma',),[default+'“马”读第三声。两次之间自然停顿。'],tokens=185,temperature=.51,min_seconds=2.2)
    if args.lesson in ('horse','horse-words'):
        torch.manual_seed(24051)
        render_group(tmp,('qima','mache','xiaoma','baima'),[default]*4,tokens=226)
    if args.lesson in ('horse','horse-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('horse-sentence','horse-guide','horse-win'),[default]*3,tokens=290)

    if args.lesson in ('foot','foot-main'):
        torch.manual_seed(31024)
        render_group(tmp,('foot-zu',),[default+'“足”读第二声，中间有停顿。'],tokens=190,temperature=.5,min_seconds=2.1)
    if args.lesson in ('foot','foot-words'):
        torch.manual_seed(24051)
        render_group(tmp,('zuqiu','manzu'),[default]*2,tokens=215,temperature=.52)
    if args.lesson in ('foot','foot-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('foot-sentence','foot-guide','foot-win'),[default]*3,tokens=275)

    if args.lesson in ('knife','knife-main'):
        torch.manual_seed(31024)
        render_group(tmp,('knife-dao',),[default+'“刀”读第一声，先后两遍自然停顿。'],tokens=175,temperature=.52,min_seconds=2.0)
    if args.lesson in ('knife','knife-words'):
        torch.manual_seed(24051)
        render_group(tmp,('caidao','xiaodao'),[default]*2,tokens=205,temperature=.51)
    if args.lesson in ('knife','knife-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('knife-sentence','knife-guide','knife-win'),[default]*3,tokens=267)

    if args.lesson == 'knife-sentence':
        torch.manual_seed(31024)
        slow='像老师带小朋友念句子，用自然慢速普通话说清楚：这把、水果刀、很锋利。短暂停顿，注意完整发出开头和刀的音。只说原稿，不补句子。'
        render_group(tmp,('knife-sentence',),[slow],tokens=145,temperature=.49,min_seconds=2.0)
    if args.lesson in ('five','five-main'):
        torch.manual_seed(31024)
        render_group(tmp,('five-wu',),[default+'“五”念第三声，两个五之间自然停顿。'],tokens=190,temperature=.5,min_seconds=2.1)
    if args.lesson in ('five','five-words'):
        torch.manual_seed(24051)
        render_group(tmp,('wuzhi','wucai','wuxing','wuhuan'),[default]*4,tokens=220,temperature=.52)
    if args.lesson in ('five','five-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('five-sentence','five-guide','five-win'),[default]*3,tokens=280)

    if args.lesson in ('power','power-main'):
        torch.manual_seed(31024)
        render_group(tmp,('power-li',),[default+'“力”念第四声，两个力之间自然停顿。'],tokens=188,temperature=.52,min_seconds=2.1)
    if args.lesson in ('power','power-words'):
        torch.manual_seed(24051)
        render_group(tmp,('tanli','liliang','yongli'),[default]*3,tokens=222,temperature=.52)
    if args.lesson in ('power','power-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('power-sentence','power-guide','power-win'),[default]*3,tokens=278)

    if args.lesson in ('girl','girl-main'):
        torch.manual_seed(31024)
        render_group(tmp,('girl-nv',),[default+'“女”念第三声，两个女之间自然停顿。'],tokens=188,temperature=.51,min_seconds=2.1)
    if args.lesson in ('girl','girl-words'):
        torch.manual_seed(24051)
        render_group(tmp,('nvhai','nvsheng','xiannv','nvwang'),[default]*4,tokens=224,temperature=.52)
    if args.lesson in ('girl','girl-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('girl-sentence','girl-guide','girl-win'),[default]*3,tokens=278)

    if args.lesson in ('car','car-main'):
        torch.manual_seed(31024)
        render_group(tmp,('car-che',),[default+'“车”念第一声，中间自然停顿。'],tokens=185,temperature=.51,min_seconds=2.1)
    if args.lesson in ('car','car-words'):
        torch.manual_seed(24051)
        render_group(tmp,('shangche','zuoche','chelun','jingche'),[default]*4,tokens=220,temperature=.52)
    if args.lesson in ('car','car-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('car-sentence','car-guide','car-win'),[default]*3,tokens=270)

    if args.lesson in ('tooth','tooth-main'):
        torch.manual_seed(31024)
        render_group(tmp,('tooth-ya',),[default+'“牙”念第二声，中间自然停顿。'],tokens=178,temperature=.51,min_seconds=2.1)
    if args.lesson in ('tooth','tooth-words'):
        torch.manual_seed(24051)
        render_group(tmp,('yagao','shuaya','yashua'),[default]*3,tokens=211,temperature=.52)
    if args.lesson in ('tooth','tooth-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('tooth-sentence','tooth-guide','tooth-win'),[default]*3,tokens=256)

    if args.lesson in ('seven','seven-main'):
        torch.manual_seed(31024)
        render_group(tmp,('seven-qi',),[default+'“七”念第一声，两次自然停顿。'],tokens=180,temperature=.51,min_seconds=2.1)
    if args.lesson in ('seven','seven-words'):
        torch.manual_seed(24051)
        render_group(tmp,('qikuai','qise','qige','diqi'),[default]*4,tokens=215,temperature=.52)
    if args.lesson in ('seven','seven-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('seven-sentence','seven-guide','seven-win'),[default]*3,tokens=256)

    if args.lesson in ('mouth','mouth-main'):
        torch.manual_seed(31024)
        render_group(tmp,('mouth-kou',),[default+'“口”念第三声，两次之间自然停顿，念清字尾。'],tokens=180,temperature=.51,min_seconds=2.1)
    if args.lesson in ('mouth','mouth-words'):
        torch.manual_seed(24051)
        render_group(tmp,('koushao','kaikou','menkou'),[default]*3,tokens=212,temperature=.52)
    if args.lesson in ('mouth','mouth-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('mouth-sentence','mouth-guide','mouth-win'),[default]*3,tokens=258)

    if args.lesson=='mouth-retake':
        torch.manual_seed(60221)
        rows.update({
            'mouth-kou':'口。开口的口。现在来读一遍，口。',
            'koushao':'听一听，口哨。吹口哨的口哨。',
            'mouth-win':'过关啦！你会写口字啦。'
        })
        focus=[default+'清清楚楚念“口”，第三声，不读成“考”。每处示范都念完整。',
          default+'“口哨”两个字连起来念，哨是第四声，不能吞音。',
          default+'完整读完这句，不添加其它字。']
        render_group(tmp,('mouth-kou','koushao','mouth-win'),focus,tokens=270,temperature=.48)


    if args.lesson in ('six','six-main'):
        torch.manual_seed(31024)
        render_group(tmp,('six-liu',),[default+'“六”念第四声，两个六之间自然停顿，清楚说完整。'],tokens=183,temperature=.51,min_seconds=2.1)
    if args.lesson in ('six','six-words'):
        torch.manual_seed(24051)
        render_group(tmp,('liuyi','liuge','liukuai'),[default]*3,tokens=213,temperature=.52)
    if args.lesson in ('six','six-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('six-sentence','six-guide','six-win'),[default]*3,tokens=258)

    if args.lesson in ('wood','wood-main'):
        torch.manual_seed(31024)
        render_group(tmp,('wood-mu',),[default+'“木”念第四声，两个木之间自然停顿，念清字尾。'],tokens=183,temperature=.51,min_seconds=2.1)
    if args.lesson in ('wood','wood-words'):
        torch.manual_seed(24051)
        render_group(tmp,('muchai','muchuang','mucai','muma'),[default]*4,tokens=218,temperature=.52)
    if args.lesson in ('wood','wood-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('wood-sentence','wood-guide','wood-win'),[default]*3,tokens=261)

    if args.lesson in ('eight','eight-main'):
        torch.manual_seed(31024)
        render_group(tmp,('eight-ba',),[default+'“八”念第一声，两个八之间自然停顿，不吞字。'],tokens=183,temperature=.51,min_seconds=2.1)
    if args.lesson in ('eight','eight-words'):
        torch.manual_seed(24051)
        render_group(tmp,('bajie','bage','bazhi'),[default]*3,tokens=214,temperature=.52)
    if args.lesson in ('eight','eight-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('eight-sentence','eight-guide','eight-win'),[default]*3,tokens=278)

    if args.lesson in ('ten','ten-main'):
        torch.manual_seed(31024)
        render_group(tmp,('ten-shi',),[default+'“十”念第二声，两个十之间自然停顿，保持完整。'],tokens=185,temperature=.51,min_seconds=2.1)
    if args.lesson in ('ten','ten-words'):
        torch.manual_seed(24051)
        render_group(tmp,('shizi','shiliang','shige'),[default]*3,tokens=218,temperature=.52)
    if args.lesson in ('ten','ten-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('ten-sentence','ten-guide','ten-win'),[default]*3,tokens=272)

    if args.lesson=='ten-retake':
        torch.manual_seed(89201)
        render_group(tmp,('shiliang',),[default+'“十辆”两字都必须完整：十，第二声；辆，第四声。读清每一遍。'],tokens=278,temperature=.43,min_seconds=3.2)

    if args.lesson in ('shell','shell-main'):
        torch.manual_seed(31024)
        render_group(tmp,('shell-bei',),[default+'“贝”念第四声，两次贝都念清，中间自然停顿。'],tokens=185,temperature=.51,min_seconds=2.1)
    if args.lesson in ('shell','shell-words'):
        torch.manual_seed(24051)
        render_group(tmp,('shell-beike','shell-shanbei'),[default+'贝壳的壳在此读 ké，第二声。',default+'扇贝的扇读 shàn，两个字都清晰完整。'],tokens=210,temperature=.52)
    if args.lesson in ('shell','shell-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('shell-sentence','shell-guide','shell-win'),[default]*3,tokens=260)

    if args.lesson=='shell-retake':
        torch.manual_seed(89201)
        render_group(tmp,('shell-shanbei','shell-win'),[default+'两遍“扇贝”都念清，扇和贝都是第四声。',default+'在“贝壳的贝”后自然停顿，再说你会写啦。'],tokens=250,temperature=.43,min_seconds=1.6)

    if args.lesson in ('bamboo','bamboo-main'):
        torch.manual_seed(31024)
        render_group(tmp,('bamboo-zhu',),[default+'“竹”是翘舌声母 zh、第二声。两次竹之间自然停顿。'],tokens=185,temperature=.51,min_seconds=2.1)
    if args.lesson in ('bamboo','bamboo-words'):
        torch.manual_seed(24051)
        render_group(tmp,('bamboo-zhukuang','bamboo-zhusun','bamboo-zhuye'),[
            default+'筐是第一声。',default+'笋是第三声。',default+'叶是第四声。'],tokens=205,temperature=.52)
    if args.lesson in ('bamboo','bamboo-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('bamboo-sentence','bamboo-guide','bamboo-win'),[default]*3,tokens=255)

    if args.lesson=='bamboo-retake':
        torch.manual_seed(60221)
        render_group(tmp,('bamboo-zhukuang','bamboo-zhusun','bamboo-guide'),[
            default+'筐是第一声，两个“竹筐”都读清晰。',default+'笋是第三声，开头和结尾都要完整念清楚“竹笋”。',
            default+'慢一点，尤其要读清“虫子”两个字，虫是翘舌声母 ch、第二声。'],tokens=240,temperature=.45,min_seconds=1.6)

    if args.lesson in ('paint','paint-main'):
        torch.manual_seed(31024)
        render_group(tmp,('paint-hua',),[default+'“画”的第四声清楚落下。三次“画”不要黏在一起。'],tokens=185,temperature=.51,min_seconds=2.1)
    if args.lesson in ('paint','paint-words'):
        torch.manual_seed(24051)
        render_group(tmp,('paint-huajia','paint-huahua','paint-huatu','paint-huihua'),[
            default+'画和家都说清。',default+'画画是两个第四声，念成一个自然的词。',default+'图是第二声。',default+'绘和画都是第四声。'],tokens=220,temperature=.51)
    if args.lesson in ('paint','paint-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('paint-sentence','paint-guide','paint-win'),[default]*3,tokens=255)

    if args.lesson=='paint-win-retake':
        torch.manual_seed(60221)
        render_group(tmp,('paint-win',),[
            default+'画家、画画都读第四声，念成自然的句子，开心地夸小朋友。'],tokens=240,temperature=.45,min_seconds=1.6)

    if args.lesson in ('fly','fly-main'):
        torch.manual_seed(31024)
        render_group(tmp,('fly-fei',),[default+'“飞”读第一声。三个“飞”都读清楚，不要连读。'],tokens=185,temperature=.51,min_seconds=2.1)
    if args.lesson in ('fly','fly-words'):
        torch.manual_seed(24051)
        render_group(tmp,('fly-feixiang','fly-feiji','fly-feixing'),[default]*3,tokens=195)
    if args.lesson in ('fly','fly-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('fly-sentence','fly-guide','fly-win'),[default]*3,tokens=255)

    if args.lesson=='fly-retake':
        torch.manual_seed(64922)
        rows.update({
          'fly-fei':'小鸟的飞。飞，飞。',
          'fly-feixiang':'小鸟在天上飞翔。飞翔。',
          'fly-feiji':'我们坐飞机。飞机。',
          'fly-sentence':'哇，飞机飞得好快啊！',
        })
        render_group(tmp,('fly-fei','fly-feixiang','fly-feiji','fly-sentence'),[
          default+'飞字念第一声，读完整，三个飞字都要清楚。',
          default+'普通话的“飞翔”二字，两次都要读清。',
          default+'清楚念两次“飞机”，飞和机都是第一声。',
          default+'句末的啊要念完整，轻声但留够气息。'
        ],tokens=210,temperature=.48,min_seconds=1.6)

    if args.lesson in ('cloud','cloud-main'):
        torch.manual_seed(64922)
        render_group(tmp,('cloud-yun',),[default+'蓝天白云的云，普通话第二声，“云”的三个读音全念出来。'],tokens=185,temperature=.51,min_seconds=2.1)
    if args.lesson in ('cloud','cloud-words'):
        torch.manual_seed(24051)
        render_group(tmp,('cloud-wuyun','cloud-yunti','cloud-baiyun','cloud-yunduo'),[default]*4,tokens=195)
    if args.lesson in ('cloud','cloud-tail'):
        torch.manual_seed(39127)
        render_group(tmp,('cloud-sentence','cloud-guide','cloud-win'),[default]*3,tokens=255)

    if args.lesson=='cloud-retake':
        torch.manual_seed(64922)
        rows.update({
          'cloud-guide':'把云朵送进紫色魔术帽。会变出什么呢？',
          'cloud-win':'太棒啦！你学会了认字和写字。这个字是，白云的云。',
        })
        render_group(tmp,('cloud-guide','cloud-win'),[
          default+'咬字清楚，念完“魔术帽”的帽，再停一下。',
          default+'白云的云都是第二声，最后一个云单独重读，字尾保留。'
        ],tokens=230,temperature=.48,min_seconds=2.8)

    if args.lesson=='mountain':
        torch.manual_seed(64922)
        render_group(tmp,('mountain-shan',),[default+'大山的山，普通话第一声，两个单独的山字念清楚。'],tokens=185,temperature=.51,min_seconds=2.1)
        torch.manual_seed(24051)
        render_group(tmp,('mountain-shangshan','mountain-xiashan','mountain-shandong','mountain-shanfeng'),[default]*4,tokens=195)
        torch.manual_seed(39127)
        render_group(tmp,('mountain-sentence','mountain-guide','mountain-win'),[default]*3,tokens=245)
    if args.lesson=='mountain-retake':
        torch.manual_seed(64922)
        rows.update({
          'mountain-guide':'点绿色的山，帮小兔滑过雪山。',
          'mountain-win':'真棒！你会认，会写这个字啦。大山的山。',
        })
        render_group(tmp,('mountain-guide','mountain-win'),[
           default+'绿色的山是第一声，小兔两个字念清楚。',
           default+'最后的“大山的山”用普通话念完整，山字始终是第一声。'
        ],tokens=230,temperature=.48,min_seconds=1.8)
    if args.lesson=='water':
        torch.manual_seed(64922)
        render_group(tmp,('water-shui',),[default+'河水的水，第三声，两个单独的水字都清楚读出来。'],tokens=185,temperature=.51,min_seconds=2.1)
        torch.manual_seed(24051)
        render_group(tmp,('water-caishui','water-heshui','water-heshui-drink','water-shuiliu'),[default]*4,tokens=195)
        torch.manual_seed(39127)
        render_group(tmp,('water-sentence','water-guide','water-win'),[default]*3,tokens=245)
    if args.lesson=='water-retake':
        torch.manual_seed(39127)
        rows.update({'water-shui':'喝水的水。水。再读一次，水。',
                     'water-caishui':'小脚丫踩水。一起念，踩水。'})
        render_group(tmp,('water-shui','water-caishui'),[
           default+'每次水字完整念第三声，稍慢，短句之间停一下。',
           default+'踩水要念得清晰：踩的韵母是 ai，水的韵母是 ui，末尾念完整。'
        ],tokens=230,temperature=.48,min_seconds=2.3)
    if args.lesson=='person':
        render_group(tmp,('person-ren',),[default+'普通话第二声。两次人字中间自然停顿，不要拖慢整句话。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,('person-elder','person-giant','person-ancient','person-adult'),[default]*4,tokens=195)
        render_group(tmp,('person-sentence','person-guide','person-win'),[default]*3,tokens=245)
    if args.lesson=='person-retake':
        torch.manual_seed(39127)
        render_group(tmp,('person-ren','person-ancient','person-sentence','person-guide'),[
            default+'人是二声。两个“人”发音完整，各停顿一下。',
            default+'古人的古是第三声，读清最后两个古人。',
            default+'重读巨人，巨是第四声，念成 jù rén。',
            default+'左脚和右脚读清楚，不拉长句子。',
        ],tokens=210,temperature=.45,min_seconds=1.5)
    if args.lesson=='ge':
        torch.manual_seed(39127)
        render_group(tmp,('ge-ge',),[default+'两个单独的“个”均读第四声 gè，停顿自然、音节清楚。'],tokens=160,temperature=.45,min_seconds=1.5)
        torch.manual_seed(24051)
        render_group(tmp,('ge-half','ge-whole','ge-two','ge-many'),[default]*4,tokens=185)
        torch.manual_seed(31024)
        render_group(tmp,('ge-sentence','ge-guide','ge-win'),[default]*3,tokens=225)
    if args.lesson=='field':
        render_group(tmp,('field-tian',),[default+'田地的田，普通话第二声。两次田间自然停顿，不要拖长。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,('field-paddy','field-rice','field-land','field-farm'),[default]*4,tokens=195)
        render_group(tmp,('field-sentence','field-guide','field-win'),[default]*3,tokens=245)
    if args.lesson=='stone':
        render_group(tmp,('stone-shi',),[default+'石头的石，普通话第二声。两个石字停顿、读清楚。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,('stone-fall','stone-rock','stone-material'),[default]*3,tokens=195)
        render_group(tmp,('stone-sentence','stone-guide','stone-win'),[default]*3,tokens=245)
    if args.lesson=='rain':
        render_group(tmp,('rain-yu',),[default+'大雨的雨，普通话第三声，两个雨字读慢读清楚。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,('rain-dayu','rain-umbrella','rain-downpour'),[default]*3,tokens=195)
        render_group(tmp,('rain-sentence','rain-guide','rain-win'),[default]*3,tokens=245)
    if args.lesson=='wind':
        render_group(tmp,('wind-feng',),[default+'大风的风，第一个声调，慢慢读清楚。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,('wind-fan','wind-mill','wind-gale','wind-kite'),[default]*4,tokens=195)
        render_group(tmp,('wind-sentence','wind-guide','wind-win'),[default]*3,tokens=245)
    if args.lesson=='fire':
        torch.manual_seed(39127)
        render_group(tmp,('fire-huo',),[default+'火车的火，普通话第三声，两个单独的火字读完整。'],tokens=230,temperature=.48,min_seconds=1.5)
        torch.manual_seed(24051)
        render_group(tmp,('fire-dahuo','fire-huoguo','fire-huoshan','fire-huoche'),[default]*4,tokens=195)
        torch.manual_seed(39127)
        render_group(tmp,('fire-sentence','fire-guide','fire-win'),[default]*3,tokens=245)
    if args.lesson=='fire-retake':
        torch.manual_seed(24973)
        rows.update({'fire-sentence':'火锅真好吃！慢慢说，火锅真好吃。',
                     'fire-win':'太棒了！火车的火，我学会啦。'})
        render_group(tmp,('fire-sentence','fire-win'),[
           default+'两个火锅都慢慢读清楚，火是第三声，锅是第一声。',
           default+'先把太棒了轻快说完，然后停一下，再清楚说火车的火。'
        ],tokens=230,temperature=.48,min_seconds=1.6)

    if args.lesson=='shang':
        render_group(tmp,('shang-shang',),[default+'上下的上，第四声。两个上慢慢念清楚，不拖长。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,('shang-tree','shang-upward','shang-go','shang-above'),[default]*4,tokens=195)
        render_group(tmp,('shang-sentence','shang-guide','shang-win'),[default]*3,tokens=245)

    if args.lesson in ('soil','soil-main'):
        render_group(tmp,('soil-tu',),[default+'土地的土，第三声。两个单独的土都读完整，不拖长后面的再听一遍。'],tokens=230,temperature=.48,min_seconds=1.5)
    if args.lesson in ('soil','soil-words'):
        render_group(tmp,('soil-dig','soil-potato','soil-push','soil-sentence'),[default]*4,tokens=195)
    if args.lesson in ('soil','soil-tail'):
        render_group(tmp,('soil-guide','soil-win'),[default]*2,tokens=245)
    if args.lesson in ('small','small-main'):
        render_group(tmp,('small-xiao',),[default+'大小的小，第三声。两个单独的小都读完整，“再听一遍”保持自然语速。'],tokens=230,temperature=.48,min_seconds=1.5)
    if args.lesson in ('small','small-words'):
        render_group(tmp,('small-car','small-dog','small-sentence'),[default]*3,tokens=195)
    if args.lesson in ('small','small-tail'):
        render_group(tmp,('small-guide','small-win'),[default]*2,tokens=290)
    if args.lesson in ('grain','grain-main'):
        render_group(tmp,('grain-he',),[default+'禾苗的禾，第二声。单独的禾读完整，再听一遍保持自然语速。'],tokens=230,temperature=.48,min_seconds=1.5)
    if args.lesson in ('grain','grain-words'):
        render_group(tmp,('grain-hoe','grain-field','grain-sentence'),[default]*3,tokens=195)
    if args.lesson in ('grain','grain-tail'):
        render_group(tmp,('grain-guide','grain-win'),[default]*2,tokens=290)

    if args.lesson in ('moon','nine'):
        word,pairs=('yue',('light','bright','sentence')) if args.lesson=='moon' else ('jiu',('count','number','sentence'))
        prefix=args.lesson+'-'
        say='月亮的月，第四声。' if args.lesson=='moon' else '九个的九，第三声。'
        render_group(tmp,(prefix+word,),[default+say+'完整自然地读，别放慢再听一遍。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,tuple(prefix+name for name in pairs),[default]*3,tokens=195)
        render_group(tmp,(prefix+'guide',prefix+'win'),[default]*2,tokens=285)

    if args.lesson=='dad':
        torch.manual_seed(24051)
        render_group(tmp,('dad-ba',),[default+'爸爸的爸，单字是第四声 bà，不要读成第一声八。每次爸念完整。'],tokens=230,temperature=.48,min_seconds=1.5)
        render_group(tmp,('dad-baba','dad-laoba','dad-sentence'),[
            default+'爸爸的第二个爸是轻声。',default+'老爸的爸是第四声。',default],tokens=195)
        render_group(tmp,('dad-guide','dad-win'),[default]*2,tokens=245)


    if args.lesson=='head':
        torch.manual_seed(24051)
        render_group(tmp,('head-tou',),[default+'头发的头，第二声 tóu。单字清楚自然，提示“再听一遍”保持正常速度。'],
                     tokens=220,temperature=.48,min_seconds=1.5)
        render_group(tmp,('head-nod','head-shake','head-hair','head-sentence'),
                     [default+'头发的发念轻声。' if name=='head-hair' else default
                      for name in ('head-nod','head-shake','head-hair','head-sentence')],tokens=245)
        render_group(tmp,('head-guide','head-win'),[default]*2,tokens=315)

    if args.lesson in ('head','head-sway'):
        torch.manual_seed(24812)
        render_group(tmp,('head-sway',),[default+'清晰完整地说两次“摆头”的摆，第三声 bǎi。'],tokens=240,temperature=.44,min_seconds=1.1)

    if args.lesson=='middle':
        torch.manual_seed(24051)
        render_group(tmp,('middle-zhong',),[default+'中间的中，翘舌第一声 zhōng，两个单独的中字都念清楚。'],
                     tokens=220,temperature=.48,min_seconds=1.2)
        render_group(tmp,('middle-between','middle-center','middle-sentence'),
                     [default+'中间两个字都是第一声，念清楚。',default+'中心两个字都是第一声，心的尾音清楚。',default],
                     tokens=245,temperature=.49)
        render_group(tmp,('middle-win',),[default],tokens=310,temperature=.53)
    if args.lesson in ('middle','middle-polish'):
        torch.manual_seed(61827)
        prompt=rows['middle-gather']
        rows['middle-gather']='集中。把面包集中起来。'
        render_group(tmp,('middle-gather','middle-guide'),[
          default+'重读集中两个字，集念第二声，zhōng念第一声。念完整。',default+'面包、点一下木签、从中间串起来，分开自然停顿，念完整。'
        ],tokens=305,temperature=.48)
        rows['middle-gather']=prompt
    if args.lesson in ('middle','middle-polish','middle-gather'):
        torch.manual_seed(61827)
        render_group(tmp,('middle-gather',),[default+'自然地念完整“把面包集中起来”，集中是 jí zhōng。'],
                     tokens=225,temperature=.48,min_seconds=1.2)

    if args.lesson=='mom':
        torch.manual_seed(24051)
        render_group(tmp,('mom-ma','mom-mama','mom-aunt'),[
          default+'妈妈的妈，第一声 mā，两个单独的妈都清楚。',
          default+'妈妈，第二个字读轻声，不拖长。',
          default+'姨妈，姨是第二声，妈第一声，两字自然。'
        ],tokens=210,temperature=.45,min_seconds=.65)
        render_group(tmp,('mom-sentence','mom-guide'),[default]*2,tokens=280,temperature=.46)
    if args.lesson in ('mom','mom-win'):
        torch.manual_seed(24812)
        render_group(tmp,('mom-win',),[default+'像老师夸小朋友，清楚欢快，说完两句。'],tokens=240,temperature=.45)

    if args.lesson=='umbrella':
        torch.manual_seed(24051)
        render_group(tmp,('umbrella-red','umbrella-hold','umbrella-rain'),
                     [default]*3,tokens=195,temperature=.46,min_seconds=.62)
        render_group(tmp,('umbrella-sentence','umbrella-guide','umbrella-win'),[default]*3,tokens=300,temperature=.48)

    if args.lesson in ('umbrella','umbrella-retake'):
        torch.manual_seed(24812)
        render_group(tmp,('umbrella-san','umbrella-open'),[
            default+'雨伞的伞是第三声，读完“这把伞”，自然停顿再读单字。',
            default+'读准“打伞”，语调清楚自然。'
        ],tokens=245,temperature=.44,min_seconds=1.05)
