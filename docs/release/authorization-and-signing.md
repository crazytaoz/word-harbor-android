# GitHub 发版授权草案（不更改仓库设置）

目标仓库固定为 `crazytaoz/word-harbor-android`。云电脑完成开发、构建和离线触屏；GitHub 只承担仓库推送、原证书签名和 Release 发布。不要要求把登录密码、个人令牌、APK 密钥或签名密码发到聊天、源码或备份。

## 一次设置，之后按测试结果发版

1. **先审查并保护发布入口。** 复查 `main`、正式版本标签及 `apk-release` 设置。只有仓库所有者批准的一次性工作流更新可以建立发布入口。日常凭据不能修改工作流、仓库设置或环境规则，也不能绕过分支、标签及签名保护。不要用范围过大的账号 SSH 密钥或经典 PAT。单仓库写 deploy key 可用于 Git，但不能发 API 请求，也不能自行限定到某个分支；在主干发布入口未受保护时不要安装它。
2. **只给开发端实际需要的能力。** 首选可撤销、仅安装到目标仓库的 GitHub App。根据实测分开 Git 推送、读取 Actions 产物和触发工作流所需能力，不授权账户、其他仓库、仓库管理或工作流编辑；不得加为规则绕过者。若接入服务不能安全下发单仓库授权，不收取长期凭据，改由所有者在 GitHub 上操作初次签名/授权。不要把 ChatGPT 中已连接 GitHub 当成云电脑的 Git 或 Actions 权限。
3. **从已审核入口分别构建和签名。** 明确记录版本号、构建源码提交、树、候选分支和 APK/源码 SHA-256。低权限构建任务不接触签名秘密，签名任务在现有 `apk-release` 环境内仅使用可信发行步骤，不执行候选分支提供的脚本，不与构建共享缓存，不传出 APK 私钥。校验 Android 10 的原 APK 证书及单独的课程发布公钥；候选 APK 私下放入 Actions 产物，不冒充公开 Release。
4. **把测试绑定到实际签名 APK。** 在云电脑取得确切产物，校验正式签名并新装回归离线课程、新课程奖励、摸底测验手动标记及后继解锁、无录音识别。开发期不做旧存档迁移验收，不清除用户设备的进度。签名回执和验收回执须匹配仓库、版本、源码提交、APK 哈希。版本必须高于最新公开 APK；碰到重复标签、主干或规则变化、版本倒退或未通过本次验收，一律停止。
5. **限权发布并回读。** 独立发布任务只有在收到并核对该候选的验收回执后，才使用该仓库的 `GITHUB_TOKEN` 和本任务的 `contents: write` 拟定 Release 草稿、验证 APK/源码包/校验清单、公开并回读。同一版本锁定发布，不能覆盖、删除历史 Release，也不能通过授权规则绕过需要的审查。若 GitHub 本身要求某步手工批准，明确告诉所有者，不承诺全自动。

钥匙和权限应在 GitHub 内可撤销；仅验证公开仓库元数据，不等于完成授权、绑定已有凭据或拿到发版权限。旧发布流水线仅作已审核的签名步骤参考，不能重跑旧版本发新包。

官方参考：[部署环境和保护规则](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)，[Actions 权限](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)，[GitHub 的 Actions 安全使用建议](https://docs.github.com/en/actions/reference/security/secure-use)，[GitHub App 与访问令牌](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/deciding-when-to-build-a-github-app)。

### 本地核对签名产物

`tests/verify-v2-release-candidate.py` 不联网、不安装、不发布。将构建产生的 APK、同版本源码 ZIP 和 `SHA256SUMS` 放在同一目录：

```bash
python3 tests/verify-v2-release-candidate.py ./candidate \
  --version "$VERSION_NAME" --source "$SOURCE_COMMIT" \
  --after-version-code "$LATEST_PUBLIC_VERSION_CODE"
```

它用 Git 导出的预期文件逐项核对源码归档内容，不只信任归档注释；检查安装身份、API 29 生产证书、内置课程公钥和无识别资源。也可以对从草稿或正式下载链接重新获取的三个文件执行。报告不会把静态校验误称为 Android 安装通过，不替代真实模拟器验收。
