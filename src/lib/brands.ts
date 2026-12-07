import data from '../data/generated/brands.json';
import { research } from '../data/research';
import { accessFor, describeAccess, finalHost, domainChanges, ACCESS_DATE } from '../data/domains';
import { testsFor } from '../data/speedtests';
import { officialHosts, OFFICIAL_BASIS, OFFICIAL_CONFIRMED_AT } from '../data/official';

export const SOURCE_DATE = '2026-12-05';
export const STATUS = {
  verified: { label: '来源已核实', desc: '站长已确认该地址为品牌官方网站（确认日期见各品牌页），本站同时做了访问检查。本站未另行取得可公开引用的品牌公告，依据在各品牌页中如实注明。' },
  provided: { label: '品牌资料提供', desc: '资料中写出了官网地址，但没有确认或其他独立依据。' },
  pending: { label: '官网待核实', desc: '资料只提供了推广入口，没有给出独立的官网地址。' }
} as const;
export type StatusKey = keyof typeof STATUS;

export const brands = data.map((b) => {
  const officialHost = officialHosts[b.slug] ?? b.officialHost ?? null;
  const officialUrl = officialHost ? `https://${officialHost}/` : null;
  const status: StatusKey = officialHosts[b.slug] ? 'verified' : b.officialUrl ? 'provided' : 'pending';
  const tests = testsFor(b.slug);
  const changes = domainChanges.filter((c) => c.slug === b.slug);
  const visited = officialHost || b.promoHost;
  return {
    ...b,
    officialHost,
    officialUrl,
    name: b.nameZh!,
    research: research[b.slug],
    status,
    tests,
    changes,
    finalPromoHost: finalHost(b.promoHost),
    record: {
      origin: `站长 ${SOURCE_DATE} 版品牌资料（${b.file}）；官网地址由站长于 ${OFFICIAL_CONFIRMED_AT} 提供并确认`,
      claimed: officialHost || '资料未提供独立官网地址',
      visited: visited!,
      final: finalHost(visited) || '本次未取得',
      officialAccess: officialHost ? describeAccess(officialHost) : null,
      promoAccess: describeAccess(b.promoHost),
      evidence: status === 'verified' ? OFFICIAL_BASIS : '未取得可独立对照的品牌公告',
      checked: ACCESS_DATE,
      method: '站长确认官网地址；本站对域名根路径做一次访问检查并记录跳转与页面标题。未登录、未注册、未付款。',
      accessOk: accessFor(visited)?.ok ?? false
    }
  };
});
export type Brand = (typeof brands)[number];
export const bySlug = (slug: string) => brands.find((b) => b.slug === slug)!;
export const yuan = (n: number | null | undefined) => (n == null ? '—' : `¥${n}`);
export const subLabel = (b: Brand) => (b.subscriptionMode === 'after-purchase' ? '购买套餐后联系客服开通' : b.subscriptionMode === 'ask-support' ? '需联系客服获取' : '资料未说明');
export const initial = (b: Brand) => b.name.slice(0, 1).toUpperCase();
export const counts = {
  brands: brands.length,
  verified: brands.filter((b) => b.status === 'verified').length,
  provided: brands.filter((b) => b.status === 'provided').length,
  pending: brands.filter((b) => b.status === 'pending').length,
  withTests: brands.filter((b) => b.tests.length).length
};
