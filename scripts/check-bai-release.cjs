'use strict';
const fs=require('node:fs'),path=require('node:path');
const [manifest,assets]=process.argv.slice(2);
if(!manifest||!assets)throw Error('Usage: check-bai-release.cjs manifest assets');
const dir=path.resolve(assets), marker=path.join(dir,'bai-release.js');
if(!fs.existsSync(marker)){
  // Deliberately separate experiments (e.g. Hand3D) use a different shell.
  if(path.resolve(assets)===path.resolve('app/assets'))throw Error('Missing White release gate');
  process.exit(0);
}
const gates=fs.readFileSync(marker,'utf8').match(/const BaiRelease=Object\.freeze\(\{enabled:(true|false)\}\);/g)||[];
if(gates.length!==1)throw Error('Invalid White release gate');
if(gates[0].includes('enabled:false'))process.exit(0);
if(!/\bpackage="studio\.wordharbor\.v2"/.test(fs.readFileSync(manifest,'utf8')))
  throw Error('White release requires the independent v2 Android application');
for(const cue of ['bai-han','bai-rabbit','bai-cabbage','bai-sentence','bai-flight-guide']){
  const file=path.join(dir,'audio',cue+'.mp3');
  if(!fs.existsSync(file))throw Error('Missing verified Serena release cue '+cue);
  const bytes=fs.readFileSync(file);
  const id3=bytes.subarray(0,3).toString()==='ID3';
  const frame=bytes[0]===255&&(bytes[1]&224)===224;
  if(bytes.length<1500||bytes.length>2*1024*1024||(!id3&&!frame))throw Error('Invalid White release audio '+cue);
}
if(!fs.readFileSync(path.join(dir,'reading-targets.tsv'),'utf8').split('\n').includes('60\tbai-han\t白\tbái\t'))
 throw Error('Generate the local White pronunciation catalog after enabling the release');
