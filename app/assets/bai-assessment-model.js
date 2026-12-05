(function(root,factory){if(typeof module==='object')module.exports=factory();else root.BaiAssessmentModel=factory();})(this,function(){
 'use strict';
 var qs=[
  {han:'工',tiles:['飞','工','禾','贝'],voice:'gong-gong',car:'#fa793f'},
  {han:'厂',tiles:['伞','妈','画','厂'],voice:'chang-chang',car:'#efce3c'},
  {han:'男',tiles:['中','伞','男','禾'],voice:'nan-han',car:'#f5933b'},
  {han:'鱼',tiles:['男','妈','鱼','中'],voice:'pack-main-yu-han',car:'#e8c945'},
  {han:'白',tiles:['头','白','厂','爸'],voice:'bai-han',car:'#e65b9d'}
 ];
 function create(){
   var s={index:0,stage:'intro',first:[]};
   return {state:s, ask:function(){if(s.stage!=='intro'&&s.stage!=='ride')return false;if(s.stage==='ride')s.index++;if(s.index===qs.length){s.stage='result';return false;}s.stage='question';return true;},
    choose:function(han){var q=qs[s.index];if(s.stage!=='question'||q.tiles.indexOf(han)<0)return null;
     var ok=q.han===han;if(s.first.length===s.index)s.first.push(ok);
     if(ok)s.stage='board';return ok?'board':'retry';},
    ride:function(){if(s.stage!=='board')return false;s.stage='ride';return true;},
    percent:function(){return 20*s.first.filter(function(x){return x;}).length;}};
 }
 return {questions:qs,create:create};
});
