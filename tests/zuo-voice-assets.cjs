'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const Voice=require('../app/assets/zuo-voice');
const Cue=require('../app/assets/zuo-cue-window');
const expected={
 'zuo-jump-guide':['df3e42e122cd79231c5bbcc87b1f287cd2e8ee0da264a01191d4fcebd4d115de',2.016],
 'zuo-sit-guide':['c1eb8ddd732ac29b3e6aaaa24926f1a92d7dac0ad07bee0c77ffa5da6d91ec10',2.640],
 'zuo-soil-guide':['1870a72f949687d8f895940001a6db86aca0afae354d62a032febc9d3cc49f96',2.256],
 'zuo-car-guide':['76ef3b5a58774fef78a4a796359f3f0343da10d2961bb70cc70682cd8c691475',1.440],
 'zuo-han':['3bfee019f4978f54204fd45d0a9b966c0cdc7858af5c50d5c54e58f064f57de7',1.320]
};
assert.deepEqual(Voice.keys,Object.keys(expected));
const tab=fs.readFileSync(path.resolve(__dirname,'../app/assets/zuo-frame.js'),'utf8');
assert(tab.includes('id="jump-primer-art"'));
assert(!tab.includes('id="practice-cue"'),'the persistent primer must not reuse the dynamically mounted quiz id');
for(const [k,[sha,duration]] of Object.entries(expected)){
 const file=path.resolve(__dirname,'../app/assets/audio',k+'.mp3');
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),sha);
 const {streams:[a]}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file],{encoding:'utf8'}));
 assert.deepEqual([a.codec_name,a.sample_rate,a.channels,a.bit_rate],['mp3','24000',1,'80000']);
 assert(Math.abs(Number(a.duration)-duration)<.003);
}

let muted=false,hidden=false;
const clips=[],log=[];
function media(url){
 const listeners=new Map();
 const a={url,paused:true,ended:false,volume:1,muted:false,seeking:false,playbackRate:1,
  play(){this.paused=false;return Promise.resolve();},
  pause(){this.paused=true;this.emit('pause');},
  addEventListener(type,fn){listeners.set(type,fn);},removeEventListener(type,fn){if(listeners.get(type)===fn)listeners.delete(type);},
  emit(type,trust=true){listeners.get(type)?.({type,isTrusted:trust});},
  snap(type){return listeners.get(type);}
 };
 clips.push(a);return a;
}
const voice=Voice.create({media,hidden:()=>hidden,muted:()=>muted});
const cue=Cue.create({prepare:voice.prepare,publish:status=>log.push(status)});
const status=()=>log.at(-1), clip=()=>clips.at(-1);
cue.request('zuo-jump-guide');
const opening=clip();assert.equal(opening.url,'audio/zuo-jump-guide.mp3');
opening.emit('playing',false);assert.equal(status(),'pending');
opening.emit('playing');assert.equal(status(),'playing');
const stale=opening.snap('ended');
cue.request('zuo-han');
assert(opening.paused);assert.equal(status(),'pending');
opening.ended=true;stale({type:'ended',isTrusted:true});assert.equal(status(),'pending');
clip().emit('playing');assert.equal(status(),'playing');
clip().ended=true;clip().emit('ended');assert.equal(status(),'heard');
cue.request('zuo-han');clip().ended=true;clip().emit('ended');assert.equal(status(),'unavailable');
cue.request('zuo-han');clip().emit('playing');clip().seeking=true;clip().emit('seeking');assert.equal(status(),'unavailable');
cue.request('zuo-soil-guide');clip().emit('playing');clip().emit('error');assert.equal(status(),'unavailable');
cue.request('zuo-car-guide');clip().emit('playing');hidden=true;cue.interrupt();assert.equal(status(),'interrupted');assert(clip().paused);
hidden=false;muted=true;const count=clips.length;cue.request('zuo-jump-guide');
assert.equal(clips.length,count);assert.equal(status(),'unavailable');
muted=false;cue.request('zuo-sit-guide');clip().emit('playing');clip().playbackRate=1.5;clip().emit('ratechange');
assert.equal(status(),'unavailable');
cue.request('zuoche');assert.equal(status(),'unavailable');assert.equal(clips.length,count+1,'unrelated older word clips are not supported');
cue.request('zuo-jump-guide');voice.dispose();assert(clip().paused);
console.log('PASS five exact installed-format Serena MP3s; isolated owner, authentic event gates, no stale/muted/rate-changing qualification.');
