'use strict';
const NanLesson=(()=>{
  const words=[['男','nán','han'],['男人','nán rén','man'],['男声','nán shēng','voice']]
    .map(([word,pinyin,cue])=>Object.freeze({word,pinyin,sound:'nan-'+cue}));
  const quiz=[['♫','nan-han','爸伞工男','bear'],['？声','nan-voice','中飞男伞','toy-car'],['？人','nan-man','男工中禾','yellow']]
    .map(([prompt,sound,choices,prize])=>Object.freeze({prompt,sound,choices:Object.freeze(choices.split('')),prize}));
  const maze=Object.freeze({
    // Original overhead floor plan; gate prompts are adapted because the recording cuts away.
    gates:Object.freeze([[156,228],[406,174],[746,336]].map(Object.freeze)),
    journey:Object.freeze([[155,163],[155,420],[377,420],[377,111],[474,111],[474,280],[646,280],[646,399],[796,399]].map(Object.freeze))
  });
  const strokes=[
    [[91,55],[92,73],[93,101],[94,128],[93,140]],
    [[95,61],[130,58],[175,55],[209,54],[220,66],[216,81],[209,108],[198,137]],
    [[98,94],[124,90],[148,89],[175,86],[194,87]],
    [[148,60],[147,79],[148,100],[150,124],[150,136]],
    [[96,130],[123,125],[154,122],[190,120],[200,120]],
    [[87,168],[122,164],[167,159],[205,155],[213,166],[207,194],[196,222],[181,251],[167,242]],
    [[149,146],[146,171],[137,201],[122,222],[99,239],[72,251]]
  ];
  return Object.freeze({data:{
    id:58,han:'男',sound:'nan-han',guide:'nan-guide',win:'nan-win',activity:'看准亮起来的男字，帮男孩运球投篮',
    words,readWords:words,sentence:'这个男生唱歌很好听。',
    knowSounds:['nan-han','nan-man','nan-voice','nan-sentence'],extraCues:['nan-retry','nan-maze'],quiz,maze,
    strokes,strokeNames:['竖','横折','横','竖','横','横折钩','撇']
  }});
})();
if(typeof module==='object')module.exports={NanLesson};
