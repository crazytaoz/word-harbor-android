(function(root){
  'use strict';
  const freeze=Object.freeze;
  const known=freeze([
    {word:'妈',pinyin:'mā',cue:'mom-ma'},
    {word:'妈妈',pinyin:'mā ma',cue:'mom-mama'},
    {word:'姨妈',pinyin:'yí mā',cue:'mom-aunt'},
    {word:'我爱我的妈妈！',cue:'mom-sentence'}
  ].map(freeze));
  const families=freeze([
    {child:'girl',mother:'human',slot:2},
    {child:'rabbit',mother:'rabbit',slot:0},
    {child:'cat',mother:'cat',slot:3},
    {child:'squirrel',mother:'squirrel',slot:1}
  ].map(freeze));
  function pickCurtain(round,slot){
    if(!Number.isInteger(round)||round<0||round>=families.length||
       !Number.isInteger(slot)||slot<0||slot>=4)return 'invalid';
    return families[round].slot===slot?'match':'try-again';
  }
  const reading=freeze([
    {word:'妈',pinyin:'mā',cue:'mom-ma',pose:'back'},
    {word:'妈妈',pinyin:'mā ma',cue:'mom-mama',pose:'front'}
  ].map(freeze));
  const quiz=freeze([
    {fruit:'apple',prompt:'♫',audio:'mom-ma',tiles:['八','禾','小','妈']},
    {fruit:'peach',prompt:'♫',audio:'mom-ma',tiles:['画','木','妈','贝']},
    {fruit:'pear',prompt:'姨？',audio:'mom-aunt',tiles:['爸','妈','十','九']},
    {fruit:'persimmon',prompt:'妈？',audio:'mom-mama',tiles:['妈','竹','贝','画']}
  ].map(q=>freeze({fruit:q.fruit,prompt:q.prompt,audio:q.audio,tiles:freeze(q.tiles)})));
  const strokes=freeze([
    [[104,61],[113,82],[105,123],[91,167],[92,217],[122,241],[167,269]],
    [[140,137],[136,157],[118,202],[91,245],[47,285]],
    [[39,183],[69,177],[105,168],[146,154]],
    [[178,80],[211,71],[247,62],[270,76],[259,112],[249,148]],
    [[211,107],[205,141],[200,190],[242,181],[292,169],[299,180],[292,221],[282,267],[268,291],[249,278]],
    [[185,234],[207,229],[235,224],[260,221]]
  ].map(s=>freeze(s.map(freeze))));
  root.MomData=freeze({id:52,han:'妈',known,families,pickCurtain,reading,quiz,strokes,
    strokeNames:freeze(['撇点','撇','横','横折','竖折折钩','横'])});
})(typeof module==='object'?module.exports:window);
