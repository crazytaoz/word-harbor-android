package studio.wordharbor;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.Comparator;
import java.util.stream.Stream;

public final class BundledCourseSeedTest {
    private static void verify(boolean ok) {
        if (!ok) throw new AssertionError("Bundled course seed policy failed");
    }

    public static void main(String[] args) throws Exception {
        Path assets=Paths.get("app/assets");
        PublicKey key=KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(
                Files.readAllBytes(Paths.get("docs/release/course-publisher-public.der"))));
        Path work=Files.createTempDirectory("wordharbor-bundled-course-test-");
        try {
            Path root=work.resolve("good");
            BundledCourseSeed.Assets files=name->Files.newInputStream(assets.resolve(name));
            ReadingTargets.Catalog reading=ReadingTargets.Catalog.load(Files.newInputStream(assets.resolve("reading-targets.tsv")));
            ContentPackCurriculum validator=new ContentPackCurriculum(Files.newInputStream(assets.resolve("content-baseline.tsv")),reading);
            ContentPackStore<ContentPackCurriculum.Curriculum> store=new ContentPackStore<>(root.toFile(),"main",key,validator);
            ContentPackStore.Installed<ContentPackCurriculum.Curriculum> installed=
                BundledCourseSeed.load(store,key,files,work.toFile(),()->false);
            verify(installed.assets.header.revision==1 && installed.data.additions.size()==1);
            verify(installed.data.additions.get(0).id==59);
            store=new ContentPackStore<>(root.toFile(),"main",key,validator);
            verify(BundledCourseSeed.load(store,key,name->{throw new AssertionError("Reopened bundled assets");},work.toFile(),()->false)
                    .assets.header.revision==1);
            Path damaged=work.resolve("damaged");
            ContentPackStore<ContentPackCurriculum.Curriculum> invalid=new ContentPackStore<>(damaged.toFile(),"main",key,validator);
            try {
                BundledCourseSeed.load(invalid,key,name->name.endsWith(".zip")
                    ? new ByteArrayInputStream(new byte[]{1,2,3}) : files.open(name),work.toFile(),()->false);
                throw new AssertionError("Corrupt archive accepted");
            } catch (IOException expected) {}
            verify(!Files.exists(damaged.resolve("active")));
            System.out.println("PASS: genuine offline Fish seed, cold reload, corrupt content never activated");
        } finally {
            try (Stream<Path> paths=Files.walk(work)) {
                for (Path p:paths.sorted(Comparator.reverseOrder()).toArray(Path[]::new)) Files.deleteIfExists(p);
            }
        }
    }
}
