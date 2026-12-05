package studio.wordharbor;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataOutputStream;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.MessageDigest;
import java.security.Signature;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.zip.CRC32;
import java.util.zip.DeflaterOutputStream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

public final class ContentPackCurriculumTest {
    private static byte[] utf(String s){return s.getBytes(StandardCharsets.UTF_8);}
    private static String row(int id,int position,String han,String pinyin,String name) {
        String audio="audio/pack-main-"+name+".mp3";
        return "{\"cover\":\"images/one.png\",\"han\":\""+han+"\",\"id\":"+id+
            ",\"position\":"+position+",\"quiz\":[{\"audio\":\""+audio+"\",\"tiles\":[\""+han+
            "\",\"口\",\"手\",\"目\"]}],\"read\":[{\"audio\":\""+audio+"\",\"pinyin\":\""+pinyin+
            "\",\"word\":\""+han+"\"}],\"strokes\":[[[20,50],[100,50]]],\"template\":\"picture-word-v1\"}";
    }
    private static String json(String... rows){return "{\"lessons\":["+String.join(",",rows)+"],\"schema\":1}";}
    private static void chunk(DataOutputStream out,String name,byte[] b)throws IOException{
        byte[] tag=utf(name);CRC32 crc=new CRC32();crc.update(tag);crc.update(b);
        out.writeInt(b.length);out.write(tag);out.write(b);out.writeInt((int)crc.getValue());
    }
    private static byte[] png(int filter)throws IOException{
        ByteArrayOutputStream all=new ByteArrayOutputStream(),comp=new ByteArrayOutputStream();
        try(DataOutputStream out=new DataOutputStream(all)){
            out.write(new byte[]{(byte)137,80,78,71,13,10,26,10});
            chunk(out,"IHDR",new byte[]{0,0,0,1,0,0,0,1,8,6,0,0,0});
            try(DeflaterOutputStream z=new DeflaterOutputStream(comp)){z.write(new byte[]{(byte)filter,50,100,(byte)255,(byte)255});}
            chunk(out,"IDAT",comp.toByteArray());chunk(out,"IEND",new byte[0]);
        }
        return all.toByteArray();
    }
    private static byte[] echo(int count,int variant)throws IOException{
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        try(DataOutputStream out=new DataOutputStream(bytes)){
            out.writeShort(count);
            for(int i=0;i<count;i++)out.writeShort(variant==1?0:i%45*20);
        }
        return bytes.toByteArray();
    }
    private static File zip(Path tmp,String data,Map<String,byte[]> assets)throws IOException{
        File file=Files.createTempFile(tmp,"signed-",".zip").toFile();
        try(ZipOutputStream zip=new ZipOutputStream(Files.newOutputStream(file.toPath()))){
            zip.putNextEntry(new ZipEntry("lesson.json"));zip.write(utf(data));zip.closeEntry();
            for(Map.Entry<String,byte[]> e:assets.entrySet()){
                zip.putNextEntry(new ZipEntry(e.getKey()));zip.write(e.getValue());zip.closeEntry();
            }
        }
        return file;
    }
    private static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format("%02x",x&255));return s.toString();}
    private static ContentPackDownload.Offer offer(int revision,File f,KeyPair key)throws Exception{
        ContentPackArchive.Header h=new ContentPackArchive.Header("main",revision,1,f.length(),
            hex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(f.toPath()))));
        Signature sign=Signature.getInstance("SHA256withRSA");
        sign.initSign(key.getPrivate());sign.update(h.receipt());
        byte[] feed=utf(new String(h.receipt(),StandardCharsets.US_ASCII)+hex(sign.sign())+"\n");
        return ContentPackDownload.parse(feed,"main",0,key.getPublic());
    }
    private static Map<String,byte[]> media(byte[] mp3,String... names)throws Exception {
        Map<String,byte[]> result=new LinkedHashMap<>();
        result.put("images/one.png",png(0));
        for(String name:names){
            result.put("audio/pack-main-"+name+".mp3",mp3);
            result.put("echo/pack-main-"+name+".pcm",echo(500,0));
        }
        return result;
    }
    private static void rejected(ContentPackStore<ContentPackCurriculum.Curriculum> store,Path tmp,KeyPair key,
                                 String json,Map<String,byte[]> assets)throws Exception{
        File f=zip(tmp,json,assets);
        try{store.install(f,offer(3,f,key),()->false);throw new AssertionError("Invalid signed curriculum accepted");}
        catch(IOException expected){}
    }
    private static ContentPackStore<ContentPackCurriculum.Curriculum> store(Path path,KeyPair key,byte[] base,
            ReadingTargets.Catalog bundled)throws Exception{
        return new ContentPackStore<>(path.toFile(),"main",key.getPublic(),
            new ContentPackCurriculum(new ByteArrayInputStream(base),bundled));
    }
    private static void check(boolean ok){if(!ok)throw new AssertionError("curriculum snapshot");}
    public static void main(String[] args)throws Exception{
        Path root=Paths.get("app","assets"), tmp=Files.createTempDirectory("wordharbor-curriculum");
        try{
            byte[] baseline=Files.readAllBytes(root.resolve("content-baseline.tsv"));
            byte[] mp3=Files.readAllBytes(root.resolve("audio/mu.mp3"));
            ReadingTargets.Catalog bundled=ReadingTargets.Catalog.load(Files.newInputStream(root.resolve("reading-targets.tsv")));
            KeyPairGenerator generator=KeyPairGenerator.getInstance("RSA");
            generator.initialize(2048);KeyPair key=generator.generateKeyPair();
            String one=row(56,56,"工","gōng","gong"),two=row(57,57,"厂","chǎng","chang");
            File v1=zip(tmp,json(one),media(mp3,"gong")),v2=zip(tmp,json(one,two),media(mp3,"gong","chang"));
            Path active=tmp.resolve("active-dir");
            ContentPackStore<ContentPackCurriculum.Curriculum> store=store(active,key,baseline,bundled);
            ContentPackStore.Installed<ContentPackCurriculum.Curriculum> first=store.install(v1,offer(1,v1,key),()->false);
            check(first.data.additions.size()==1&&first.data.additions.get(0).id==56);
            check(first.data.reading.find("目","mu")==bundled.find("目","mu"));
            ReadingTargets.Target target=first.data.reading.find("工","pack-main-gong");
            check(target!=null&&first.data.reading.verdict(target,"工",34000,true,false)==ReadingTargets.Result.MATCH);
            check(first.data.reading.verdict(target,"工",34000,false,false)==ReadingTargets.Result.RETRY);
            check(first.data.reading.verdict(target,"工",34000,true,true)==ReadingTargets.Result.RETRY);
            check(!first.data.media.contains("lesson.json")&&first.data.media.contains("echo/pack-main-gong.pcm"));
            check(store(active,key,baseline,bundled).load().data.mapJson.equals(first.data.mapJson));
            check(store.install(v2,offer(2,v2,key),()->false).data.additions.size()==2);
            check(store(tmp.resolve("direct"),key,baseline,bundled).install(v2,offer(2,v2,key),()->false).data.additions.size()==2);
            byte[] folded=utf(new String(baseline,StandardCharsets.UTF_8)+"56\t56\t工\n");
            ContentPackStore.Installed<ContentPackCurriculum.Curriculum> afterApk=store(active,key,folded,bundled).load();
            check(afterApk.data.additions.size()==1&&afterApk.data.additions.get(0).id==57&&!afterApk.data.mapJson.contains("\"han\":\"工\""));
            check(afterApk.data.reading.find("工","pack-main-gong")==null&&afterApk.data.reading.find("厂","pack-main-chang")!=null);
            rejected(store,tmp,key,json(one),media(mp3,"gong")); // removal
            rejected(store,tmp,key,json(row(56,56,"鱼","yú","gong"),two),media(mp3,"gong","chang")); // replacement
            rejected(store,tmp,key,json(row(54,56,"工","gōng","gong"),two),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(row(56,56,"飞","fēi","gong"),two),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(one,row(57,58,"厂","chǎng","chang")),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(one,two).replace("\"schema\":1","\"schema\":1,\"schema\":1"),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(one,two).replace("picture-word-v1","evaluate-js"),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(one,two).replace("gōng","gōng gōng"),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(one,two).replace("[100,50]","[401,50]"),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(one,two).replace("images/one.png","//example.test/art.png"),media(mp3,"gong","chang"));
            rejected(store,tmp,key,json(one,two).replace("pack-main-","sample-"),media(mp3,"gong","chang"));
            Map<String,byte[]> bad=media(mp3,"gong","chang");bad.remove("echo/pack-main-gong.pcm");
            rejected(store,tmp,key,json(one,two),bad);
            bad=media(mp3,"gong","chang");bad.put("echo/pack-main-gong.pcm",echo(500,1));
            rejected(store,tmp,key,json(one,two),bad);
            bad=media(mp3,"gong","chang");bad.put("audio/pack-main-gong.mp3",new byte[]{'I','D','3',3,0,0,0,0,0,0});
            rejected(store,tmp,key,json(one,two),bad);
            bad=media(mp3,"gong","chang");bad.put("images/one.png",png(8));
            rejected(store,tmp,key,json(one,two),bad);
            bad=media(mp3,"gong","chang");bad.put("images/unreferenced.png",png(0));
            rejected(store,tmp,key,json(one,two),bad);
            check(store(active,key,baseline,bundled).load().assets.header.revision==2);
            check(Arrays.equals(first.assets.read("audio/pack-main-gong.mp3",2*1024*1024),mp3));
            System.out.println("PASS: native signed curriculum, baseline folding, cumulative/skip/restart, bound echo+reading, broken media/schema/identity rejected with previous pack intact.");
        }finally{
            try(java.util.stream.Stream<Path> paths=Files.walk(tmp)){
                for(Path p:paths.sorted(java.util.Comparator.reverseOrder()).toArray(Path[]::new))Files.deleteIfExists(p);
            }
        }
    }
}
