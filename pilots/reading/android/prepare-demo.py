"""Install only the three original, local synthesized-adult demo recordings."""
from pathlib import Path
import subprocess,sys,wave
src, dest = map(Path, sys.argv[1:])
dest.mkdir(parents=True,exist_ok=True)
for name in ('mu','shou','muguang'):
    pcm=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',str(src/(name+'.mp3')),
                                 '-ac','1','-ar','16000','-f','s16le','pipe:1'])
    assert len(pcm)%2==0 and 16000<=len(pcm)<=320000
    with wave.open(str(dest/(name+'.wav')),'wb') as x:
        x.setnchannels(1);x.setsampwidth(2);x.setframerate(16000);x.writeframes(pcm)
