# svc-platform

AICC 站点与 API（monorepo）。P1 只有 `web/`；`api/` 在 P2。

- 部署配置：[`cuhksz-aicc/ops-infra`](https://github.com/cuhksz-aicc/ops-infra)
- 决策与执行清单：在组织内部仓库 `cuhksz-aicc/org-internal`（private）的 `docs/adr/0003-*` 与 `docs/ops/p1-plan.md`。

## 结构

| 路径 | 内容 |
| --- | --- |
| `web/` | 多页静态站（P1）：首页、关于、新闻、联系、404、`assets/`、`robots.txt`、`sitemap.xml`、Caddy 镜像 |
| `api/` | P2 的模块化单体 API |

## 构建与发布

- PR：`.github/workflows/ci.yml` 只构建，不推送。
- tag `vX.Y.Z`：`.github/workflows/build-image.yml` 构建 `linux/amd64`，推 `ghcr.io/cuhksz-aicc/svc-platform-web`，带 tag 与 `sha-<short>`。
- `ops-infra` 用 Renovate 把 digest 固定到 compose。

## 本地预览

不装 Docker 也能看页面：

```bash
python3 -m http.server -d web 8080
# http://localhost:8080/
```

容器预览：

```bash
docker build -t aicc-web ./web
docker run --rm -p 18081:80 -v "$PWD/../ops-infra/Caddyfile:/etc/caddy/Caddyfile:ro" aicc-web
curl -H "Host: aicc.cuhk.edu.cn" http://127.0.0.1:18081/
```

## License

TBD；许可证决定见组织内部记录（backlog #2）。在许可证决定前，不要当开源代码复用。
