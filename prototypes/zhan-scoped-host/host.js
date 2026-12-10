(()=>{
 'use strict';
 const host=document.getElementById('zhan-host'), start=document.getElementById('zhan-start'),
   exit=document.getElementById('zhan-exit'), done=document.getElementById('zhan-completed');
 let course=null,total=0;
 function close(){
  if(course)course.close();course=null;exit.hidden=true;start.hidden=false;
 }
 start.addEventListener('click',e=>{
  if(!e.isTrusted||course)return;
  done.textContent='';start.hidden=true;exit.hidden=false;
  course=ZhanCourseUi.mount(host,{assetRoot:"../../app/assets/audio/",onComplete:()=>{close();done.textContent='本次预览已完成（'+(++total)+'）';}});
 });
 exit.addEventListener('click',e=>{if(e.isTrusted)close();});
})();
