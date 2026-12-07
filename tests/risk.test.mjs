import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateRecords, computeStats, hasDetailPage, STATUS_META } from '../src/lib/risk-validate.ts';
import { searchRecords, matchTracked, queryHost } from '../src/lib/risk-search.ts';

const today = '2026-12-07';
const base = { id: 'sample-1', brandName: '示例', aliases: [], previousDomains: ['example.com'], operationalStatus: 'abnormal', riskType: '服务异常', firstReportedAt: '2026-11-01', lastVerifiedAt: '2026-12-01', summary: '这是用于单元测试的示例记录，描述一个虚构的服务异常情形。', evidence: [{ description: '示例证据' }], sources: [{ label: '示例来源' }], verificationStatus: 'partial', recoveryStatus: 'none', correctionStatus: 'none', updateHistory: [{ date: '2026-12-01', note: '建立' }] };

test('资料库当前为空：不虚构任何记录', () => {
  const stored = JSON.parse(readFileSync('data/risk-records/records.json', 'utf8'));
  const gen = JSON.parse(readFileSync('src/data/generated/risk-records.json', 'utf8'));
  assert.deepEqual(stored, []); assert.deepEqual(gen, stored);
  assert.deepEqual(computeStats(gen), { total: 0, stopped: 0, abnormal: 0, siteDown: 0, recovered: 0 });
});
test('校验：合法记录通过；状态与证据规则', () => {
  assert.deepEqual(validateRecords([base], today).errors, []);
  assert.match(validateRecords([{ ...base, evidence: [] }], today).errors.join(), /evidence/);
  assert.match(validateRecords([{ ...base, operationalStatus: 'confirmed-runaway', verificationStatus: 'verified', sources: [{ label: 'a' }] }], today).errors.join(), /2 个独立来源/);
  assert.match(validateRecords([{ ...base, operationalStatus: 'confirmed-runaway', verificationStatus: 'partial', sources: [{ label: 'a' }, { label: 'b' }] }], today).errors.join(), /verified/);
  assert.equal(validateRecords([{ ...base, operationalStatus: 'confirmed-runaway', verificationStatus: 'verified', sources: [{ label: 'a' }, { label: 'b' }] }], today).errors.length, 0);
  assert.match(validateRecords([{ ...base, firstReportedAt: '2027-01-01' }], today).errors.join(), /不能晚于今天/);
  assert.match(validateRecords([base, base], today).errors.join(), /id 重复/);
  assert.match(validateRecords([{ ...base, operationalStatus: 'bogus' }], today).errors.join(), /operationalStatus/);
});
test('统计由记录自动计算', () => {
  const rs = [{ operationalStatus: 'confirmed-stopped', recoveryStatus: 'none' }, { operationalStatus: 'confirmed-runaway', recoveryStatus: 'none' }, { operationalStatus: 'suspected-runaway', recoveryStatus: 'none' }, { operationalStatus: 'abnormal', recoveryStatus: 'none' }, { operationalStatus: 'site-down', recoveryStatus: 'none' }, { operationalStatus: 'recovered', recoveryStatus: 'recovered' }];
  assert.deepEqual(computeStats(rs), { total: 6, stopped: 2, abnormal: 2, siteDown: 1, recovered: 1 });
});
test('独立档案页需要充分内容', () => {
  assert.equal(hasDetailPage({ ...base, detail: true, slug: 'x' }), false);
  const rich = { ...base, detail: true, slug: 'x', summary: '长'.repeat(120), evidence: [{ description: 'a' }, { description: 'b' }], timeline: [{ date: '2026-11-01', event: 'a' }, { date: '2026-11-05', event: 'b' }] };
  assert.equal(hasDetailPage(rich), true);
});
test('状态颜色：红/橙/灰/蓝/绿', () => {
  assert.equal(STATUS_META['confirmed-stopped'].tone, 'red'); assert.equal(STATUS_META['suspected-runaway'].tone, 'orange');
  assert.equal(STATUS_META['site-down'].tone, 'grey'); assert.equal(STATUS_META['domain-changed'].tone, 'blue'); assert.equal(STATUS_META.recovered.tone, 'green'); assert.equal(STATUS_META.pending.tone, 'grey');
});
test('查询：名称、别名、域名、历史域名、筛选', () => {
  const r = { ...base, aliases: ['旧名'], englishName: 'Sample', currentDomain: 'new.example.net', slug: undefined };
  const f = (o) => searchRecords([r], { q: '', status: '', type: '', year: '', since: '', ...o });
  assert.equal(f({ q: '示例' }).length, 1); assert.equal(f({ q: '旧名' }).length, 1); assert.equal(f({ q: 'sample' }).length, 1);
  assert.equal(f({ q: 'https://example.com/login' }).length, 1); assert.equal(f({ q: 'sub.example.com' }).length, 1); assert.equal(f({ q: 'new.example.net' }).length, 1);
  assert.equal(f({ q: 'other.org' }).length, 0); assert.equal(f({ status: 'abnormal' }).length, 1); assert.equal(f({ status: 'recovered' }).length, 0);
  assert.equal(f({ year: '2026' }).length, 1); assert.equal(f({ year: '2025' }).length, 0); assert.equal(f({ since: '2026-12-05' }).length, 0); assert.equal(f({ since: '2026-11-30' }).length, 1);
  assert.equal(queryHost('不是域名'), null);
});
test('收录品牌匹配：查不到风险记录也不判定安全', () => {
  const tr = [{ name: '飞V', names: ['飞V', 'FlyV'], hosts: ['flyv.site'], opsLabel: '', basis: '', checked: '', slug: 'flyv' }];
  assert.equal(matchTracked(tr, 'flyv').length, 1); assert.equal(matchTracked(tr, 'flyv.site').length, 1); assert.equal(matchTracked(tr, 'x.example.com').length, 0);
});
