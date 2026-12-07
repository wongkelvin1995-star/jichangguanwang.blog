// 风险记录批量导入与校验。
// 用法：
//   node scripts/import-risk-records.mjs                 只校验 data/risk-records/records.json 并生成 src/data/generated/risk-records.json
//   node scripts/import-risk-records.mjs 新名单.json      合并（按 id 新增或更新）一个 JSON 数组文件
//   node scripts/import-risk-records.mjs 新名单.csv       合并 CSV（表头见 docs/risk-records-import.md）
// 校验不通过时不会写入任何文件。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { validateRecords } from '../src/lib/risk-validate.ts';

const STORE = 'data/risk-records/records.json';
const OUT = 'src/data/generated/risk-records.json';
const today = new Date().toISOString().slice(0, 10);

function parseCsv(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x !== '')) rows.push(row); row = []; }
    else cur += c;
  }
  row.push(cur); if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}
const list = (s) => (s ? s.split('|').map((x) => x.trim()).filter(Boolean) : []);
const pairs = (s) => (s ? s.split('||').map((x) => x.trim()).filter(Boolean) : []);
function fromCsv(text) {
  const [head, ...rows] = parseCsv(text.replace(/^﻿/, ''));
  return rows.map((cells) => {
    const o = Object.fromEntries(head.map((h, i) => [h.trim(), (cells[i] ?? '').trim()]));
    return {
      id: o.id, slug: o.slug || undefined, brandName: o.brandName, englishName: o.englishName || undefined, aliases: list(o.aliases), previousDomains: list(o.previousDomains), currentDomain: o.currentDomain || undefined,
      operationalStatus: o.operationalStatus, riskType: o.riskType, firstReportedAt: o.firstReportedAt, lastOperationalAt: o.lastOperationalAt || undefined, lastVerifiedAt: o.lastVerifiedAt,
      summary: o.summary, evidence: pairs(o.evidence).map((e) => { const [description, date] = e.split('::'); return { description, date: date || undefined }; }),
      sources: pairs(o.sources).map((s) => { const [label, url, date] = s.split('::'); return { label, url: url || undefined, date: date || undefined }; }),
      verificationStatus: o.verificationStatus || 'pending', recoveryStatus: o.recoveryStatus || 'none', correctionStatus: o.correctionStatus || 'none',
      updateHistory: [{ date: o.lastVerifiedAt, note: '批量导入' }], detail: false
    };
  });
}

const store = JSON.parse(readFileSync(STORE, 'utf8').replace(/^﻿/, ''));
const arg = process.argv[2];
let merged = store;
if (arg) {
  const text = readFileSync(arg, 'utf8');
  const incoming = arg.toLowerCase().endsWith('.csv') ? fromCsv(text) : JSON.parse(text.replace(/^﻿/, ''));
  if (!Array.isArray(incoming)) throw new Error('导入文件必须是数组');
  const map = new Map(store.map((r) => [r.id, r]));
  for (const r of incoming) {
    const old = map.get(r.id);
    map.set(r.id, old ? { ...r, updateHistory: [...(old.updateHistory ?? []), ...(r.updateHistory ?? []).filter((h) => !(old.updateHistory ?? []).some((x) => x.date === h.date && x.note === h.note))] } : r);
  }
  merged = [...map.values()];
}
const { errors, warnings } = validateRecords(merged, today);
warnings.forEach((w) => console.warn('警告：' + w));
if (errors.length) { console.error(`校验失败（${errors.length} 项），未写入：\n- ` + errors.join('\n- ')); process.exit(1); }
mkdirSync('src/data/generated', { recursive: true });
if (arg) writeFileSync(STORE, JSON.stringify(merged, null, 2) + '\n');
writeFileSync(OUT, JSON.stringify(merged, null, 1) + '\n');
console.log(`风险记录：${merged.length} 条（${arg ? '已合并导入' : '仅校验'}）`);
