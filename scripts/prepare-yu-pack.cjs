'use strict';
// Assemble the real 59th lesson as data only. Signing is a separate step.
const fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {YuLesson:{data:l}}=require('../app/assets/yu-lesson.js');
const [voice,dir]=process.argv.slice(2);
if(!voice||!dir||fs.existsSync(dir))throw Error('Usage: prepare-yu-pack.cjs NARRATION_DIR NEW_PACK_DIR');
const audio=k=>'audio/pack-main-yu-'+k+'.mp3';
const cueNames=['guide','know','sentence','train','win'];
const row={
  id:59,han:'鱼',template:'yu-river-v1',position:59,cover:'images/yu-cover.png',
  read:l.words.map(w=>({word:w.word,pinyin:w.pinyin,audio:audio(w.sound.slice(3))})),
  quiz:l.quiz.map(q=>({audio:audio(q.sound.slice(3)),tiles:q.choices})),
  strokes:l.strokes,cues:Object.fromEntries(cueNames.map(k=>[k,audio(k)]))
};
const names=[...new Set([...row.read.map(x=>x.audio),...row.quiz.map(x=>x.audio),...Object.values(row.cues)])];
for(const file of names)if(!fs.statSync(path.join(voice,path.basename(file))).size)throw Error('Empty narration '+file);
const work=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'wordharbor-yu-'));
function run(command,args){
  const r=spawnSync(command,args,{stdio:'inherit'});
  if(r.status!==0)throw Error(command+' returned '+r.status);
}
try{
  for(const name of ['audio','images','echo'])fs.mkdirSync(path.join(dir,name),{recursive:true});
  for(const file of names)fs.copyFileSync(path.join(voice,path.basename(file)),path.join(dir,file));
  const svg=path.join(work,'cover.svg');
  // Original teaching illustration: a yellow rod and curved line over an illustrated pond.
  fs.writeFileSync(svg,`<svg xmlns="http://www.w3.org/2000/svg" width="270" height="180" viewBox="0 0 270 180">
    <rect width="270" height="180" rx="26" fill="#c6f7e5"/><path d="M0 121Q39 91 92 116t91 0q46-14 87-8v72H0Z" fill="#76d5dd"/>
    <path d="M33 147Q65 67 179 40" fill="none" stroke="#996849" stroke-linecap="round" stroke-width="8"/>
    <path d="M179 40v77" fill="none" stroke="#fff9dc" stroke-width="3"/><ellipse cx="179" cy="118" rx="7" ry="12" fill="#ff776f"/>
    <path d="M185 140q18-17 42-1l16-9v22l-16-8q-21 17-42-4Z" fill="#f3ae63"/><circle cx="197" cy="140" r="3" fill="#527488"/>
    <path d="M76 150h32m96 12h31m-91-9h18" stroke="#e2ffff" stroke-width="3" stroke-linecap="round"/></svg>`);
  run('inkscape',[svg,'--export-background-opacity=0','--export-filename='+path.resolve(dir,row.cover)]);
  fs.writeFileSync(path.join(work,'reading-targets.tsv'),row.read.map(w=>['59',path.basename(w.audio,'.mp3'),w.word,w.pinyin,''].join('\t')).join('\n')+'\n');
  fs.symlinkSync(path.resolve(dir,'audio'),path.join(work,'audio'));
  run('python3',[path.resolve(__dirname,'build-reading-echo.py'),work,path.resolve(dir,'echo')]);
  fs.writeFileSync(path.join(dir,'lesson.json'), JSON.stringify({schema:1,lessons:[row]})+'\n');
} finally {fs.rmSync(work,{force:true,recursive:true});}
