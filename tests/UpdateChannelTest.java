package studio.wordharbor;
import java.net.URI;
import java.util.Collections;

public final class UpdateChannelTest {
    private static void verify(boolean ok) {
        if (!ok) throw new AssertionError("Update-channel policy failed");
    }
    public static void main(String[] args) throws Exception {
        String digest = String.join("", Collections.nCopies(64, "a"));
        // Source-only commits and other prerelease tracks cannot be an APK offer.
        String feed = UpdateChannel.MANIFEST;
        verify(feed.endsWith("/main/updates/stable-v1.json"));
        verify(!feed.contains("/releases/latest"));
        UpdateChannel known = new UpdateChannel(52, "0.48.0", digest, 100000L);
        verify(known.assetUrl().equals("https://github.com/crazytaoz/word-harbor-android/releases/download/v0.48.0-preview/WordHarbor-0.48.0-preview.apk"));
        UpdateChannel.Track major=UpdateChannel.forPackage("studio.wordharbor.v1");
        verify(major!=null && major.manifest.endsWith("/main/updates/major-v1.json") && !major.manifest.equals(feed));
        verify(new UpdateChannel(major,60,"1.0.0",digest,100000L).assetUrl().equals(
            "https://github.com/crazytaoz/word-harbor-android/releases/download/v1.0.0/WordHarbor-1.0.0.apk"));
        UpdateChannel.Track majorV2=UpdateChannel.forPackage("studio.wordharbor.v2");
        verify(majorV2!=null && majorV2.manifest.endsWith("/main/updates/major-v2.json")
            && !majorV2.manifest.equals(major.manifest) && !majorV2.manifest.equals(feed));
        verify(majorV2.expectedSigner.equals("5efdf72591d05ed06d9b34dd502dd985c890b28b35f22ad2ef7743665f2229fb")
            && !majorV2.expectedSigner.equals(UpdateChannel.RELEASE_SIGNER_SHA256)
            && !majorV2.expectedSigner.equals(major.expectedSigner));
        verify(new UpdateChannel(majorV2,66,"2.1.0",digest,100000L).assetUrl().equals(
            "https://github.com/crazytaoz/word-harbor-android/releases/download/v2.1.0/WordHarbor-2.1.0.apk"));
        verify(UpdateChannel.forPackage("studio.wordharbor.offlinepreview")==null);
        verify(UpdateChannel.forPackage("studio.wordharbor.readingpreview")==null);
        verify(UpdateChannel.forPackage("studio.wordharbor").expectedSigner.equals(UpdateChannel.RELEASE_SIGNER_SHA256));
        for (String url : new String[] {
                "https://release-assets.githubusercontent.com/file?signature=example",
                "https://objects.githubusercontent.com/file"
        }) verify(UpdateChannel.redirectAllowed(new URI(url)));
        for (String url : new String[] {
                "http://release-assets.githubusercontent.com/asset", "https://release-assets.githubusercontent.com:443/x",
                "https://example@release-assets.githubusercontent.com/x",
                "https://release-assets.githubusercontent.com.example.org/x",
                "https://release-assets.githubusercontent.com/x#bad", "file:///data/example"
        }) verify(!UpdateChannel.redirectAllowed(new URI(url)));
        for (String version : new String[] {"0.48.0/path","https://example.org","v0.48.0","0.48.0-preview","hand3d-v0.2-preview","offline-reading-v0.1.0","51d2815","0.48.01\n"}) {
            try {
                new UpdateChannel(52, version, digest, 1);
                throw new AssertionError("Malformed version accepted");
            } catch (IllegalArgumentException expected) {}
        }
        try {
            new UpdateChannel(52, "0.48.0", digest, UpdateChannel.MAX_APK + 1);
            throw new AssertionError("Oversize accepted");
        } catch (IllegalArgumentException expected) {}
        System.out.println("PASS: fixed GitHub path, HTTPS redirect allowlist, strict version and bounded APK size");
    }
}
