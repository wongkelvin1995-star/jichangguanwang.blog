# 机场官网 · Airport Website Journal

研究机场官方网站识别、品牌入口核实与网络服务资料的中文静态博客。独立研究站，不代表任何收录品牌。

技术：Astro 7 · TypeScript · Content Collections（Zod）· Pagefind · tldts（公共后缀列表）· 纯 CSS 设计变量。

## 常用命令

```powershell
npm install
```
```powershell
npm run build
```
```powershell
npm test
```
```powershell
npm run qa
```
```powershell
npm run docs
```
```powershell
npm run preview
```

`build` = 解析 MD → 生成页面 → robots/sitemap → Pagefind 索引。站内搜索只在构建产物中可用。

## 目录

| 路径 | 内容 |
|---|---|
| `data/source/airports/` | 站长原始 MD 副本（只读，勿手改生成文件） |
| `data/access-checks/` | 域名访问检查记录 |
| `scripts/parse-md.mjs` | MD → `src/data/generated/brands.json` |
| `src/data/research.ts` | 各品牌研究笔记（人工撰写） |
| `src/data/speedtests.ts` | 测速档案 |
| `src/data/domains.ts` | 域名变更与服务政策记录 |
| `src/data/faq.ts` | 40 条 FAQ |
| `src/data/verification.ts` | 14 项核实数据源（所有页面共用） |
| `src/data/airport-risk-records.ts` | 跑路机场名单资料库入口（数据在 `data/risk-records/records.json`） |
| `src/content/articles/` | 30 篇文章 |
| `src/site.config.mjs` | 站点名称、域名、联系邮箱、IndexNow 密钥 |
| `docs/` | 交付文档 |

## 日常更新

1. 修改或替换 `data/source/airports/` 中对应 MD（保持原有章节格式）。
2. 价格以外的判断（研究笔记、测速、域名变更）在 `src/data/` 中同步修改。
3. 更新 `SOURCE_DATE`（`src/lib/brands.ts`）、`SITE.dateModified`，在 `/updates/` 写明改了什么。只在确有修改时改日期。
4. `npm run build; npm test; npm run qa`。

## 上线前必须完成

正式域名 `https://jichangguanwang.blog` 与 IndexNow 密钥已配置；纠错邮箱与品牌关系披露均已写入。步骤见 [docs/deployment-guide.md](docs/deployment-guide.md)。

## 最终统计（2026-12-05）

读取现行 MD 23 个（品牌 20 + 通用 3）｜品牌页 20｜核实项目 14 项 × 20 品牌（见 `docs/data-verification-report.md`）｜风险名单资料库为空，等待站长提供经核实的名单（`docs/risk-records-import.md`）｜官网已核实 20（依据为站长 2026-12-07 确认，官网地址见 `src/data/official.ts`）｜品牌资料提供 0｜待核实 0｜测速档案见 `docs/speedtest-data-inventory.md`（21 条）｜文章 30｜FAQ 40（风险专题另有 12 条）｜工具 4｜关键词 240｜构建页面 81。
