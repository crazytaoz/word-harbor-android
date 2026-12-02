(function(root){
  'use strict';
  const lanes=Object.freeze([.29,.46,.63]);
  const cast=Object.freeze([
    {shape:'tall',driver:'#b6c752',car:'#ecd971',helmet:'#b1d468'},
    {shape:'square',driver:'#a06c54',car:'#f2a16d',helmet:'#ea5f48'},
    {shape:'double',driver:'#e6a1cb',car:'#f3bfdf',helmet:'#cf4260'},
    {shape:'ears',driver:'#a994e6',car:'#ae9ce7',helmet:'#5bcba5'},
    {shape:'cone',driver:'#64c472',car:'#6fd283',helmet:'#f5ca45'},
    {shape:'wave',driver:'#54b3e8',car:'#6ac4ed',helmet:'#e89847'}
  ].map(Object.freeze));
  function judgeDrop(driverShape,helmetShape,lane,driverX){
    if(!Number.isInteger(lane)||lane<0||lane>=lanes.length||
       !cast.some(actor=>actor.shape===helmetShape)||!Number.isFinite(driverX))return 'invalid';
    if(Math.abs(lanes[lane]-driverX)>.075)return 'miss';
    return driverShape===helmetShape?'fit':'wrong-shape';
  }
  const known=Object.freeze(['头','摆头','头发','头盔能保护我们的头部。']);
  const reading=Object.freeze([
    {word:'头',pinyin:'tóu',cue:'head-tou',robot:'blue-square'},
    {word:'点头',pinyin:'diǎn tóu',cue:'head-nod',robot:'green-cone'},
    {word:'摇头',pinyin:'yáo tóu',cue:'head-shake',robot:'orange-round'}
  ].map(Object.freeze));
  const quiz=Object.freeze([
    {prompt:'♫',audio:'head-tou',tiles:['贝','头','禾','飞'],book:'red'},
    {prompt:'？发',audio:'head-hair',tiles:['爸','画','头','竹'],book:'blue'},
    {prompt:'摆？',audio:'head-sway',tiles:['十','头','小','飞'],book:'green'}
  ].map(q=>Object.freeze({...q,tiles:Object.freeze(q.tiles)})));
  const strokes=Object.freeze([
    [[124,80],[139,91],[151,103],[165,121]],
    [[104,125],[129,136],[149,151],[166,169]],
    [[61,190],[112,191],[174,191],[234,188],[292,182]],
    [[189,63],[185,117],[176,174],[149,224],[109,261],[70,284]],
    [[195,218],[218,234],[240,254],[262,282]]
  ].map(stroke=>Object.freeze(stroke.map(Object.freeze))));
  root.HeadData=Object.freeze({id:54,han:'头',lanes,cast,judgeDrop,known,reading,quiz,strokes,
    strokeNames:Object.freeze(['点','点','横','撇','捺'])});
})(typeof module==='object'?module.exports:window);
