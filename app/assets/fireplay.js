/* Episode 5: exact watched words and a fictional four-stop rescue. */
const FireLesson=(()=>{
 'use strict';
 const word=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound:'fire-'+sound});
 const fire=word('火','huǒ','huo'),large=word('大火','dà huǒ','dahuo'),pot=word('火锅','huǒ guō','huoguo'),
  volcano=word('火山','huǒ shān','huoshan'),train=word('火车','huǒ chē','huoche');
 const words=Object.freeze([fire,large,pot]),readWords=Object.freeze([fire,volcano,train]);
 const quiz=Object.freeze([
  ['♫',fire.sound,'水','口','火','云'],['♫',fire.sound,'山','云','火','月'],
  ['？锅',pot.sound,'山','火','风','云'],['大？',large.sound,'田','风','云','火']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[82,110],[96,125],[106,143]],[[248,91],[231,110],[209,130],[197,138]],
  [[171,50],[174,84],[170,129],[158,176],[132,212],[93,240],[67,251]],
  [[163,154],[187,184],[216,213],[256,245],[289,255]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 return Object.freeze({data:Object.freeze({id:5,han:'火',sound:fire.sound,guide:'fire-guide',win:'fire-win',
  activity:'乘直升机穿过森林，扑灭动画火苗',words,readWords,quiz,strokes,
  strokeNames:Object.freeze(['点','撇','撇','捺']),sentence:'火锅真好吃。',
  knowSounds:Object.freeze(words.map(w=>w.sound).concat('fire-sentence'))})});
})();
const FireFlight=(()=>{
 'use strict';
 // The recorded order is fixed. Coordinates and timing belong to this redraw.
 const stops=Object.freeze([
  ['stones','red',515,149,594,333],['parasol','yellow',626,153,548,328],
  ['truck','blue',602,137,663,303],['cabin','blue',568,163,624,284]
 ].map(([target,color,bubbleX,bubbleY,flameX,flameY],id)=>Object.freeze({id,target,color,bubbleX,bubbleY,flameX,flameY})));
 const seconds=Object.freeze({drop:620,smoke:1250,travel:1250,reward:1450});
 const initial=()=>({round:0,phase:'collect',elapsed:0,rescued:0});
 function command(s,key){
  if(key==='bubble'&&s.phase==='collect')return {...s,phase:'aim',elapsed:0};
  if(key==='flame'&&s.phase==='aim')return {...s,phase:'drop',elapsed:0};
  return s;
 }
 function tick(s,elapsed){
  if(!Number.isFinite(elapsed)||elapsed<=0||!seconds[s.phase])return s;
  const time=s.elapsed+Math.min(elapsed,60);
  if(time<seconds[s.phase])return {...s,elapsed:time};
  if(s.phase==='drop')return {...s,phase:'smoke',elapsed:0,rescued:s.rescued+1};
  if(s.phase==='smoke')return {...s,phase:s.rescued===stops.length?'reward':'travel',elapsed:0};
  if(s.phase==='travel')return {...s,round:s.round+1,phase:'collect',elapsed:0};
  return {...s,phase:'done',elapsed:0};
 }
 return Object.freeze({stops,initial,command,tick,seconds});
})();
