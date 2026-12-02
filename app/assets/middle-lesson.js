'use strict';
const MiddleLesson=(()=>{
 const words=MiddleData.known.slice(0,3).map(row=>({word:row.word,pinyin:row.pinyin,sound:row.cue}));
 const readWords=MiddleData.reading.map(row=>({word:row.word,pinyin:row.pinyin,sound:row.cue}));
 return Object.freeze({data:{
  id:55,han:'中',sound:'middle-zhong',guide:'middle-guide',win:'middle-win',
  activity:'点木签，穿过吐司正中间',words,readWords,sentence:MiddleData.known[3].word,
  knowSounds:MiddleData.known.map(row=>row.cue),
  quiz:MiddleData.quiz.map(q=>({prompt:q.prompt,sound:q.audio,choices:q.tiles.slice()})),
  strokes:MiddleData.strokes,strokeNames:MiddleData.strokeNames
 }});
})();
