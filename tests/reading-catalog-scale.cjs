'use strict';
// Exercise the shipped generator on an isolated test-only tree. Use existing
// bundled prompts to satisfy the voice checks; do not invent user-facing lessons.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'wordharbor-reading-scale-'));
const origAssets=path.join(root,'app/assets'),newAssets=path.join(temp,'app/assets');
try{
 fs.mkdirSync(newAssets,{recursive:true});
 fs.mkdirSync(path.join(temp,'scripts'));
 for(const name of fs.readdirSync(origAssets)){
  if(!['game.js','reading-targets.tsv'].includes(name))fs.symlinkSync(path.join(origAssets,name),path.join(newAssets,name));
 }
 for(const name of ['voice-lines.tsv','reading-aliases.tsv','sync-reading-targets.cjs'])
  fs.copyFileSync(path.join(root,'scripts',name),path.join(temp,'scripts',name));
 const original=fs.readFileSync(path.join(origAssets,'game.js'),'utf8');
 const marker='  const lessonIds=Object.keys(lessons)';
 assert.ok(original.includes(marker));
 fs.writeFileSync(path.join(newAssets,'game.js'),original.replace(marker,
  '  lessons[51]={...muLesson, id:51}; lessons[300]={...tenLesson, id:300};\n'+marker));
 execFileSync(process.execPath,[path.join(temp,'scripts','sync-reading-targets.cjs')],{cwd:temp,stdio:'inherit'});
 const catalog=path.join(newAssets,'reading-targets.tsv');
 const rows=fs.readFileSync(catalog,'utf8').trimEnd().split('\n').filter(l=>!l.startsWith('#')).map(l=>l.split('\t'));
 assert.ok(rows.some(([ids,cue])=>ids==='14,51'&&cue==='mu'));
 assert.ok(rows.some(([ids,cue])=>ids==='45,300'&&cue==='ten-shi'));
 assert.ok(rows.every(([ids])=>ids.split(',').every(i=>/^\d+$/.test(i))));
 const javaClasses=process.env.READING_TEST_CLASSES;
 if(javaClasses)execFileSync('java',['-cp',javaClasses,'studio.wordharbor.ReadingTargetsTest',catalog],{stdio:'inherit'});
 console.log('PASS production generator carries post-50 and three-digit IDs using genuinely bundled cues.');
}finally{fs.rmSync(temp,{recursive:true,force:true});}
