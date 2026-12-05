package studio.wordharbor;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.Signature;
import java.util.Arrays;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

public final class ContentPackStoreTest {
    private static File pack(File dir,String data) throws Exception {
        File path=File.createTempFile("download-", ".zip",dir);
        try(ZipOutputStream zip=new ZipOutputStream(Files.newOutputStream(path.toPath()))){
            zip.putNextEntry(new ZipEntry("lesson.json"));
            zip.write(data.getBytes(StandardCharsets.UTF_8));
            zip.closeEntry();
        }
        return path;
    }
    private static ContentPackDownload.Offer offer(int revision,File file,KeyPair key) throws Exception {
        ContentPackArchive.Header h=new ContentPackArchive.Header("main",revision,1,file.length(),
            hex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(file.toPath()))));
        Signature s=Signature.getInstance("SHA256withRSA");
        s.initSign(key.getPrivate());s.update(h.receipt());
        String feed=new String(h.receipt(),StandardCharsets.US_ASCII)+hex(s.sign())+"\n";
        return ContentPackDownload.parse(feed.getBytes(StandardCharsets.US_ASCII),"main",0,key.getPublic());
    }
    private static String hex(byte[] b) {
        StringBuilder text=new StringBuilder();for(byte x:b)text.append(String.format("%02x",x&255));return text.toString();
    }
    private interface Step {void run() throws Exception;}
    private static void reject(Step step) throws Exception{
        try{step.run();throw new AssertionError("Invalid archive activated");}catch(IOException expected){}
    }
    static void same(Object a,Object b){if(!a.equals(b))throw new AssertionError(a+" != "+b);}
    private static ContentPackStore<List<String>> store(File root,KeyPair key) {
        return new ContentPackStore<>(root,"main",key.getPublic(),(asset,previous)->{
            String data=new String(asset.read("lesson.json",64),StandardCharsets.UTF_8);
            List<String> rows=Arrays.asList(data.split(","));
            if(rows.isEmpty()||!rows.get(0).equals("工")||previous!=null&&
                (rows.size()<previous.size()||!rows.subList(0,previous.size()).equals(previous)))
                throw new IOException("Noncumulative lessons");
            rejectAsset(asset);
            return rows;
        });
    }
    private static void rejectAsset(ContentPackStore.Snapshot assets) throws IOException {
        try{assets.open("../active");throw new AssertionError("Unknown asset accessible");}
        catch(IOException expected){}
    }
    public static void main(String[] args) throws Exception {
        File tmp=Files.createTempDirectory("wordharbor-store-test").toFile();
        try {
            KeyPairGenerator generator=KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);KeyPair key=generator.generateKeyPair();
            File root=new File(tmp,"private");
            ContentPackStore<List<String>> writer=store(root,key);
            if(writer.load()!=null)throw new AssertionError();
            File v1=pack(tmp,"工"),v2=pack(tmp,"工,厂"),dropped=pack(tmp,"工,鱼");
            ContentPackDownload.Offer one=offer(1,v1,key),two=offer(2,v2,key),drop=offer(3,dropped,key);
            ContentPackStore.Installed<List<String>> first=writer.install(v1,one,()->false);
            same(first.data,Arrays.asList("工"));
            same(store(root,key).load().data,first.data);
            byte[] pointer=Files.readAllBytes(new File(root,"active").toPath());
            reject(()->writer.install(v2,two,()->true));
            reject(()->writer.install(v1,two,()->false));
            same(hex(Files.readAllBytes(new File(root,"active").toPath())),hex(pointer));
            same(writer.install(v2,two,()->false).data,Arrays.asList("工","厂"));
            same(new String(first.assets.read("lesson.json",64),StandardCharsets.UTF_8),"工");
            reject(()->writer.install(v1,one,()->false));
            reject(()->writer.install(dropped,drop,()->false));
            same(store(root,key).load().data,Arrays.asList("工","厂"));
            same(store(new File(tmp,"direct"),key).install(v2,two,()->false).data,Arrays.asList("工","厂"));
            System.out.println("PASS: verified atomic pointer, offline reload, old media snapshot, bad/cancelled/stale/replaced lessons rejected, direct skip");
        } finally {clean(tmp);}
    }
    private static void clean(File file) throws IOException{
        if(file.isDirectory())for(File child:file.listFiles())clean(child);
        Files.deleteIfExists(file.toPath());
    }
}
