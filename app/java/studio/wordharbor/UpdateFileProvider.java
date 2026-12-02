package studio.wordharbor;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Non-exported, fixed-file, temporary read grant for Android's package installer. */
public final class UpdateFileProvider extends ContentProvider {
    static final String NAME = "WordHarbor-update.apk";
    static final String MIME = "application/vnd.android.package-archive";
    static File file(android.content.Context c) { return new File(c.getCacheDir(), NAME); }
    static Uri uri(android.content.Context c) {
        return Uri.parse("content://" + c.getPackageName() + ".update/" + NAME);
    }

    private boolean matches(Uri u) { return getContext() != null && uri(getContext()).equals(u); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return matches(u) ? MIME : null; }

    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if (!matches(u) || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Cursor query(Uri u, String[] columns, String selection, String[] args, String order) {
        if (!matches(u)) return null;
        File apk = file(getContext());
        if (!apk.isFile()) return null;
        String[] result = columns == null
                ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : columns;
        Object[] values = new Object[result.length];
        for (int i = 0; i < result.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(result[i])) values[i] = NAME;
            else if (OpenableColumns.SIZE.equals(result[i])) values[i] = apk.length();
        }
        MatrixCursor cursor = new MatrixCursor(result, 1);
        cursor.addRow(values);
        return cursor;
    }

    @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri u, ContentValues v, String s, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri u, String s, String[] args) { throw new UnsupportedOperationException(); }
}
