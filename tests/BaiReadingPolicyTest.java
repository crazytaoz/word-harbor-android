package studio.wordharbor;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;

public final class BaiReadingPolicyTest {
    private static void expect(ReadingTargets.Result want,ReadingTargets.Result got) {
        if(want!=got)throw new AssertionError(want+" != "+got);
    }
    public static void main(String[] args) throws Exception {
        byte[] manifest="60\tbai-han\t白\tbái\t\n".getBytes(StandardCharsets.UTF_8);
        ReadingTargets.Catalog c=ReadingTargets.Catalog.load(new ByteArrayInputStream(manifest));
        ReadingTargets.Target target=c.find("白","bai-han");
        expect(ReadingTargets.Result.MATCH,c.verdict(target,"白",16000,true,false));
        expect(ReadingTargets.Result.RETRY,c.verdict(target,"百",16000,true,false));
        expect(ReadingTargets.Result.RETRY,c.verdict(target,"白兔",16000,true,false));
        expect(ReadingTargets.Result.RETRY,c.verdict(target,"",16000,false,false));
        expect(ReadingTargets.Result.RETRY,c.verdict(target,"白",16000,true,true));
        expect(ReadingTargets.Result.UNAVAILABLE,c.verdict(c.find("百","bai-han"),"百",16000,true,false));
        System.out.println("PASS White ASR transcript policy: exact word only, different tone, silence and demo-echo reject");
    }
}
