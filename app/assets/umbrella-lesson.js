'use strict';
const UmbrellaLesson=(()=>{
 const d=UmbrellaData,word=w=>({word:w.word,pinyin:w.pinyin,sound:w.cue});
 return Object.freeze({data:{
  id:d.id,han:d.han,sound:'umbrella-san',guide:'umbrella-guide',win:'umbrella-win',
  activity:'拖着雨伞，帮小猫飞向悬空岛',words:d.known.slice(0,3).map(word),readWords:d.read.map(word),
  sentence:d.known[3].word,knowSounds:d.known.map(r=>r.cue),
  quiz:d.quiz.map(r=>({prompt:r.prompt,sound:r.audio,choices:r.tiles.slice()})),strokes:d.strokes,strokeNames:d.strokeNames
 }});
})();
