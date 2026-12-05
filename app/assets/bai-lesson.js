'use strict';
const BaiLesson=(()=>{
  const words=[{word:'白',pinyin:'bái',sound:'bai-han'},
    {word:'白兔',pinyin:'bái tù',sound:'bai-rabbit'},
    {word:'白菜',pinyin:'bái cài',sound:'bai-cabbage'}];
  const model=window.BaiFinalModel, cues=['bai-han','bai-cabbage','bai-rabbit'];
  const data={id:60,han:'白',sound:'bai-han',guide:'bai-flight-guide',win:'bai-han',words,readWords:[words[0]],
    sentence:'小白兔抱了一棵大白菜。',knowSounds:['bai-han','bai-rabbit','bai-cabbage','bai-sentence'],
    activity:'拖动飞行舱收集十个飘来的白字',
    quiz:model.questions.map((q,i)=>({prompt:q.label,sound:cues[i],choices:q.options})),
    strokes:model.paths,strokeNames:model.names};
  const assessment={id:'test-60',han:'测60',after:60,activity:'听音选字，帮五位小伙伴坐缆车',
    questions:window.BaiAssessmentModel.questions.map(q=>({answer:q.han,audio:q.voice,tiles:q.tiles}))};
  function canMount(order,lessons,enabled){
    return enabled===true&&order.length===59&&order[58]===59&&lessons[59]&&lessons[59].han==='鱼'&&!lessons[60];
  }
  return Object.freeze({data,assessment,canMount});
})();
