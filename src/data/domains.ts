// 域名访问记录与变更档案。只记录有资料依据的内容。
import raw from '../../data/access-checks/2026-12-07.json';

export const ACCESS_DATE = '2026-12-07';
export type Access = { host: string; ok: boolean; status?: number; finalUrl?: string; title?: string; error?: string; chain: { url: string; status: number }[] };
export const accessResults = raw.results as Access[];
export const accessFor = (host: string | null) => accessResults.find((r) => r.host === host);

export function describeAccess(host: string | null): string {
  const r = accessFor(host);
  if (!r) return '本次未检查';
  if (!r.ok) return r.error === 'ENOTFOUND' ? '本次检查未能解析该域名（不能据此认定停运或仿冒）' : '本次检查未能完成连接（不能据此认定停运或仿冒）';
  const final = new URL(r.finalUrl!).hostname;
  return final === host ? `返回 HTTP ${r.status}，页面标题“${r.title || '无标题'}”` : `跳转至 ${final}，返回 HTTP ${r.status}，页面标题“${r.title || '无标题'}”`;
}
export const finalHost = (host: string | null) => {
  const r = accessFor(host);
  return r?.ok ? new URL(r.finalUrl!).hostname : null;
};

export type DomainChange = {
  slug: string; brand: string; kind: '推广入口域名';
  oldHost: string; newHost: string; oldSource: string; newSource: string;
  changeDate: string; announcement: string; checked: string;
};
const base = {
  kind: '推广入口域名' as const,
  changeDate: '确切日期不详（介于两版资料之间）',
  announcement: '未见品牌公告，变更原因未知',
  checked: ACCESS_DATE
};
const NEW_SRC = '站长 2026-12-03 提供的资料';
export const domainChanges: DomainChange[] = [
  { ...base, slug: 'breezenet', brand: '微风网络', oldHost: 'downloadshare.breezenetttt.sbs', newHost: 'edp01.breezenetaff.com', oldSource: '站长资料 2026-11-06 版与 11-09 版', newSource: NEW_SRC },
  { ...base, slug: 'laddercloud', brand: '梯子云', oldHost: 'varnexa.ladderaff.com', newHost: 'tiziy01.ladderaff.com', oldSource: '站长资料 2026-11-06 版', newSource: NEW_SRC },
  { ...base, slug: 'quanqiuyun', brand: '全球云', oldHost: 'sswdh.gcvipaff.com', newHost: 'n3oplhjnm.quanqiugttt1.club', oldSource: '站长资料 2026-11-06 版与 11-13 版', newSource: NEW_SRC },
  { ...base, slug: 'stardream', brand: '星岛梦', oldHost: 'kfccbb.xingdaomeng.com', newHost: 'vip05.xdmaffvip.com', oldSource: '站长资料 2026-11-06 版与 11-13 版', newSource: NEW_SRC },
  { ...base, slug: 'lightspeed', brand: '光速云', oldHost: 'mdlky.gsyaff.com', newHost: 'eszqd.guangzssytt.cyou', oldSource: '站长资料 2026-11-06 版与 11-13 版', newSource: NEW_SRC }
];

export const serviceChanges = [
  { date: '2026-11-06', title: '收录关于暂停第三方订阅链接的通知', detail: '站长资料中的通知称，因遭遇异常流量攻击，暂时停止提供第三方客户端订阅链接，改为推荐官网客户端。通知适用范围写为当时收录的 34 家，未附各品牌公告原文链接。' },
  { date: '2026-12-03', title: '品牌资料改版：订阅链接可向客服申请', detail: '12 月 3 日起的各品牌资料写明，订阅链接需联系客服获取（部分品牌写明购买套餐后开通）。是否开通以品牌客服当时答复为准。' },
  { date: '2026-12-03', title: '收录范围调整为 20 家', detail: '原资料库中编号 21–34 的 14 家标注为“暂不推荐，资料保留，不再更新”，本站未为其建立页面。' },
  { date: '2026-12-05', title: '首次域名访问检查', detail: '对 20 个现行推广入口、1 个品牌资料所列官网和 5 个旧版入口做了一次根路径访问检查。结果只反映当时本站所在网络环境。' },
  { date: '2026-12-07', title: '站长确认 20 个品牌官网', detail: '站长提供并确认 20 个品牌的官方网站地址（含飞V 原有的 flyv.site），核实状态全部更新为“官网已核实”。同日重做了访问检查：20 个官网和 20 个推广入口的根路径都能返回页面，5 个旧版入口中 1 个未能解析。依据为站长确认，本站未另行取得可公开引用的品牌公告。' },
  { date: '2026-12-07', title: '运营状态按站长确认更新', detail: '站长确认 13 个缺少近期测速记录的品牌正常运营，状态由“运营待更新”改为“正常运营”。依据是站长确认与官网可访问，不是本站实测。' },
  { date: '2026-12-07', title: '飞猫云套餐与服务资料更新', detail: '站长确认飞猫云宇宙版年付价格为 ¥1440（原资料写 ¥1360），并补充支持系统、支付方式与客户端内 Crisp 在线客服。' },
  { date: '2026-12-07', title: '9 个品牌资料经站长确认', detail: '站长确认隐形人、梯子云、唯兔云、灵猫网络、跨界云、闪跃、Sogo云、光速云、U1S1 的资料已核实（Sogo云与光速云的测速资料仍待更新）。依据为站长确认，品牌页保留本站自查记录；Sogo云订阅政策表述同步统一。' },
  { date: '2026-12-07', title: '其余 9 个品牌资料经站长确认', detail: '站长确认灵动云、暮光加速、飞V、大佬云、浪网、无忧连接、Firefly、全球云、星岛梦的资料已核实（全球云与星岛梦测速资料待更新）。资料中没有写出内容的项目仍保持待核实。依据为站长确认，品牌页保留本站自查记录。' }
];
