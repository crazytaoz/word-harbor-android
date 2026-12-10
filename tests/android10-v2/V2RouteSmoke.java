package studio.wordharbor.qa.v2;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;
import org.json.JSONObject;

/** Offline Android API 29 touch regression. Instrumentation is never included in the shipped APK. */
public final class V2RouteSmoke extends Instrumentation {
    private Activity activity;
    private boolean piOnly,zhiOnly;
    @Override public void onCreate(Bundle args) {
        super.onCreate(args);
        piOnly=args!=null&&"pi".equals(args.getString("route"));
        zhiOnly=args!=null&&"zhi".equals(args.getString("route"));
        start();
    }
    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            exercise();
            result.putString("stream", piOnly?"\nPASS native Pi: offline course and reward.\n":zhiOnly?"\nPASS native Zhi: offline course and persisted completion.\n":"\nPASS native v2: White, Pi, Zhi and persisted lesson completion.\n");
            finish(Activity.RESULT_OK, result);
        } catch (Throwable failure) {
            result.putString("stream", "\nFAIL native v2: " + failure + "\n");
            finish(Activity.RESULT_CANCELED, result);
        }
    }
    private void milestone(String label) {
        Bundle b=new Bundle(); b.putString("stream", "\n"+label+"\n"); sendStatus(2,b);
    }
    private void exercise() throws Exception {
        Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage("studio.wordharbor.v2");
        if (launch==null) throw new AssertionError("App entry point missing");
        activity=startActivitySync(launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK));
        await("window.wordHarborReady===true", "WebView offline map boot");
        // The complete route seeds earlier history and White's writing stage only.
        // Isolated cases seed saved prerequisites; the selected lesson still earns its completion.
        eval("(function(){var done=JSON.stringify({done:true,started:true,high:4});"+
             "for(var i=1;i<=59;i++)localStorage.setItem('wordharbor.lesson.'+i,done);"+
             "for(var i=5;i<=60;i+=5)localStorage.setItem('wordharbor.assessment.test-'+i,JSON.stringify({last:5,best:5,total:5}));"+
             "localStorage.setItem('wordharbor.assessment.test-60',JSON.stringify({last:3,best:5}));"+
             "localStorage.setItem('wordharbor.lesson.60',JSON.stringify({started:true,done:"+(piOnly||zhiOnly)+",high:4}));"+
             (zhiOnly?"localStorage.setItem('wordharbor.lesson.61',done);":"localStorage.removeItem('wordharbor.lesson.61');")+
             "localStorage.removeItem('wordharbor.lesson.62');return true;})()");
        reload();
        milestone("Android WebView map ready");
        if(!zhiOnly){
            if(!piOnly){
                reach("[data-lesson='60']");
                await(has("[data-lesson='59']"),"real bundled Fish course visible");
                tapWithCancellationCheck("[data-lesson='60']",has("#trace[aria-label='白字描红田字格']"),
                                         "White lesson opens native writing");
                await("BaiFinalModel.paths.length===5&&BaiFinalModel.paths[2].slice(4).every(function(p){return p[0]===239;})", "regular-script right edge");
                write("白");
                tapWithCancellationCheck("[data-bai-finish]",saved(60),"White reward persists");
            }
            reach("[data-lesson='61']");
            await("!"+has("[data-lesson='62']"), "Zhi locked before Pi");
            milestone(piOnly?"Entering Pi with earlier history prepared":"White native writing passed; entering Pi");
            eval("(function(){window.qaPiErrors=[];addEventListener('error',function(e){qaPiErrors.push(e.message);});return true;})()");
            tap("[data-lesson='61']");
            pi();
            await(saved(61),"Pi reward persists");
            if(piOnly)return;
        }
        reach("[data-lesson='62']");
        milestone(zhiOnly?"Entering Zhi after preparing its saved prerequisites":"Pi completed through real touches; entering Zhi without reseeding");
        tap("[data-lesson='62']");
        zhi();
        await(saved(62),"Zhi reward persists");
        milestone("Zhi saved; checking restart and assessment history");
        await("document.querySelector('.map-walker').dataset.target==='63'", "map advances to Pian");
        runOnMainSync(()->activity.finish());
        activity=startActivitySync(launch);
        await("window.wordHarborReady===true&&"+saved(60)+"&&"+saved(61)+"&&"+saved(62), "progress restored after activity restart");
        await("document.querySelector('.map-walker').dataset.target==='63'", "Pian remains next after restart");
        await("(function(){var s=JSON.parse(localStorage.getItem('wordharbor.assessment.test-60'));return s&&s.last===3&&s.best===5;})()",
              "Latest and best Test 60 scores remain distinct after restart");
    }
    private void pi() throws Exception {
        await(has("#pi-stage[data-stage='learn']"),"Pi lantern scene");
        eval("(function(){window.qaPiTouch=[];var c=document.querySelector('#pi-field');"+
             "window.qaPiTimeline={frames:0,ts:0,now:0,timers:0};"+
             "function frame(t){if(!c.isConnected)return;qaPiTimeline.frames++;qaPiTimeline.ts=t;qaPiTimeline.now=performance.now();requestAnimationFrame(frame);}"+
             "requestAnimationFrame(frame);(function pulse(){if(!c.isConnected)return;qaPiTimeline.timers++;setTimeout(pulse,250);})();"+
             "window.qaPiBox=function(){var r=c.getBoundingClientRect();return [r.left,r.top,r.width,r.height];};"+
             "['touchstart','touchmove','touchend','touchcancel','pointerdown','pointermove','pointercancel','pointerup'].forEach(function(n){"+
             "c.addEventListener(n,function(e){var p=e.changedTouches?e.changedTouches[0]:e,b=qaPiBox();if(!p)return;"+
             "qaPiTouch.push([n,Math.round(performance.now()),p.identifier==null?p.pointerId:p.identifier,e.pointerType||'touch',"+
             "Math.round((p.clientX-b[0])*1000/b[2]),Math.round((p.clientY-b[1])*500/b[3]),e.defaultPrevented,e.cancelable,qaPiTimeline.frames]);"+
             "if(qaPiTouch.length>64)qaPiTouch.shift();});});return true;})()");
        int found=0;
        for (int[] p:new int[][]{{179,216},{559,151},{877,213},{390,344},{815,378}}) {
            JSONArray pts=transform("#pi-field","[["+ (p[0]-65) +","+p[1]+"],["+p[0]+","+p[1]+"]]",false);
            JSONArray startPoint=pts.getJSONArray(0), target=pts.getJSONArray(1);
            final int expected=++found;
            String earned="document.querySelector('#pi-count').getAttribute('aria-valuenow')==='"+expected+"'";
            String cancelled="(function(){var s=qaPiTouch.find(function(e){return e[0]==='touchstart';});"+
                "return !!s&&qaPiTouch.some(function(e){return e[0]==='touchcancel'&&e[2]===s[2];});})()";
            boolean counted=false;
            for(int attempt=1;attempt<=3&&!counted;attempt++){
                eval("qaPiTouch.length=0;true");
                long down=SystemClock.uptimeMillis();
                send(MotionEvent.ACTION_DOWN,down,startPoint.getDouble(0),startPoint.getDouble(1));
                // Establish the press before moving; old software WebViews may otherwise coalesce the drag.
                SystemClock.sleep(90);
                for(int step=1;step<=6;step++){
                    send(MotionEvent.ACTION_MOVE,down,startPoint.getDouble(0)+(target.getDouble(0)-startPoint.getDouble(0))*step/6,target.getDouble(1));
                    SystemClock.sleep(45);
                }
                try {
                    await("("+earned+")||"+cancelled, "Pi lantern wolf "+expected);
                    counted="true".equals(eval(earned));
                    if(!counted)milestone("Pi wolf "+expected+" attempt "+attempt+": Android cancelled the active touch; retrying real input.");
                } catch(AssertionError failure){
                    throw new AssertionError(failure.getMessage()+"; before finger lift: "+piTrace(),failure);
                } finally {
                    send(MotionEvent.ACTION_UP,down,target.getDouble(0),target.getDouble(1));
                }
                SystemClock.sleep(counted?780:600);
            }
            if(!counted)throw new AssertionError("Android cancelled three attempts at Pi wolf "+expected+"; "+piTrace());
        }
        milestone("Pi lantern counted all five wolves");
        tap("#pi-reveal"); tap("#pi-recognize-next"); tap("#pi-extra-reading"); tap("#pi-read-skip");
        eval("(function(){window.qaPiListen={events:[],play:[]};var b=document.querySelector('#pi-quiz-listen'),r=b.getBoundingClientRect();"+
             "var hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);qaPiListen.hit=hit&&[hit.id,hit.tagName,b.contains(hit)];"+
             "['touchstart','touchend','touchcancel','click'].forEach(function(n){document.addEventListener(n,function(e){"+
             "var h=e.target,t=e.changedTouches?e.changedTouches[0]:e;"+
             "if(t&&qaPiListen.events.length<24)qaPiListen.events.push([n,h.id,h.tagName,b.contains(h),t.clientX,t.clientY,e.cancelable]);},true);});"+
             "var old=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){var a=this;"+
             "if(!/\\/pi-han\\.mp3(?:$|[?#])/.test(a.src))return old.apply(a,arguments);"+
             "function state(n){qaPiListen.play.push([n,a.readyState,a.paused,a.currentTime,a.error&&a.error.code]);}"+
             "state('play-called');['playing','ended','error'].forEach(function(n){a.addEventListener(n,function(){state(n);},{once:true});});"+
             "a.addEventListener('timeupdate',function progress(){if(a.currentTime<=0)return;state('progress');"+
             "a.removeEventListener('timeupdate',progress);});"+
             "var p=old.apply(a,arguments);if(p&&p.then)p.then(function(){state('resolved');},function(e){state(e.name);});return p;};return true;})()");
        tap("#pi-quiz-listen");
        try {
            await("document.querySelector('#pi-quiz-listen').getAttribute('aria-label')==='再听一遍'&&"+
                  "qaPiListen.play.some(function(p){return p[0]==='playing'||p[0]==='progress';})", "Pi offline listening cue");
        } catch(AssertionError failure) {
            throw new AssertionError(failure.getMessage()+"; "+eval("(function(){var b=document.querySelector('#pi-quiz-listen');"+
                "return JSON.stringify({stage:document.querySelector('#pi-stage').dataset.stage,disabled:b.disabled,"+
                "hidden:document.hidden,muted:localStorage.getItem('wordharbor.muted'),trace:qaPiListen});})()"),failure);
        }
        for(int i=0;i<3;i++){
            tap("#pi-gifts button[aria-label='礼盒 皮']:enabled");
            final int count=i+1;
            await("document.querySelectorAll('#pi-stage .receivers [data-got=\"true\"]').length==="+count,"Pi quiz answer "+count);
        }
        write("皮");
        await("!"+saved(61),"Pi does not save before reward");
        tapWithCancellationCheck("#pi-course-continue",saved(61),"Pi reward persists");
    }
    private void tapWithCancellationCheck(String selector,String outcome,String label)throws Exception {
        await(has(selector),label+" button shown");
        final String quoted=JSONObject.quote(selector);
        eval("(function(){window.qaNativeTap={selector:"+quoted+",events:[]};"+
             "if(window.qaNativeTapInstalled)return true;window.qaNativeTapInstalled=true;"+
             "['touchstart','touchend','touchcancel','click'].forEach(function(n){"+
             "document.addEventListener(n,function(e){var w=qaNativeTap,t=e.changedTouches?e.changedTouches[0]:e;"+
             "var b=e.target.closest('button');if(t&&w.events.length<30)w.events.push(["+
             "n,!!(b&&b.matches(w.selector)),t.identifier,t.clientX,t.clientY,e.cancelable,b&&b.id]);},true);});return true;})()");
        for(int attempt=1;attempt<=3;attempt++){
            String hit=eval("(function(){var b=document.querySelector("+quoted+"),r=b.getBoundingClientRect(),"+
                 "x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);"+
                 "return (h&&h.closest('button')===b)?'button':JSON.stringify([x,y,h&&h.id]);})()");
            if(!JSONObject.quote("button").equals(hit))throw new AssertionError(label+" native tap target misses its center: "+hit);
            eval("qaNativeTap.events.length=0;true");
            tap(selector);
            if(waitFor(outcome,12000))return;
            boolean cancelled="true".equals(eval("(function(){var a=qaNativeTap.events;var start=a.find(function(e){return "+
                 "e[0]==='touchstart'&&e[1];});return !!start&&a.some(function(e){"+
                 "return e[0]==='touchcancel'&&e[2]===start[2];});})()"));
            String trace=eval("JSON.stringify(qaNativeTap.events)");
            if(!cancelled||attempt==3)throw new AssertionError(label+" did not occur after native activation: "+trace);
            milestone("Android cancelled the native touch ("+label+"); retrying real input.");
        }
    }
    private String piTrace() throws Exception {
        return eval("JSON.stringify({rect:qaPiBox(),touch:typeof TouchEvent==='function'&&'ontouchstart' in window&&navigator.maxTouchPoints>0,"+
            "hidden:document.hidden,paused:!document.querySelector('#pi-resume').hidden,events:qaPiTouch,"+
            "timeline:qaPiTimeline,now:performance.now(),errors:qaPiErrors})");
    }
    private void zhi() throws Exception {
        phase("load",1);
        load(840,133,2,0); load(766,279,0,0); load(801,194,0,1); load(854,298,1,1);
        phase("unload",1);
        for(int[] p:new int[][]{{2,0},{0,0},{0,1},{1,1}}) unload(p[0],p[1]);
        phase("load",2);
        milestone("First Zhi ferry trip passed");
        load(749,194,0,1); load(865,308,0,0); load(826,134,1,0); load(790,299,2,0);
        phase("unload",2);
        for(int[] p:new int[][]{{2,1},{0,1},{0,0},{2,0}}) unload(p[0],p[1]);
        phase("recognize",2);
        milestone("Both Zhi ferry trips passed");
        gesture(transform("#wh-zhi-scene","[[450,218]]",true),80);
        stage("words");
        for(int i=1;i<=3;i++){
            tap("#wh-zhi-follow [data-action='boat-window']");
            await("document.querySelector('#wh-zhi-follow').dataset.words==='"+i+"'","Zhi word card "+i);
        }
        stage("read"); tap("#wh-zhi-follow [data-action='optional-read']");
        tap("#wh-zhi-follow [data-action='read-next']"); stage("quiz");
        for(int i=0;i<3;i++){
            await("document.querySelector('#wh-zhi-follow').dataset.question==='"+i+"'","Zhi quiz round "+i);
            if(i==0) tap("#wh-zhi-follow [data-action='play-listening']");
            tap("#wh-zhi-follow [data-action='choice-"+(i==2?0:2)+"']");
        }
        stage("write"); write("只"); stage("reward");
        await("!"+saved(62),"Zhi does not save before reward");
        tap("#wh-zhi-follow [data-action='continue']");
    }
    private void load(int x,int y,int c,int r)throws Exception { drag(x,y,418+c*75,142+r*75); }
    private void unload(int c,int r)throws Exception { drag(261+c*75,142+r*75,116,239); }
    private void drag(int x,int y,int u,int v)throws Exception {
        gesture(transform("#wh-zhi-scene","[["+x+","+y+"],["+u+","+v+"]]",true),0);
    }
    private void phase(String p,int trip)throws Exception {
        await("(function(){var s=document.querySelector('#wh-zhi-scene');return !!s&&s.dataset.phase==='"+p+"'&&s.dataset.trip==='"+trip+"';})()", "Zhi "+p+" "+trip);
    }
    private void stage(String p)throws Exception {await(has("#wh-zhi-follow[data-stage='"+p+"']"),"Zhi "+p);}
    private void write(String han)throws Exception {
        await(has("#trace[aria-label='"+han+"字描红田字格']"),han+" writing board");
        for(int i=0;i<5;i++) {
            JSONArray pts=transform("#trace","document.querySelectorAll('#trace .outline')["+i+"].getAttribute('d').match(/-?\\d+(?:\\.\\d+)?/g).reduce(function(a,x,j){if(j%2)a[a.length-1].push(+x);else a.push([+x]);return a;},[])",true);
            gesture(pts,0);
            await("document.querySelectorAll('#trace .outline.ink').length==="+(i+1),han+" stroke "+(i+1));
        }
    }
    private static String saved(int n) {return "((JSON.parse(localStorage.getItem('wordharbor.lesson."+n+"'))||{}).done===true)";}
    private void reload()throws Exception {
        eval("window.wordHarborReady=false;setTimeout(function(){location.reload();},0);true");
        await("window.wordHarborReady===true", "reloaded offline WebView");
    }
    private void reach(String target)throws Exception {
        await(has(".map-pager"),"map returned");
        for(int i=0;i<17;i++) {
            if("true".equals(eval(has(target)))) return;
            if(!"true".equals(eval(has("[data-map-move='1']:enabled")))) break;
            tap("[data-map-move='1']:enabled");
        }
        throw new AssertionError("Map target missing: "+target);
    }
    private JSONArray transform(String selector,String points,boolean svg)throws Exception {
        return new JSONArray(eval("(function(){var s=document.querySelector("+JSONObject.quote(selector)+");return ("+points+").map(function(p){"+
            (svg?"var q=s.createSVGPoint();q.x=p[0];q.y=p[1];q=q.matrixTransform(s.getScreenCTM());return [q.x,q.y];":"var b=s.getBoundingClientRect();return [b.left+p[0]*b.width/s.width,b.top+p[1]*b.height/s.height];")+"});})()"));
    }
    private void tap(String selector)throws Exception {
        await("(function(){var x=document.querySelector("+JSONObject.quote(selector)+");return !!x&&!x.disabled&&x.getClientRects().length>0;})()",selector);
        gesture(new JSONArray(eval("(function(){var b=document.querySelector("+JSONObject.quote(selector)+").getBoundingClientRect();return [[b.left+b.width/2,b.top+b.height/2]];})()")),75);
        SystemClock.sleep(170);
    }
    private void gesture(JSONArray pts,int dwell)throws Exception {
        long start=SystemClock.uptimeMillis(); JSONArray a=pts.getJSONArray(0);
        send(MotionEvent.ACTION_DOWN,start,a.getDouble(0),a.getDouble(1));
        for(int i=1;i<pts.length();i++) {
            JSONArray b=pts.getJSONArray(i);
            for(int j=1;j<=6;j++) {
                send(MotionEvent.ACTION_MOVE,start,a.getDouble(0)+(b.getDouble(0)-a.getDouble(0))*j/6,a.getDouble(1)+(b.getDouble(1)-a.getDouble(1))*j/6);
                SystemClock.sleep(28);
            }
            a=b;
        }
        if(dwell>0) SystemClock.sleep(dwell);
        send(MotionEvent.ACTION_UP,start,a.getDouble(0),a.getDouble(1));
    }
    private void send(int action,long start,double x,double y) {
        float density=getTargetContext().getResources().getDisplayMetrics().density;
        int[] location=new int[2];
        runOnMainSync(()->find(activity.getWindow().getDecorView()).getLocationOnScreen(location));
        MotionEvent.PointerProperties finger=new MotionEvent.PointerProperties();
        finger.id=0; finger.toolType=MotionEvent.TOOL_TYPE_FINGER;
        MotionEvent.PointerCoords point=new MotionEvent.PointerCoords();
        point.x=location[0]+(float)x*density; point.y=location[1]+(float)y*density;
        point.pressure=action==MotionEvent.ACTION_UP?0:1; point.size=0.1f;
        MotionEvent e=MotionEvent.obtain(start,SystemClock.uptimeMillis(),action,1,
            new MotionEvent.PointerProperties[]{finger},new MotionEvent.PointerCoords[]{point},
            0,0,1,1,0,0,InputDevice.SOURCE_TOUCHSCREEN,0);
        try {
            if(!getUiAutomation().injectInputEvent(e,true)) throw new AssertionError("Android rejected touchscreen event "+action);
        } finally { e.recycle(); }
    }
    private static WebView find(View v) {
        if(v instanceof WebView) return (WebView)v;
        if(v instanceof ViewGroup){ViewGroup g=(ViewGroup)v;for(int i=0;i<g.getChildCount();i++){WebView w=find(g.getChildAt(i));if(w!=null)return w;}}
        return null;
    }
    private static String has(String s){ return "!!document.querySelector("+JSONObject.quote(s)+")"; }
    private String eval(String js)throws Exception {
        CountDownLatch latch=new CountDownLatch(1); AtomicReference<String> result=new AtomicReference<>();
        runOnMainSync(()->{WebView w=find(activity.getWindow().getDecorView());if(w==null){latch.countDown();return;}
            w.evaluateJavascript(js,v->{result.set(v);latch.countDown();});});
        if(!latch.await(20,TimeUnit.SECONDS)) throw new AssertionError("WebView evaluation timed out");return result.get();
    }
    private boolean waitFor(String expression,long millis)throws Exception {
        long end=SystemClock.uptimeMillis()+millis;
        do { if("true".equals(eval(expression)))return true;SystemClock.sleep(300); } while(SystemClock.uptimeMillis()<end);
        return false;
    }
    private void await(String expression,String label)throws Exception {
        if(waitFor(expression,60000))return;
        throw new AssertionError(label+": "+eval("document.body&&document.body.innerText.slice(0,200)"));
    }
}
