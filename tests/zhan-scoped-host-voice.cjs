'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'../prototypes/zhan-scoped-host');
const {player,mount}=require('../prototypes/zhan-scoped-host/voice.js');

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
function createMedia(url){
 const listeners=new Map();
 const a={url,muted:false,volume:1,seeking:false,paused:true,ended:false,
  play(){this.paused=false;return Promise.resolve();},
  pause(){this.paused=true;this.emit('pause');},
  addEventListener(name,fn){listeners.set(name,fn);},removeEventListener(name){listeners.delete(name);},
  emit(name,isTrusted=true){if(listeners.has(name))listeners.get(name)({isTrusted});},
  copy(name){return listeners.get(name);}};
 media.push(a);return a;
}
const p=player({silent:()=>paused,report:(key,status)=>reports.push([key,status]),media:createMedia});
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


// Focused at the mounted quiz boundary: a correct first hearing must not
// authorize tapping cards during a newly requested replay or after it fails.
const controls=new Map(), ready=[];
const by=id=>{
 if(!controls.has(id))controls.set(id,{dataset:{},hidden:true,textContent:'',setAttribute(){}});
 return controls.get(id);
};
const click=(id,isTrusted=true)=>by('zhan-voice-'+id).click({isTrusted});
const courseVoice=mount({by,on:(target,event,handler)=>{target[event]=handler;},
 hidden:()=>false,media:createMedia});
const unlock=()=>ready.at(-1);
function end(a){a.ended=true;a.emit('ended');}
courseVoice.show('zhan-han',state=>ready.push(state));
const first=media.at(-1), staleFirst=first.copy('ended');
assert.equal(unlock(),false);
first.emit('playing');assert.equal(unlock(),false);
end(first);assert.equal(unlock(),true);

click('replay',false);assert.equal(unlock(),true,'synthetic replay never affects the gate');
click('replay');
const failed=media.at(-1);
assert.notEqual(failed,first);
assert.equal(unlock(),false,'real replay must close the gate even after the first audible EOF');
failed.emit('playing');
assert.equal(unlock(),false,'replay playing is not completion');
staleFirst({isTrusted:true});
assert.equal(unlock(),false,'the first media must never authorize the new attempt');
failed.emit('error');
assert.equal(unlock(),false,'a failed replay does not restore prior listening qualification');
assert.equal(by('zhan-voice').dataset.status,'unavailable');
assert.equal(by('zhan-voice-text').hidden,true,'failure must not auto-disclose the answer');

click('help');
assert.equal(unlock(),true);
assert.equal(by('zhan-voice-text').textContent,'文字提示：站。');
click('replay');
const successful=media.at(-1);
assert.equal(by('zhan-voice-text').hidden,true);
assert.equal(unlock(),false,'starting a replay removes earlier text help and closes the gate');
successful.emit('playing');end(successful);
assert.equal(unlock(),true,'the current media can legitimately qualify the answer again');

click('mute');
const beforeSilent=media.length;
click('replay');
assert.equal(unlock(),false,'an explicit replay while muted also revokes old qualification');
assert.equal(media.length,beforeSilent);
assert.equal(by('zhan-voice').dataset.status,'silent');
click('help');assert.equal(unlock(),true,'explicit text remains a working fallback');
courseVoice.clear();
const afterLeaving=media.length;
click('replay');
assert.equal(media.length,afterLeaving,'after leaving the question there is nothing to replay');
console.log('PASS the mounted Zhan listening gate: each new replay revokes previous EOF/text, stale/failed/muted cannot unlock, current EOF/help can.');
