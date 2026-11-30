import java.io.*;
import studio.wordharbor.reading.ReadingLogic;
public class FixtureGate {
    private static int sample(InputStream in)throws IOException{
        int a=in.read(),b=in.read();return (a<0||b<0)?Integer.MAX_VALUE:(short)(a|(b<<8));
    }
    public static void main(String[] args)throws Exception {
        if("verdict".equals(args[0])){
            System.out.println(ReadingLogic.verdict(args[1],args[2],32000,true,false));
            return;
        }
        short[] samples=new short[64000], demo=new short[160000];
        int n=0,d=0;
        try(InputStream in=new BufferedInputStream(System.in)){while(n<samples.length){int a=sample(in);if(a==Integer.MAX_VALUE)break;samples[n++]=(short)a;}}
        try(InputStream in=new BufferedInputStream(new FileInputStream(args[1]))){for(int i=0;i<44;i++)if(in.read()<0)throw new IOException("bad WAV");while(d<demo.length){int a=sample(in);if(a==Integer.MAX_VALUE)break;demo[d++]=(short)a;}}
        ReadingLogic.Window w=ReadingLogic.speech(samples,n);
        if(w==null){System.out.println("RETRY absent voice");return;}
        if(ReadingLogic.echoes(samples,n,java.util.Arrays.copyOf(demo,d))){System.out.println("RETRY demo echo");return;}
        System.out.println(w.start+" "+w.end);
    }
}
