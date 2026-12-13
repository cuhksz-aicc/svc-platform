# 内容维护

站点是静态 HTML，没有 CMS。改内容 = 改 `web/` 下的文件 + 走 PR。

## 文件

| 页面 | 文件 |
| --- | --- |
| 首页 | `web/index.html` |
| 关于 | `web/about.html` |
| 新闻 | `web/news.html` |
| 联系 | `web/contact.html` |
| 404 | `web/404.html` |
| 共享样式 | `web/assets/style.css` |

## 加一条新闻

1. 复制 `web/news.html` 里的 `<article class="card">…</article>`。
2. 改日期、标题、正文。
3. 在 `web/index.html` 的“最新动态”同步一条。
4. 更新 `web/sitemap.xml` 的 `lastmod`（如果加了新页面）。

## 本地预览

```bash
python3 -m http.server -d web 8080
# http://localhost:8080/
```

## 发布

1. PR → CI `build` 通过 → merge 到 `main`。
2. 打 tag `vX.Y.Z`。
3. 在 `ops-infra/compose.yaml` 把 `image:` 改成新 digest（或等 Renovate/手工）。
4. 主机下一次 timer 自动应用。

内容改动也要出镜像，因为静态文件烤在镜像里。

## 规则

- 机构名按 `org-internal/GLOSSARY.md`：`Center for Academia-Industry Innovation and Collaboration (AICC)` / 产学研中心。
- 品牌素材未授权前，不要用校徽/标识；用文字或自有图形。
- 不放个人信息、未授权图片、内部链接、token。
- 中文为主；英文页 P2 再补。
- 新闻只写已确认的事实；不确定的用“将陆续发布”，不要编日期/合作方。
