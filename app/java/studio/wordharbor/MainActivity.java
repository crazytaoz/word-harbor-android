package studio.wordharbor;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.ConsoleMessage;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;
import android.widget.FrameLayout;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public final class MainActivity extends Activity {
    private static final String GAME = "file:///android_asset/index.html";
    private static final String TAG = "WordHarbor";
    private static final long STARTUP_LIMIT_MS = 45000L;
    // A cold legacy WebView can return its first local probe after the normal deadline.
    private static final long LOCAL_STARTUP_LIMIT_MS = 180000L;
    private static final long STARTUP_HINT_MS = 12000L;
    private final Handler timer = new Handler(Looper.getMainLooper());
    private WebView web;
    private OfflineReading reading;
    private InAppUpdate updater;
    private CourseContent courses;
    private ContentPackBridge courseBridge;
    private FrameLayout root;
    private LinearLayout panel;
    private TextView status;
    private Button retry;
    private long startupStarted;
    private boolean startupProbePending;
    private boolean startupHintShown;
    private boolean ready;
    private boolean failed;
    private final Runnable check = new Runnable() {
        @Override public void run() { checkReady(); }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (UpdateChannel.forPackage(getPackageName())!=null) {
            updater = new InAppUpdate(this);
            reading = new OfflineReading(this, (ticket, stateName) -> {
                WebView game = web;
                if (game != null && ready && GAME.equals(game.getUrl())) {
                    game.evaluateJavascript("window.wordHarborReading && window.wordHarborReading(" +
                        ticket + "," + org.json.JSONObject.quote(stateName) + ")", null);
                }
            });
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER;
            getWindow().setAttributes(p);
        }
        root = new FrameLayout(this);
        root.setBackgroundColor(0xff123942);
        if (Build.VERSION.SDK_INT >= 28) {
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    android.view.DisplayCutout cutout = insets.getDisplayCutout();
                    view.setPadding(cutout == null ? 0 : cutout.getSafeInsetLeft(),
                            cutout == null ? 0 : cutout.getSafeInsetTop(),
                            cutout == null ? 0 : cutout.getSafeInsetRight(),
                            cutout == null ? 0 : cutout.getSafeInsetBottom());
                    return insets;
                }
            });
        }
        panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setBackgroundColor(0xff123942);
        int padding = (int) (24 * getResources().getDisplayMetrics().density);
        panel.setPadding(padding, padding, padding, padding);
        status = new TextView(this);
        status.setTextColor(0xfffff6da);
        status.setTextSize(19);
        status.setGravity(Gravity.CENTER);
        status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        panel.addView(status);
        retry = new Button(this);
        retry.setText("重新启动游戏");
        retry.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View view) { startGame(); }
        });
        panel.addView(retry);
        root.addView(panel, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        if (reading != null) {
            courses=CourseContent.create(this,pack->{
                reading.replaceVerifiedPack(pack);
                courseBridge=pack==null?null:new ContentPackBridge(pack);
                startGame();
            });
        }
        if (courses!=null) {
            retry.setVisibility(View.GONE);
            status.setText("字趣港湾\n正在检查已安装的离线课程…");
            courses.boot();
        } else startGame();
        immersive();
    }

    private void startGame() {
        closeWebView();
        ready = false;
        failed = false;
        startupProbePending = false;
        startupHintShown = false;
        panel.setVisibility(View.VISIBLE);
        retry.setVisibility(View.GONE);
        status.setText("字趣港湾\n正在打开离线关卡…");

        try {
            createWebView();
        } catch (RuntimeException error) {
            Log.e(TAG, "WebView unavailable", error);
            showFailure("系统 WebView 不可用，请检查它是否已启用。");
        }
    }

    private void createWebView() {
        web = new WebView(this);
        // The Android 10 WebView 74 compositor drops layers on our 2D map
        // (labels and cards can disappear). Use the same narrow workaround as
        // the offline preview; don't change the renderer for hand3d or newer WebViews.
        if (reading != null && Build.VERSION.SDK_INT == 29) {
            android.content.pm.PackageInfo provider = WebView.getCurrentWebViewPackage();
            if (provider != null && provider.versionName != null) {
                try {
                    int major = Integer.parseInt(provider.versionName.split("\\.", 2)[0]);
                    if (major < 79) web.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
                } catch (NumberFormatException ignored) {}
            }
        }
        final boolean demo = "studio.wordharbor.hand3d".equals(getPackageName());
        if (demo && Build.VERSION.SDK_INT >= 26) {
            android.content.pm.PackageInfo provider = WebView.getCurrentWebViewPackage();
            Log.i(TAG, "WordHarborDemo: provider=" + (provider == null ? "unknown"
                    : provider.packageName + "/" + provider.versionName));
        }
        web.setBackgroundColor(0xff123942);
        WebSettings config = web.getSettings();
        config.setJavaScriptEnabled(true);
        config.setDomStorageEnabled(true);
        config.setAllowContentAccess(false);
        config.setAllowFileAccess(false);
        config.setBlockNetworkLoads(true);
        config.setSupportMultipleWindows(false);
        // This WebView loads only bundled game content. Timed scene transitions
        // still need to play their local prompts after the initiating tap.
        config.setMediaPlaybackRequiresUserGesture(false);
        config.setAllowFileAccessFromFileURLs(false);
        config.setAllowUniversalAccessFromFileURLs(false);
        if (reading != null) web.addJavascriptInterface(reading, "WordHarborReading");
        if (courseBridge != null) web.addJavascriptInterface(courseBridge, "WordHarborContent");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    Log.e(TAG, message.sourceId() + ":" + message.lineNumber() + " " + message.message());
                } else if (demo && message.message().startsWith("WordHarborDemo: ")) {
                    Log.i(TAG, message.message());
                }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if ("wordharbor://updates/check".equals(url.toString()) && request.isForMainFrame()
                        && request.hasGesture() && view == web && ready && GAME.equals(web.getUrl())
                        && updater != null) {
                    if(courses==null)updater.check();
                    else new android.app.AlertDialog.Builder(MainActivity.this).setTitle("检查更新")
                        .setItems(new String[]{"下载新的离线课程","检查程序版本"},(d,which)->{
                            if(which==0)courses.check();else updater.check();
                        }).show();
                    return true;
                }
                return !GAME.equals(url.toString());
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request,
                                                  WebResourceError error) {
                if (view != web) return;
                Log.e(TAG, request.getUrl() + " " + error.getDescription());
                if (request.isForMainFrame()) showFailure("无法打开 APK 内的游戏页面。");
            }

            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view == web) {
                    closeWebView();
                    showFailure("游戏画面进程已停止，请重新启动。");
                }
                return true;
            }
        });
        root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
        startupStarted = SystemClock.uptimeMillis();
        web.loadUrl(GAME);
        timer.postDelayed(check, 400);
    }

    private void checkReady() {
        if (web == null || ready || failed) return;
        long elapsed = SystemClock.uptimeMillis() - startupStarted;
        if (elapsed >= (GAME.equals(web.getUrl()) ? LOCAL_STARTUP_LIMIT_MS : STARTUP_LIMIT_MS)) {
            Log.w(TAG, "Offline lesson startup timeout; localPage=" + GAME.equals(web.getUrl())
                    + ", probePending=" + startupProbePending);
            showFailure("离线关卡启动失败。请重试；若仍失败，可将此界面截图反馈。");
            return;
        }
        if (!startupHintShown && elapsed >= STARTUP_HINT_MS) {
            startupHintShown = true;
            status.setText("字趣港湾\n正在加载本地关卡，首次打开可能稍慢…");
        }
        final WebView current = web;
        // Don't queue more work if a slow WebView has not returned the previous probe.
        if (!startupProbePending && GAME.equals(current.getUrl())) {
            startupProbePending = true;
            current.evaluateJavascript("(function(){var b=document.getElementById('start');" +
                    "return window.wordHarborReady===true&&!!b&&b.offsetWidth>0&&b.offsetHeight>0;})()",
                    new ValueCallback<String>() {
                        @Override public void onReceiveValue(String value) {
                            if (current != web) return;
                            startupProbePending = false;
                            // Do not strand a ready local game behind the error panel when an
                            // already-issued probe returns late. A retry replaces the WebView
                            // and is still protected by the identity check above.
                            if (!ready && GAME.equals(current.getUrl()) && "true".equals(value)) {
                                failed = false;
                                ready = true;
                                timer.removeCallbacks(check);
                                panel.setVisibility(View.GONE);
                                if (reading != null) reading.sync();
                                Log.i(TAG, "Offline lesson ready");
                            }
                        }
                    });
        }
        timer.postDelayed(check, 500);
    }

    private void showFailure(String message) {
        failed = true;
        ready = false;
        timer.removeCallbacks(check);
        status.setText("字趣港湾\n" + message);
        retry.setVisibility(View.VISIBLE);
        panel.setVisibility(View.VISIBLE);
    }

    private void closeWebView() {
        timer.removeCallbacks(check);
        if (reading != null) reading.resetView();
        if (web != null) {
            WebView old = web;
            web = null;
            root.removeView(old);
            old.removeJavascriptInterface("WordHarborReading");
            old.stopLoading();
            old.destroy();
        }
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN |
                    View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                    View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }
    @Override public void onBackPressed() {
        if (ready && web != null) {
            web.evaluateJavascript("window.wordHarborBack && window.wordHarborBack()", null);
        } else {
            super.onBackPressed();
        }
    }
    @Override protected void onPause() {
        if (reading != null) reading.paused();
        if (web != null) {
            web.evaluateJavascript("window.wordHarborPauseAudio && window.wordHarborPauseAudio()", null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (reading != null) reading.resumed();
        if (web != null) {
            web.onResume();
            web.evaluateJavascript("window.wordHarborResumeAudio && window.wordHarborResumeAudio()", null);
        }
        immersive();
    }
    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code,permissions,results);
        if (reading != null && code == OfflineReading.REQUEST_MIC) reading.permissionResult();
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (updater != null) updater.activityResult(requestCode);
    }
    @Override protected void onDestroy() {
        if (courses != null) { courses.close(); courses=null; }
        closeWebView();
        if (reading != null) { reading.close(); reading = null; }
        super.onDestroy();
    }
}
