## 做了什么

<!-- 一句话说明改动。 -->

## 检查

- [ ] 没有主机 IP、token、私钥、内部联系人
- [ ] 本地在 `web/` 下 `npm ci && npm run build && npm run check` 通过；`python3 -m http.server -d _site 8080` 能打开改动的页面
- [ ] 站内链接没有 404
- [ ] 如改了设计/组件：`DESIGN.md` 与 `web/assets/site.css` 同步，`npm run preview` 看过
- [ ] 如果改了镜像/依赖并且要发布，`ops-infra` 的 digest 需要同步（或已开 PR）
