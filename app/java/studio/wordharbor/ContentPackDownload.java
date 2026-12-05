package studio.wordharbor;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.util.function.BooleanSupplier;
import javax.net.ssl.HttpsURLConnection;

/** Native-only transport. Does not publish the downloaded archive or change the current lesson. */
final class ContentPackDownload {
    private static final String FEED =
        "https://raw.githubusercontent.com/crazytaoz/word-harbor-android/main/updates/content-v2.txt";
    private static final int TIMEOUT = 10000;
    private static final long FEED_LIMIT = 4096;
    private static final long BUDGET_NS = 90000000000L;

    static final class Offer {
        final ContentPackArchive.Header header;
        private final byte[] signature;
        private Offer(ContentPackArchive.Header header, byte[] signature) {
            this.header = header;
            this.signature = signature.clone();
        }
        byte[] receiptSignature() { return signature.clone(); }
        byte[] canonicalFeed() {
            return (new String(header.receipt(), StandardCharsets.US_ASCII)+hex(signature)+"\n")
                .getBytes(StandardCharsets.US_ASCII);
        }
        URI asset() {
            return URI.create(UpdateChannel.RELEASES+"/download/content-"+header.id+"-r"+header.revision
                +"/WordHarbor-content-"+header.id+"-r"+header.revision+"-"+header.sha+".zip");
        }
    }

    static Offer parse(byte[] feed, String channel, int revision, PublicKey trusted)
            throws IOException, GeneralSecurityException {
        if (feed.length==0 || feed.length>FEED_LIMIT || trusted==null) throw new IOException("Untrusted content feed");
        String[] parts = new String(feed, StandardCharsets.US_ASCII).split("\\n", -1);
        if(parts.length!=8 || !"WordHarbor-curriculum-v1".equals(parts[0]) || !parts[7].isEmpty()
            || !parts[1].equals(channel)) throw new IOException("Unexpected content feed");
        try {
            ContentPackArchive.Header header = new ContentPackArchive.Header(parts[1],
                Integer.parseInt(parts[2]), Integer.parseInt(parts[3]), Long.parseLong(parts[4]), parts[5]);
            String body = parts[0]+"\n"+parts[1]+"\n"+parts[2]+"\n"+parts[3]+"\n"+parts[4]+"\n"+parts[5]+"\n";
            if (!new String(header.receipt(),StandardCharsets.US_ASCII).equals(body)
                || header.engine!=ContentPackArchive.ENGINE) throw new IOException("Unsupported content feed");
            byte[] signature = decodeSignature(parts[6]);
            Signature verifier = Signature.getInstance("SHA256withRSA");
            verifier.initVerify(trusted);
            verifier.update(header.receipt());
            if (!verifier.verify(signature)) throw new IOException("Untrusted content signature");
            return header.revision<=revision ? null : new Offer(header,signature);
        } catch (IllegalArgumentException malformed) {
            throw new IOException("Malformed content receipt",malformed);
        }
    }

    static Offer check(String channel, int revision, PublicKey trusted, BooleanSupplier cancel)
            throws IOException, GeneralSecurityException {
        if (trusted==null) return null;
        long start=System.nanoTime();
        checkBudget(cancel,start);
        HttpsURLConnection conn=open(URI.create(FEED));
        try {
            int status=conn.getResponseCode();
            if (status==404) return null;
            if (status!=200) throw new IOException("Content feed unavailable");
            requireIdentity(conn);
            ByteArrayOutputStream data=new ByteArrayOutputStream();
            try(InputStream input=conn.getInputStream()) {
                copy(input,data,FEED_LIMIT,null,cancel,start);
            }
            return parse(data.toByteArray(),channel,revision,trusted);
        } finally {conn.disconnect();}
    }

    /** Caller owns successful staging file and must delete it after transactional installation. */
    static File stage(Offer offer,File privateDirectory,BooleanSupplier cancel)
            throws IOException,GeneralSecurityException {
        long start=System.nanoTime();
        URI destination=offer.asset();
        for(int hops=0;hops<=3;hops++){
            checkBudget(cancel,start);
            HttpsURLConnection conn=open(destination);
            try {
                int status=conn.getResponseCode();
                if (status==301||status==302||status==303||status==307||status==308) {
                    String location=conn.getHeaderField("Location");
                    if (location==null||location.length()>8192) throw new IOException("Invalid content redirect");
                    try {destination=destination.resolve(location);}
                    catch(IllegalArgumentException malformed){throw new IOException("Invalid content redirect",malformed);}
                    if(!UpdateChannel.redirectAllowed(destination))throw new IOException("Untrusted content redirect");
                    continue;
                }
                if(status!=200)throw new IOException("Content archive unavailable");
                requireIdentity(conn);
                String advertised=conn.getHeaderField("Content-Length");
                if(advertised!=null&&!Long.toString(offer.header.size).equals(advertised))
                    throw new IOException("Content archive has unexpected length");
                File staged=File.createTempFile("lesson-", ".part",privateDirectory);
                boolean keep=false;
                try {
                    MessageDigest hash=MessageDigest.getInstance("SHA-256");
                    long actual;
                    try(InputStream input=conn.getInputStream();FileOutputStream output=new FileOutputStream(staged)){
                        actual=copy(input,output,offer.header.size,hash,cancel,start);
                        output.getFD().sync();
                    }
                    checkBudget(cancel,start);
                    if(actual!=offer.header.size||!hex(hash.digest()).equals(offer.header.sha))
                        throw new IOException("Content archive differs from signed receipt");
                    keep=true;
                    return staged;
                } finally {if(!keep)staged.delete();}
            } finally {conn.disconnect();}
        }
        throw new IOException("Too many content redirects");
    }

    static long copy(InputStream input,OutputStream output,long limit,MessageDigest hash,
                     BooleanSupplier cancel,long start) throws IOException {
        byte[] b=new byte[32768];
        long received=0;
        while(true){
            checkBudget(cancel,start);
            int n=input.read(b);
            checkBudget(cancel,start);
            if(n<0)return received;
            if(n>limit-received)throw new IOException("Content exceeds signed size");
            output.write(b,0,n);
            if(hash!=null)hash.update(b,0,n);
            received+=n;
        }
    }

    private static HttpsURLConnection open(URI uri) throws IOException {
        HttpsURLConnection conn=(HttpsURLConnection)uri.toURL().openConnection();
        conn.setConnectTimeout(TIMEOUT);
        conn.setReadTimeout(TIMEOUT);
        conn.setInstanceFollowRedirects(false);
        conn.setUseCaches(false);
        conn.setRequestProperty("Accept-Encoding","identity");
        return conn;
    }
    private static void requireIdentity(HttpsURLConnection conn) throws IOException {
        String encoding=conn.getHeaderField("Content-Encoding");
        if(encoding!=null&&!"identity".equalsIgnoreCase(encoding))throw new IOException("Unexpected content encoding");
    }
    private static void checkBudget(BooleanSupplier cancel,long start)throws IOException{
        if(cancel.getAsBoolean()||System.nanoTime()-start>BUDGET_NS)throw new IOException("Content download cancelled or timed out");
    }
    private static byte[] decodeSignature(String text) throws IOException {
        if (text.isEmpty() || text.length() > 2048 || text.length() % 2 != 0
            || !text.matches("[0-9a-f]+")) throw new IOException("Invalid content signature");
        byte[] binary=new byte[text.length()/2];
        for(int i=0;i<binary.length;i++)
            binary[i]=(byte)(Character.digit(text.charAt(2*i),16)*16+Character.digit(text.charAt(2*i+1),16));
        return binary;
    }
    private static String hex(byte[] bytes){
        StringBuilder text=new StringBuilder(bytes.length*2);
        for(byte b:bytes)text.append(Character.forDigit((b&255)>>>4,16)).append(Character.forDigit(b&15,16));
        return text.toString();
    }
    private ContentPackDownload(){}
}
