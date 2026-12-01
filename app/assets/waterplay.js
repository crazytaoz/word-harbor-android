/* Episode 4: verified words and browser-independent cooperative garden. */
const WaterLesson=(()=>{
 'use strict';
 const word=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound:'water-'+sound});
 const water=word('水','shuǐ','shui'),stomp=word('踩水','cǎi shuǐ','caishui'),river=word('河水','hé shuǐ','heshui'),
       drink=word('喝水','hē shuǐ','heshui-drink'),flow=word('水流','shuǐ liú','shuiliu');
 const words=Object.freeze([water,stomp,river]),readWords=Object.freeze([water,drink,flow]);
 const quiz=Object.freeze([
  ['♫',water.sound,'月','水','田','火'],['♫',water.sound,'火','田','水','月'],
  ['河？',river.sound,'水','风','雨','田'],['踩？',stomp.sound,'月','火','水','口']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[173,44],[179,79],[178,155],[176,224],[169,263],[144,249]],
  [[68,125],[96,120],[132,115],[147,120],[133,153],[110,188],[68,224]],
  [[243,83],[226,104],[206,123],[183,142]],
  [[183,142],[202,163],[231,188],[266,210],[299,223]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['竖钩','横撇','撇','捺']);
 return Object.freeze({data:Object.freeze({id:4,han:'水',sound:water.sound,guide:'water-guide',win:'water-win',
  activity:'转动水炮，浇开花园里的花',words,readWords,quiz,strokes,strokeNames,
  sentence:'水里有条小鱼。',knowSounds:Object.freeze(words.map(w=>w.sound).concat('water-sentence'))})});
})();
const WaterGarden=(()=>{
 'use strict';
 const flowers=Object.freeze([
  [266,163,'blue'],[407,164,'blue'],[523,162,'lilac'],[653,165,'rose'],[794,162,'blue'],
  [217,261,'lilac'],[342,258,'rose'],[457,258,'white'],[569,255,'blue'],[708,257,'lilac'],[847,268,'rose'],
  [265,371,'white'],[411,372,'blue'],[533,377,'lilac'],[662,371,'white'],[766,368,'blue']
 ].map(([x,y,color],id)=>Object.freeze({x,y,color,id})));
 const initial=()=>({levels:flowers.map(()=>0),blooms:0,phase:'ready',pause:0});
 function nearest(x,y){let id=-1,best=1;
  for(const f of flowers){const d=((x-f.x)/53)**2+((y-f.y)/46)**2;if(d<best){best=d;id=f.id;}}
  return id;
 }
 function water(state,id){
  if(state.phase==='reward'||state.phase==='done'||!Number.isInteger(id)||id<0||id>=flowers.length||state.levels[id]>=3)return state;
  const levels=state.levels.slice();levels[id]++;
  const blooms=state.blooms+(levels[id]===3?1:0);
  return {...state,levels,blooms,phase:blooms===flowers.length?'reward':'watering'};
 }
 function tick(s,elapsed){
  if(s.phase!=='reward'||elapsed<=0||!Number.isFinite(elapsed))return s;
  const pause=s.pause+Math.min(elapsed,80);
  return {...s,pause,phase:pause>=1900?'done':'reward'};
 }
 return Object.freeze({flowers,initial,nearest,water,tick});
})();
