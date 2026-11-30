package studio.wordharbor.readingqa;

import android.app.Activity;
import android.app.Instrumentation;
import android.os.Bundle;
import android.os.Debug;
import android.os.SystemClock;
import java.io.InputStream;
import java.io.IOException;
import java.util.Arrays;
import com.k2fsa.sherpa.onnx.*;
import studio.wordharbor.reading.ReadingLogic;

/** Separate instrumentation APK; only transformed synthetic adult assets, no permission bypass. */
public class PilotInstrument extends Instrumentation {
    private OnlineRecognizer recognizer;
    @Override public void onCreate(Bundle b){super.onCreate(b);start();}
    @Override public void onStart(){
        Bundle out=new Bundle();
        try{
            long before=Debug.getPss(), start=SystemClock.elapsedRealtime();
            OnlineRecognizerConfig c=new OnlineRecognizerConfig();
            c.setEnableEndpoint(false);c.setDecodingMethod("greedy_search");
            c.getModelConfig().setTokens("reading/tokens.txt");
            c.getModelConfig().setNumThreads(1);
            c.getModelConfig().getZipformer2Ctc().setModel("reading/model.int8.onnx");
            recognizer=new OnlineRecognizer(getTargetContext().getAssets(),c);
            out.putLong("model_load_ms",SystemClock.elapsedRealtime()-start);
            start=SystemClock.elapsedRealtime();
            expect(out,"eye_positive",check("目","mu","mu"),"MATCH");
            expect(out,"hand_positive",check("手","shou","shou"),"MATCH");
            expect(out,"word_positive",check("目光","muguang","muguang"),"MATCH");
            expect(out,"hand_as_eye",check("目","mu","shou"),"DIFFERENT");
            expect(out,"direct_demo_echo",check("目光","muguang",null),"RETRY");
            expect(out,"silence",ReadingLogic.speech(new short[64000],64000)==null?"RETRY":"UNEXPECTED","RETRY");
            out.putLong("all_cases_ms",SystemClock.elapsedRealtime()-start);
            out.putLong("process_pss_increase_kib",Debug.getPss()-before);
            finish(Activity.RESULT_OK,out);
        }catch(Throwable e){
            out.putString("qa_error",e.getClass().getSimpleName()+": "+e.getMessage());finish(Activity.RESULT_CANCELED,out);
        }finally{if(recognizer!=null)recognizer.release();}
    }
    private void expect(Bundle out,String label,String actual,String expected){
        out.putString(label,actual);
        if(!actual.equals(expected))throw new IllegalStateException(label+" expected "+expected);
    }
    private String check(String target,String ref,String attempt)throws IOException{
        short[] pcm=new short[64000],demo=read(getTargetContext().getAssets().open("demo/"+ref+".wav"),44,160000);
        short[] example=attempt==null?demo:read(getContext().getAssets().open(attempt+".pcm"),0,64000);
        float[] floats=null;
        try {
            int begin=attempt==null?3200:0;
            int copied=Math.min(example.length,pcm.length-begin);
            System.arraycopy(example,0,pcm,begin,copied);
            int len=Math.min(pcm.length,begin+copied+(attempt==null?3520:0));
            ReadingLogic.Window w=ReadingLogic.speech(pcm,len);
            if(w==null||ReadingLogic.echoes(pcm,len,demo))return "RETRY";
            floats=new float[w.end-w.start];
            for(int i=0;i<floats.length;i++)floats[i]=pcm[i+w.start]/32768f;
            OnlineStream s=recognizer.createStream("");
            try {
                s.acceptWaveform(floats,16000);s.acceptWaveform(new float[12800],16000);s.inputFinished();
                for(int i=0;i<100&&recognizer.isReady(s);i++)recognizer.decode(s);
                return ReadingLogic.verdict(target,recognizer.getResult(s).getText(),len,true,false).name();
            } finally {s.release();}
        } finally {Arrays.fill(pcm,(short)0);Arrays.fill(demo,(short)0);Arrays.fill(example,(short)0);if(floats!=null)Arrays.fill(floats,0);}
    }
    private short[] read(InputStream stream,int head,int limit)throws IOException{
        try(InputStream in=new java.io.BufferedInputStream(stream)){
            for(int i=0;i<head;i++)if(in.read()<0)throw new IOException("short asset");
            short[] values=new short[limit];int n=0;
            for(;n<limit;n++){int a=in.read(),b=in.read();if(a<0||b<0)break;values[n]=(short)(a|(b<<8));}
            return Arrays.copyOf(values,n);
        }
    }
}
