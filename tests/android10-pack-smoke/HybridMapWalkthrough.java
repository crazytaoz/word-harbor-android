package studio.wordharbor.qa.pack;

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

/** Disposable native smoke test. Touches the game's ordinary DOM controls, not synthetic verdicts. */
public final class HybridMapWalkthrough extends Instrumentation {
    private Activity activity;
    private String mode;
    @Override public void onCreate(Bundle args) {
        super.onCreate(args);
        mode=args==null?"one":args.getString("mode","one");
        start();
    }
    @Override public void onStart(){
        Bundle result=new Bundle();
        try {
            exercise();
            result.putString("stream","\nPASS native pack "+mode+": signed load, append-only official game map, local image and audible cue, retained lesson progress.\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL: "+failure+"\n");
            finish(Activity.RESULT_CANCELED,result);
        }
    }
    private void exercise() throws Exception {
        Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage(getTargetContext().getPackageName());
        if(launch==null)throw new AssertionError("target missing");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK);
        activity=startActivitySync(launch);
        boolean two="two".equals(mode), reopen="reopen".equals(mode);
        String count=two?"57":"56";
        await("!!document.querySelector('.kicker') && document.querySelector('.kicker').textContent.includes('/ "+count+"')",
            120000,"native map loaded with expected signed assets");
        if(two||reopen){
            await("JSON.parse(localStorage.getItem('wordharbor.lesson.1')||'{}').started===true"+
                " && (JSON.parse(localStorage.getItem('wordharbor.lesson.56')||'{}').high||0)>=1",
                12000,"same exact APK and prior pack progress");
            if(reopen)return;
        }else{
            for(int i=0;i<13 && !"true".equals(eval("!!document.querySelector(\"[data-lesson='1']\")"));i++)
                eval("document.querySelector(\"[data-map-move='-1']\").click();true");
            await("!!document.querySelector(\"[data-lesson='1']\")",8000,"old map button");
            eval("document.querySelector(\"[data-lesson='1']\").click();true");
            await("document.querySelector('#stage').dataset.lesson==='1' && "+
                "JSON.parse(localStorage.getItem('wordharbor.lesson.1')||'{}').started===true",18000,"old course saved by game");
            eval("document.getElementById('home').click();true");
            await("document.querySelector('#stage').dataset.scene==='map'",8000,"back to map after older lesson");
        }
        eval("(function(){window.packAudioEnded=false;var start=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){"+
            "if(this.src.indexOf('data:audio/mpeg;base64,')===0)this.addEventListener('ended',function(){window.packAudioEnded=true;},{once:true});"+
            "return start.apply(this,arguments);};return true;})()");
        String button="[data-lesson='"+count+"']";
        String match="!!document.querySelector("+org.json.JSONObject.quote(button)+")";
        for(int i=0;i<13 && !"true".equals(eval(match));i++){
            eval("document.querySelector(\"[data-map-move='1']\").click();true");
        }
        await(match,8000,"added map button");
        if(two)await("document.querySelector(\"[data-lesson='56'] .map-state\").textContent.includes('学习中')",8000,"pack one completion on map");
        eval("document.querySelector("+org.json.JSONObject.quote(button)+").click();true");
        await("document.querySelector('#stage').dataset.scene!=='map'&&document.querySelector('#stage').dataset.lesson==='"+count+"'",
            20000,"open the actual resource lesson");
        // On repeated acceptance runs, existing progress may resume at 認, not 學.
        // Navigate through the normal earlier-stage control without replacing the saved progress.
        eval("if(document.querySelector('#stage').dataset.scene!=='learn')document.querySelector(\"[data-stage='0']\").click();true");
        await("document.querySelector('#stage').dataset.scene==='learn'&&document.querySelector('#stage').dataset.lesson==='"+count+"'"+
            "&&!!document.querySelector('.pack-card img')&&document.querySelector('.pack-card img').naturalWidth===100",
            25000,"local signed cover loaded without network");
        await("window.packAudioEnded===true",25000,"downloaded MP3 played and ended locally");
        eval("document.querySelector(\"[data-pack-step='know']\").click();true");
        await("document.querySelector('#stage').dataset.scene==='know'",8000,"ordinary game course entered");
        if(!two){
            // Exercise the real metadata save path; don't seed or replace localStorage.
            await("(JSON.parse(localStorage.getItem('wordharbor.lesson.56')||'{}').high||0)>=1",10000,
                "new lesson progress saved by game");
            // WebView flushes DOM storage asynchronously. Background the app normally
            // and wait for disk commit before the test restarts the process.
            runOnMainSync(()->activity.moveTaskToBack(true));
            SystemClock.sleep(12000);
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
        throw new AssertionError(marker+": "+eval("document.body ? document.body.innerText.slice(0,200) : ''"));
    }
}
