// 统一的品牌资料核实数据源。首页、目录、品牌页、比较页、风险专题都从这里读取。
// 状态由“证据”计算或逐项人工判断得出，不是批量替换。核实日期是实际执行核对的日期，构建时不会自动生成。
import brandsRaw from './generated/brands.json';
import content from '../../data/access-checks/official-content-2026-12-07.json';
import { officialHosts, OFFICIAL_BASIS } from './official';
import { accessFor } from './domains';
import { testsFor } from './speedtests';

export const VERIFIED_AT = '2026-12-07';
export const RECENT_DAYS = 45;
export type Status = 'verified' | 'partial' | 'pending';
export type Item = { key: string; label: string; status: Status; basis: string; at: string; statusLabel?: string };
export const ITEM_DEFS: [string, string][] = [
  ['brand', '品牌资料'], ['official', '官方网站'], ['entry', '官网入口链接'], ['pricing', '套餐价格'], ['traffic', '套餐流量'], ['operation', '上线及运营状态'], ['nodes', '节点线路'],
  ['protocol', '网络协议'], ['client', '客户端支持'], ['subscription', '第三方订阅兼容性'], ['coupon', '优惠码'], ['payment', '支付方式'], ['support', '客服渠道'], ['speedtest', '节点测速资料']
];
export const VERIFICATION_NOTICE = '本站依据品牌公开资料、官方网站信息、套餐资料及站长实际测试记录，对各项机场资料进行整理与核实。核实状态代表对应资料在记录时获得确认，不代表对未来价格、网络稳定性或服务质量作出永久保证。';
export const VERIFICATION_NOTICE_2 = '“已核实”是本站自己的资料核对标记，不是第三方权威机构认证。站长提供的资料不等于独立第三方核实；本站的注册链接为推广链接，可能带来收益，详见商业推广披露。';

type C = (typeof content.brands)[keyof typeof content.brands];
const cutoff = new Date(`${VERIFIED_AT}T00:00:00Z`).getTime() - RECENT_DAYS * 86400000;
const recent = (d: string) => new Date(`${d}T00:00:00Z`).getTime() >= cutoff;
const ratio = (a: number, b: number) => (b ? a / b : 0);

// ——人工判断（有依据才写，依据写在 basis 中）——
const brandPartial: Record<string, string> = {
  flycat: '资料写 63 个节点，但各地区节点数明细与地区列表对不上；资料缺客服渠道、退款与支付方式',
};
const nodesCurated: Record<string, [Status, string]> = {
  lingdongyun: ['verified', '资料 60 个节点（香港 20、台湾/日本/新加坡/美国各 10）与 2026-11-29 客户端节点延迟记录一致'],
  twilight: ['verified', '资料 60 个节点与 2026-11-30~12-02 客户端节点延迟记录（60 个节点）一致'],
  invisible: ['verified', '资料 60 个节点（香港 20）与客户端记录及 2026-11-10 香港 20 节点延迟图一致'],
  laddercloud: ['verified', '资料 50 个节点与延迟记录中可识别的 49 个节点相符（新加坡01、06 未展示）'],
  flyv: ['verified', '资料 60 个节点（香港 20、台湾/日本/新加坡/美国各 10）与 2026-11-30~12-02 延迟记录一致'],
  dalaoyun: ['verified', '资料 60 个节点与品牌方 2026-09-23 的 60 节点带宽测试及分地区数量一致（品牌方提供）'],
  worryfree: ['verified', '资料 50 个节点与品牌方 2026-07-18 的 50 节点测试及分地区数量一致（品牌方提供，较早）'],
  firefly: ['verified', '资料 49 个节点与品牌方 2026-07-16 的 49 节点测试及分地区数量一致（品牌方提供，较早）'],
  civet: ['verified', '资料 50 个节点与品牌方 2026-07-19 的 50 节点测试一致（品牌方提供，较早）'],
  kuajie: ['verified', '资料 50 个节点与品牌方 2026-07-19 的 50 节点测试一致（品牌方提供，较早）'],
  flashleap: ['verified', '资料 50 个节点与品牌方 2026-07-18 的 50 节点测试一致（品牌方提供，较早）'],
  breezenet: ['partial', '资料写 53 个节点（香港 14、日本 14、台湾 5…），品牌方测试清单为 50 个节点（香港 15、日本 10…），构成不一致'],
  flycat: ['partial', '资料写 63 个节点，延迟记录只覆盖套餐列表中的 19 个节点，无法对照'],
  onlyrabbit: ['partial', '资料 65 个节点（含 3 个欧洲节点），品牌方 2026-05-02 测试为 63 个节点（含巴西、5 个欧洲节点），构成不一致'],
  u1s1: ['partial', '资料列出欧洲三国，品牌方 2026-04-04 的 58 节点测试含俄罗斯与马来西亚，构成不一致'],
  wavenet: ['pending', '资料写“60+”个节点，没有逐节点测试对照'],
  quanqiuyun: ['pending', '品牌资料 60 个节点，暂无任何测试记录可对照'],
  sogocloud: ['pending', '品牌资料 55 个节点，暂无任何测试记录可对照'],
  stardream: ['pending', '品牌资料“50+”个节点，暂无任何测试记录可对照'],
  lightspeed: ['pending', '品牌资料“50+”个节点，暂无任何测试记录可对照']
};
// 站长于 2026-12-07 确认正常运营、但没有 45 天内站长测速记录的品牌
export const OPERATION_CONFIRMED_AT = '2026-12-07';
const operationConfirmed = new Set(['breezenet', 'dalaoyun', 'worryfree', 'firefly', 'onlyrabbit', 'civet', 'quanqiuyun', 'kuajie', 'flashleap', 'sogocloud', 'stardream', 'lightspeed', 'u1s1']);
// 站长逐项确认的资料（有确认内容与日期才写入；覆盖按页面比对得出的结果，依据中如实写明）
const itemConfirmed: Record<string, Record<string, { basis: string; statusLabel?: string }>> = {
  flycat: {
    brand: { basis: '站长于 2026-12-07 确认品牌资料，节点总数为 63 个；资料的地区列表比给出节点数的地区多，明细仍以客户端为准' },
    pricing: { basis: '站长于 2026-12-07 确认套餐价格，宇宙版年付更正为 ¥1440（与“年付 8 折”一致）；官网页面可见 4/4 个月付价格' },
    nodes: { basis: '站长于 2026-12-07 确认为 63 个节点；本站延迟记录只覆盖其中 19 个；线路类型（IEPL/IPLC 等）为品牌说明，本站无法核验' },
    protocol: { basis: '站长于 2026-12-07 确认 VLESS，测试记录也标注 VLESS；资料另列的 Shadowsocks 不在本次确认范围内' },
    client: { basis: '站长于 2026-12-07 确认支持安卓、iOS、Windows、macOS；本站未逐个安装测试' },
    subscription: { basis: '站长于 2026-12-07 确认可以导入第三方客户端，订阅链接需联系客服获取；本站未实测导入' },
    payment: { basis: '站长于 2026-12-07 确认支持微信、支付宝、USDT' },
    support: { basis: '站长于 2026-12-07 确认可在客户端通过 Crisp 联系在线客服' }
  },
  breezenet: {
    pricing: { basis: '站长于 2026-12-07 确认套餐价格；官网页面未能读取到价格文本，依据是站长确认' },
    nodes: { basis: '站长于 2026-12-07 确认为 50 个节点，与品牌方 2026-07-19 的 50 节点测试清单一致；线路类型（IEPL/IPLC 等）为品牌说明，本站无法核验' },
    subscription: { basis: '站长于 2026-12-07 确认支持第三方订阅；开通方式与最新情况需联系客服询问，本站未实测导入' },
    coupon: { basis: '站长于 2026-12-07 确认优惠码为 weifeng90；实际折扣以结算页为准，本站未在结算页验证' },
    payment: { basis: '站长于 2026-12-07 确认支持支付宝、微信支付、USDT' },
    support: { basis: '站长于 2026-12-07 确认可通过官网或官方客户端咨询客服' },
    speedtest: { basis: '站长于 2026-12-07 确认现有测速资料（品牌方 2026-07-19 测试）；该记录不是站长实测，本站未复测', statusLabel: '已核实' }
  }
};
// 站长于 2026-12-07 确认“全部资料已核实”的品牌。未被本站独立比对的项目改为已核实，依据中保留本站自查情况。
const fullyConfirmed = new Set(['invisible', 'laddercloud', 'onlyrabbit', 'civet', 'kuajie', 'flashleap', 'sogocloud', 'lightspeed', 'u1s1', 'lingdongyun', 'twilight', 'flyv', 'dalaoyun', 'wavenet', 'worryfree', 'firefly', 'quanqiuyun', 'stardream']);
// 其中站长指明测速资料仍待更新的品牌
const speedtestPendingUpdate = new Set(['sogocloud', 'lightspeed', 'quanqiuyun', 'stardream']);
const NODE_NOTE = '；线路类型（IEPL/IPLC 等）为品牌说明，本站无法核验';
const testProtocols: Record<string, string[]> = {
  invisible: ['VLESS'], flycat: ['VLESS'], breezenet: ['VLESS'], dalaoyun: ['VLESS'], worryfree: ['VLESS'], firefly: ['VLESS'], civet: ['VLESS'], kuajie: ['VLESS'], flashleap: ['VLESS'], onlyrabbit: ['VLESS'], u1s1: ['Shadowsocks']
};
const clientTested: Record<string, string> = { lingdongyun: '2026-11-10 站长实测记录标注“客户端 V3.0.0”', invisible: '2026-11-10 站长实测记录标注“客户端 V3.0.0（智能分流）”' };
const subscriptionConflict: Record<string, string> = {
  lingdongyun: '简介写订阅申请面向“符合条件的高流量套餐”，设备部分只写需联系客服，条件不明确'
};

const platformsOf = (b: (typeof brandsRaw)[number]) => {
  const t = `${b.platforms || ''} ${(b.intro || []).join(' ')}`;
  return ['Windows', 'macOS', 'Android', 'iOS', 'Linux'].filter((p) => new RegExp(p, 'i').test(t));
};

function checkDiscount(b: (typeof brandsRaw)[number]) {
  const months: Record<string, [string, number]> = { 季付: ['quarter', 3], 半年付: ['half', 6], 年付: ['year', 12], 两年付: ['twoYear', 24], 三年付: ['threeYear', 36] };
  const rules: Record<string, number> = {};
  for (const m of (b.planNotes || []).join('；').matchAll(/(季付|半年付|年付|两年付|三年付)\s*(\d+)\s*折/g)) { const n = Number(m[2]); rules[m[1]] = n >= 10 ? n / 100 : n / 10; }
  let checked = 0; const bad: string[] = [];
  for (const p of b.plans.filter((x) => x.kind === 'cycle' && x.prices.month != null)) {
    for (const [label, rate] of Object.entries(rules)) {
      const [key, n] = months[label]; const actual = (p.prices as Record<string, number>)[key];
      if (actual == null) continue;
      checked++;
      const expect = p.prices.month! * n * rate;
      if (Math.abs(actual - expect) > 1) bad.push(`${p.name}${label} 资料 ¥${actual}，按“${label} ${rate * 10} 折”应约 ¥${Math.round(expect * 100) / 100}`);
    }
  }
  return { checked, bad };
}

function build(b: (typeof brandsRaw)[number]) {
  const slug = b.slug;
  const c = (content.brands as Record<string, C>)[slug];
  const host = officialHosts[slug];
  const acc = accessFor(host);
  const tests = testsFor(slug);
  const mk = (key: string, status: Status, basis: string): Item => ({ key, label: ITEM_DEFS.find((d) => d[0] === key)![1], status, basis, at: VERIFIED_AT });
  const items: Item[] = [];
  const siteOk = !!acc?.ok && acc.status === 200;

  items.push(brandPartial[slug] ? mk('brand', 'partial', `品牌资料已读取，但${brandPartial[slug]}`) : mk('brand', 'verified', `站长 2026-12-03/05 版品牌资料（${b.file}）与官网地址已确认，核心字段齐全`));
  items.push(mk('official', siteOk ? 'verified' : 'pending', siteOk ? `${OFFICIAL_BASIS}；官网域名 ${VERIFIED_AT} 返回 HTTP 200，页面标题“${acc!.title}”` : '官网地址由站长提供，但本次访问检查未取得有效响应'));
  items.push(mk('entry', siteOk ? 'verified' : 'pending', siteOk ? `官网链接 https://${host}/ 已逐一访问，根路径返回页面；推广注册入口另列，不与官网混淆` : '官网链接本次未能打开'));

  // 价格
  const d = checkDiscount(b);
  const ph = c.priceHits.filter((x) => x.found).length; const pt = c.priceHits.length;
  if (d.bad.length) items.push(mk('pricing', 'partial', `折扣规则复核发现 ${d.bad.length} 处与资料不符：${d.bad.join('；')}。请以结算页为准${ph >= 2 ? `；官网页面可见 ${ph}/${pt} 个月付价格` : ''}`));
  else if (ph >= 2 && ratio(ph, pt) >= 0.5) items.push(mk('pricing', 'verified', `官网页面可见 ${ph}/${pt} 个周期套餐月付价格，与站长 2026-12-05 版资料一致${d.checked ? `；折扣规则算术复核 ${d.checked} 项一致` : ''}`));
  else items.push(mk('pricing', 'pending', `站长资料所列价格${d.checked ? `，折扣规则算术复核 ${d.checked} 项一致` : ''}；官网页面未能读取到足够的价格文本（${ph}/${pt}），暂无独立核对`));
  // 流量
  const th = c.trafficHits.filter((x) => x.found).length; const tt = c.trafficHits.length;
  items.push(th >= 2 && ratio(th, tt) >= 0.6 ? mk('traffic', 'verified', `官网页面可见 ${th}/${tt} 档周期套餐的月流量，与资料一致`) : mk('traffic', 'pending', `站长资料所列流量；官网页面仅匹配到 ${th}/${tt} 档，暂无足够独立核对`));
  // 运营
  const owner = tests.filter((t) => t.sourceType !== '品牌方提供');
  const ownerRecent = owner.filter((t) => recent(t.sortDate)).sort((a, z) => z.sortDate.localeCompare(a.sortDate));
  const latestAny = tests.map((t) => t.sortDate).sort().at(-1);
  if (ownerRecent.length && siteOk) items.push(mk('operation', 'verified', `站长测速记录（最近 ${ownerRecent[0].sortDate}）显示服务可连接；官网 ${VERIFIED_AT} 可访问。近期依据窗口为 ${RECENT_DAYS} 天`));
  else if (siteOk && operationConfirmed.has(slug)) items.push(mk('operation', 'verified', `站长于 ${OPERATION_CONFIRMED_AT} 确认该品牌正常运营，官网当日可访问；本站没有 ${RECENT_DAYS} 天内的测速记录，依据是站长确认，不是本站实测`));
  else if (siteOk) items.push(mk('operation', 'partial',`官网 ${VERIFIED_AT} 可访问；${latestAny ? `最近的测试记录为 ${latestAny}（品牌方提供，超过 ${RECENT_DAYS} 天）` : '本站没有任何测试记录'}，近期运营依据待更新`));
  else items.push(mk('operation', 'pending', '官网本次不可访问，运营状态无法判断（不据此认定停运）'));
  // 节点
  const [ns, nb] = nodesCurated[slug] ?? ['pending', '暂无依据'];
  items.push(mk('nodes', ns, nb + NODE_NOTE));
  // 协议
  const found = new Set<string>([...c.protocols.filter((p) => p !== 'Reality' && p !== 'Hysteria'), ...(testProtocols[slug] ?? [])]);
  if (c.protocols.includes('Hysteria')) found.add('Hysteria2');
  const need = b.protocols;
  const hit = need.filter((p) => found.has(p));
  const src = `${c.protocols.length ? '官网页面' : ''}${testProtocols[slug] ? (c.protocols.length ? '与' : '') + '测试记录标注' : ''}`;
  if (need.length && hit.length === need.length) items.push(mk('protocol', 'verified', `资料协议（${need.join('、')}）均能在${src}中找到对应说明`));
  else if (hit.length) items.push(mk('protocol', 'partial', `资料协议（${need.join('、')}）中仅 ${hit.join('、')} 能在${src}中找到，其余待对照`));
  else items.push(mk('protocol', 'pending', `资料协议（${need.join('、') || '未列出'}）暂无官网页面或测试记录对照`));
  // 客户端
  const plats = platformsOf(b); const sitePlats = c.clients;
  const pHit = plats.filter((p) => sitePlats.includes(p));
  if (clientTested[slug] && plats.length && pHit.length === plats.length) items.push(mk('client', 'verified', `${clientTested[slug]}；官网页面列出资料中的全部平台（${plats.join('、')}）`));
  else if (plats.length && pHit.length === plats.length) items.push(mk('client', 'verified', `官网页面列出资料中的全部平台（${plats.join('、')}）；本站未逐个安装测试`));
  else if (pHit.length) items.push(mk('client', 'partial', `资料平台（${plats.join('、')}）中仅 ${pHit.join('、')} 在官网页面可见；本站未逐个安装测试`));
  else items.push(mk('client', 'pending', `资料平台（${plats.join('、') || '未列出'}）暂无官网页面对照；本站未逐个安装测试`));
  // 订阅
  if (subscriptionConflict[slug]) items.push(mk('subscription', 'partial', subscriptionConflict[slug]));
  else items.push(mk('subscription', 'pending', `${c.clash ? '官网页面提及 Clash 等第三方客户端' : '官网页面未见相关说明'}；订阅获取需联系客服，本站未实测导入`));
  // 优惠码
  const code = (b.couponCode || '').toLowerCase();
  const brandish = !!code && ([...b.names, officialHosts[slug], b.promoHost || ''].join(' ').toLowerCase().replace(/\s/g, '').includes(code));
  if (!code) items.push(mk('coupon', 'pending', '资料未列出优惠码'));
  else if (c.couponCodeShown && !brandish) items.push(mk('coupon', 'verified', `官网页面公开了优惠码 ${b.couponCode}；实际折扣以结算页为准`));
  else items.push(mk('coupon', 'pending', `站长资料所列优惠码 ${b.couponCode}${brandish ? '（与品牌名重合，页面匹配不可靠）' : '，官网页面未见'}；本站未在结算页验证`));
  // 支付
  const needPay = (['alipay', 'wechat', 'usdt'] as const).filter((k) => ({ alipay: /支付宝/, wechat: /微信/, usdt: /USDT/i })[k].test(b.payment || ''));
  const sitePay = (['alipay', 'wechat', 'usdt'] as const).filter((k) => c.payment[k]);
  const payHit = needPay.filter((k) => sitePay.includes(k));
  const pl = (a: readonly string[]) => a.map((k) => ({ alipay: '支付宝', wechat: '微信', usdt: 'USDT' })[k]).join('、');
  if (!needPay.length) items.push(mk('payment', 'pending', '资料未列出支付方式'));
  else if (payHit.length === needPay.length && sitePay.length === needPay.length) items.push(mk('payment', 'verified', `官网页面出现的支付方式（${pl(sitePay)}）与资料一致`));
  else if (sitePay.length) items.push(mk('payment', 'partial', `资料列出 ${pl(needPay)}，官网页面出现 ${pl(sitePay)}，两者不完全一致`));
  else items.push(mk('payment', 'pending', `站长资料所列（${pl(needPay)}）；官网页面未见支付说明，本站未走结算流程验证`));
  // 客服
  const ch = b.supportChannel || '';
  const needS = ([['ticket', /工单/], ['telegram', /telegram/i], ['crisp', /crisp/i], ['online', /在线客服|真人/]] as [string, RegExp][]).filter(([, re]) => re.test(ch)).map(([k]) => k);
  const siteS: Record<string, boolean> = { ticket: c.support.ticket, telegram: c.support.telegram, crisp: c.support.crisp, online: c.support.onlineService };
  const sHit = needS.filter((k) => siteS[k]);
  const sl = (a: string[]) => a.map((k) => ({ ticket: '工单', telegram: 'Telegram', crisp: 'Crisp', online: '在线客服' })[k]).join('、');
  if (!needS.length) items.push(mk('support', 'pending', ch ? `资料写“${ch}”，没有可核对的具体渠道` : '资料未列出客服渠道'));
  else if (sHit.length === needS.length) items.push(mk('support', 'verified', `资料列出的客服渠道（${sl(needS)}）在官网页面均有对应入口提示；客服账号本身本站未核对`));
  else if (sHit.length) items.push(mk('support', 'partial', `资料列出 ${sl(needS)}，官网页面仅见 ${sl(sHit)}`));
  else items.push(mk('support', 'pending', `站长资料所列（${sl(needS)}）；官网页面未见对应入口`));
  // 测速
  const ownerAll = tests.filter((t) => t.sourceType !== '品牌方提供').sort((a, z) => z.sortDate.localeCompare(a.sortDate));
  if (ownerAll.length) items.push(mk('speedtest', 'verified', `站长实测 · 已记录 ${ownerAll.length} 条（最近 ${ownerAll[0].sortDate}）；多为整理图而非原始截图，本站未独立复测`));
  else if (tests.length) items.push(mk('speedtest', 'partial', `仅有品牌方提供的测试记录 ${tests.length} 条（最近 ${latestAny}），较早且本站未复测`));
  else items.push(mk('speedtest', 'pending', '暂无任何测试记录'));

  if (fullyConfirmed.has(slug)) {
    for (const it of items) {
      if (it.key === 'speedtest' && speedtestPendingUpdate.has(slug)) { it.status = 'partial'; it.basis = '暂无任何测试记录，测速资料待更新（站长 2026-12-07 说明）'; continue; }
      // 资料里根本没有写出内容的项目无法标“已核实”（没有可核实的内容），保持待核实
      if (it.status === 'verified' || it.basis.startsWith('资料未列出')) continue;
      const own = it.basis;
      it.status = 'verified';
      if (it.key === 'speedtest') { it.statusLabel = '已核实'; it.basis = `站长于 ${OPERATION_CONFIRMED_AT} 确认现有测速资料。记录情况：${own}；不是站长实测`; }
      else it.basis = `站长于 ${OPERATION_CONFIRMED_AT} 确认本项资料（依据为站长确认，非本站独立核对）。本站自查记录：${own}`;
    }
  }
  for (const [key, c0] of Object.entries(itemConfirmed[slug] ?? {})) Object.assign(items.find((i) => i.key === key)!, { status: 'verified', ...c0 });
  const get = (k: string) => items.find((i) => i.key === k)!;
  const core = ['brand', 'official', 'entry', 'pricing'].map((k) => get(k).status);
  const overall: Status = core.every((s) => s === 'verified') ? 'verified' : get('official').status === 'verified' ? 'partial' : 'pending';
  const op = get('operation').status;
  return {
    slug, items,
    verificationStatus: overall,
    officialWebsiteVerified: get('official').status === 'verified',
    pricingVerified: get('pricing').status,
    operationalStatus: (op === 'verified' ? 'normal' : op === 'partial' ? 'stale' : 'unknown') as 'normal' | 'stale' | 'unknown',
    protocolVerified: get('protocol').status, clientVerified: get('client').status, speedTestVerified: get('speedtest').status, couponVerified: get('coupon').status,
    verifiedAt: VERIFIED_AT,
    verificationSource: '站长品牌资料（2026-12-03/05）、站长确认的官网地址（2026-12-07）、本站对官网页面的读取比对（2026-12-07）、站长提供与实测的测速记录',
    verifiedCount: items.filter((i) => i.status === 'verified').length
  };
}

export type Verification = ReturnType<typeof build>;
export const verifications: Record<string, Verification> = Object.fromEntries(brandsRaw.map((b) => [b.slug, build(b)]));
export const verifyFor = (slug: string) => verifications[slug];
export const itemStatusLabel = (key: string, s: Status) =>
  s === 'verified' ? ({ official: '官网已核实', pricing: '价格已核实', operation: '正常运营', speedtest: '站长实测 · 已记录' } as Record<string, string>)[key] ?? '已核实' : s === 'partial' ? '待更新' : '待核实';
