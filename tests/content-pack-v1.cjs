'use strict';
const assert=require('node:assert/strict');
const {ContentPackV1:{parse}}=require('../app/assets/content-pack-v1.js');
const files=['lesson.json','images/head.png','audio/head.mp3'];
const sample={schema:1,lessons:[{
 id:55,han:'头',template:'picture-word-v1',position:52,cover:'images/head.png',
 read:[{word:'头',pinyin:'tóu',audio:'audio/head.mp3'}],
 quiz:[{audio:'audio/head.mp3',tiles:['头','手','口','山']}],
 strokes:[[[10,1],[10,12]]]
}]};
const accept=()=>parse(JSON.stringify(sample),files,[{id:50,han:'飞'}]);
const lessons=accept();assert.equal(lessons[0].id,55);
assert.ok(Object.isFrozen(lessons[0].strokes[0][0]));
const reject=mutator=>{
 const copy=JSON.parse(JSON.stringify(sample));mutator(copy.lessons[0],copy);
 assert.throws(()=>parse(JSON.stringify(copy),files,[{id:50,han:'飞'}]),/Invalid pack field/);
};
reject(l=>l.id=50);
reject(l=>l.han='飞');
reject(l=>l.template='javascript');
reject(l=>l.quiz[0].tiles=['头','头','口','山']);
reject(l=>l.strokes[0][0]=[-1,100]);
reject(l=>l.read[0].word='<script>');
reject(l=>l.cover='../index.html');
reject(l=>l.read[0].audio='https://example.test/x.mp3');
reject((l,c)=>c.lessons.push({...l,id:56,han:'牛'}));
assert.throws(()=>parse(JSON.stringify(sample),files.concat('images/unreferenced.png'),[]),/unreferenced/);
console.log('PASS content-only lesson registry: locked engine templates, old IDs and text/asset validation');
