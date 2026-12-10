(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./test65-listening-gate.js'));
 else root.Test70Core=factory(root.Test65ListeningGate);
})(typeof window==='undefined'?null:window,function(listening){
'use strict';
const {createListeningGate}=listening;
// Standalone assessment contract; no points, storage or map access.
const makeRow=(choices,answer,key,sha256,tone,source)=>Object.freeze({
 choices:Object.freeze(Array.from(choices)),answer,key,sha256,tone,source
});
const rows=Object.freeze([
 makeRow('多厂站男',2,'zhan-han','08590c65c40163f139c6ebfd7b768810b243b129da489b7e8733c81a87d303dd','zhàn','public from 2.3.7'),
 makeRow('男坐厂多',1,'zuo-han','3bfee019f4978f54204fd45d0a9b966c0cdc7858af5c50d5c54e58f064f57de7','zuò','public from 2.3.8'),
 makeRow('只多站开',3,'kai-han','9364bdbf3cc16adae9d8e69192f6a78351790f6e168e7732f25d4c2ba9831425','kāi','local staged'),
 makeRow('开坐关多',2,'guan-han','b9eb39a3b978ce0f15ec07879e5613b83bd9f7f08379b1b7b15ad2e4d2d28f90','guān','local staged'),
 makeRow('只关鸡开',2,'ji-han','60f458e8f466d1378ab7041238fcfc9933b085cf3d9f6362b513855d2abf92a1','jī','local selected; not mounted')
]);
const total=rows.length;
const id='test-70';
const attemptKey='wordharbor.assessment.'+id;
const data=Object.freeze({id,han:'测70',after:70,activity:'听音选字，完成五道书桌测验',questions:rows});
const validResult=value=>!!value&&typeof value==='object'&&!Array.isArray(value)&&
 value.total===total&&Number.isInteger(value.last)&&Number.isInteger(value.best)&&
 value.last>=0&&value.last<=value.best&&value.best<=total;
const freezeResult=value=>validResult(value)?Object.freeze({last:value.last,best:value.best,total}):null;

// Explicitly separate presentation of the reversible mark from the genuine last/best record.
const progressView=(submitted,marked)=>Object.freeze({real:freezeResult(submitted),marked:marked===true});
function ledger(prior,{readLatest,commit}={}){
 const receipts=new WeakSet();
 let result=freezeResult(prior),activeSession=null;
 function record(receipt){
  if(!receipt||!receipts.has(receipt))return null;
  const latest=typeof readLatest==='function'?freezeResult(readLatest()):null;
  const next=Object.freeze({last:receipt.correct,best:Math.max(result?result.best:0,latest?latest.best:0,receipt.correct),total});
  // A failed disk write keeps the valid receipt for an explicit retry; not a third score source.
  if(typeof commit==='function'){
   try{if(commit(next)!==true)return null;}catch(_){return null;}
  }
  receipts.delete(receipt);result=next;return result;
 }
 function start({transport,visible=()=>true}={}){
  if(typeof transport!=='function')return null;
  if(activeSession)activeSession.dispose();
  let cursor=0,correct=0,muted=false,dead=false,gate=null,token=null,permit=null,receipt=null,clipOwner=null;
  function next(){
   if(gate)gate.dispose();
   permit=null;token=Object.freeze({});
   if(cursor===total)return;
   const key=rows[cursor].key,rowOwner=token;
   gate=createListeningGate(notify=>{
    const lease=Object.freeze({});
    clipOwner=lease;
    let media;
    media=transport(key,e=>{
     if(clipOwner!==lease||rowOwner!==token||!e||e.isTrusted!==true)return;
     if(!visible()){permit=null;gate.stop();return;}
     if(!media||media.playbackRate!==1||e.type==='ratechange'){permit=null;notify('error');return;}
     if(['error','abort','emptied','pause','seeking','volumechange'].includes(e.type))permit=null;
     notify(e.type);
    });
    if(!media)return null;
    return {
     get muted(){return media.muted;},get volume(){return media.volume;},get seeking(){return media.seeking;},
     get paused(){return media.paused;},get ended(){return media.ended;},
     play:()=>media.play(),
     stop(){if(clipOwner===lease)clipOwner=null;media.stop();}
    };
   });
   gate.setMuted(muted);
  }
  const live=id=>!dead&&cursor<total&&id===token&&visible();
  const open=()=>!muted&&gate.optionsEnabled();
  next();
  const session=Object.freeze({
   view:()=>dead||cursor===total?null:Object.freeze({
    token,number:cursor+1,choices:rows[cursor].choices,canChoose:visible()&&open(),status:gate.status()
   }),
   request(id,trusted){
    if(!live(id)||trusted!==true||muted)return false;
    permit=null;gate.requestPlayback();return true;
   },
   beginAnswer(id,trusted){
    if(!live(id)||trusted!==true||!open())return null;
    // The UI must pass the actual DOWN receipt to UP after normal cancellation/hit checks.
    permit=Object.freeze({});
    return permit;
   },
   cancel(touch){
    if(permit&&touch===permit)permit=null;
   },
   choose(id,touch,choice,trusted){
    if(!live(id)||trusted!==true||!open()||!permit||touch!==permit||
     !Number.isInteger(choice)||choice<0||choice>=rows[cursor].choices.length)return false;
    permit=null;
    if(choice===rows[cursor].answer)correct++;
    cursor++;next();
    if(cursor===total){
     receipt=Object.freeze({correct,total});
     receipts.add(receipt);
    }
    return true;
   },
   mute(value){
    if(dead||cursor===total||muted===(value===true))return;
    permit=null;muted=value===true;gate.setMuted(muted);
   },
   interrupt(){
    if(dead||cursor===total)return;
    permit=null;gate.stop();
   },
   receipt:()=>dead?null:receipt,
   dispose:()=>{
    if(activeSession===session)activeSession=null;
    dead=true;permit=null;token=null;clipOwner=null;
    if(receipt)receipts.delete(receipt);
    receipt=null;if(gate)gate.dispose();
   }
  });
  activeSession=session;return session;
 }
 return Object.freeze({describe:()=>result,record,start});
}
return Object.freeze({id,data,attemptKey,rows,validResult,progressView,ledger});
});
