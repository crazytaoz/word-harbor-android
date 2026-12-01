# 「手」离线 3D 节奏试作

独立体验，不是完整「手」字关卡，不改变主应用内容、包名、存档或发布签名。图案滑到圆圈时点对应按钮，角色做手势；18 秒节拍谱和声音为这次测试原创，不是原曲、原模型或正式关卡判定参数。

- 应用和 Third-party JS 都编译到 Chromium 78 语法目标。API 另行探测，不靠伪造 UA 或盲目补齐旧版本接口。
- 优先尝试精确 Three.js **0.150.0** / WebGL 2，再尝试 r150 的 WebGL 1。Chromium 78 SwiftShader 确实可创建 WebGL 1 上下文，但 r150.0 的公用着色器含 WebGL 1 不支持的 `textureLod` 和 `textureSize`，实测链接失败。发生渲染类失败时，从 APK 内加载校验过的 Three.js **0.128.0** 再试真实 WebGL 1。两个 Three.js 版本均未改动上游代码，仅重编译语法并压缩。
- 模式按真正绘制结果判定：先检查上下文和 GPU 能力、链接着色器、渲染调用和多区有色像素读回。首帧失败或运行中上下文丢失时保留节拍及分数，改用本地 SVG。读回成功不等于真机屏幕可见，仍需检查实际屏幕截图、手势变化、原装 WebView 提供程序及帧时。
- 图形缓冲区最大 768×432，用正交相机、简单几何、轻量灯光、无后处理和约 30 FPS 目标。记录本地实际绘制次数和帧时，不是帧率承诺。
- Android 使用独立 Activity 和 AndroidX WebViewAssetLoader 1.4.0，唯一同源入口为 `https://appassets.androidplatform.net/assets/index.html`。只能读取白名单上的 APK 资源，不使用网络、不请求 Android 权限，没有 JS 原生桥接。

## 本地构建

放入本地缓存，构建阶段不联网。取自官方 npm 和 Google Maven，SHA-512／SHA-256 固定在脚本中：

- [three-0.150.0.tgz](https://registry.npmjs.org/three/-/three-0.150.0.tgz)
- [three-0.128.0.tgz](https://registry.npmjs.org/three/-/three-0.128.0.tgz)
- [webkit-1.4.0.aar](https://dl.google.com/dl/android/maven2/androidx/webkit/webkit/1.4.0/webkit-1.4.0.aar)
- [annotation-1.1.0.jar](https://dl.google.com/dl/android/maven2/androidx/annotation/annotation/1.1.0/annotation-1.1.0.jar)

```bash
export ESBUILD_BIN=/path/to/esbuild-0.25.4
export ANDROID_SDK_ROOT=/path/to/android-sdk   # platform / tools 35; JDK 或 ECJ
scripts/stage-hand3d-prototype.sh /cache/three-0.150.0.tgz .local/staged-r150
WORDHARBOR_KEEP_STAGED="$PWD/.local/staged-from-apk-r150" \
  scripts/build-hand3d-prototype.sh /cache/three-0.150.0.tgz /cache
```

主要 APK 为 `out/WordHarbor-Hand-3D-Prototype-r150.apk`，包名 `studio.wordharbor.hand3d`，内含 r128 回退。若改传 r128 发行包，则生成可并存的纯 r128 比较 APK `studio.wordharbor.hand3d.compat`。两者只使用工作树内的独立试作签名，不使用主应用签名。若旧试作曾使用不同签名，Android 不允许覆盖其同包名；只卸载旧「手 3D 试作」，不要卸载主游戏。Three.js MIT、AndroidX Apache 2.0 许可随包附带。

## 验证

现代有头或 SwiftShader browser smoke 用 Playwright：

```bash
CHROMIUM_BIN=/path/to/modern/chromium HAND3D_STAGED=.local/staged-r150 \
  node tests/hand3d-prototype.e2e.cjs
```

现代或旧版真实 Chromium 图形验收用 `tests/hand3d-graphics-probe.cjs`。对照相同 DOM 中隐藏 canvas 前后的截图，确认屏幕中角色区显示多种 3D 颜色。不模拟 3D；测试上下文丢失调用真实 `WEBGL_lose_context`。旧版采用 Google Chromium 快照 [commit position 693954](https://storage.googleapis.com/chromium-browser-snapshots/Linux_x64/693954/chrome-linux.zip)，实测二进制为 **78.0.3904.0**，SHA-256：
`aa6d82e5386e3a3a59d9e2d0c8a6306efb4fbcc133340f6c2b3b2e733e53320d`。
旧浏览器只运行本地测试、临时文件和离线拦截，不打开任何网络网页。

```bash
CHROMIUM_BIN=/path/to/chromium78 LEGACY_CHROMIUM=1 \
  node tests/hand3d-graphics-probe.cjs
CHROMIUM_BIN=/path/to/chromium78 LEGACY_CHROMIUM=1 \
  HAND3D_GL=webgl1 HAND3D_REVISION=128 node tests/hand3d-graphics-probe.cjs
CHROMIUM_BIN=/path/to/chromium78 LEGACY_CHROMIUM=1 \
  HAND3D_GL=disabled node tests/hand3d-graphics-probe.cjs
```

默认测试要求 Chromium 自身沙箱能启动。隔离云主机的旧 GPU 沙箱不兼容时，可在只允许本包可信资源、无网络浏览的测试进程设置 `CHROMIUM_ALLOW_NO_SANDBOX=1`，不能将此当作用户设备配置。

Android 核验：在已断网设备安装独立签名 APK，从启动器打开，实际按到手掌并在截图中看到动作及分数。用 `adb shell dumpsys webviewupdate` 确认实际版本，`adb logcat -d -s WordHarbor3D` 看是否硬件加速、尝试的 Three.js 版本／WebGL 上下文／着色器／首帧和手势命中。测回退时，`adb shell am start -S -n studio.wordharbor.hand3d/.PilotActivity --es renderer webgl1` 只强制尝试 WebGL 1，不改变系统设置。Android 版本不等于 WebView 版本；桌面 Chromium 成功不等于 Android WebView 或真机成功。

### 已启动的离线 Android 测试机

不启动、重启或改联网设置；脚本仅安装、测试手 3D 独立包。

```bash
ADB=/path/to/adb tests/hand3d-native-smoke.sh emulator-5556 auto .local/qa/android-auto
ADB=/path/to/adb tests/hand3d-native-smoke.sh emulator-5556 webgl1 .local/qa/android-webgl1
```

输出本地及设备已安装 APK 的 SHA-256、设备 API 和实际 WebView 提供程序、Activity 启动／硬件加速日志、本机屏幕截图、开始后的触屏前后截图及击中分数。若启动正常但没踩中，可用 `PILOT_BEAT_DELAY=1.8` 等微调切实捕捉到命中，不改代码或评分窗口。查看了角色轮廓及动作前，不能把 PNG 像素变化或标签单独当作 Android 真机 3D 结论。
