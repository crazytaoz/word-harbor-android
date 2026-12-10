'use strict';
const PiLesson=(()=>{
  const id=61,testId='test-60',questionCount=5;
  const listeningCue='pi-han'; // Reuse for the first question of Test 65 after voice approval.
  const data=Object.freeze({id,han:'皮',activity:'拖动手电筒，找出披羊皮的狼',guide:'pi-lantern-guide',
    words:[],knowSounds:[],quiz:[],strokes:[],strokeNames:[]});
  function validTest60(value){
    if(!value||typeof value!=='object'||Array.isArray(value))return false;
    if(Object.prototype.hasOwnProperty.call(value,'total')&&value.total!==questionCount)return false;
    const best=value.best,last=value.last;
    return Number.isInteger(best)&&Number.isInteger(last)&&last>=0&&last<=best&&best<=questionCount;
  }
  function canMount(baiAvailable,lessons,enabled){
    return enabled===true&&baiAvailable===true&&!lessons[id];
  }
  function canOpen(available,readLesson,readAssessment,manualTest60){
    return available===true&&readLesson(59).done===true&&readLesson(60).done===true&&(manualTest60===true||validTest60(readAssessment(testId)));
  }
  return Object.freeze({data,id,listeningCue,validTest60,canMount,canOpen});
})();
