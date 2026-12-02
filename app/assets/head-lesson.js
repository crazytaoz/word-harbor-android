'use strict';
const HeadLesson=(()=>{
 const words=[{word:'头',pinyin:'tóu',sound:'head-tou'},{word:'摆头',pinyin:'bǎi tóu',sound:'head-sway'},
  {word:'头发',pinyin:'tóu fa',sound:'head-hair'}];
 const readWords=HeadData.reading.map(row=>({word:row.word,pinyin:row.pinyin,sound:row.cue}));
 return {data:{id:54,han:'头',sound:'head-tou',guide:'head-guide',win:'head-win',
  activity:'看准时机，把合适的头盔投给赛车手',words,readWords,sentence:HeadData.known[3],
  knowSounds:words.map(x=>x.sound).concat('head-sentence'),
  quiz:HeadData.quiz.map(q=>({prompt:q.prompt,sound:q.audio,choices:q.tiles.slice()})),
  strokes:HeadData.strokes,strokeNames:HeadData.strokeNames}};
})();
