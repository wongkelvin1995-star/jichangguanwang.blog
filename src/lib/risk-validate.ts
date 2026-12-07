// 风险记录校验：导入脚本、构建与单元测试共用。纯函数，无外部依赖。
export const OPERATIONAL_STATUSES = ['confirmed-stopped', 'confirmed-runaway', 'suspected-runaway', 'abnormal', 'site-down', 'domain-changed', 'recovered', 'operating', 'pending'] as const;
export const RISK_TYPES = ['运营终止', '官网失效', '节点异常', '服务异常', '域名变更', '客服失联', '其他'] as const;
export const VERIFICATION_STATUSES = ['verified', 'partial', 'pending'] as const;
export const RECOVERY_STATUSES = ['none', 'partial', 'recovered'] as const;
export const CORRECTION_STATUSES = ['none', 'received', 'processing', 'resolved'] as const;

export type OperationalStatus = (typeof OPERATIONAL_STATUSES)[number];
export type Evidence = { description: string; date?: string; kind?: string };
export type Source = { label: string; url?: string; date?: string };
export type RiskRecord = {
  id: string; slug?: string; brandName: string; englishName?: string; aliases: string[];
  previousDomains: string[]; currentDomain?: string;
  operationalStatus: OperationalStatus; riskType: (typeof RISK_TYPES)[number];
  firstReportedAt: string; lastOperationalAt?: string; lastVerifiedAt: string;
  summary: string; evidence: Evidence[]; sources: Source[];
  verificationStatus: (typeof VERIFICATION_STATUSES)[number]; recoveryStatus: (typeof RECOVERY_STATUSES)[number];
  updateHistory: { date: string; note: string }[]; correctionStatus: (typeof CORRECTION_STATUSES)[number];
  timeline?: { date: string; event: string }[]; detail?: boolean;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const needEvidence = new Set<string>(['confirmed-stopped', 'confirmed-runaway', 'suspected-runaway', 'abnormal', 'site-down', 'recovered']);

export function validateRecords(records: unknown[], today: string): { errors: string[]; warnings: string[] } {
  const errors: string[] = []; const warnings: string[] = []; const ids = new Set<string>(); const slugs = new Set<string>();
  records.forEach((raw, i) => {
    const r = raw as Partial<RiskRecord>; const tag = `记录 #${i + 1}${r?.id ? `（${r.id}）` : ''}`;
    const bad = (m: string) => errors.push(`${tag}：${m}`);
    if (!r || typeof r !== 'object') return bad('不是对象');
    if (!r.id || !/^[a-z0-9][a-z0-9-]*$/.test(r.id)) bad('id 必填，仅限小写字母、数字、短横线');
    else if (ids.has(r.id)) bad('id 重复'); else ids.add(r.id);
    if (r.slug) { if (!/^[a-z0-9][a-z0-9-]*$/.test(r.slug)) bad('slug 格式不合法'); else if (slugs.has(r.slug)) bad('slug 重复'); else slugs.add(r.slug); }
    if (!r.brandName) bad('brandName 必填');
    if (!OPERATIONAL_STATUSES.includes(r.operationalStatus as OperationalStatus)) bad(`operationalStatus 必须是 ${OPERATIONAL_STATUSES.join('/')}`);
    if (!RISK_TYPES.includes(r.riskType as never)) bad(`riskType 必须是 ${RISK_TYPES.join('/')}`);
    for (const k of ['firstReportedAt', 'lastVerifiedAt'] as const) { if (!r[k] || !DATE.test(r[k]!)) bad(`${k} 必填，格式 YYYY-MM-DD`); else if (r[k]! > today) bad(`${k} 不能晚于今天（${today}）`); }
    if (r.lastOperationalAt && (!DATE.test(r.lastOperationalAt) || r.lastOperationalAt > today)) bad('lastOperationalAt 格式错误或晚于今天');
    if (!r.summary || r.summary.trim().length < 20) bad('summary 至少 20 字，须是事实陈述');
    if (!Array.isArray(r.evidence)) bad('evidence 必须是数组');
    if (!Array.isArray(r.sources)) bad('sources 必须是数组');
    if (!Array.isArray(r.aliases) || !Array.isArray(r.previousDomains)) bad('aliases / previousDomains 必须是数组');
    const st = r.operationalStatus as string;
    if (needEvidence.has(st) && !(r.evidence?.length)) bad(`状态“${st}”必须至少有 1 条 evidence（禁止仅凭传言）`);
    if (needEvidence.has(st) && !(r.sources?.length)) bad(`状态“${st}”必须至少有 1 条 sources`);
    if (st === 'confirmed-runaway' && (r.sources?.length ?? 0) < 2) bad('“确认跑路”必须有至少 2 个独立来源');
    if (st === 'confirmed-runaway' && r.verificationStatus !== 'verified') bad('“确认跑路”的 verificationStatus 必须是 verified');
    if (st === 'confirmed-stopped' && r.verificationStatus === 'pending') bad('“确认停止运营”不能是 pending 核实状态');
    if (st === 'recovered' && r.recoveryStatus !== 'recovered') bad('状态为 recovered 时 recoveryStatus 必须是 recovered');
    if (st === 'domain-changed' && !r.currentDomain) warnings.push(`${tag}：域名变更建议填写 currentDomain`);
    if (r.detail) {
      if ((r.summary?.length ?? 0) < 100 || (r.evidence?.length ?? 0) < 2 || (r.timeline?.length ?? 0) < 2 || !r.slug) bad('设为 detail 的记录必须有 slug、summary≥100 字、evidence≥2、timeline≥2，否则不会生成独立页面');
    }
    for (const e of r.evidence ?? []) if (!e.description) bad('evidence 项缺少 description');
    for (const s of r.sources ?? []) if (!s.label) bad('sources 项缺少 label');
    if (!Array.isArray(r.updateHistory) || !r.updateHistory.length) bad('updateHistory 至少 1 条');
  });
  return { errors, warnings };
}

export const STATUS_META: Record<OperationalStatus, { label: string; tone: 'red' | 'orange' | 'grey' | 'blue' | 'green' }> = {
  'confirmed-stopped': { label: '确认停止运营', tone: 'red' },
  'confirmed-runaway': { label: '确认跑路', tone: 'red' },
  'suspected-runaway': { label: '疑似跑路（尚未确认）', tone: 'orange' },
  abnormal: { label: '运营异常', tone: 'orange' },
  'site-down': { label: '官网失效', tone: 'grey' },
  'domain-changed': { label: '域名变更', tone: 'blue' },
  recovered: { label: '恢复运营', tone: 'green' },
  operating: { label: '正常运营', tone: 'green' },
  pending: { label: '待核实', tone: 'grey' }
};

export function computeStats(records: Pick<RiskRecord, 'operationalStatus' | 'recoveryStatus'>[]) {
  return {
    total: records.length,
    stopped: records.filter((r) => r.operationalStatus === 'confirmed-stopped' || r.operationalStatus === 'confirmed-runaway').length,
    abnormal: records.filter((r) => r.operationalStatus === 'suspected-runaway' || r.operationalStatus === 'abnormal').length,
    siteDown: records.filter((r) => r.operationalStatus === 'site-down').length,
    recovered: records.filter((r) => r.operationalStatus === 'recovered' || r.recoveryStatus === 'recovered').length
  };
}

// 独立档案页的生成条件：避免薄内容页面
export const hasDetailPage = (r: RiskRecord) => !!r.detail && !!r.slug && r.summary.length >= 100 && r.evidence.length >= 2 && (r.timeline?.length ?? 0) >= 2;
