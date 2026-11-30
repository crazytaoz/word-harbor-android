/* EP27 original layered vector art, visual motion tied to the nine stair hops. */
const ThreeArt=(()=>{
  'use strict';
  const {p,e,r,l,a,svg:old,rep,star,cloud}=TwoArt;
  const svg=(name,b)=>old('three-'+name,b).replace('class="two-picture ', 'class="three-picture ');
  function field(pastel=false){
    return r(0,0,1000,500,0,pastel?'#bde5e5':'#aee0e8')+e(495,388,570,298,pastel?'#d6edc5':'#afd191')+
      a(147,112,.72,cloud('#eff8df'))+a(848,134,.82,cloud('#eef7e7'))+
      p('M0 397q165-78 321-25 168 65 375-11 193-59 304 22v117H0Z','#9cc884')+
      p('M0 465q152-78 329-24 163 41 341-18 173-45 330-10v87H0Z','#86bd81')+
      rep(12,i=>a(32+(i*79)%909,325+(i*71)%141,.65,p('M-9 12q-17-30-3-33 16 6 13 16 15-26 25-20-4 25-14 28Z',
      ['#7db780','#a7c478','#e5c791','#e7ac95'][i%4])));
  }
  const heights=[151,225,314],widths=[448,361,575],counts=[5,3,5];
  function steps(){
    return heights.map((y,i)=>{
      const w=widths[i],x=500-w/2,cs=counts[i],unit=(w-24)/cs;
      return '<g data-three-row="'+i+'">'+p(`M${x} ${y}h${w}l24 30-23 12H${x}l-23-17Z`,'#6aa976')+
        r(x+6,y+24,w-12,29,7,'#a78c71')+
        rep(cs,j=>r(x+12+j*unit,y+27,unit-5,22,4,'#bd9d79').replace('<rect','<rect class="three-soil"'))+
        l(`M${x+12} ${y+16}Q${x+w*.26} ${y+25} ${x+w*.5} ${y+15}T${x+w-5} ${y+14}`,'#b7cf8d',5)+'</g>';
    }).join('');
  }
  function spring(h=55,col='#eac16e'){
    const d=rep(5,i=>`M-17 ${i*h/5}q39 ${-h*.12} 37 ${h*.1}t-37 ${h*.1}`);
    return l(d,col,6);
  }
  function actor(tone='#eec36a',back=false,compressed=false){
    const h=compressed?30:48;
    return e(0,9,34,8,'#577b6555')+a(0,-h-16,1,spring(h,tone))+
      l('M-13-17-16-4m31-13 5 14','#8d8995',4)+
      e(-16,-2,10,7,'#d284ac')+e(20,-2,10,7,'#d284ac')+
      r(-23,-h-19,47,9,4,'#dd9fb2')+r(-22,-20,46,9,4,'#dd9fb2')+
      a(0,-h-35,1,l('M-4-28-8-55m-15 55-24 13m66-14 29 13','#91909a',4)+e(-8,-54,7,7,tone)+
      e(-45,13,8,7,tone)+e(47,12,8,7,tone)+e(0,1,33,31,tone)+e(-2,-4,19,21,'#f7d789')+
      (back?l('M-14 9q16 9 27-1','#daad6e',3):e(-14,-4,11,13,'#fff6e6')+e(15,-5,11,13,'#fff6e6')+
       e(-13,-3,5,7,'#5e5b6d')+e(15,-5,5,7,'#5e5b6d')+l('M-9 14q11 9 20-1','#9b705f',4)));
  }
  function gift(blue=false){
    return e(0,36,59,11,'#668f6b55')+r(-49,-24,99,60,10,blue?'#79b5d3':'#df8a88')+
      rep(12,i=>e(-38+i%4*25,-14+Math.floor(i/4)*18,4,4,blue?'#add6e4':'#f1d27e'))+
      r(-57,-33,114,18,8,'#fff0df')+r(-9,-33,18,69,5,blue?'#729fcd':'#db7688')+
      l('M0-29q-42-10-30-25 17-9 31 24 15-32 30-22 10 18-29 24',blue?'#6c9ec9':'#d97386',6);
  }
  function repairBot(n,cheer){
    const arms=n>=2?a(-89,-59,.95,l('M0-29v57','#a68bb2',5)+spring(50,'#e7bd70')+e(19,36,20,19,'#8a9ccf'))+
      a(89,-61,.95,l('M0-28v60','#a68bb2',5)+spring(50,'#e7bd70')+e(-16,38,20,19,'#8a9ccf')):'';
    const legs=n>=1?a(-34,4,.75,spring(66,'#e7bd70')+e(0,66,23,12,'#9ba9d5'))+
      a(37,3,.75,spring(66,'#e7bd70')+e(0,66,23,12,'#9ba9d5')):e(-26,22,23,12,'#a3a6cc')+e(28,22,23,12,'#a3a6cc');
    return '<g class="'+(cheer?'three-bot-cheer':'')+'">'+e(4,61,90,11,'#506f6855')+legs+arms+
      r(-72,-117,145,128,17,'#aa85bd')+r(-64,-106,128,108,15,'#bf9ecb')+r(-34,-95,70,66,9,'#9a7db3')+
      (n>=3?a(1,-89,.78,spring(58,'#f3d58a')):'')+e(0,-134,59,45,'#9789c0')+
      e(-1,-128,44,30,'#f4d78c')+e(-18,-130,6,8,'#6b5c78')+e(16,-130,6,8,'#6b5c78')+l('M-8-118q8 10 17 0','#9d7980',3)+
      l('M0-171v-17','#8c80aa',5)+e(0,-188,9,9,'#efd07b')+'</g>';
  }
  function learn(){
    return svg('learn',field()+('<g data-three-trail>'+steps()+'</g>')+
      '<g data-three-decoration></g><g data-three-gift></g><g data-three-bubble></g><g data-three-runner></g><g data-three-bot></g><g data-three-papers></g>');
  }
  function numberBubble(){
    return e(0,0,46,37,'#f2ffeaa8')+e(0,0,39,31,'#f4ffdd86')+
      l('M-16-12 16-14m-25 14 18-1m-28 15 40-2','#90bf8e',4)+e(-28,-21,6,4,'#ffffed');
  }
  function groundDetails(g){
    if(g===2)return a(672,132,1,rep(7,i=>r(-220+i*53,-38,24,82,6,'#c9b093'))+
      r(-258,-15,459,14,6,'#d7bf9a')+
      a(-330,-6,.7,p('M0-47-30 19h60Z','#68a57d')+r(-5,15,10,18,2,'#a1937f'))+
      a(227,-6,.9,p('M0-47-30 19h60Z','#68a57d')+r(-5,15,10,18,2,'#a1937f')));
    return a(815,341,1,e(1,9,56,12,'#9cca89')+p('M-54 4q45-29 108-12-26 48-108 12Z','#80b989')+
      (g===0?e(4,-7,18,14,'#d08387')+e(-4,-8,2.8,3.1,'#665f6e')+e(12,-3,3,3,'#665f6e'):
      l('M-19-5q14-29 45-8','#599975',8)+e(26,-14,5,6,'#6a9e7b')));
  }
  function cake(){
    return e(0,35,55,15,'#86aa84')+r(-49,-10,101,45,15,'#d899bb')+
      e(1,-4,53,14,'#f8d2cd')+l('M-46 12q15-11 30 1t30 0t31-1','#f0bdc7',7)+
      rep(3,i=>a(-25+i*25,-19,1,l('M0 8V-18','#c5a4d2',5)+e(0,-23,3.8,8,'#f4cf7c')));
  }
  function know(n){
    return svg('know',field(true)+a(737,229,.72,steps(),'class="three-know-steps"').replace('translate(737 229)','translate(373 76)')+
      a(762,n>=2?255:190,.71,n>=2?cake():gift())+
      a(668,n===0?370:n===1?226:302,.83,actor('#e8bc73',false,false),n===1?'class="three-know-hop"':'')+
      (n===3?TwoArt.confetti():''));
  }
  function barFriend(n){
    const len=[123,103,159][n],c=['#ecaf7e','#80bcd7','#d695bd'][n],h=['#f6cba1','#afd6e3','#eab1d1'][n];
    return r(-len/2,-23,len,47,22,c)+r(-len/2+6,-20,len-13,25,14,h)+
      l('M-23-17-34-39m52 27 20-18M-22 15-14 39m41-26 17 22',c,6)+
      (n===0?e(-len/2+25,0,12,14,'#fff7e5')+e(-len/2+25,0,5,7,'#665b71'):
       e(-len/2+18,-1,8,11,'#fff7e5')+e(-len/2+34,-1,8,11,'#fff7e5')+
       e(-len/2+18,-1,3,5,'#665b71')+e(-len/2+33,-1,3,5,'#665b71'))+
      l(`M${-len/2+25} 12q11 8 19-2`,'#996f84',2.8)+
      (n===1?l('M-43-13-57-37m36 25-9-24','#7aadc6',3):e(-len/2+21,-23,10,8,c)+e(-len/2+31,-20,8,6,c));
  }
  const poses=[
    [[315,239,-78],[505,326,-22],[741,226,-18]],
    [[507,182,0],[510,257,0],[506,337,0]],
    [[566,245,56],[433,250,-56],[508,312,0]],
    [[662,203,-75],[525,329,-81],[737,314,-83]]
  ];
  function reading(i,done){
    const prev=poses[i],next=poses[done?i+1:i];
    const people=next.map(([x,y,rot],j)=>{
      const [ox,oy,or]=prev[j];
      return a(x,y,1.22,'<g class="'+(done?'three-forming':'')+'" style="--three-dx:'+((ox-x)/1.22)+'px;--three-dy:'+((oy-y)/1.22)+'px;">'+
        '<g transform="rotate('+rot+')"><g class="three-spinning" style="--three-dr:'+(or-rot)+'deg">'+barFriend(j)+'</g></g></g>','data-three-friend="'+j+'"');
    }).join('');
    const tree=a(140,292,1.04,l('M0 65 22-89m-7 82 75-61','#a98773',20)+e(25,-100,125,75,'#99c98a')+e(-38,-92,70,51,'#a9d396'));
    return svg('read',field(true)+tree+'<g data-three-formation="'+(done?i+1:i)+'">'+people+'</g>'+
      (done&&i===2?TwoArt.confetti():''));
  }
  function prize(i){
    if(i===1)return BugArt.prize(1);
    if(i===0)return a(49,51,.75,p('M-30 2q-2-24 36-20 40 2 29 27Z','#7bb7df')+p('M-10-12q29-9 39 3l-26 8Z','#b8dce7')+
      l('M-27 6-43-3m44-12v-16m-29-1h58M-16 9v12h36V10','#e6c877',5));
    return a(51,51,.75,p('M-41-17H32l20 17-3 20H13v-8h-43Z','#93c8d7')+p('M-37-9q7-17 42-10h35l6 7Z','#8576b6')+
      l('M11 13l-13 29 26-5 18-22','#e2c774',9)+e(-27,2,8,7,'#c4e5dd'));
  }
  function writing(){
    return svg('write',r(0,0,1000,500,0,'#bdafd7')+e(498,276,495,249,'#d3c6e3')+
      p('M0 369q142-46 344-11 172 50 351 13 168-39 305 2v127H0Z','#afa1d0')+
      rep(8,i=>a(55+i*125,429+i%2*32,.78,r(-28,-23,56,49,15,['#8fb9d6','#8dbbc2','#a0bbdb'][i%3])+r(-14,-42,27,21,7,'#9dbece'))) +
      a(158,426,.75,l('M0 24V-30','#87b6ba',7)+e(-11,-37,14,13,'#f6dcab')+e(10,-35,14,13,'#f6dcab')+e(0,-47,13,13,'#f6dcab')+e(0,-37,8,7,'#e6ae84')));
  }
  return Object.freeze({a,steps,actor,gift,repairBot,groundDetails,learn,numberBubble,know,reading,prize,writing});
})();
