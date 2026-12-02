'use strict';
const MoonStation=(()=>{
 const {p,r,l,e,a,rep}=TwoArt;
 function reward(i){
   const face=r(-27,-23,54,31,9,'#30476d')+e(-11,-9,4,5,'#9bdef0')+
     e(11,-9,4,5,'#9bdef0')+l('M-6 2q6 6 12 0','#9bdef0',2);
   const thrust=p('M-23 32h10l-5 24-6-4m39-20h10l-8 22-4 3Z','#82f3ef');
   if(i===0)return l('M-32 19q-55-2-58-42M32 19q55-2 58-42','#7899ae',17)+
     l('M-71-9l-13-25m157 23 14-30','#fa5750',16)+p('M-38-31-26-59-11-34m29 0 16-25 8 25Z','#cedeeb')+
     r(-44,-36,88,81,9,'#ec594a')+p('M-47-21h96l-5 22-21-10-10 6-25-10-29 11Z','#ffd15d')+
     a(0,8,1,face)+r(-27,18,53,14,4,'#ffd262')+thrust;
   if(i===1)return l('M-15-41l-6-26m36 24 6-24','#acdf7b',6)+
     l('M-29 7q-25-1-36 24m91-25q25-1 35 25','#8baec1',10)+
     r(-39,-50,78,94,12,'#eef5df')+r(-13,10,26,34,2,'#90d98a')+face+thrust;
   return p('M1-36q-39-25-40-18-8 18 40 20 24-18 37-17 6 18-37 20Z','#e67eb1')+
     e(0,6,47,45,'#f5f3ed')+e(-42,14,13,22,'#dc83b1')+e(42,14,13,22,'#dc83b1')+
     r(-32,-26,64,43,14,'#dc82ab')+face+r(-23,17,46,16,6,'#ed8bb8')+thrust;
 }
 function render(round,right,depart){
   const bright=right&&!depart;
   const bay=r(77,2,264,392,44,'#4e73a6')+r(94,8,224,340,36,'#e9b955')+
    r(119,121,176,253,26,'#2c527d')+r(133,143,148,219,24,bright?'#313f66':'#f6d66e')+
    l('M137 241h140',bright?'#86bfd2':'#7497bc',8)+
    p('M148 389h145l107 110H210Z','#45709f')+p('M240 407h31l49 56-23 8-20-19-40 7 11-27Z','#fff2a1');
   const consoleBg=r(684,19,282,312,35,'#406fb1')+r(704,43,244,170,24,'#26678d')+
     rep(16,i=>l('M715 '+(56+i*9)+'h222','#387991',1.9))+
     '<text x="820" y="52" text-anchor="middle" fill="#ffdd84" font-size="17">帮帮空间站</text>'+
     p('M700 228h247l28 79H664Z','#365e90')+rep(5,i=>r(697+i*23,254,15,16,3,'#8bd6ef'))+
     l('M907 261l-8-30','#cba284',8)+e(898,226,11,11,'#eb8087')+
     (bright?a(775,128,.72,reward(round)):'');
   const count=round+Number(right);
   const robots=[[621,281],[489,343],[381,285]].slice(0,count).map(([x,y],i)=>a(x,y,.92,
     '<g class="'+(depart?'moon-lift-off':bright&&i===round?'moon-release':'moon-bob')+'" data-moon-robot="'+MoonRoute.quiz[i].reward+'">'+reward(i)+'</g>')).join('');
   return MoonArt.svg('moon-station',r(0,0,1000,562,0,'#2e4a77')+
     p('M0 315h1000v247H0Z','#507bb6')+l('M0 384l1000-44m-1000 114 1000-24','#78b8dc',6)+
     r(0,46,627,226,23,'#379ece')+a(482,224,.81,TwoArt.cloud('#b6e4ed'))+a(357,223,.61,TwoArt.cloud('#bfdfee'))+
     r(501,154,22,93,4,'#87c6db')+bay+consoleBg+robots);
 }
 return {render};
})();
