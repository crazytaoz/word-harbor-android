'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const [manifest,assets]=process.argv.slice(2);
if(!manifest||!assets)throw Error('Usage: check-ji-release.cjs manifest assets');
const xml=fs.readFileSync(manifest,'utf8');
if(!/\bpackage="studio\.wordharbor\.v2"/.test(xml)||Number(xml.match(/\bandroid:versionCode="(\d+)"/)?.[1])<79)process.exit(0);
const keys=new Set(['egg-stack-guide','han','nest-guide','rooster-guide','write-guide']);
const seen=new Set(), pins=path.resolve(__dirname,'../docs/reference/ji-only-audio.sha256');
for(const row of fs.readFileSync(pins,'utf8').trim().split('\n')){
  const match=/^([a-f0-9]{64}) {2}app\/assets\/audio\/ji-([a-z-]+)\.mp3$/.exec(row);
  if(!match||!keys.has(match[2])||seen.has(match[2]))throw Error('Invalid Ji narration fingerprint');
  const cue='ji-'+match[2]+'.mp3';
  const audio=fs.readFileSync(path.join(assets,'audio',cue));
  if(createHash('sha256').update(audio).digest('hex')!==match[1])throw Error('Unreviewed Ji narration: '+cue);
  seen.add(match[2]);
}
if(seen.size!==keys.size)throw Error('Missing Ji narration fingerprint');
