'use strict';
/* Trial only: trained adult fixtures are not a child or Android validation. */
const syllables=Object.freeze(Object.assign(Object.create(null),{
  '目':'mu4', '木':'mu4', '手':'shou3', '目光':'mu4 guang1', '木光':'mu4 guang1'
}));
const supported=Object.freeze(['目','手','目光']);
function verdict(target,transcript,{captured=0,hasSpeech=false,mayContainDemo=true}={}){
 if(!supported.includes(target))return 'unavailable';
 if(!hasSpeech||mayContainDemo||!Number.isFinite(captured)||captured<.20||captured>4.2||typeof transcript!=='string')
   return 'retry';
 const text=transcript.trim().replace(/[。？！!?]+$/u,'');
 if(!Object.prototype.hasOwnProperty.call(syllables,text))return 'retry';
 return syllables[target]===syllables[text]?'match':'different';
}
module.exports=Object.freeze({supported,verdict});
