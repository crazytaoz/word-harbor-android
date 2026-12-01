/* Episode 3: observed words, quiz and stroke order; internal skiing timings are local. */
const MountainLesson=(()=>{
 'use strict';
 const term=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const mountain=term('山','shān','mountain-shan'),up=term('上山','shàng shān','mountain-shangshan'),
       down=term('下山','xià shān','mountain-xiashan'),cave=term('山洞','shān dòng','mountain-shandong'),
       peak=term('山峰','shān fēng','mountain-shanfeng');
 const words=Object.freeze([mountain,up,down]),readWords=Object.freeze([mountain,cave,peak]);
 const quiz=Object.freeze([
  ['♫',mountain.sound,'火','山','月','田'], ['♫',mountain.sound,'田','口','水','山'],
  ['下？',down.sound,'山','火','雨','水'], ['上？',up.sound,'月','田','山','火'],
 ].map(([prompt,sound,...v])=>Object.freeze({prompt,sound,choices:Object.freeze(v)})));
 const strokes=Object.freeze([
  [[160,72],[164,103],[163,137],[160,171],[156,208]],
  [[90,164],[94,183],[94,212],[88,239],[96,239],[130,230],[169,222],[210,217],[248,214]],
  [[249,147],[251,170],[247,199],[242,226],[236,246]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['竖','竖折','竖']);
 return Object.freeze({data:Object.freeze({id:3,han:'山',sound:mountain.sound,guide:'mountain-guide',
   activity:'点「山」按钮，帮小兔滑雪翻过三座山峰',
   win:'mountain-win',words,readWords,sentence:'山上有个大山洞。',
   knowSounds:Object.freeze(words.map(w=>w.sound).concat('mountain-sentence')),quiz,strokes,strokeNames})});
})();
const MountainSki=(()=>{
 'use strict';
 const distance=2060,limit=113;
 const peaks=Object.freeze([[160,430],[240,405],[340,335],[405,427],[535,236],[670,438],[788,333],[910,430],
  [1050,424],[1175,400],[1260,329],[1350,424],[1491,244],[1620,433],[1738,347],[1856,429],[2040,429]].map(Object.freeze));
 const carrots=Object.freeze([383,428,471,513,551,1297,1356,1421,1480,1527].map((x,i)=>Object.freeze({id:i,x})));
 const initial=()=>({phase:'ready',x:98,boost:0,caught:[],pause:0});
 function height(x){
  let a=peaks[0],i=1;
  while(i<peaks.length&&x>peaks[i][0])a=peaks[i++];
  if(x<=a[0]||i>=peaks.length)return a[1];
  const b=peaks[i],scale=(x-a[0])/(b[0]-a[0]),mix=scale*scale*(3-2*scale);
  return a[1]+(b[1]-a[1])*mix;
 }
 function tap(s){
  if(s.phase==='ready')return {...s,phase:'ski',boost:.85};
  if(s.phase==='ski')return {...s,boost:.85};
  return s;
 }
 function tick(s,dt){
  if(!Number.isFinite(dt)||dt<=0||s.phase==='ready'||s.phase==='done')return s;
  const ms=Math.min(60,dt);
  if(s.phase==='reward'){
   const pause=s.pause+ms;
   return {...s,pause,phase:pause>=1900?'done':'reward'};
  }
  const elapsed=ms/1000,boost=Math.max(0,s.boost-elapsed);
  const x=Math.min(distance,s.x+(limit+boost*123)*elapsed);
  const gained=carrots.filter(v=>v.x>s.x&&v.x<=x).map(v=>v.id);
  return {...s,x,boost,phase:x>=distance?'reward':'ski',caught:gained.length?s.caught.concat(gained):s.caught};
 }
 const camera=x=>Math.max(0,Math.min(distance-940,x-405));
 return Object.freeze({initial,tap,tick,height,carrots,camera,distance});
})();
