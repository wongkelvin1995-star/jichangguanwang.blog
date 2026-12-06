import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analyzeUrl } from '../src/lib/url-analyze.ts';
import { assess, items } from '../src/lib/checklist.ts';
import { lookup } from '../src/lib/lookup.ts';
import { compareRows } from '../src/lib/compare.ts';

const known = [
  { host: 'flyv.site', brand: '飞V', kind: '官网（资料）' },
  { host: 'varnexa.lingdongaff.com', brand: '灵动云', kind: '推广入口' }
];
const texts = (r) => r.findings.map((f) => f.text).join('\n');

test('URL：按公共后缀列表识别注册域名，而不是只看后缀', () => {
  const r = analyzeUrl('https://a.b.example.co.uk/x', known);
  assert.equal(r.registrable, 'example.co.uk');
  assert.equal(r.publicSuffix, 'co.uk');
  assert.equal(r.subdomain, 'a.b');
});
test('URL：子域名嵌入品牌域名时注册域名正确', () => {
  const r = analyzeUrl('https://flyv.site.example.com/login', known);
  assert.equal(r.registrable, 'example.com');
  assert.match(texts(r), /嵌入了 飞V/);
});
test('URL：@ 用户信息、http、相似域名、不同后缀', () => {
  assert.match(texts(analyzeUrl('http://flyv.site@evil.example/', known)), /@/);
  assert.equal(analyzeUrl('http://flyv.site@evil.example/', known).hostname, 'evil.example');
  assert.match(texts(analyzeUrl('https://lingdongaf.com', known)), /非常相似/);
  assert.match(texts(analyzeUrl('https://lingdongaff.net', known)), /后缀不同/);
});
test('URL：形近字符与 IP、无效输入', () => {
  const r = analyzeUrl('https://flуv.site', known); // 含西里尔字母 у
  assert.ok(r.hostname.includes('xn--'));
  assert.match(texts(r), /混用/);
  assert.match(texts(analyzeUrl('http://192.168.1.1/', known)), /IP 地址/);
  assert.equal(analyzeUrl('javascript:alert(1)', known).ok, false);
  assert.equal(analyzeUrl('', known).ok, false);
  assert.equal(analyzeUrl('abc', known).ok, false);
});
test('URL：完全一致只报告记录，不下真假结论', () => {
  const r = analyzeUrl('https://flyv.site/', known);
  assert.equal(r.matches.length, 1);
  assert.doesNotMatch(texts(r), /安全网站|是官网/);
});
test('清单：全部为是也不认定官网；关键项为否时提示停止', () => {
  const all = Object.fromEntries(items.map((i) => [i.id, 'yes']));
  assert.match(assess(all).summary, /不能证明/);
  assert.match(assess({ ...all, pay: 'no' }).summary, /停止/);
  assert.match(assess({}).summary, /未回答/);
});
test('查询器：名称模糊匹配、域名精确匹配', () => {
  const recs = [{ names: ['飞V', 'FlyV'], hosts: ['flyv.site'] }];
  assert.equal(lookup(recs, 'flyv').length, 1);
  assert.equal(lookup(recs, 'https://flyv.site/a').length, 1);
  assert.equal(lookup(recs, 'flyv.site.example.com').length, 0);
  assert.equal(lookup(recs, '不存在').length, 0);
});
test('比较器：使用真实解析数据，最多 4 个', () => {
  const brands = JSON.parse(readFileSync('src/data/generated/brands.json', 'utf8'));
  const data = brands.map((b) => ({ slug: b.slug, name: b.nameZh, minMonthly: b.minMonthly, plans: [], packs: [] }));
  const r = compareRows(data, ['lingdongyun', 'twilight', 'breezenet', 'flycat', 'dalaoyun']);
  assert.equal(r.head.length, 4);
  assert.deepEqual(r.rows[0], ['最低月付', '¥20', '¥20', '¥25', '¥25']);
});
test('数据：20 个品牌，价格与原始 MD 一致（抽查）', () => {
  const brands = JSON.parse(readFileSync('src/data/generated/brands.json', 'utf8'));
  assert.equal(brands.length, 20);
  for (const b of brands) {
    const md = readFileSync(`data/source/airports/${b.file}`, 'utf8');
    assert.ok(md.includes(b.promoUrl), b.file);
    for (const p of b.plans) {
      assert.ok(md.includes(p.raw), `${b.file} ${p.name}`);
      for (const v of Object.values(p.prices)) assert.ok(md.includes(`¥${v}`), `${b.file} ${p.name} ¥${v}`);
      assert.ok(Object.keys(p.prices).length > 0, `${b.file} ${p.name} 无价格`);
    }
  }
});
