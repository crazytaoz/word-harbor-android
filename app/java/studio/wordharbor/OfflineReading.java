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
    private boolean permissionPending;
    private AlertDialog consent;
    private ReadingTargets.Catalog catalog;
    private ReadingTargets.Catalog promptCatalog;
    private ReadingTargets.Target target;
    private MediaPlayer demo;
    private AudioRecord mic; // under micLock
    private OnlineRecognizer engine; // worker only

    OfflineReading(Activity activity, Listener out) {
        host = activity;
        listener = out;
    }

    @JavascriptInterface public void settings() { ui.post(this::settingsOnUi); }
    @JavascriptInterface public void prompt(int key, String word, String cue) {
        if (key <= 0 || word == null || word.length() > 24 || cue == null ||
                cue.length() > 60 || !cue.matches("[a-z0-9][a-z0-9-]*")) return;
        ui.post(() -> promptOnUi(key, word, cue));
    }
    @JavascriptInterface public void start(int key) { ui.post(() -> startOnUi(key)); }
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
        if (session.enabled()) {
            abort();
            session.parent(false);
            sendMode();
            return;
        }
        consent = new AlertDialog.Builder(host).setTitle("家长确认：开启离线判读")
            .setMessage("先听完范读，再点麦克风才会录音，最多 4 秒。声音只在本机内存处理，不保存、不上传。听不清可以重试，也可以跳过判读。只做粗略辨音，不检查声调或区分同音字。开启只在本次运行有效。")
            .setNegativeButton("暂不开启", null)
            .setPositiveButton("我是家长，同意开启", (d, which) -> {
                if (!visible || closed) return;
                if (allowed()) {
                    session.parent(true);
                    sendMode();
                } else {
                    permissionPending = true;
                    host.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQUEST_MIC);
                }
            }).create();
        consent.setOnDismissListener(d -> consent = null);
        consent.show();
    }

    void permissionResult() {
        if (!permissionPending || closed) return;
        permissionPending = false;
        session.parent(allowed());
        sendMode();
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
            promptCatalog = catalog;
            target = promptCatalog.find(word, cue);
            if (target == null) { emit("unavailable"); return; }
            final long version = session.play();
            try (AssetFileDescriptor fd = host.getAssets().openFd("audio/"+cue+".mp3")) {
                final MediaPlayer source = new MediaPlayer();
                demo = source;
                source.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                source.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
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
                    emit("guard");
                    ui.postDelayed(() -> {
                        if (visible && key == ticket && allowed() &&
                            session.canArm(version,SystemClock.elapsedRealtime())) emit("armed");
                    }, ReadingLogic.DEMO_SETTLE_MS+30);
                });
                source.prepareAsync();
            }
        } catch (IOException|RuntimeException failure) {
            abortCapture();
            emit("unavailable");
        }
    }

    private void startOnUi(int key) {
        if (closed || key != ticket || target == null || active >= 0) return;
        final long token = session.begin(visible,allowed());
        if (token < 0) { if (!allowed()) emit("unavailable"); return; }
        final ReadingTargets.Target selected = target;
        final ReadingTargets.Catalog selectedCatalog = promptCatalog;
        active = token;
        emit("opening");
        worker.execute(() -> record(token,selected,selectedCatalog));
    }

    private boolean current(long token) { return !closed && active == token; }
    private void emit(String state) { if (!closed && visible && ticket > 0) listener.event(ticket,state); }
    private void stopDemo() {
        MediaPlayer player = demo;
        demo = null;
        if (player != null) player.release();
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
    private void abort() { abortCapture(); ticket=0; target=null; promptCatalog=null; }

    private void record(long token, ReadingTargets.Target selected, ReadingTargets.Catalog selectedCatalog) {
        AudioRecord source=null;
        short[] pcm=new short[ReadingLogic.MAX], reference=null;
        float[] samples=null;
        try {
            if (!current(token)) return;
            reference=echoReference(selected.cueId());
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
