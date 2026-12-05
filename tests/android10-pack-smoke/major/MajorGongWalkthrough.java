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

/** Offline Gong acceptance against the compiled Android major candidate, never user data. */
public final class MajorGongWalkthrough extends Instrumentation {
    private Activity activity;
    @Override public void onCreate(Bundle args) {super.onCreate(args); start();}
    @Override public void onStart(){
        Bundle result=new Bundle();
        try {
            exercise();
            result.putString("stream","\nPASS native 1.2 Gong: three native WebView scraping gestures, white primer, colored roller, three ice cream rounds, correct course map.\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL native 1.2 Gong: "+failure+"\n");
            finish(Activity.RESULT_CANCELED,result);
        }
    }
    private void exercise() throws Exception {
        Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage(getTargetContext().getPackageName());
        if(launch==null)throw new AssertionError("candidate target missing");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK);
        activity=startActivitySync(launch);
        await("!!document.querySelector('.kicker')&&document.querySelector('.kicker').textContent.includes('/ 56')"+
            "&&!!document.querySelector('.update-link')",120000,"Gong is on the 56-character production map");
        eval("(function(){window.qaAudio=[];var play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){"+
            "this.addEventListener('ended',function(){qaAudio.push(this.src.split('/').pop());},{once:true});"+
            "return play.apply(this,arguments);};return true;})()");
        String button="[data-lesson='56']";
        String has=present(button);
        for(int i=0;i<20&&!"true".equals(eval(has));i++)click("[data-map-move='1']");
        await(present("[data-node='test-55']+[data-node='56']"),10000,"Gong follows Test55");
        click(button);
        await(present("#gong-workroom[data-phase='clean']"),16000,"room and stains");
        cue("gong-guide");
        stroke(.09,.14,.17,.14);stroke(.79,.56,.87,.56);stroke(.34,.83,.43,.83);
        await(present("#gong-workroom[data-phase='primer']"),11000,"real touches erased all three stains");
        cue("gong-primer");
        for(double y:new double[]{.04,.21,.38,.55,.72,.89,.97}){
            if(!"true".equals(eval(present("#gong-workroom[data-phase='primer']"))))break;
            stroke(.03,y,.97,y);
        }
        await(present("#gong-workroom[data-phase='ink']"),11000,"real touches painted white primer");
        cue("gong-color");
        click("[data-gong-ink='yellow']");
        for(double y:new double[]{.04,.21,.38,.55,.72,.89,.97}){
            if(!"true".equals(eval(present("#gong-workroom[data-phase='ink']"))))break;
            stroke(.03,y,.97,y);
        }
        await(present(".gong-know"),14000,"finished coloring and advanced automatically");
        for(String expected:new String[]{"gong-worker","gong-tool","gong-sentence"}){
            await(present("[data-gong-next-known]:enabled"),12000,"next word is touchable");
            click("[data-gong-next-known]");
            cue(expected);
        }
        await(present(".gong-islands"),12000,"original island setting for follow-reading");
        await(present("[data-stage='3']"),8000,"stages in expected order");
        // Reading audio UI is already covered by the browser suite; use the guided
        // normal read controls and then validate the distinct ice cream activity.
        for(String word:new String[]{"工","工人","工具"}){
            await("(function(){var x=document.querySelector('[data-mic]');var w=document.querySelector('.floating-word');"+
                "return !!x&&!x.disabled&&!!w&&w.textContent.trim()==="+org.json.JSONObject.quote(word)+";})()",
                18000,"microphone practice " + word);
            click("[data-mic]");
        }
        await(present(".gong-quiz-controls"),18000,"three completed reading prompts and the ice cream cart");
        for(String choices:new String[]{"飞伞工头","禾中飞工","妈竹工贝"}){
            await("(function(){var c=document.querySelectorAll('.gong-quiz-controls [data-answer]:enabled');"+
                "return Array.from(c).map(function(x){return x.textContent;}).join('')==="+org.json.JSONObject.quote(choices)+";})()",
                14000,"ice cream question "+choices);
            if(!"true".equals(eval("(function(){var x=document.querySelector('.gong-quiz-controls [data-answer=\"工\"]:enabled');"+
                "if(!x)return false;x.click();return !!document.querySelector('.gong-scoop');})()")))
                throw new AssertionError("rabbit scoops after a correct response "+choices);
        }
        await(present(".gong-write #trace, #trace"),17000,"work course reaches writing");
    }
    private void cue(String name)throws Exception{
        await("window.qaAudio.includes("+org.json.JSONObject.quote(name+".mp3")+")",17000,"offline narrated cue "+name);
    }
    private static String present(String selector){return "!!document.querySelector("+org.json.JSONObject.quote(selector)+")";}
    private void click(String selector)throws Exception{
        if(!"true".equals(eval("(function(){var el=document.querySelector("+org.json.JSONObject.quote(selector)+");if(!el)return false;el.click();return true;})()")))
            throw new AssertionError("Could not activate "+selector);
    }
    private void stroke(double fromX,double fromY,double toX,double toY)throws Exception{
        String encoded=eval("(function(){var b=document.querySelector('.gong-paint').getBoundingClientRect();return [b.x,b.y,b.width,b.height];})()");
        org.json.JSONArray box=new org.json.JSONArray(encoded);
        float d=getTargetContext().getResources().getDisplayMetrics().density;
        float left=(float)box.getDouble(0)*d,top=(float)box.getDouble(1)*d;
        float w=(float)box.getDouble(2)*d,h=(float)box.getDouble(3)*d;
        runOnMainSync(()->activity.getWindow().getDecorView().requestFocus());
        long started=SystemClock.uptimeMillis();
        for(int i=0;i<=8;i++){
            float x=left+(float)(fromX+(toX-fromX)*i/8)*w,y=top+(float)(fromY+(toY-fromY)*i/8)*h;
            int action=i==0?android.view.MotionEvent.ACTION_DOWN:i==8?android.view.MotionEvent.ACTION_UP:android.view.MotionEvent.ACTION_MOVE;
            android.view.MotionEvent event=android.view.MotionEvent.obtain(started,SystemClock.uptimeMillis(),action,x,y,0);
            event.setSource(android.view.InputDevice.SOURCE_TOUCHSCREEN);
            // Deliver in local coordinates to the app's own native WebView, not
            // across the OS input boundary. Chromium generates normal touch events.
            runOnMainSync(()->find(activity.getWindow().getDecorView()).dispatchTouchEvent(event));
            event.recycle();SystemClock.sleep(45);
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
        runOnMainSync(()->{
            WebView web=find(activity.getWindow().getDecorView());
            if(web==null){latch.countDown();return;}
            web.evaluateJavascript(js,v->{result.set(v);latch.countDown();});
        });
        latch.await(10000,TimeUnit.MILLISECONDS);return result.get();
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
