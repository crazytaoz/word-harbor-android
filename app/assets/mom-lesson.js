'use strict';
const MomLesson=(()=>{
 const d=MomData, word=r=>({word:r.word,pinyin:r.pinyin,sound:r.cue});
 return Object.freeze({data:{
  id:d.id,han:d.han,sound:'mom-ma',guide:'mom-guide',win:'mom-win',activity:'猜影子，帮四个孩子找到妈妈',
  words:d.known.slice(0,3).map(word),readWords:d.reading.map(word),sentence:d.known[3].word,
  knowSounds:d.known.map(r=>r.cue),quiz:d.quiz.map(r=>({prompt:r.prompt,sound:r.audio,choices:r.tiles.slice()})),
  strokes:d.strokes,strokeNames:d.strokeNames
 }});
})();
