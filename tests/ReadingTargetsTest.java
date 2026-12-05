package studio.wordharbor;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.HashSet;
import java.util.Set;

public final class ReadingTargetsTest {
    private static void equal(Object expected,Object actual,String context) {
        if(expected==null?actual!=null:!expected.equals(actual))
            throw new AssertionError(context+": expected "+expected+", got "+actual);
    }
    private static ReadingTargets.Result hear(ReadingTargets.Catalog c,String w,String k,String said) {
        return c.verdict(c.find(w,k),said,36000,true,false);
    }
    private static void malformed(String lines) throws IOException {
        try {
            ReadingTargets.Catalog.load(new ByteArrayInputStream(lines.getBytes(StandardCharsets.UTF_8)));
        } catch(IOException expected) {return;}
        throw new AssertionError("malformed catalog accepted");
    }
    public static void main(String[] args) throws Exception {
        final String path=args[0];
        ReadingTargets.Catalog c=ReadingTargets.Catalog.load(Files.newInputStream(Paths.get(path)));
        final Set<Integer> lessons=new HashSet<>();
        int count=0, aliases=0;
        for(String row:Files.readAllLines(Paths.get(path),StandardCharsets.UTF_8)) {
            if(row.startsWith("#")||row.isEmpty())continue;
            String[] f=row.split("\t",-1);
            for(String n:f[0].split(","))lessons.add(Integer.valueOf(n));
            String cue=f[1],word=f[2];
            equal(ReadingTargets.Result.MATCH,hear(c,word,cue,word),word+" canonical");
            equal(ReadingTargets.Result.MATCH,hear(c,word,cue,word+word),word+" repeated");
            equal(ReadingTargets.Result.RETRY,hear(c,word,cue,word+"啊"),word+" not substring");
            if(!f[4].isEmpty())for(String variant:f[4].split("\\|")){
                equal(ReadingTargets.Result.MATCH,hear(c,word,cue,variant),word+" alias "+variant);
                aliases++;
            }
            count++;
        }
        equal(Integer.valueOf(count),Integer.valueOf(c.size()),"entire generated manifest");
        if(count<123||lessons.size()<41)throw new AssertionError("Stone coverage regressed");
        equal(null,c.find("手","mu"),"cue mismatch");
        equal(null,c.find("目","../anything"),"no path lookups");
        equal(null,c.find(null,"mu"),"no target supplied");
        ReadingTargets.Target mu=c.find("目","mu");
        equal("目",mu.word(),"display word");
        equal("mu",mu.cueId(),"cue id");
        equal(ReadingTargets.Result.UNAVAILABLE,c.verdict(null,"目",4000,true,false),"unknown target");
        ReadingTargets.Catalog copy=ReadingTargets.Catalog.load(Files.newInputStream(Paths.get(path)));
        equal(ReadingTargets.Result.UNAVAILABLE,c.verdict(copy.find("目","mu"),"目",4000,true,false),"unbound target");
        equal(ReadingTargets.Result.RETRY,c.verdict(mu,"目",3199,true,false),"no speech duration");
        equal(ReadingTargets.Result.RETRY,c.verdict(mu,"目",64001,true,false),"oversize capture");
        equal(ReadingTargets.Result.RETRY,c.verdict(mu,"目",4000,true,true),"echo cannot match");
        equal(ReadingTargets.Result.RETRY,c.verdict(mu,"目",4000,false,false),"silence cannot match");
        equal(ReadingTargets.Result.RETRY,c.verdict(mu,null,4000,true,false),"unknown transcript");
        equal(ReadingTargets.Result.MATCH,hear(c,"目","mu","\u3000木 。"),"homophone with spacing");
        equal(ReadingTargets.Result.MATCH,hear(c,"木","wood-mu","目"),"both curricula share sound");
        equal(ReadingTargets.Result.MATCH,hear(c,"目光","muguang","木光暮光"),"known complete repeats");
        equal(ReadingTargets.Result.MATCH,hear(c,"十","ten-shi","１０！"),"one exact number spelling");
        equal(ReadingTargets.Result.RETRY,hear(c,"一","yi","11"),"no split of a decimal number");
        equal(ReadingTargets.Result.RETRY,hear(c,"目光","muguang","目，光"),"no punctuation splicing");
        equal(ReadingTargets.Result.RETRY,hear(c,"目光","muguang","光"),"missing first syllable");
        equal(ReadingTargets.Result.RETRY,hear(c,"目光","muguang","目"),"missing last syllable");
        equal(ReadingTargets.Result.RETRY,hear(c,"目","mu","目光"),"related longer answer");
        equal(ReadingTargets.Result.RETRY,hear(c,"七","seven-qi","气"),"similar sound and tone uncertain");
        equal(ReadingTargets.Result.RETRY,hear(c,"气","qi","七"),"similar sound and tone uncertain");
        equal(ReadingTargets.Result.RETRY,hear(c,"画","paint-hua","花"),"different tone is not a match or a hard miss");
        equal(ReadingTargets.Result.RETRY,hear(c,"耳","er","二"),"different nominal tone cannot match");
        equal(ReadingTargets.Result.RETRY,hear(c,"手","shou","首发"),"unknown added material");
        equal(ReadingTargets.Result.MATCH,hear(c,"工","gong-gong","公"),"standalone ASR transcript is a true Gong homophone");
        equal(ReadingTargets.Result.RETRY,hear(c,"工","gong-gong","拱"),"different tone on Gong is not a match or a hard miss");
        equal(ReadingTargets.Result.RETRY,c.verdict(c.find("工","gong-gong"),"公",36000,false,false),"silence cannot pass Gong");
        equal(ReadingTargets.Result.RETRY,hear(c,"工人","gong-worker","公"),"one syllable cannot pass worker");
        equal(ReadingTargets.Result.RETRY,hear(c,"工具","gong-tool","公"),"one syllable cannot pass tool");
        equal(ReadingTargets.Result.MATCH,hear(c,"厂","chang-chang","场"),"true Chang homophone");
        equal(ReadingTargets.Result.RETRY,hear(c,"厂","chang-chang","唱"),"different tone on Chang retries");
        equal(ReadingTargets.Result.MATCH,hear(c,"男","nan-han","南"),"true Nan homophone");
        equal(ReadingTargets.Result.RETRY,hear(c,"男","nan-han","那"),"no final n and different tone");
        equal(ReadingTargets.Result.MATCH,hear(c,"男声","nan-voice","男生"),"exact two-syllable homophone");
        equal(ReadingTargets.Result.RETRY,hear(c,"男人","nan-man","男"),"partial utterance is not a match");
        equal(ReadingTargets.Result.RETRY,hear(c,"厂","chang-chang","长"),"different or ambiguous reading is not praise");
        equal(ReadingTargets.Result.RETRY,hear(c,"车厂","chang-vehicle-factory","场"),"one syllable cannot pass vehicle factory");
        equal(ReadingTargets.Result.DIFFERENT,hear(c,"目","mu","手"),"clear other known word");
        equal(ReadingTargets.Result.DIFFERENT,hear(c,"牛奶","niunai","奶牛"),"reordered phrase");
        equal(ReadingTargets.Result.DIFFERENT,hear(c,"小马","xiaoma","小鸟"),"clear other complete phrase");
        malformed("");
        malformed("1\tfoo\t目\tmù\t木|木\n");
        malformed("1\t../foo\t目\tmù\t木\n");
        malformed("1\tfoo\t目光\tmù\t\n");
        malformed("1\tfoo\t目\tmù\t木\n1\tfoo\t目\tmù\t\n");
        malformed("1,1\tfoo\t目\tmù\t\n");
        StringBuilder future=new StringBuilder("# 300-lesson capacity fixture\n");
        for(int i=1;i<=300;i++)for(int j=0;j<4;j++)future.append(i)
                .append("\tsynthetic-").append(i).append('-').append(j).append("\t目\tmù\t木\n");
        future.append("51\ttrial-head\t头\ttóu\t投\n")
              .append("300\ttrial-hang\t行\tháng\t航\n")
              .append("300\ttrial-xing\t行\txíng\t型\n");
        ReadingTargets.Catalog larger=ReadingTargets.Catalog.load(
                new ByteArrayInputStream(future.toString().getBytes(StandardCharsets.UTF_8)));
        equal(1203,larger.size(),"four prompts per 300 lessons and later contextual cues");
        equal(ReadingTargets.Result.MATCH,hear(larger,"目","synthetic-1-0","木"),"old match preserved");
        equal(ReadingTargets.Result.MATCH,hear(larger,"头","trial-head","投"),"new reviewed alias");
        equal(ReadingTargets.Result.MATCH,hear(larger,"目","synthetic-300-3","木"),"stable ID 300");
        equal(ReadingTargets.Result.RETRY,hear(larger,"行","trial-hang","行"),"ambiguous written form retries");
        equal(ReadingTargets.Result.RETRY,hear(larger,"行","trial-xing","行行"),"repeating does not resolve ambiguity");
        equal(ReadingTargets.Result.MATCH,hear(larger,"行","trial-xing","型"),"reviewed cue-specific form");
        StringBuilder tooMany=new StringBuilder(future);
        for(int i=0;i<900;i++)tooMany.append("300\tover-").append(i).append("\t目\tmù\t\n");
        malformed(tooMany.toString());
        System.out.println("PASS pronunciation decision for "+count+" prompts across "+lessons.size()+
                           " lessons: "+aliases+" reviewed aliases; echo, fragments, ambiguous tones and unknown keys do not pass.");
    }
}
