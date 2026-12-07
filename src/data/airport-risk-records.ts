// 跑路机场名单资料库（统一数据入口）。
// 数据来源：data/risk-records/records.json，经 scripts/import-risk-records.mjs 校验后生成 src/data/generated/risk-records.json。
// 初始为空：没有经过核实的实际名单与证据之前，不虚构任何品牌、数量、事件或日期。
import generated from './generated/risk-records.json';
import { computeStats, hasDetailPage, STATUS_META, RISK_TYPES, OPERATIONAL_STATUSES, type RiskRecord } from '../lib/risk-validate';

export { STATUS_META, RISK_TYPES, OPERATIONAL_STATUSES, hasDetailPage };
export type { RiskRecord };
export const riskRecords = generated as unknown as RiskRecord[];
export const riskStats = computeStats(riskRecords);
export const detailRecords = riskRecords.filter(hasDetailPage);
export const RISK_PATH = '/airport-risk-list/';
export const RISK_DATA_NOTE = '相关资料正在整理中，本站将在完成核实后更新对应风险档案。';
export const NO_RECORD_MESSAGE = '本站目前暂无该品牌的相关风险记录。未查询到记录不代表该品牌不存在风险，建议继续核实官网及运营状态。';
