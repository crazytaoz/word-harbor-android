package studio.wordharbor;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.util.concurrent.atomic.AtomicInteger;

public final class ContentPackDownloadTest {
    private static final String HASH="abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789";
    private interface Step { void run() throws Exception; }
    private static void rejects(Step step) throws Exception {
        try {step.run();throw new AssertionError("Invalid content accepted");}
        catch(IOException expected) {}
    }
    private static byte[] bytes(String value) {return value.getBytes(StandardCharsets.US_ASCII);}
    private static void check(boolean ok) {if(!ok)throw new AssertionError();}
    public static void main(String[] args) throws Exception {
        KeyPairGenerator generator=KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        KeyPair key=generator.generateKeyPair(), unrelated=generator.generateKeyPair();
        ContentPackArchive.Header header=new ContentPackArchive.Header("main",2,1,123,HASH);
        Signature signer=Signature.getInstance("SHA256withRSA");
        signer.initSign(key.getPrivate());signer.update(header.receipt());
        StringBuilder text=new StringBuilder(new String(header.receipt(),StandardCharsets.US_ASCII));
        for(byte b:signer.sign())text.append(String.format("%02x",b&255));
        String signed=text.append('\n').toString();
        ContentPackDownload.Offer offer=ContentPackDownload.parse(bytes(signed),"main",0,key.getPublic());
        check(offer.header.revision==2&&offer.receiptSignature().length==256);
        check(offer.asset().toString().equals(UpdateChannel.RELEASES+
            "/download/content-main-r2/WordHarbor-content-main-r2-"+HASH+".zip"));
        check(ContentPackDownload.parse(bytes(signed),"main",2,key.getPublic())==null);
        for(String invalid:new String[]{signed.replace("123","122"),signed.replace("\n2\n","\n02\n"),
                   signed+"extra\n",signed.replace("main","main/other"),signed.replace("\n","\r\n")})
            rejects(()->ContentPackDownload.parse(bytes(invalid),"main",0,key.getPublic()));
        rejects(()->ContentPackDownload.parse(bytes(signed),"other",0,key.getPublic()));
        rejects(()->ContentPackDownload.parse(bytes(signed),"main",0,unrelated.getPublic()));
        check(UpdateChannel.redirectAllowed(URI.create("https://release-assets.githubusercontent.com/asset?download")));
        for(String redirect:new String[]{"http://release-assets.githubusercontent.com/a","https://evil@release-assets.githubusercontent.com/a",
             "https://release-assets.githubusercontent.com.example.test/a","https://objects.githubusercontent.com:500/a"})
            check(!UpdateChannel.redirectAllowed(URI.create(redirect)));
        byte[] data=bytes("123");
        ByteArrayOutputStream buffer=new ByteArrayOutputStream();
        check(ContentPackDownload.copy(new ByteArrayInputStream(data),buffer,3,null,()->false,System.nanoTime())==3);
        check(new String(buffer.toByteArray(),StandardCharsets.US_ASCII).equals("123"));
        rejects(()->ContentPackDownload.copy(new ByteArrayInputStream(data),buffer,2,null,()->false,System.nanoTime()));
        AtomicInteger polls=new AtomicInteger();
        rejects(()->ContentPackDownload.copy(new ByteArrayInputStream(data),buffer,3,null,()->polls.incrementAndGet()==2,System.nanoTime()));
        System.out.println("PASS: authenticated feed, explicit channel/revision and asset, bounded cancellable copy, HTTPS redirect allowlist");
    }
}
