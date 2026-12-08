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

/** Offline Test 50 acceptance against the compiled Android major candidate, never user data. */
public final class MajorQuizWalkthrough extends Instrumentation {
    private Activity activity;
    @Override public void onCreate(Bundle args) {super.onCreate(args); start();}
    @Override public void onStart(){
        Bundle result=new Bundle();
        try {
            exercise();
            result.putString("stream","\nPASS native major Test 50: exact map order, five audible cues, capsule results 100%, independent progress.\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL native major Test 50: "+failure+"\n");
            finish(Activity.RESULT_CANCELED,result);
        }
    }
    private void exercise() throws Exception {
        Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage(getTargetContext().getPackageName());
        if(launch==null)throw new AssertionError("candidate target missing");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK);
        activity=startActivitySync(launch);
        await("!!document.querySelector('.kicker')&&document.querySelector('.kicker').textContent.includes('/ 55')"+
            "&&!!document.querySelector('#map-settings-open[data-reading-enabled=false]')&&!!document.querySelector('.update-link')",120000,
            "formal 55-course map with updates and opt-in reading");
        eval("(function(){window.test50Cues=[];var play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){"+
            "this.addEventListener('ended',function(){window.test50Cues.push(this.src.split('/').pop());},{once:true});"+
            "return play.apply(this,arguments);};return true;})()");
        String button="[data-assessment='test-50']";
        String hasButton="!!document.querySelector("+org.json.JSONObject.quote(button)+")";
        for(int i=0;i<13 && !"true".equals(eval(hasButton));i++)
            eval("document.querySelector(\"[data-map-move='1']\").click();true");
        await(hasButton,10000,"Test 50 visible on real map");
        await("!!document.querySelector(\"[data-node='51'] + [data-node='test-50'] + [data-node='52']\")",
            10000,"Test 50 between 爸 and 妈");
        eval("document.querySelector("+org.json.JSONObject.quote(button)+").click();true");
        await("!!document.querySelector('.assessment-capsule .ac-machine')",10000,"actual capsule game");
        String[] glyph={"贝","竹","禾","画","爸"}, cues={"shell-bei","bamboo-zhu","grain-he","paint-hua","dad-ba"};
        for(int i=0;i<glyph.length;i++){
            int question=i+1;
            await("document.querySelector('.assessment-count').textContent==='0"+question+"/05'"+
                "&&window.test50Cues.includes('"+cues[i]+".mp3')",18000,"question "+question+" offline cue ended");
            eval("document.querySelector(\"[data-assessment-choice='"+glyph[i]+"']\").click();true");
            await("!!document.querySelector('.assessment-capsule-match .ac-prize')",14000,"capsule feedback "+question);
        }
        await("!!document.querySelector('.assessment-result')&&document.querySelector('.assessment-result').textContent.includes('100%')",
            18000,"five correct, rendered result");
        eval("document.querySelector('[data-assessment-next]').click();true");
        await("document.querySelector('#stage').dataset.scene==='map'"+
            "&& JSON.parse(localStorage.getItem('wordharbor.assessment.test-50')||'{}').best===5",14000,
            "returned to map and stored 5/5 result");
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
