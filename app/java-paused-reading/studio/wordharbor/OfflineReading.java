package studio.wordharbor;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;

/** A settings placeholder while pronunciation checking is deferred. */
public final class OfflineReading {
    static final int REQUEST_MIC = 231;

    interface Listener {
        void event(int ticket, String state);
    }

    private final Activity host;
    private final Listener listener;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private boolean visible;
    private boolean closed;
    private AlertDialog notice;

    OfflineReading(Activity activity, Listener out) {
        host = activity;
        listener = out;
    }

    @JavascriptInterface public boolean available() { return false; }
    @JavascriptInterface public void sync() { ui.post(this::sendMode); }

    @JavascriptInterface public void settings() {
        ui.post(() -> {
            if (!visible || closed || notice != null) return;
            notice = new AlertDialog.Builder(host)
                .setTitle("开启判音")
                .setMessage("暂未开放。课程做满 100 个字后会统一补上，普通范读不受影响。")
                .setPositiveButton("知道了", null)
                .create();
            notice.setOnDismissListener(dialog -> notice = null);
            notice.show();
        });
    }

    // Preserve the local bridge API, but these callbacks have no recorder or model.
    @JavascriptInterface public void prompt(int key, String word, String cue) {}
    @JavascriptInterface public void start(int key) {}
    @JavascriptInterface public void retry(int oldKey, int newKey) {}
    @JavascriptInterface public void cancel(int key) {}

    private void sendMode() {
        if (!closed) listener.event(0, "disabled");
    }

    void permissionResult() {}
    void replaceVerifiedPack(ContentPackStore.Installed<ContentPackCurriculum.Curriculum> pack) {}
    void resumed() { visible = true; sendMode(); }
    void paused() { visible = false; dismissNotice(); }
    void resetView() { dismissNotice(); }
    void close() {
        closed = true;
        dismissNotice();
        ui.removeCallbacksAndMessages(null);
    }

    private void dismissNotice() {
        if (notice != null) {
            notice.dismiss();
            notice = null;
        }
    }
}
