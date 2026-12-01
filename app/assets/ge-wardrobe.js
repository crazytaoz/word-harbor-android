/* State for the four-choice-category field wardrobe, independent of animation. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.GeWardrobe=factory();
})(typeof self==='object'?self:this,function(){
  'use strict';
  const categories=Object.freeze([
    Object.freeze({id:'coat',name:'衣服',choices:Object.freeze(['粉色腰带套装','蓝色外套','条纹袖蓝背带裤'])}),
    Object.freeze({id:'face',name:'脸',choices:Object.freeze(['短发笑脸','棕发笑脸','卷发红腮笑脸'])}),
    Object.freeze({id:'neck',name:'领饰',choices:Object.freeze(['红围巾','棕红领结','粉领巾'])}),
    Object.freeze({id:'hat',name:'帽子',choices:Object.freeze(['棕锥帽','金黄帽','蓝色宽檐帽'])})
  ]);
  const keys=categories.map(x=>x.id);
  const fresh=()=>({category:'coat',outfit:{coat:null,face:null,neck:null,hat:null},finished:false});
  const ready=state=>keys.every(key=>state.outfit[key]!==null);
  function open(state,id){
    if(state.finished||!keys.includes(id)||state.category===id)return state;
    return Object.assign({},state,{category:id});
  }
  function dress(state,value){
    if(state.finished||!Number.isInteger(value)||value<0||value>2)return state;
    const outfit=Object.assign({},state.outfit,{[state.category]:value});
    const from=keys.indexOf(state.category);
    let next=state.category;
    for(let i=1;i<keys.length;i++){
      const candidate=keys[(from+i)%keys.length];
      if(outfit[candidate]===null){next=candidate;break;}
    }
    return {category:next,outfit,finished:false};
  }
  function finish(state){
    return state.finished||!ready(state)?state:Object.assign({},state,{finished:true});
  }
  function readingCrowCount(index,completed){
    if(index<0||index>=3)return 0;
    return completed?[1,2,4][index]:[0,1,2][index];
  }
  return {categories,fresh,ready,open,dress,finish,readingCrowCount};
});
