package studio.wordharbor;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.ProgressBar;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

final class InAppUpdate {
    private static final int TIMEOUT = 15000;
    private static final int META_LIMIT = 8192;
    private static final int INSTALL_SETTINGS = 882;
    private final Activity host;
    private final UpdateChannel.Track track;
    private final AtomicBoolean busy = new AtomicBoolean();
    private File pending;

    InAppUpdate(Activity host) {
        this.host=host;
        this.track=UpdateChannel.forPackage(host.getPackageName());
        if(track==null)throw new IllegalArgumentException("Unknown package update track");
    }

    void check() {
        if (pending != null && pending.isFile()) {
            offerInstall();
            return;
        }
        if (!busy.compareAndSet(false, true)) return;
        final AtomicBoolean cancel = new AtomicBoolean();
        AlertDialog loading = progress("检查更新", "正在查询 GitHub 发布信息…", cancel);
        new Thread(() -> {
            try {
                UpdateChannel release = metadata(cancel);
                long installed = code(host.getPackageManager().getPackageInfo(host.getPackageName(), 0));
                complete(loading, cancel, () -> {
                    if (release == null) message("暂未开放在线更新", "目前还没有可通过游戏安装的更新。");
                    else if (release.code <= installed) message("已是最新版", "当前已安装的版本不需要更新。");
                    else new AlertDialog.Builder(host).setTitle("发现 " + release.version)
                            .setMessage(String.format(Locale.ROOT, "需要联网下载约 %.1f MB。安装由 Android 确认，正式同签名版本会覆盖更新，不清除学习进度。", release.size / 1048576d))
                            .setNegativeButton("稍后", null).setPositiveButton("下载", (d, w) -> download(release)).show();
                });
            } catch (Exception error) {
                complete(loading, cancel, () -> message("未能检查更新", "请确认网络能访问 GitHub，然后再试。游戏仍可离线使用。"));
            }
        }, "WordHarbor-check").start();
    }

    private void download(UpdateChannel release) {
        if (!busy.compareAndSet(false, true)) return;
        final AtomicBoolean cancel = new AtomicBoolean();
        ProgressBar bar = new ProgressBar(host, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        AlertDialog loading = new AlertDialog.Builder(host).setTitle("下载更新").setView(bar)
                .setCancelable(false).setNegativeButton("取消", (d, w) -> cancel.set(true)).show();
        new Thread(() -> {
            File fresh = new File(host.getCacheDir(), "wordharbor-update-staging.apk");
            try {
                downloadBytes(release, fresh, bar, cancel);
                verify(fresh, release);
                if (cancel.get()) throw new IOException("Cancelled");
                File finalApk = UpdateFileProvider.file(host);
                if (!fresh.renameTo(finalApk)) throw new IOException("Could not stage verified package");
                complete(loading, cancel, () -> { pending = finalApk; offerInstall(); });
            } catch (Exception failure) {
                complete(loading, cancel, () -> message("更新未安装", "下载失败，或安装包未通过版本、签名或校验检查。原来的游戏和学习进度不受影响。"));
            } finally {
                fresh.delete();
            }
        }, "WordHarbor-download").start();
    }

    private UpdateChannel metadata(AtomicBoolean cancel) throws Exception {
        HttpURLConnection conn = open(new URL(track.manifest));
        try {
            int status = conn.getResponseCode();
            if (status == 404) return null;
            if (status != 200) throw new IOException("Unexpected metadata response");
            byte[] data;
            try (InputStream in = conn.getInputStream(); ByteArrayOutputStream buf = new ByteArrayOutputStream()) {
                byte[] chunk = new byte[2048];
                for (int n; (n = in.read(chunk)) != -1;) {
                    if (cancel.get() || n + buf.size() > META_LIMIT) throw new IOException("Metadata limit");
                    buf.write(chunk, 0, n);
                }
                data = buf.toByteArray();
            }
            JSONObject j = new JSONObject(new String(data, StandardCharsets.UTF_8));
            if (!track.packageId.equals(j.getString("package")) || j.getInt("schema") != 1)
                throw new IOException("Unrecognized metadata");
            return new UpdateChannel(track,j.getInt("versionCode"), j.getString("version"),
                    j.getString("sha256"), j.getLong("size"));
        } finally { conn.disconnect(); }
    }

    private static HttpsURLConnection open(URL url) throws IOException {
        HttpsURLConnection conn = (HttpsURLConnection) url.openConnection();
        conn.setConnectTimeout(TIMEOUT);
        conn.setReadTimeout(TIMEOUT);
        conn.setInstanceFollowRedirects(false);
        conn.setUseCaches(false);
        conn.setRequestProperty("Accept-Encoding", "identity");
        return conn;
    }

    private void downloadBytes(UpdateChannel release, File fresh, ProgressBar bar, AtomicBoolean cancel) throws Exception {
        URI target = new URI(release.assetUrl());
        for (int hop = 0; hop <= 3; hop++) {
            if (cancel.get()) throw new IOException("Cancelled");
            HttpsURLConnection conn = open(target.toURL());
            try {
                int status = conn.getResponseCode();
                if (status == 301 || status == 302 || status == 303 || status == 307 || status == 308) {
                    String location = conn.getHeaderField("Location");
                    if (location == null) throw new IOException("Missing download redirect");
                    target = target.resolve(new URI(location));
                    if (!UpdateChannel.redirectAllowed(target)) throw new IOException("Unexpected download destination");
                    continue;
                }
                if (status != 200) throw new IOException("Unexpected download response");
                String header = conn.getHeaderField("Content-Length");
                if (header != null && Long.parseLong(header) != release.size) throw new IOException("APK size differs");
                MessageDigest hash = MessageDigest.getInstance("SHA-256");
                long received = 0;
                int progress = -1;
                byte[] buf = new byte[65536];
                try (InputStream in = conn.getInputStream(); FileOutputStream out = new FileOutputStream(fresh)) {
                    for (int n; (n = in.read(buf)) != -1;) {
                        received += n;
                        if (cancel.get() || received > release.size) throw new IOException("Download cancelled or too large");
                        out.write(buf, 0, n);
                        hash.update(buf, 0, n);
                        final int percent = (int) (100 * received / release.size);
                        if (percent != progress) {
                            progress = percent;
                            host.runOnUiThread(() -> bar.setProgress(percent));
                        }
                    }
                    out.getFD().sync();
                }
                if (received != release.size || !hex(hash.digest()).equals(release.sha))
                    throw new IOException("APK checksum differs");
                return;
            } finally { conn.disconnect(); }
        }
        throw new IOException("Too many download redirects");
    }

    private void verify(File file, UpdateChannel release) throws Exception {
        PackageManager pm = host.getPackageManager();
        // Android 10's package archive parser only collects certificates when
        // GET_SIGNATURES is present, even when requesting modern SigningInfo.
        int flags = PackageManager.GET_SIGNATURES;
        if (Build.VERSION.SDK_INT >= 28) flags |= PackageManager.GET_SIGNING_CERTIFICATES;
        PackageInfo running = pm.getPackageInfo(host.getPackageName(), flags);
        PackageInfo next = pm.getPackageArchiveInfo(file.getAbsolutePath(), flags);
        if (next == null || !host.getPackageName().equals(next.packageName) || code(next) != release.code
                || code(next) <= code(running) || !release.version.equals(next.versionName))
            throw new IOException("Unexpected package identity");
        Signature[] known = signers(running), proposed = signers(next);
        if (known == null || proposed == null || known.length != 1 || proposed.length != 1
                || !known[0].equals(proposed[0]))
            throw new IOException("APK must have the installed app's exact single certificate");
        if (track.expectedSigner!=null && !track.expectedSigner.equals(
                hex(MessageDigest.getInstance("SHA-256").digest(proposed[0].toByteArray()))))
            throw new IOException("Signing certificate differs from production");
    }

    private static long code(PackageInfo p) {
        return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
    }

    private static Signature[] signers(PackageInfo p) {
        return Build.VERSION.SDK_INT >= 28
                ? p.signingInfo == null ? null : p.signingInfo.getApkContentsSigners() : p.signatures;
    }

    private static String hex(byte[] digest) {
        StringBuilder text = new StringBuilder(2 * digest.length);
        for (byte b : digest) text.append(Character.forDigit((b & 255) >>> 4, 16))
                .append(Character.forDigit(b & 15, 16));
        return text.toString();
    }

    private void offerInstall() {
        if (Build.VERSION.SDK_INT >= 26 && !host.getPackageManager().canRequestPackageInstalls()) {
            new AlertDialog.Builder(host).setTitle("允许安装更新")
                    .setMessage("安装包已验证。若要安装，请在 Android 设置中允许「字趣港湾」安装应用，然后返回游戏。")
                    .setNegativeButton("稍后", null).setPositiveButton("打开设置", (d, w) -> {
                        try {
                            host.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                    Uri.parse("package:" + host.getPackageName())), INSTALL_SETTINGS);
                        } catch (ActivityNotFoundException unavailable) {
                            message("未能打开设置", "可使用 GitHub 下载方式安装。");
                        }
                    }).show();
            return;
        }
        new AlertDialog.Builder(host).setTitle("更新已准备好")
                .setMessage("请在 Android 的安装界面确认。暂不更新也不会影响游戏。")
                .setNegativeButton("稍后", null).setPositiveButton("去安装", (d, w) -> {
                    try {
                        Intent install = new Intent(Intent.ACTION_VIEW);
                        install.setDataAndType(UpdateFileProvider.uri(host), UpdateFileProvider.MIME);
                        install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        host.startActivity(install);
                    } catch (ActivityNotFoundException unavailable) {
                        message("未能打开安装器", "可使用 GitHub 下载方式安装。");
                    }
                }).show();
    }

    void activityResult(int requestCode) {
        // Settings does not promise RESULT_OK. Read the actual capability after return.
        if (requestCode == INSTALL_SETTINGS && pending != null && pending.isFile()
                && Build.VERSION.SDK_INT >= 26 && host.getPackageManager().canRequestPackageInstalls()) {
            offerInstall();
        }
    }

    private AlertDialog progress(String title, String detail, AtomicBoolean cancel) {
        return new AlertDialog.Builder(host).setTitle(title).setMessage(detail).setCancelable(false)
                .setNegativeButton("取消", (d, w) -> cancel.set(true)).show();
    }

    private void complete(AlertDialog loading, AtomicBoolean cancel, Runnable result) {
        host.runOnUiThread(() -> {
            busy.set(false);
            if (host.isFinishing() || host.isDestroyed()) return;
            loading.dismiss();
            if (!cancel.get()) result.run();
        });
    }

    private void message(String title, String detail) {
        new AlertDialog.Builder(host).setTitle(title).setMessage(detail)
                .setPositiveButton("知道了", null).show();
    }
}
