(function(root){
  'use strict';
  // This registry accepts data only. Call it for content already authenticated by Android.
  const glyph=/^[\u3400-\u4dbf\u4e00-\u9fff]$/;
  const line=/^[\u3400-\u4dbf\u4e00-\u9fff\u3000-\u303f，。？！：、]{1,48}$/;
  const voice=/^audio\/[a-z][a-z0-9-]{0,62}\.mp3$/;
  const image=/^images\/[a-z][a-z0-9-]{0,62}\.png$/;
  const safePinyin=/^[a-z üāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜêńňǹḿ]{1,64}$/;
  const schema=1;
  function expect(valid, field){if(!valid)throw Error('Invalid pack field: '+field);}
  function keys(value,wanted,field){
    expect(value!==null&&typeof value==='object'&&!Array.isArray(value),field);
    const actual=Object.keys(value).sort();
    expect(actual.length===wanted.length&&actual.join()===wanted.slice().sort().join(),field);
  }
  function text(value,rule){if(typeof value!=='string')return false;const match=rule.exec(value);return match!==null&&match[0]===value;}
  function array(value,min,max,field){expect(Array.isArray(value)&&value.length>=min&&value.length<=max,field);}
  function parse(json, files, occupied){
    expect(typeof json==='string'&&json.length<=98325,'length');
    const data=JSON.parse(json);
    keys(data,['schema','lessons'],'root');
    expect(data.schema===schema,'schema');
    const names=new Set(files),used=new Set();
    function asset(value,rule,field){
      expect(text(value,rule)&&names.has(value),field);
      used.add(value);return value;
    }
    const ids=new Set(occupied.map(x=>x.id)), words=new Set(occupied.map(x=>x.han)),
      positions=new Set(occupied.map(x=>x.position)), result=[];
    array(data.lessons,1,16,'lessons');
    for(const lesson of data.lessons){
      const yu=lesson!==null&&lesson.template==='yu-river-v1';
      keys(lesson,['id','han','template','position','cover','read','quiz','strokes'].concat(yu?['cues']:[]),'lesson');
      expect(Number.isInteger(lesson.id)&&lesson.id>=51&&lesson.id<=300&&!ids.has(lesson.id),'id');
      expect(Number.isInteger(lesson.position)&&lesson.position>=1&&lesson.position<=300&&!positions.has(lesson.position),'position');
      expect(text(lesson.han,glyph)&&!words.has(lesson.han),'han');
      expect(lesson.template==='picture-word-v1'||yu&&lesson.id===59&&lesson.position===59&&lesson.han==='鱼','template');
      let cues=null;
      if(yu){
        const promptKeys=['guide','know','sentence','train','win'];
        keys(lesson.cues,promptKeys,'lesson cues');
        cues=Object.freeze(promptKeys.reduce((result,key)=>{
          const path=asset(lesson.cues[key],voice,'lesson cue');
          expect(path==='audio/pack-main-yu-'+key+'.mp3','fish cue path');
          result[key]=path;return result;
        },{}));
      }
      ids.add(lesson.id);words.add(lesson.han);positions.add(lesson.position);
      const cover=asset(lesson.cover,image,'cover');
      array(lesson.read,yu?3:1,yu?3:4,'read');
      const read=lesson.read.map(row=>{
        keys(row,['word','pinyin','audio'],'read row');
        expect(text(row.word,line)&&text(row.pinyin,safePinyin),'read text');
        return Object.freeze({word:row.word,pinyin:row.pinyin,audio:asset(row.audio,voice,'read audio')});
      });
      expect(read[0].word===lesson.han&&(!yu||read.map(r=>r.word).join()===['鱼','鱼竿','钓鱼'].join()),'read cards');
      array(lesson.quiz,yu?3:1,yu?3:8,'quiz');
      const quiz=lesson.quiz.map(q=>{
        keys(q,['audio','tiles'],'quiz row');
        array(q.tiles,4,4,'tiles');
        expect(q.tiles.every(g=>text(g,glyph))&&new Set(q.tiles).size===4&&q.tiles.includes(lesson.han),'tiles');
        return Object.freeze({audio:asset(q.audio,voice,'quiz audio'),tiles:Object.freeze(q.tiles.slice())});
      });
      array(lesson.strokes,yu?8:1,yu?8:32,'strokes');
      const strokes=lesson.strokes.map(stroke=>{
        array(stroke,2,64,'stroke');
        return Object.freeze(stroke.map(point=>{
          array(point,2,2,'point');
          expect(point.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=(i===0?350:310)),'point');
          return Object.freeze(point.slice());
        }));
      });
      result.push(Object.freeze({id:lesson.id,han:lesson.han,template:lesson.template,position:lesson.position,cover,
        read:Object.freeze(read),quiz:Object.freeze(quiz),strokes:Object.freeze(strokes),...(yu?{cues}:{})}));
    }
    expect(names.size===used.size+1&&names.has('lesson.json'),'unreferenced assets');
    return Object.freeze(result);
  }
  root.ContentPackV1=Object.freeze({parse});
})(typeof module==='object'?module.exports:window);
