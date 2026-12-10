(function(root,factory){
 'use strict';
 if(typeof module==='object')module.exports=factory();else root.DaPracticeState=factory();
})(this,function(){
 'use strict';
 const questions=Object.freeze([
  {prompt:'找出「打」',slots:['片','皮','打','鱼'],hit:2,word:'打',robot:'红色举臂机器人'},
  {prompt:'？扫',slots:['打','鱼','工','多'],hit:0,word:'打扫',robot:'绿白方形机器人'},
  {prompt:'敲？',slots:['厂','打','中','男'],hit:1,word:'敲打',robot:'粉色圆机器人'}
 ].map(q=>Object.freeze(Object.assign(q,{slots:Object.freeze(q.slots)}))));
 function create(){
   let phase='quiz',index=0,robots=0;
   function choose(choice){
     if(phase!=='quiz'||!Number.isInteger(choice)||choice<0||choice>=questions[index].slots.length)return 'ignored';
     if(choice!==questions[index].hit)return 'wrong';
     robots++;phase='robot-reward';return 'correct';
   }
   function next(){
     if(phase!=='robot-reward')return false;
     if(index===questions.length-1)phase='robot-flight';
     else{index++;phase='quiz';}
     return true;
   }
   function finish(){
     if(phase!=='robot-flight')return false;
     phase='practice-done';return true;
   }
   const snapshot=()=>({phase,index,robots,question:questions[index]});
   return Object.freeze({choose,next,finish,snapshot});
 }
 return Object.freeze({create});
});
