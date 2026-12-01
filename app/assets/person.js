'use strict';
const PersonLesson=(()=>{
  const w=(word,pinyin,id)=>({word,pinyin,sound:'person-'+id});
  const ren=w('人','rén','ren'),elder=w('老人','lǎo rén','elder'),giant=w('巨人','jù rén','giant');
  return {data:{id:11,han:'人',sound:ren.sound,guide:'person-guide',win:'person-win',activity:'轮流踩高跷，走到彩旗那里',
    words:[ren,elder,giant],readWords:[ren,w('古人','gǔ rén','ancient'),w('男人','nán rén','adult')],
    sentence:'巨人长得真高呀。',knowSounds:[ren.sound,elder.sound,giant.sound,'person-sentence'],
    quiz:[['♫',ren.sound,'人风火石'],['♫',ren.sound,'水田人月'],['巨？',giant.sound,'月云人山'],['老？',elder.sound,'水人雨月']]
      .map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')})),
    strokes:[[[176,50],[165,84],[149,124],[120,170],[89,208],[57,239]],[[153,121],[176,154],[202,185],[237,213],[268,232],[301,243]]],strokeNames:['撇','捺']
  }};
})();
