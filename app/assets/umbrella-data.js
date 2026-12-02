(function(root){
  'use strict';
  const freeze=Object.freeze;
  const known=freeze([
    {word:'伞',pinyin:'sǎn',cue:'umbrella-san'},
    {word:'打伞',pinyin:'dǎ sǎn',cue:'umbrella-open'},
    {word:'红伞',pinyin:'hóng sǎn',cue:'umbrella-red'},
    {word:'空中有好多雨伞。',cue:'umbrella-sentence'}
  ].map(freeze));
  const read=freeze([
    {word:'伞',pinyin:'sǎn',cue:'umbrella-san',friend:'yellow'},
    {word:'撑伞',pinyin:'chēng sǎn',cue:'umbrella-hold',friend:'blue',adapted:true},
    {word:'雨伞',pinyin:'yǔ sǎn',cue:'umbrella-rain',friend:'white',adapted:true}
  ].map(freeze));
  const quiz=freeze([
    {fruit:'peach',prompt:'♫',audio:'umbrella-san',tiles:['小','禾','伞','八']},
    {fruit:'pear',prompt:'撑？',audio:'umbrella-hold',tiles:['十','伞','禾','八']},
    {fruit:'persimmon',prompt:'雨？',audio:'umbrella-rain',tiles:['画','伞','十','八']}
  ].map(q=>freeze({...q,tiles:freeze(q.tiles)})));
  const strokes=freeze([
    [[171,48],[155,78],[131,108],[105,135],[72,164]],
    [[169,64],[203,94],[242,126],[281,141],[311,151]],
    [[127,142],[137,153],[145,169],[149,175]],
    [[212,135],[208,151],[200,166],[193,174]],
    [[83,202],[118,199],[161,194],[210,190],[263,189]],
    [[174,122],[175,158],[175,194],[174,237],[174,278]]
  ].map(s=>freeze(s.map(freeze))));
  const types=freeze(['pink','double','red','gold','rainbow']);
  const itinerary=freeze([
    {kind:'double',lane:.53,time:2000},
    {kind:'red',lane:.35,time:5100},
    {kind:'spark',lane:.50,time:7300},
    {kind:'rainbow',lane:.69,time:9200},
    {kind:'gold',lane:.79,time:12700},
    {kind:'spark',lane:.46,time:14500},
    {kind:'double',lane:.63,time:17400},
    {kind:'rainbow',lane:.36,time:19700}
  ].map(freeze));
  function outcome(kind,x,lane){
    if((!types.includes(kind)&&kind!=='spark')||!Number.isFinite(x)||!Number.isFinite(lane)||
       x<0||x>1||lane<0||lane>1)return 'invalid';
    if(Math.abs(x-lane)>.11)return 'miss';
    return kind==='spark'?'flicker':'change';
  }
  root.UmbrellaData=freeze({id:53,han:'伞',known,read,quiz,strokes,types,itinerary,outcome,
    strokeNames:freeze(['撇','捺','点','撇','横','竖'])});
})(typeof module==='object'?module.exports:window);
