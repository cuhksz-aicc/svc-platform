# 发布与回滚

本文件是站点发布的完整操作说明。普通 PR 合并不改变生产；只有 `release/web-image` 中的 digest 改变才会让主机上线。

## 发布

### 1. 合并改动

确认内容或代码改动已通过 PR 合入 `main`，并且 PR 的必需检查已经通过。

### 2. 创建 tag

在 `main` 上创建并推送发布 tag：

```bash
git fetch origin --tags
git switch main
git pull --ff-only
git tag vX.Y.Z
git push origin vX.Y.Z
```

- tag 必须指向 `main`；`build-image` 会在构建前验证。
- 已创建的 tag 不要移动或删除；需要修正时发新版本号。
- 创建 tag 只会构建镜像，不会直接上线。

### 3. 等构建并取 digest

等该 tag 的 `build-image` 工作流成功。打开这次 Actions run，在 Job Summary 中复制完整的一行：

```text
ghcr.io/cuhksz-aicc/svc-platform-web@sha256:<64 位十六进制 digest>
```

不要从未知来源、镜像标签或 `latest` 猜 digest。

### 4. 更新生产指针

从最新 `main` 开分支，把 `release/web-image` 改成上一步的 digest。开 PR；CI 的 `build` 检查通过后自行合并。

```text
ghcr.io/cuhksz-aicc/svc-platform-web@sha256:<digest>
```

这一步不需要基础设施维护者批准。

### 5. 验证上线

主机 timer 每 5 分钟运行一次，读取 `release/web-image` 后按 digest 部署。合并后等下一次 timer，检查：

```bash
curl -fsS https://aicc.cuhk.edu.cn/build.json
```

其中 `version` 应为本次 `vX.Y.Z`，`revision` 应为该 tag 对应的提交。再打开实际改动的页面确认内容。

如果约 10 分钟后仍是旧版本，通知基础设施维护者；不要连接 VM，不要修改 `ops-infra`。发布失败时主机会保持旧版本并触发告警。

## 回滚

把 `release/web-image` 改回上一版 digest，开 PR 并合并。主机下一次 timer 会恢复上一版；当前版和上一版镜像都会保留。

紧急的主机侧固定由基础设施维护者使用 `/etc/aicc/web-image.override` 完成，步骤在 [`ops-infra` runbook](https://github.com/cuhksz-aicc/ops-infra/blob/main/runbook.md)。日常回滚不要使用它。

## 不要做

- 不要把 tag 或 `latest` 写进 `release/web-image`；它只接受 digest 引用。
- 不要以为合并改动 PR 就会上线；上线只由发布清单决定。
- 不要在 `main` 直接 push，不要绕过必需的 CI 检查。
- 不要修改 `ops-infra`、VM 或 systemd；主机控制面由基础设施维护者持有。
