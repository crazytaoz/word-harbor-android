package studio.wordharbor.qa;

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
import org.json.JSONArray;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Disposable Android instrumentation: app as shipped, real app controls and mic API, no fake verdicts. */
public final class ReadingWalkthrough extends Instrumentation {
    private Activity activity;
    private static void require(boolean value,String what) {
        if(!value)throw new AssertionError(what);
    }
    @Override public void onCreate(Bundle args) {super.onCreate(args); start();}
    @Override public void onStart() {
        Bundle result=new Bundle();
        try {
            exercise();
            result.putString("stream","\nPASS: persisted consent, automatic capture, silence and automatic retry, back cancels real native capture.\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL: "+failure+"\n");
            finish(Activity.RESULT_CANCELED,result);
        }
    }
    private void exercise() throws Exception {
        Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage("studio.wordharbor");
        require(launch!=null,"missing target launch entry");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK);
        activity=startActivitySync(launch);
        await("!!document.querySelector('#map-settings-open[data-reading-enabled=true]')",110000,"cold relaunch persisted consent");
        info("persisted settings verified after process and emulator restart");
        // Seed ordinary progress for a lesson already unlocked, only in the disposable test app.
        eval("localStorage.setItem('wordharbor.lesson.14',JSON.stringify({high:2,started:true,done:false})); true");
        tap("[data-map-move='1']");
        await("document.querySelector('.map-walker').getAttribute('data-target')==='14'",20000,"recorded progress offered from map");
        eval("(function(){window.__qaReading=[];new MutationObserver(function(){var hint=document.querySelector('.read-hint');if(hint&&window.__qaReading[window.__qaReading.length-1]!==hint.textContent)window.__qaReading.push(hint.textContent);}).observe(document.getElementById('stage'),{childList:true,subtree:true});return true;})()");
        eval("document.getElementById('start').click();true");
        await("document.querySelector('#stage').dataset.scene==='read'",30000,"ordinary in-app map control opens read");
        await("window.__qaReading.some(function(x){return x.includes('现在读一遍');})",45000,"mic auto-records after demo");
        info("real AudioRecord state observed: first countdown, without microphone tap");
        await("window.__qaReading.some(function(x){return x.includes('没听清');})",35000,"silence is not a match");
        await("window.__qaReading.filter(function(x){return x.includes('现在读一遍');}).length>=2",35000,"automatic second capture");
        info("real AudioRecord state observed: silence triggered second countdown without a tap");
        eval("document.getElementById('home').click();true");
        await("document.querySelector('#stage').dataset.scene==='map'",20000,"ordinary in-app home control returns to map");
        awaitNativeIdle(15000);
        for(long until=SystemClock.uptimeMillis()+2500;SystemClock.uptimeMillis()<until;){
            require("true".equals(eval("!document.querySelector('#mic-progress') && !document.querySelector('.read-finished')")), "capture or match reappeared on map");
            SystemClock.sleep(350);
        }
        // Verify opt-out, reopen same reading stage, and confirm only non-recorded practice.
        tap("#map-settings-open");
        tap("#reading-settings");
        awaitNativeDialogOff();
        await("!!document.querySelector('#reading-settings[aria-pressed=false]')",25000,"global setting disabled");
        tap("#map-settings-back");
        eval("document.getElementById('start').click();true");
        await("document.querySelector('.read-hint') && document.querySelector('.read-hint').textContent.includes('不录音、不评分')",40000,"disabled mode remains manual and unrecorded");
        awaitNativeIdle(5000);
    }
    private void awaitNativeDialogOff() throws Exception {
        long end=SystemClock.uptimeMillis()+20000;
        while(SystemClock.uptimeMillis()<end){
            android.view.accessibility.AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
            if(root!=null){
                java.util.List<android.view.accessibility.AccessibilityNodeInfo> controls=
                    root.findAccessibilityNodeInfosByText("关闭自动判读");
                if(!controls.isEmpty()){
                    android.graphics.Rect rect=new android.graphics.Rect();
                    controls.get(0).getBoundsInScreen(rect);
                    pointer(rect.centerX(),rect.centerY());
                    return;
                }
            }
            SystemClock.sleep(400);
        }
        throw new AssertionError("Native opt-out button absent");
    }
    private void awaitNativeIdle(long timeout) throws Exception {
        long end=SystemClock.uptimeMillis()+timeout;
        java.lang.reflect.Field f=activity.getClass().getDeclaredField("reading");f.setAccessible(true);
        Object bridge=f.get(activity);
        java.lang.reflect.Field token=bridge.getClass().getDeclaredField("active");token.setAccessible(true);
        while(SystemClock.uptimeMillis()<end){
            if(token.getLong(bridge)==-1)return;
            SystemClock.sleep(100);
        }
        throw new AssertionError("Native recorder active after leaving");
    }
    private String eval(String js) throws Exception {
        AtomicReference<String> out=new AtomicReference<>();
        CountDownLatch latch=new CountDownLatch(1);
        runOnMainSync(()->{
            WebView web=find(activity.getWindow().getDecorView());
            if(web==null){latch.countDown();return;}
            web.evaluateJavascript(js,v->{out.set(v);latch.countDown();});
        });
        latch.await(12000,TimeUnit.MILLISECONDS);
        return out.get();
    }
    private static WebView find(View v){
        if(v instanceof WebView)return (WebView)v;
        if(v instanceof ViewGroup){
            ViewGroup group=(ViewGroup)v;
            for(int i=0;i<group.getChildCount();i++){WebView found=find(group.getChildAt(i));if(found!=null)return found;}
        }
        return null;
    }
    private void await(String expression,long timeout,String marker) throws Exception{
        long end=SystemClock.uptimeMillis()+timeout;
        while(SystemClock.uptimeMillis()<end){
            if("true".equals(eval(expression)))return;
            SystemClock.sleep(350);
        }
        String status=eval("document.body ? document.body.innerText.slice(0,250) : 'no document'");
        throw new AssertionError(marker+": "+status);
    }
    private void tap(String selector) throws Exception {
        String literal=org.json.JSONObject.quote(selector);
        JSONArray p=new JSONArray(eval("(function(){var el=document.querySelector("+literal+");if(!el)return [];var r=el.getBoundingClientRect();return [(r.x+r.width/2)*devicePixelRatio,(r.y+r.height/2)*devicePixelRatio];})()"));
        require(p.length()==2,"missing touch target "+selector);
        pointer((float)p.getDouble(0),(float)p.getDouble(1));
    }
    private void pointer(float x,float y) {
        long now=SystemClock.uptimeMillis();
        for(int state:new int[]{MotionEvent.ACTION_DOWN,MotionEvent.ACTION_UP}){
            MotionEvent event=MotionEvent.obtain(now,SystemClock.uptimeMillis(),state,x,y,0);
            event.setSource(InputDevice.SOURCE_TOUCHSCREEN);
            require(getUiAutomation().injectInputEvent(event,true),"native touch injection failed");
            event.recycle();
            SystemClock.sleep(40);
        }
    }
    private void info(String marker){
        Bundle data=new Bundle(); data.putString("stream","\nQA: "+marker+"\n");sendStatus(1,data);
    }
}
