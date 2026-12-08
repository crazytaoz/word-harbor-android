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

/** Runs on an isolated Android 10 device after exercising and updating the prior signed build. */
public final class MajorAssessmentUpgrade extends Instrumentation {
    private Activity activity;
    @Override public void onCreate(Bundle args) {super.onCreate(args); start();}
    @Override public void onStart(){
        Bundle result=new Bundle();
        try {
            exercise();
            result.putString("stream","\nPASS native 1.1 upgrade: actual old Test50 progress survived, 7 new map quizzes and all 35 offline cues verified.\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL native 1.1 upgrade: "+failure+"\n");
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
        await(saved(50),10000,"actual prior APK's Test50 result persisted through adb install -r");
        eval("(function(){window.nativeCues=[];var play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){"+
            "this.addEventListener('ended',function(){nativeCues.push(this.src.split('/').pop());},{once:true});"+
            "return play.apply(this,arguments);};return true;})()");
        int[] numbers={10,15,20,25,30,35,40}, before={9,15,20,25,30,35,39}, after={11,16,21,26,31,36,41};
        String[] glyph={"火风雨田石","人个上目耳","下手鸟日大","花气一天虫","二三土牛四","马足刀五力","女车六牙七"};
        String[] cueGroups={"fire-huo wind-feng rain-yu field-tian stone-shi","person-ren ge-ge shang-shang mu er","xia shou niao ri da",
            "hua qi yi tian chong","two-er three-san soil-tu niu four-si","horse-ma foot-zu knife-dao five-wu power-li","girl-nv car-che six-liu tooth-ya seven-qi"};
        String[] feedback={".assessment-light-match .lan-post.just-lit",".assessment-light-match .tr-window.just-lit",
            ".assessment-library-match .al-check",".assessment-capsule-match .ac-prize",
            ".assessment-pour",".assessment-gondola-match .ga-cabin-rider",".assessment-light-match .tr-window.just-lit[y=\"178\"]"};
        for(int k=0;k<numbers.length;k++){
            final int test=numbers[k];
            String context="[data-node='"+before[k]+"']+[data-node='test-"+test+"']+[data-node='"+after[k]+"']";
            for(int j=0;j<20&&"true".equals(eval("!!document.querySelector(\"[data-map-move='-1']:not(:disabled)\")"));j++)
                click("[data-map-move='-1']");
            for(int j=0;j<20&&!"true".equals(eval(present(context)))&&"true".equals(eval("!!document.querySelector(\"[data-map-move='1']:not(:disabled)\")"));j++)
                click("[data-map-move='1']");
            await(present(context),10000,"neighbors for Test"+test);
            eval("window.nativeCues.length=0;true");
            click("[data-assessment='test-"+test+"']");
            String[] cues=cueGroups[k].split(" ");
            for(int step=0;step<5;step++){
                int question=step+1;
                await("!!document.querySelector('.assessment-count')&&document.querySelector('.assessment-count').textContent==='0"+question+
                    "/05'&&window.nativeCues.includes('"+cues[step]+".mp3')",22000,"Test"+test+" question "+question+" offline cue ended");
                click("[data-assessment-choice='"+glyph[k].charAt(step)+"']");
                await(present(feedback[k]),8000,"Test"+test+" question "+question+" visual feedback");
            }
            await("!!document.querySelector('.assessment-result')&&document.querySelector('.assessment-result').textContent.includes('100%')",
                18000,"Test"+test+" score");
            click("[data-assessment-next]");
            await("document.querySelector('#stage').dataset.scene==='map'&&"+saved(test)+"&&"+saved(50),14000,"Test"+test+" stored 5/5 plus prior Test50");
            android.util.Log.i("WordHarborAssessmentQA","PASS Test"+test+" five offline cues and persistent result");
        }
    }
    private static String present(String selector){return "!!document.querySelector("+org.json.JSONObject.quote(selector)+")";}
    private void click(String selector)throws Exception{
        if(!"true".equals(eval("(function(){var el=document.querySelector("+org.json.JSONObject.quote(selector)+");if(!el)return false;el.click();return true;})()")))
            throw new AssertionError("Could not activate "+selector);
    }
    private static String saved(int number){
        return "JSON.parse(localStorage.getItem('wordharbor.assessment.test-"+number+"')||'{}').best===5";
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
