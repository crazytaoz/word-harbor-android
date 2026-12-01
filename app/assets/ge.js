'use strict';
const GeLesson=(()=>{
  const w=(word,pinyin,id)=>({word,pinyin,sound:'ge-'+id});
  const ge=w('个','gè','ge'),half=w('半个','bàn gè','half'),whole=w('整个','zhěng gè','whole');
  return {data:{id:12,han:'个',sound:ge.sound,guide:'ge-guide',win:'ge-win',activity:'帮庄稼地装扮一个稻草人',
    words:[ge,half,whole],readWords:[ge,w('两个','liǎng gè','two'),w('多个','duō gè','many')],
    sentence:'这个稻草人守护着西瓜地。',knowSounds:[ge.sound,half.sound,whole.sound,'ge-sentence'],
    quiz:[['♫',ge.sound,'月个石田'],['♫',ge.sound,'月火田个'],['整？',whole.sound,'风个山田'],['半？',half.sound,'云山个风']]
      .map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')})),
    strokes:[[[172,50],[150,87],[126,125],[91,159],[58,184]],[[169,68],[198,101],[232,136],[278,163],[301,170]],[[175,145],[176,174],[176,212],[177,248],[178,272]]],strokeNames:['撇','捺','竖']
  }};
})();
