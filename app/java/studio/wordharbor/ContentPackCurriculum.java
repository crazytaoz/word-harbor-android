package studio.wordharbor;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.ByteBuffer;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Pattern;

/** Data-only gate used before a signed pack can replace the active set. */
final class ContentPackCurriculum implements ContentPackStore.Validator<ContentPackCurriculum.Curriculum> {
    private static final Pattern HAN=Pattern.compile("[\\u3400-\\u4dbf\\u4e00-\\u9fff]");
    private static final Pattern WORD=Pattern.compile("[\\u3400-\\u4dbf\\u4e00-\\u9fff]{1,12}");
    private static final Pattern IMAGE=Pattern.compile("images/[a-z][a-z0-9-]{0,62}\\.png");
    private static final Pattern AUDIO=Pattern.compile("audio/[a-z][a-z0-9-]{0,62}\\.mp3");
    private static final Pattern CUE=Pattern.compile("[a-z][a-z0-9]*(?:-[a-z0-9]+)*");
    private static final String TEMPLATE="picture-word-v1";
    private static final String YU_TEMPLATE="yu-river-v1";
    private static final int ECHO_MAX=40002;
    static final class LessonIdentity {
        final int id,position;
        final String han;
        LessonIdentity(int id,int position,String han){this.id=id;this.position=position;this.han=han;}
        boolean isSame(LessonIdentity x){return id==x.id&&position==x.position&&han.equals(x.han);}
    }
    static final class Curriculum {
        final List<LessonIdentity> additions;
        final String mapJson;
        final ReadingTargets.Catalog reading;
        final Set<String> packReadingCues;
        final Set<String> media;
        private Curriculum(List<LessonIdentity> additions,String mapJson,ReadingTargets.Catalog reading,
                           Set<String> packReadingCues,Set<String> media){
            this.additions=Collections.unmodifiableList(new ArrayList<>(additions));
            this.mapJson=mapJson;
            this.reading=reading;
            this.packReadingCues=Collections.unmodifiableSet(new HashSet<>(packReadingCues));
            this.media=Collections.unmodifiableSet(new HashSet<>(media));
        }
    }

    private final List<LessonIdentity> baseline;
    private final ReadingTargets.Catalog bundled;
    ContentPackCurriculum(InputStream base,ReadingTargets.Catalog bundled)throws IOException{
        this.baseline=loadBase(base);
        this.bundled=bundled;
        if(bundled==null)throw new IOException("Missing core reading catalog");
    }
    @Override public Curriculum validate(ContentPackStore.Snapshot assets,Curriculum previous)throws IOException {
        String json=StandardCharsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT)
                .onUnmappableCharacter(CodingErrorAction.REPORT)
                .decode(ByteBuffer.wrap(assets.read("lesson.json",96*1024))).toString();
        // Android's org.json is permissive and can silently overwrite duplicate keys. Require a
        // small canonical JSON subset instead of relying on its duplicate or coercion behavior.
        checkDepth(json);
        try {
            JSONObject parsed=new JSONObject(json);
            require(json.equals(canonical(parsed)),"noncanonical or duplicate JSON");
            keys(parsed,"schema","lessons");
            require(number(parsed,"schema",1,1)==1,"schema");
            JSONArray lessons=array(parsed.get("lessons"),1,16,"lessons");
            Set<String> available=new HashSet<>(assets.files),used=new HashSet<>(),visible=new HashSet<>(),cues=new HashSet<>();
            Set<Integer> ids=new HashSet<>();
            Set<String> glyphs=new HashSet<>();
            for(LessonIdentity row:baseline){ids.add(row.id);glyphs.add(row.han);}
            Set<String> allCueIds=new HashSet<>();
            List<LessonIdentity> added=new ArrayList<>();
            JSONArray visibleLessons=new JSONArray();
            StringBuilder tsv=new StringBuilder();
            int last=0;
            for(int i=0;i<lessons.length();i++){
                JSONObject row=object(lessons.get(i));
                boolean yu=YU_TEMPLATE.equals(row.get("template"));
                if(yu)keys(row,"id","han","template","position","cover","read","quiz","strokes","cues");
                else keys(row,"id","han","template","position","cover","read","quiz","strokes");
                int id=number(row,"id",1,300),pos=number(row,"position",1,300);
                String han=match(row.get("han"),HAN,"character");
                require(TEMPLATE.equals(row.get("template"))||(yu&&id==59&&pos==59&&"鱼".equals(han)
                    &&"main".equals(assets.header.id)),"unrecognized template or lesson identity");
                require(i==0?pos<=baseline.size()+1:pos==last+1,"non-contiguous positions");
                last=pos;
                LessonIdentity identity=new LessonIdentity(id,pos,han);
                boolean appended=pos>baseline.size();
                if(appended){
                    require(id>baseline.size()&&ids.add(id)&&glyphs.add(han),"builtin or repeated lesson identity");
                    added.add(identity);
                    visibleLessons.put(row);
                } else require(identity.isSame(baseline.get(pos-1)),"changed builtin identity");
                Set<String> refs=new HashSet<>();
                link(row.get("cover"),IMAGE,available,refs);
                if(yu){
                    JSONObject prompts=object(row.get("cues"));
                    keys(prompts,"guide","know","sentence","train","win");
                    for(String key:new String[]{"guide","know","sentence","train","win"}){
                        String audio=voice(prompts.get(key),assets.header.id,available,refs);
                        require(audio.equals("audio/pack-main-yu-"+key+".mp3"),"unexpected fish prompt identifier");
                    }
                }
                JSONArray reads=array(row.get("read"),yu?3:1,yu?3:4,"reading");
                Set<String> words=new HashSet<>();
                for(int j=0;j<reads.length();j++){
                    JSONObject read=object(reads.get(j));
                    keys(read,"word","pinyin","audio");
                    String word=match(read.get("word"),WORD,"read word");
                    require(words.add(word)&&(j!=0||han.equals(word)),"read target order");
                    Object raw=read.get("pinyin");
                    require(raw instanceof String && raw.toString().length()<=64 &&
                        raw.toString().matches("[a-z üāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜêńňǹḿ]+"),"pinyin");
                    String audio=voice(read.get("audio"),assets.header.id,available,refs);
                    if(yu)require(word.equals(new String[]{"鱼","鱼竿","钓鱼"}[j]),"unexpected fish read word");
                    String cue=audio.substring(6,audio.length()-4);
                    require(cue.length()<=60&&CUE.matcher(cue).matches()
                        &&cue.startsWith("pack-"+assets.header.id+"-")&&allCueIds.add(cue),"reading cue namespace/collision");
                    String echo="echo/"+cue+".pcm";
                    require(available.contains(echo),"missing echo");
                    refs.add(echo);
                    echo(assets.read(echo,ECHO_MAX));
                    // Use the same catalog schema/phonetics checks for folded and new rows.
                    String line=id+"\t"+cue+"\t"+word+"\t"+raw+"\t\n";
                    ReadingTargets.Catalog.load(new ByteArrayInputStream(line.getBytes(StandardCharsets.UTF_8)));
                    if(appended){cues.add(cue);tsv.append(line);}
                }
                JSONArray quizzes=array(row.get("quiz"),yu?3:1,yu?3:8,"quiz");
                for(int j=0;j<quizzes.length();j++){
                    JSONObject quiz=object(quizzes.get(j)); keys(quiz,"audio","tiles");
                    voice(quiz.get("audio"),assets.header.id,available,refs);
                    JSONArray tiles=array(quiz.get("tiles"),4,4,"tiles");
                    Set<String> tileSet=new HashSet<>();
                    for(int t=0;t<tiles.length();t++)require(tileSet.add(match(tiles.get(t),HAN,"tile")),"duplicate tile");
                    require(tileSet.contains(han),"target absent from quiz");
                }
                JSONArray strokes=array(row.get("strokes"),yu?8:1,yu?8:32,"strokes");
                for(int j=0;j<strokes.length();j++){
                    JSONArray stroke=array(strokes.get(j),2,64,"stroke");
                    int lastX=0,lastY=0,distance=0;
                    for(int k=0;k<stroke.length();k++){
                        JSONArray point=array(stroke.get(k),2,2,"point");
                        int x=integer(point.get(0),0,350,"x"),y=integer(point.get(1),0,310,"y");
                        if(k>0)distance+=Math.abs(x-lastX)+Math.abs(y-lastY);
                        lastX=x;lastY=y;
                    }
                    require(distance>=12,"degenerate stroke");
                }
                used.addAll(refs);
                if(appended)visible.addAll(refs);
            }
            used.add("lesson.json");
            require(available.equals(used),"extra or missing assets");
            for(String file:used){
                if(file.startsWith("images/"))ContentPackMedia.png(assets.read(file,4*1024*1024));
                else if(file.startsWith("audio/"))ContentPackMedia.mp3(assets.read(file,2*1024*1024));
            }

            if(previous!=null){
                require(added.size()>=previous.additions.size(),"removed installed lessons");
                for(int i=0;i<previous.additions.size();i++)
                    require(added.get(i).isSame(previous.additions.get(i)),"changed installed lesson identity");
            }
            ReadingTargets.Catalog catalog=bundled;
            if(!cues.isEmpty()){
                ReadingTargets.Catalog rows=ReadingTargets.Catalog.load(new ByteArrayInputStream(tsv.toString().getBytes(StandardCharsets.UTF_8)));
                catalog=bundled.plusPack(rows,assets.header.id,cues);
            }
            return new Curriculum(added,canonical(visibleLessons),catalog,cues,visible);
        } catch(JSONException invalid) { throw new IOException("Invalid curriculum JSON",invalid); }
    }

    static short[] echo(byte[] bytes) throws IOException {
        require(bytes.length>=2&&bytes.length<=ECHO_MAX,"echo bounds");
        int count=((bytes[0]&255)<<8)|(bytes[1]&255);
        require(count>=333&&count<=20000&&bytes.length==2+count*2,"echo sample length");
        short[] echo=new short[count];
        int peak=0;
        for(int i=0;i<count;i++){
            int p=2+i*2;
            echo[i]=(short)(((bytes[p]&255)<<8)|(bytes[p+1]&255));
            peak=Math.max(peak,Math.abs((int)echo[i]));
        }
        require(peak>=25,"empty or silent echo reference");
        return echo;
    }
    private static List<LessonIdentity> loadBase(InputStream input)throws IOException{
        if(input==null)throw new IOException("Missing builtin route");
        List<LessonIdentity> route=new ArrayList<>();
        Set<String> glyphs=new HashSet<>();Set<Integer> ids=new HashSet<>();
        try(BufferedReader br=new BufferedReader(new InputStreamReader(input,StandardCharsets.UTF_8))){
            for(String line;(line=br.readLine())!=null;){
                String[] fields=line.split("\\t",-1);
                require(line.length()<=40&&fields.length==3&&fields[0].matches("[1-9][0-9]{0,2}")
                    &&fields[1].matches("[1-9][0-9]{0,2}"),"builtin route");
                int pos=Integer.parseInt(fields[0]),id=Integer.parseInt(fields[1]);
                require(pos==route.size()+1&&pos<=300&&id<=300&&ids.add(id)&&glyphs.add(match(fields[2],HAN,"builtin word")),"builtin identity");
                route.add(new LessonIdentity(id,pos,fields[2]));
            }
        }
        require(!route.isEmpty(),"empty builtin baseline");
        for(LessonIdentity r:route)require(r.id<=route.size(),"sparse builtin IDs unsupported");
        return Collections.unmodifiableList(route);
    }
    private static String voice(Object obj,String channel,Set<String> names,Set<String> refs)throws IOException{
        String path=link(obj,AUDIO,names,refs);
        String cue=path.substring(6,path.length()-4);
        require(cue.length()<=60&&CUE.matcher(cue).matches()&&cue.startsWith("pack-"+channel+"-"),"voice namespace");
        return path;
    }
    private static String link(Object obj,Pattern type,Set<String> names,Set<String> refs)throws IOException{
        String path=match(obj,type,"resource path");
        require(names.contains(path),"missing resource");
        refs.add(path);return path;
    }
    private static String match(Object x,Pattern allowed,String field)throws IOException{
        require(x instanceof String&&allowed.matcher((String)x).matches(),field);return (String)x;
    }
    private static JSONObject object(Object x)throws IOException{require(x instanceof JSONObject,"object");return (JSONObject)x;}
    private static JSONArray array(Object x,int lo,int hi,String field)throws IOException{
        require(x instanceof JSONArray&&((JSONArray)x).length()>=lo&&((JSONArray)x).length()<=hi,field);return (JSONArray)x;
    }
    private static int number(JSONObject j,String key,int lo,int hi)throws JSONException,IOException{return integer(j.get(key),lo,hi,key);}
    private static int integer(Object x,int lo,int hi,String field)throws IOException{
        require(x instanceof Integer&&(Integer)x>=lo&&(Integer)x<=hi,field);return (Integer)x;
    }
    private static void keys(JSONObject j,String... wanted)throws IOException{
        require(j.length()==wanted.length,"unexpected fields");for(String name:wanted)require(j.has(name),"missing "+name);
    }
    private static void require(boolean valid,String message)throws IOException{if(!valid)throw new IOException(message);}
    private static void checkDepth(String json)throws IOException{
        int depth=0;boolean quoted=false,escaped=false;
        for(int i=0;i<json.length();i++){
            char ch=json.charAt(i);
            if(quoted){
                if(escaped)escaped=false;
                else if(ch=='\\')escaped=true;
                else if(ch=='"')quoted=false;
            }else if(ch=='"')quoted=true;
            else if(ch=='{'||ch=='['){if(++depth>9)throw new IOException("Excessive curriculum nesting");}
            else if(ch=='}'||ch==']'){if(--depth<0)throw new IOException("Unbalanced curriculum");}
        }
        require(depth==0&&!quoted,"Unbalanced curriculum");
    }
    private static String canonical(Object x)throws IOException,JSONException{
        StringBuilder out=new StringBuilder();
        canonical(x,out);
        return out.toString();
    }
    private static void canonical(Object x,StringBuilder out)throws IOException,JSONException{
        if(x instanceof JSONObject){
            out.append('{');JSONObject j=(JSONObject)x;
            Set<String> ordered=new TreeSet<>();for(Iterator<String> it=j.keys();it.hasNext();)ordered.add(it.next());
            boolean first=true;
            for(String k:ordered){
                if(!first)out.append(',');
                first=false;
                jsonString(k,out);out.append(':');
                canonical(j.get(k),out);
            }
            out.append('}');
        }else if(x instanceof JSONArray){
            JSONArray a=(JSONArray)x;out.append('[');
            for(int i=0;i<a.length();i++){if(i>0)out.append(',');canonical(a.get(i),out);}
            out.append(']');
        }else if(x instanceof String)jsonString((String)x,out);
        else if(x instanceof Integer)out.append(x);
        else throw new IOException("Unsupported curriculum JSON value");
    }
    // AOSP and desktop org.json disagree on optional slash escaping. Canonical strings
    // are emitted here so a signed pack has exactly one representation on both runtimes.
    private static void jsonString(String value,StringBuilder out)throws IOException{
        out.append('"');
        for(int i=0;i<value.length();i++){
            char ch=value.charAt(i);
            if(ch<32)throw new IOException("Control character in curriculum value");
            if(ch=='"'||ch=='\\')out.append('\\');
            out.append(ch);
        }
        out.append('"');
    }
}
