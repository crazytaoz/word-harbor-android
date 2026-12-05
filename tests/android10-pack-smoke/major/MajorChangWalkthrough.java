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

/** Offline Chang acceptance against the compiled Android major candidate, never user data. */
public final class MajorChangWalkthrough extends Instrumentation {
    private Activity activity;
    private void milestone(String label) {
        android.util.Log.i("ChangNativeQA", label);
        Bundle status=new Bundle();
        status.putString("stream", "\nChang QA: "+label+"\n");
        sendStatus(2,status);
    }
    @Override public void onCreate(Bundle args) {super.onCreate(args); start();}
    @Override public void onStart(){
        Bundle result=new Bundle();
        try {
            exercise();
            result.putString("stream","\nPASS native 1.3 Chang: real drag placements in all three trays, recognition, three reading words and three juice rounds, reached writing.\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL native 1.3 Chang: "+failure+"\n");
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
        await("!!document.querySelector('.kicker')&&document.querySelector('.kicker').textContent.includes('/ 57')"+
            "&&!!document.querySelector('.update-link')",120000,"Chang is on the 57-character production map");
        eval("(function(){window.qaAudio=[];var play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){"+
            "this.addEventListener('ended',function(){qaAudio.push(this.src.split('/').pop());},{once:true});"+
            "return play.apply(this,arguments);};return true;})()");
        String findChang="(function(){var stage=document.getElementById('stage');"+
            "if(!stage)return false;if(stage.dataset.scene!=='map')return stage.dataset.lesson==='57';"+
            "var button=document.querySelector(\".maptrack [data-node='56']+[data-node='57'] button[data-lesson='57']\");"+
            "if(button){button.click();return false;}var next=document.querySelector(\"[data-map-move='1']:enabled\");"+
            "if(next)next.click();return false;})()";
        await(findChang,60000,"open Chang after Gong on the real map");
        milestone("opened Chang on the production course map");
        String[][] trays={
            {"clothes","chang-guide","mixed-wide","sock-tiny","sock-wide","shirt","mixed-tall"},
            {"candy","chang-candy","pop","star","bean","wrapped","cane"},
            {"blocks","chang-blocks","G","V","B","P","A","C","H","Y"}
        };
        for(String[] tray:trays){
            milestone("starting "+tray[0]+" tray");
            await(present("[data-chang-round='"+tray[0]+"']"),22000,"cargo tray "+tray[0]);cue(tray[1]);
            for(int i=2;i<tray.length;i++){
                String id=tray[i];
                drag("[data-chang-piece='"+id+"']","[data-chang-slot='"+id+"']");
                await(present("[data-chang-slot='"+id+"'].filled")+
                    (i==tray.length-1?"||!"+present("[data-chang-round='"+tray[0]+"']"):""),11000,"native matching "+id);
            }
        }
        milestone("all trays completed; validating recognition cues");
        for(String name:new String[]{"chang-chang","chang-factory","chang-vehicle-factory","chang-sentence"}){
            await(present("[data-chang-next]:enabled"),17000,"recognize "+name);
            click("[data-chang-next]");cue(name);
        }
        milestone("validating the three reading cards");
        await(present(".chang-reading"),22000,"original candy factory reading scene");
        for(String word:new String[]{"厂","工厂","车厂"}){
            await("(function(){var m=document.querySelector('[data-mic]');var w=document.querySelector('.floating-word');"+
                "return !!m&&!m.disabled&&!!w&&w.textContent.trim()==="+org.json.JSONObject.quote(word)+";})()",
                22000,"plain microphone practice "+word);
            click("[data-mic]");
        }
        milestone("validating the three juice questions");
        for(String choices:new String[]{"飞厂中伞","爸伞妈厂","画厂妈中"}){
            await("(function(){var c=document.querySelectorAll('.chang-quiz [data-answer]:enabled');"+
                "return Array.from(c).map(function(x){return x.textContent;}).join('')==="+org.json.JSONObject.quote(choices)+";})()",
                22000,"juice question "+choices);
            if(!"true".equals(eval("(function(){var x=document.querySelector('.chang-quiz [data-answer=厂]:enabled');"+
                "if(!x)return false;x.click();return !!document.querySelector('.chang-stream');})()")))
                throw new AssertionError("correct response does not release juice "+choices);
        }
        await(present(".chang-coral")+"&&"+present("#trace"),20000,"writing scene after three rounds");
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
                    android.util.Log.e("ChangNativeQA","Cannot inspect the real startup overlay",e);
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
    private void drag(String source,String slot)throws Exception{
        String encoded=eval("(function(){function mid(sel){var b=document.querySelector(sel).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];}"+
                "return mid("+org.json.JSONObject.quote(source)+").concat(mid("+org.json.JSONObject.quote(slot)+"));})()");
        org.json.JSONArray points=new org.json.JSONArray(encoded);
        float density=getTargetContext().getResources().getDisplayMetrics().density;
        long started=SystemClock.uptimeMillis();
        for(int i=0;i<=12;i++){
            int action=i==0?android.view.MotionEvent.ACTION_DOWN:i==12?android.view.MotionEvent.ACTION_UP:android.view.MotionEvent.ACTION_MOVE;
            float x=(float)(points.getDouble(0)+(points.getDouble(2)-points.getDouble(0))*i/12)*density;
            float y=(float)(points.getDouble(1)+(points.getDouble(3)-points.getDouble(1))*i/12)*density;
            android.view.MotionEvent ev=android.view.MotionEvent.obtain(started,SystemClock.uptimeMillis(),action,x,y,0);
            ev.setSource(android.view.InputDevice.SOURCE_TOUCHSCREEN);
            runOnMainSync(()->find(activity.getWindow().getDecorView()).dispatchTouchEvent(ev));
            ev.recycle();SystemClock.sleep(30);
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
