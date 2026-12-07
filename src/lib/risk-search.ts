// 跑路机场名单查询：纯函数，浏览器与单元测试共用。
export type SearchRecord = {
  id: string; slug?: string; brandName: string; englishName?: string; aliases: string[]; previousDomains: string[]; currentDomain?: string;
  operationalStatus: string; riskType: string; firstReportedAt: string; lastVerifiedAt: string; summary: string; hasDetail?: boolean;
};
export type Filters = { q: string; status: string; type: string; year: string; since: string };
export type Tracked = { name: string; names: string[]; hosts: string[]; opsLabel: string; basis: string; checked: string; slug: string };

const norm = (s: string) => s.toLowerCase().replace(/[\s（）()_·-]/g, '');
export function queryHost(q: string): string | null {
  const t = q.trim().toLowerCase();
  if (!t) return null;
  if (/^https?:\/\//.test(t)) { try { return new URL(t).hostname; } catch { return null; } }
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(t) ? t : null;
}
const hostMatch = (host: string, domain: string) => host === domain || host.endsWith('.' + domain);

export function searchRecords(records: SearchRecord[], f: Filters): SearchRecord[] {
  const host = queryHost(f.q); const n = norm(f.q);
  return records.filter((r) => {
    if (f.status && r.operationalStatus !== f.status) return false;
    if (f.type && r.riskType !== f.type) return false;
    if (f.year && !r.firstReportedAt.startsWith(f.year)) return false;
    if (f.since && r.lastVerifiedAt < f.since) return false;
    if (!f.q.trim()) return true;
    if (host) return [r.currentDomain, ...r.previousDomains].filter(Boolean).some((d) => hostMatch(host, d!.toLowerCase()));
    return [r.brandName, r.englishName, ...r.aliases].filter(Boolean).some((x) => norm(x!).includes(n));
  });
}

export function matchTracked(tracked: Tracked[], q: string): Tracked[] {
  const host = queryHost(q); const n = norm(q);
  if (!q.trim()) return [];
  return tracked.filter((t) => (host ? t.hosts.some((h) => hostMatch(host, h)) : t.names.some((x) => norm(x).includes(n))));
}
