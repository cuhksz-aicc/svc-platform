# 内容维护

站点是 11ty 静态站，没有 CMS。改内容 = 改 `web/src/` 下的模板或新闻 Markdown + 走 PR。

## 文件

| 页面 | 文件 |
| --- | --- |
| 首页 | `web/src/index.njk` |
| 关于 | `web/src/about.njk` |
| 新闻 | `web/src/news.njk` |
| 联系 | `web/src/contact.njk` |
| 404 | `web/src/404.njk` |
| 共享布局/局部 | `web/src/_includes/` |
| 新设计布局/组件 | `web/src/_includes/site-base.njk`、`web/src/_includes/components/` |
| 共享内容 | `web/src/_data/site.json` |
| 新闻条目 | `web/src/news/*.md` |
| 新设计样式 | `web/assets/site.css`、`DESIGN.md` |

`site.json` 是已确认文案的共享来源；全部 5 页（含 404）已从它取内容，旧 `style.css`/旧布局已移除。设计决定先改 `DESIGN.md` / `site.css`，不要在页面里另起颜色、字号、线宽或动效。管理团队在 `site.team.items`，合作三条在 `site.cooperation.items`（另带 `number`/`label`/`title`）；新闻条目是 `web/src/news/*.md`；首页、动态页和组件预览都读同一集合，`site.news.first` 已移除。

合作与联系页不发个人邮箱、电话或照片；中心邮箱/完整地址在 `site.contact`，三个官方外链在 `site.externalLinks`。

## 加一条新闻

1. 在 `web/src/news/` 新建 `<slug>.md`。
2. 写 front matter：`title`、`date`（排序用）、`summary`、`displayDate`（页面显示）、`category`、`location`；加 `tags: news` 与 `permalink: false`。
   `titleHtml` / `dateHtml` 可选（拉丁片段包 `class="lat" lang="en"`）；缺省用 `title` / `displayDate`。首页/预览横条显示 `note`（缺省 `summary`），动态页展示 Markdown 正文。
3. 正文写 2–3 句。首页“最新动态”、`/news.html` 和组件预览会自动读取，不需要改模板；没有新闻时显示「动态即将发布」。
4. sitemap 由 `web/src/sitemap.njk` 生成 4 条，`lastmod` 取构建日期；新增页面要改该模板；404 不进入 sitemap。

## 本地预览

```bash
cd web
npm ci
npm run build
python3 -m http.server -d _site 8080
# http://localhost:8080/
```

组件预览：`cd web && npm run preview`，然后 `python3 -m http.server -d _preview 8080` 打开 `/preview.html`；不发布。

## 发布

1. PR → CI `build`（Docker 内的 Node 22 构建 + HTML/站内链接/字体/对比度/字号检查）通过 → merge 到 `main`。
2. 打 tag `vX.Y.Z`，等 `build-image` 成功，记录 GHCR digest（`vX.Y.Z@sha256:...`）。
3. 在 `ops-infra` 开 PR：把 `compose.yaml` 的 `image:` 改成新 digest，并在 `PROJECT_STATUS.md` 记录当前/上一版 digest；等 `check` 通过后合并。当前未安装 Renovate，必须手工更新。
4. 主机下一次 timer 自动应用（≤5 分钟）；验收 `/healthz`、`/` 的 `X-AICC-Site`、`/nope` 404。

内容改动也要出镜像，因为静态文件烤在镜像里。

## 回滚

1. 从 `ops-infra/PROJECT_STATUS.md` 找上一版 digest。
2. 在 `ops-infra` 开 PR，把 `compose.yaml` 的 `image:` 改回该 digest；CI 通过后合并。不要直接 push `main`。
3. 等 `aicc-deploy.timer` 收敛，或由维护者手动触发；验收 `/healthz`、`/`、`/nope`。

当前没有自动回退。

## 规则

- 机构名按 `org-internal/GLOSSARY.md`：`Center for Academia-Industry Innovation and Collaboration (AICC)` / 产学研中心。
- 品牌素材已获授权（2026-12-13）；按 ADR-0004 的层级使用；不得使用 AICC 原图的错误英文副标题；校徽不放页脚小尺寸。
- 设计先读 `DESIGN.md`；用 `web/assets/site.css` 的 token/组件；不引新颜色、字号、线宽或动效；`npm run preview` 可看 8 个基础组件。
- 不放个人信息、未授权图片、内部链接、token。
- 中文为主；英文页 P2 再补。
- 新闻只写已确认的事实；不确定的用“将陆续发布”，不要编日期/合作方。
