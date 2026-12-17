# svc-platform

AICC 站点与 API（monorepo）。P1 只有 `web/`；`api/` 在 P2。

- 部署配置：[`cuhksz-aicc/ops-infra`](https://github.com/cuhksz-aicc/ops-infra)
- 决策与执行清单：在组织内部仓库 `cuhksz-aicc/org-internal`（private）的 ADR 与 issue 中维护。

## 结构

| 路径 | 内容 |
| --- | --- |
| `web/` | 11ty 站点（P1）：`src/` 模板与 Markdown 新闻、`assets/`、`robots.txt`、`sitemap.xml`、`Dockerfile` |
| `web/_site/` | 构建产物（不提交） |
| `api/` | P2 的模块化单体 API |

## 构建与发布

- PR：`.github/workflows/ci.yml` 构建 Docker 镜像（不推送）；镜像的 Node 22 构建阶段运行 `npm ci`、`npm run build`、`npm run check`（HTML / 站内链接）。
- tag `vX.Y.Z`：`.github/workflows/build-image.yml` 构建同一多阶段镜像（Node 构建 → Caddy），推 `ghcr.io/cuhksz-aicc/svc-platform-web`，带 tag 与 `sha-<short>`。
- `ops-infra` 的 compose 以 digest 固定镜像；更新方式见 `ops-infra` 的 runbook。

## 本地预览

需要 Node 22+ 与 npm：

```bash
cd web
npm ci
npm run build
python3 -m http.server -d _site 8080
# http://localhost:8080/
```

开发时也可以 `cd web && npm run dev`（11ty dev server）。构建后可在 `web/` 下运行 `npm run check`。

容器预览：

```bash
docker build -t aicc-web ./web
docker run --rm -p 18081:80 -v "$PWD/../ops-infra/Caddyfile:/etc/caddy/Caddyfile:ro" aicc-web
curl -H "Host: aicc.cuhk.edu.cn" http://127.0.0.1:18081/
```

## License

TBD；许可证决定见组织内部记录（backlog #2）。在许可证决定前，不要当开源代码复用。
