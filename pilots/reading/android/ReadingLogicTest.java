import studio.wordharbor.reading.ReadingLogic;
import studio.wordharbor.reading.ReadingLogic.*;
import java.util.Random;

public final class ReadingLogicTest {
    private static void check(boolean b,String cause){if(!b)throw new AssertionError(cause);}
    public static void main(String[] args){
        Session s=new Session();
        check(s.begin(true,true)<0,"cold capture");
        long old=s.play();check(s.completed(old,1000),"locked playback still works");
        check(!s.canArm(old,2000),"needs explicit parent");
        s.parent(true);check(s.begin(true,true)<0,"permission alone not enough");
        long play=s.play();check(!s.completed(old,1000),"stale completion ignored");
        check(s.begin(true,true)<0,"mid-demo record");
        check(s.completed(play,1000),"complete");
        check(!s.canArm(play,1549),"guard window enforced");
        check(s.canArm(play,1550),"ready");
        check(s.begin(false,true)<0,"background capture");
        check(s.begin(true,false)<0,"permission deny");
        long t=s.begin(true,true);check(t>=0,"foreground, permission, explicit tap");
        s.abort();check(!s.thinking(t)&&!s.finish(t),"cancel drops stale result");
        s.parent(false);check(s.begin(true,true)<0,"explicit disable");

        check(ReadingLogic.verdict("目","木。",12400,true,false)==Result.MATCH,"homophone");
        check(ReadingLogic.verdict("手","手",12400,true,false)==Result.MATCH,"hand");
        check(ReadingLogic.verdict("目光","目光",12400,true,false)==Result.MATCH,"light");
        check(ReadingLogic.verdict("目","手",12400,true,false)==Result.DIFFERENT,"clear other");
        check(ReadingLogic.verdict("目","木在听一遍木",12400,true,false)==Result.RETRY,"unknown output/long demo");
        check(ReadingLogic.verdict("目","目",12400,true,true)==Result.RETRY,"matching transcript from known echo cannot pass");
        check(ReadingLogic.verdict("目","目",12400,false,false)==Result.RETRY,"no vocal signal");
        check(ReadingLogic.verdict("眉目","眉目",12500,true,false)==Result.UNAVAILABLE,"only 3 targets");

        Random rng=new Random(20);
        short[] silence=new short[64000],noise=new short[64000],known=new short[26000],captured=new short[64000],distinct=new short[64000];
        for(int i=0;i<noise.length;i++)noise[i]=(short)(rng.nextInt(1400)-700);
        for(int i=1000;i<17000;i++){
            double t1=i/16000.0,env=Math.pow(Math.sin(Math.PI*(i-1000)/16000),2);
            known[i]=(short)(6000*env*Math.sin(2*Math.PI*(130*t1+18*t1*t1)));
            captured[4196+i]=(short)(known[i]*0.33);
            distinct[4188+i]=(short)(5300*env*Math.sin(2*Math.PI*(232*t1+75*t1*t1)));
        }
        check(ReadingLogic.speech(silence,64000)==null,"silence fixture");
        check(ReadingLogic.speech(noise,64000)==null,"white noise fixture");
        check(ReadingLogic.speech(captured,64000)!=null,"known echo is audible before echo check");
        check(ReadingLogic.echoes(captured,64000,known),"fractional delay weakened demo");
        check(!ReadingLogic.echoes(distinct,64000,known),"distinct synthetic sound not blocked by echo filter");
        check(ReadingLogic.echoes(distinct,64000,null),"missing fingerprint fail closed");
        System.out.println("PASS native Java logic: parent + permission + natural completion, cooldown and cancel; exact scope; wrong/retry; silence/noise and delayed attenuated demo");
    }
}
