package studio.wordharbor;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.GeneralSecurityException;
import java.security.PublicKey;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.function.BooleanSupplier;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

/** Serialized transaction store for one installed content channel in app-private storage. */
final class ContentPackStore<T> {
    interface Validator<T> {
        T validate(Snapshot assets, T previous) throws IOException;
    }
    static final class Snapshot {
        final ContentPackArchive.Header header;
        final List<String> files;
        private final File archive;
        private Snapshot(ContentPackArchive.Header header, List<String> files, File archive) {
            this.header=header;
            this.files=Collections.unmodifiableList(new ArrayList<>(files));
            this.archive=archive;
        }
        InputStream open(String name) throws IOException {
            if(!files.contains(name))throw new IOException("Unknown verified asset");
            ZipFile zip=new ZipFile(archive);
            try {
                ZipEntry entry=zip.getEntry(name);
                if(entry==null)throw new IOException("Verified asset missing");
                return new FilterInputStream(zip.getInputStream(entry)){
                    @Override public void close() throws IOException {
                        try {super.close();} finally {zip.close();}
                    }
                };
            } catch(IOException|RuntimeException invalid) {
                zip.close();
                throw invalid;
            }
        }
        byte[] read(String name,int limit) throws IOException {
            try(InputStream in=open(name);ByteArrayOutputStream out=new ByteArrayOutputStream()){
                ContentPackDownload.copy(in,out,limit,null,()->false,System.nanoTime());
                return out.toByteArray();
            }
        }
    }
    static final class Installed<T> {
        final Snapshot assets;
        final T data;
        Installed(Snapshot assets,T data){this.assets=assets;this.data=data;}
    }
    private final File root, pointer;
    private final String channel;
    private final PublicKey trusted;
    private final Validator<T> validator;
    private Installed<T> current;
    private boolean loaded;
    ContentPackStore(File root,String channel,PublicKey trusted,Validator<T> validator) {
        this.root=root;
        pointer=new File(root,"active");
        this.channel=channel;
        this.trusted=trusted;
        this.validator=validator;
    }
    synchronized Installed<T> load() throws IOException,GeneralSecurityException {
        if(loaded)return current;
        if(!pointer.exists()){
            loaded=true;
            return null;
        }
        ContentPackDownload.Offer offer;
        try(InputStream in=new FileInputStream(pointer);ByteArrayOutputStream data=new ByteArrayOutputStream()){
            ContentPackDownload.copy(in,data,4096,null,()->false,System.nanoTime());
            offer=ContentPackDownload.parse(data.toByteArray(),channel,0,trusted);
        }
        if(offer==null)throw new IOException("Installed receipt invalid");
        File archive=archive(offer);
        Snapshot snapshot=authenticate(archive,offer,0);
        current=new Installed<>(snapshot,validator.validate(snapshot,null));
        loaded=true;
        return current;
    }
    synchronized Installed<T> install(File downloaded,ContentPackDownload.Offer offer,BooleanSupplier cancel)
            throws IOException,GeneralSecurityException {
        Installed<T> previous=load();
        int last=previous==null?0:previous.assets.header.revision;
        ContentPackDownload.Offer checked=ContentPackDownload.parse(offer.canonicalFeed(),channel,last,trusted);
        if(checked==null)throw new IOException("Content not newer");
        if(!(root.isDirectory()||root.mkdirs()))throw new IOException("Content storage unavailable");
        File staged=File.createTempFile("candidate-", ".part",root);
        File marker=null;
        try {
            long start=System.nanoTime();
            try(InputStream in=new FileInputStream(downloaded);FileOutputStream out=new FileOutputStream(staged)){
                ContentPackDownload.copy(in,out,checked.header.size,null,cancel,start);
                out.getFD().sync();
            }
            Snapshot candidate=authenticate(staged,checked,last);
            T parsed=validator.validate(candidate,previous==null?null:previous.data);
            if(cancel.getAsBoolean())throw new IOException("Content installation cancelled");
            File destination=archive(checked);
            if(!staged.renameTo(destination))throw new IOException("Content staging failed");
            marker=File.createTempFile("marker-", ".part",root);
            try(FileOutputStream out=new FileOutputStream(marker)){
                out.write(checked.canonicalFeed());
                out.getFD().sync();
            }
            Installed<T> activated=new Installed<>(new Snapshot(checked.header,candidate.files,destination),parsed);
            if(cancel.getAsBoolean()||!marker.renameTo(pointer))throw new IOException("Content activation failed");
            current=activated;
            return current;
        } finally {
            staged.delete();
            if(marker!=null)marker.delete();
        }
    }
    // Never use a path from the archive or feed directly. Only safe, signed path segments reach this method.
    private File archive(ContentPackDownload.Offer offer) {
        return new File(root,"revision-"+offer.header.revision+"-"+offer.header.sha+".zip");
    }
    private Snapshot authenticate(File file,ContentPackDownload.Offer offer,int last)
            throws IOException,GeneralSecurityException {
        return new Snapshot(offer.header,ContentPackArchive.inspect(file,offer.header,offer.receiptSignature(),trusted,last),file);
    }
}
