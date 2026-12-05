'use strict';
const GongLesson=(()=>{
  const words=[['工','gōng','gong'],['工人','gōng rén','worker'],['工具','gōng jù','tool']]
    .map(([word,pinyin,cue])=>Object.freeze({word,pinyin,sound:'gong-'+cue}));
  const quiz=[['♫','gong-gong','飞伞工头'],['？具','gong-tool','禾中飞工'],['？人','gong-worker','妈竹工贝']]
    .map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')}));
  return Object.freeze({data:{
    id:56,han:'工',sound:'gong-gong',guide:'gong-guide',win:'gong-win',activity:'拖动工具，擦墙、刷白、再上色',
    words,readWords:words,sentence:'工人用工具去工作。',
    knowSounds:['gong-gong','gong-worker','gong-tool','gong-sentence'],extraCues:['gong-primer','gong-color'],quiz,
    strokes:[[[109,89],[144,87],[182,84],[212,82],[247,79]],[[180,90],[178,128],[175,172],[174,218]],[[63,229],[122,225],[177,220],[235,216],[288,212]]],
    strokeNames:['短横','竖','长横']
  }});
})();
