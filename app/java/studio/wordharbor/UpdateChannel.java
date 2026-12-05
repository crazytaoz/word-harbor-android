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
    static final class Track {
        final String packageId,manifest,artifactSuffix,expectedSigner;
        private Track(String packageId,String manifest,String artifactSuffix,String expectedSigner) {
            this.packageId=packageId;this.manifest=manifest;
            this.artifactSuffix=artifactSuffix;this.expectedSigner=expectedSigner;
        }
    }

    private static final Track LEGACY=new Track("studio.wordharbor",MANIFEST,"-preview",RELEASE_SIGNER_SHA256);
    private static final Track MAJOR=new Track("studio.wordharbor.v1",
        "https://raw.githubusercontent.com/crazytaoz/word-harbor-android/main/updates/major-v1.json","",null);

    private static final Track MAJOR_V2=new Track("studio.wordharbor.v2",
        "https://raw.githubusercontent.com/crazytaoz/word-harbor-android/main/updates/major-v2.json","",
        "f0ed900dfebfcc917b89d2184241daa28ae31858e4643a0e3fb1312acf40a599");

    static Track forPackage(String pkg) {
        if(LEGACY.packageId.equals(pkg))return LEGACY;
        if(MAJOR.packageId.equals(pkg))return MAJOR;
        if(MAJOR_V2.packageId.equals(pkg))return MAJOR_V2;
        return null;
    }

    final int code;
    final String version, sha;
    final long size;
    private final Track track;

    UpdateChannel(int code, String version, String sha, long size) {
        this(LEGACY,code,version,sha,size);
    }

    UpdateChannel(Track track,int code,String version,String sha,long size) {
        if (track==null || code <= 0 || !VERSION.matcher(version).matches() || !SHA.matcher(sha).matches()
                || size <= 0 || size > MAX_APK) throw new IllegalArgumentException("Invalid update metadata");
        this.track=track;
        this.code=code;this.version=version;this.sha=sha;this.size=size;
    }

    String assetUrl() {
        return RELEASES+"/download/v"+version+track.artifactSuffix+"/WordHarbor-"+version+track.artifactSuffix+".apk";
    }

    static boolean redirectAllowed(URI url) {
        if (!"https".equals(url.getScheme()) || url.getRawUserInfo() != null
                || url.getPort() != -1 || url.getRawFragment() != null) return false;
        String host = url.getHost();
        return "release-assets.githubusercontent.com".equals(host)
                || "objects.githubusercontent.com".equals(host);
    }
}
