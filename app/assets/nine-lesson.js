'use strict';
const NineLesson=(()=>{
  const words=[['九','jiǔ','jiu'],['九个','jiǔ gè','count'],['九号','jiǔ hào','number']]
      .map(([word,pinyin,id])=>({word,pinyin,sound:'nine-'+id}));
  const data={id:43,han:'九',sound:'nine-jiu',guide:'nine-guide',win:'nine-win',activity:'旋转拼出赛车的两条路',
    words,readWords:words,sentence:NineData.words[3],knowSounds:words.map(w=>w.sound).concat('nine-sentence'),
    quiz:NineData.quiz.map((q,i)=>({prompt:q.prompt,sound:['nine-jiu','nine-number','nine-count'][i],choices:[...q.choices]})),
    strokes:NineData.strokes,strokeNames:['撇','横折弯钩']};
  return {data};
})();
