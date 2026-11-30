/* Redrawn offline art for EP2, not frames from the reference video. */
const CloudArt=(()=>{
 'use strict';
 const {p,r,e,a,l,rep}=TwoArt;
 const wrap=(s,key='')=>'<svg class="cloud-art '+key+'" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
 const lg=(id,c,d)=>'<linearGradient id="cloud-'+id+'" x2="0" y2="100%"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient>';
 const rg=(id,c,d)=>'<radialGradient id="cloud-'+id+'" cx="38%" cy="28%" r="74%"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></radialGradient>';
 const u=x=>'url(#cloud-'+x+')';
 const defs='<defs>'+lg('sky','#61c5fb','#c9edfd')+lg('walls','#92d5e0','#c8f2f3')+lg('desert','#ffad64','#ffd18a')+
  rg('cotton','#fff','#cce6fa')+rg('gray','#c6bdcf','#8e91ae')+rg('violet','#af7be2','#6a4aaa')+rg('gold','#fff6a2','#f1ae3c')+
  rg('orange','#ffbe5e','#f18535')+rg('mint','#baf288','#50af86')+rg('red','#ffbeab','#e2857e')+'</defs>';
 const star=(s='#ffe07d')=>p('M0-15 4-5 16-5 7 3 10 14 0 7-10 14-7 3-16-5-4-5Z',s);
 const moon=()=>p('M11-11q-15 8-3 17 4 2 9 2-8 12-20 7-11-6-8-16 4-11 22-10Z','#ffde79');
 const eyes=(x,y,n=1)=>a(x,y,n,e(-12,0,9,12,'#fff7e2')+e(13,0,9,12,'#fff7e2')+
   e(-10,1,6,9,'#3b303e')+e(11,1,6,9,'#3b303e')+e(-12,-3,2,2,'#fff')+e(10,-3,2,2,'#fff'));
 const puff=(paint=u('cotton'))=>p('M-108 24q-16-22 8-36 19-9 31-4 0-28 25-35 22-5 42 13 14-28 39-25 34 3 42 35 27-9 32 13 35 6 24 33-5 17-44 17h-162q-29 1-37-11Z',paint);
 function stars(n){
   return rep(n,i=>a(28+i*94,100+(i%3)*137,[.6,1.05,.8][i%3],star(['#fff1c8','#f4bd9f','#e3b2cd'][i%3])));
 }
 function hat(){
  return e(0,39,89,16,'#7f60aa52')+
   p('M-62-32q0-61 27-92 14-19 41-36 7 54 46 109l21 49H-71Z',u('violet'))+
   a(-29,-77,.8,star())+a(2,-95,.95,moon())+a(30,-41,.67,star())+
   e(0,0,90,28,u('violet'))+e(0,-2,61,17,'#483276')+
   e(0,-3,49,10,'#3b2c65')+l('M-78 3q72 34 157 0','#a182d1',6)+
   e(-27,13,9,5,'#aa8ace')+e(26,13,9,5,'#aa8ace');
 }
 function mage(){
  return p('M-68 23q-35 53-18 126 38 25 77-8 41 38 101 11L72 27Z',u('violet'))+
   a(-68,93,.73,star())+a(55,128,.8,moon())+a(82,88,.58,star())+
   r(-48,44,96,98,28,u('orange'))+e(-29,142,24,17,'#7960be')+e(30,143,25,17,'#7960be')+
   r(-53,-52,106,108,39,u('gold'))+eyes(5,-9,1.07)+e(-35,14,9,7,'#f3a681')+
   e(37,13,9,7,'#f3a681')+p('M-17 13q20 10 41-2-2 21-20 22-17-2-21-20Z','#6c403c')+
   p('M-23 45l17 22 17-15-5-12Z','#f4ce5f')+
   l('M37 68q26 3 48-21','#ffbd5b',19)+
   '<g class="cloud-wand">'+l('M84 47L143-12','#e2a53e',8)+a(147,-14,1.45,star())+'</g>';
 }
 function illusion(kind){
   const f=u('cotton');
   if(kind==='cloud-car')return p('M-82 29q-17-24 19-39l27-23h62l29 22q24-2 38 22 10 30-28 31H-60Z',f)+
     r(-26,-26,45,20,7,'#e2f5fc')+r(23,-24,24,21,5,'#e2f5fc')+e(-49,39,18,16,'#d1e9fa')+e(53,38,19,17,'#d1e9fa');
   if(kind==='seahorse')return p('M-12 11q-29-24-9-56l8-10 10-19 15 10 20-5-2 16 24 17-11 16-21 1q-12 20 24 41 37 31 5 49-36 18-51-8-5-14 3-21 5 14 20 6 11-13-24-25-16-7-11-12Z',f)+e(15,-49,5,6,'#accee6');
   return p('M-94 30q-17-6-5-17 35 9 61-19 14-12 43-12 16-47 41-58 28-10 33 11l20 12q-3 23-25 25L54-25 43 2q20 23 10 52H34l-7-33-16 12-3 29h-22l-5-28-18 4-9 24h-16l3-36q-21 8-35 4Z',f)+e(56,-59,6,7,'#a8cbe5')+
    (kind==='unicorn'?p('M52-72l5-25 12 23Z','#e7d8f6'):'');
 }
 function skySetting(){return defs+r(0,0,1000,500,0,u('sky'))+a(50,311,1.38,puff())+
   a(275,498,1.9,puff())+a(765,519,2.4,puff())+a(944,103,.78,puff())+a(594,75,.6,puff());}
 function magic(s){
   const reward=s.phase!=='pick',first=s.round===0,kind=CloudMagic.rewards[2+s.round-1]||'seahorse';
   return wrap(skySetting()+a(205,352,1.16,hat())+
    a(465,326,1.05,'<g class="'+(reward?'cloud-mage-cast':'')+'">'+mage()+'</g>')+
    (reward?a(689,241,.98,'<g class="cloud-illusion">'+illusion(first?'seahorse':kind)+'</g>')+
     (first?a(852,168,.84,'<g class="cloud-illusion cloud-illusion-late">'+illusion('dinosaur')+'</g>'):'')+
     rep(8,i=>a(400+i*60,160+(i%3)*45,.52,star())):'')+
    (s.phase==='reward'?a(515,235,2.4,star()):''));
 }
 function intro(){return wrap(skySetting()+stars(12)+a(211,358,.9,hat())+a(615,312,1.25,mage())+
  '<text x="468" y="235" text-anchor="middle" fill="#326875" font-size="140" font-weight="800">云</text>');}
 const birdChild=()=>a(-2,44,1,
   p('M14 37q21-12 43 2L38 53 73 59 51 86l-36-14Z','#43ad8b')+
   e(9,43,38,47,u('mint'))+r(-30,-10,62,69,29,u('gold'))+
   p('M-25 16q-33-2-36 12 3 19 39 15Z',u('orange'))+
   p('M9 0q1-25 27-44l2 28 20-10-6 34Z',u('violet'))+
   p('M28 0q19-19 31-31l6 23-19 20Z','#99c969')+
   eyes(-8,14,.71)+l('M-3 85l-8 16-10-2m49-15 9 15h13','#3f9fbd',6));
 function know(n){
   const basic=defs+r(0,0,1000,500,0,u('walls'))+r(0,380,1000,120,0,'#efffff40');
   if(n===0)return wrap(basic+a(507,237,1.58,puff()));
   if(n===1)return wrap(basic+a(578,237,1.31,puff())+
    '<text class="cloud-reveal" x="550" y="286" text-anchor="middle" fill="#326875" font-size="168" font-weight="800">云</text>');
   const ladder=rep(7,i=>r(-22,19+i*21,44,7,4,['#f8a297','#f4bd6f','#efd97a'][i%3]));
   return wrap(basic+a(656,n===4?230:186,1.27,puff(n===2?u('gray'):u('cotton')))+
    (n===3?a(691,215,1,l('M-21 0V162M21 0V162','#edae88',5)+ladder):'')+
    a(n===3?697:622,n===4?140:277,.94,birdChild()),n===4?'cloud-know-final':'');
 }
 function spruce(x,y,scale){
  return a(x,y,scale,l('M0 12v72','#a57b67',12)+
   [52,21,-24].map((yy,i)=>a(0,yy,1-i*.17,p('M-66 26q33-27 56-84 10-10 20 1 32 50 58 79-31 13-65 11-43 4-69-7Z','#63a9a9')+
    p('M-57 9Q-23-18-9-56q10-14 20-1 15 37 48 69-22 12-36-4-16 13-30 3-14 12-24-2-11 13-26 0Z',u('cotton')))).join(''));
 }
 function snowman(x,y,n,scarf){
  return a(x,y,n,e(0,30,51,47,u('cotton'))+e(0,-29,36,35,u('cotton'))+
   r(-38,-13,75,14,7,scarf)+r(10,-6,16,39,6,scarf)+r(-37,-56,74,10,5,'#344064')+
   r(-28,-87,56,35,7,'#485177')+eyes(0,-39,.54)+p('M-1-25l32-9-3 13Z','#ef896d')+
   e(0,15,4,4,'#596a8f')+e(0,32,4,4,'#596a8f'));
 }
 const sheepKinds=['铃铛','奶嘴','尖帽','围巾'];
 function sheep(x,y,n,k,coat){
  return a(x,y,n,'<g class="'+(coat?'cloud-sheep-wool':'')+'">'+
   l('M-45 43l-2 34m38-37-1 39m51-35 2 33','#c68573',12)+
   e(7,24,66,50,coat?u('cotton'):u('red'))+
   (coat?[-43,-20,7,32,53].map((xx,i)=>e(xx,1+i%3*13,22,25,u('cotton'))).join(''):'')+
   e(-44,-1,25,11,'#ebaa96')+e(45,-2,24,12,'#efae97')+
   r(-36,-44,74,92,32,'#f3b49a')+eyes(-3,-8,.81)+e(-5,15,9,6,'#a76f68')+
   (coat&&k!==2?e(0,-36,38,19,u('cotton')):'')+
   (k===0?l('M-26 44q35 15 65-10','#cc7d71',7)+e(5,54,10,14,u('gold')):
   k===1?e(-6,18,14,11,'#a4d5eb')+e(-6,20,7,7,'#d7f0fa'):
   k===2?p('M-41-36l37-59 31 16 15 42Z','#6e91c6')+e(-4,-91,12,10,'#ecf5fb')+
     l('M-27-62H27m-62 13h68','#b4cde8',5)+r(-35,26,70,12,6,'#58aead'):
     r(-39,29,79,16,6,'#f4fcfe')+r(17,35,17,39,7,'#f4fcfe'))+
   '<title>'+sheepKinds[k]+'</title></g>');
 }
 function cabin(){
  return a(848,225,1.12,r(-75,-7,155,97,8,'#c18a64')+
   rep(5,i=>l('M-70 '+(1+i*17)+'H76','#a46652',3))+
   p('M-99-9l90-84 102 89H72L-8-64-77 0Z','#91686e')+
   p('M-97-15q46-51 88-83 35 14 95 76l-7 11-23 0-11-17-21-3-15-17-22-17-21 15-21 25-18 6Z',u('cotton'))+
   r(14,32,45,57,6,'#826379')+r(-55,15,40,37,5,'#7aa7bb')+
   l('M-35 16v34m-18-18h37','#c9edfc',3));
 }
 function snow(read,finished){
   const stage=read===2&&finished?3:read,coat=k=>k<read||k===read&&finished;
   return wrap(defs+r(0,0,1000,500,0,u('sky'))+a(379,144,1.44,puff())+a(800,86,.88,puff())+
     p('M0 267q110-65 264-29 153 38 231-4 254-89 505 41v225H0Z','#e7f7ff')+
     p('M0 388q165-90 411-79 271 8 589 104v87H0Z','#a0d4ed')+
     l('M9 430q188-59 353-57m120 27q204 5 367 56M188 465q125-33 220-29','#d6f1fc',5)+
     spruce(58,241,1.4)+spruce(192,244,1.05)+spruce(916,128,.67)+cabin()+
     snowman(145,285,1.03,'#9b69a9')+snowman(918,338,.64,'#e68884')+
     rep(5,i=>r(825+i*35,331,11,45,3,'#9dd3ed'))+r(824,342,153,9,3,'#7cb8d8')+
     (stage>=1?sheep(471,355,.83,0,coat(0)):sheep(449,330,1.02,0,coat(0)))+
     (stage>=1?sheep(614,355,.76,1,coat(1)):'')+
     (stage>=2?sheep(321,390,.77,2,coat(2))+sheep(743,390,.79,3,read===2&&finished):''));
 }
 return Object.freeze({magic,intro,defs,wrap,puff,star,know,snow});
})();
