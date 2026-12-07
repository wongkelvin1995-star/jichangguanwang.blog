# SEO 审计报告（2026-12-05，本地构建）

依据 `npm run qa`（结果存 `docs/qa-result.json`）。

| 项目 | 结果 |
|---|---|
| 页面 / 可索引 | 74 / 72（搜索页与 404 为 noindex） |
| Title、Description 唯一 | 通过 |
| 每页唯一 H1 | 通过 |
| zh-CN | 通过 |
| 失效内链与锚点 | 0 |
| 图片 alt | 通过 |
| 静态预渲染 | 是（Astro static） |
| Open Graph / Twitter Card | 已输出；含 og:image、og:url |
| JSON-LD | WebSite、Article/TechArticle、BreadcrumbList、FAQPage；按正式域名输出 |
| Canonical / Sitemap | `https://jichangguanwang.blog`，sitemap 72 条，canonical 检查通过 |
| robots.txt | 已生成 |
| IndexNow | 密钥文件已生成，预览 72 个 URL，**未提交**（需部署后） |
| 301 / 404 | `_redirects` 与 `404.html` 就绪；本地预览确认不存在页面返回 404；线上 301 与 HTTPS 需部署后验证 |
| 虚构评分/认证 | 无相关结构化数据 |

## 未验证项
未做 Lighthouse 或真实设备性能测试；未用 Bing Webmaster Tools 验证；结构化数据未经 Bing/Schema 校验器检查（仅确认 JSON 可解析）。

## 风险
- 首页标题含“入口、真假辨别”，与 /official-sites/、/verification/ 有意图重叠，上线后按实际展现数据调整。
- 20 个品牌页现在都列出了官网地址，但依据是站长确认；取得可公开引用的品牌公告能显著提升“XX官网”类页面的可信度。
- 排名无法保证；本报告不代表收录或首页排名。
