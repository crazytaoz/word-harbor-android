package studio.wordharbor;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.zip.CRC32;
import java.util.zip.InflaterInputStream;

/** Checks full bounded media streams, not just filenames or magic bytes. */
final class ContentPackMedia {
    private static final int[] SR={44100,48000,32000};
    private static final int[] M1={0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,0};
    private static final int[] M2={0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0};
    private static final byte[] PNG={(byte)137,80,78,71,13,10,26,10};
    static void mp3(byte[] data)throws IOException{
        int pos=0,frames=0,format=-1;
        if(data.length>=10&&data[0]=='I'&&data[1]=='D'&&data[2]=='3'){
            require(data[3]>=2&&data[3]<=4,"MP3 ID3 version");
            pos=10;
            int length=0;
            for(int i=6;i<10;i++){
                require((data[i]&128)==0,"MP3 ID3 length");
                length=(length<<7)|(data[i]&127);
            }
            pos+=length+((data[3]==4&&(data[5]&16)!=0)?10:0);
        }
        while(pos<data.length){
            if(data.length-pos==128&&data[pos]=='T'&&data[pos+1]=='A'&&data[pos+2]=='G')break;
            require(data.length-pos>=4,"truncated MP3 frame");
            int h=u32(data,pos),v=(h>>>19)&3,s=(h>>>10)&3,k=(h>>>12)&15;
            require((h&0xffe00000)==0xffe00000&&v!=1&&((h>>>17)&3)==1&&s<3&&k>0&&k<15,"invalid MP3 frame");
            int thisFormat=(v<<4)|s;
            if(format<0)format=thisFormat;
            require(thisFormat==format,"mixed MP3 encoding");
            int rate=SR[s]/(v==3?1:v==2?2:4);
            int bytes=((v==3?144000:72000)*(v==3?M1[k]:M2[k]))/rate+((h>>>9)&1);
            require(bytes>4&&bytes<=data.length-pos,"truncated MP3 audio");
            pos+=bytes;
            frames++;
        }
        require(frames>=4,"MP3 lacks playable audio");
    }

    static void png(byte[] data)throws IOException{
        require(data.length>=45,"truncated PNG");
        for(int i=0;i<PNG.length;i++)require(data[i]==PNG[i],"PNG signature");
        int width=0,height=0,channels=0,depth=0,interlaced=0,p=8;
        boolean began=false,ended=false,afterPixels=false,palette=false;
        ByteArrayOutputStream pixels=new ByteArrayOutputStream();
        while(p<=data.length-12){
            int length=u32(data,p),tag=u32(data,p+4);
            require(length>=0&&length<=data.length-p-12,"PNG chunk length");
            CRC32 crc=new CRC32();
            crc.update(data,p+4,length+4);
            require((int)crc.getValue()==u32(data,p+8+length),"PNG checksum");
            if(p==8){
                require(tag==0x49484452&&length==13,"PNG requires IHDR");
                width=u32(data,p+8);height=u32(data,p+12);depth=data[p+16]&255;
                int color=data[p+17]&255;
                interlaced=data[p+20]&255;
                require(width>=1&&width<=2048&&height>=1&&height<=2048&&data[p+18]==0&&data[p+19]==0&&interlaced<=1,"PNG dimensions/codec");
                if(color==0||color==3){
                    channels=1;
                    require(depth==1||depth==2||depth==4||depth==8||(color==0&&depth==16),"PNG depth");
                    palette=color==3;
                }else if(color==2||color==4||color==6){
                    channels=color==2?3:color==4?2:4;
                    require(depth==8||depth==16,"PNG depth");
                }else throw new IOException("Unsupported PNG color");
            }else if(tag==0x504c5445){ // PLTE
                require(!began&&length>=3&&length<=768&&length%3==0,"PNG palette");
                palette=false;
            }else if(tag==0x49444154){ // IDAT
                require(!palette&&!afterPixels,"PNG pixel order");
                began=true;pixels.write(data,p+8,length);
            }else if(tag==0x49454e44){ // IEND
                require(length==0&&began&&p+12==data.length,"PNG end");
                ended=true;break;
            }else {
                require((data[p+4]&32)!=0,"Unknown critical PNG chunk");
                require(tag!=0x6163544c,"Animated PNG is not a lesson cover");
                if(began)afterPixels=true;
            }
            p+=12+length;
        }
        require(ended,"PNG missing end");
        try(InputStream rows=new InflaterInputStream(new ByteArrayInputStream(pixels.toByteArray()))){
            if(interlaced==0) scan(rows,width,height,depth*channels);
            else{
                int[] x={0,4,0,2,0,1,0},y={0,0,4,0,2,0,1},dx={8,8,4,4,2,2,1},dy={8,8,8,4,4,2,2};
                for(int i=0;i<7;i++)scan(rows,(width-x[i]+dx[i]-1)/dx[i],(height-y[i]+dy[i]-1)/dy[i],depth*channels);
            }
            require(rows.read()==-1,"PNG expanded beyond dimensions");
        }
    }

    private static void scan(InputStream in,int width,int height,int bits)throws IOException{
        if(width<=0||height<=0)return;
        byte[] scratch=new byte[(width*bits+7)/8];
        for(int i=0;i<height;i++){
            int filter=in.read();
            require(filter>=0&&filter<=4,"PNG filter");
            for(int pos=0;pos<scratch.length;){
                int n=in.read(scratch,pos,scratch.length-pos);
                require(n>0,"truncated PNG pixels");pos+=n;
            }
        }
    }
    private static int u32(byte[] b,int at){
        return ((b[at]&255)<<24)|((b[at+1]&255)<<16)|((b[at+2]&255)<<8)|(b[at+3]&255);
    }
    private static void require(boolean valid,String message)throws IOException{if(!valid)throw new IOException(message);}
    private ContentPackMedia(){}
}
