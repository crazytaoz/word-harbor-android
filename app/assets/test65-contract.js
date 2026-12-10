(function(root,factory){
 'use strict';
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./test65-listening-gate.js'));
 else root.Test65Core=factory(root.Test65ListeningGate);
})(typeof window==='undefined'?null:window,function(gateApi){
 'use strict';
const {createListeningGate}=gateApi;
const row=(choices,answer,key,sha256,review)=>Object.freeze({
 choices:Object.freeze(choices),answer,key,sha256,review
});
const rows=Object.freeze([
 row(['妈','厂','皮','伞'],2,'pi-han','88d94417273b373a05c31b5576ddf86593dabb9d2e294e7685bee3f13f9251ef','project-cue-reviewed'),
 row(['工','只','鱼','中'],1,'zhi-classifier','52703861f109fa87fed6f1e09817bad3260d9d37e801c84c990a7aff21c9c95f','project-cue-reviewed'),
 row(['只','皮','头','片'],3,'pian-han','e83d4e86c55a582e3797aeac678d240a361a71ce004a4334981db1194f3a91f0','authored-reviewed'),
 row(['只','片','头','多'],3,'duo-han','5165ad99e6a513cf41dd805cba61c73b548090bad51b5845d333ace76c78477f','authored-reviewed'),
 row(['皮','男','片','打'],3,'da-han','4502100e355b54c1e67902168c232a5d7c60265315ec002a7b81c641c394940e','authored-reviewed')
]);

const data=Object.freeze({
 id:'test-65',han:'测65',after:65,activity:'听音选字，点亮热狗车车窗',questions:rows
});
function validResult(value){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&value.total===rows.length&&
  Number.isInteger(value.last)&&Number.isInteger(value.best)&&value.last>=0&&value.best>=value.last&&value.best<=rows.length;
}
function createLedger(previous){
 const receipts=new WeakSet();
 let attempted=validResult(previous)?Object.freeze({last:previous.last,best:previous.best,total:rows.length}):null;
 function record(receipt){
  if(!receipt||!receipts.has(receipt))return null;
  receipts.delete(receipt);
  attempted=Object.freeze({last:receipt.correct,best:Math.max(attempted?attempted.best:0,receipt.correct),total:rows.length});
  return attempted;
 }
 function start(createTransport){
  if(typeof createTransport!=='function')return null;
  let index=0,correct=0,lastMatched=null,disposed=false,receipt=null,token=null,gate=null,muted=false;
  function next(){
   if(gate)gate.dispose();
   token=Object.freeze({});
   if(index===rows.length)return;
   const key=rows[index].key;
   gate=createListeningGate(signal=>createTransport(key,signal));
   gate.setMuted(muted);
  }
  next();
  return Object.freeze({
   // No answer, score or cue key in the row view before an accepted response.
   view:()=>disposed||index===rows.length?null:Object.freeze({number:index+1,token,
    choices:rows[index].choices,canChoose:gate.optionsEnabled(),status:gate.status()}),
   request:id=>{if(!disposed&&index<rows.length&&id===token)gate.requestPlayback();},
   mute:value=>{muted=value===true;if(!disposed&&index<rows.length)gate.setMuted(muted);},
   interrupt:()=>{if(!disposed&&index<rows.length)gate.stop();},
   select(id,choice){
    if(disposed||index>=rows.length||id!==token||!gate.optionsEnabled()||
       !Number.isInteger(choice)||choice<0||choice>=rows[index].choices.length)return false;
    lastMatched=choice===rows[index].answer;if(lastMatched)correct++;
    index++;next();
    if(index===rows.length){
     receipt=Object.freeze({correct,total:rows.length});
     receipts.add(receipt);
    }
    return true;
   },
   // This receipt is valid only for this mount, once and after five heard questions.
   matched:()=>disposed?null:lastMatched,
   receipt:()=>disposed?null:receipt,
   dispose:()=>{
    if(receipt)receipts.delete(receipt);
    receipt=null;disposed=true;gate.dispose();
   }
  });
 }
 return Object.freeze({describe:()=>attempted,record,start});
}

return Object.freeze({rows,data,validResult,createLedger});
});
