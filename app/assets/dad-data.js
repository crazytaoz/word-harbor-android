(function(root){
  'use strict';
  // This is the verified portion of the lesson; do not make a playable map entry
  // with a guessed read-along. Stable ID 50 remains the existing Fly lesson.
  const cast=[
    {id:'blue',label:'蓝色的巴蛇爸爸',skin:'#77cae4',hat:'#297dae',left:38,top:40,glasses:'round'},
    {id:'pink',label:'粉色的巴蛇爸爸',skin:'#f79eae',hat:'#be82ce',left:56,top:31},
    {id:'red',label:'红色的巴蛇爸爸',skin:'#ff8583',hat:'#df514c',left:68,top:53,glasses:'square'},
    {id:'green',label:'青绿色的巴蛇爸爸',skin:'#5bd6bf',hat:'#32a89d',left:55,top:69},
    {id:'orange',label:'橙黄色的巴蛇爸爸',skin:'#ffd267',hat:'#ec8654',left:81,top:67}
  ].map(Object.freeze);
  const trail=Object.freeze(['orange','green','pink','red','blue']);
  const initial=()=>({round:0,paired:[],phase:'choose'});
  function choose(state,id){
    if(state.phase!=='choose'||!cast.some(actor=>actor.id===id)||state.paired.includes(id))return state;
    if(trail[state.round]!==id)return {...state,miss:id};
    return {round:state.round,paired:state.paired.concat(id),phase:'reunion'};
  }
  function advance(state){
    if(state.phase!=='reunion')return state;
    const round=state.round+1;
    return {round,paired:state.paired,phase:round===trail.length?'done':'choose'};
  }
  const known=Object.freeze(['爸','爸爸','老爸','我爱我的老爸。']);
  const boat=Object.freeze([
    {prompt:'♫',audio:'dad-ba',tiles:['木','爸','画','七'],passenger:'red-hood'},
    {prompt:'老？',audio:'dad-laoba',tiles:['竹','小','爸','九'],passenger:'long-blue'},
    {prompt:'爸？',audio:'dad-baba',tiles:['禾','爸','十','画'],passenger:'orange-eye'}
  ].map(row=>Object.freeze({...row,tiles:Object.freeze(row.tiles)})));
  const strokes=Object.freeze([
    [[146,61],[121,79],[100,99],[84,121]],
    [[200,56],[224,67],[246,82],[260,96]],
    [[207,90],[173,117],[140,150],[109,178],[69,195]],
    [[139,127],[175,149],[214,170],[255,186],[297,200]],
    [[130,193],[163,186],[197,185],[213,190],[210,205],[203,225]],
    [[166,191],[165,205],[163,225]],
    [[128,230],[151,229],[175,228],[204,227]],
    [[126,198],[123,227],[123,250],[128,273],[147,287],[187,290],[229,286],[258,276],[264,246]]
  ].map(row=>Object.freeze(row.map(Object.freeze))));
  root.DadData=Object.freeze({id:51,han:'爸',cast:Object.freeze(cast),trail,initial,choose,advance,known,boat,strokes,
    strokeNames:Object.freeze(['撇','点','撇','捺','横折','竖','横','竖弯钩']),referenceReading:'intro-only'});
})(typeof module==='object'?module.exports:window);
