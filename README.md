# 字趣港湾 · 目

离线安卓横屏识字游戏。本体验关教「目」，从左侧通缉照找人开始，走过 **学 → 认 → 读 → 练 → 写 → 通关**。

## 安装与玩法

在 [Release](https://github.com/crazytaoz/word-harbor-android/releases) 下载预览 APK，适用于 Android 7.0 及以上，使用系统 WebView 绘制。安卓可能要求为下载文件的浏览器开启「安装未知应用」权限。应用为横屏体验，不需要联网、登录或麦克风权限。升级后如果仍停在旧进度，可以直接点地图上的金色「目」，会从抓人段重玩。

- 学：对照左侧通缉照，点街上紫色墨镜、黄色独眼、红色耳机的角色。答对飞行舱抓人，自动换照片。
- 认：逐张出现「目」「目光」「眉目」和例句，点画面上的卡片可再听。
- 读：点翼形麦克风听示范，自己读一遍。应用不使用麦克风，不录音、不打分。
- 练：按原录像四组选项答题，乘客逐个登船；答完开船进入描红。
- 写：按五笔在田字格描金色笔迹，完成后自动出通关画面并保存进度。

[查看逐段核对记录](docs/reference-ep14.md)。人物和场景为分层二维重绘，不是原游戏的 3D 素材或逐像素复制。没有提取、打包参考录像或公开角色素材包。

普通话旁白和字词共 16 段，在开发电脑用 [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) 官方 Serena 音色预生成，分别设定讲解、鼓励、庆祝等语气，成品随 APK 打包。单字「目」带停顿并读两遍。App 不加载声学模型、不发起语音请求。本版没有使用或复刻豆包音色。

## 构建

安装 JDK 17 或 21、Android SDK Platform 35、Build-tools 35.0.0，以及 Bash 和 zip。运行：

```bash
export ANDROID_SDK_ROOT=/你的/Android/sdk
./scripts/build-apk.sh
```

如果只有 JRE，可用 Eclipse ECJ 3.38.0，设置 `ECJ_JAR` 为其 JAR 路径。脚本会在忽略目录创建测试签名文件并将预览 APK 放在 `out/`。不同签名不能相互覆盖安装，不要把自己的密钥提交到 Git。

合成语音已随源码提供，不需要模型即可构建。只有重生成配音时才需准备 [Qwen3-TTS-12Hz-1.7B-CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) 的本地模型目录（此次固定修订 `0c0e3051f131929182e2c023b9537f8b1c68adfe`），FFmpeg 和 `qwen-tts==0.1.1` 的 CPU 环境。运行 `python scripts/render-voice-qwen.py --model-dir /你的/模型目录` 可本地生成。源模型和任何第三方试听文件都未随 APK 发布。

## 验证范围

Chromium 自动化覆盖全关、离线音频播放事件、新角色和道具、四次登船、手势演示、错题重试、逆向/断笔/偏离拒绝、五笔完成、重开和横屏尺寸适配。APK 已完成构建、签名和资源一致性检查。v0.2.0 在 Android 9（WebView 66）模拟器断网安装启动，截图核对了新版地图、角色和关卡入口；完整五阶段由前述 Chromium 自动化验证。v0.1.1 已确认能够在 Android 9 模拟器断网启动，也由使用 Android 10 的测试者确认能在真机打开并跑通；这不等同于本版的真机测试。

要复测 APK 本身而不是桌面浏览器，请先启动一个专用于测试的安卓模拟器，再用 ADB 安装并验证。脚本会断开模拟器的移动数据、Wi-Fi，并清除这个应用的进度；不会运行在真机上。

```bash
./tests/build-android-gesture.sh
ANDROID_SERIAL=emulator-5554 python3 tests/android-offline.py \
  out/WordHarbor-0.3.0-preview.apk /tmp/wordharbor-emulator-shots
```
