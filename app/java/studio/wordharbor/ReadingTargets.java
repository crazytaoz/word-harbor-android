package studio.wordharbor;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/** Offline lexical evidence for a spoken prompt; not a tone or character-recognition grade. */
public final class ReadingTargets {
    private ReadingTargets() {}

    public enum Result { MATCH, DIFFERENT, RETRY, UNAVAILABLE }
    private static final int RATE=16000, MAX=RATE*4;
    private static final int MAX_ROWS=2048, MAX_ROW=2048, MAX_HEARD=160;
    private static final Pattern WORD=Pattern.compile("[\\u3400-\\u9fff]{1,12}");
    private static final Pattern CUE=Pattern.compile("[a-z0-9]+(?:-[a-z0-9]+)*");
    private static final Pattern NUM=Pattern.compile("[0-9]{1,3}");
    private static final Pattern PINYIN=Pattern.compile("[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüêńňǹḿ]+(?: [a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüêńňǹḿ]+){0,11}");
    private static final Pattern IDS=Pattern.compile("[1-9][0-9]{0,2}(?:,[1-9][0-9]{0,2}){0,299}");
    private static final Pattern TERMINAL=Pattern.compile("[。！？，、；：,.!?;:]+$");
    private static final Pattern ASCII_DIGIT=Pattern.compile("[0-9]");
    private static final Pattern SPACES=Pattern.compile("[\\p{Zs}\\t\\r\\n]+");
    private static final Pattern MARKS=Pattern.compile("\\p{M}+");
    private static final Pattern UTTERANCE=Pattern.compile("[\\u3400-\\u9fff]{1,36}|[0-9]{1,3}");

    public static final class Target {
        private final String word, cue, pinyin, atonal;
        private final Set<String> spoken;
        private Target(String word,String cue,String pinyin,Set<String> spoken) {
            this.word=word;
            this.cue=cue;
            this.pinyin=pinyin;
            this.atonal=atonal(pinyin);
            this.spoken=Collections.unmodifiableSet(spoken);
        }
        public String word(){return word;}
        public String cueId(){return cue;}
    }

    /** Immutable; may be shared between the capture and UI threads. */
    public static final class Catalog {
        private final Map<String,Target> targets;
        private final Map<String,List<Target>> heardForms;
        private Catalog(Map<String,Target> targets,Map<String,List<Target>> heardForms) {
            this.targets=targets;
            this.heardForms=heardForms;
        }

        /** Consumes/closes the resource, rejecting malformed or incomplete catalogs. */
        public static Catalog load(InputStream input) throws IOException {
            if(input==null)throw new IOException("missing reading catalog");
            Map<String,Target> targets=new HashMap<>();
            Map<String,List<Target>> heard=new HashMap<>();
            try(BufferedReader reader=new BufferedReader(new InputStreamReader(input,StandardCharsets.UTF_8))) {
                int rows=0;
                for(String row;(row=reader.readLine())!=null;) {
                    if(row.length()>MAX_ROW||++rows>MAX_ROWS)throw new IOException("reading catalog too large");
                    if(row.isEmpty()||row.charAt(0)=='#')continue;
                    String[] cells=row.split("\t",-1);
                    if(cells.length!=5||!IDS.matcher(cells[0]).matches()||cells[1].length()>80||!CUE.matcher(cells[1]).matches()||
                       !WORD.matcher(cells[2]).matches()||!PINYIN.matcher(cells[3]).matches()||
                       cells[3].split(" ").length!=cells[2].length())throw new IOException("invalid reading catalog row "+rows);
                    String cue=cells[1], word=cells[2], pinyin=cells[3];
                    Set<String> lessonIds=new HashSet<>();
                    for(String id:cells[0].split(","))if(!lessonIds.add(id))
                        throw new IOException("duplicate lesson ID at row "+rows);
                    // The cue binds the intended pronunciation. An ASR transcript cannot
                    // resolve conflicting readings of the same form; verdict retries those.
                    Set<String> spellings=new HashSet<>();
                    spellings.add(word);
                    if(!cells[4].isEmpty()) {
                        for(String form:cells[4].split("\\|",-1)) {
                            if(!((WORD.matcher(form).matches()&&form.length()==word.length())||NUM.matcher(form).matches())
                               ||!spellings.add(form))throw new IOException("invalid approved transcription at row "+rows);
                        }
                    }
                    Target target=new Target(word,cue,pinyin,spellings);
                    if(targets.put(key(word,cue),target)!=null)throw new IOException("duplicate reading prompt");
                    for(String form:spellings) {
                        List<Target> entries=heard.get(form);
                        if(entries==null) { entries=new ArrayList<>();heard.put(form,entries); }
                        entries.add(target);
                    }
                }
            }
            if(targets.isEmpty())throw new IOException("empty reading catalog");
            return new Catalog(targets,heard);
        }

        /** Both fields are required; mismatching words/cues cannot arm the mic. */
        public Target find(String displayedWord,String cueId) {
            if(displayedWord==null||cueId==null||displayedWord.length()>12||cueId.length()>80)return null;
            return targets.get(key(displayedWord,cueId));
        }

        public int size(){return targets.size();}

        /** Extend an APK catalog without mutating it or allowing downloaded cues to replace it. */
        public Catalog plusPack(Catalog pack, String packId, Set<String> audioCues) throws IOException {
            if (pack==null || audioCues==null || packId==null || !CUE.matcher(packId).matches()
                    || targets.size()+pack.targets.size()>MAX_ROWS)
                throw new IOException("invalid pack reading catalog");
            String prefix="pack-"+packId+"-";
            Set<String> currentCues=new HashSet<>(), addedCues=new HashSet<>();
            for (Target item : targets.values()) currentCues.add(item.cue);
            Map<String,Target> combined=new HashMap<>(targets);
            Map<String,List<Target>> heard=new HashMap<>();
            for (Map.Entry<String,List<Target>> row : heardForms.entrySet())
                heard.put(row.getKey(),new ArrayList<>(row.getValue()));
            for (Target item : pack.targets.values()) {
                if (!item.cue.startsWith(prefix) || item.cue.length()>60 || currentCues.contains(item.cue)
                        || !addedCues.add(item.cue) || !audioCues.contains(item.cue)
                        || combined.put(key(item.word,item.cue),item)!=null)
                    throw new IOException("pack reading cue mismatch");
                for (String form : item.spoken) {
                    List<Target> entries=heard.get(form);
                    if(entries==null) { entries=new ArrayList<>();heard.put(form,entries); }
                    entries.add(item);
                }
            }
            if (!addedCues.equals(audioCues)) throw new IOException("unused pack reading cue");
            return new Catalog(combined,heard);
        }

        public Result verdict(Target target,String heard,int captureSamples,boolean speech,boolean echo) {
            // Reject forged/unbound targets (including objects loaded from another catalog).
            if(target==null||find(target.word,target.cue)!=target)return Result.UNAVAILABLE;
            if(!speech||echo||captureSamples<RATE/5||captureSamples>MAX||heard==null||heard.length()>MAX_HEARD)
                return Result.RETRY;
            String cleaned=clean(heard);
            if(!UTTERANCE.matcher(cleaned).matches())return Result.RETRY;
            if(confirmed(target,cleaned))return Result.MATCH;
            // Accept repeating the *entire* prompt twice or thrice (not a fragment or context
            // sentence). Decimal strings are never split into a repetition: 11 != 一一.
            if(!NUM.matcher(cleaned).matches()) {
                int width=target.word.length();
                if((cleaned.length()==2*width||cleaned.length()==3*width)&&allRepetitions(target,cleaned,width))return Result.MATCH;
            }
            List<Target> alternatives=heardForms.get(cleaned);
            if(alternatives==null)return Result.RETRY;
            String pronunciation=null;
            for(Target other:alternatives) {
                if(pronunciation!=null&&!pronunciation.equals(other.pinyin))return Result.RETRY;
                pronunciation=other.pinyin;
                // Same segmental sounds with another nominal tone are not strong evidence
                // of a different utterance; nor is a longer/shorter version of this same word.
                if (target.atonal.equals(other.atonal)
                        || target.word.contains(other.word) || other.word.contains(target.word)
                        || (" " + target.atonal + " ").contains(" " + other.atonal + " ")
                        || (" " + other.atonal + " ").contains(" " + target.atonal + " "))
                    return Result.RETRY;
            }
            return Result.DIFFERENT;
        }

        private boolean allRepetitions(Target target,String text,int width) {
            for(int i=0;i<text.length();i+=width)if(!confirmed(target,text.substring(i,i+width)))return false;
            return true;
        }

        private boolean confirmed(Target target,String form) {
            if(!target.spoken.contains(form))return false;
            List<Target> alternatives=heardForms.get(form);
            if(alternatives==null)return false;
            for(Target other:alternatives)if(!other.pinyin.equals(target.pinyin))return false;
            return true;
        }
    }

    private static String key(String word,String cue){return word+"\t"+cue;}
    private static String atonal(String pinyin) {
        // Preserve the rounded vowel as distinct from u even after removing tone marks.
        String umlaut=pinyin.replace('ü','v').replace('ǖ','v').replace('ǘ','v').replace('ǚ','v').replace('ǜ','v');
        return MARKS.matcher(Normalizer.normalize(umlaut,Normalizer.Form.NFD)).replaceAll("");
    }
    private static String clean(String heard) {
        String s=Normalizer.normalize(heard,Normalizer.Form.NFKC);
        // Keep internal spacing when digits are involved: decimal runs are not repetitions.
        if(!ASCII_DIGIT.matcher(s).find())s=SPACES.matcher(s).replaceAll("");
        else s=s.trim();
        return TERMINAL.matcher(s).replaceAll("");
    }
}
