# 字趣港湾 · 目

离线安卓横屏识字游戏。本体验关教「目」，从眼睛的故事开始，走过 **学 → 认 → 读 → 练 → 写 → 通关**。

## 安装与玩法

在 [Release](https://github.com/crazytaoz/word-harbor-android/releases) 下载预览 APK，适用于 Android 7.0 及以上，使用系统 WebView 绘制。安卓可能要求为下载文件的浏览器开启「安装未知应用」权限。应用为横屏体验，不需要联网、登录或麦克风权限。

- 学：三幕小故事，从眼睛的轮廓学到「目」。
- 认：点「目」「目光」「眉目」卡片，听读音，看释义。
- 读：可反复播放普通话合成示范；不录音、不做语音评分。
- 练：一个听音选字、两个补字题。答错可以重试，答对帮伙伴登船。
- 写：跟着亮点按五笔书写。支持看单笔示范；沿途描过会留下金色笔迹。完成后放彩纸并保存闯关状态。

角色外观和演出按关卡录像重新绘制为可动画的 SVG；没有提取视频帧，也不另行分发原始角色素材或原模型。包含蓝狗和羊驼阶梯地图、街道五位伙伴、认字目光、跟读红心、登船及描红手势。图像使用重新绘制的二维分层实现，不等同于原版三维模型。

普通话示范和旁白用 [Kokoro-82M-v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) 在开发电脑上预生成，12 段 MP3 已经随 APK 打包。应用内不加载声学模型、不请求语音 API，不使用豆包原声，也不录音。

## 构建

安装 JDK 17 或 21、Android SDK Platform 35、Build-tools 35.0.0，以及 Bash 和 zip。运行：

```bash
export ANDROID_SDK_ROOT=/你的/Android/sdk
./scripts/build-apk.sh
```

如果只有 JRE，可用 Eclipse ECJ 3.38.0，设置 `ECJ_JAR` 为其 JAR 路径。脚本会在忽略目录创建测试签名文件并将预览 APK 放在 `out/`。不同签名不能相互覆盖安装，不要把自己的密钥提交到 Git。

合成语音已随源码提供，不需要模型即可构建。只有需要修改配音时才需要准备官方 Kokoro 中文模型（固定修订 `01e7505bd6a7a2ac4975463114c3a7650a9f7218`）、FFmpeg 和 Python 的 CPU PyTorch 2.6、`kokoro==0.9.4`、`misaki[zh]==0.9.4`、SoundFile。模型目录应包含 `config.json`、`kokoro-v1_1-zh.pth` 和 `voices/zf_001.pt`。运行 `python scripts/render-voice-neural.py --model-dir /你的/模型目录` 即可本地重新生成。

## 验证范围

Chromium 自动化覆盖全关、离线音频播放事件、新角色和道具、三次登船、手势演示、错题重试、逆向/断笔/偏离拒绝、五笔完成、重开和横屏尺寸适配。APK 已完成构建、签名和资源一致性检查。v0.2.0 在 Android 9（WebView 66）模拟器断网安装启动，截图核对了新版地图、角色和关卡入口；完整五阶段由前述 Chromium 自动化验证。v0.1.1 已确认能够在 Android 9 模拟器断网启动，也由使用 Android 10 的测试者确认能在真机打开并跑通；这不等同于对 v0.2.0 的真机测试。

要复测 APK 本身而不是桌面浏览器，请先启动一个专用于测试的安卓模拟器，再用 ADB 安装并验证。脚本会断开模拟器的移动数据、Wi-Fi，并清除这个应用的进度；不会运行在真机上。

```bash
./tests/build-android-gesture.sh
ANDROID_SERIAL=emulator-5554 python3 tests/android-offline.py \
  out/WordHarbor-0.2.0-preview.apk /tmp/wordharbor-emulator-shots
```
