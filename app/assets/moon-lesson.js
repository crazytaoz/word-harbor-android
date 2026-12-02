'use strict';
const MoonLesson=(()=>{
  const words=[['月','yuè','yue'],['月光','yuè guāng','light'],['月亮','yuè liàng','bright']]
      .map(([word,pinyin,id])=>({word,pinyin,sound:'moon-'+id}));
  const readWords=words.concat({word:'月亮就像一条小船',pinyin:'yuè liàng jiù xiàng yì tiáo xiǎo chuán',sound:'moon-sentence'});
  const data={id:6,han:'月',sound:'moon-yue',guide:'moon-guide',win:'moon-win',activity:'沿太空轨道移动月亮',
    words,readWords,sentence:MoonRoute.know[3],knowSounds:readWords.map(w=>w.sound),
    quiz:MoonRoute.quiz.map((q,i)=>({prompt:q.prompt,sound:['moon-yue','moon-bright','moon-light'][i],choices:[...q.choices]})),
    strokes:MoonRoute.strokes,strokeNames:['撇','横折钩','横','横']};
  return {data};
})();
