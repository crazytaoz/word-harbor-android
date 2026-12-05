/* The standalone White flight scene. No shared gameplay template or host access. */
(function(host){
  'use strict';
  var WIDTH=1000, HEIGHT=455, GOAL=10, BASE_Y=[246,150,214,106,254,178,130,220,114,208,156,244];
  var clamp=function(x,min,max){return Math.min(max,Math.max(min,x));};
  function distance(x,y,xx,yy){return (x-xx)*(x-xx)+(y-yy)*(y-yy);}
  function create(emit){
    var s={phase:'ready',at:0,ix:0,score:0,misses:0,glow:0,stageAt:0,objects:[],sparks:[],
      cx:500,cy:233,tx:500,ty:233,contact:null,portX:884,portY:179,finishSent:false,nextAt:0,paused:false};
    function phase(value){s.phase=value;s.stageAt=s.at;}
    function setPaused(on){s.paused=!!on;if(on) s.contact=null;}
    function down(id,x,y){
      if(s.paused||s.contact||['ready','flight','coast','portal'].indexOf(s.phase)<0)return false;
      if(distance(x,y,s.cx,s.cy)>57*57)return false;
      s.contact={id:id,x:x,y:y,dx:s.cx-x,dy:s.cy-y};
      if(s.phase==='ready'){s.nextAt=.18;phase('flight');emit('launch');}
      return true;
    }
    function move(id,x,y){
      if(!s.contact||s.contact.id!==id)return false;
      s.contact.x=x;s.contact.y=y;
      s.tx=clamp(x+s.contact.dx,48,WIDTH-45);
      s.ty=clamp(y+s.contact.dy,65,344);
      return true;
    }
    function up(id){if(s.contact&&s.contact.id===id)s.contact=null;}
    function sparkle(x,y){
      for(var i=0;i<9;i++)s.sparks.push({x:x,y:y,r:i%3+2,vx:Math.cos(i*2.4)*64,vy:Math.sin(i*2.4)*80,age:0});
    }
    function update(dt){
      if(s.paused||s.phase==='ready'||s.phase==='done')return;
      dt=clamp(dt,0,.06);s.at+=dt;
      var now=s.at-s.stageAt;
      if(s.phase==='warp'){s.tx=s.portX;s.ty=s.portY;}
      var accel=(1-Math.exp(-dt*(s.phase==='warp'?4.4:20)));
      s.cx+=(s.tx-s.cx)*accel;s.cy+=(s.ty-s.cy)*accel;
      s.glow=Math.max(0,s.glow-dt);
      if(s.phase==='flight' && s.at>=s.nextAt){
        var index=s.ix++;
        s.objects.push({id:index,x:1041,y:BASE_Y[index%BASE_Y.length],base:BASE_Y[index%BASE_Y.length],age:0,collected:false});
        s.nextAt=s.at+1.48;
      }
      for(var i=0;i<s.objects.length;i++){
        var g=s.objects[i];g.x-=122*dt;g.age+=dt;g.y=g.base+Math.sin(g.age*2+g.id*.7)*8;
        if(!g.collected && s.phase==='flight' && distance(g.x,g.y,s.cx,s.cy)<38*38){
          g.collected=true;s.score++;s.glow=.38;sparkle(g.x,g.y);emit('collect',s.score);
          if(s.score===GOAL){phase('coast');emit('full');}
        }
        if(!g.collected&&g.x<-30){g.collected=true;s.misses++;}
      }
      s.objects=s.objects.filter(function(g){return !g.collected;});
      for(var j=0;j<s.sparks.length;j++){
        var a=s.sparks[j];a.age+=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;
      }
      s.sparks=s.sparks.filter(function(a){return a.age<.52;});
      now=s.at-s.stageAt;
      if(s.phase==='coast' && now>=4.2){phase('portal');emit('portal');}
      else if(s.phase==='portal' && ((now>.38&&distance(s.cx,s.cy,s.portX,s.portY)<52*52)||now>=2.2)){
        s.contact=null;phase('warp');emit('warp');
      }else if(s.phase==='warp' && now>=1.15){phase('stars');emit('stars');}
      else if(s.phase==='stars' && now>=.90){
        phase('done');if(!s.finishSent){s.finishSent=true;emit('complete');}
      }
    }
    return {state:s,down:down,move:move,up:up,update:update,setPaused:setPaused};
  }
  var api={create:create,WIDTH:WIDTH,HEIGHT:HEIGHT,GOAL:GOAL};
  if(typeof module==='object'&&module.exports)module.exports=api;else host.BaiFlightState=api;
})(this);
