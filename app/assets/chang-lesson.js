'use strict';
const ChangLesson=(()=>{
  const words=[['厂','chǎng','chang'],['工厂','gōng chǎng','factory'],['车厂','chē chǎng','vehicle-factory']]
    .map(([word,pinyin,cue])=>Object.freeze({word,pinyin,sound:'chang-'+cue}));
  const quiz=[['♫','chang-chang','飞厂中伞'],['工？','chang-factory','爸伞妈厂'],['车？','chang-vehicle-factory','画厂妈中']]
    .map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')}));
  return Object.freeze({data:{
    id:57,han:'厂',sound:'chang-chang',guide:'chang-guide',win:'chang-win',activity:'拖动货物，装满三辆卡车',
    words,readWords:words,sentence:'工厂生产了很多糖果。',
    knowSounds:['chang-chang','chang-factory','chang-vehicle-factory','chang-sentence'],
    extraCues:['chang-candy','chang-blocks'],quiz,
    strokes:[[[109,76],[140,74],[178,70],[220,66],[266,61]],[[112,77],[109,115],[103,156],[91,196],[70,225],[47,245]]],
    strokeNames:['横','撇']
  }});
})();
if(typeof module==='object')module.exports={ChangLesson};
