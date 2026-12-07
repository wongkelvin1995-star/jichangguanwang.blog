# 跑路机场名单：数据结构、批量录入与状态更新

## 原则
- 资料库 `data/risk-records/records.json` **目前是空数组**。没有经过核实的证据前，不录入任何品牌，页面统计显示“相关资料正在整理中”。
- 不因一次访问失败、一次测速失败或客服暂时没回复就记录“疑似跑路”。区分：官网失效、节点异常、临时维护、域名变更、停止运营、跑路。
- 未经核实的第三方传言不得作为事实录入。

## 数据结构（`src/lib/risk-validate.ts` 中的 `RiskRecord`）
| 字段 | 说明 |
|---|---|
| id | 唯一编号，小写字母/数字/短横线 |
| slug | 仅在需要独立档案页时填写 |
| brandName / englishName / aliases | 中文名、英文名、历史名称 |
| previousDomains / currentDomain | 历史官网（页面只用纯文本展示）、已核实的当前官网 |
| operationalStatus | confirmed-stopped 确认停止运营 · confirmed-runaway 确认跑路 · suspected-runaway 疑似跑路 · abnormal 运营异常 · site-down 官网失效 · domain-changed 域名变更 · recovered 恢复运营 · operating 正常运营 · pending 待核实 |
| riskType | 运营终止 / 官网失效 / 节点异常 / 服务异常 / 域名变更 / 客服失联 / 其他 |
| firstReportedAt / lastOperationalAt / lastVerifiedAt | 日期 YYYY-MM-DD，不得晚于今天 |
| summary | 事件说明（至少 20 字，事实陈述） |
| evidence | `[{description, date?}]` 证据 |
| sources | `[{label, url?, date?}]` 来源 |
| verificationStatus | verified / partial / pending |
| recoveryStatus | none / partial / recovered |
| updateHistory | `[{date, note}]` |
| correctionStatus | none / received / processing / resolved |
| detail / timeline | 需要独立档案页时设 `detail: true` 并提供 `timeline` |

## 校验规则（导入时自动执行，不通过则不写入）
1. 除“待核实/正常运营/域名变更”外，所有状态必须有 ≥1 条 evidence 和 ≥1 个 sources。
2. “确认跑路”必须有 ≥2 个来源，且 verificationStatus = verified。
3. “确认停止运营”的核实状态不能是 pending。
4. 状态为 recovered 时 recoveryStatus 必须是 recovered。
5. id、slug 不得重复；日期不得晚于今天。
6. 独立档案页（`/airport-risk-list/{slug}/`）只在 summary ≥100 字、evidence ≥2、timeline ≥2 时生成，避免薄内容页。

## 批量录入
```powershell
npm run risk -- 新名单.json
```
```powershell
npm run risk -- 新名单.csv
```
按 id 合并（已有则更新并追加更新历史）。不带参数只校验并重新生成。`npm run build` 会自动执行校验。
CSV 表头：`id,slug,brandName,englishName,aliases,previousDomains,currentDomain,operationalStatus,riskType,firstReportedAt,lastOperationalAt,lastVerifiedAt,summary,evidence,sources,verificationStatus,recoveryStatus,correctionStatus`；数组用 `|` 分隔，evidence 项写作 `描述::日期`，sources 项写作 `名称::链接::日期`，多项用 `||` 分隔。

## 状态更新
- 品牌恢复运营：把 operationalStatus 改为 recovered，recoveryStatus 改为 recovered，补充证据，在 updateHistory 追加记录，更新 lastVerifiedAt。
- 纠错：correctionStatus 依次改为 received → processing → resolved，并记录处理结果。
- 页面统计、查询工具、名单表格、独立档案页都读取同一份数据，改完重新构建即可。
