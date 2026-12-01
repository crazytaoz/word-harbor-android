package studio.wordharbor.hand3d;

import android.app.Activity;
import android.content.pm.PackageInfo;
import android.content.res.ColorStateList;
import android.graphics.drawable.GradientDrawable;
import android.util.TypedValue;
import android.widget.ProgressBar;
import org.json.JSONObject;
import org.json.JSONException;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

public final class PilotActivity extends Activity {
    private static final String TAG = "WordHarbor3D";
    private static final String DOMAIN = "appassets.androidplatform.net";
    private static final String GAME = "https://" + DOMAIN + "/assets/index.html";
    private static final Set<String> PATHS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
            "/assets/index.html", "/assets/preview.css", "/assets/hand3d.js", "/assets/vendor/three.js",
            "/assets/vendor/three-r128.js",
            "/assets/gestures/fist.svg", "/assets/gestures/victory.svg", "/assets/gestures/palm.svg",
            "/assets/gestures/character.svg"
    )));
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Runnable startup = new Runnable() {
        @Override public void run() { checkStarted(); }
    };
    private FrameLayout root;
    private LinearLayout panel;
    private TextView status;
    private Button retry;
    private WebView web;
    private String launchUrl;
    private long checkUntil;
    private boolean foreground, visible;
    private FrameLayout hud;
    private TextView hudMode, hudScore, hudHint, hudSound, hudStart;
    private ProgressBar hudProgress;
    private final TextView[] hudGestures = new TextView[4];
    private final Runnable hudUpdate = new Runnable() {
        @Override public void run() { refreshHud(); }
    };

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // External intents may select only the predefined WebGL 1 test; no URL is accepted.
        launchUrl = "webgl1".equals(getIntent().getStringExtra("renderer")) ? GAME + "#webgl1" : GAME;
        root = new FrameLayout(this);
        root.setBackgroundColor(0xff123942);
        panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setBackgroundColor(0xff123942);
        status = new TextView(this);
        status.setTextColor(0xfffff6da);
        status.setTextSize(19);
        status.setGravity(Gravity.CENTER);
        status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        panel.addView(status);
        retry = new Button(this);
        retry.setText("重新打开试作");
        retry.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View view) { open(); }
        });
        panel.addView(retry);
        root.addView(panel, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        immersive();
        open();
    }

    @SuppressWarnings("deprecation")
    private void open() {
        closeWeb();
        panel.setVisibility(View.VISIBLE);
        retry.setVisibility(View.GONE);
        status.setText("手 · 节奏舞台\n正在检测图形环境…");
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                PackageInfo provider = WebView.getCurrentWebViewPackage();
                Log.i(TAG, "sdk=" + Build.VERSION.SDK_INT + " provider=" +
                        (provider == null ? "unknown" : provider.packageName + "/" + provider.versionName));
            }
            final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                    .setDomain(DOMAIN)
                    .setHttpAllowed(false)
                    .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                    .build();
            web = new WebView(this);
            web.setBackgroundColor(0xff123942);
            web.addOnAttachStateChangeListener(new View.OnAttachStateChangeListener() {
                @Override public void onViewAttachedToWindow(View view) {
                    Log.i(TAG, "window attached hardwareAccelerated=" + view.isHardwareAccelerated());
                }
                @Override public void onViewDetachedFromWindow(View view) {}
            });
            WebSettings settings = web.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(false);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(false);
            settings.setAllowFileAccessFromFileURLs(false);
            settings.setAllowUniversalAccessFromFileURLs(false);
            settings.setBlockNetworkLoads(true);
            settings.setSupportMultipleWindows(false);
            settings.setJavaScriptCanOpenWindowsAutomatically(false);
            // This WebView displays only a local, locked-down app document.
            // A real native press explicitly starts sound, which arrives as a
            // validated command instead of a DOM input event.
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            // No JavascriptInterface, external delegation, file chooser or network permission.
            web.setWebChromeClient(new WebChromeClient() {
                @Override public boolean onConsoleMessage(ConsoleMessage msg) {
                    String text = msg.message();
                    if (text.startsWith("WordHarborDemo: ")) Log.i(TAG, text);
                    else if (msg.messageLevel() == ConsoleMessage.MessageLevel.ERROR)
                        Log.e(TAG, msg.sourceId() + ":" + msg.lineNumber() + " " + text);
                    return true;
                }
            });
            web.setWebViewClient(new WebViewClient() {
                @Override public void onPageCommitVisible(WebView view, String url) {
                    if (view == web && launchUrl.equals(url)) Log.i(TAG, "local document committed");
                }
                @Override public void onPageFinished(WebView view, String url) {
                    if (view == web && launchUrl.equals(url)) Log.i(TAG, "local document finished");
                }
                @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                    return !req.isForMainFrame() || !launchUrl.equals(req.getUrl().toString());
                }
                @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                    Uri url = req.getUrl();
                    if (!"GET".equals(req.getMethod()) || !"https".equals(url.getScheme())
                            || !DOMAIN.equals(url.getEncodedAuthority()) || url.getEncodedQuery() != null
                            || !PATHS.contains(url.getEncodedPath())
                            || req.isForMainFrame() && !"/assets/index.html".equals(url.getEncodedPath())) {
                        return denied(403, "Forbidden");
                    }
                    WebResourceResponse resource = loader.shouldInterceptRequest(url);
                    final boolean present = resource != null && resource.getData() != null;
                    Log.i(TAG, "local asset " + url.getEncodedPath() + " loaded=" + present);
                    return present ? resource : denied(404, "Not Found");
                }
                @Override public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError e) {
                    Log.e(TAG, "asset-load-error code=" + e.getErrorCode());
                    if (req.isForMainFrame() && view == web) fail("无法打开 APK 内的离线页面。");
                }
                @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                    if (view == web) fail("图形进程已停止，请重新打开试作。");
                    return true;
                }
            });
            root.addView(web, 0, new FrameLayout.LayoutParams(-1, -1));
            checkUntil = SystemClock.uptimeMillis() + 60000;
            web.loadUrl(launchUrl);
            ui.postDelayed(startup, 300);
        } catch (RuntimeException error) {
            Log.e(TAG, "WebView unavailable", error);
            fail("系统 WebView 不可用，请检查是否已启用。");
        }
    }

    private static WebResourceResponse denied(int status, String reason) {
        return new WebResourceResponse("text/plain", "utf-8", status, reason,
                Collections.singletonMap("Cache-Control", "no-store"), new ByteArrayInputStream(new byte[0]));
    }

    private void checkStarted() {
        final WebView current = web;
        if (current == null || visible) return;
        if (SystemClock.uptimeMillis() >= checkUntil) {
            Log.w(TAG, "startup timeout; localAddress=" + launchUrl.equals(current.getUrl()));
            fail("离线试作启动超时。请重试，若仍失败请反馈截图。");
            return;
        }
        if (launchUrl.equals(current.getUrl())) {
            current.evaluateJavascript("(function(){var b=document.getElementById('start');return "
                    + "window.wordHarborReady===true&&!!b&&b.offsetWidth>0;})()", new ValueCallback<String>() {
              @Override public void onReceiveValue(String value) {
                if (current == web && !visible && "true".equals(value)) {
                    visible = true;
                    ui.removeCallbacks(startup);
                    panel.setVisibility(View.GONE);
                    installHud();
                    invoke("wordHarborShowNativeControls");
                    ui.post(hudUpdate);
                    Log.i(TAG, "Offline lesson initialized hardwareAccelerated=" + current.isHardwareAccelerated());
                }
              }
            });
        }
        ui.postDelayed(startup, 300);
    }

    private void fail(String message) {
        closeWeb();
        panel.setVisibility(View.VISIBLE);
        retry.setVisibility(View.VISIBLE);
        status.setText(message);
    }

    private void closeWeb() {
        ui.removeCallbacks(startup);
        ui.removeCallbacks(hudUpdate);
        if (hud != null) {
            root.removeView(hud);
            hud = null;
        }
        visible = false;
        WebView previous = web;
        web = null;
        if (previous == null) return;
        root.removeView(previous);
        previous.destroy();
    }

    private TextView label(String name, boolean clickable, boolean gold) {
        TextView item = new TextView(this);
        item.setText(name);
        item.setTextColor(gold ? 0xff4b2b48 : 0xfffff2d5);
        item.setGravity(Gravity.CENTER);
        item.setTypeface(item.getTypeface(), android.graphics.Typeface.BOLD);
        item.setMaxLines(2);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(gold ? 0xffffdf7e : 0xff3d285d);
        bg.setCornerRadius(15f * getResources().getDisplayMetrics().density);
        if (clickable) bg.setStroke(Math.max(1, Math.round(getResources().getDisplayMetrics().density)), 0xffddc7f1);
        item.setBackground(bg);
        if (clickable) {
            item.setFocusable(true);
            item.setClickable(true);
            item.setAccessibilityDelegate(new View.AccessibilityDelegate() {
                @Override public void onInitializeAccessibilityNodeInfo(View view, android.view.accessibility.AccessibilityNodeInfo info) {
                    super.onInitializeAccessibilityNodeInfo(view, info);
                    info.setClassName(Button.class.getName());
                }
            });
        }
        hud.addView(item);
        return item;
    }

    private void place(View child, int left, int top, int width, int height,
                       float x, float y, float w, float h, float size) {
        final FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
                Math.max(1,Math.round(w*width)), Math.max(1,Math.round(h*height)));
        lp.leftMargin = left + Math.round(x*width);
        lp.topMargin = top + Math.round(y*height);
        child.setLayoutParams(lp);
        if (child instanceof TextView) ((TextView) child).setTextSize(TypedValue.COMPLEX_UNIT_PX, width*size);
    }

    private void installHud() {
        hud = new FrameLayout(this);
        hud.setClipChildren(false);
        TextView appName = label("字趣港湾 · 手", false, false);
        hudMode = label("检测 3D", false, false);
        hudScore = label("得分 0", false, false);
        hudHint = label("图案滑到圆圈时，点下方一样的图案。", false, false);
        hudStart = label("开始节奏挑战", true, true);
        hudSound = label("♫", true, false);
        hudSound.setContentDescription("切换声音");
        hudStart.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) {command("start");} });
        hudSound.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) {command("sound");} });
        hudProgress = new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
        hudProgress.setMax(1000);
        hudProgress.setProgressTintList(ColorStateList.valueOf(0xff99e4da));
        hudProgress.setProgressBackgroundTintList(ColorStateList.valueOf(0xff382452));
        hudProgress.setContentDescription("歌曲进度");
        hud.addView(hudProgress);
        final String[] keys = {"fist","victory","palm","character"};
        final String[] names = {"拳头","剪刀手","手掌","手字"};
        final String[] glyphs = {"✊","✌","✋","手"};
        for (int i=0;i<keys.length;i++) {
            final String key=keys[i];
            hudGestures[i]=label(glyphs[i]+"\n"+names[i],true,false);
            hudGestures[i].setContentDescription(names[i]);
            hudGestures[i].setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) {command(key);} });
        }
        hud.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
            @Override public void onLayoutChange(View v,int l,int t,int r,int b,int ol,int ot,int orr,int ob) {
            if (r-l==orr-ol && b-t==ob-ot) return;
            final int dw=r-l,dh=b-t,w=Math.min(dw,Math.round(dh*16f/9)),h=Math.min(dh,Math.round(dw*9f/16));
            if (w<1||h<1) return;
            final int x=(dw-w)/2,y=(dh-h)/2;
            place(appName,x,y,w,h,.04f,.05f,.15f,.065f,.016f);
            place(hudMode,x,y,w,h,.20f,.05f,.13f,.065f,.016f);
            place(hudScore,x,y,w,h,.84f,.05f,.12f,.065f,.018f);
            place(hudProgress,x,y,w,h,.37f,.066f,.26f,.038f,0f);
            place(hudHint,x,y,w,h,.26f,.71f,.48f,.057f,.014f);
            place(hudStart,x,y,w,h,.37f,.403f,.26f,.094f,.024f);
            for (int i=0;i<4;i++) place(hudGestures[i],x,y,w,h,.222f+.162f*i,.785f,.108f,.17f,.022f);
            place(hudSound,x,y,w,h,.89f,.83f,.062f,.112f,.027f);
            }
        });
        root.addView(hud,new FrameLayout.LayoutParams(-1,-1));
    }

    private void command(String key) {
        final WebView current = web;
        if (!foreground || !visible || current==null || !launchUrl.equals(current.getUrl())) return;
        // Only predefined literal controls call this method. JSON quoting is
        // still enforced as defense in depth.
        current.evaluateJavascript("window.wordHarborNativeCommand("
                + JSONObject.quote(key) + ")", null);
    }

    private void refreshHud() {
        final WebView current = web;
        if (!foreground || !visible || hud==null || current==null || !launchUrl.equals(current.getUrl())) return;
        current.evaluateJavascript("window.wordHarborNativeState&&window.wordHarborNativeState()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String value) {
            if (!foreground || current!=web || hud==null) return;
            try {
                JSONObject state = new JSONObject(value);
                final String v=state.optString("view");
                final String mode=state.optString("mode");
                final String modeText="3d".equals(mode)?"3D 试作":"2d".equals(mode)?"2D 兼容模式":"检测 3D";
                final int score=Math.max(0,Math.min(1600,state.optInt("score")));
                final String hint=state.optString("hint");
                setText(hudMode,modeText);setText(hudScore,"得分 "+score);
                if (hint.length()<=100) setText(hudHint,hint);
                final boolean muted=state.optBoolean("muted");
                setText(hudSound,muted?"静音":"♫");
                hudStart.setVisibility("play".equals(v)?View.GONE:View.VISIBLE);
                setText(hudStart,"pause".equals(v)?"继续挑战":"done".equals(v)?"再来一次":"开始节奏挑战");
                hudStart.setEnabled(!state.optBoolean("startDisabled"));
                final double progress=state.optDouble("progress",0.0);
                hudProgress.setProgress((int)Math.round(1000*Math.max(0,Math.min(1,progress))));
            } catch (JSONException | NullPointerException malformedState) {
                // Activity may have requested before its initial local evaluation.
            }
            ui.removeCallbacks(hudUpdate);
            ui.postDelayed(hudUpdate,180);
            }
        });
    }

    private static void setText(TextView view, String next) {
        if (!next.contentEquals(view.getText())) view.setText(next);
    }

    private void invoke(String fn) {
        if (web != null && visible && launchUrl.equals(web.getUrl())) {
            web.evaluateJavascript("window." + fn + "&&window." + fn + "()", null);
        }
    }

    @SuppressWarnings("deprecation")
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        if (web != null) web.onResume();
        invoke("wordHarborResumeAudio");
        if (hud != null) ui.post(hudUpdate);
    }

    @Override protected void onPause() {
        foreground = false;
        ui.removeCallbacks(hudUpdate);
        invoke("wordHarborPauseAudio");
        if (web != null) web.onPause();
        super.onPause();
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (visible && foreground) invoke("wordHarborBack");
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        closeWeb();
        super.onDestroy();
    }
}
