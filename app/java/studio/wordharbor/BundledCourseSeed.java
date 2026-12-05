package studio.wordharbor;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.GeneralSecurityException;
import java.security.PublicKey;
import java.util.function.BooleanSupplier;

/** Bootstrap a clean offline installation through the same trust boundary as a course download. */
final class BundledCourseSeed {
    private static final String RECEIPT = "course-seed/main-r1.txt";
    private static final String ARCHIVE = "course-seed/main-r1.zip";
    private static final String FISH = "6f622da9af3ba8aac7ef0195d4a01ef90d5742fdb36122fd1e77109ab8f18367";
    interface Assets { InputStream open(String name) throws IOException; }

    static <T> ContentPackStore.Installed<T> load(
            ContentPackStore<T> store, PublicKey publisher, Assets assets, File cache, BooleanSupplier cancel)
            throws IOException, GeneralSecurityException {
        ContentPackStore.Installed<T> existing = store.load();
        if (existing != null || cancel.getAsBoolean()) return existing;
        ContentPackDownload.Offer offer;
        try (InputStream in = assets.open(RECEIPT); ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
            ContentPackDownload.copy(in, bytes, 4096, null, cancel, System.nanoTime());
            offer = ContentPackDownload.parse(bytes.toByteArray(), "main", 0, publisher);
        }
        if (offer == null || offer.header.revision != 1 || !FISH.equals(offer.header.sha))
            throw new IOException("Unexpected bundled course revision");
        File staged = File.createTempFile("course-seed-", ".part", cache);
        try {
            try (InputStream in = assets.open(ARCHIVE); FileOutputStream out = new FileOutputStream(staged)) {
                ContentPackDownload.copy(in, out, offer.header.size, null, cancel, System.nanoTime());
                out.getFD().sync();
            }
            return store.install(staged, offer, cancel);
        } finally {
            staged.delete();
        }
    }

    private BundledCourseSeed() {}
}
