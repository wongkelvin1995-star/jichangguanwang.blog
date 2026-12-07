import { brands } from './brands';
import { accessFor } from '../data/domains';
import type { Known } from './url-analyze';

export const knownHosts: Known[] = brands.flatMap((b) => {
  const list: Known[] = [];
  if (b.officialHost) list.push({ host: b.officialHost, brand: b.name, kind: b.status === 'verified' ? '品牌官网（站长已确认）' : '品牌资料提供的官网（未独立核实）' });
  if (b.promoHost) list.push({ host: b.promoHost, brand: b.name, kind: '现行资料中的推广入口' });
  if (b.finalPromoHost && b.finalPromoHost !== b.promoHost) list.push({ host: b.finalPromoHost, brand: b.name, kind: `推广入口在 ${b.record.checked} 检查时的跳转终点` });
  for (const c of b.changes) {
    list.push({ host: c.oldHost, brand: b.name, kind: '旧版资料中的历史推广入口（不建议使用）' });
    const f = accessFor(c.oldHost)?.finalUrl; const h = f ? new URL(f).hostname : null;
    if (h && h !== c.oldHost) list.push({ host: h, brand: b.name, kind: '历史入口在检查时的跳转终点' });
  }
  return list;
});
