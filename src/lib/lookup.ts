export type Rec = { slug: string; name: string; names: string[]; hosts: string[]; status: string; official: string; promo: string; checked: string; access: string; gaps: string };
const norm = (s: string) => s.toLowerCase().replace(/[\s（）()_-]/g, '');
export function lookup(records: Rec[], query: string): Rec[] {
  let q = query.trim();
  if (!q) return [];
  if (/^https?:\/\//i.test(q)) { try { q = new URL(q).hostname; } catch { return []; } }
  if (q.includes('.')) return records.filter((r) => r.hosts.includes(q.toLowerCase()));
  const n = norm(q);
  if (!n) return [];
  return records.filter((r) => r.names.some((x) => norm(x).includes(n)));
}
