# 字趣港湾 · 目

原创安卓横屏识字游戏。首个体验关教「目」，从眼睛的故事开始，走过 **学 → 认 → 读 → 练 → 写 → 通关**。

| 字卡地图 | 港口挑战 | 五笔描红 |
|---|---|---|
| ![字卡地图，Android 9 模拟器实拍](docs/android9/01-map.png) | ![港口挑战](docs/screens/05-quiz.png) | ![五笔描红](docs/screens/06-write.png) |

## 安装与玩法

在 [Release](https://github.com/crazytaoz/word-harbor-android/releases) 下载预览 APK，适用于 Android 7.0 及以上，在 Android 9 模拟器自带的 WebView 66 下已验证离线启动。安卓可能要求为下载文件的浏览器开启「安装未知应用」权限。应用为横屏体验，不需要联网、登录或麦克风权限。

- 学：三幕小故事，从眼睛的轮廓学到「目」。
- 认：点「目」「目光」「眉目」卡片，听读音，看释义。
- 读：可反复播放普通话合成示范；不录音、不做语音评分。
- 练：一个听音选字、两个补字题。答错可以重试，答对帮伙伴登船。
- 写：跟着亮点按五笔书写。支持看单笔示范；沿途描过会留下金色笔迹。完成后放彩纸并保存闯关状态。

图形用原创 SVG 绘制，语音用本地 eSpeak NG 离线合成并随 APK 附带。使用公开示范作为玩法参考，没有打包参考视频、原角色、原配音或品牌素材。

## 构建

安装 JDK 17 或 21、Android SDK Platform 35、Build-tools 35.0.0，以及 Bash 和 zip。运行：

```bash
export ANDROID_SDK_ROOT=/你的/Android/sdk
./scripts/build-apk.sh
```

如果只有 JRE，可用 Eclipse ECJ 3.38.0，设置 `ECJ_JAR` 为其 JAR 路径。脚本会在忽略目录创建测试签名文件并将预览 APK 放在 `out/`。不同签名不能相互覆盖安装，不要把自己的密钥提交到 Git。

合成语音已随源码提供；只有需要更换台词时才需安装 eSpeak NG、FFmpeg，运行 `./scripts/render-voice.sh`。

## 验证范围

本地 Chromium 自动化走通完整游戏、离线音频播放、三轮题、错题重试、逆向/断笔/偏离拒绝、五笔完成、重开和横屏尺寸适配。APK 已完成构建、签名及资源检查。安卓模拟器验证：Android 9（API 28），系统自带 WebView 66。旧 APK 在启动脚本报错，无法显示地图；v0.1.1 在 Wi-Fi 和移动数据关闭且无活动默认网络时装包冷启动，正常显示地图。地图截图来自模拟器；表中的另外两张是浏览器预览。尚未在安卓真机验证。

要复测 APK 本身而不是桌面浏览器，请先启动一个专用于测试的安卓模拟器，再用 ADB 安装并验证。脚本会断开模拟器的移动数据、Wi-Fi，并清除这个应用的进度；不会运行在真机上。

```bash
./tests/build-android-gesture.sh
ANDROID_SERIAL=emulator-5554 python3 tests/android-offline.py \
  out/WordHarbor-0.1.1-preview.apk /tmp/wordharbor-emulator-shots
```
