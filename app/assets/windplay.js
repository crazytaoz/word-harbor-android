/* EP7 as played in the reference; cue timing is local to this implementation. */
const WindLesson=(()=>{
  'use strict';
  const w=(word,pinyin,key)=>({word,pinyin,sound:'wind-'+key});
  const f=w('风','fēng','feng'), fan=w('风扇','fēng shàn','fan'),mill=w('风车','fēng chē','mill');
  const words=[f,fan,mill],readWords=[f,w('大风','dà fēng','gale'),w('风筝','fēng zhēng','kite')];
  const quiz=[['♫',f.sound,'风水云口'],['♫',f.sound,'风田雨山'],['？车',mill.sound,'水口月风'],['？扇',fan.sound,'山田风口']]
    .map(([prompt,sound,choices])=>({prompt,sound,choices:Array.from(choices)}));
  const strokes=[
    [[91,62],[97,87],[94,125],[88,164],[74,207],[56,239]],
    [[98,75],[135,67],[174,60],[208,59],[215,67],[210,103],[210,148],[220,190],[239,220],[265,244],[282,248],[285,220]],
    [[174,89],[168,117],[156,149],[138,180],[116,206],[107,218]],
    [[126,107],[144,128],[164,152],[182,177],[195,198]]
  ];
  return Object.freeze({data:{id:7,han:'风',sound:f.sound,guide:'wind-guide',win:'wind-win',activity:'拨动风扇，看看不同大小的风',words,readWords,quiz,strokes,strokeNames:['撇','横斜钩','撇','点'],sentence:'这里有好多风车啊。',knowSounds:words.map(x=>x.sound).concat('wind-sentence')}});
})();
