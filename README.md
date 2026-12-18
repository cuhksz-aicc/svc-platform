# svc-platform

AICC 站点与 API（monorepo）。P1 只有 `web/`；`api/` 在 P2。

- 部署配置：[`cuhksz-aicc/ops-infra`](https://github.com/cuhksz-aicc/ops-infra)
- 决策与执行清单：在组织内部仓库 `cuhksz-aicc/org-internal`（private）的 ADR 与 issue 中维护。

## 结构

| 路径 | 内容 |
| --- | --- |
| `DESIGN.md` | 站点 v1 设计契约：色板、字体、排版、组件、动效 |
| `web/` | 11ty 站点（P1）：`src/` 模板/组件与 Markdown 新闻、`src/sitemap.njk`、`assets/`、`robots.txt`、`Dockerfile` |
| `web/_site/` | 构建产物（不提交） |
| `api/` | P2 的模块化单体 API |

设计系统、8 个基础组件与 page-head/team/新闻页/联系页/404 组合在 `DESIGN.md`、`web/assets/site.css`、`web/src/_includes/components/`；全部 5 页使用 `site-base.njk` + `assets/site.css`，旧 `style.css`/旧布局已移除。SEO/OG、canonical、Organization JSON-LD、生成的 sitemap 与 `check:seo` 也已就位。

## 构建与发布

- PR：`.github/workflows/ci.yml` 构建 Docker 镜像（不推送）；镜像的 Node 22 构建阶段运行 `npm ci`、`npm run build`、`npm run check`（HTML / 站内链接 / 字体预算 / 对比度 / 字号下限 / SEO·OG·sitemap）。
- tag `vX.Y.Z`：`.github/workflows/build-image.yml` 构建同一多阶段镜像（Node 构建 → Caddy），推 `ghcr.io/cuhksz-aicc/svc-platform-web`，带 tag 与 `sha-<short>`。
- 发布 tag 必须指向 `main` 上的提交；`build-image` 在构建前验证这一点。
- 生产指针是 [`release/web-image`](release/README.md) 中的 digest；主机侧 `ops-infra` 部署程序读取并校验它。内容或代码合并后，更新该清单并自行合并 PR，主机 timer 会完成上线。
- `npm run build` 首次会从 Google Fonts 仓库固定 commit 下载 OFL 完整字体源到 `web/.cache/fonts/`（SHA-256 校验），只把子集输出到 `_site`；构建环境需要联网。字体许可见 `web/assets/fonts/`。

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

组件预览（不发布）：

```bash
cd web
npm run preview
python3 -m http.server -d _preview 8080
# http://localhost:8080/preview.html
```

`preview` 只构建 `_preview/`，正常 `npm run build` 不含预览页；设计规则见 [`DESIGN.md`](DESIGN.md)。

容器预览：

```bash
docker build -t aicc-web ./web
docker run --rm -p 18081:80 -v "$PWD/../ops-infra/Caddyfile:/etc/caddy/Caddyfile:ro" aicc-web
curl -H "Host: aicc.cuhk.edu.cn" http://127.0.0.1:18081/
```

## License

TBD；许可证决定见组织内部记录（backlog #2）。在许可证决定前，不要当开源代码复用。

字体：Noto Serif SC 与 Newsreader，SIL Open Font License 1.1；版权/许可文本在 `web/assets/fonts/`。
