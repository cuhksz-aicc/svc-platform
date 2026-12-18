# AICC 站点 v1 · DESIGN.md

> **状态**：v1 设计契约（2026-12-17）。实现以本文 + `web/assets/site.css` 为准。
> **来源**：issue #13、ADR-0004（含 2026-12-17 补充）、[站点 v1 设计 brief](https://github.com/cuhksz-aicc/org-internal/blob/main/docs/ops/site-v1-brief.md)（v2.1）、`svc-platform` 的 `prototype/site-v1` 分支 `prototype/v1/final.html`（throwaway，不合并）。
> **代码**：`web/assets/site.css`（token + 8 个基础组件）；`web/src/_includes/site-base.njk`（新布局）；`web/src/_includes/components/`；`web/src/_data/site.json`（内容）；`web/src/preview.njk`（仅本地预览）。
> **唯一契约**：视觉/交互决定先改本文与 `site.css`，再改页面。不要在页面里发明新颜色、字号、线宽或动效。

---

## 0. 一句话

视觉门面、最少文字：产业伙伴第一、学生第二；用瑞士宋体的秩序、AICC 轨道的节点与新闻横条/山脊的编辑节奏，把“中心是什么、能怎么合作、学生能做什么”在首屏说清。详情外链学院官网，不做资料库。

## 1. Overview

- 方向：2026-12-13 选定「甲 + 丙 + 乙」合成。甲提供首屏、12 栏、宋体大字、发丝线与署名带；丙提供「节点落在轨道上」的四业务；乙提供新闻横条与山脊分隔。
- 站点：4 页 + 404；URL 保持 `/`、`/about.html`、`/news.html`、`/contact.html`、`/404.html`。
- 受众与第一动作：产业伙伴 →「产业合作」→ `/contact.html`；学生 →「学生培养」→ `/about.html`；学院/学校/媒体 → 中心页与动态页。
- 全站正文 ≤ 600 字；每页一个主张 + 3–6 个短块。
- 全部 5 页使用 `site-base.njk` + `components/` + `assets/site.css`；旧 `assets/style.css` 与 `base/header/footer` 旧布局已移除。
- 非生产预览：`cd web && npm run preview` 生成 `_preview/preview.html`（`PREVIEW=1`，正常构建忽略 `src/preview.njk`）。

## 2. Colors

颜色 token 只有三层 + 文字/线：

| Token | 值 | 用途 |
| --- | --- | --- |
| `--paper` | `#FBFAF6` | 页面底、纸面 |
| `--navy` | `#011071` | 结构、标题、页脚、发丝线、正文链接 |
| `--orange` | `#FD6B05` | 只做结构标记：hover 下划线、轨道/节点、箭头；**永不做文字** |
| `--ink` | `#111111` | 正文 |
| `--cream-band` | `#F8EFD9` | 新闻横条的唯一米白面 |
| `--ink-muted` | `rgba(17,17,17,.72)` | 新闻条小注 |
| `--line` / `--line-soft` / `--line-mid` | `rgba(1,16,113,.28 / .16 / .38)` | 发丝线、软分隔、结构线 |
| `--ridge-line` | `rgba(1,16,113,.45)` | 山脊细线 |
| `--paper-line` / `--paper-line-strong` | `rgba(251,250,246,.18 / .28)` | 深蓝页脚内的分隔线 |
| `--shadow` | `none` | 无阴影 |

品牌标记内部的颜色不是 UI token：校徽紫 `#6F1E62` / 金 `#E2A530`、SAI 蓝 `#391AE4` / 橙 `#F8621E` **只在标识内部**出现；不得拿来当界面主色/强调色。AICC lockup 自带的橙也只在标识内部。

**橙色规则**
- 橙永远不做文字色；`check:contrast` 会检查 CSS 中不存在 `color: var(--orange)`。
- UI 强调色只用 AICC 橙；不再另开一支橙色 UI 线。院徽橙只在 SAI 标识内部。山脊峰面用藏蓝（见 §9），避免在 SAI 标识旁再出现一条 UI 橙线。
- 两个橙不同屏：不在同一屏用 AICC 橙 + SAI 橙做两个 UI 强调；标识内部的橙不参与这条 UI 规则。

**对比度（AA；脚本在 `web/scripts/check-contrast.mjs`，全部通过）**

| 组合 | 比值 |
| --- | --- |
| navy on paper | 15.30:1 |
| ink on paper | 18.08:1 |
| navy on cream-band | 13.96:1 |
| ink on cream-band | 16.49:1 |
| orange on paper / cream-band | 2.76:1 / 2.52:1（永不做文字） |
| 标签（kicker / 机构英文 / rail label / 页脚 label 等，含不透明度） | 全部 ≥ 4.5:1 |
| team role（12px，navy .82） | 9.65:1 |
| rail 序号（30% → 60%） | 4.64:1 on paper；4.54:1 on cream-band |

标签的不透明度固定在 CSS 中（如 kicker `.78`、rail label `.8`、机构英文 `.72`、页脚 label `.55`）；改色/改透明度必须重跑 `npm run check:contrast`。字号下限 12px 由 `check:type` 检查（2026-12-17 design owner 决定）。

## 3. Typography

- **中文标题**：Noto Serif SC 500，自托管子集。构建时按页面可见用字生成 `noto-serif-sc-500.woff2`，预算 ≤ 250KB。
- **拉丁标题/数字**：Newsreader（OFL），变量 `400–500` 正体 + `400` 斜体；自托管子集 `newsreader-var.woff2` / `newsreader-italic.woff2`，拉丁合计 ≤ 80KB；tabular numerals。
- **正文**：系统无衬线（`-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`），不额外加载正文字体。
- **字体栈**：`--serif: "Noto Serif SC","Newsreader","Songti SC","STSong",serif`；`--lat: "Newsreader",Georgia,"Times New Roman",serif`。
- **加载**：`font-display: swap`；`site-base.njk` 预加载中文字体与 Newsreader 正体，首页/预览另预加载 Newsreader 斜体（`preloadItalic`）。运行时不请求 Google Fonts。
- **字体来源/许可**：Google Fonts 仓库固定 commit `731277002495d04cd9790f1ae3eddd88ec55a887`；`scripts/subset-fonts.mjs` 首次构建把完整变量字体取到 `.cache/fonts/`（SHA-256 校验），再用 `subset-font` 只产出子集。OFL 文本在 `web/assets/fonts/OFL-NotoSerifSC.txt` / `OFL-Newsreader.txt`，随站发布。完整字体源不进 git、不进镜像最终层；构建环境首次需要联网。
- **合计预算**：中文 ≤ 250KB、拉丁 ≤ 80KB、合计 ≤ 300KB；`check:fonts` 检查。当前实测：正常构建 35,180 + 53,648 = 88,828 B；预览页 35,180 + 54,368 = 89,548 B。

字号 token（`site.css` 为完整列表）：

| Token | 值 | 用法 |
| --- | --- | --- |
| `--fs-h1` | `clamp(56px,8vw,128px)` | 首页 H1；行高 1.05，字距 `-.022em` |
| `--fs-h2` | `clamp(34px,3.6vw,48px)` | 区块标题；行高 1.2 |
| `--fs-h3` | `clamp(20px,1.75vw,24px)` | 四业务小标题 |
| `--fs-entry` | `clamp(22px,1.9vw,27px)` | 入口标题 |
| `--fs-news` / `--fs-23` | `clamp(24px,2.5vw,34px)` / `23px` | 新闻标题 / 移动端 |
| `--fs-fact` / `--fs-fact-sm` | `clamp(22px,2.15vw,30px)` / `clamp(18px,2.6vw,24px)` | 课程代码 / 移动端 |
| `--fs-rail-n` / `--fs-22` / `--fs-18` | `clamp(22px,2.1vw,30px)` / `22px` / `18px` | 区块序号 |
| `--fs-brand` / `--fs-brand-cn` | `clamp(24px,2.3vw,32px)` / `clamp(13px,1.05vw,15px)` | 页头 AICC / 产学研中心 |
| `--fs-hero-sub` | `clamp(17px,1.55vw,22px)` | 首屏副线 |
| `--fs-footer-mark` | `clamp(30px,3.2vw,44px)` | 页脚 AICC |
| `--fs-kicker` | `clamp(12px,.9vw,13px)` | 英文全名 kicker（≥12） |
| `--fs-body` / `--fs-body-sm` | `16px` / `14.5px` | 正文 / 紧凑正文（四业务说明等） |
| `--fs-small` | `13px` | 小字、新闻日期、机构名 |
| `--fs-meta` | `12px` | 页脚联系/外链文字、数字 meta |
| `--fs-label` | `12px` | 标签/小注/脚注；**下限**（2026-12-17 design owner 决定 12px） |
| `--fs-14` | `14px` | 页脚品牌中文、新闻日期的拉丁数字 |

排版规则：正文 `16px/1.75`；小字 `13px/1.5`；标签 `12px/1.4`。行长 24–32 汉字（正文段落用 `max-width:26em`，四业务/入口短行用 17em，机构英文用 30em）。中文标题手动断行（H1 三行、入口两行等）。不用粗体堆层级；字重只用 Chinese 500 / Latin 400–500。

`lang="en"` 用于英文机构全名、AICC、AI、数字日期、TIDE/IUIN 等拉丁片段；中文段落保持 `lang="zh-CN"`。

## 4. Layout & spacing

- 12 栏：`--pad: clamp(20px,3.9vw,56px)`、`--gap: clamp(10px,1.67vw,24px)`、`--colw: calc((100% - 2*pad - 11*gap)/12)`；页面最大宽度 `--max-page: 1440px`。
- 基础间距刻度：`--space-1:4px`、`--space-2:8px`、`--space-3:12px`、`--space-4:16px`、`--space-5:24px`、`--space-6:32px`、`--space-7:48px`、`--space-8:64px`、`--space-9:96px`（4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96）。
- 最终原型中的组件间距保留为组件 token：`--space-<n>px`（如 `--space-18px`）与 `--space-fluid-<N>`（原型里的 clamp）。所有 margin/padding/gap/top/left/right/bottom 都用 token；`site.css` 是完整清单。`check:type`/`check:contrast` 不检查间距，但改间距请优先用已有 token。
- 断点：1100（隐藏页头机构名、改页头列）、1000（轨道段换成 2×2，不用缩小的轨道）、900（入口单列）、820（序号/事实/机构/页脚列）、640（移动：单列、`br-m`、页脚纵向）。
- 版式骨架：`site-base.njk` → `.page`（max 1440，含 `.spine` 与 Header）→ `main` → Footer（满幅深蓝，在 `.page` 外）。`.spine` 是页面左侧的发丝竖线，`aria-hidden`。
- 每个区块：`.sec > .grid > .rule + .rail + .body`；`.rule` 是横贯 12 栏的发丝线；`.rail` 是序号/标签列；`.body` 是内容列。
- 圆角 0；无阴影；只允许 1px/2px 结构线与 SVG 导轨线。页面 `overflow: clip`，不横向滚动。

## 5. Shapes, lines & brand geometry

- 圆角：`--radius: 0px`；仅圆点用 `--radius-round: 50%`。阴影：`--shadow: none`。
- 线宽：UI 发丝线 `--line-w-1: 1px`；强调/双线 `--line-w-2: 2px`；focus ring `--focus-ring: 2px`（offset 5px）。
- SVG 线宽 token：`--stroke-hair: .78`、`--stroke-mid: 1.15`、`--stroke-accent: .9`、`--stroke-node: 1.2`、`--stroke-track: 2.4`、`--stroke-ridge: 2`、`--stroke-arrow: 1`（坐标系内的用户单位；与 0.5%/0.8%/1.8% H 的品牌线宽档位对应）。
- 轨道：−6.31°、轴比 0.295；节点 Ø 4.13% H、间距 2.6×；节点为橙芯 + 藏蓝环。首屏轨道是结构线（`aria-hidden`），不是主视觉。
- 山脊：折线分面、≈33° 等轴测；峰面 2px **藏蓝**（见 §9），高 44–62px（≤80px）。不是装饰花纹。
- AICC lockup：只用完整的 `assets/institutions/aicc-lockup.png`（已裁掉错误英文副标题；生产压缩到 72,860 B）。`prototype` 里的 `aicc-mark.png` 底部裁到了 AICC 字标，**不能当成品用**；不要从 lockup 拆字标。整枚 lockup 不做重复花纹。
- 校徽用大图位（中心页署名带，≥120px），不放页脚小尺寸；校徽/院徽/中心标识的 alt 写全。暖纸上用 `mix-blend-mode: multiply`。

## 6. Motion & micro-interaction

- **Tier 1**：CSS keyframes + `IntersectionObserver`；不引 Motion One / anime.js / GSAP。内联脚本在 `site-base.njk`；无第三方 JS；无无限循环、无滚动劫持、无自动播放。
- 动效 token：`--time-<ms>ms`（每个时长/延迟一个 token）与 `--ease: cubic-bezier(.22,.68,.16,1)`。主要值：轨道绘制 1.9s（accent 1.2s，节点 .5s，延迟 1.02–1.38s）；H1 遮罩/上移 .95s（延迟 .28/.4/.52s）；reveal .85s；rule 1.1s；四业务轨道 1.35s、accent .6s、垂线 .8s；hover 下划线 .5s；导航 .45s；入口 .55s；页脚 .4s；skip .2s。
- 交互：导航/入口/新闻/页脚链接的橙色下划线由 `scaleX` 展开；入口/新闻箭头右移 5–6px；hover/focus-visible 都触发；focus 不被动画吃掉。
- `prefers-reduced-motion: reduce`：动画/过渡关闭，`[data-reveal]`、H1、轨道/节点/垂线直接到终态；`scroll-behavior: auto`。
- 动效强度：Tier 1；design owner 2026-12-17 审定 Tier 1 足够，不加 Tier 2。DOM 结构已按 Tier 1 组织；若未来升级属新决定，改 CSS/JS、不改视觉结构。

## 7. Components

八个基础组件在 `src/_includes/components/`，样式在 `site.css`，数据来自 `site.json`。组合页（首页/中心/动态/合作与联系）负责摆放与文案；组件不自带页面路由。

| 组件 | 文件/选择器 | 数据 | 规则 |
| --- | --- | --- | --- |
| **Header** | `components/header.njk` / `.masthead` `.brand` `.inst` `.mainnav` | `site.nav`、`site.shortName`、`site.name`、`site.institution` | AICC 字标 + 产学研中心 + 机构名；3 个导航项；当前页 `aria-current="page"`；logo 回 `/`；`<nav aria-label="主导航">`。≤1100 隐藏机构名。 |
| **Hero** | `components/hero.njk` / `.hero` `.kicker` `.orbit` `h1` `.hero-sub` `.entries` | `site.hero`、`site.englishName` | 英文全名 kicker（`lang="en"`）；轨道 SVG `aria-hidden`；H1 三行、`AI` 用 `--lat` 斜体；副线两行；两个入口由 Entry 组件渲染。H1 是页面唯一 H1。 |
| **Entry link** | `components/entry.njk` / `.entry` `.entry-meta` `.entry-line` `.entry-arrow` | `site.hero.entries` | 01/02、角色、短行、箭头；整块可点；`br-wide`/`br-m` 断行；hover/focus 橙色下划线；产业合作 → `/contact.html`，学生培养 → `/about.html`。 |
| **Fact strip** | `components/fact-strip.njk` / `.sec.facts` `.factband` `.fact` | `site.facts` | 三条课程代码（`lang="en"`）；序号/标签来自 `site.facts`；`aria-labelledby` 指向标签；移动端单列。 |
| **Node-orbit section** | `components/node-orbit.njk` / `.sec.do` `.wb` `.do-grid` `.do-item` | `site.businesses` | 标题「我们做什么」；四业务；轨道横穿该段、四节点落轨；≤1000 隐藏 `.wb`，改 2×2；`aria-hidden` 轨道；`rail` 序号 + 标签。TIDE 文字带 `lang="en"`。 |
| **News band** | `components/news-band.njk` / `.sec.news` `.news-band` `.news-bar` `.news-when` `.news-title` `.news-note` `.news-go` | `newsItem`（首页/预览取 Markdown 最新一条；动态页逐条） | 米白横条、上下藏蓝 1px；左「03 动态」、日期/学校、标题、说明、右箭头；整条链接到 `/news.html`（动态页为 `#news-<fileSlug>`）；`aria-labelledby` 指向 `newsItem.id`（缺省 `news-title`）；`showRail:false` 隐藏 rail；`href`/`dateHtml`/`location`/`titleHtml`/`note` 由调用页提供。 |
| **Signature block** | `components/signature.njk` / `.sec.inst` `.ridge` `.inst-grid` `.inst-cell` `.logo-well` `.logo-*` `.inst-name` `.inst-en` | `site.signature` | 山脊（藏蓝）+ 3 标（校徽 / SAI / AICC lockup）；alt 写全；`loading="lazy"`、`decoding="async"`、固定宽高防 CLS；暖纸 `multiply`；校徽大图位；不含页脚小校徽。 |
| **Footer** | `components/footer.njk` / `.footer` `.foot-brand` `.foot-contact` `.foot-links` `.foot-bottom` | `site.contact`、`site.externalLinks`、`site.footer` | 满幅藏蓝；AICC + 产学研中心 + 英文全名 + 中文机构名；中心邮箱/地址；外链（学院官网 / TIDE Club / IUIN）新窗口 + `rel="noopener"` + 外部箭头 + `.sr` 新窗口提示；© 2026。 |

页面级组合（中心页，不在 8 个基础组件内，复用同一 token）：

- **Page head** `components/page-head.njk` / `.hero.page-head`：英文 kicker、单行 H1（`.line`，用 `--fs-h1`）、副线；H1 `id="page-title"`，节 `aria-labelledby`；`.page-head` 只加底部 `--space-34px`；中心页 H1 为「产学研中心」。
- **Team** `components/team.njk` / `.sec.team` `.team-grid` `.team-member` `.team-role`：rail「03 团队」、h2「管理团队」、两列（≤640 单列）；姓名 `--serif` / `--fs-h3`，职务 `--fs-label` / navy .82；数据 `site.team` = `{number,label,title,items[]}`；不放照片、不放电话。

- **News page** `src/news.njk`：page head「动态」+ 对 Markdown 集合按日期倒序的 News band 列表；每个 band 以唯一 `newsItem.id`、`showRail:false`、`href:"#news-<fileSlug>"` 传入，标题下接 `.news-post-body` 的 Markdown 正文 `.news-body`；尾部 `.news-more`「更多内容将陆续发布。」；无新闻时显示「动态即将发布」`.news-empty`。首页与预览的 band 显示 `note`（缺省 `summary`），动态页正文展示同一 Markdown；预览/首页/动态页共用同一集合，Markdown 不生成独立 URL。

- **Contact page** `src/contact.njk`：page head「合作与联系」；`.sec.coop`（rail「01 合作」、h2「企业可以怎么合作」、`.coop-grid` 三列/≤640 单列、`.coop-item` 的 idx/h3/p）；`.sec.contact`（rail「02 联系」、h2「联系中心」、中心邮箱 `.contact-mail` mailto、完整地址 `.contact-address`、`.contact-links` 三个官方外链带 ↗ 与 `.sr` 新窗口提示）；数据 `site.cooperation`、`site.contact`、`site.externalLinks`；不放个人邮箱、电话、照片或未确认合作方。

- **404 & SEO**：`src/404.njk` 用 page head「页面不存在」+ `.sec.page-404`（404/错误 rail）+ `.back-link`，`seo:false`、`robots:noindex`，不进 sitemap。4 个内容页共享 `site-base.njk` 的 canonical、OG/Twitter、Organization JSON-LD（`site.url`、`site.ogImage`、`site.contact`、`site.externalLinks[0]`；`parentOrganization` 学院→学校）；`seo != false` 时输出。`src/sitemap.njk` 生成 4 条、`lastmod` 取 `build.date`；robots 允许并指向 sitemap；OG 图 1200×630、favicon 64×64、apple-touch-icon 180×180；`check-seo` 验证。

**预览**：不依赖 CDN 的本地页 `src/preview.njk` 依次渲染 Hero、Fact strip、Node-orbit、News band（取 Markdown 最新一条）、Signature；Header/Footer 由 `site-base.njk` 提供。`npm run preview` 输出 `_preview/preview.html`，正常 `npm run build` 不含它；不发布新 URL。

## 8. Voice & content

- 站点标题：`产学研中心 · 香港中文大学（深圳）人工智能学院`
- 英文唯一正确写法：`Center for Academia-Industry Innovation and Collaboration (AICC)`。不得使用原图副标题 `Academia-Industry Collaboration Center` 或任何变体。
- H1：探索 AI 时代人才培养的新模式；副线：连接产业、社会与课堂，让真实问题成为学生的课题。
- 入口一 · 产业合作：项目共建、联合研究、课程合作。入口二 · 学生培养：AI探索与实战、毕业设计、TIDE、IUIN。
- 四条业务：连接真实世界 / 建设实践教育体系 / 支持学生社区 / 连接产学研资源。第三条保留「TIDE Club 与学生社区」；TIDE 与 IUIN 用 GLOSSARY 的全称。
- 管理团队：黄建华 教授 · 主任；陈子颂 教授 · 副主任。不放照片、不放电话。
- 联系：`ciac4sai@cuhk.edu.cn`；广东省深圳市龙岗区龙翔大道 2001 号香港中文大学（深圳）教学楼 A 四层。
- 合作与联系页三条：项目共建、联合研究、课程合作；不放个人邮箱、学院总机、照片或未确认合作方。
- 第一条动态：2027 年 1 月 7 日 · 深圳中学 · AICC 首场对外宣讲；主题「Omarchy·智能体时代的自定义操作系统」（2026-12-18 确认日期与主题）。首页/动态页/预览共用 `web/src/news/2027-01-aicc-first-talk.md`；首页与预览横条显示 `summary`，动态页展示正文；`site.news.first` 已移除。
- 外链：学院官网 `https://sai.cuhk.edu.cn/zh-hans/page/80`、TIDE Club `https://tide-club.github.io/project.github.io/`、IUIN `https://sai.cuhk.edu.cn/page/212`。新窗口打开。
- 页脚：© 2026 香港中文大学（深圳）人工智能学院产学研中心。
- 语调：短、具体、机构口吻；不营销化、不排比堆砌。不写未经确认的合作方/日期/项目。
- 内容数据：`web/src/_data/site.json`（已确认文案）；新闻用 Markdown（`web/src/news/`）。内容维护见 `docs/content.md`。

## 9. Decisions & deviations（相对 #13 文字）

| 项 | #13 文字 | 本契约 | 理由/记录 |
| --- | --- | --- | --- |
| 视觉方向 | 甲+丙+乙候选 | 甲+丙+乙 | 2026-12-13 选定；原型 final |
| 山脊峰面 | `2px 橙线` | **藏蓝** | 保留原型对「两橙不同屏」的处理；避免 UI 橙与 SAI 标识橙相争；DESIGN.md 契约 |
| 标签字号 | 原 11px 规范，原型里有 8–10px | 统一 **12px**，并用不透明度保证 AA | 2026-12-17 决定；同日 design owner 从 11px 调到 12px（Lighthouse Best Practices 100） |
| 动效 | Tier 1 允许，Tier 2/3 可选 | **Tier 1 足够**；design owner 2026-12-17 确认不加 Tier 2 | 2026-12-17 决定 |
| 字体 | Noto Serif SC 500 + Newsreader 或 Source Serif 4 | **Noto Serif SC 500 + Newsreader**（变量 400–500 + 斜体 400） | 在 #13 允许范围内选定；拉丁只用 Newsreader |
| 多页 | 4 页 + 404 | 按 brief §4 拆；首页轻，中心页放课程代码/四业务/团队/署名 | 2026-12-17 决定 |
| 第一条动态 | 2027-01 深圳中学，日期/主题待补 | 2027 年 1 月 7 日 · 深圳中学 · AICC 首场对外宣讲；主题「Omarchy·智能体时代的自定义操作系统」 | 2026-12-17 决定；2026-12-18 补日期/主题 |
| TIDE 措辞 | 支持学生社区 — TIDE Club 与学生社区；备注可改 | **保留**「TIDE Club 与学生社区」 | 2026-12-17 决定 |
| 原型资产 | `aicc-lockup.png` / `aicc-mark.png` | 只用 **完整 lockup**；`aicc-mark.png` 底部字标被裁，不用 | 品牌素材完整性 |
| 头图/媒体 | 无 | 无照片、无视频、无位图装饰；标识为授权位图 | 范围约束 |
| 预览 | 原型是 throwaway | `src/preview.njk` + `_preview`，正常构建忽略；不发布 | 组件审阅；不新增 URL |

## 10. Implementation, build & QA

- **11ty**：`web/eleventy.config.js`；新布局 `src/_includes/site-base.njk`；新组件在 `src/_includes/components/`；新样式 `assets/site.css`。全部 5 页使用 `site-base.njk` + `site.css`；旧 `style.css` / `base.njk` / `header.njk` / `footer.njk` 已移除。
- **构建**：`npm ci && npm run build`（`eleventy` + `scripts/subset-fonts.mjs`）；`npm run check` = HTML 校验 + 站内链接 + 字体预算 + 对比度 + 字号下限。CI 的 `build` 检查在 Dockerfile 的 Node 22 构建阶段跑这些步骤（不另改 `ci.yml`）；最终镜像仍只有 Caddy + `/srv`。
- **字体**：`subset-fonts.mjs` 扫构建产出的 HTML 可见文本（去 script/style/标签）生成中文/拉丁子集；源字体固定 commit + SHA-256；OFL 文本随站。`check:fonts` 检查 WOFF2 头和大小预算。
- **预览**：`npm run preview`（`PREVIEW=1`）→ `_preview/`；本地 `python3 -m http.server -d _preview 8080` 打开 `/preview.html`。正常 `npm run build` 不包含预览页。
- **资产**：`assets/institutions/` 的 crest 38,140 B、SAI 21,281 B、lockup 72,860 B；`aicc-mark.png` 不入站。
- **检查已通过**：`npm run check`（5 页/53 条链接；对比度 25 组；字号 78 条 ≥12；`check:seo`：4 页 + 404、sitemap 4 URL、OG 1200×630、Organization JSON-LD）与预览页 `html-validate` / `check-fonts --site _preview`（6 页/69 条）；正常字体 88,828 B、预览页字体 89,548 B。最终视觉 QA：Lighthouse mobile 4 页 Performance 100 / Accessibility 100 / Best Practices 100 / SEO 100（12px 标签）；design owner 2026-12-17 审阅通过（Tier 1 足够、视觉/内容整体通过）。
- **部署回路**（2026-12-18 新发布流程）：tag → GHCR → `release/web-image` digest → 主机 timer/rollback；`ops-infra` 的部署控制面由基础设施维护者保留。
- **原型分支**：`prototype/site-v1` 是 throwaway，不合并；`prototype/v1/final.html` 只作视觉来源。

## 11. Do / Don't

**Do**
- 用 `site.css` 的 token 与组件；先改 `DESIGN.md` 再改页面。
- 用完整 AICC lockup + 正确英文全名；alt 写全；校徽在大图位。
- 标签 12px；英文机构名 `lang="en"`；focus-visible 可见。
- 用藏蓝山脊；橙只做结构标记；对比度用脚本验证。
- 新窗口外链带 `rel="noopener"` 与可见/可读提示。

**Don't**
- 不发明第四种 UI 主色、圆角、阴影或新字号层级。
- 不用橙色做文字；不在同一屏用 AICC 橙与 SAI 橙做两个 UI 强调。
- 不使用错误英文副标题；不拆 AICC 字标；不把完整 lockup 当重复花纹；不用被裁的 `aicc-mark.png`。
- 不把校徽塞进页脚小尺寸；不重画 logo；不引客户端框架；不做深色主题（v1）。
- 不用滚动劫持/无限循环/自动播放；不阻塞首屏；缓存/字体不挂 Google Fonts。
- 不编日期/主题/合作方；不放个人邮箱/电话；不把内部“待补”发布出去。

## 12. Out of scope（v1）

英文页、深色模式、CMS、搜索、分析、cookie banner、照片/视频、WebGL、客户端框架、logo 重画、品牌手册、DNS/网关与公网发布。最终视觉 QA 不在本文范围；它必须复用本契约，不另起视觉系统。
