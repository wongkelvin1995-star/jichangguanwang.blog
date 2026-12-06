# 年度持续更新机制

| 字段 | 位置 |
|---|---|
| contentYear / datePublished / dateModified | 文章 frontmatter；全站默认 `src/site.config.mjs` |
| lastVerifiedAt / sourceVerifiedAt / updateHistory | 文章 frontmatter |
| 品牌资料日期 | `src/lib/brands.ts` 的 `SOURCE_DATE` |
| 访问检查日期 | `src/data/domains.ts` 的 `ACCESS_DATE` |

## 节奏建议
- 资料变化时：更新对应页面，写入 updateHistory 与 `/updates/`。
- 每月：重做一次域名访问检查，另存新日期文件。
- 每季度：复核价格、客服、退款条款。
- 进入 2027：仅在完成基于新资料的研究后发布新年度报告（新 URL），2026 报告保留。首页 URL 与标题常青。

## 禁止
自动替换年份；无内容修改而刷新日期；删除历史记录。

## 说明
更新机制目前是“字段 + 流程”，需人工执行；没有定时任务。
