package studio.wordharbor;

import java.net.URI;
import java.util.regex.Pattern;

/** Only trust the fixed project release path, never a URL supplied by metadata. */
final class UpdateChannel {
    static final String MANIFEST = "https://raw.githubusercontent.com/crazytaoz/word-harbor-android/main/updates/stable-v1.json";
    static final String RELEASES = "https://github.com/crazytaoz/word-harbor-android/releases";
    static final String RELEASE_SIGNER_SHA256 = "6c5a85505823091eac0974597049d45a6f7dbeea791b60dcc72fbed82f60b126";
    static final long MAX_APK = 180L * 1024 * 1024;
    private static final Pattern VERSION = Pattern.compile("[0-9]{1,6}\\.[0-9]{1,6}\\.[0-9]{1,6}");
    private static final Pattern SHA = Pattern.compile("[a-f0-9]{64}");
    final int code;
    final String version, sha;
    final long size;

    UpdateChannel(int code, String version, String sha, long size) {
        if (code <= 0 || !VERSION.matcher(version).matches() || !SHA.matcher(sha).matches()
                || size <= 0 || size > MAX_APK) throw new IllegalArgumentException("Invalid update metadata");
        this.code = code;
        this.version = version;
        this.sha = sha;
        this.size = size;
    }

    String assetUrl() {
        return RELEASES + "/download/v" + version + "-preview/WordHarbor-" + version + "-preview.apk";
    }

    static boolean redirectAllowed(URI url) {
        if (!"https".equals(url.getScheme()) || url.getRawUserInfo() != null
                || url.getPort() != -1 || url.getRawFragment() != null) return false;
        String host = url.getHost();
        return "release-assets.githubusercontent.com".equals(host)
                || "objects.githubusercontent.com".equals(host);
    }
}
