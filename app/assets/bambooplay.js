/* EP47 reference: two panda guards, four hearts, an elapsed circular timer.
 * The video does not support exact hidden scoring or hit boxes. Spawn/timing
 * below are explicit tuning choices, not claims about the source's algorithm. */
const BambooGuard=(()=>{
 'use strict';
 const length=48000, travel=3900, maxHearts=4;
 const rounds=Object.freeze([
  ['climb',0,800],['balloon',0,4300],['climb',1,7450],['wing',1,10700],
  ['balloon',1,13500],['climb',0,16600],['wing',0,19200],['cluster',1,21800],
  ['climb',1,24900],['balloon',0,27500],['wing',1,31500],['climb',0,35300],
  ['cluster',0,38600],['climb',1,41600],['balloon',1,44000]
 ].map(([kind,side,at],id)=>Object.freeze({id,kind,side,at})));
 const initial=()=>({time:0,hearts:maxHearts,hit:[],lost:[],last:null,phase:'defend'});
 function step(s,millis){
  if(s.phase!=='defend'||!Number.isFinite(millis)||millis<=0)return s;
  const time=Math.min(length,s.time+Math.min(millis,85));
  const missed=rounds.filter(o=>o.at+travel> s.time&&time>=o.at+travel&&!s.hit.includes(o.id));
  const hearts=Math.max(0,s.hearts-missed.length);
  return {...s,time,hearts,lost:s.lost.concat(missed.map(o=>o.id)),
   phase:hearts===0?'retry':time>=length?'win':'defend'};
 }
 function visible(s){return s.phase!=='defend'?[]:rounds.filter(o=>o.at<=s.time&&s.time<o.at+travel&&!s.hit.includes(o.id));}
 function touch(s,id){
  const found=visible(s).find(o=>o.id===id);
  if(!found)return s;
  const hit=s.hit.concat(id);
  return {...s,hit,last:{side:found.side,at:s.time,spark:hit.length%4===0}};
 }
 return Object.freeze({length,travel,maxHearts,rounds,initial,step,visible,touch});
})();

const BambooLesson=(()=>{
 'use strict';
 const word=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const base=word('竹','zhú','bamboo-zhu'), basket=word('竹筐','zhú kuāng','bamboo-zhukuang'),
   shoot=word('竹笋','zhú sǔn','bamboo-zhusun'), leaf=word('竹叶','zhú yè','bamboo-zhuye');
 const words=Object.freeze([base,basket,shoot]);
 const quiz=Object.freeze([
  ['♫',base.sound,'竹','八','十','木'],
  ['♫',base.sound,'小','九','贝','竹'],
  ['？笋',shoot.sound,'木','小','贝','竹'],
  ['？筐',basket.sound,'七','竹','六','车']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[125,60],[111,93],[87,125],[60,160],[44,181]],
  [[80,138],[108,132],[139,125],[169,120]],
  [[113,140],[112,182],[111,225],[110,268]],
  [[238,60],[227,99],[207,132],[182,166]],
  [[209,130],[248,124],[277,119],[309,115]],
  [[242,128],[242,163],[243,206],[243,248],[241,273],[227,261],[214,249]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['撇','横','竖','撇','横','竖钩']);
 const data=Object.freeze({han:'竹',id:47,sound:base.sound,guide:'bamboo-guide',win:'bamboo-win',
  activity:'点虫子，帮两只熊猫守住竹子',words,readWords:Object.freeze([base,leaf,shoot]),
  sentence:'大熊猫采了一筐竹笋。',knowSounds:Object.freeze(words.map(w=>w.sound).concat('bamboo-sentence')),quiz,strokes,strokeNames});
 // Two tied items are visible even though there are three speaking turns.
 const gifts=Object.freeze([Object.freeze(['rice','leaf']),Object.freeze(['leaf']),Object.freeze(['leaf']),Object.freeze([])]);
 return Object.freeze({data,gifts});
})();
