'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {ContentPackV1}=require('../app/assets/content-pack-v1.js');
const {ContentPackMap}=require('../app/assets/content-pack-map.js');
const {YuLesson}=require('../app/assets/yu-lesson.js');
const l=YuLesson.data;
const paths=['guide','know','sentence','train','win'];
const audio=k=>'audio/pack-main-yu-'+k+'.mp3';
const row={
  id:59,han:'鱼',template:'yu-river-v1',position:59,cover:'images/yu-cover.png',
  read:l.words.map(w=>({word:w.word,pinyin:w.pinyin,audio:audio(w.sound.slice(3))})),
  quiz:l.quiz.map(q=>({audio:audio(q.sound.slice(3)),tiles:q.choices})),
  strokes:l.strokes,cues:Object.fromEntries(paths.map(k=>[k,audio(k)]))
};
const refs=['lesson.json',row.cover,...row.read.map(x=>x.audio),...Object.values(row.cues)];
const toJson=r=>JSON.stringify({schema:1,lessons:[r]});
const base=fs.readFileSync(require('node:path').join(__dirname,'../app/assets/content-baseline.tsv'),'utf8').trimEnd().split('\n').map(line=>{
  const [position,id,han]=line.split('\t');return {position:+position,id:+id,han};
});
assert.equal(base.length,58);
const parsed=ContentPackV1.parse(toJson(row),refs,base)[0];
assert.equal(parsed.template,'yu-river-v1');
for(const altered of [
  {...row,id:60},{...row,position:60},{...row,han:'白'},{...row,template:'javascript'},
  {...row,cues:{...row.cues,guide:'file:/sdcard/guide.js'}},{...row,read:row.read.slice(1)},
  {...row,strokes:row.strokes.slice(1)},{...row,script:'doEvil()'}
])assert.throws(()=>ContentPackV1.parse(toJson(altered),refs,base));
const browser={ContentPackV1,ContentPackMap,YuLesson};browser.window=browser;
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../app/assets/content-pack-view.js'),'utf8'),browser);
const order=base.map(x=>x.id),glyphs=base.slice().sort((a,b)=>a.id-b.id).map(x=>x.han);
const v=browser.ContentPackView;
assert.equal(v.mount(null,order,glyphs).order.length,58);
const payload=v.mount({lessons:()=>JSON.stringify([row]),media:path=>path===row.cover?'data:image/png;base64,abc=':'data:audio/mpeg;base64,abc='},order,glyphs);
assert.equal(payload.order[58],59);
assert.equal(payload.lessons[0].template,'yu-river-v1');
assert.equal(payload.lessons[0].packPicture,undefined);
assert.equal(payload.lessons[0].guide,'pack-main-yu-guide');
assert.equal(payload.voice('pack-main-yu-guide'),'data:audio/mpeg;base64,abc=');
assert.equal(payload.voice('unknown'),null);
console.log('PASS Yu pack data-only allowlist, native bridge interface, and append isolation');
