/* EP23 original vector redraws; shelf and moving layers have separate lifetimes. */
const OneArt=(()=>{
  'use strict';
  const r=(x,y,w,h,rx,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
  const e=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
  const line=(d,f,w=4)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const at=(x,y,s,b,a='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${a}>${b}</g>`;
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const frame=(n,b)=>`<svg class="one-picture one-${n}" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">${b}</svg>`;
  const glint=(x,y,s=1)=>at(x,y,s,p('M0-11 3-3 11 0 3 3 0 11-3 3-11 0-3-3Z','#ffef9f'));
  const flower=(color)=>list(5,i=>`<g transform="rotate(${72*i})">${e(0,8,5.5,7,color)}</g>`)+e(0,0,4.5,4.5,'#f7a859');
  const grid=[['leek','carrot','loaf','scallion','rod','paleCuke'],['eggplant','salami','corn','whiteRoot','bamboo','melon'],['pepper','celery','thinLoaf','fish','radish','cuke']];
  const labels=[['细青菜','胡萝卜','圆面包','细葱','浅棕短直棒','浅绿大黄瓜'],['紫茄子','香肠','玉米','白萝卜','短竹节','黄甜瓜'],['红辣椒','芹菜','面包条','小鱼','红萝卜','深绿黄花黄瓜']];
  const x=i=>326+78*i,y=j=>180+59*j;
  function prop(n){
    if(n==='rod'||n==='loadedRod'){
      const w=n==='rod'?51:158;
      return r(-w/2,-8,w,16,6,'#ad7958')+r(-w/2+4,-8,w-9,11,5,'#d9a86d')+line('M'+(7-w/2)+' -4h'+(w-18),'#ebbb80',2)+e(w/2-4,0,4,7,'#9e654a');
    }
    if(n==='eggplant')return p('M-26-3q10-11 23-8C9-11 12-16 26-12q17 4 8 17C25 20 8 13-4 10l-19-2Z','#703f8d')+line('M-9-4Q12-7 23-10','#b482c4',3)+p('M-17-11l-7 5-10-4 1 10 13 5 3 6 7-9-9-3 10-5Z','#70a56a');
    if(n==='cuke'||n==='paleCuke'){
      const dark=n==='cuke',w=dark?57:71;
      return r(-w/2,-10,w,20,9,dark?'#3d7958':'#87aa62')+line('M'+(5-w/2)+' -4h'+(w-13),dark?'#77a771':'#b4c379',3)+list(9,i=>e(7-w/2+i*(w-13)/9,2+i%3*2,1.25,1.2,dark?'#a7cb74':'#668c57'))+at(w/2-1,1,.49,flower('#ffe17a'));
    }
    if(n==='leek'||n==='scallion'||n==='celery'||n==='bamboo'){
      return p('M-31-5Q-19-16-8-5l40-1q6 5 0 12l-43-1-20 7 5-8-9-2 8-3Z',n==='scallion'?'#969f55':n==='bamboo'?'#64ae72':'#7cb853')+line('M-21-3H29m-27-5v14m17-12v11','#bfe17c',3);
    }
    if(n==='carrot'||n==='pepper'||n==='whiteRoot'||n==='radish')return p('M-30-6Q-10-14 17-10q13 4 5 13-6 6-22 5l-31-4 12-5Z',({carrot:'#ef8b49',pepper:'#e55b57',whiteRoot:'#f3e8c2',radish:'#c75a7b'})[n])+p('M22-2l12-7-5 9 6 4-13 2Z','#67a35c')+line('M2-7l3 7m8-8 2 6','#f7c597',2);
    if(n==='corn'||n==='melon')return e(0,0,26,10,n==='corn'?'#f4c453':'#e6c582')+p('M-29 5-8-11-12 2 27-1 18 8Z','#81b56e')+line('M-12-6h36','#ffe4a2',2);
    if(n==='fish')return p('M-32-10l14 8Q2-16 25-6l8 6-8 8Q4 16-19 2l-13 9 3-11Z','#9aa7d8')+e(22,-1,2,2,'#635d70');
    return r(-28,-11,56,22,10,n==='salami'?'#bf6473':n==='thinLoaf'?'#c88f63':'#e6ad6a')+line('M-16 2l6-8m4 12 6-11m4 11 6-11m5 11 6-10','#fff0b0',2.4);
  }
  function shop(){
    const shelf=at(300,123,1,r(-21,0,505,219,15,'#5688b3')+r(-13,8,487,195,9,'#b8d7e1')+list(3,i=>r(-15,70+i*59,491,15,4,'#70acce')+r(-15,70+i*59,491,5,2,'#96c7df')));
    const goods=grid.map((row,j)=>row.map((n,i)=>at(x(i),y(j),1,prop(n),`data-stock="${j*6+i}"`)).join('')).join('');
    const left=at(127,267,1,r(-67,-76,134,155,14,'#79b8c7')+r(-59,-67,118,106,10,'#afe4e1')+r(-48,-57,16,87,7,'#d1f3eb')+list(6,i=>e(-35+i%3*34,23-Math.floor(i/3)*25,12,13,['#f58783','#e8bf67','#93bf72'][i%3]))+r(-55,45,110,23,6,'#588faa')+e(-20,-104,22,19,'#f9eee6')+line('M-27-104l11-13 2 15','#79ad71',2)+e(-28,-101,5,5,'#e97379')+e(-14,-101,5,5,'#e97379'));
    const right=at(867,306,1,r(-67,-12,134,57,14,'#eac16e')+r(-62,-19,122,29,10,'#fcf2cf')+p('M-43-27h85l-8-39h-65Z','#edb65f')+r(-27,-58,53,22,3,'#acd4c5')+r(-18,-51,19,7,2,'#729d96'));
    return frame('shop',r(0,0,1000,500,0,'#f8dfaa')+r(0,65,1000,292,0,'#fae3c1')+list(16,i=>r(i*64,-8,76,78,18,i%2?'#fff7df':'#efae74'))+
      r(0,349,1000,151,0,'#f8eab7')+list(15,i=>line(`M${i*78-46} 353 ${500+(i*78-546)*1.65} 500`,'#e7ce99',2))+list(4,i=>line(`M0 ${358+i*i*15}h1000`,'#e7ce99',2))+shelf+goods+left+right+
      '<g data-one-customer></g><g data-one-floating></g><g data-one-confetti visibility="hidden">'+
      list(28,j=>at(55+j*33,136+(j*109)%251,.73, r(-5,-7,9,17,2,['#f294a2','#faca5e','#79c7b3','#9eb9e3'][j%4]), 'class="one-confetti" style="animation-delay:'+((j%8)*.065)+'s"'))+'</g>');
  }
  function animal(n){
    const colors=['#896cbd','#e79752','#57ad9a'],c=colors[n];
    const fabric=n===1?list(6,i=>e(-16+i%3*16,4+Math.floor(i/3)*17,4,4,'#ffe5a5')):n===2?list(5,i=>r(-19+i*9,-4,3,37,1,'#a6e0c4')):line('M-18 6h37m-38 11h38','#ad92d6',2);
    return e(2,52,44,9,'#a58a61')+e(-18,42,21,12,c)+e(22,42,21,12,c)+r(-24,-19,48,54,12,c)+fabric+
      e(-24,-73,12,29,'#f3bd5e')+e(15,-75,12,28,'#f3bd5e')+e(-28,-77,6,17,'#ffe0a0')+e(15,-80,5,17,'#ffe0a0')+
      e(0,-43,41,30,'#f6cb71')+e(13,-48,7,10,'#493b51')+e(32,-32,7,6,'#ec977b')+e(33,-42,7,4,'#af6b5a')+
      line('M7-27q12 9 22-2','#975f58',3)+line('M15-10 39 4 64-8',c,11)+e(67,-8,10,8,'#fff9e7');
  }
  function cart(){
    return line('M-20-9-5 24h103','#4e98b7',8)+r(1,15,111,12,4,'#68b2d4')+e(18,32,9,9,'#4c617e')+e(98,32,9,9,'#4c617e')+e(18,32,4,4,'#a1d4df')+e(98,32,4,4,'#a1d4df');
  }
  function customer(round,bubble,loaded){
    const req=['rod','cuke','eggplant'][round];
    return at(0,0,1,animal(round), 'class="one-shopper"')+at(84,6,1,cart()+(loaded?at(64,7,1,prop(round===0?'loadedRod':req),'data-cart-item'):''))+
      (bubble?at(104,-57,1,e(-44,13,8,7,'#fffcf2')+e(-30,7,9,8,'#fffcf2')+r(-20,-33,113,52,24,'#fffcf2')+at(36,-8,1.22,prop(req))):'');
  }
  function recognize(n){
    const note=r(602,109,246,120,22,'#73acd9')+r(612,120,226,94,19,'#9bc8e8')+list(5,i=>at(639+40*i,151+(i%2)*31,.66,flower('#f4edce')));
    const pencil=at(717,315,1,p('M-120 0-91-13h190a10 13 0 010 26H-91Z','#ad93d7')+p('M-120 0-91-13v26Z','#f6dcb0')+p('M-120 0-111-4v8Z','#695777')+line('M-74-7H86','#e6d5ec',3));
    const bamboo=at(713,248,1,r(-145,-20,290,40,17,'#5ebc96')+r(-137,-15,272,17,8,'#9fdb9f')+list(5,i=>line(`M${-97+i*49} -22v44`,'#4aa485',6)));
    const sweet=(s=1)=>at(0,0,s,line('M-132 0h268','#bb8e69',7)+list(5,i=>at(-99+42*i,0,1,e(0,0,20,22,'#ca526b')+e(-2,-4,17,17,'#eb636d')+e(-6,-8,6,4,'#ffc0b6'),`class="one-berry" style="animation-delay:${i*.09}s"`)));
    const purple=at(737,288,1,p('M-78-74-75-139-36-108 38-108 72-142 82-58Z','#bf83c7')+e(0,0,96,101,'#a06ab9')+e(-29,-44,26,34,'#fff4f4')+e(36,-41,25,32,'#fff4f4')+e(-19,-42,13,20,'#654575')+e(44,-41,12,20,'#654575')+e(32,4,20,13,'#795087')+e(-51,3,13,8,'#ef98b8')+at(-17,42,.61,sweet())+e(60,45,19,13,'#c18ad0'));
    return frame('know',r(0,0,1000,500,0,'#efbdd4')+e(725,263,299,239,'#f9cde1')+e(715,382,241,63,'#e7a9c4')+
      (n===0?note:n===1?at(0,0,1,note+e(678,224,12,18,'#554a73')+e(766,224,12,18,'#554a73')+e(652,250,15,8,'#ef9eb5')+e(793,250,15,8,'#ef9eb5')+line('M706 246q15 17 32 0','#654c76',6)+pencil+line('M608 345q114 1 226-7','#f2bf65',10),'class="one-reveal"')+at(472,229,.53,bamboo):n===2?at(0,-44,1,bamboo)+at(746,357,.64,sweet()):n===3?at(719,261,1,sweet()):purple));
  }
  function prize(i){
    if(i===0)return at(0,0,1,r(-65,-22,130,44,21,'#dc985c')+r(-62,-22,124,35,17,'#f1b671')+line('M-40 5l15-16m9 19 15-19m9 20 15-19m8 18 13-14','#ffe5a4',4));
    if(i===1)return e(10,3,43,40,'#8dc6e5')+e(9,-32,9,9,'#e97882')+e(4,-8,5,7,'#535572')+p('M-13 1-83 1l-29 16h88Z','#9ed386')+line('M-66 4l-14 12m36-12-14 10m-47-5-12 8','#f8db72',5);
    return r(-79,-18,157,43,14,'#b3a3db')+r(-78,-18,156,31,12,'#fcf0f4')+r(-69,-11,113,16,4,'#81c6df')+e(-58,22,8,8,'#666782')+e(-28,22,8,8,'#666782')+e(24,22,8,8,'#666782')+e(56,22,8,8,'#666782')+line('M-79 12h149','#ec9ebf',4);
  }
  function bear(){return e(-48,-104,22,22,'#b47b5c')+e(46,-104,22,22,'#b47b5c')+e(0,-21,55,65,'#c98f63')+e(0,-64,61,54,'#cf9469')+e(0,-43,32,22,'#f0bf8c')+e(-25,-71,8,10,'#614d51')+e(25,-71,8,10,'#614d51')+e(0,-49,10,7,'#765858')+line('M-11-32q10 9 24 0','#876159',3)+e(-39,26,23,17,'#e3a876')+e(39,26,23,17,'#e3a876');}
  function factory(i,won){
    const colors=[['#e76c8e','#f4b7c2','#ffdc7c'],['#5aab9d','#8ccac7','#c3e7b6'],['#907ab6','#aca7dd','#dadef7']][i];
    const gift=r(-87,-28,174,68,9,colors[0])+r(-86,-23,170,19,8,colors[1])+list(6,j=>line(`M${-78+j*27} -9l20 18-21 20`,colors[2],7))+
      (won?at(-12,-49,1,r(-80,-18,160,21,7,colors[1]),'class="one-gift-lid"'):r(-94,-40,188,27,7,colors[1])+r(-11,-42,22,80,5,colors[2]));
    const bunny=at(853,316,1,line('M-33 38q75 10 69-8-2-11-70-2 62-14 70-25 8-8-72-1','#57acaa',11)+
      '<g class="one-bunny">'+e(-25,-81,16,45,'#f9eff0')+e(21,-92,16,49,'#f9eff0')+e(-23,-84,7,30,'#efa9bf')+e(23,-94,7,31,'#efa9bf')+e(0,-44,57,52,'#f8edee')+e(-20,-51,8,10,'#704f6b')+e(23,-51,8,10,'#704f6b')+e(3,-37,10,6,'#e88da4')+line('M-6-21q8 8 20 0','#a87189',3)+'</g>');
    return frame('factory',r(0,0,1000,500,0,'#f0a86c')+list(18,j=>r(j*63,0,31,400,0,'#f8b97a'))+r(0,357,1000,143,0,'#c7a6a2')+r(-10,370,1020,65,18,'#837589')+
      list(22,j=>p(`M${j*53-50} 432l40-60h25l-40 60Z`,'#a897ac'))+line('M0 435h1000','#715f7d',8)+
      list(6,j=>p(`M${169+j*128} 399h24v-8l18 13-18 13v-8h-24Z`,'#f6d773'))+
      at(134,316,1.18,bear(),'class="one-factory-bear"')+line('M258 332 280 249 313 226','#7193bd',13)+e(281,248,11,11,'#f2b66e')+
      line('M399 0v107m207-107v105','#927287',8)+r(376,103,253,25,9,'#cf687d')+
      '<g class="one-sparks">'+glint(408,143)+glint(601,145)+glint(505,145,.65)+'</g>'+bunny+r(794,354,120,24,7,'#efce75')+
      at(502,341,1,gift)+ (won?at(505,257,1,glint(-100,5)+glint(87,-31)+glint(70,32,.7)+prize(i),'class="one-box-prize"'):''));
  }
  function writing(){
    return frame('writing',r(0,0,1000,500,0,'#f3b1ac')+e(691,332,336,174,'#f6c8b6')+
      p('M0 401q177-91 319-19 96 57 206 17 256-71 475 26v75H0Z','#eca4ad')+
      p('M0 466q107-104 256-9 106 52 224 17 311-99 520-21v47H0Z','#e792a4')+
      e(905,441,164,44,'#bbd8a9')+e(161,435,133,44,'#9cbed9')+
      line('M70 439q30-80 0-120m22 82 32-44m-38 30-40-26','#c87898',7)+
      e(119,355,16,11,'#d587a4')+e(45,357,18,11,'#d587a4')+e(63,320,12,18,'#d587a4')+
      line('M921 425q-17-73 11-105m-17 64-36-26m41 9 33-32','#c87898',7)+
      e(931,321,12,19,'#d989a3')+e(878,356,18,11,'#d989a3')+e(955,335,18,10,'#d989a3'));
  }
  function reward(i){
    if(i===1||i===2)return at(50,68,.52,bear());
    if(i===3)return at(50,54,.57,p('M-73 10 -56-25-25-5H26q25 6 27 28H-33Z','#82b9db')+r(-34,-20,61,30,14,'#68a4ca')+r(-6,-17,30,21,6,'#d6eef5')+line('M4-19v-27m-41 0h81M-22 28v9H36V24','#636e9a',5));
    return at(50,48,.65,r(-44,-48,88,44,9,'#f4d371')+e(-16,-27,6,7,'#7b5a8a')+e(16,-27,6,7,'#7b5a8a')+r(-34,-2,68,44,9,'#9b79ba')+line('M-32 10l-24 19m87-19 20 19m-68 11v16m32-16v16','#8c74aa',10));
  }
  return Object.freeze({grid,labels,x,y,prop,shop,customer,recognize,factory,reward,writing,at});
})();
