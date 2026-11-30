package studio.wordharbor.reading;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import com.k2fsa.sherpa.onnx.OnlineRecognizer;
import com.k2fsa.sherpa.onnx.OnlineRecognizerConfig;
import com.k2fsa.sherpa.onnx.OnlineStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** The offline reading lab is intentionally a different Android application. */
public final class PilotActivity extends Activity {
    private static final int MIC_PERMISSION=231;
    private static final String[] WORDS={"目","手","目光"};
    private static final String[] ASSETS={"mu","shou","muguang"};
    private static final String[] PINYIN={"mù","shǒu","mù guāng"};
    private final ReadingLogic.Session session=new ReadingLogic.Session();
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final ExecutorService jobs=Executors.newSingleThreadExecutor();
    private final Object micLock=new Object();
    private volatile long active=-1;
    private volatile boolean closed;
    private boolean visible;
    private MediaPlayer demo;
    private AudioRecord mic; // guarded by micLock
    private OnlineRecognizer engine; // belongs to jobs
    private int choice;
    private TextView word, subtitle, status, remaining;
    private ProgressBar counter;
    private Button parent, play, micButton, cancel;
    private final Button[] choices=new Button[3];

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        ScrollView scroll=new ScrollView(this);
        scroll.setFillViewport(true);scroll.setBackgroundColor(Color.rgb(255,250,233));
        LinearLayout page=new LinearLayout(this);page.setOrientation(LinearLayout.VERTICAL);
        page.setPadding(dp(22),dp(20),dp(22),dp(18));page.setGravity(Gravity.CENTER_HORIZONTAL);
        scroll.addView(page);
        TextView title=text("字趣港湾 · 离线跟读",26);page.addView(title);
        TextView sub=text("独立试验版 · 只练读音，不评价认字",15);page.addView(sub);
        word=text(WORDS[0],54);page.addView(word);
        subtitle=text(PINYIN[0],18);page.addView(subtitle);
        LinearLayout words=new LinearLayout(this);words.setOrientation(LinearLayout.HORIZONTAL);page.addView(words);
        for(int i=0;i<WORDS.length;i++){
            final int n=i;
            choices[i]=button(WORDS[i],new View.OnClickListener(){public void onClick(View v){select(n);}});
            words.addView(choices[i],new LinearLayout.LayoutParams(0,dp(57),1f));
        }
        parent=button("家长：开启离线录音",new View.OnClickListener(){public void onClick(View v){parentSettings();}});
        play=button("听完整范读",new View.OnClickListener(){public void onClick(View v){playDemo();}});
        micButton=button("开始跟读",new View.OnClickListener(){public void onClick(View v){begin();}});
        cancel=button("取消本次",new View.OnClickListener(){public void onClick(View v){abort("已取消，没有保存录音。");}});
        page.addView(parent,buttonRow());page.addView(play,buttonRow());page.addView(micButton,buttonRow());page.addView(cancel,buttonRow());
        counter=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);counter.setMax(4000);
        counter.setContentDescription("录音剩余时间");
        page.addView(counter,new LinearLayout.LayoutParams(-1,dp(10)));
        remaining=text("",14);page.addView(remaining);
        status=text("",18);status.setMinLines(2);page.addView(status);
        page.addView(button("不录音，退出试验",new View.OnClickListener(){public void onClick(View v){finish();}}),buttonRow());
        page.addView(text("默认关闭录音。处理只在本机，不保存音频或转写。",14));
        setContentView(scroll);
        show("可以先听范读；录音由家长开启。");
    }
    private int dp(int x){return Math.round(x*getResources().getDisplayMetrics().density);}
    private LinearLayout.LayoutParams buttonRow(){return new LinearLayout.LayoutParams(-1,dp(54));}
    private TextView text(String value,int size){
        TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setTextColor(Color.rgb(27,49,37));
        t.setGravity(Gravity.CENTER);t.setPadding(dp(3),dp(6),dp(3),dp(6));return t;
    }
    private Button button(String label,View.OnClickListener tap){
        Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setOnClickListener(tap);return b;
    }
    private void show(String message){
        ReadingLogic.State s=session.state();
        status.setText(message);
        parent.setText(session.enabled()?"家长：关闭录音":"家长：开启离线录音");
        play.setEnabled(s!=ReadingLogic.State.RECORDING&&s!=ReadingLogic.State.THINKING);
        micButton.setEnabled(s==ReadingLogic.State.ARMED);
        cancel.setVisibility(s==ReadingLogic.State.DEMO||s==ReadingLogic.State.GUARD||s==ReadingLogic.State.RECORDING||s==ReadingLogic.State.THINKING?View.VISIBLE:View.GONE);
        if(s!=ReadingLogic.State.RECORDING){counter.setVisibility(View.INVISIBLE);remaining.setText("");}
        for(int i=0;i<choices.length;i++)choices[i].setEnabled(i!=choice);
    }
    private void select(int n){
        choice=n; word.setText(WORDS[n]);subtitle.setText(PINYIN[n]);
        abort("先听完整范读，再自己试一次。");
    }
    private void parentSettings(){
        if(session.enabled()){
            session.parent(false);abort("录音已关闭，仍可听范读。");return;
        }
        abort("录音尚未开启。");
        new AlertDialog.Builder(this).setTitle("家长确认：开启离线录音")
        .setMessage("每次先听完范读，再主动点击才会录音，最多 4 秒。声音只在这台设备的内存里处理，不保存、不上传。可以随时取消或退出。它只粗略判断读音，不是考试。开启只在本次运行有效。")
        .setNegativeButton("暂不启用",null)
        .setPositiveButton("我是家长，同意开启",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int which){
            if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED) grant(true);
            else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},MIC_PERMISSION);
        }}).show();
    }
    private void grant(boolean allow){
        session.parent(allow);
        show(allow?"已开启。先听完整范读，再点「开始跟读」。":"未开启录音；你仍然可以听范读或退出。");
    }
    @Override public void onRequestPermissionsResult(int request,String[] p,int[] r){
        super.onRequestPermissionsResult(request,p,r);
        if(request==MIC_PERMISSION)grant(r.length==1&&r[0]==PackageManager.PERMISSION_GRANTED);
    }
    private void playDemo(){
        abort("正在播放完整范读。");
        final long t=session.play();
        show("正在播放完整范读。");
        try(AssetFileDescriptor fd=getAssets().openFd("demo/"+ASSETS[choice]+".wav")){
            if(fd==null)throw new IOException("demo");
            final MediaPlayer source=new MediaPlayer();demo=source;
            source.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
            source.setOnErrorListener(new MediaPlayer.OnErrorListener(){public boolean onError(MediaPlayer mp,int what,int extra){
                if(demo==mp)abort("没有播完，不能录音。请重听。");return true;
            }});
            source.setOnCompletionListener(new MediaPlayer.OnCompletionListener(){public void onCompletion(MediaPlayer mp){
                if(demo!=mp||!visible||!session.completed(t,SystemClock.elapsedRealtime()))return;
                stopDemo();
                if(!session.enabled()){show("范读播完了。家长可以开启离线跟读。");return;}
                show("范读已播完，等一下再跟读。");
                ui.postDelayed(new Runnable(){public void run(){
                    if(visible&&checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED
                         &&session.canArm(t,SystemClock.elapsedRealtime()))show("现在可以点「开始跟读」。");
                }},ReadingLogic.DEMO_SETTLE_MS+30);
            }});
            source.prepare();source.start();
        }catch(IOException|RuntimeException failure){abort("无法播放范读；不会打开麦克风。");}
    }
    private void stopDemo(){
        MediaPlayer p=demo;demo=null;
        if(p!=null){p.setOnCompletionListener(null);p.setOnErrorListener(null);p.release();}
    }
    private void begin(){
        final long t=session.begin(visible,checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED);
        if(t<0)return;
        final int n=choice;active=t;
        show("正在打开麦克风，可以取消。");
        jobs.execute(new Runnable(){public void run(){record(t,n);}});
    }
    private boolean current(long t){return !closed&&active==t;}
    private void countdown(final long token,final long end){
        if(!current(token)||!visible||session.state()!=ReadingLogic.State.RECORDING)return;
        int left=(int)Math.max(0,end-SystemClock.elapsedRealtime());
        counter.setVisibility(View.VISIBLE);counter.setProgress(left);
        remaining.setText("还剩 "+((left+999)/1000)+" 秒");
        if(left>0)ui.postDelayed(new Runnable(){public void run(){countdown(token,end);}},75);
    }
    private static void stop(AudioRecord a){
        if(a!=null)try{if(a.getRecordingState()==AudioRecord.RECORDSTATE_RECORDING)a.stop();}catch(RuntimeException ignored){}
    }
    private void release(AudioRecord a){
        synchronized(micLock){if(mic==a)mic=null;stop(a);try{a.release();}catch(RuntimeException ignored){}}
    }
    private void record(final long token,int target){
        AudioRecord source=null;short[] data=new short[ReadingLogic.MAX];short[] reference=null;
        float[] samples=null;
        try{
            if(!current(token))return;
            int min=AudioRecord.getMinBufferSize(ReadingLogic.RATE,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
            if(min<1){finishReading(token,ReadingLogic.Result.UNAVAILABLE);return;}
            source=new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,ReadingLogic.RATE,
                  AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(6400,min*2));
            synchronized(micLock){
                if(!current(token))return;
                if(source.getState()!=AudioRecord.STATE_INITIALIZED){finishReading(token,ReadingLogic.Result.UNAVAILABLE);return;}
                mic=source;source.startRecording();
                if(source.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING){finishReading(token,ReadingLogic.Result.UNAVAILABLE);return;}
            }
            final long end=SystemClock.elapsedRealtime()+4000;
            ui.post(new Runnable(){public void run(){if(current(token)){show("正在录音（只在本机）。");countdown(token,end);}}});
            int n=0;
            while(current(token)&&n<data.length&&SystemClock.elapsedRealtime()<end){
                int k=source.read(data,n,Math.min(640,data.length-n),AudioRecord.READ_NON_BLOCKING);
                if(k<0){finishReading(token,ReadingLogic.Result.UNAVAILABLE);return;}
                if(k==0)SystemClock.sleep(10);
                else n+=k;
            }
            release(source);source=null;
            if(!current(token))return;
            ui.post(new Runnable(){public void run(){if(current(token)&&session.thinking(token))show("录音已停止，正在本机听辨。");}});
            ReadingLogic.Window feed=ReadingLogic.speech(data,n);
            if(feed==null){finishReading(token,ReadingLogic.Result.RETRY);return;}
            reference=readDemo(target);
            if(ReadingLogic.echoes(data,n,reference)){finishReading(token,ReadingLogic.Result.RETRY);return;}
            if(!current(token))return;
            samples=new float[feed.end-feed.start];
            for(int i=0;i<samples.length;i++)samples[i]=data[i+feed.start]/32768f;
            String heard=decode(samples,token);
            if(current(token))finishReading(token,ReadingLogic.verdict(WORDS[target],heard,n,true,false));
        }catch(IOException|RuntimeException|LinkageError failure){finishReading(token,ReadingLogic.Result.UNAVAILABLE);}
        finally{
            if(source!=null)release(source);
            Arrays.fill(data,(short)0);
            if(reference!=null)Arrays.fill(reference,(short)0);
            if(samples!=null)Arrays.fill(samples,0f);
        }
    }
    private short[] readDemo(int n)throws IOException {
        try(DataInputStream in=new DataInputStream(getAssets().open("demo/"+ASSETS[n]+".wav"))){
            // The build creates canonical mono PCM WAV (44-byte header).
            byte[] h=new byte[44];in.readFully(h);
            long len=(h[40]&255L)|((h[41]&255L)<<8)|((h[42]&255L)<<16)|((h[43]&255L)<<24);
            if(h[0]!='R'||h[1]!='I'||h[2]!='F'||h[3]!='F'||h[36]!='d'||(len&1)!=0||len<16000||len>320000)
                throw new IOException("reference");
            short[] a=new short[(int)len/2];
            for(int i=0;i<a.length;i++)a[i]=(short)(in.readUnsignedByte()|(in.readUnsignedByte()<<8));
            return a;
        }
    }
    private String decode(float[] samples,long t){
        if(engine==null){
            OnlineRecognizerConfig c=new OnlineRecognizerConfig();
            c.setEnableEndpoint(false);c.setDecodingMethod("greedy_search");
            c.getModelConfig().setTokens("reading/tokens.txt");
            c.getModelConfig().setNumThreads(1);
            c.getModelConfig().getZipformer2Ctc().setModel("reading/model.int8.onnx");
            engine=new OnlineRecognizer(getAssets(),c);
        }
        if(!current(t))return "";
        OnlineStream stream=engine.createStream(""); // No target, grammar, or hotword hint.
        try{
            stream.acceptWaveform(samples,ReadingLogic.RATE);
            stream.acceptWaveform(new float[12800],ReadingLogic.RATE);
            stream.inputFinished();
            for(int i=0;i<100&&current(t)&&engine.isReady(stream);i++)engine.decode(stream);
            return current(t)?engine.getResult(stream).getText():"";
        }finally{stream.release();}
    }
    private void finishReading(final long token,final ReadingLogic.Result result){
        ui.post(new Runnable(){public void run(){
            if(!current(token)||!session.finish(token))return;
            active=-1;
            if(result==ReadingLogic.Result.MATCH)show("听起来读对了！只判断读音，同音字不会区分。");
            else if(result==ReadingLogic.Result.DIFFERENT)show("听起来和范读不太一样。我们慢一点，再听一次。");
            else if(result==ReadingLogic.Result.RETRY)show("这次没听清。先听一次，等播放完，再自己慢慢念。");
            else show("现在不能录音或听辨。你仍可以听范读、退出。");
        }});
    }
    private void abort(String message){
        active=-1;session.abort();stopDemo();synchronized(micLock){stop(mic);}
        if(status!=null)show(message);
    }
    @Override protected void onResume(){super.onResume();visible=true;}
    @Override protected void onPause(){
        visible=false;abort("已停止。回到这里后请重新听完整范读。");super.onPause();
    }
    @Override protected void onDestroy(){
        closed=true;abort("试验已结束。");ui.removeCallbacksAndMessages(null);
        jobs.execute(new Runnable(){public void run(){if(engine!=null){engine.release();engine=null;}}});
        jobs.shutdown();super.onDestroy();
    }
}
