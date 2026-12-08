package studio.wordharbor;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.pm.PackageManager;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;

import com.k2fsa.sherpa.onnx.OnlineRecognizer;
import com.k2fsa.sherpa.onnx.OnlineRecognizerConfig;
import com.k2fsa.sherpa.onnx.OnlineStream;
import studio.wordharbor.reading.ReadingLogic;

import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Opt-in, foreground-only read-along. JavaScript never receives samples or transcripts. */
public final class OfflineReading {
    static final int REQUEST_MIC = 231;
    private static final long RECORD_MS = 4000L;

    interface Listener {
        void event(int ticket, String state);
    }

    private final Activity host;
    private final Listener listener;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final ReadingLogic.Session session = new ReadingLogic.Session();
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Object micLock = new Object();
    private volatile long active = -1;
    private volatile boolean closed;
    private boolean visible;
    private int ticket;
    private int retryTicket;
    private static final String SETTINGS = "wordharbor_parent";
    private static final String AUTO_READING = "auto_reading_consent_v1";
    private boolean permissionPending;
    private AlertDialog consent;
    private ReadingTargets.Catalog catalog;
    private ReadingTargets.Catalog promptCatalog;
    private ContentPackStore.Installed<ContentPackCurriculum.Curriculum> installedPack, promptPack;
    private ContentPackVoice packDemo;
    private ReadingTargets.Target target;
    private MediaPlayer demo;
    private AudioRecord mic; // under micLock
    private OnlineRecognizer engine; // worker only

    OfflineReading(Activity activity, Listener out) {
        host = activity;
        listener = out;
        session.parent(host.getSharedPreferences(SETTINGS, Activity.MODE_PRIVATE)
            .getBoolean(AUTO_READING, false) && allowed());
    }

    @JavascriptInterface public boolean available() { return true; }
    @JavascriptInterface public void settings() { ui.post(this::settingsOnUi); }
    @JavascriptInterface public void prompt(int key, String word, String cue) {
        if (key <= 0 || word == null || word.length() > 24 || cue == null ||
                cue.length() > 60 || !cue.matches("[a-z0-9][a-z0-9-]*")) return;
        ui.post(() -> promptOnUi(key, word, cue));
    }
    @JavascriptInterface public void start(int key) { ui.post(() -> startOnUi(key)); }
    @JavascriptInterface public void retry(int oldKey, int newKey) {
        if (oldKey > 0 && newKey > oldKey) ui.post(() -> retryOnUi(oldKey, newKey));
    }
    @JavascriptInterface public void cancel(int key) { ui.post(() -> { if (key == ticket) abort(); }); }
    @JavascriptInterface public void sync() { ui.post(this::sendMode); }

    private boolean allowed() {
        return host.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }
    private void sendMode() {
        if (!closed) listener.event(0, session.enabled() && allowed() ? "enabled" : "disabled");
    }
    private void settingsOnUi() {
        if (!visible || closed || permissionPending || consent != null) return;
        final boolean on = session.enabled() && allowed();
        AlertDialog.Builder settings = new AlertDialog.Builder(host).setTitle("设置 · 跟读判音");
        if (on) {
            settings.setMessage("自动判读已开启。每张跟读卡播完范读后会自动录音。")
                .setNegativeButton("保持开启", null)
                .setPositiveButton("关闭自动判读", (d, which) -> setMode(false));
        } else {
            settings.setMessage("家长开启后，每张跟读卡播放范读，再自动录音最多 4 秒；需要重读时，语音提示后会自动重录。录音只在设备内存处理，不保存、不上传。可以暂停或跳过，可在这里随时关闭。")
                .setNegativeButton("暂不开启", null)
                .setPositiveButton("我是家长，同意开启", (d, which) -> {
                    if (!visible || closed) return;
                    if (allowed()) setMode(true);
                    else {
                        permissionPending = true;
                        host.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQUEST_MIC);
                    }
                });
        }
        consent = settings.create();
        consent.setOnDismissListener(d -> consent = null);
        consent.show();
    }

    private void setMode(boolean enabled) {
        abort();
        session.parent(enabled);
        host.getSharedPreferences(SETTINGS, Activity.MODE_PRIVATE).edit()
            .putBoolean(AUTO_READING, enabled).apply();
        sendMode();
    }

    void permissionResult() {
        if (!permissionPending || closed) return;
        permissionPending = false;
        setMode(allowed());
    }

    /** Native-only entry: called with the same revision the map will expose. */
    void replaceVerifiedPack(ContentPackStore.Installed<ContentPackCurriculum.Curriculum> pack) {
        if (Looper.myLooper()!=Looper.getMainLooper()) throw new IllegalStateException("Pack must mount on UI thread");
        if (closed || installedPack==pack) return;
        abort();
        installedPack=pack;
    }

    private void promptOnUi(int key, String word, String cue) {
        if (closed || !visible) return;
        abort();
        ticket = key;
        if (!session.enabled() || !allowed()) { emit("unavailable"); return; }
        try {
            if (catalog == null) {
                try (InputStream input = host.getAssets().open("reading-targets.tsv")) {
                    catalog = ReadingTargets.Catalog.load(input);
                }
            }
            ContentPackStore.Installed<ContentPackCurriculum.Curriculum> activePack=installedPack;
            promptCatalog = activePack==null ? catalog : activePack.data.reading;
            promptPack = activePack!=null && activePack.data.packReadingCues.contains(cue) ? activePack : null;
            target = promptCatalog.find(word, cue);
            if (target == null) { emit("unavailable"); return; }
            final long version = session.play();
            {
                final MediaPlayer source = new MediaPlayer();
                demo = source;
                source.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                if (promptPack != null) {
                    packDemo = new ContentPackVoice(promptPack,cue);
                    source.setDataSource(packDemo);
                } else try (AssetFileDescriptor fd = host.getAssets().openFd("audio/"+cue+".mp3")) {
                    source.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
                }
                source.setOnErrorListener((mp, what, extra) -> {
                    if (demo == mp) { abortCapture(); emit("unavailable"); }
                    return true;
                });
                source.setOnPreparedListener(mp -> {
                    if (demo == mp && visible && key == ticket && !closed) {
                        try { mp.start(); }
                        catch (RuntimeException error) { abortCapture(); emit("unavailable"); }
                    }
                });
                source.setOnCompletionListener(mp -> {
                    if (demo != mp || !visible || key != ticket ||
                        !session.completed(version,SystemClock.elapsedRealtime())) return;
                    stopDemo();
                    armAfterAudio(key, version);
                });
                source.prepareAsync();
            }
        } catch (IOException|RuntimeException failure) {
            abortCapture();
            emit("unavailable");
        }
    }

    private void armAfterAudio(int key, long version) {
        emit("guard");
        ui.postDelayed(() -> {
            if (visible && key == ticket && allowed() &&
                session.canArm(version,SystemClock.elapsedRealtime())) emit("armed");
        }, ReadingLogic.DEMO_SETTLE_MS+30);
    }

    private void retryOnUi(int oldKey,int newKey) {
        if (closed || !visible || !allowed() || !session.enabled() || target == null || active >= 0
            || ticket != oldKey || retryTicket != oldKey || session.state() != ReadingLogic.State.READY) return;
        retryTicket=0;
        ticket=newKey;
        // The local encouragement ended before JS requested retry. Keep an echo settling
        // interval and the exact same target; do not re-run the original demo.
        long version=session.play();
        if (session.completed(version,SystemClock.elapsedRealtime())) armAfterAudio(newKey,version);
    }

    private void startOnUi(int key) {
        if (closed || key != ticket || target == null || active >= 0) return;
        final long token = session.begin(visible,allowed());
        if (token < 0) { if (!allowed()) emit("unavailable"); return; }
        final ReadingTargets.Target selected = target;
        final ReadingTargets.Catalog selectedCatalog = promptCatalog;
        final ContentPackStore.Installed<ContentPackCurriculum.Curriculum> selectedPack = promptPack;
        active = token;
        emit("opening");
        worker.execute(() -> record(token,selected,selectedCatalog,selectedPack));
    }

    private boolean current(long token) { return !closed && active == token; }
    private void emit(String state) { if (!closed && visible && ticket > 0) listener.event(ticket,state); }
    private void stopDemo() {
        MediaPlayer player = demo;
        demo = null;
        ContentPackVoice buffer=packDemo;
        packDemo=null;
        try { if (player != null) player.release(); }
        finally { if (buffer!=null) buffer.close(); }
    }
    private static void stop(AudioRecord source) {
        if (source != null) {
            try { if (source.getRecordingState()==AudioRecord.RECORDSTATE_RECORDING) source.stop(); }
            catch (RuntimeException ignored) {}
        }
    }
    private void release(AudioRecord source) {
        synchronized(micLock) {
            if (mic==source) mic=null;
            stop(source);
            try { source.release(); } catch (RuntimeException ignored) {}
        }
    }
    private void abortCapture() {
        active=-1;
        session.abort();
        stopDemo();
        synchronized(micLock) { stop(mic); }
    }
    private void abort() { abortCapture(); retryTicket=0; ticket=0; target=null; promptCatalog=null; promptPack=null; }

    private void record(long token, ReadingTargets.Target selected, ReadingTargets.Catalog selectedCatalog,
                        ContentPackStore.Installed<ContentPackCurriculum.Curriculum> selectedPack) {
        AudioRecord source=null;
        short[] pcm=new short[ReadingLogic.MAX], reference=null;
        float[] samples=null;
        try {
            if (!current(token)) return;
            reference=selectedPack==null ? echoReference(selected.cueId()) : ContentPackCurriculum.echo(
                    selectedPack.assets.read("echo/"+selected.cueId()+".pcm",40002));
            if (!current(token)) return;
            int min=AudioRecord.getMinBufferSize(ReadingLogic.RATE,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
            if (min<1) { finish(token,ReadingTargets.Result.UNAVAILABLE); return; }
            source=new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,ReadingLogic.RATE,
                AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(6400,min*2));
            synchronized(micLock) {
                if (!current(token)) return;
                if (source.getState()!=AudioRecord.STATE_INITIALIZED) { finish(token,ReadingTargets.Result.UNAVAILABLE); return; }
                mic=source;
                source.startRecording();
                if (source.getRecordingState()!=AudioRecord.RECORDSTATE_RECORDING) { finish(token,ReadingTargets.Result.UNAVAILABLE); return; }
            }
            long end=SystemClock.elapsedRealtime()+RECORD_MS;
            ui.post(() -> { if (current(token)) emit("recording"); });
            int n=0;
            while (current(token)&&n<pcm.length&&SystemClock.elapsedRealtime()<end) {
                int k=source.read(pcm,n,Math.min(640,pcm.length-n),AudioRecord.READ_NON_BLOCKING);
                if (k<0) { finish(token,ReadingTargets.Result.UNAVAILABLE); return; }
                if (k==0) SystemClock.sleep(10); else n+=k;
            }
            release(source);
            source=null;
            if (!current(token)) return;
            ui.post(() -> { if (current(token)&&session.thinking(token)) emit("thinking"); });
            ReadingLogic.Window usable=ReadingLogic.speech(pcm,n);
            if (usable==null||ReadingLogic.echoes(pcm,n,reference)) { finish(token,ReadingTargets.Result.RETRY); return; }
            if (!current(token)) return;
            samples=new float[usable.end-usable.start];
            for (int i=0;i<samples.length;i++) samples[i]=pcm[usable.start+i]/32768f;
            String heard=decode(samples,token);
            if (current(token)) finish(token,selectedCatalog.verdict(selected,heard,n,true,false));
        } catch (IOException|RuntimeException|LinkageError failure) {
            finish(token,ReadingTargets.Result.UNAVAILABLE);
        } finally {
            if (source!=null) release(source);
            Arrays.fill(pcm,(short)0);
            if (reference!=null) Arrays.fill(reference,(short)0);
            if (samples!=null) Arrays.fill(samples,0f);
        }
    }

    private short[] echoReference(String cue) throws IOException {
        try (DataInputStream in=new DataInputStream(host.getAssets().open("reading/echo/"+cue+".pcm"))) {
            int length=in.readUnsignedShort();
            if (length<333||length>20000) throw new IOException("reference length");
            short[] ref=new short[length];
            for(int i=0;i<length;i++) ref[i]=in.readShort();
            if (in.read()!=-1) throw new IOException("trailing reference");
            return ref;
        }
    }

    private String decode(float[] samples,long token) {
        if (engine==null) {
            OnlineRecognizerConfig cfg=new OnlineRecognizerConfig();
            cfg.setEnableEndpoint(false);
            cfg.setDecodingMethod("greedy_search");
            cfg.getModelConfig().setTokens("reading/tokens.txt");
            cfg.getModelConfig().setNumThreads(1);
            cfg.getModelConfig().getZipformer2Ctc().setModel("reading/model.int8.onnx");
            engine=new OnlineRecognizer(host.getAssets(),cfg);
        }
        if (!current(token)) return "";
        OnlineStream stream=engine.createStream("");
        try {
            stream.acceptWaveform(samples,ReadingLogic.RATE);
            stream.acceptWaveform(new float[12800],ReadingLogic.RATE);
            stream.inputFinished();
            for(int i=0;i<100&&current(token)&&engine.isReady(stream);i++) engine.decode(stream);
            return current(token)?engine.getResult(stream).getText():"";
        } finally {stream.release();}
    }

    private void finish(long token, ReadingTargets.Result result) {
        ui.post(() -> {
            if (!current(token)||!session.finish(token)) return;
            active=-1;
            retryTicket=(result==ReadingTargets.Result.DIFFERENT||result==ReadingTargets.Result.RETRY)?ticket:0;
            emit(result.name().toLowerCase(Locale.ROOT));
        });
    }

    void resumed() { if (!closed) { visible=true; sendMode(); } }
    void paused() { visible=false; abort(); }
    void resetView() { abort(); }
    void close() {
        closed=true;
        visible=false;
        if (consent!=null) consent.dismiss();
        abort();
        ui.removeCallbacksAndMessages(null);
        worker.execute(() -> { if(engine!=null){engine.release();engine=null;} });
        worker.shutdown();
    }
}
