# 部署指南（Cloudflare Pages）

## 上线前
1. 正式域名已确认并写入配置：`https://jichangguanwang.blog`。
2. 纠错邮箱已写入配置（联系纠错页公开显示），上线前发一封测试邮件确认可收信。
3. 品牌关系披露已写入（无自营、无合作；注册链接为推广链接）。今后关系有变化时修改 `src/pages/disclosure.astro`。
4. 处理 `docs/airport-md-validation.md` 中的待确认问题。

## Pages 设置
| 项 | 值 |
|---|---|
| 构建命令 | `npm run build` |
| 输出目录 | `dist` |
| 环境变量 | `NODE_VERSION=24.11.0`（Astro 7 要求 Node ≥ 22.23.4，22.12.0 会构建失败；项目根目录的 `.node-version` 已写 24.11.0，但 Pages 里的环境变量优先，设了就要改成同样的值或删除）。域名、邮箱与 IndexNow 密钥已有默认值（`SITE_URL`、`CONTACT_EMAIL`、`INDEXNOW_KEY` 仅在需要覆盖时设置） |

直接上传方式（本地构建）：

```powershell
npm run build
```

然后上传 `dist/`。

## 域名与跳转
- 只保留一个主域名；用 Cloudflare Bulk Redirects 把 www 与 `*.pages.dev` 301 到主域名（`_redirects` 无法跨主机跳转）。
- 开启 Always Use HTTPS。

## 部署后验证
1. 抽查 canonical、`/sitemap.xml`、`/robots.txt`、不存在页面返回 404。
2. Bing Webmaster Tools 验证站点并提交 sitemap。
3. 先预览再提交 IndexNow：

```powershell
npm run indexnow
```
```powershell
npm run indexnow -- --send
```

提交成功只表示接口接收，不代表收录或排名。

## 注意
站点内容涉及网络代理服务，请自行确认部署与推广行为符合适用法律法规。
