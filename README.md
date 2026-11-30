# 字趣港湾

离线安卓横屏识字游戏。当前预览可玩「目」「耳」「下」「手」「鸟」「日」「大」「花」「气」，每字走过 **学 → 认 → 读 → 练 → 写 → 通关**。

## 安装与玩法

在 [Release](https://github.com/crazytaoz/word-harbor-android/releases) 下载预览 APK，适用于 Android 7.0 及以上，使用系统 WebView 绘制。安卓可能要求为下载文件的浏览器开启「安装未知应用」权限。应用为横屏体验，不需要联网、登录或麦克风权限。升级建议覆盖安装，不要先卸载。地图的推荐按钮和高亮字卡会从未完成的字上次到达的阶段继续。

- 学：对照左侧通缉照，点街上紫色墨镜、黄色独眼、红色耳机的角色。答对飞行舱抓人，自动换照片。
- 认：逐张出现「目」「目光」「眉目」和例句，点画面上的卡片可再听。
- 读：每张词卡先自动播完范读，再点翼形麦克风跟读。黄色环走完表示练习时间结束，不代表发音正确。此模式不使用麦克风，不录音、不打分。
- 练：按原录像四组选项答题，乘客逐个登船；答完开船进入描红。
- 写：按五笔在田字格描金色笔迹，完成后自动出通关画面并保存进度。

「耳」依次玩听唱片、学耳朵和悦耳、跟读、机器人玩具机和六笔描红。「下」先帮两只小虫沿藤下来，再看松鼠学「下面」「下去」，跟读「下」「下面」「下来」，用果汁机做四道题，最后写三笔。「手」包括手势节奏、学手字和洗手、机器人跟读、果汁机四题和四笔描红。「鸟」先帮啄木鸟找到五只虫，接着看小鸟破壳、跟三只鹦鹉读词、给火车接四节车厢，最后用金色笔迹描五笔。「日」点绿钮追太阳，拨云看日出、开生日礼盒，和太阳一起跟读，接果汁答四题，再描紫色四笔。「大」接字球让大力士长大救伙伴，再看机械爪送棉团让玩偶长大，给四位乘客答题登船，最后用浅绿色描三笔。「花」在温室浇水、点开花苞，再认花生和花环、跟读看三盆花轮流绽放，答题后描七笔。「气」帮两辆汽修车依次打圆后胎和前胎，给热气球打气，跟读时把城堡鼓起来，再用青蓝色描四笔。地图按集数翻页，字卡显示已学、学习中、未学或未开放，小狗走到推荐继续的字；覆盖安装保留旧进度，每字单独记录。

[「目」分镜](docs/reference-ep14.md) · [「耳」分镜](docs/reference-ep15.md) · [「下」分镜](docs/reference-ep16.md) · [「手」分镜](docs/reference-ep17.md) · [「鸟」分镜](docs/reference-ep18.md) · [「日」分镜](docs/reference-ep19.md) · [「大」分镜](docs/reference-ep20.md) · [「花」分镜](docs/reference-ep21.md) · [「气」分镜](docs/reference-ep22.md) · [课程进度](docs/curriculum-status.md)。人物和场景为分层二维重绘，不是原游戏的 3D 素材或逐像素复制。没有提取、打包参考录像或公开角色素材包。

普通话旁白和字词共 73 段，在开发电脑用 [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) 官方 Serena 音色预生成，分别设定讲解、鼓励、庆祝等语气，成品随 APK 打包。单字范读带停顿并读两遍。App 不加载声学模型、不发起语音请求。本版没有使用或复刻豆包音色。

## 构建

安装 JDK 17 或 21、Android SDK Platform 35、Build-tools 35.0.0，以及 Bash 和 zip。运行：

```bash
export ANDROID_SDK_ROOT=/你的/Android/sdk
./scripts/build-apk.sh
```

如果只有 JRE，可用 Eclipse ECJ 3.38.0，设置 `ECJ_JAR` 为其 JAR 路径。脚本会在忽略目录创建测试签名文件并将预览 APK 放在 `out/`。不同签名不能相互覆盖安装，不要把自己的密钥提交到 Git。

合成语音已随源码提供，不需要模型即可构建。只有重生成配音时才需准备 [Qwen3-TTS-12Hz-1.7B-CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) 的本地模型目录（此次固定修订 `0c0e3051f131929182e2c023b9537f8b1c68adfe`），FFmpeg 和 `qwen-tts==0.1.1` 的 CPU 环境。运行 `python scripts/render-voice-qwen.py --model-dir /你的/模型目录` 可本地生成基础语音；「日」「大」「花」的音轨分别用 `--lesson sun`、`--lesson big`、`--lesson flower`。源模型和任何第三方试听文件都未随 APK 发布。

## 验证范围

v0.6.0 签名 APK 在 Android 9 模拟器（WebView 66）断网覆盖安装，实点打开「手」及开始节奏挑战。Chromium 触屏自动化覆盖四字完整流程，「手」包括命中、错按、重复按、暂停、全段离线范读、四道题和四笔描红。校验签名及 46 项本地资源。Android 10 真机尚未验证本版；模拟器验收以开场触屏短测为限。v0.6.1 修正返回前台时继续节奏和继续认字按钮重叠。

要复测 APK 本身而不是桌面浏览器，请先启动一个专用于测试的安卓模拟器，再用 ADB 安装并验证。脚本会断开模拟器的移动数据、Wi-Fi，并清除这个应用的进度；不会运行在真机上。

```bash
./tests/build-android-gesture.sh
ANDROID_SERIAL=emulator-5554 python3 tests/android-offline.py \
  out/WordHarbor-0.11.0-preview.apk /tmp/wordharbor-emulator-shots
```
