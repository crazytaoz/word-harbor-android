'use strict';
const YuLesson=(()=>{
  const words=[['鱼','yú','han'],['鱼竿','yú gān','rod'],['钓鱼','diào yú','fish']]
    .map(([word,pinyin,cue])=>Object.freeze({word,pinyin,sound:'yu-'+cue}));
  const quiz=[['♫','yu-han','画爸厂鱼','logs'],['钓？','yu-fish','伞鱼中头','giraffe'],['？竿','yu-rod','伞厂鱼画','windmill']]
    .map(([prompt,sound,choices,prize],i)=>Object.freeze({prompt,sound,choices:Object.freeze(choices.split('')),prize,track:i+1}));
  const strokes=[
    [[135,45],[116,72],[94,93],[74,107]],
    [[123,66],[156,64],[190,64],[168,85],[149,104]],
    [[91,112],[90,135],[91,164],[93,192]],
    [[93,113],[132,109],[178,107],[212,110],[210,139],[207,166],[203,189]],
    [[94,151],[126,147],[159,145],[187,145],[208,146]],
    [[153,111],[153,131],[152,157],[151,188]],
    [[94,192],[126,188],[157,186],[183,186],[205,186]],
    [[58,229],[97,224],[137,221],[177,220],[217,220],[246,222]]
  ];
  return Object.freeze({data:{
    id:59,han:'鱼',sound:'yu-han',guide:'yu-guide',win:'yu-win',activity:'拖着小鱼往左上瞄准，松手跃过龙门',
    words,readWords:words,sentence:'小猫喜欢钓鱼。',
    knowSounds:['yu-han','yu-rod','yu-fish','yu-sentence'],
    extraCues:['yu-know','yu-train'],quiz,strokes,
    strokeNames:['撇','横撇','竖','横折','横','竖','横','横']
  }});
})();
if(typeof module==='object')module.exports={YuLesson};
