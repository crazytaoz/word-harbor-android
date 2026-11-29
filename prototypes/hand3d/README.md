# 「手」离线 3D 节奏试作

此目录是单独的可玩原型，不是完整「手」字关卡，也不改变主应用内容、包名、存档或发布签名。保留视频里能确认的交互：图案向左移动，在圆圈处点下面相同图案，角色做手势。18 秒节拍谱和声音为这次测试原创，不从视频提取，不是原曲、原模型或正式关卡的判定参数。

- Three.js 在本机绘制角色和场景。身体、头、上臂、前臂和手指有各自动画节点；拳头、剪刀手、手掌动作不同。节点、材质、光照、舞台和移动令牌均在本地生成，不加载 CDN 资源。
- 四个按键是可读的触屏按钮，同一时间轴负责图案位置、判定及歌曲播放。退到后台暂停，返回后可继续；旧版 Android WebView、无可用 WebGL 或图形上下文丢失时用 SVG，保留当前进度。
- 限制内部渲染分辨率，使用简单光照和轻量模型，并按约 30 FPS 的目标限制每秒绘制次数。不是实际设备帧率承诺。Android 9 原装 WebView 66 在软件模拟器里曾报告支持 WebGL 却没有绘出角色，因此旧版 Android WebView 使用兼容模式。必须分别看 Android 模拟器上的可玩性和 Android 10 真机帧率后，再决定要不要把完整课程改成 3D。

## 构建

取官方 npm 的 `three@0.160.1` 发行包（首次放入本地缓存；应用运行不联网），交给校验 SHA-512 的构建脚本：

```bash
npm pack three@0.160.1 --ignore-scripts
WORDHARBOR_KEEP_STAGED="$PWD/.local/hand3d-staged" \
  bash scripts/build-hand3d-prototype.sh three-0.160.1.tgz
```

输出 `out/WordHarbor-Hand-3D-Prototype.apk`，独立应用 ID `studio.wordharbor.hand3d`，没有应用权限。Three.js 为 MIT，上游 LICENSE 随 APK 一并打包。仅试作锁定旧版是为了测试至 WebGL 1 的兼容性，不建议把弃用构建当成长期升级路线。

浏览器触屏断网验收：`node tests/hand3d-prototype.e2e.cjs`（按项目测试法指定 Chromium / Playwright）。随后在断网模拟器安装同一 APK，实测入场、手势触控和完成结果，有条件再在 Android 10 实机测帧率。

设备记录：断网时用 `adb shell dumpsys webviewupdate` 确认实际提供程序，`adb logcat -d -s WordHarbor` 可区分 3D 首帧读回、旧版替代、创建失败、空画面和上下文丢失。日志只记录模式和击中的按键/分数，局限于独立试作包，本地不上传。一次从点开始到分数变化、手势可见的试玩，比只看「3D」标签更有说服力；读回成功并不保证屏幕合成可见。Android 版本不等于 WebView 版本。
