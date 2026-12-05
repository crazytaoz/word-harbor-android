'use strict';
// Evaluate the project's own lesson declarations, not any browser or network input.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),assets=path.join(root,'app/assets');
const dest=path.join(assets,'reading-targets.tsv');
const aliasFile=path.join(__dirname,'reading-aliases.tsv');
const asset=name=>fs.readFileSync(path.join(assets,name),'utf8');

function getLessons(){
 const html=asset('index.html');
 const names=[...html.matchAll(/<script\s+src="([a-z0-9-]+\.js)"[^>]*>/g)].map(m=>m[1]);
 const end=names.indexOf('game.js');
 if(end<0||names.lastIndexOf('game.js')!==end)throw new Error('need exactly one game.js declaration');
 const env={};env.window=env;
 const context=vm.createContext(env);
 for(const name of names.slice(0,end))vm.runInContext(asset(name),context,{filename:name,timeout:3000});
 const js=asset('game.js');
 const marker='  const lessonIds=Object.keys(lessons)';
 const at=js.indexOf(marker);
 if(at<0||js.indexOf(marker,at+1)!==-1)throw new Error('could not isolate curriculum declarations');
 vm.runInContext(js.slice(0,at)+'\nwindow.readingCatalog=Object.values(lessons).filter(l=>l.id!==60).concat(BaiRelease.enabled?[BaiLesson.data]:[]);\n})();',context,{filename:'game.js',timeout:3000});
 return env.readingCatalog;
}

const han=/^[\u3400-\u9fff]{1,12}$/;
const cue=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const alt=/^[\u3400-\u9fff]{1,12}$|^\d{1,3}$/;
const pronunciation=/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüêńňǹḿ]+(?: [a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüêńňǹḿ]+){0,11}$/;

function readAliases(){
 const alias=new Map();
 for(const [i,row] of fs.readFileSync(aliasFile,'utf8').trimEnd().split(/\r?\n/).entries()){
  if(!row||row.startsWith('#'))continue;
  const [word,pinyin,alts,...extra]=row.split('\t');
  const list=alts&&alts.split('|');
  if(extra.length||!list||!han.test(word)||!pronunciation.test(pinyin)||
     list.some(s=>!alt.test(s)||s===word||(!/^\d+$/.test(s)&&s.length!==word.length))||
     list.length!==new Set(list).size)throw new Error('bad alias row '+(i+1));
  const key=word+'\t'+pinyin;
  if(alias.has(key))throw new Error('duplicate pronunciation '+key);
  alias.set(key,list);
 }
 return alias;
}

function build(){
 const aliases=readAliases(), pending=new Set(aliases.keys()), map=new Map(), lessons=getLessons();
 const lessonIds=new Set(), entireVoiceScript=fs.readFileSync(path.join(__dirname,'voice-lines.tsv'),'utf8');
 const voiceKeys=new Set(entireVoiceScript.split(/\r?\n/).map(l=>l.split('\t')[0]).filter(Boolean));
 for(const l of lessons){
  if(!Number.isSafeInteger(l.id)||l.id<1||l.id>999||lessonIds.has(l.id)||!han.test(l.han)||l.han.length!==1)
   throw new Error('invalid lesson '+l.id);
  lessonIds.add(l.id);
  const prompts=l.readWords||l.words;
  if(!Array.isArray(prompts)||!prompts.length)throw new Error('no read prompts in '+l.han);
  for(const w of prompts){
   const {word,pinyin,sound}=w;
   if(!han.test(word)||!pronunciation.test(pinyin)||pinyin.split(' ').length!==word.length||!cue.test(sound)||sound.length>80||!voiceKeys.has(sound)||!fs.existsSync(path.join(assets,'audio',sound+'.mp3')))
    throw new Error('invalid pickup or no bundled cue for '+JSON.stringify(w)+' in '+l.han);
   const key=word+'\t'+sound;
   if(!map.has(key))map.set(key,{word,sound,pinyin,ids:[]});
   const row=map.get(key);
   if(row.pinyin!==pinyin||row.ids.includes(l.id))throw new Error('conflicting prompt '+key+' in '+l.han);
   row.ids.push(l.id);
  }
 }
 const records=[...map.values()].map(({word,sound,pinyin,ids})=>{
  const k=word+'\t'+pinyin;
  pending.delete(k);
  const record=[ids.join(','),sound,word,pinyin,(aliases.get(k)||[]).join('|')].join('\t');
  if(ids.length>300||record.length>2048)throw new Error('reading target exceeds Android row limit: '+word+" / "+sound);
  return record;
 });
 if(records.length+2>2048)throw new Error('reading target catalog exceeds Android row limit');
 if(pending.size)throw new Error('unused alias rows: '+[...pending].join(', '));
 return '# Generated from lesson data and reviewed readings; run node scripts/sync-reading-targets.cjs\n'+
  '# lesson IDs\tcue ID\tdisplayed target\tpinyin\texact pronunciation transcriptions (optional)\n'+records.join('\n')+'\n';
}
const generated=build();
if(process.argv.length===3&&process.argv[2]==='--check'){
 if(fs.readFileSync(dest,'utf8')!==generated)throw new Error('reading target manifest stale; run node scripts/sync-reading-targets.cjs');
}else if(process.argv.length===2){
 fs.writeFileSync(dest,generated,'utf8');
}else{
 throw new Error('usage: node scripts/sync-reading-targets.cjs [--check]');
}
console.log((generated.trimEnd().split('\n').length-2)+' packaged read prompts');
