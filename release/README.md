# 发布清单

`web-image` 是 AICC 站点当前的生产发布指针。它只包含一行**不可变**镜像引用：

```text
ghcr.io/cuhksz-aicc/svc-platform-web@sha256:<64 位小写十六进制 digest>
```

## 更新

1. 在 `main` 上创建并有 CI 通过的发布 tag（`vX.Y.Z`）。
2. 等 `build-image` 成功，记录该次构建的镜像 digest。
3. 把 `release/web-image` 改为新的 digest，开 PR；CI 的 `build` 会验证格式。
4. 合并后，`ops-infra` 控制的主机部署程序会在下一次 timer 读取该 digest 并上线。

不要把 tag 或 `latest` 写进这里；主机按 digest 拉取。tag 只用于标识构建来源。

## 回滚

把 `release/web-image` 改回上一版 digest，重新开 PR 并合并即可。上一版和当前版镜像都应保留。

主机侧的读取、校验、紧急覆盖和回滚说明在 [`ops-infra` runbook](https://github.com/cuhksz-aicc/ops-infra/blob/main/runbook.md) 中。
