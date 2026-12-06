# 域名历史数据结构

代码：`src/data/domains.ts`；访问记录：`data/access-checks/YYYY-MM-DD.json`。

## DomainChange

| 字段 | 含义 |
|---|---|
| slug / brand | 品牌 |
| kind | 记录类型（目前只有“推广入口域名”） |
| oldHost / newHost | 历史域名与新域名 |
| oldSource / newSource | 变更依据（资料版本） |
| changeDate | 变更日期；不详则如实写 |
| announcement | 品牌公告来源 |
| checked | 最近核实日期 |
| 访问情况 | 由访问记录按主机名自动生成 |

## 访问记录

`{ checkedAt, results: [{ host, ok, status, finalUrl, title, chain[], error }] }`

## 规则

1. 只录有资料或公告依据的变化；2. 历史、跳转终点域名不得做成链接（`npm run qa` 检查）；3. 不推测原因；4. 新增检查时另存新日期文件并更新 `ACCESS_DATE` 与导入路径，旧文件保留。

## 当前记录（5 条）

微风网络、梯子云、全球云、星岛梦、光速云的推广入口域名。品牌声明的备用域名 0 条，品牌公告确认的官网变更 0 条。
