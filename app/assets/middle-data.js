(function(root){
  'use strict';
  const roundMs=50000;
  const targetX=.73;
  const food=Object.freeze(['plain','orange','purple','green']);
  function judgeSkewer(item,x){
    if(!food.includes(item)||!Number.isFinite(x)||x<0||x>1)return 'invalid';
    if(Math.abs(x-targetX)>.06)return 'miss';
    return item==='green'?'not-toast':'toast';
  }
  const known=Object.freeze([
    {word:'中',pinyin:'zhōng',cue:'middle-zhong'},
    {word:'集中',pinyin:'jí zhōng',cue:'middle-gather'},
    {word:'中间',pinyin:'zhōng jiān',cue:'middle-between'},
    {word:'面包中间有果酱。',cue:'middle-sentence'}
  ].map(Object.freeze));
  const reading=Object.freeze([
    {word:'中',pinyin:'zhōng',cue:'middle-zhong',island:'camp'},
    {word:'中间',pinyin:'zhōng jiān',cue:'middle-between',island:'tea'},
    {word:'中心',pinyin:'zhōng xīn',cue:'middle-center',island:'treasure'}
  ].map(Object.freeze));
  const quiz=Object.freeze([
    {prompt:'♫',audio:'middle-zhong',tiles:['中','十','贝','爸'],robot:'red-arms'},
    {prompt:'？间',audio:'middle-between',tiles:['伞','妈','中','禾'],robot:'green-box'},
    {prompt:'集？',audio:'middle-gather',tiles:['飞','伞','中','十'],robot:'pink-bow'}
  ].map(q=>Object.freeze({...q,tiles:Object.freeze(q.tiles)})));
  const strokes=Object.freeze([
    [[99,111],[101,137],[106,163],[111,190],[117,216]],
    [[106,109],[151,102],[194,99],[231,93],[268,91],[259,122],[249,158],[238,194]],
    [[117,201],[144,200],[175,197],[206,194],[239,192]],
    [[177,48],[176,100],[174,153],[173,213],[173,265],[171,303]]
  ].map(stroke=>Object.freeze(stroke.map(Object.freeze))));
  root.MiddleData=Object.freeze({id:55,han:'中',roundMs,targetX,food,judgeSkewer,known,reading,quiz,strokes,
    strokeNames:Object.freeze(['竖','横折','横','竖'])});
})(typeof module==='object'?module.exports:window);
