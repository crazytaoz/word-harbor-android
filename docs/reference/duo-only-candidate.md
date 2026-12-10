# 第 64 课「多」本地发布候选（未发布）

父节点为已经验证的第 63 课「片」本地源 `a1325d51fd62fd6d2363a8be25ced7f54fa9451d`。片的代码、8 条配音及书写资源不改。正常完成或通过原设置手工标记片后可进入多；撤销手工片且没有真实记录会重新锁多。多真实流程保存独立 `wordharbor.lesson.64`，只在六笔后明确点奖励「回到地图」时保存。不把手工标记写成实答记录，也不增加星余额。「打」仅为灰色未开放节点，不引入打、测65或之后课程。

厨房只喂肉片；虾不加分、取消/未命中不写结果。参考 P8 稳定可见两个独立示例各约 49–50 秒，也有不同肉片数，不是固定数达标或必须玩两轮。此实现沿用此前验证的本地 48 秒前台模型（不是声称逐帧复制）。待播放可点击「开始／跳过」，静音/真错误立刻开局；重听和前台恢复不会延长或重置游戏。保留 `0fef7db` 原生验收中实际 `.play()` 前就绪意图锚、trusted canplay/playing/ended 和独立超时，不让其它通用播放上限抢占首次厨房等待。原型 B 在独立旧 Android 10 WebView 上曾验证实际意图/调用相差 16.1ms、同对象 canplay 约 +3.742s、playing 约 +3.766s、真 playing→ended 6.808s。这是先前原型结果，不是本候选安装验收。

| Cue | 只在以下状态触发 |
| --- | --- |
| duo-kitchen-guide | 厨房入口可见，声音和倒计时分开。 |
| duo-plate-guide | 认关白盘首次实际可点。「点一下白盘，看看盘里有什么。」后续两次以手指与亮圈提示，不自动重复。 |
| duo-han | 练第一题，可按实际喇叭或重播键；保持项目 Serena 的两次独立 duō。 |
| duo-write-guide | 六笔描红与亮点已经就绪：「跟着亮点，把六笔写完。」 |

来源均为项目 Serena 本机合成，原参考视频音轨未核。资产的 SHA-256 见 `duo-only-audio.sha256`。声音和可操作控件同步，无录音、摄像或判音。「读」的画面为自读，明确选择继续才转练，不自动评价。首题默认不显示答案，真播放完才可选；失败、静音或背景打断不算听完，可重听或自行明确选择文字帮助。第二、三题沿用画面「？种」「好？」和实际书卡，不猜测原片额外声音。正确书卡逐级垫起小怪。

## 复验

`sha256sum -c docs/reference/duo-only-audio.sha256`，`node tests/duo-kitchen-state.cjs`，`node tests/duo-voice-watchdog-design.cjs`，`node tests/zhi-map-host.cjs`，`CHROMIUM_BIN=… node tests/duo-map-touch.e2e.cjs` 和 `CHROMIUM_BIN=… node tests/duo-voice-edges.e2e.cjs`。本地 WebView 类浏览器验收不替代同签名 Android 安装：实机应对比旧包、同一媒体对象、自然 48 秒、认关停音、首听重放、后台动作归零、防误触和只追加 lesson.64。未修改 Android 原生、版本、Workflow、发布或签名，也不调用实际 Android 模拟器。
