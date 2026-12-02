package studio.wordharbor;
import java.net.URI;
import java.util.Collections;

public final class UpdateChannelTest {
    private static void verify(boolean ok) {
        if (!ok) throw new AssertionError("Update-channel policy failed");
    }
    public static void main(String[] args) throws Exception {
        String digest = String.join("", Collections.nCopies(64, "a"));
        UpdateChannel known = new UpdateChannel(52, "0.48.0", digest, 100000L);
        verify(known.assetUrl().equals("https://github.com/crazytaoz/word-harbor-android/releases/download/v0.48.0-preview/WordHarbor-0.48.0-preview.apk"));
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
        for (String version : new String[] {"0.48.0/path","https://example.org","v0.48.0","0.48.0-preview","0.48.01\n"}) {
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
