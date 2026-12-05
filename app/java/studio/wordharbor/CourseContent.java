package studio.wordharbor;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.res.AssetManager;
import android.util.Log;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/** Native download and activation UI. Disabled completely unless a publisher public key is bundled. */
final class CourseContent {
    interface Mounted { void use(ContentPackStore.Installed<ContentPackCurriculum.Curriculum> pack); }
    private static final String CHANNEL="main";
    private final Activity host;
    private final PublicKey key;
    private final Mounted mounted;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private final AtomicBoolean busy=new AtomicBoolean();
    private final AtomicBoolean closed=new AtomicBoolean();
    private ContentPackStore<ContentPackCurriculum.Curriculum> store; // worker only
    private AlertDialog currentDialog;
    private AtomicBoolean cancellation;

    static CourseContent create(Activity host,Mounted mounted){
        try (InputStream source=host.getAssets().open("course-pack-public.der");
             ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
            ContentPackDownload.copy(source,bytes,2048,null,()->false,System.nanoTime());
            PublicKey key=KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(bytes.toByteArray()));
            if(!(key instanceof RSAPublicKey)||((RSAPublicKey)key).getModulus().bitLength()<2048)return null;
            return new CourseContent(host,key,mounted);
        }catch(Exception noConfiguredKey){return null;}
    }
    private CourseContent(Activity host,PublicKey key,Mounted mounted){this.host=host;this.key=key;this.mounted=mounted;}

    private ContentPackStore<ContentPackCurriculum.Curriculum> store()throws IOException {
        if(store==null){
            AssetManager assets=host.getAssets();
            ReadingTargets.Catalog bundled=ReadingTargets.Catalog.load(assets.open("reading-targets.tsv"));
            ContentPackCurriculum validator=new ContentPackCurriculum(assets.open("content-baseline.tsv"),bundled);
            store=new ContentPackStore<>(new File(host.getNoBackupFilesDir(),"course-v1"),CHANNEL,key,validator);
        }
        return store;
    }
    void boot(){
        worker.execute(()->{
            ContentPackStore.Installed<ContentPackCurriculum.Curriculum> pack=null;
            try {
                ContentPackStore<ContentPackCurriculum.Curriculum> target=store();
                pack="studio.wordharbor.v2".equals(host.getPackageName())
                    ? BundledCourseSeed.load(target,key,host.getAssets()::open,host.getCacheDir(),closed::get)
                    : target.load();
            }
            catch(Exception unavailable){Log.w("WordHarbor","Saved course update not mounted");}
            final ContentPackStore.Installed<ContentPackCurriculum.Curriculum> saved=pack;
            host.runOnUiThread(()->{if(live())mounted.use(saved);});
        });
    }
    void check(){
        if(!live()||!busy.compareAndSet(false,true))return;
        AtomicBoolean cancel=new AtomicBoolean();
        AlertDialog loading=waitFor("检查课程更新","正在检查资源包，不会修改现有学习记录。",cancel);
        worker.execute(()->{
            try{
                ContentPackStore.Installed<ContentPackCurriculum.Curriculum> old=store().load();
                ContentPackDownload.Offer offer=ContentPackDownload.check(CHANNEL,old==null?0:old.assets.header.revision,key,
                    ()->cancel.get()||closed.get());
                complete(loading,()->{
                    if(cancel.get())return;
                    if(offer==null)message("没有新的资源包","课程仍可离线使用。");
                    else currentDialog=new AlertDialog.Builder(host).setTitle("发现课程资源包")
                        .setMessage(String.format(java.util.Locale.ROOT,"下载约 %.1f MB。验证通过后回到地图，不会重新安装应用，也不会清除进度。",offer.header.size/1048576d))
                        .setNegativeButton("稍后",null).setPositiveButton("下载",(d,b)->install(offer)).show();
                });
            }catch(Exception failure){
                complete(loading,()->{if(!cancel.get())message("未能检查课程更新","请确认网络可以访问 GitHub。原来的课程和进度不受影响。");});
            }
        });
    }

    private void install(ContentPackDownload.Offer offer){
        if(!live()||!busy.compareAndSet(false,true))return;
        AtomicBoolean cancel=new AtomicBoolean();
        AlertDialog loading=waitFor("下载课程资源","正在下载并校验；此前的课程仍安全保留。",cancel);
        worker.execute(()->{
            File staged=null;
            try{
                staged=ContentPackDownload.stage(offer,host.getCacheDir(),()->cancel.get()||closed.get());
                ContentPackStore.Installed<ContentPackCurriculum.Curriculum> revision=
                    store().install(staged,offer,()->cancel.get()||closed.get());
                complete(loading,()->mounted.use(revision));
            }catch(Exception failed){
                complete(loading,()->{
                    if(!cancel.get())message("课程未更新","下载、签名或课程内容校验未通过。仍使用原来的课程和进度。");
                });
            }finally{if(staged!=null)staged.delete();}
        });
    }

    private AlertDialog waitFor(String title,String detail,AtomicBoolean cancel){
        cancellation=cancel;
        currentDialog=new AlertDialog.Builder(host).setTitle(title).setMessage(detail).setCancelable(false)
            .setNegativeButton("取消",(d,b)->cancel.set(true)).show();
        return currentDialog;
    }
    private void complete(AlertDialog dialog,Runnable change){
        host.runOnUiThread(()->{
            if(currentDialog==dialog){dialog.dismiss();currentDialog=null;}
            busy.set(false);
            if(live())change.run();
        });
    }
    private void message(String title,String text){
        currentDialog=new AlertDialog.Builder(host).setTitle(title).setMessage(text).setPositiveButton("好",null).show();
    }
    private boolean live(){return !closed.get()&&!host.isFinishing()&&!host.isDestroyed();}
    void close(){
        closed.set(true);
        if(cancellation!=null)cancellation.set(true);
        if(currentDialog!=null)currentDialog.dismiss();
        worker.shutdown();
    }
}
