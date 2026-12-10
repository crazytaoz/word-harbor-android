'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const [manifest,assets]=process.argv.slice(2);
if(!manifest||!assets)throw Error('Usage: check-test70-release.cjs manifest assets');
const xml=fs.readFileSync(manifest,'utf8');
if(!/\bpackage="studio\.wordharbor\.v2"/.test(xml)||Number(xml.match(/\bandroid:versionCode="(\d+)"/)?.[1])<80)process.exit(0);
const read=name=>fs.readFileSync(path.join(assets,name),'utf8');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const expected=[
 'audio/zhan-han.mp3','audio/zuo-han.mp3','audio/kai-han.mp3','audio/guan-han.mp3',
 'audio/ji-han.mp3','embedded:assessment-listen-guide.mp3'
];
const pins=new Map();
for(const row of fs.readFileSync(path.resolve(__dirname,'../docs/reference/test70-audio.sha256'),'utf8').trim().split('\n')){
 const match=/^([a-f0-9]{64}) {2}([a-z0-9:./-]+)$/.exec(row);
 if(!match||!expected.includes(match[2])||pins.has(match[2]))throw Error('Invalid Test70 narration pin');
 pins.set(match[2],match[1]);
}
if(pins.size!==expected.length)throw Error('Missing Test70 narration pin');
function guideBytes(){
 // Accept only the literal declaration emitted by the locked data generator; never eval application JS.
 const lines=read('test70-guide-data.js').trimEnd().split('\n');
 if(!/^\/\/ Exact locked Serena bytes\.[^\r\n]*$/.test(lines.shift())||lines.shift()!=='const Test70GuideData='||!lines.length)
  throw Error('Malformed embedded Test70 guide');
 const raw=lines.map((line,i)=>{
  const m=(i===lines.length-1?/^'([A-Za-z0-9+/=]{1,120})';$/:/^'([A-Za-z0-9+/]{120})' \+$/).exec(line);
  if(!m)throw Error('Malformed embedded Test70 guide');
  return m[1];
 }).join('');
 const bytes=Buffer.from(raw,'base64');
 if(bytes.toString('base64')!==raw)throw Error('Non-canonical embedded Test70 guide');
 return bytes;
}
for(const key of expected){
 const bytes=key.startsWith('embedded:')?guideBytes():fs.readFileSync(path.join(assets,key));
 if(!bytes.length||sha(bytes)!==pins.get(key))throw Error('Unreviewed Test70 narration: '+key);
}
const guidePin=read('test70-guide-asset.js').match(/\bconst sha256='([a-f0-9]{64})';/);
if(!guidePin||guidePin[1]!==pins.get('embedded:assessment-listen-guide.mp3'))throw Error('Runtime Test70 guide pin mismatch');
const html=read('index.html'),game=read('game.js');
if(/__WORD_HARBOR_LOCAL_TEST70__|WordHarborTest70Qa|\bqa-test70-profile\b|WHQA70|prelude\.js/i.test(html+'\n'+game))
 throw Error('Test70 QA prelude or activation found in production');
function rejectQaTree(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if(/(?:test70.*qa|qa.*test70|prelude).*\.js$/i.test(entry.name))throw Error('Test70 QA prelude must not be packaged');
  if(entry.isDirectory())rejectQaTree(path.join(dir,entry.name));
 }
}
rejectQaTree(assets);
const scripts=['test70-contract','test70-guide-asset','test70-guide-data','test70-audio','test70-course','game'];
let after=-1;
for(const id of scripts){
 const needle='<script src="'+id+'.js"></script>',i=html.indexOf(needle);
 if(i<=after||html.indexOf(needle,i+1)!==-1)throw Error('Missing or repeated Test70 release script: '+id);
 after=i;
}
