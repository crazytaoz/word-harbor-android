package studio.wordharbor.qa.https;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.graphics.Rect;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.accessibility.AccessibilityNodeInfo;
import android.webkit.WebView;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Runs ordinary native dialogs against a loopback-only TLS test APK; no user or production service. */
public final class HybridHttpsWalkthrough extends Instrumentation {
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
            result.putString("stream","\nPASS HTTPS validation scenario "+mode+"\n");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("stream","\nFAIL HTTPS scenario "+mode+": "+failure+"\n");
            finish(Activity.RESULT_CANCELED,result);
        }
    }
    private void exercise() throws Exception {
        Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage(getTargetContext().getPackageName());
        if(launch==null)throw new AssertionError("target missing");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK);
        activity=startActivitySync(launch);
        String before=mode.equals("one")||mode.equals("direct")?"55":mode.equals("stale")?"57":"56";
        await(mapCount(before),110000,"base map " +before);
        // Launch the real native download panel. The separate DOM touch QA
        // tests the route; here the same native controller is selected deterministically.
        java.lang.reflect.Field field=activity.getClass().getDeclaredField("courses");
        field.setAccessible(true);
        Object controller=field.get(activity);
        if(controller==null)throw new AssertionError("missing native update controller");
        java.lang.reflect.Method method=controller.getClass().getDeclaredMethod("check");
        method.setAccessible(true);
        runOnMainSync(()->{
            try{method.invoke(controller);}
            catch(Exception e){throw new IllegalStateException(e);}
        });
        if(mode.equals("stale")){
            awaitUi("没有新的资源包",65000);
            tapLabel("好",12000);
            await(mapCount("57"),8000,"rollback keeps latest two courses");
            return;
        }
        awaitUi("发现课程资源包",65000);
        tapLabel("下载",12000);
        if(mode.equals("bad")){
            awaitUi("课程未更新",65000);
            tapLabel("好",12000);
            await(mapCount("56"),8000,"bad signature/bytes keep revision one");
            return;
        }
        String after=mode.equals("one")?"56":"57";
        await(mapCount(after),100000,"activated signed pack and remounted same map");
        String button="[data-lesson='"+after+"']";
        String hasButton="!!document.querySelector("+org.json.JSONObject.quote(button)+")";
        for(int i=0;i<13 && !"true".equals(eval(hasButton));i++)
            eval("document.querySelector(\"[data-map-move='1']\").click();true");
        await(hasButton,10000,"new lesson button");
        if(mode.equals("two"))
            await("(JSON.parse(localStorage.getItem('wordharbor.lesson.56')||'{}').high||0)>=1",15000,
                "same WebView origin and first-pack progress");
        eval("document.querySelector("+org.json.JSONObject.quote(button)+").click();true");
        await("document.querySelector('#stage').dataset.lesson==='"+after+"' && "+
            "document.querySelector('#stage').dataset.scene==='learn'&&document.querySelector('.pack-card img').naturalWidth===100",
            25000,"downloaded lesson opens with authenticated picture");
        if(mode.equals("one")){
            eval("document.querySelector(\"[data-pack-step='know']\").click();true");
            await("(JSON.parse(localStorage.getItem('wordharbor.lesson.56')||'{}').high||0)>=1",13000,"first pack progress really saved");
            runOnMainSync(()->activity.moveTaskToBack(true));
            SystemClock.sleep(12000);
        }
    }
    private static String mapCount(String n){
        return "!!document.querySelector('.kicker')&&document.querySelector('.kicker').textContent.includes('/ "+n+"')";
    }
    private AccessibilityNodeInfo findLabel(String label, boolean button){
        AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
        if(root==null)return null;
        for(AccessibilityNodeInfo node:root.findAccessibilityNodeInfosByText(label)){
            if(node.getText()!=null&&node.getText().toString().trim().equals(label)&&(!button||node.isClickable()))return node;
        }
        return null;
    }
    private void awaitUi(String label,long wait){
        long end=SystemClock.uptimeMillis()+wait;
        for(;SystemClock.uptimeMillis()<end;){
            if(findLabel(label,false)!=null)return;
            if(findLabel("System UI isn't responding",false)!=null){
                AccessibilityNodeInfo waitButton=findLabel("Wait",true);
                if(waitButton!=null)touch(waitButton);
            }
            SystemClock.sleep(500);
        }
        throw new AssertionError("native dialog title absent: "+label);
    }
    private void tapLabel(String label,long wait){
        long end=SystemClock.uptimeMillis()+wait;
        for(;SystemClock.uptimeMillis()<end;){
            AccessibilityNodeInfo node=findLabel(label,true);
            if(node!=null){touch(node);return;}
            SystemClock.sleep(400);
        }
        throw new AssertionError("native button absent: "+label);
    }
    private void touch(AccessibilityNodeInfo node){
        Rect r=new Rect();
        node.getBoundsInScreen(r);
        long now=SystemClock.uptimeMillis();
        for(int eventType:new int[]{MotionEvent.ACTION_DOWN,MotionEvent.ACTION_UP}){
            MotionEvent event=MotionEvent.obtain(now,SystemClock.uptimeMillis(),eventType,r.centerX(),r.centerY(),0);
            event.setSource(InputDevice.SOURCE_TOUCHSCREEN);
            boolean ok=getUiAutomation().injectInputEvent(event,true);
            event.recycle();
            if(!ok)throw new AssertionError("could not tap native control");
            SystemClock.sleep(40);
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
            SystemClock.sleep(350);
        }
        throw new AssertionError(marker+": "+eval("document.body ? document.body.innerText.slice(0,200) : ''"));
    }
}
