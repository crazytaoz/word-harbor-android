#!/usr/bin/env python3
"""Render the lesson's local MP3 assets using a prepared Kokoro v1.1 Mandarin checkpoint.
No network calls are made during rendering. The phone receives only the finished MP3s.
"""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile

os.environ['HF_HUB_OFFLINE'] = '1'
os.environ['TRANSFORMERS_OFFLINE'] = '1'
os.environ.setdefault('TOKENIZERS_PARALLELISM', 'false')

from kokoro import KModel, KPipeline
import numpy as np
import soundfile as sf
import torch

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--model-dir', type=Path, required=True)
parser.add_argument('--voice', default='zf_001')
parser.add_argument('--output', type=Path, default=Path('app/assets/audio'))
parser.add_argument('--select', nargs='*', help='Render only the listed clip IDs')
args = parser.parse_args()
model_dir = args.model_dir.resolve()
args.output.mkdir(parents=True, exist_ok=True)
repo = 'hexgrad/Kokoro-82M-v1.1-zh'
torch.set_num_threads(min(4, os.cpu_count() or 1))
model = KModel(repo_id=repo, config=str(model_dir/'config.json'),
               model=str(model_dir/'kokoro-v1_1-zh.pth')).to('cpu').eval()
pipeline = KPipeline(lang_code='z', repo_id=repo, model=model, device='cpu', en_callable=lambda _: '')
voice = torch.load(model_dir / 'voices' / (args.voice+'.pt'), map_location='cpu', weights_only=True)
punct_pause = 2400
slow = {'mu':.86, 'match':1.03, 'allcaught':1.01, 'muguang':.9, 'meimu':.9, 'stroke':.96}

with tempfile.TemporaryDirectory() as tmp, torch.inference_mode():
    for line in Path('scripts/voice-lines.tsv').read_text().splitlines():
        clip, sentence = line.split('\t', 1)
        if args.select and clip not in args.select:
            continue
        chunks = [it.audio.numpy().astype('float32') for it in
                  pipeline(sentence, voice=voice, speed=slow.get(clip,.98)) if it.audio is not None]
        if not chunks:
            raise RuntimeError('No audio for ' + clip)
        samples = []
        for i, chunk in enumerate(chunks):
            if i:
                samples.append(np.zeros(punct_pause, dtype='float32'))
            samples.append(chunk)
        wave = np.concatenate(samples)
        voiced = np.flatnonzero(abs(wave) > .009)
        if not len(voiced):
            raise RuntimeError('Silence in ' + clip)
        wave = wave[max(0, voiced[0]-1440):min(len(wave), voiced[-1]+2400)]
        filename = Path(tmp) / (clip + '.wav')
        sf.write(filename, wave, 24000, subtype='PCM_16')
        subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(filename),
                        '-af', 'highpass=f=55,loudnorm=I=-17:TP=-2:LRA=6,aresample=24000,apad=pad_dur=0.12',
                        '-codec:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1',
                        str(args.output / (clip+'.mp3'))], check=True)
        print(f'{clip}: {len(wave)/24000:.2f} s', flush=True)
