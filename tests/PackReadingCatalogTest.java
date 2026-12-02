package studio.wordharbor;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;

public final class PackReadingCatalogTest {
    private static ReadingTargets.Catalog rows(String t) throws IOException {
        return ReadingTargets.Catalog.load(new ByteArrayInputStream(t.getBytes(StandardCharsets.UTF_8)));
    }
    private static void check(boolean ok) {
        if (!ok) throw new AssertionError("pack reading snapshot");
    }
    public static void main(String[] args) throws Exception {
        ReadingTargets.Catalog bundled = rows("42\teight-ba\t八\tbā\t\n14\tmouth-mu\t目\tmù\t\n");
        ReadingTargets.Catalog fromPack = rows("51\tpack-first-dad\t爸\tbà\t\n");
        ReadingTargets.Target old = bundled.find("八","eight-ba");
        ReadingTargets.Target next = fromPack.find("爸","pack-first-dad");
        ReadingTargets.Catalog active = bundled.plusPack(fromPack,"first",Collections.singleton("pack-first-dad"));
        check(active.find("八","eight-ba")==old && bundled.find("爸","pack-first-dad")==null);
        check(active.find("爸","pack-first-dad")==next);
        check(active.verdict(next,"爸",36000,true,false)==ReadingTargets.Result.MATCH);
        check(active.verdict(next,"八",36000,true,false)==ReadingTargets.Result.RETRY);
        check(active.verdict(next,"爸",36000,false,false)==ReadingTargets.Result.RETRY);
        check(active.verdict(next,"爸",36000,true,true)==ReadingTargets.Result.RETRY);
        check(bundled.verdict(next,"爸",36000,true,false)==ReadingTargets.Result.UNAVAILABLE);
        for (String id : Arrays.asList("other","bad/id")) {
            try { bundled.plusPack(fromPack,id,Collections.singleton("pack-first-dad"));throw new AssertionError("wrong prefix accepted"); }
            catch (IOException expected) {}
        }
        try { bundled.plusPack(fromPack,"first",Collections.emptySet());throw new AssertionError("missing cue accepted"); }
        catch (IOException expected) {}
        try { bundled.plusPack(fromPack,"first",new HashSet<>(Arrays.asList("pack-first-dad","pack-first-extra")));throw new AssertionError("extra cue accepted"); }
        catch (IOException expected) {}
        try { active.plusPack(fromPack,"first",Collections.singleton("pack-first-dad"));throw new AssertionError("duplicate cue accepted"); }
        catch (IOException expected) {}
        System.out.println("PASS: cached bundled catalog, immutable pack merge, gentle tone/silence/echo, exact cue binding and rejection");
    }
}
