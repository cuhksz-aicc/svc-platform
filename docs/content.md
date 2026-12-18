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

`site.json` 是共享文案和站点配置的主要来源，但并非全部文案都在其中：页面级 `title` / `description`、page-head 的标题和引导句，以及少数组件文案仍直接写在对应的 `.njk` 文件中。编辑前先看目标页面文件。设计决定先改 `DESIGN.md` / `site.css`，不要在页面里另起颜色、字号、线宽或动效。管理团队在 `site.team.items`，合作三条在 `site.cooperation.items`（另带 `number`/`label`/`title`）；新闻条目是 `web/src/news/*.md`；首页、动态页和组件预览都读同一集合，`site.news.first` 已移除。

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

完整流程（tag、digest、发布清单、验证和回滚）见 [`release/README.md`](../release/README.md)。内容改动也要出镜像，因为静态文件烤在镜像里；合并内容 PR 不会直接上线。

## 对外口径

- 中心全称：`Center for Academia-Industry Innovation and Collaboration (AICC)`；中文名：`产学研中心`。不要使用其他英文变体。
- 学院：`香港中文大学（深圳）人工智能学院`；英文 `School of Artificial Intelligence`（SAI）。学校：`香港中文大学（深圳）`。
- `TIDE Club` 是学生组织；`IUIN` 是中心下设的研究型硕士课题组，不是独立机构。
- `深圳中学`（`Shenzhen Middle School`，`SZMS`）：未经确认不要使用「深中」。

## 规则

- 品牌素材已获授权（2026-12-13）；按 `DESIGN.md` 的层级使用；不得使用 AICC 原图的错误英文副标题；校徽不放页脚小尺寸。
- `check:seo` 对 AICC、学院、学校等品牌字段保留固定断言；如确需更改这些机构身份字段，同步检查 `web/scripts/check-seo.mjs`。
- 设计先读 `DESIGN.md`；用 `web/assets/site.css` 的 token/组件；不引新颜色、字号、线宽或动效；`npm run preview` 可看 8 个基础组件。
- 不放个人信息、未授权图片、内部链接、token。
- 中文为主；英文页 P2 再补。
- 新闻只写已确认的事实；不确定的用“将陆续发布”，不要编日期/合作方。
