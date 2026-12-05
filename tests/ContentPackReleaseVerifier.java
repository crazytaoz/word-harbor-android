package studio.wordharbor;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.Comparator;
import java.util.stream.Stream;

/** The publisher runs the same native validator against the exact release bytes. */
public final class ContentPackReleaseVerifier {
    public static void main(String[] args)throws Exception {
        if(args.length!=6&&args.length!=8)throw new IllegalArgumentException(
            "channel public.der baseline.tsv reading.tsv candidate-feed candidate.zip [previous-feed previous.zip]");
        byte[] publicDer=Files.readAllBytes(Paths.get(args[1]));
        if(publicDer.length>2048)throw new IOException("Publisher key too large");
        PublicKey trusted=KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(publicDer));
        if(!(trusted instanceof RSAPublicKey)||((RSAPublicKey)trusted).getModulus().bitLength()<2048)
            throw new IOException("Publisher key requires RSA 2048 or better");
        ReadingTargets.Catalog bundled=ReadingTargets.Catalog.load(Files.newInputStream(Paths.get(args[3])));
        ContentPackCurriculum schema=new ContentPackCurriculum(Files.newInputStream(Paths.get(args[2])),bundled);
        Path work=Files.createTempDirectory("wordharbor-verify-publish");
        try{
            ContentPackStore<ContentPackCurriculum.Curriculum> store=new ContentPackStore<>(work.toFile(),args[0],trusted,schema);
            int installed=0;
            if(args.length==8){
                ContentPackDownload.Offer prior=readOffer(args[6],args[0],0,trusted);
                store.install(new File(args[7]),prior,()->false);
                installed=prior.header.revision;
            }
            ContentPackDownload.Offer candidate=readOffer(args[4],args[0],installed,trusted);
            ContentPackStore.Installed<ContentPackCurriculum.Curriculum> ready=store.install(new File(args[5]),candidate,()->false);
            if(ready.data.additions.isEmpty())throw new IOException("No course additions for this baseline");
            System.out.printf("PASS resource channel %s revision %d with %d map entries beyond baseline%n",
                candidate.header.id,candidate.header.revision,ready.data.additions.size());
        }finally{
            try(Stream<Path> files=Files.walk(work)){
                for(Path p:files.sorted(Comparator.reverseOrder()).toArray(Path[]::new))Files.deleteIfExists(p);
            }
        }
    }
    private static ContentPackDownload.Offer readOffer(String path,String channel,int installed,PublicKey key)throws Exception{
        Path receipt=Paths.get(path);
        if(Files.size(receipt)>4096)throw new IOException("Receipt length");
        ContentPackDownload.Offer offer=ContentPackDownload.parse(Files.readAllBytes(receipt),channel,installed,key);
        if(offer==null)throw new IOException("No strictly newer revision");
        return offer;
    }
}
