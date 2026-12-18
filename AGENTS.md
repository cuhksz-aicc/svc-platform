# AGENTS.md

## 范围

本仓库是 AICC 公开站点。这里拥有页面内容和站点代码：文案、新闻、团队、联系、合作方、图片、模板、样式、构建与 CI。生产发布指针是 `release/web-image`。

主机部署控制面在 `cuhksz-aicc/ops-infra`，由基础设施维护者持有。不要修改 `ops-infra`、系统服务、VM 或 GitHub 组织设置。

## 工作模型

合并普通 PR 只更新 `main`，不会上线。发布另走一条 PR：tag 构建镜像，`release/web-image` 选定生产镜像。两条 PR 都由你合并；必需检查通过即可，不需要等基础设施维护者批准。

## 命令

在 `web/` 下运行：

- 构建与全部检查：`npm ci && npm run build && npm run check`
- 本地预览：`python3 -m http.server -d _site 8080`
- 组件预览：`npm run preview`，然后 `python3 -m http.server -d _preview 8080`

## 先读

- 改内容、团队、联系、合作方或图片：读 `docs/content.md`。
- 改设计、布局、字体或组件：读 `DESIGN.md` 和 `web/assets/site.css`。
- 发布、验证或回滚站点：读 `release/README.md`。

## 改动流程

1. 从最新 `main` 开分支，小步修改。
2. 在 `web/` 跑完整构建和检查；改到 HTML/CSS/JS/图片/构建时，同时打开本地预览检查受影响页面。
3. 按 `.github/pull_request_template.md` 完成自检并开 PR；等待必需的 `build` 检查通过后自行合并。

完成标准：改动页面的本地构建和检查通过，PR 自检项有实际结果，且没有把本站无法公开的信息带进公开仓库。

## 发布

在创建 tag 或修改 `release/web-image` 前，先读 `release/README.md`。它包含完整命令、digest 获取方式、上线验证和回滚。

- 创建 tag 只构建镜像，不会直接上线；生产只由 `release/web-image` 中的 digest 决定。
- tag 必须指向 `main`；发布清单只写 digest，不写 tag 或 `latest`。

完成标准：`release/web-image` 在 `main` 上指向本次构建的 digest；主机 timer 完成部署后，用 `/build.json` 的 `version` / `revision` 确认。约 10 分钟后仍看到旧版本时，通知基础设施维护者，不要连接 VM 或修改 `ops-infra`。

## 硬约束

- 不提交密码、token、私钥、主机地址、内部联系人或其他内部信息。
- 不在 `main` 直接 push；不绕过必需的 CI 检查。
- 不修改 `ops-infra`、VM、系统服务或 GitHub 组织设置；这些由基础设施维护者处理。
- 图片和品牌素材必须可公开使用；不使用未授权图片、个人隐私信息或未经确认的合作信息。
- 公开仓库的提交和 PR 会永久留在历史中；提交前就按可公开内容处理。
