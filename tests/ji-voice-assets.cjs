'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const Ji=require('../app/assets/ji-voice');
const files={
 'ji-egg-stack-guide':'43e6ad706b8abf589346b591fb7a46080901fe2bdcd426b710a509415390678c',
 'ji-han':'60f458e8f466d1378ab7041238fcfc9933b085cf3d9f6362b513855d2abf92a1',
 'ji-nest-guide':'866c9e9fb58650da1765fc7e8f544dfd66dd8e1465f4a728a65403c692ece063',
 'ji-rooster-guide':'32fa1d3f41bb36d542bb8b3ebe50efed73c8c251d37675de638da8797326f358',
 'ji-write-guide':'5c9bb0036877bdc0aab40a463c7aaca662075c2a9f43ed243922fcd799b6d3c7'
};
assert.deepEqual([...Ji.keys].sort(),Object.keys(files).sort());
for(const [key,exact] of Object.entries(files)){
 const bytes=fs.readFileSync(path.resolve(__dirname,'../app/assets/audio',key+'.mp3'));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),exact,key);
}
let hidden=false,muted=false;
const clips=[],log=[];
const player=Ji.create({hidden:()=>hidden,muted:()=>muted,media(url){
 const listeners=new Map();
 const clip={url,paused:true,ended:false,muted:false,volume:1,seeking:false,playbackRate:1,
  addEventListener:(kind,cb)=>listeners.set(kind,cb),removeEventListener:kind=>listeners.delete(kind),
  play(){this.paused=false;},pause(){this.paused=true;},
  event(kind,isTrusted=true){listeners.get(kind)?.({type:kind,isTrusted});},
  late(kind){return listeners.get(kind);}
 };
 clips.push(clip);return clip;
}});
const rec=owner=>e=>log.push([owner,e.type]);
player.prepare('ji-rooster-guide',rec('rooster'));
const rooster=clips.at(-1);rooster.event('playing');
const stale=rooster.late('ended');
player.prepare('ji-nest-guide',rec('nest'));
assert(rooster.paused);stale({type:'ended',isTrusted:true});
const nest=clips.at(-1);nest.event('playing');nest.ended=true;nest.event('ended');
assert.deepEqual(log,[['rooster','playing'],['nest','playing'],['nest','ended']]);
player.prepare('ji-han',rec('quiz'));
const quiz=clips.at(-1);
quiz.event('playing',false);
quiz.ended=true;quiz.event('ended');assert.deepEqual(log.at(-1),['quiz','unavailable']);
player.prepare('ji-han',rec('hidden'));
const interrupted=clips.at(-1);interrupted.event('playing');hidden=true;interrupted.ended=true;interrupted.event('ended');
assert.deepEqual(log.at(-1),['hidden','unavailable']);hidden=false;
player.prepare('ji-han',rec('rate'));
const altered=clips.at(-1);altered.event('playing');altered.playbackRate=1.4;altered.event('ratechange');
assert.deepEqual(log.at(-1),['rate','unavailable']);
const count=clips.length;
muted=true;player.prepare('ji-han',rec('muted'));
assert.equal(clips.length,count);assert.deepEqual(log.at(-1),['muted','unavailable']);
muted=false;player.dispose();player.prepare('ji-han',rec('dead'));
assert.equal(clips.length,count);assert.deepEqual(log.at(-1),['dead','unavailable']);
console.log('PASS all five exact 鸡 assets and the installed voice adapter: exclusive owner, local phase changes, authentic EOF only, muted/hidden/rate/stale rejected.');
