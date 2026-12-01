# 离线跟读：目标词和保守判定

原有识音模型照旧。这一层不访问网络、不保存录音或转写；仅用于给录音流程返回一次跟读结果。它不是认字测验，不能保证评准声调或所有儿童口音。

- **听到目标**：需完整识别出词卡内容或审核过的同音转写。允许把整个词自然说两、三遍；不会把任意包含目标字的句子算作通过。单字「目／木」和「石／十」语音本来相同，不可据此区分字形。
- **再试一次**：听不清、沉默、识别只得到半个词、听到普通话同音节的其他声调或只得到未经审核的转写时不自动通过。范读回灌和录音时长门槛保持由采集端验证。
- **像是另一项**：仅当完整转写是目标词表中清楚不同的一项；不是对孩子能力的判断。允许重听和重试。

新增课程时在 `readWords`（未单列就使用该课的 `words`）填写实际词卡、逐字拼音、已审核本地范读音频 ID，并把音频及其文案放入现有音频表。运行：

```sh
node scripts/sync-reading-targets.cjs
node scripts/sync-reading-targets.cjs --check
```

生成器从课程实际使用的 JS 数据生成 `app/assets/reading-targets.tsv`，不得手写覆盖。若本地模型经常将某词识别为同一读音的另一种汉字写法，只在 `scripts/reading-aliases.tsv` 增加审核后的逐词别名。不要加近音猜测，也不要为了让分数更好看而给识别模型传正确答案。生成或修改后需跑纯 Java 单元测试和实际离线录音操作验证，分别说明覆盖范围：

```sh
mkdir -p out/reading-logic
javac -encoding UTF-8 -d out/reading-logic \
  app/java/studio/wordharbor/ReadingTargets.java tests/ReadingTargetsTest.java
java -cp out/reading-logic studio.wordharbor.ReadingTargetsTest app/assets/reading-targets.tsv
```
