package studio.wordharbor;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.Signature;
import java.util.Arrays;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

public final class ContentPackArchiveTest {
    private static File zip(File dir, String asset, byte[] payload) throws Exception {
        File file = File.createTempFile("pack", ".zip", dir);
        try (ZipOutputStream out = new ZipOutputStream(new FileOutputStream(file))) {
            out.putNextEntry(new ZipEntry("lesson.json"));
            out.write("{\"schema\":1}".getBytes(StandardCharsets.UTF_8));
            out.closeEntry();
            out.putNextEntry(new ZipEntry(asset));
            out.write(payload);
            out.closeEntry();
        }
        return file;
    }
    private static ContentPackArchive.Header receipt(File f, int engine) throws Exception {
        StringBuilder hash = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(f.toPath())))
            hash.append(String.format("%02x", b & 255));
        return new ContentPackArchive.Header("sample-one", 2, engine, f.length(), hash.toString());
    }
    private static byte[] sign(ContentPackArchive.Header h, KeyPair key) throws Exception {
        Signature signer = Signature.getInstance("SHA256withRSA");
        signer.initSign(key.getPrivate());
        signer.update(h.receipt());
        return signer.sign();
    }
    private interface Check { void run() throws Exception; }
    private static void rejected(Check check) throws Exception {
        try {
            check.run();
            throw new AssertionError("Invalid pack accepted");
        } catch (IOException|IllegalArgumentException expected) {}
    }
    public static void main(String[] args) throws Exception {
        File tmp = Files.createTempDirectory("wordharbor-pack-fixture").toFile();
        try {
            KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);
            KeyPair correct = generator.generateKeyPair(), unrelated = generator.generateKeyPair();
            File pack = zip(tmp, "audio/sample.mp3", new byte[]{(byte)0xff,(byte)0xfb,0,0});
            ContentPackArchive.Header h = receipt(pack,1);
            byte[] signed = sign(h, correct);
            if (!ContentPackArchive.inspect(pack,h,signed,correct.getPublic(),1)
                    .equals(Arrays.asList("lesson.json","audio/sample.mp3"))) throw new AssertionError();
            rejected(() -> ContentPackArchive.inspect(pack,h,signed,unrelated.getPublic(),0));
            rejected(() -> ContentPackArchive.inspect(pack,h,signed,correct.getPublic(),2));
            ContentPackArchive.Header wrongEngine = receipt(pack,2);
            rejected(() -> ContentPackArchive.inspect(pack,wrongEngine,sign(wrongEngine,correct),correct.getPublic(),0));
            rejected(() -> ContentPackArchive.inspect(pack,new ContentPackArchive.Header("sample-one",2,1,pack.length()+1,h.sha),signed,correct.getPublic(),0));
            ContentPackArchive.Header wrongHash = new ContentPackArchive.Header("sample-one",2,1,pack.length(),
                "0000000000000000000000000000000000000000000000000000000000000000");
            rejected(() -> ContentPackArchive.inspect(pack,wrongHash,sign(wrongHash,correct),correct.getPublic(),0));
            for (String name : new String[]{"../index.html","game.js","images/picture.svg","audio/a.mp3.exe","/etc/test","audio/no.mp3","audio/bad.mp3","images/huge.png"}) {
                byte[] bytes=name.endsWith(".png") ? new byte[]{(byte)137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,16,0,0,0,0,2} : new byte[]{0,0,0,0};
                File next = zip(tmp,name,bytes);
                ContentPackArchive.Header offer = receipt(next,1);
                rejected(() -> ContentPackArchive.inspect(next,offer,sign(offer,correct),correct.getPublic(),0));
            }
            System.out.println("PASS: known publisher, engine/revision, size, SHA-256, data-only archive, traversal and mislabeled/oversize image rejection");
        } finally {
            for (File file : tmp.listFiles()) Files.deleteIfExists(file.toPath());
            Files.deleteIfExists(tmp.toPath());
        }
    }
}
