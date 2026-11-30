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
 return Object.freeze({magic,intro,defs,wrap,puff,star});
})();
