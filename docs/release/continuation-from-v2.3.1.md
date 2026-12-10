# v2.3.1 后的课程与发版验收

## 基线与顺序

- 以正式 [v2.3.1](https://github.com/crazytaoz/word-harbor-android/releases/tag/v2.3.1) 为基线：提交 `e57a97fb5cba36c061fe57e93bf0f33650f1ac7a`、包名 `studio.wordharbor.v2`、versionCode 69。不要为修复重打历史标签。
- 皮（第 61 课）及只（第 62 课）已经在正式 APK 内。皮须完成鱼、白及有效的测60；只在完成皮后解锁。若旧存档卡在鱼/测60，需要 Android 复现排查，不能以删门槛或清空数据代替修复。
- 鱼 → 白 → 测60 → 皮 → 只 → 片。目前下一课片是地图预留，仓库归档另含五阶段桌面原型，参考 [BV1Q64y1K72K 第 8 P](https://www.bilibili.com/video/BV1Q64y1K72K/?p=8)。之后按实际录像核对关卡顺序、操作、反馈、奖励及描红，逐字做到 300 字、最后一课「候」。记录录像 URL、分 P、时间点和关卡 ID，它们不一定相同。未核验的片段或音轨单独标注，不把占位当成已完成关卡。
- 普通范读照旧，300 字课程完成前不集成录音、识别或判音。发布 APK 必须通过 `tests/check-paused-reading-apk.py`。

## 每字发布门槛

1. 在独立云电脑逐阶段提交和备份。用 `scripts/build-major-v2-local-test.sh` 编译和校验本地测试 APK；Chromium 回归不能代替 Android 验收。
2. 用 Android 模拟器通过 ADB 安装并运行：验证离线启动、本次关卡完整触屏流程、上下关解锁及退出重回地图；另用正式签名候选包测试覆盖升级保留进度。用 `tests/verify-apk-upgrade.py` 校验包名、递增 versionCode 和正式签名，覆盖测试不得用卸载替代。准备最近分和最高分不同的「测60」旧存档，两项分数和课程进度都应保留。正式 v2.3.1 APK 的 SHA-256 已对照发布清单；用 `apksigner` 验证的证书与 `docs/release/major-v2-android-certificate.sha256` 一致。根目录 `docs/release-certificate.sha256` 是旧预览线的证书指纹，不能用于这条 v2 发行线。
3. 同一候选产物应绑定源码提交、递增版本、正式签名和 SHA-256。每次切正式候选包前，先读取最近一个公开 APK 的 package 和 versionCode，再为本次候选分配更大的整数；开发分支临时使用的 versionCode 不表示预留。若「白／皮／只」先发，后续「片」分支须先同步到已发布的源码，另给更大的 versionCode。只在全部通过后发布新标签，附 APK、源码归档及校验清单；再从公开链接重新下载核对，不覆盖历史 Release。若需要更新应用内清单，必须在同签名与公开下载校验之后。
4. 现有签名、模拟器和发布工作流固定到 v2.3.1，不要用旧工作流发布下一版。新版本应沿用 `apk-release` 的原签名（不导出密钥），且只在目标仓库授权和保护规则允许的范围内执行。过去的探测成功不能证明下一版已经能够无人值守。权限、签名或验证缺失时停止，不绕过保护。

### 本地原生回归

已安装 SDK 35、构建工具 35.0.0、Platform Tools、Android Emulator 和 Android 10 (`system-images;android-29;default;x86_64`) 后，可运行：

```bash
./scripts/build-major-v2-local-test.sh
./tests/build-android10-v2-smoke.sh
./tests/run-android10-v2-local.sh
# 只定位「皮」或「只」的问题：同样离线启动，但用测试存档略过旧课。
./tests/run-android10-v2-local.sh pi
./tests/run-android10-v2-local.sh zhi
```

脚本新建独立模拟器，用测试签名构建，检查离线状态并运行原生触屏回归。它不会清除已连接设备的存档。初始测试历史只预置旧课和「测60」；新取得的「白」「皮」「只」完成记录应由实际操作产生。正式签名 APK 的覆盖升级仍是独立的发版验收。

连续开发回归可以只启动一次临时模拟器。用一个持续运行的终端或任务启动 `./tests/run-android10-v2-local.sh warm`，在其他终端用 `warm-status` 查看，或用 `warm-test full`、`warm-test pi`、`warm-test zhi` 排队。命令返回每次独立的 `.log` 和 `.result` 路径；`.result` 中的 `0` 才表示该次运行通过。模拟器不因一条回归完成而退出，应用测试包未变化时也不必重装；每个排队任务只在确认了预期、断网的临时 Android 10 模拟器后清除其两个开发测试包的数据，不清除其他设备。要求正式版覆盖升级时先用 `warm-stop` 让测试队列结束，再用下文 `signed` 模式启动全新模拟器。若云电脑或监督任务已重启，重新执行 `warm`，不要把旧日志当成新一轮结果。

### 正式签名包覆盖升级（独立验收）

只对云电脑上新建的 Android 10 模拟器操作。先用公开 v2.3.1 在正常 UI 建立地图进度，「测60」先答成 100%，再答成 60%，重启核对地图仍显示最高 100%。不用应用内调试接口，不给测试程序生产签名。下面首条只演练旧包，不会产生升级通过报告：

```bash
./tests/run-android10-v2-local.sh signed /path/to/WordHarbor-2.3.1.apk build/signed-baseline-qa --baseline-only
./tests/run-android10-v2-local.sh signed /path/to/WordHarbor-2.3.1.apk build/signed-upgrade-qa \
  --candidate /path/to/signed-candidate.apk --candidate-sha256 "$APK_SHA256" --source-commit "$SOURCE_COMMIT"
```

正式候选必须由同一签名发布线构建。脚本校验公开旧包的 SHA-256、实际候选的 SHA-256、Android 10 APK 签名、应用包名、递增 versionCode、无录音权限以及内置课程包发布公钥（`98f971db…`，和 APK 证书是两件事）。覆盖安装必须用 `adb install -r`，不能清除数据或卸载。用 Android 自带 UI Automator 及实际触点核对重启后已标课程、测60最高分及「皮」仍解锁；新旧包都须在无网络的 Android 10 上进入「鱼跃龙门」，不能只数 APK 内的音频。报告与截图绑定测试的 APK 与源码提交。

这个黑盒脚本自身不证明正常通关存档、升级后的最近测60分，以及新课完整通关；地图只显示最高分。仍需独立验收，不能用本脚本或之前的工作流绿灯替代。发布前要确认证据来自将实际上传的 APK，并回读草稿及公开文件，核对下载字节与校验清单。
