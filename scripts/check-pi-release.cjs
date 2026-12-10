'use strict';
const fs=require('node:fs'),path=require('node:path');
const [manifest,assets]=process.argv.slice(2);
if(!manifest||!assets)throw Error('Usage: check-pi-release.cjs manifest assets');
const dir=path.resolve(assets), gate=path.join(dir,'pi-release.js');
if(!fs.existsSync(gate)){
  if(dir===path.resolve('app/assets'))throw Error('Missing Pi release gate');
  process.exit(0);
}
const mark=fs.readFileSync(gate,'utf8').match(/const PiRelease=Object\.freeze\(\{enabled:(true|false),listeningCueVerified:(true|false)\}\);/g)||[];
if(mark.length!==1)throw Error('Invalid Pi release gate');
const enabled=mark[0].includes('enabled:true'), verified=mark[0].includes('listeningCueVerified:true');
if(enabled!==verified)throw Error('Pi and its verified listening cue must be enabled together');
if(!enabled)process.exit(0);
const xml=fs.readFileSync(manifest,'utf8');
if(!/\bpackage="studio\.wordharbor\.v2"/.test(xml)||Number(xml.match(/\bandroid:versionCode="([0-9]+)"/)?.[1])<67||
   !xml.match(/\bandroid:versionCode="([0-9]+)"/))throw Error('Pi requires the v2 Android package with versionCode >= 67');
const code=Number(xml.match(/\bandroid:versionCode="([0-9]+)"/)[1]);
const cues=code>=71?['pi-han','pi-lantern-guide']:['pi-han'];
for(const cue of cues){
  const audio=fs.readFileSync(path.join(dir,'audio',cue+'.mp3'));
  if(audio.length<1500||audio.length>2*1024*1024||
     (audio.subarray(0,3).toString()!=='ID3'&&!(audio[0]===255&&(audio[1]&224)===224)))throw Error('Missing or invalid Pi audio: '+cue);
}
