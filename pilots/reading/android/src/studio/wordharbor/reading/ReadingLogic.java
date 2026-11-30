package studio.wordharbor.reading;

import java.util.Arrays;

/** Pure Java; no model, UI, permission, or filesystem side effects. */
public final class ReadingLogic {
    public static final int RATE=16000, MAX=RATE*4, DEMO_SETTLE_MS=550;
    public enum Result { MATCH, DIFFERENT, RETRY, UNAVAILABLE }
    public enum State { LOCKED, READY, DEMO, GUARD, ARMED, RECORDING, THINKING }
    public static final class Session {
        private State state=State.LOCKED;
        private boolean parentEnabled;
        private long generation, armAfter;
        public State state() {return state;}
        public boolean enabled() {return parentEnabled;}
        public long token() {return generation;}
        public void parent(boolean approved) {
            parentEnabled=approved;abort();
        }
        public long play() {
            generation++;state=State.DEMO;return generation;
        }
        public boolean completed(long expected,long now) {
            if(expected!=generation||state!=State.DEMO)return false;
            armAfter=now+DEMO_SETTLE_MS;state=parentEnabled?State.GUARD:State.LOCKED;return true;
        }
        public boolean canArm(long expected,long now) {
            if(expected!=generation||state!=State.GUARD||now<armAfter||!parentEnabled)return false;
            state=State.ARMED;return true;
        }
        public long begin(boolean foreground,boolean permission) {
            if(!foreground||!permission||!parentEnabled||state!=State.ARMED)return -1;
            generation++;state=State.RECORDING;return generation;
        }
        public boolean thinking(long expected) {
            if(expected!=generation||state!=State.RECORDING)return false;
            state=State.THINKING;return true;
        }
        public boolean finish(long expected) {
            if(expected!=generation||(state!=State.THINKING&&state!=State.RECORDING))return false;
            generation++;state=parentEnabled?State.READY:State.LOCKED;return true;
        }
        public void abort() {
            generation++;state=parentEnabled?State.READY:State.LOCKED;
        }
    }
    private static int pronunciation(String s) {
        if("目".equals(s)||"木".equals(s))return 1;
        if("手".equals(s))return 2;
        if("目光".equals(s)||"木光".equals(s))return 3;
        return 0;
    }
    public static Result verdict(String target,String heard,int captureSamples,boolean speech,boolean echo) {
        if(!"目".equals(target)&&!"手".equals(target)&&!"目光".equals(target))return Result.UNAVAILABLE;
        if(!speech||echo||captureSamples<RATE/5||captureSamples>MAX||heard==null)return Result.RETRY;
        String clean=heard.trim().replaceAll("[。？！!?]+$","");
        int got=pronunciation(clean);if(got==0)return Result.RETRY;
        return got==pronunciation(target)?Result.MATCH:Result.DIFFERENT;
    }
    public static final class Window {
        public final int start,end;
        Window(int start,int end){this.start=start;this.end=end;}
    }
    /** Conservative signal check; noise alone or tiny clipped/quiet clips do not advance. */
    public static Window speech(short[] pcm,int length) {
        if(length<RATE/5||length>pcm.length||length>MAX)return null;
        int frame=RATE/50,frames=length/frame, clipped=0;
        double[] energy=new double[frames];
        for(int f=0;f<frames;f++){
            double sum=0;
            for(int i=f*frame;i<(f+1)*frame;i++){int x=pcm[i];sum+=(double)x*x;if(Math.abs(x)>=32710)clipped++;}
            energy[f]=Math.sqrt(sum/frame);
        }
        if(clipped>length/8)return null;
        double[] levels=energy.clone();Arrays.sort(levels);
        double floor=levels[frames/5],peak=levels[frames*9/10];
        if(peak<110||peak<1.40*floor)return null;
        double threshold=Math.max(95,Math.min(peak*.54,Math.max(peak*.13,floor*1.65)));
        int first=-1,last=-1,count=0,voiced=0;
        for(int f=0;f<frames;f++){
            if(energy[f]<threshold)continue;
            if(first<0)first=f;last=f;count++;
            if(periodic(pcm,f*frame,frame))voiced++;
        }
        if(count<6||voiced<3||last-first<5)return null;
        return new Window(Math.max(0,first*frame-3200),Math.min(length,(last+1)*frame+3520));
    }
    private static boolean periodic(short[] x,int start,int size) {
        double avg=0;for(int i=0;i<size;i+=2)avg+=x[start+i];avg/=size/2;
        for(int lag=28;lag<=188;lag+=4){
            double cross=0,a=0,b=0;
            for(int i=0;i<size-lag;i+=3){double v=x[start+i]-avg,w=x[start+i+lag]-avg;cross+=v*w;a+=v*v;b+=w*w;}
            if(a>150000&&b>150000&&cross>0&&cross*cross>.42*a*b)return true;
        }
        return false;
    }
    private static float[] downs(short[] pcm,int n){
        float[] box=new float[n/16];
        for(int i=0;i<box.length;i++){int j=i*16,v=0;for(int k=0;k<16;k++)v+=pcm[j+k];box[i]=v/16f;}
        return box;
    }
    /** Known digital or attenuated demo loopback guard, not identification of other voices. */
    public static boolean echoes(short[] pcm,int n,short[] demo){
        if(demo==null||demo.length<16000/3)return true; // With no usable reference do not guess.
        float[] ref=downs(demo,demo.length),sample=downs(pcm,n);
        try {
            final int window=160, stride=100;
            if(sample.length<window)return false;
            for(int anchor=0;anchor+window<=ref.length;anchor+=stride){
                double mean=0;
                for(int j=0;j<window;j++)mean+=ref[anchor+j];
                mean/=window;
                double ea=0;
                for(int j=0;j<window;j++){double x=ref[anchor+j]-mean;ea+=x*x;}
                if(ea<window*360000d)continue;
                for(int off=0;off+window<=sample.length;off++){
                    double sb=0,sbb=0,cross=0;
                    for(int j=0;j<window;j++){double y=sample[off+j];sb+=y;sbb+=y*y;cross+=(ref[anchor+j]-mean)*y;}
                    double eb=sbb-sb*sb/window;
                    if(eb>window*1800d&&cross*cross>.8464d*ea*eb)return true;
                }
            }
            return false;
        }finally{Arrays.fill(sample,0);Arrays.fill(ref,0);}
    }
}
