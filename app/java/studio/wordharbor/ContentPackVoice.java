package studio.wordharbor;

import android.media.MediaDataSource;
import java.io.IOException;

/** Bounded, seekable bytes from one authenticated archive revision, never an arbitrary path. */
final class ContentPackVoice extends MediaDataSource {
    private byte[] bytes;

    ContentPackVoice(ContentPackStore.Installed<ContentPackCurriculum.Curriculum> pack,String cue)throws IOException{
        if(pack==null||!pack.data.packReadingCues.contains(cue))throw new IOException("Unknown verified reading cue");
        bytes=pack.assets.read("audio/"+cue+".mp3",2*1024*1024);
    }
    @Override public synchronized int readAt(long position,byte[] buffer,int offset,int size)throws IOException{
        if(bytes==null)throw new IOException("Lesson voice closed");
        if(position<0||buffer==null||offset<0||size<0||offset>buffer.length-size)throw new IOException("Invalid media read");
        if(size==0)return 0;
        if(position>=bytes.length)return -1;
        int n=Math.min(size,bytes.length-(int)position);
        System.arraycopy(bytes,(int)position,buffer,offset,n);
        return n;
    }
    @Override public synchronized long getSize()throws IOException{
        if(bytes==null)throw new IOException("Lesson voice closed");
        return bytes.length;
    }
    @Override public synchronized void close(){bytes=null;}
}
