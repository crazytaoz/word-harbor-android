# 混合更新：课程地图接入开发阶段

目前仅在私有开发分支，不是已发布 APK 的能力。用户无需 GitHub 密钥或登录；服务端签名和 Android 安装包签名独立。课程运行不联网，下载由 App 原生代码在地图上主动触发。

- 无内置 `course-pack-public.der` 时，App 不安装课程更新入口，也不读取或挂载资源包。有效发行公钥须是受信任的 RSA 2048 位或以上的 DER SubjectPublicKeyInfo，私钥不能放进 APK、课包、源码或公开仓库。
- 原生只从固定 GitHub 地址下载并按签名回执、长度、摘要与路径白名单校验。ZIP 只允许 `lesson.json`、课程 PNG/MP3 和有界 PCM 回声。签名回执、完整 PNG 压缩数据及校验、MP3 帧结构、回声长度和 JSON、内置模板、稳定 ID、地图顺序及拼音都先验，再原子激活。拒绝不兼容、旧版本、重复键、中断及移除已经安装的数据。可把旧资源课纳入后续 APK，但必须为同一位置、同一稳定 ID 和同一个字。
- `lesson.json` 采用 UTF-8 的紧凑规范 JSON，所有对象键排序，不加换行，不将汉字或斜杠多余转义；格式 `{"lessons":[…],"schema":1}`。当前每包最多 16 节数据课。图片卡模板 `picture-word-v1` 走共同的学、认、读、听音选字及描红；未知玩法不入任何现有 APK。测试「工、厂」是技术夹具，不是视频原版课程，也不计课程主线进度。
- 地图与测验仍用原先路由；资源课按稳定 ID 附加，不改变课程存档键和 WebView origin。App 使用受限只读桥传递本地 PNG 或 MPEG 音频，拒绝链接、HTML、SVG、JavaScript、用户录音和任何其他文件，WebView 继续 `connect-src 'none'`。读卡范音、词表和 PCM 绑定同一快照；切换停当前录音，避免新旧资源混用。没听清、静音或跳过都不会给通过结论。
- 当前验证：JVM 真实 RSA 签名、两版事务、直接跳版、碰撞和坏媒体拒绝；有声离线浏览器验证了课程实际进入主地图、跟读桥、选字和描红，以及旧课程进度与第二包保留（浏览器测试用假原生桥）。Android 10 验收需用测试公钥构建隔离安装包，将两份真正签名的技术夹具装入私有路径、断网冷启动并打开课。原生测试源码见 `tests/android10-pack-smoke`。此测试不代替真实 GitHub 下载、签名发布、在线资源升级和实体设备验收。

测试资料：`python3 tests/android10-pack-smoke/make-fixtures.py .local/pack-fixtures build/runtime-assets`。只将测试 `course-pack-public.der` 加进隔离调试 APK 的资源目录，**不要**复制 `synthetic-only-private.pem`。两份 ZIP 和签名指针可以在测试模拟器内预装到调试 App 私有 `no_backup/course-v1`，先装第一份断网启动并用测试代码写入测试进度，再替换为第二份后冷启。这个方法验证真实原生挂载和播放，但不走网络下载或真实课程发行，配音/美术仅为技术夹具，不对应关卡正式内容。

## 资源发布工具（不写入 GitHub）

编译 `ContentPackArchive, ContentPackDownload, ContentPackStore, ContentPackCurriculum, ContentPackMedia, UpdateChannel, ReadingTargets` 与 `tests/ContentPackReleaseVerifier.java`，JVM 上用 org.json 实现。随后运行 `scripts/build-course-pack.py --help`，提供该验证器的 classpath、同一个固定发布公钥的 DER、受控签名密钥、原版素材/关卡 JSON 的专用目录和全新输出目录。它只准备 ZIP 和签名回执，Android 原有校验不过就不留可发布输出；从第二版开始必须提供已发布的前一版签名回执和 ZIP 做累计检查。按输出所示 Release 标签先发布 ZIP、确认匿名下载和摘要完全匹配，再更新固定仓库中的 `updates/content-v1.txt`，不要倒过来。不要把本机的私钥、调试 CA、测试 APK 或技术夹具放到 Release。

Android 回环 HTTPS 测试使用 `tests/android10-pack-smoke/https/`，与生产源代码及签名隔离。构建仅供测试的独立包，使用 ADB reverse 映射 Android 的 localhost 到云电脑的 loopback HTTPS 测试端，信任独立临时 CA，并只在该临时编译树替换课程的地址常量。测试通过正常原生「下载」对话框操作：新装首次下载、有效回执配损坏 ZIP、第二版累计、低版本无更新，以及清空**专用测试包**后跳过第一版。该测试不会访问或替换正式 GitHub 清单。

正式大版本须显式传入 `WORDHARBOR_COURSE_PUBLIC_DER` 与 `WORDHARBOR_EXPECT_COURSE_PUBLISHER_SHA256`（公钥 DER 的 SHA-256），避免将测试公钥带入正式构建。它们和 Android 签名证书校验 `WORDHARBOR_EXPECT_SIGNER_SHA256` 是两项互不替代的检查；只上传公钥，课程签名私钥不在 APK 内。尚未恢复正式签名时，不应把其他签名的 APK 描述为可覆盖更新。
