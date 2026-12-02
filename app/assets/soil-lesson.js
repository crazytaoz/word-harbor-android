'use strict';
const SoilLesson=(()=>{
  const word=(word,pinyin,id)=>({word,pinyin,sound:'soil-'+id});
  const tu=word('土','tǔ','tu'),dig=word('挖土','wā tǔ','dig'),potato=word('土豆','tǔ dòu','potato');
  const data={id:28,han:'土',sound:tu.sound,guide:'soil-guide',win:'soil-win',activity:'开挖掘机，把路上的坑填平',
    words:[tu,dig,potato],readWords:[tu,dig,word('推土','tuī tǔ','push')],
    sentence:'挖土挖出个大土豆。',knowSounds:[tu.sound,dig.sound,potato.sound,'soil-sentence'],
    quiz:[['♫',tu.sound,'土虫三天'],['？豆',potato.sound,'土二一虫'],['挖？',dig.sound,'二土一大']].map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')})),
    strokes:[[[116,140],[147,140],[176,137],[209,131],[240,128]],[[173,65],[174,95],[174,144],[174,189],[174,226]],[[73,232],[126,229],[175,223],[227,217],[278,214]]],
    strokeNames:['短横','竖','长横']};
  return {data};
})();
