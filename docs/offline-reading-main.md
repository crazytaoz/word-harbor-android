# 主线离线判读

当前主线默认打包**暂缓判音**，保留「开启判音」入口并提示课程做满 100 个字后统一补上。暂不收音或判断读音；普通范读、关卡和签名课程包照旧。默认构建不需要离线识别依赖，也不打包模型、原生识别库、回声参考或麦克风权限。

## 已保存的完整判读模式（非当前主线）

从地图或「读」阶段点「家长：开启判读」，请家长确认，并允许 Android 的麦克风权限。默认关闭，可从地图进入设置关闭。不授权时仍可听原来的范读和跟读练习。

每张卡先自动播完整范读，结束后才会启动录音。黄色环从实际开始录音时计时，最长 4 秒；点取消、离开、切后台时停止。录音与识别只在设备内存内处理，不落盘、不上传。听不清会提示重试，明显不同会提示再听；选择「跳过判读」也可玩下去，不表示读对。该模式只粗略比对读音，不区分同音字，不对声调、咬字或年龄做评分。

全局引擎沿用单独试用版已经使用的本机 Sherpa-ONNX 1.12.34 ASR-only / ONNX Runtime 1.23.2 / Mandarin Zipformer INT8。由课程数据生成目标词表，并使用带版本的常见转写与同音规则。触点、上下文词语、音轨和可观察回声保护不是儿童口音测试或精度保证。

## 完整模式的独立重建和检查

需要 Android SDK 35、构建工具 35.0.0、Java 17/21、Node.js、Python 3.11+、FFmpeg、zip、unzip 和 curl。

```sh
export ANDROID_SDK_ROOT=/path/to/sdk
export WORDHARBOR_APK_PATH=out/WordHarbor-check.apk
bash scripts/prepare-reading-runtime.sh
node scripts/sync-reading-targets.cjs --check
WORDHARBOR_ENABLE_PRONUNCIATION=1 bash scripts/build-apk.sh
python3 tests/check-main-reading-apk.py "$WORDHARBOR_APK_PATH"
```

准备依赖仅在构建电脑上联网。脚本可用本地缓存，验证固定 SHA-256，提取用户已经试用过的公开版依赖，包含原模型、原生库和原 NOTICE，不提取试用 App 的代码、界面、签名或录音。官方 Kotlin / Sherpa Java API 单独验证。完整判读本身无需网络；`RECORD_AUDIO` 仅用于完整模式的家长授权录音，更新功能使用自身的权限。APK 同时包含 ARM64 与 x86_64；仅 32 位的设备不支持这个 APK。安装签名保持不变，可升级主线原版。

暂缓期间只按普通课程制作字词和范读，不把生成判音目标词表或录音测试作为新增字的验收条件。恢复完整模式时，再补齐目标词表并运行 `node scripts/sync-reading-targets.cjs`。完整模式打包时可基于合成范读音轨生成离线回放保护参考，不上传任何学员音频。
