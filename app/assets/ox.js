/* EP29 original vector redrawing. The contest is a playful push with no injury. */
const OxArt=(()=>{
  'use strict';
  const {p,e,r,l,a,svg:old,rep,star,cloud}=TwoArt;
  const svg=(name,b)=>old('ox-'+name,b).replace('class="two-picture ','class="ox-picture ');
  function bull(n,flip=false,mood='rest'){
    const colors=['#dcb086','#cf875f','#da8a69','#eeb466','#f9eee1'];
    const lights=['#e9c294','#e7af8c','#eaa987','#f9d695','#fff8e6'];
    const dark=['#ae816d','#a66f62','#9e6f73','#c28e68','#83a8cb'];
    const col=colors[n],hi=lights[n],low=dark[n],outline='#716070';
    const horns=p('M-3-58q-17-12-15-45 23 17 42 34l7 12-14 10Z','#faebd4')+
      p('M43-59q31-14 38-44 7 31-15 49l-19 12Z','#faebd4')+
      l('M-14-101q8 25 20 38m72-37Q68-69 54-57','#d6bda4',3);
    const body=e(-21,1,74,49,col)+e(-32,11,62,37,hi)+
      l('M-78-4q-31-5-32-40','#a48978',7)+e(-111,-46,11,9,low)+
      l('M-58 28-63 62m42-32-17 33m62-35 13 31',low,14)+
      e(-63,62,16,9,low)+e(-38,61,15,9,low)+e(38,57,16,9,low)+
      (n===2?p('M-82-9q11-46 63-34l26 15-12 51-44 1-17-12Z','#dad7db')+
        l('M-69-26l15 37m3-45 16 50m3-49 12 42m7-38 7 34','#f4e4dc',5)+rep(6,i=>e(-54+i*9,13,2.3,3,'#aa9eac')):'')+
      (n===4?p('M-70-23q27-26 37 1 8 28-28 31Z','#83acd5')+e(-25,32,20,9,'#e6a2af')+
        e(-33,39,3,6,'#e4a4ac')+e(-18,39,3,6,'#e4a4ac')+p('M-18-39Q11-66 33-28L18-2 0-6Z','#8db0d5')+
        l('M18-13q3 14 18 28','#b67d85',8)+e(32,17,7,7,'#eac57a'):'');
    const face=e(43,-30,52,47,col)+e(46,-25,45,41,hi)+
      p('M29-62q11-19 34 3l-9 16-12-12-9 9Z',low)+
      e(19,-34,10,14,'#fff6df')+e(47,-35,11,14,'#fff6df')+
      (mood==='happy'?l('M13-32q7-8 13 0m15 0q7-8 14-1',outline,3.5):e(22,-32,5,7,outline)+e(50,-32,5,7,outline))+
      (mood==='push'?l('M9-48 23-44m16-3 16-3',outline,4):'')+
      e(64,-9,34,21,'#e0a9ac')+e(56,-12,4,6,'#a47383')+e(78,-12,4,6,'#a47383')+
      l('M57-2q7 9 18 1','#ab7586',3);
    return '<g transform="scale('+(flip?-1:1)+' 1)">'+body+horns+face+'</g>';
  }
  function lawn(){
    return r(0,0,1000,500,0,'#b2e3e9')+a(155,145,.87,cloud('#eef6ec'))+a(874,145,.9,cloud('#f2f9e8'))+
      p('M0 295q189-114 341-42 168 64 338-12 156-60 321 38v221H0Z','#a5cc8d')+
      p('M0 359q206-80 361-28 169 57 318-8 144-52 321 26v151H0Z','#b5ce83')+
      p('M0 427q147-83 428-49 221 28 572-24v146H0Z','#d1cf8d')+
      rep(9,i=>a(47+i*111,300+(i*53)%108,.6,p('M0-33-7-3-24-10-15 15 17 17 31-12 13-5Z',['#83b78c','#a4bd79','#cfbc72'][i%3])));
  }
  function dust(){return rep(8,i=>e(-48+i*14,(i%3)*-7,11,9,'#f3d69c'));}
  function intro(){
    return svg('intro',r(0,0,1000,500,0,'#c9b9dc')+e(529,386,263,38,'#a796c2')+
      a(500,200,1.05,'<g class="two-dog-peek">'+TwoArt.blueDog()+'</g>')+
      r(332,190,331,196,25,'#d6b98c')+r(321,189,329,185,23,'#f3dcaa')+r(339,206,293,152,18,'#fff0c1')+
      '<rect x="351" y="214" width="267" height="136" rx="13" fill="none" stroke="#cfb592" stroke-width="3" stroke-dasharray="8 6"/>'+
      l('M452 228q-3 21-34 47m29-21 90-8m-125 46 153-7m-81-58v104','#665564',9)+
      e(456,199,19,10,'#fff4da')+e(542,199,19,10,'#fff4da'));
  }
  function audience(i){
    const c=['#ba96c5','#8eb7db','#e1a381'][i],one=i===1;
    return '<g class="ox-audience">'+e(0,6,41,29,c)+l('M-32 4-47-12m78 17 18-15',c,8)+
      (one?e(0,-2,12,13,'#fff5e2')+e(1,-2,6,7,'#6b6582'):e(-10,-4,7,9,'#fff5e2')+e(13,-4,7,9,'#fff5e2')+
      e(-10,-4,3.2,5,'#6b6582')+e(12,-5,3.2,5,'#6b6582'))+
      l('M-9 12q12 7 21-2','#946f81',3)+'</g>';
  }
  function arena(){
    return r(0,0,1000,500,0,'#afe3ee')+a(160,108,.79,cloud('#f3f9ed'))+a(827,72,.8,cloud('#f4faef'))+
      p('M0 110 192 75 212 121H0Zm779 12 22-47 199 36v27Z','#c98578')+
      r(116,141,769,185,27,'#f2d99f')+
      rep(3,i=>a(233+i*265,255,1,p('M-102 65v-61a102 80 0 0 1 204 0v61Z','#c4a385')+
        p('M-78 66V12a78 63 0 0 1 156 0v54Z','#a88878')+r(-13,-122,26,190,7,'#f2d9a7'))) +
      r(101,143,799,33,12,'#efd19a')+r(92,132,818,13,6,'#fcdfa4')+
      rep(6,i=>a(153+i*137,125,.74,p('M-75 28v-36a75 44 0 0 1 150 0v36Z','#d4b38f')+
        p('M-67 26v-27a66 31 0 0 1 134 0v27Z','#ab8e83')+audience(i%3)))+
      p('M0 318h1000v182H0Z','#e8ac87')+p('M0 384q138-24 326-21 335 26 674-1v138H0Z','#eeb896')+
      p('M489 321h19l29 176h-38Z','#cf897c')+e(498,390,331,48,'#cf917b58');
  }
  function learn(){
    return svg('learn',arena()+
      '<g data-ox-left></g><g data-ox-right></g><g data-ox-dust></g><g data-ox-celebration></g><g data-ox-papers></g>');
  }
  function glyph(){
    return e(0,0,48,38,'#fff1b280')+l('M-17-24q-2 12-17 21m17-8 35-4m-54 20 62-3m-34-24v41','#fffbc3',5.5)+
      a(-43,-33,.55,star('#fff6b0'))+a(36,-32,.56,star('#fff6c3'));
  }
  function know(n){
    const cape=p('M-65-27q66-46 119-11l18 84q-63 0-127 22Z','#dc7d85')+l('M-68-32q66-49 125-11','#e9ab93',5);
    return svg('know',r(0,0,1000,500,0,'#badee8')+e(718,303,302,166,'#d1edf0')+
      e(733,391,226,41,'#a6c9d9')+(n>=2?a(597,261,1,'<g class="ox-cape">'+cape+'</g>'):'')+
      a(n===0?735:n===3?685:764,n===0?327:328,n===0?1.48:1.05,
      '<g class="'+(n===3?'ox-know-lunge':'')+'">'+bull(3,true,n===3?'push':'happy')+'</g>')+
      (n===3?TwoArt.confetti():''));
  }
  function dairyFarm(){
    const barn=a(776,290,1.04,p('M-126-53 4-132 103-60V50h-228Z','#f0dda0')+
      p('M-158-50 7-148 126-54 108-43 7-120-131-38Z','#d5a17c')+
      r(-19,-29,43,76,10,'#d8af86')+r(38,-30,29,29,6,'#a0b5b6')+
      r(108,-122,69,169,22,'#ece5b7')+e(141,-123,32,21,'#d5ac84')+
      l('M117 29 138-89m-1 89 18-91m-24 24h25m-28 20h24m-26 21h21m-25 20h24','#d69f78',5));
    return lawn()+barn+a(169,316,1.02,rep(6,i=>r(-77+i*28,-38,11,61,4,'#b8987b'))+
      r(-87,-23,177,11,5,'#d4b18a')+r(-89,4,181,9,4,'#d4b18a'));
  }
  function bucket(milk=false){
    return p('M-24-14h49l-7 46h-35Z','#dfbc81')+e(1,-14,25,10,'#edd5a2')+
      e(0,-13,19,6,milk?'#fff8df':'#c5ae87')+l('M-23-16q-7-40 23-40 30 0 27 39','#bb9f83',3);
  }
  function kid(action){
    return '<g class="'+(action?'ox-kid-step':'')+'">'+e(0,18,45,9,'#68946155')+
      r(-32,-78,66,79,25,'#ecc1bd')+l('M-25-57h51m-51 12h50m-50 12h50','#f4d9cf',6)+
      l('M-21-5-24 13m44-18 3 18','#bd968b',10)+e(-25,14,13,8,'#ca968d')+e(25,14,13,8,'#ca968d')+
      e(0,-111,43,39,'#f7c2a3')+e(-45,-134,18,10,'#e5bf80')+e(42,-135,18,10,'#e5bf80')+
      r(-39,-151,78,29,14,'#dfb879')+e(0,-135,64,13,'#f0cf90')+l('M-17-124q12 10 19-1m-3 0q11 11 21-1','#a67c72',4)+
      e(-12,-114,5,8,'#665c6c')+e(13,-114,5,8,'#665c6c')+e(-25,-104,7,4,'#e99698')+e(26,-104,8,4,'#e99698')+
      l('M-8-99q9 8 18-1','#b27b81',3)+'</g>';
  }
  function reading(i,done){
    const n=i+(done?1:0),cow=n>0?a(391,362,1.21,'<g class="'+(i===0&&done?'ox-cow-enter':'')+'">'+bull(4,false,n>=3?'happy':'rest')+'</g>'):'';
    const cart=a(776,407,1.07,r(-96,-61,163,54,9,'#c49b79')+l('M-91-49h155m-153 19h153m-56 18 53 39','#a78471',4)+
      e(-55,-4,22,22,'#997d77')+e(30,-4,22,22,'#997d77')+e(-56,-3,8,8,'#d9b184')+e(29,-3,8,8,'#d9b184')+
      a(-51,-69,.75,bucket(false))+(n===2?'':a(15,-68,.76,bucket(n===3),'data-ox-bucket="cart"')));
    return svg('read',dairyFarm()+cow+cart+
      a(n===2?509:678,401,1.05,kid(n===2))+
      (n===2?a(514,392,.94,bucket(false),'data-ox-bucket="cow"'):'' )+
      (done&&i===2?TwoArt.confetti():''));
  }
  function passenger(i){
    const c=['#d98994','#8bb9df','#e4a273','#75a883'][i];
    const shape=['M-25 12-27-32Q-20-58 8-52l30 21-18 11 8 29Z','M-16 12-22-46q3-29 23-29 22 0 22 26l-4 60Z',
     'M-33 12Q-38-45 0-51q36 0 37 57l-14 7-12-11-14 12-13-8Z','M-35-33-28-61-12-51 18-53 30-63 33-28v40h-65Z'][i];
    return p(shape,c)+(i!==3?e(0,-25,i===1?14:18,17,'#f4e1cd')+e(i===2?0:-6,-26,4,6,'#6d6073')+e(i===2?0:7,-26,4,6,'#6d6073'):'')+
      e(-13,12,11,6,c)+e(16,12,11,6,c)+l('M-19-12-33-5m53-9 17 0',c,7);
  }
  function dock(round,correct,departing){
    const n=correct?round+1:round, aboard=rep(n,i=>a(597+i*66,332,.68,
      '<g class="'+(correct&&i===round?'ox-board':'')+'" style="--ox-board-offset:'+((180+i*66)-(597+i*66))+'px">'+passenger(i)+'</g>','data-ox-aboard="'+i+'"'));
    const waiting=[0,1,2,3].filter(i=>i>=n).map(i=>a(190+i*75,373,.82,passenger(i),'data-ox-waiting="'+i+'"')).join('');
    const hull=p('M-313 7q-40-56-65-46 41-38 82 15h453q62-19 81-47 15 42-48 110-45 39-405 25-79-9-98-57Z','#ae856c')+
      p('M-318 2h505q-27 52-124 54h-286q-95-6-95-54Z','#d0aa85')+
      l('M-285 12h429m-417 16h400','#ba947c',6)+r(-76,-68,141,76,15,'#d5b58a')+
      p('M-45 2v-30a37 20 0 0 1 74 0V2Z','#ad8d77')+
      p('M-105-60q119-32 207 0L72-43-75-43Z','#b99378');
    const masts=l('M-187-9v-162M-4-10v-203m131 34v168','#a5867c',8)+
      l('M-188-160-8-202 126-167m-127-32-93 163m87-165 76 169','#c6a59a',3)+
      p('M0-220h51l-3 32-47-6Z','#f8e5b4')+e(23,-208,6,5,'#87ad8e')+
      (departing?p('M-179-158q78 5 70 99l-76-1ZM-1-185q99 12 88 116l-96-4Zm134 14q48 18 48 93h-55Z','#f7e7d8'):
        r(-201,-151,101,12,5,'#ecded4')+r(-13,-177,115,12,5,'#ecded4')+r(115,-154,78,11,5,'#ecded4'));
    return svg('dock',r(0,0,1000,500,0,'#f3cfbd')+a(160,150,.91,cloud('#fce7cb'))+a(850,111,.72,cloud('#f9dfcd'))+
      p('M0 255q258-53 521-10 278 20 479-19v231H0Z','#8bc5cc')+
      rep(11,i=>l(`M${i*97-40} ${287+(i*31)%72}q23-8 49 0`,'#b5dce0',3))+
      p('M0 337q237-16 449 14l110 62 441 15v72H0Z','#df9e8b')+l('M0 408h1000m-1000 37h1000','#c9867e',6)+
      a(88,279,.72,r(-57,-70,114,99,14,'#e1b190')+p('M-77-69 0-116l74 47Z','#c58775'))+
      l('M0 331q121 33 298 10','#ab7986',5)+rep(4,i=>r(32+i*101,309,10,63,4,'#a786a0'))+
      '<g class="'+(departing?'ox-ship-leave':'')+'">'+a(731,343,.92,masts+hull)+aboard+'</g>'+waiting);
  }
  return Object.freeze({p,e,r,l,a,svg,rep,star,cloud,bull,lawn,dust,intro,learn,glyph,know,reading,dock});
})();
