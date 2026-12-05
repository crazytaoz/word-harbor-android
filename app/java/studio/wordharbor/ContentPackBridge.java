package studio.wordharbor;

import android.util.Base64;
import android.webkit.JavascriptInterface;

import java.io.IOException;

/** Read-only, revision-bound projection to the bundled game. Echo and user files are never exposed. */
public final class ContentPackBridge {
    private final ContentPackStore.Installed<ContentPackCurriculum.Curriculum> pack;
    ContentPackBridge(ContentPackStore.Installed<ContentPackCurriculum.Curriculum> pack) { this.pack=pack; }

    @JavascriptInterface public String lessons() {return pack.data.mapJson;}

    @JavascriptInterface public String media(String path) {
        if(path==null||path.length()>90||!pack.data.media.contains(path))return "";
        final boolean png=path.startsWith("images/")&&path.endsWith(".png");
        final boolean mp3=path.startsWith("audio/")&&path.endsWith(".mp3");
        if(!png&&!mp3)return "";
        try {
            byte[] data=pack.assets.read(path,(png?4:2)*1024*1024);
            return (png?"data:image/png;base64,":"data:audio/mpeg;base64,")+Base64.encodeToString(data,Base64.NO_WRAP);
        } catch(IOException unavailable){return "";}
    }
}
