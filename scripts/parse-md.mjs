// 从 data/source/airports/*.md（站长原始资料，只读）生成 src/data/generated/brands.json
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'data/source/airports';
export const SLUGS = {
  '01': 'lingdongyun', '02': 'twilight', '03': 'breezenet', '04': 'flycat', '05': 'dalaoyun',
  '06': 'invisible', '07': 'laddercloud', '08': 'flyv', '09': 'wavenet', '10': 'worryfree',
  '11': 'firefly', '12': 'onlyrabbit', '13': 'civet', '14': 'quanqiuyun', '15': 'kuajie',
  '16': 'flashleap', '17': 'sogocloud', '18': 'stardream', '19': 'lightspeed', '20': 'u1s1'
};
const SECTION = /^([一二三四五六七八九十]+)、(.+)$/;

function splitSections(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const sections = {}; const intro = []; let key = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(SECTION);
    if (m && /^-{5,}/.test(lines[i + 1] || '')) { key = m[2].trim(); sections[key] = []; i++; continue; }
    (key ? sections[key] : intro).push(lines[i]);
  }
  return { intro, sections };
}
const clean = (arr = []) => arr.map((l) => l.trimEnd()).filter((l) => l.trim() && !/^[=-]{5,}$/.test(l.trim()));
const field = (lines, name) => {
  for (const l of lines) { const m = l.trim().match(new RegExp(`^${name}\\s*[：:]\\s*(.+)$`)); if (m) return m[1].trim(); }
  return null;
};

function parsePrices(s) {
  const out = {};
  for (const [k, label] of [['month', '月付'], ['quarter', '季付'], ['half', '半年付'], ['year', '年付'], ['twoYear', '两年付'], ['threeYear', '三年付']]) {
    const re = label === '年付' ? /(?<![半两三])年付\s*¥\s*([\d.]+)/ : new RegExp(`${label}\\s*¥\\s*([\\d.]+)`);
    const m = s.match(re); if (m) out[k] = Number(m[1]);
  }
  if (out.month === undefined) { const m = s.match(/¥\s*([\d.]+)\s*\/\s*月/); if (m) out.month = Number(m[1]); }
  if (out.year === undefined) { const m = s.match(/¥\s*([\d.]+)\s*\/\s*年/); if (m) out.year = Number(m[1]); }
  return out;
}

function parsePlans(lines) {
  const plans = []; const notes = []; let group = '';
  for (const raw of clean(lines)) {
    const line = raw.trim();
    if (!raw.startsWith(' ')) { group = line.replace(/[：:]$/, ''); continue; }
    if (group === '长周期') { notes.push(line); continue; }
    const idx = line.indexOf('：');
    if (idx < 0) { notes.push(line); continue; }
    const name = line.slice(0, idx).trim(); const rest = line.slice(idx + 1).trim();
    const kind = group.startsWith('周期') ? 'cycle' : group.startsWith('年付') ? 'yearly' : group.startsWith('不限时') ? 'traffic' : group.startsWith('独享') ? 'dedicated' : 'other';
    const tm = rest.match(/([\d.]+)\s*(TB|GB)/);
    const trafficGB = tm ? Math.round(Number(tm[1]) * (tm[2] === 'TB' ? 1000 : 1)) : null;
    const prices = parsePrices(rest);
    if (kind === 'traffic') { const m = rest.match(/¥\s*([\d.]+)/); if (m) { prices.once = Number(m[1]); delete prices.month; delete prices.year; } }
    if (kind === 'yearly') { delete prices.month; }
    plans.push({ kind, group, name, trafficGB, trafficLabel: tm ? `${tm[1]} ${tm[2]}` : '按需定制', prices, raw: rest });
  }
  return { plans, notes };
}

function parseTests(lines) {
  const blocks = []; let cur = null;
  for (const raw of clean(lines)) {
    const m = raw.match(/^【(.+?)】\s*(.*)$/);
    if (m) { cur = { label: m[1], when: m[2].trim(), lines: [] }; blocks.push(cur); }
    else if (cur) cur.lines.push(raw.trimEnd());
    else blocks.push((cur = { label: '资料状态', when: '', lines: [raw.trim()] }));
  }
  return blocks;
}

const protocolNames = ['Shadowsocks', 'VLESS', 'Trojan', 'Hysteria2'];

export function parseBrand(file, text) {
  const id = file.slice(0, 2);
  const { intro, sections } = splitSections(text);
  const base = clean(sections['基本信息']);
  const nodes = clean(sections['线路与节点']);
  const device = clean(sections['设备与客户端']);
  const media = clean(sections['流媒体与 AI']);
  const coupon = clean(sections['优惠码']);
  const support = clean(sections['客服与防骗']);
  const { plans, notes } = parsePlans(sections['套餐与价格']);
  const nameZh = field(base, '中文名');
  const en = field(base, '英文名') || field(base, '英文品牌');
  const alias = field(base, '别名');
  const promo = (field(base, '推广链接') || '').match(/https?:\/\/\S+/)?.[0] || null;
  const official = (field(base, '官网') || '').match(/https?:\/\/\S+/)?.[0] || null;
  const protoLine = field(nodes, '协议') || '';
  const subscription = field(device, '订阅链接获取');
  const introText = clean(intro).filter((l) => !/品牌资料$|｜/.test(l.slice(0, 40)) || l.length > 60);
  return {
    id, order: Number(id), slug: SLUGS[id], file,
    nameZh, nameEn: en, alias,
    names: [nameZh, ...(en ? en.split('/').map((s) => s.trim()) : []), alias].filter(Boolean),
    intro: introText,
    founded: field(base, '成立时间') || intro.join('').match(/成立于 (\d{4} 年 \d{1,2} 月)/)?.[1] || null,
    positioning: field(base, '品牌定位'),
    advantage: field(base, '最大优势'),
    advantageList: base.slice(base.findIndex((l) => l.startsWith('最大优势')) + 1).filter((l) => /^\d\./.test(l.trim())).map((l) => l.trim().replace(/^\d\.\s*/, '')),
    audience: field(base, '适合人群'),
    promoUrl: promo, promoHost: promo ? new URL(promo).hostname : null,
    officialUrl: official, officialHost: official ? new URL(official).hostname : null,
    nodes, regions: field(nodes, '节点地区'), lineType: field(nodes, '线路类型') || (nodes.some((l) => l.startsWith('各地区线路类型')) ? nodes.filter((l) => /^\s+/.test(l)).map((l) => l.trim()).join('；') : null),
    protocols: protocolNames.filter((p) => protoLine.includes(p)),
    plans, planNotes: notes,
    trafficRules: clean(sections['流量规则']),
    device: device.map((l) => l.trim()),
    platforms: field(device, '支持系统'),
    deviceLimit: field(device, '设备数'),
    clashImport: field(device, '可导入 Clash'),
    subscription,
    subscriptionMode: !subscription ? 'unknown' : subscription.startsWith('购买套餐后联系客服') ? 'after-purchase' : 'ask-support',
    media: media.map((l) => l.trim()),
    coupon: coupon.map((l) => l.trim()),
    couponCode: field(coupon, '优惠码'),
    support: support.map((l) => l.trim()),
    supportChannel: field(support, '客服渠道'),
    supportHours: field(support, '客服时间'),
    refund: field(support, '退款'),
    trial: field(support, '试用'),
    payment: field(support, '付款方式'),
    purchaseSteps: clean(sections['购买流程']).map((l) => l.trim().replace(/^\d\.\s*/, '')),
    tests: parseTests(sections['节点测速与实测'])
  };
}

const files = readdirSync(SRC).filter((f) => /^(0[1-9]|1\d|20)_.+\.md$/.test(f)).sort();
const brands = files.map((f) => parseBrand(f, readFileSync(join(SRC, f), 'utf8')));
for (const b of brands) {
  const monthly = b.plans.filter((p) => p.kind === 'cycle' && p.prices.month).map((p) => p.prices.month);
  b.minMonthly = monthly.length ? Math.min(...monthly) : null;
  const yearly = b.plans.filter((p) => p.kind === 'yearly' && p.prices.year).map((p) => p.prices.year);
  b.minYearlyPack = yearly.length ? Math.min(...yearly) : null;
}
mkdirSync('src/data/generated', { recursive: true });
writeFileSync('src/data/generated/brands.json', JSON.stringify(brands, null, 1));
console.log(`parsed ${brands.length} brand MD files, ${brands.reduce((n, b) => n + b.plans.length, 0)} plans`);
