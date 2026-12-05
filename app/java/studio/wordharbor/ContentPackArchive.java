package studio.wordharbor;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.io.FileInputStream;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Enumeration;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/** Inspection does not extract anything. Only verified flat, data-only archives are exposed. */
final class ContentPackArchive {
    static final long MAX_ARCHIVE = 24 * 1024 * 1024;
    private static final long MAX_EXPANDED = 48 * 1024 * 1024;
    private static final int MAX_FILES = 400;
    private static final Pattern PACK = Pattern.compile("[a-z][a-z0-9-]{0,39}");
    private static final Pattern SHA = Pattern.compile("[a-f0-9]{64}");
    private static final Pattern AUDIO = Pattern.compile("audio/[a-z][a-z0-9-]{0,62}\\.mp3");
    private static final Pattern ECHO = Pattern.compile("echo/[a-z][a-z0-9-]{0,62}\\.pcm");
    private static final Pattern IMAGE = Pattern.compile("images/[a-z][a-z0-9-]{0,62}\\.png");
    private static final byte[] PNG = {(byte)137,80,78,71,13,10,26,10};
    static final int ENGINE = 1;

    static final class Header {
        final String id, sha;
        final int revision, engine;
        final long size;

        Header(String id, int revision, int engine, long size, String sha) {
            if (id == null || !PACK.matcher(id).matches() || revision < 1 || engine < 1
                    || size < 1 || size > MAX_ARCHIVE || sha == null || !SHA.matcher(sha).matches())
                throw new IllegalArgumentException("Invalid curriculum pack receipt");
            this.id=id; this.revision=revision; this.engine=engine; this.size=size; this.sha=sha;
        }

        byte[] receipt() {
            return ("WordHarbor-curriculum-v1\n"+id+"\n"+revision+"\n"+engine+"\n"+size+"\n"+sha+"\n")
                    .getBytes(StandardCharsets.US_ASCII);
        }
    }

    static List<String> inspect(File archive, Header offer, byte[] signedReceipt, PublicKey trusted,
                                int installedRevision) throws IOException, GeneralSecurityException {
        if (offer.engine != ENGINE || offer.revision <= installedRevision)
            throw new IOException("Pack is not a newer revision supported by this engine");
        if (trusted == null || signedReceipt == null || signedReceipt.length < 1 || signedReceipt.length > 1024)
            throw new IOException("Pack has no trusted publisher signature");
        Signature verifier = Signature.getInstance("SHA256withRSA");
        verifier.initVerify(trusted);
        verifier.update(offer.receipt());
        if (!verifier.verify(signedReceipt)) throw new IOException("Pack publisher signature differs");
        if (archive.length() != offer.size) throw new IOException("Pack size differs");
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new FileInputStream(archive)) {
            byte[] buffer = new byte[65536];
            long moved = 0;
            for (int n; (n = input.read(buffer)) != -1;) {
                moved += n;
                if (moved > offer.size) throw new IOException("Pack grew while verifying");
                sha.update(buffer, 0, n);
            }
            if (moved != offer.size || !hex(sha.digest()).equals(offer.sha))
                throw new IOException("Pack digest differs");
        }
        List<String> files = new ArrayList<>();
        Set<String> names = new HashSet<>();
        long total = 0;
        try (ZipFile zip = new ZipFile(archive)) {
            if (zip.size() < 1 || zip.size() > MAX_FILES) throw new IOException("Pack entry count");
            Enumeration<? extends ZipEntry> entries = zip.entries();
            while (entries.hasMoreElements()) {
                ZipEntry entry = entries.nextElement();
                String name = entry.getName();
                long cap = entryLimit(name);
                long length = entry.getSize();
                if (cap == 0 || !names.add(name) || entry.isDirectory() || length < 1 || length > cap
                        || length > MAX_EXPANDED - total) throw new IOException("Invalid pack entry");
                ByteArrayOutputStream prefix = new ByteArrayOutputStream(24);
                try (InputStream input = zip.getInputStream(entry)) {
                    exactCopy(input, null, length, prefix);
                }
                checkMediaPrefix(name, prefix.toByteArray());
                total += length;
                files.add(name);
            }
        }
        if (!names.contains("lesson.json")) throw new IOException("Missing curriculum data");
        return files;
    }

    private static long entryLimit(String name) {
        if ("lesson.json".equals(name)) return 96 * 1024;
        if (AUDIO.matcher(name).matches()) return 2 * 1024 * 1024;
        if (IMAGE.matcher(name).matches()) return 4 * 1024 * 1024;
        if (ECHO.matcher(name).matches()) return 40002;
        return 0;
    }

    private static void exactCopy(InputStream input, OutputStream output, long expected,
                                  ByteArrayOutputStream prefix) throws IOException {
        byte[] buffer = new byte[32768];
        long read = 0;
        for (int n; (n = input.read(buffer)) != -1;) {
            read += n;
            if (read > expected) throw new IOException("Pack entry expanded beyond receipt");
            if (prefix.size() < 24) prefix.write(buffer, 0, Math.min(n, 24 - prefix.size()));
            if (output != null) output.write(buffer, 0, n);
        }
        if (read != expected) throw new IOException("Truncated pack entry");
    }

    private static void checkMediaPrefix(String name, byte[] b) throws IOException {
        if (IMAGE.matcher(name).matches()) {
            if (b.length < 24 || !Arrays.equals(PNG, Arrays.copyOf(b, 8))
                    || b[8]!=0 || b[9]!=0 || b[10]!=0 || b[11]!=13
                    || b[12]!='I' || b[13]!='H' || b[14]!='D' || b[15]!='R')
                throw new IOException("Not a PNG image");
            int width=dimension(b,16), height=dimension(b,20);
            if (width<1 || height<1 || width>2048 || height>2048)
                throw new IOException("PNG dimensions exceed lesson limits");
        } else if (AUDIO.matcher(name).matches()) {
            if (b.length < 4 || !(b[0]=='I' && b[1]=='D' && b[2]=='3')
                    && !((b[0]&255)==255 && (b[1]&224)==224))
                throw new IOException("Not an MP3 recording");
        }
    }

    private static int dimension(byte[] b, int i) {
        return ((b[i]&255)<<24)|((b[i+1]&255)<<16)|((b[i+2]&255)<<8)|(b[i+3]&255);
    }

    private static String hex(byte[] digest) {
        StringBuilder text = new StringBuilder(2 * digest.length);
        for (byte b : digest) text.append(Character.forDigit((b & 255) >>> 4, 16))
                .append(Character.forDigit(b & 15, 16));
        return text.toString();
    }

    private ContentPackArchive() {}
}
