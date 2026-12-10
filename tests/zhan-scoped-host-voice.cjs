'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'../prototypes/zhan-scoped-host');
const {player}=require('../prototypes/zhan-scoped-host/voice.js');

const assets={
 'zhan-han':['08590c65c40163f139c6ebfd7b768810b243b129da489b7e8733c81a87d303dd',1608],
 'zhan-bus-guide':['995c60aaec0f891cec5a79497c98bdc3c8342813dabde1291c10d692b94553f6',4008],
 'zhan-sign-guide':['b75630771ccca7a6be39293e2793e364821a915d098416d72eaac888a9e2826a',1440]
};
for(const [key,[sha,ms]] of Object.entries(assets)){
 const name=path.join(root,'audio',key+'.mp3');
 const b=fs.readFileSync(name);
 assert.equal(crypto.createHash('sha256').update(b).digest('hex'),sha);
 const [s]=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',name],{encoding:'utf8'})).streams;
 assert.deepEqual([s.codec_name,s.sample_rate,s.channels,s.bit_rate],['mp3','24000',1,'80000']);
 assert(Math.abs(Number(s.duration)*1000-ms)<=2);
}

let paused=false,chain=0;
const media=[],reports=[];
const p=player({silent:()=>paused,report:(key,status)=>reports.push([key,status]),media:url=>{
 const listeners=new Map();
 const a={url,muted:false,volume:1,seeking:false,paused:true,ended:false,
  play(){this.paused=false;return Promise.resolve();},
  pause(){this.paused=true;this.emit('pause');},
  addEventListener(name,fn){listeners.set(name,fn);},removeEventListener(name){listeners.delete(name);},
  emit(name,isTrusted=true){if(listeners.has(name))listeners.get(name)({isTrusted});},
  copy(name){return listeners.get(name);}};
 media.push(a);return a;
}});
p.play('zhan-bus-guide',()=>{chain++;p.play('zhan-han');});
const guide=media.at(-1);
guide.emit('playing',false);assert.equal(reports.at(-1)[1],'starting');
guide.emit('playing');assert.equal(reports.at(-1)[1],'playing');
guide.ended=true;guide.pause();assert.equal(chain,0);
guide.emit('ended');assert.equal(chain,1);
assert.equal(media.at(-1).url,'audio/zhan-han.mp3');

p.play('zhan-bus-guide',()=>chain++);
const replaced=media.at(-1), stale=replaced.copy('ended');
p.play('zhan-han');
replaced.ended=true;stale({isTrusted:true});
assert.equal(chain,1);assert(replaced.paused);

p.play('zhan-bus-guide',()=>chain++);
media.at(-1).ended=true;media.at(-1).emit('ended');
assert.equal(reports.at(-1)[1],'unavailable');assert.equal(chain,1);
p.play('zhan-bus-guide',()=>chain++);
media.at(-1).emit('error');
assert.equal(reports.at(-1)[1],'unavailable');assert.equal(chain,1);
paused=true;const total=media.length;p.play('zhan-sign-guide');
assert.equal(media.length,total);
assert.equal(reports.at(-1)[1],'silent');
paused=false;p.play('zhan-sign-guide');const stopped=media.at(-1);p.stop();assert(stopped.paused);
console.log('PASS three exact authored Zhan MP3s and local audio owner: serial, mute, fail and stale replay/leave.');
