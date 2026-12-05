/* Redrawn for this scene from observed composition, no extracted video imagery. */
(function(host){
  'use strict';
  function paint(c,s,t){
    var W=1000,H=455,p=Math.PI,sec=s.at,skyBottom=360;
    function gradient(y0,y1,stops){
      var g=c.createLinearGradient(0,y0,0,y1);
      stops.forEach(function(a){g.addColorStop(a[0],a[1]);});return g;
    }
    function glow(x,y,r,inner,outer){
      var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);
      return g;
    }
    function oval(x,y,rx,ry,col,ang){
      c.beginPath();c.ellipse(x,y,rx,ry,ang||0,0,2*p);c.fillStyle=col;c.fill();
    }
    function path(col,f){
      c.beginPath();f(c);c.fillStyle=col;c.fill();
    }
    function line(col,w,f){
      c.beginPath();f(c);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();
    }
    function rr(x,y,w,h,r,col){
      path(col,function(q){
        q.moveTo(x+r,y);q.lineTo(x+w-r,y);q.quadraticCurveTo(x+w,y,x+w,y+r);
        q.lineTo(x+w,y+h-r);q.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
        q.lineTo(x+r,y+h);q.quadraticCurveTo(x,y+h,x,y+h-r);
        q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y);q.closePath();
      });
    }
    function star(x,y,r,col,rotate){
      c.save();c.translate(x,y);c.rotate(rotate||0);
      path(col,function(q){for(var i=0;i<10;i++){var a=i*p/5-p/2,sz=i%2?r*.49:r;
        if(!i)q.moveTo(Math.cos(a)*sz,Math.sin(a)*sz);else q.lineTo(Math.cos(a)*sz,Math.sin(a)*sz);}
        q.closePath();});c.restore();
    }
    function loop(x,v,span){return ((x-v*sec)%span+span)%span-240;}
    c.clearRect(0,0,W,H);
    c.fillStyle=gradient(0,skyBottom,[[0,'#5062ae'],[.31,'#8854b4'],[.66,'#bb5aa6'],[1,'#ff9b9d']]);c.fillRect(0,0,W,H);
    for(var i=0;i<7;i++){
      var x=loop(i*261+200,(i%3+1)*9,1550),y=252+i%3*40,rx=146+i%2*65;
      c.save();c.translate(x,y);c.scale(1,.34);
      oval(0,0,rx,rx,glow(0,0,rx,i%2?'rgba(246,132,174,.32)':'rgba(164,81,161,.36)','rgba(179,87,156,0)'));c.restore();
    }
    oval(854,skyBottom-6,203,44,glow(854,skyBottom-6,203,'rgba(255,215,173,.58)','rgba(255,186,149,0)'));
    function palm(x,y,scale,lean){
      c.save();c.translate(x,y);c.scale(scale,scale);
      line('#96785a',7,function(q){q.moveTo(0,0);q.quadraticCurveTo(-3,-34,lean,-68);});
      line('#d4a36a',2,function(q){q.moveTo(-2,0);q.quadraticCurveTo(-4,-31,lean-1,-65);});
      for(var j=-2;j<=2;j++){
        c.save();c.translate(lean,-68);c.rotate(j*.45);
        path(j%2?'#627c43':'#7a9854',function(q){q.moveTo(0,1);q.bezierCurveTo(13,-22,35,-22,37,-3);q.bezierCurveTo(26,-10,15,-9,0,1);});c.restore();
      }
      c.restore();
    }
    function island(x,volcano){
      c.save();c.translate(x,360);
      if(volcano){
        path(gradient(-70,0,[[0,'#d7ad95'],[.4,'#a97a70'],[1,'#795a75']]),function(q){
          q.moveTo(-83,0);q.quadraticCurveTo(-35,-16,-23,-58);q.quadraticCurveTo(7,-73,34,-57);
          q.quadraticCurveTo(56,-14,101,0);q.closePath();});
        oval(6,-59,28,8,'#9b615f');oval(7,-62,21,3,'#e1a282');
        for(var j=0;j<5;j++){
          var n=(sec*.57+j/5)%1,px=7+n*25+Math.sin(sec*2+j)*6,py=-67-n*94;
          c.globalAlpha=(1-n)*.7;
          oval(px,py,14+n*28,13+n*32,glow(px,py,14+n*28,j%2?'rgba(99,73,93,.7)':'rgba(217,133,91,.76)','rgba(124,67,108,0)'));
        }
        c.globalAlpha=1;
      }else{
        path(gradient(-57,6,[[0,'#d2aa84'],[.45,'#9e7a70'],[1,'#745875']]),function(q){
          q.moveTo(-98,0);q.bezierCurveTo(-88,-47,-48,-54,-10,-42);q.bezierCurveTo(15,-63,69,-41,106,0);q.closePath();});
        palm(-51,-35,.66,-15);palm(-25,-40,.82,16);palm(32,-47,.63,0);palm(58,-33,.51,12);
      } c.restore();
    }
    island(loop(916,42,1580),false);island(loop(1335,49,1640),true);
    c.fillStyle=gradient(361,455,[[0,'#9cb9ec'],[.31,'#389bd9'],[1,'#2362ad']]);
    c.fillRect(0,361,1000,94);
    function waves(y,h,v,top,bottom){
      path(gradient(y-h,455,[[0,top],[.35,bottom],[1,bottom]]),function(q){
        q.moveTo(0,455);q.lineTo(0,y);
        for(var x=0;x<=1000;x+=8)q.lineTo(x,y+h*Math.sin(x/22+sec*v)+h*.38*Math.cos(x/12-sec*v*.31));q.lineTo(1000,455);q.closePath();
      });
    }
    waves(373,5,2.1,'#a1f2f5','#4597e7');
    waves(396,8,2.8,'#6ddeef','#387ccf');
    function whale(x){
      c.save();c.translate(x,406+Math.sin(sec*1.6)*4);
      path(gradient(-42,37,[[0,'#b66ed9'],[.48,'#8461c0'],[1,'#5d449b']]),function(q){
       q.moveTo(-91,20);q.bezierCurveTo(-119,-27,-60,-56,-19,-41);q.bezierCurveTo(32,-29,46,16,82,2);
       q.quadraticCurveTo(114,-8,104,-24);q.quadraticCurveTo(123,-14,115,3);
       q.quadraticCurveTo(126,-9,142,-5);q.quadraticCurveTo(134,20,109,14);
       q.bezierCurveTo(43,54,-38,55,-91,20);q.closePath();});
      oval(-44,-19,6,6,'#efd4ee');oval(-44,-19,3.8,4,'#62466b');oval(-45.4,-20.4,1.3,1.3,'white');
      for(var j=0;j<11;j++){
        var n=(sec*1.35+j/11)%1;
        c.globalAlpha=(1-n)*.68;oval(-34+Math.sin(j*2.15)*n*17,-40-n*108,2+n*5,2+n*2,'#bff7ff');
      }c.restore();
    }
    if(sec>2.6){whale(loop(1535,65,1940));}
    waves(425,8,3.9,'#63d9fa','#206fc5');
    waves(448,7,4.7,'#53baf7','#2f87d7');
    function dinosaur(x,y){
      c.save();c.translate(x,y+Math.sin(sec*2.6)*12);
      var flap=.75+.21*Math.cos(sec*8.6);
      c.save();c.scale(1,flap);
      path(gradient(-107,15,[[0,'#fff894'],[.52,'#f8cb55'],[1,'#dd9941']]),function(q){
        q.moveTo(-2,3);q.quadraticCurveTo(75,-77,139,-92);q.quadraticCurveTo(99,-44,115,-32);
        q.quadraticCurveTo(66,-34,72,-12);q.quadraticCurveTo(46,-17,27,6);q.closePath();});c.restore();
      path(gradient(-54,31,[[0,'#ffe971'],[.65,'#efb341'],[1,'#d8884c']]),function(q){
        q.moveTo(-99,-17);q.quadraticCurveTo(-73,-40,-49,-38);q.quadraticCurveTo(-44,-62,-22,-71);
        q.quadraticCurveTo(-33,-56,-24,-39);q.quadraticCurveTo(-6,-32,-11,-10);q.bezierCurveTo(8,-5,41,12,66,8);
        q.lineTo(90,5);q.quadraticCurveTo(73,24,44,26);q.bezierCurveTo(8,38,-25,17,-40,-4);q.quadraticCurveTo(-62,-17,-99,-17);q.closePath();});
      oval(-45,-28,8,8,'#fff5b4');oval(-47,-27,4,4,'#765947');oval(-47.5,-28.3,1.1,1.1,'white');
      c.restore();
    }
    if(s.phase==='coast'||s.phase==='portal'||s.phase==='warp'||s.phase==='stars'){
      var sinceFull=s.phase==='coast'?sec-s.stageAt:s.phase==='portal'?4.2+sec-s.stageAt:s.phase==='warp'?6.4+sec-s.stageAt:7.6+sec-s.stageAt;
      dinosaur(1050-sinceFull*98,166);
    }
    function portal(){
      c.save();c.translate(s.portX,s.portY);
      c.scale(.63,1);
      oval(0,0,106,109,glow(0,0,106,'rgba(254,113,216,.68)','rgba(165,69,219,0)'));
      c.rotate(sec*2.55);
      for(var k=0;k<4;k++){
        c.rotate(p*.5);
        path(gradient(-61,61,[[0,'rgba(139,72,221,0)'],[.43,'#a960e3d8'],[.76,'#ffa891'],[1,'#ffd57b']]),function(q){
          q.moveTo(3,-9);q.bezierCurveTo(-40,-31,-10,-83,49,-73);q.bezierCurveTo(12,-62,42,-30,3,-9);q.closePath();});
      }
      oval(0,0,33,38,'#ffbe74');oval(0,0,29,33,glow(0,0,39,'#fff8a0','#ffc477'));c.restore();
    }
    if(['portal','warp','stars'].indexOf(s.phase)!==-1)portal();
    s.objects.forEach(function(a){
      var alpha=s.phase==='flight'?1:.86;
      c.save();c.globalAlpha=alpha;
      oval(a.x,a.y,34,34,glow(a.x,a.y,34,'rgba(231,233,255,.55)','rgba(220,179,248,0)'));
      star(a.x,a.y,22,'rgba(248,233,255,.26)',a.age*.4);
      c.font='900 25px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='#fffbfe';c.shadowColor='#eedbff';c.shadowBlur=6;c.fillText('白',a.x,a.y+1);c.restore();
    });
    function pod(){
      var elapsed=sec-s.stageAt,warp=s.phase==='warp'?Math.max(.15,1-elapsed*.77):1;
      c.save();c.translate(s.cx,s.cy+Math.sin(t*4.4)*2);c.scale(warp,warp);
      c.rotate((s.tx-s.cx)*.004);
      if(s.glow){oval(0,0,68,68,glow(0,0,68,'rgba(213,255,162,.75)','rgba(216,246,137,0)'));}
      for(var k=-1;k<=1;k+=2){
        var lx=k*23;oval(lx,42,7,21+Math.sin(t*16+k)*5,glow(lx,36,32,'#fff29b','rgba(255,148,63,0)'));
        path(gradient(32,74,[[0,'#fff4b1'],[.36,'#ffb341'],[1,'rgba(246,116,72,0)']]),function(q){
          q.moveTo(lx-5,33);q.lineTo(lx+6,33);q.quadraticCurveTo(lx+6,59,lx,68+Math.sin(t*14)*4);q.quadraticCurveTo(lx-7,50,lx-5,33);});
      }
      oval(-16,-51,9,24,gradient(-74,-41,[[0,'#f3edc8'],[1,'#9e9d8b']]),.60);
      rr(-44,-38,88,73,20,gradient(-38,37,[[0,'#ffffe4'],[.18,'#e8e1c4'],[.72,'#b9b8a7'],[1,'#e8dec7']]));
      rr(-32,-28,64,52,13,gradient(-29,27,[[0,'#8e7494'],[.38,'#b794a2'],[1,'#745b82']]));
      oval(2,0,19,23,gradient(-23,22,[[0,'#ffdc75'],[.5,'#ffaf45'],[1,'#ea7950']]));
      oval(-3,-5,2.2,3.1,'#4e4143');oval(10,-5,2.2,3.1,'#4e4143');
      oval(4,4,6,3,'#f8874e');oval(-13,2,4,2.4,'#ff8864');oval(15,2,3.9,2.4,'#ff8864');
      rr(-35,3,70,7,3,'#f6ead7');rr(13,-29,5,53,2,'#f9dfd1c9');
      path('rgba(250,238,218,.36)',function(q){q.moveTo(-29,-25);q.lineTo(19,-25);q.lineTo(-27,1);q.closePath();});
      oval(-37,14,2.5,2.4,'#fff4cd');oval(39,14,2.5,2.4,'#efe0c8');
      c.restore();
    }
    if(s.phase!=='stars'&&s.phase!=='done')pod();
    if(s.contact){oval(s.contact.x,s.contact.y,11,11,'rgba(255,246,225,.42)');}
    s.sparks.forEach(function(a){c.save();c.globalAlpha=1-a.age/.52;star(a.x,a.y,a.r+3,'#fff2a1',a.age*8);c.restore();});
    if(s.phase==='warp'||s.phase==='stars'){
      var elapsed=sec-s.stageAt;
      for(var z=0;z<44;z++){
        var cx=(54+z*109)%1080-40, cy=(z*67+elapsed*162)%515-25;
        star(cx,cy,3+z%7,['#ffc681','#eebfff','#fed989','#ffada6','#a8f3fa'][z%5],z+elapsed*3);
      }
    }
    if(s.phase==='stars'){
      var mix=Math.min(1,(sec-s.stageAt)*2.65);
      for(var n=0;n<28;n++){
        var sx=(n%7)*165+Math.sin(n)*46,sy=Math.floor(n/7)*133+Math.cos(n)*33;
        star(sx,sy,(66+n%4*17)*mix,['#ffd494','#fda3a0','#ffc9b8','#fcb1a1','#ffeeab'][n%5],Math.sin(n)*.65);
      }
    }
  }
  host.BaiFlightArt={paint:paint};
})(this);
