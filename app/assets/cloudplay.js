/* Episode 2 verified content. Tap/drag count/timing approximate only unseen internals. */
const CloudLesson=(()=>{
 'use strict';
 const term=(word,pinyin,sound)=>Object.freeze({word,pinyin,sound});
 const base=term('云','yún','cloud-yun'),dark=term('乌云','wū yún','cloud-wuyun'),
  ladder=term('云梯','yún tī','cloud-yunti'),white=term('白云','bái yún','cloud-baiyun'),
  puff=term('云朵','yún duǒ','cloud-yunduo');
 const words=Object.freeze([base,dark,ladder]), readWords=Object.freeze([base,white,puff]);
 const quiz=Object.freeze([
  ['♫',base.sound,'云','风','水','月'], ['♫',base.sound,'水','云','田','雨'],
  ['？梯',ladder.sound,'田','雨','口','云'], ['乌？',dark.sound,'云','口','风','水']
 ].map(([prompt,sound,...choices])=>Object.freeze({prompt,sound,choices:Object.freeze(choices)})));
 const strokes=Object.freeze([
  [[107,92],[140,89],[175,83],[210,81],[233,79]],
  [[68,149],[112,145],[157,140],[203,135],[248,132],[286,133]],
  [[165,148],[153,174],[137,197],[118,220],[121,229],[158,223],[196,216],[233,209]],
  [[227,190],[245,208],[262,226],[271,249]]
 ].map(points=>Object.freeze(points.map(Object.freeze))));
 const strokeNames=Object.freeze(['横','横','撇折','点']);
 const data=Object.freeze({id:2,han:'云',sound:base.sound,guide:'cloud-guide',activity:'把「云」字形的云朵送进魔术帽',
  win:'cloud-win',words,readWords,sentence:'云朵飘在空中。',knowSounds:Object.freeze(words.map(w=>w.sound).concat('cloud-sentence')),quiz,strokes,strokeNames});
 return Object.freeze({data});
})();
