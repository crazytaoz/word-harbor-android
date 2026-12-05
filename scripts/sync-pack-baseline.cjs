#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..','app','assets');
const scope={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'curriculum.js'),'utf8'),scope);
const {Curriculum:glyphs,CurriculumOrder:route}=scope.window;
if(route.length!==glyphs.length||new Set(route).size!==route.length||new Set(glyphs).size!==glyphs.length)
  throw new Error('Invalid bundled baseline');
const text=route.map((id,i)=>{
  if(!Number.isInteger(id)||id<1||id>glyphs.length||!(/^[\u3400-\u4dbf\u4e00-\u9fff]$/).test(glyphs[id-1]))
    throw new Error('Invalid stable lesson identity');
  return [i+1,id,glyphs[id-1]].join('\t');
}).join('\n')+'\n';
const target=path.join(root,'content-baseline.tsv');
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8')!==text)throw new Error('Run node scripts/sync-pack-baseline.cjs after changing the curriculum.');
}else fs.writeFileSync(target,text);
