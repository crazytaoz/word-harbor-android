'use strict';
const DadLesson=(()=>{
 const words=Object.freeze([
  {word:'爸',pinyin:'bà',sound:'dad-ba'},
  {word:'爸爸',pinyin:'bà ba',sound:'dad-baba'},
  {word:'老爸',pinyin:'lǎo bà',sound:'dad-laoba'}
 ].map(Object.freeze));
 return {data:{id:51,han:'爸',sound:'dad-ba',guide:'dad-guide',win:'dad-win',activity:'帮五条小巴蛇按颜色找爸爸',
  words,readWords:words,sentence:DadData.known[3],knowSounds:words.map(x=>x.sound).concat('dad-sentence'),
  quiz:DadData.boat.map(q=>({prompt:q.prompt,sound:q.audio,choices:q.tiles.slice()})),
  strokes:DadData.strokes,strokeNames:DadData.strokeNames}};
})();
