package studio.wordharbor.qa.major;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Offline Nan acceptance against the compiled Android major candidate, never user data. */
public final class MajorNanWalkthrough extends Instrumentation {
    private Activity activity;
    private void milestone(String label) {
        android.util.Log.i("NanNativeQA", label);
        Bundle status=new Bundle();
        status.putString("stream", "\nNan QA: "+label+"\n");
        sendStatus(2,status);
    }
    @Override public void onCreate(Bundle args) {super.onCreate(args); start();}
    @Override public void onStart(){
        Bundle result=new Bundle();
        try {
            exercise();
            result.putString("stream","\nPASS native 1.4 Nan: three single-finger taps on the basketball court after observing the timed round, recognition, three reading gates, three capsule prizes and seven strokes.\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL native 1.4 Nan: "+failure+"\n");
            finish(Activity.RESULT_CANCELED,result);
        }
    }
    private void exercise() throws Exception {
        Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage(getTargetContext().getPackageName());
        if(launch==null)throw new AssertionError("candidate target missing");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK);
        activity=startActivitySync(launch);
        milestone("activity started");
        awaitNativeReady();
        milestone("local game is visible without the startup panel");
        await("!!document.querySelector('.kicker')&&document.querySelector('.kicker').textContent.includes('/ 58')"+
            "&&!!document.querySelector('.update-link')",120000,"Nan is on the 58-character production map");
        eval("(function(){window.qaAudio=[];var play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){"+
            "this.addEventListener('ended',function(){qaAudio.push(this.src.split('/').pop());},{once:true});"+
            "return play.apply(this,arguments);};return true;})()");
        String findNan="(function(){var stage=document.getElementById('stage');"+
            "if(!stage)return false;if(stage.dataset.scene!=='map')return stage.dataset.lesson==='58';"+
            "var button=document.querySelector(\".maptrack [data-node='57']+[data-node='58'] button[data-lesson='58']\");"+
            "if(button){button.click();return false;}var next=document.querySelector(\"[data-map-move='1']:enabled\");"+
            "if(next)next.click();return false;})()";
        await(findNan,75000,"open Nan after Chang on the real map");
        await(present("#nan-basketball"),27000,"the Nan basketball court");
        milestone("playing the basketball court");
        await("(function(){var e=document.querySelector('#nan-basketball');return !!e&&e.dataset.nanState==='open';})()",15000,"timed round opened");
        await("document.querySelector('.nan-prompt').textContent.indexOf('一直亮')!==-1",42000,"assistance appeared after two missed windows");
        for(int i=0;i<3;i++){
            final String selector="[data-nan-beat='"+i+"']:enabled";
            await(present(selector),20000,"native basketball target "+i);
            SystemClock.sleep(1750); // Deliberately exceeds the initial timed window.
            String at=eval("(function(){var b=document.querySelector("+org.json.JSONObject.quote(selector)+");if(!b)return null;"+
                "var r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()");
            if(at==null||!at.startsWith("["))throw new AssertionError("Assisted target did not wait: "+i);
            touch(new org.json.JSONArray(at));
            milestone("dispatched touchscreen basketball tap "+(i+1));
        }
        await(present("[data-nan-next]:enabled"),15000,"native taps completed basketball");
        for(String name:new String[]{"nan-han","nan-man","nan-voice","nan-sentence"}){
            await(present("[data-nan-next]:enabled"),22000,"recognize "+name);
            click("[data-nan-next]");cue(name);
        }
        milestone("validating three reading gates");
        for(String word:new String[]{"男","男人","男声"}){
            await("(function(){var m=document.querySelector('[data-mic]');var w=document.querySelector('.floating-word');"+
                "return !!m&&!m.disabled&&!!w&&w.textContent.trim()==="+org.json.JSONObject.quote(word)+";})()",
                28000,"plain microphone practice "+word);
            click("[data-mic]");
        }
        milestone("validating all capsule prizes");
        String[][] q={{"爸伞工男","bear"},{"中飞男伞","toy-car"},{"男工中禾","yellow"}};
        for(String[] round:q){
            await("(function(){var c=document.querySelectorAll('.nan-quiz-controls [data-answer]:enabled');"+
                "return Array.from(c).map(function(x){return x.textContent;}).join('')==="+org.json.JSONObject.quote(round[0])+";})()",
                28000,"capsule question "+round[0]);
            click(".nan-quiz-controls [data-answer='男']:enabled");
            await(present(".nan-quiz-art[data-nan-prize='"+round[1]+"'] .ear-reward"),7500,"capsule prize "+round[1]);
        }
        await(present(".nan-coral")+"&&"+present("#trace"),23000,"pink writing stage after three prizes");
        for(int i=0;i<7;i++){
            int step=i+1;
            await("(function(){var k=document.querySelector('.writebar .kicker');return !!k&&k.textContent.indexOf('第 "+step+" /')!==-1;})()",10000,"stroke "+step);
            String poly=eval("(function(){var svg=document.getElementById('trace'),p=svg.querySelectorAll('.outline')["+i+"],m=svg.getScreenCTM();"+
                "return Array.from({length:25},function(_,n){var pt=p.getPointAtLength(p.getTotalLength()*n/24),q=svg.createSVGPoint();"+
                "q.x=pt.x;q.y=pt.y;q=q.matrixTransform(m);return [q.x,q.y];});})()");
            gesture(new org.json.JSONArray(poly));
        }
        await("document.getElementById('stage').dataset.scene==='win'&&JSON.parse(localStorage.getItem('wordharbor.lesson.58')).done",22000,"Nan completion stored");
    }
    private void awaitNativeReady() throws Exception {
        long end=SystemClock.uptimeMillis()+210000L;
        while(SystemClock.uptimeMillis()<end){
            CountDownLatch latch=new CountDownLatch(1);
            AtomicReference<Boolean> shown=new AtomicReference<>(false);
            activity.runOnUiThread(()->{
                try {
                    java.lang.reflect.Field field=activity.getClass().getDeclaredField("panel");
                    field.setAccessible(true);
                    shown.set(((View)field.get(activity)).getVisibility()==View.GONE);
                } catch (ReflectiveOperationException e) {
                    android.util.Log.e("NanNativeQA","Cannot inspect the real startup overlay",e);
                } finally {
                    latch.countDown();
                }
            });
            if(latch.await(5,TimeUnit.SECONDS)&&shown.get())return;
            SystemClock.sleep(350);
        }
        throw new AssertionError("Native loading/error overlay never cleared");
    }
    private void cue(String name)throws Exception{
        await("window.qaAudio.includes("+org.json.JSONObject.quote(name+".mp3")+")",17000,"offline narrated cue "+name);
    }
    private static String present(String selector){return "!!document.querySelector("+org.json.JSONObject.quote(selector)+")";}
    private void click(String selector)throws Exception{
        if(!"true".equals(eval("(function(){var el=document.querySelector("+org.json.JSONObject.quote(selector)+");if(!el)return false;el.click();return true;})()")))
            throw new AssertionError("Could not activate "+selector);
    }
    private void touch(org.json.JSONArray point)throws Exception{
        org.json.JSONArray path=new org.json.JSONArray();path.put(point);path.put(point);
        gesture(path);
    }
    private void gesture(org.json.JSONArray path)throws Exception{
        float density=getTargetContext().getResources().getDisplayMetrics().density;
        long started=SystemClock.uptimeMillis();
        for(int i=0;i<path.length();i++){
            int action=i==0?android.view.MotionEvent.ACTION_DOWN:i==path.length()-1?android.view.MotionEvent.ACTION_UP:android.view.MotionEvent.ACTION_MOVE;
            org.json.JSONArray point=path.getJSONArray(i);
            android.view.MotionEvent ev=android.view.MotionEvent.obtain(started,SystemClock.uptimeMillis(),action,(float)point.getDouble(0)*density,(float)point.getDouble(1)*density,0);
            ev.setSource(android.view.InputDevice.SOURCE_TOUCHSCREEN);
            runOnMainSync(()->find(activity.getWindow().getDecorView()).dispatchTouchEvent(ev));
            ev.recycle();
            SystemClock.sleep(26);
        }
    }
    private static WebView find(View v){
        if(v instanceof WebView)return (WebView)v;
        if(v instanceof ViewGroup){
            ViewGroup group=(ViewGroup)v;
            for(int i=0;i<group.getChildCount();i++){
                WebView web=find(group.getChildAt(i));if(web!=null)return web;
            }
        }
        return null;
    }
    private String eval(String js)throws Exception{
        CountDownLatch latch=new CountDownLatch(1);
        AtomicReference<String> result=new AtomicReference<>();
        activity.runOnUiThread(()->{
            WebView web=find(activity.getWindow().getDecorView());
            if(web==null){latch.countDown();return;}
            web.evaluateJavascript(js,v->{result.set(v);latch.countDown();});
        });
        latch.await(20000,TimeUnit.MILLISECONDS);return result.get();
    }
    private void await(String expression,long timeout,String marker)throws Exception {
        long end=SystemClock.uptimeMillis()+timeout;
        while(SystemClock.uptimeMillis()<end){
            if("true".equals(eval(expression)))return;
            SystemClock.sleep(300);
        }
        throw new AssertionError(marker+": "+eval("document.body ? document.body.innerText.slice(0,250) : ''"));
    }
}
