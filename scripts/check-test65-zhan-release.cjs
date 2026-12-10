'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const [manifest,assets]=process.argv.slice(2);
if(!manifest||!assets)throw Error('Usage: check-test65-zhan-release.cjs manifest assets');
const xml=fs.readFileSync(manifest,'utf8');
if(!/\bpackage="studio\.wordharbor\.v2"/.test(xml)||Number(xml.match(/\bandroid:versionCode="(\d+)"/)?.[1])<75)process.exit(0);
const exam=['pi-han','zhi-classifier','pian-han','duo-han','da-han'];
const keys=new Set([...exam,'zhan-han','zhan-bus-guide','zhan-sign-guide']);
const pinned=new Map();
const pins=path.resolve(__dirname,'../docs/reference/test65-zhan-audio.sha256');
for(const row of fs.readFileSync(pins,'utf8').trim().split('\n')){
  const match=/^([a-f0-9]{64}) {2}app\/assets\/audio\/([a-z-]+)\.mp3$/.exec(row);
  if(!match||!keys.has(match[2])||pinned.has(match[2]))throw Error('Invalid Test65/Zhan narration fingerprint');
  const cue=match[2];
  const audio=fs.readFileSync(path.join(assets,'audio',cue+'.mp3'));
  if(createHash('sha256').update(audio).digest('hex')!==match[1])throw Error('Unreviewed Test65/Zhan narration: '+cue);
  pinned.set(cue,match[1]);
}
if(pinned.size!==keys.size)throw Error('Missing Test65/Zhan narration fingerprint');
const {rows}=require(path.resolve(assets,'test65-contract.js'));
if(rows.length!==exam.length||rows.some((r,i)=>r.key!==exam[i]||r.sha256!==pinned.get(r.key)))throw Error('Test65 listening sequence differs from reviewed audio');
