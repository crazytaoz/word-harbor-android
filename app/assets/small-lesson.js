'use strict';
const SmallLesson=(()=>{
  const word=(word,pinyin,id)=>({word,pinyin,sound:'small-'+id});
  const x=word('小','xiǎo','xiao'),car=word('小车','xiǎo chē','car'),dog=word('小狗','xiǎo gǒu','dog');
  const data={id:44,han:'小',sound:x.sound,guide:'small-guide',win:'small-win',activity:'让小辣椒变小，钻过厨具',
    words:[x,car,dog],readWords:[x],sentence:'这个小辣椒可真辣呀！',knowSounds:[x.sound,car.sound,dog.sound,'small-sentence'],
    quiz:[['♫',x.sound,'小力六木'],['？狗',dog.sound,'七牙车小'],['？车',car.sound,'牙小力七']].map(([prompt,sound,choices])=>({prompt,sound,choices:choices.split('')})),
    strokes:[[[176,41],[175,88],[175,139],[177,197],[177,242],[173,263],[150,252]],
      [[109,139],[100,156],[86,175],[67,200]],[[234,137],[250,151],[269,168],[289,194]]],strokeNames:['竖钩','撇','点']};
  return {data};
})();
